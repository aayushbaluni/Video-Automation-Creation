import { v4 as uuidv4 } from 'uuid';
import { config } from '../config/index.js';
import { logger, logPhase, logTiming } from '../utils/logger.js';
import {
  ensureDirectories,
  cleanTempFiles,
  getOutputPath,
  generateFilename,
  calculateCost,
  extractNarrationText,
  sanitizeFilename,
} from '../utils/helpers.js';
import { perplexityService } from '../services/perplexity.js';
import { ttsService } from '../services/tts.js';
import { pexelsService } from '../services/pexels.js';
import { pollinationsService } from '../services/pollinations.js';
import { ffmpegService } from '../services/ffmpeg.js';
import { youtubeService } from '../services/youtube.js';
import { sheetsService } from '../services/sheets.js';
import { captionService } from '../services/captions.js';
import { s3Service } from '../services/s3.js';
import { cleanupService } from '../services/cleanup.js';
import type {
  PipelineInput,
  PipelineOutput,
  PipelineError,
  ParsedScript,
  MediaAsset,
  AudioAsset,
  SceneRenderInput,
  SheetLogEntry,
} from '../types/index.js';

/**
 * Progress callback type
 */
export type ProgressCallback = (
  step: 'script' | 'audio' | 'media' | 'render' | 'upload',
  percent: number,
  message: string
) => void;

/**
 * Main Pipeline Orchestrator
 * Coordinates all services to generate and upload videos
 */
export class PipelineOrchestrator {
  private errors: PipelineError[] = [];
  private startTime: number = 0;
  private onProgress?: ProgressCallback;
  private metrics = {
    scriptGenerationTime: 0,
    audioGenerationTime: 0,
    mediaFetchTime: 0,
    renderTime: 0,
    uploadTime: 0,
    s3UploadTime: 0,
    totalTime: 0,
  };
  private usage = {
    perplexityTokens: 0,
    ttsCharacters: 0,
    stabilityImages: 0,
  };

  /**
   * Set progress callback
   */
  setProgressCallback(callback: ProgressCallback): void {
    this.onProgress = callback;
  }

  /**
   * Report progress
   */
  private reportProgress(
    step: 'script' | 'audio' | 'media' | 'render' | 'upload',
    percent: number,
    message: string
  ): void {
    if (this.onProgress) {
      this.onProgress(step, percent, message);
    }
  }

  /**
   * Run the complete pipeline
   */
  async run(input: PipelineInput): Promise<PipelineOutput> {
    const pipelineId = uuidv4().substring(0, 8);
    this.startTime = Date.now();
    this.errors = [];

    logger.info(`Starting pipeline ${pipelineId}`, { topic: input.topic });

    try {
      // Setup
      await ensureDirectories();

      // Phase 1: Generate Script
      logPhase('Script Generation', 'start');
      this.reportProgress('script', 0, 'Generating script with AI...');
      const phaseStart = Date.now();

      const scriptResult = await perplexityService.generateScript(input.topic);
      if (!scriptResult.success) {
        throw new Error(`Script generation failed: ${scriptResult.error.message}`);
      }
      const script = scriptResult.data;

      this.metrics.scriptGenerationTime = Date.now() - phaseStart;
      this.reportProgress('script', 100, `Script generated: ${script.scenes.length} scenes`);
      logPhase('Script Generation', 'complete', { scenes: script.scenes.length });

      // Phase 2: Generate Audio
      logPhase('Audio Generation', 'start');
      this.reportProgress('audio', 0, 'Creating voiceover with Google TTS...');
      const audioStart = Date.now();

      // Extract ONLY the spoken narration (no visual tags, timestamps, etc.)
      const narrationText = extractNarrationText(script.fullText);
      this.usage.ttsCharacters = narrationText.length;
      
      logger.info('TTS Input Text:', {
        length: narrationText.length,
        preview: narrationText.substring(0, 150) + (narrationText.length > 150 ? '...' : ''),
      });

      // Pass voice options to TTS service
      const audioResult = await ttsService.generateAudio(narrationText, {
        voice: input.voice,
        speakingRate: input.speakingRate,
        pitch: input.pitch,
      });
      if (!audioResult.success) {
        throw new Error(`Audio generation failed: ${audioResult.error.message}`);
      }
      const audio = audioResult.data;

      // Get actual audio duration and scale word timings to match
      const audioDuration = await ffmpegService.getAudioDuration(audio.localPath);
      
      // Scale word timings to match actual audio duration
      if (audio.wordTimings && audio.wordTimings.length > 0 && audio.duration > 0) {
        const scaleFactor = audioDuration / audio.duration;
        audio.wordTimings = audio.wordTimings.map(wt => ({
          word: wt.word,
          startTime: wt.startTime * scaleFactor,
          endTime: wt.endTime * scaleFactor,
        }));
        logger.debug('Scaled word timings to actual audio duration', { 
          estimated: audio.duration.toFixed(1), 
          actual: audioDuration.toFixed(1),
          scaleFactor: scaleFactor.toFixed(2)
        });
      }
      
      audio.duration = audioDuration;

      this.metrics.audioGenerationTime = Date.now() - audioStart;
      this.reportProgress('audio', 100, `Voiceover created: ${audio.duration.toFixed(1)}s`);
      logPhase('Audio Generation', 'complete', { duration: audio.duration });

      // Adjust scene durations based on audio duration
      this.adjustSceneDurations(script, audio.duration);

      // Phase 3: Fetch Media Assets
      logPhase('Media Fetching', 'start');
      this.reportProgress('media', 0, 'Fetching media assets...');
      const mediaStart = Date.now();

      const mediaAssets = await this.fetchMediaAssets(script, audio.duration, {
        imageRacing: input.imageRacing,
        imageCache: input.imageCache,
      });

      this.metrics.mediaFetchTime = Date.now() - mediaStart;
      this.reportProgress('media', 100, `Fetched ${mediaAssets.length} media assets`);
      logPhase('Media Fetching', 'complete', {
        total: mediaAssets.length,
        aiImages: mediaAssets.filter((m) => m.source === 'stability' || m.source === 'pollinations').length,
        stockVideos: mediaAssets.filter((m) => m.source === 'pexels').length,
      });

      // Phase 4: Generate Captions (if enabled)
      let captionsPath: string | undefined;

      if (input.enableCaptions) {
        logPhase('Caption Generation', 'start');
        this.reportProgress('render', 5, 'Generating captions...');
        const captionStart = Date.now();

        // IMPORTANT: Use the exact same text that was sent to TTS for perfect sync
        // Pass word timings from TTS for accurate synchronization
        const captionResult = await captionService.generateCaptionsFromText(
          narrationText,
          audio.duration,
          { 
            style: input.captionStyle || 'karaoke',
            position: input.captionPosition || 'center',
          },
          audio.wordTimings // Exact word timings from Google TTS
        );

        if (!captionResult.success) {
          logger.warn('Caption generation failed, continuing without captions', {
            error: captionResult.error.message,
          });
          this.addError('Captions', captionResult.error.message, true);
        } else {
          captionsPath = captionResult.data;
          logger.info('Captions generated successfully', { 
            style: input.captionStyle || 'karaoke',
            position: input.captionPosition || 'center',
          });
        }

        logPhase('Caption Generation', captionResult.success ? 'complete' : 'error', {
          style: input.captionStyle || 'karaoke',
          position: input.captionPosition || 'center',
          duration: Date.now() - captionStart,
        });
      }

      // Phase 5: Render Video
      logPhase('Video Rendering', 'start');
      this.reportProgress('render', 0, 'Rendering video with FFmpeg...');
      const renderStart = Date.now();

      const renderInput = this.buildRenderInput(script, mediaAssets, audio, input, captionsPath);
      const renderResult = await ffmpegService.renderVideo(renderInput);

      if (!renderResult.success) {
        throw new Error(`Video rendering failed: ${renderResult.error.message}`);
      }
      const renderedVideo = renderResult.data;

      this.metrics.renderTime = Date.now() - renderStart;
      this.reportProgress('render', 100, `Video rendered: ${renderedVideo.duration.toFixed(0)}s`);
      logPhase('Video Rendering', 'complete', {
        path: renderedVideo.videoPath,
        duration: renderedVideo.duration,
        size: `${renderedVideo.fileSize}MB`,
      });

      // Phase 5a: Upload to S3 (if enabled)
      let s3Result: { url?: string; key?: string } = {};
      
      if (s3Service.isEnabled()) {
        logPhase('S3 Upload', 'start');
        this.reportProgress('upload', 10, 'Uploading to S3...');
        const s3Start = Date.now();
        
        // Sanitize metadata for S3 (ASCII only, no newlines, max 2KB per header)
        const sanitizeForS3 = (str: string): string => {
          return str
            .replace(/[\n\r\t]/g, ' ')  // Replace newlines/tabs with space
            .replace(/[^\x20-\x7E]/g, '') // Keep only ASCII printable chars
            .substring(0, 500)            // Limit to 500 chars for safety
            .trim();
        };
        
        const s3UploadResult = await s3Service.uploadVideo(renderedVideo.videoPath, {
          userId: input.userId,
          metadata: {
            topic: sanitizeForS3(input.topic),
            title: sanitizeForS3(input.title || script.title),
            duration: String(renderedVideo.duration),
          },
        });
        
        this.metrics.s3UploadTime = Date.now() - s3Start;
        
        if (s3UploadResult.success) {
          s3Result = {
            url: s3UploadResult.url,
            key: s3UploadResult.key,
          };
          this.reportProgress('upload', 30, `Uploaded to S3: ${s3UploadResult.url}`);
          logPhase('S3 Upload', 'complete', { url: s3UploadResult.url });
          logger.info(`Video available at: ${s3UploadResult.url}`);
        } else {
          this.addError('S3 Upload', s3UploadResult.error || 'Unknown error', true);
          logPhase('S3 Upload', 'error', { error: s3UploadResult.error });
        }
      }

      // Phase 5b: Upload to YouTube (if enabled)
      let uploadResult: { videoId?: string; watchUrl?: string } = {};

      if (input.uploadToYouTube !== false) {
        logPhase('YouTube Upload', 'start');
        this.reportProgress('upload', 0, 'Uploading to YouTube...');
        const uploadStart = Date.now();

        const title = input.title || script.title;
        const description = this.buildDescription(input, script);
        const tags = input.tags || this.extractTags(input.topic, script);

        const ytResult = await youtubeService.uploadVideo({
          videoPath: renderedVideo.videoPath,
          title,
          description,
          tags,
          categoryId: '28', // Science & Technology
          privacyStatus: input.privacyStatus || 'private',
          madeForKids: false,
          shorts: true,
        });

        if (!ytResult.success) {
          this.addError('YouTube Upload', ytResult.error.message, true);
          logger.error('YouTube upload failed, video saved locally', {
            path: renderedVideo.videoPath,
          });
        } else {
          uploadResult = {
            videoId: ytResult.data.videoId,
            watchUrl: ytResult.data.watchUrl,
          };
        }

        this.metrics.uploadTime = Date.now() - uploadStart;
        if (ytResult.success) {
          this.reportProgress('upload', 100, 'Uploaded to YouTube!');
        } else {
          this.reportProgress('upload', 100, 'Video saved locally (upload skipped)');
        }
        logPhase('YouTube Upload', ytResult.success ? 'complete' : 'error', uploadResult);
      } else {
        this.reportProgress('upload', 100, 'Skipped YouTube upload');
      }

      // Phase 6: Log to Sheets (if enabled)
      if (input.logToSheets !== false) {
        logPhase('Sheets Logging', 'start');

        const cost = calculateCost(this.usage);
        const logEntry: SheetLogEntry = {
          timestamp: new Date().toISOString(),
          videoId: uploadResult.videoId || 'local-only',
          title: input.title || script.title,
          topic: input.topic,
          duration: renderedVideo.duration,
          status: uploadResult.videoId ? 'success' : 'local',
          watchUrl: uploadResult.watchUrl || renderedVideo.videoPath,
          cost: cost.total,
          scenes: script.scenes.length,
          aiImages: this.usage.stabilityImages,
          stockVideos: mediaAssets.filter((m) => m.source === 'pexels').length,
          processingTime: Math.round((Date.now() - this.startTime) / 1000),
          errors: this.errors.map((e) => e.message).join('; '),
        };

        const sheetsResult = await sheetsService.logVideo(logEntry);
        if (!sheetsResult.success) {
          this.addError('Sheets Logging', sheetsResult.error.message, true);
        }

        logPhase('Sheets Logging', sheetsResult.success ? 'complete' : 'error');
      }

      // Cleanup assets after successful generation
      // Strategy: Clean temp files always, delete local video if uploaded to S3
      const cleanupResult = await cleanupService.cleanupAfterGeneration(
        renderedVideo.videoPath,
        !!s3Result.url, // S3 was successful
        {
          deleteVideo: true, // Delete local copy if uploaded to S3
          deleteTempFiles: true, // Always clean temp files
          deleteCachedImages: false, // Keep cache for future use
          keepLocalIfS3: false, // Don't keep local copy when S3 available
        }
      );

      if (cleanupResult.errors.length > 0) {
        logger.warn('Some cleanup operations failed', { errors: cleanupResult.errors });
      }

      logger.info('Post-generation cleanup complete', {
        filesDeleted: cleanupResult.deletedFiles.length,
        spaceSaved: `${(cleanupResult.spaceSaved / 1024 / 1024).toFixed(2)} MB`,
      });

      // Final metrics
      this.metrics.totalTime = Date.now() - this.startTime;

      const output: PipelineOutput = {
        success: true,
        videoId: uploadResult.videoId,
        videoPath: renderedVideo.videoPath,
        videoUrl: s3Result.url,
        s3Key: s3Result.key,
        title: input.title || script.title,
        description: this.buildDescription(input, script),
        duration: renderedVideo.duration,
        cost: calculateCost(this.usage),
        metrics: this.metrics,
        errors: this.errors,
      };

      logger.info(`Pipeline ${pipelineId} completed successfully`, {
        videoId: output.videoId,
        duration: output.duration,
        cost: output.cost.total,
        processingTime: `${Math.round(output.metrics.totalTime / 1000)}s`,
      });

      return output;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.addError('Pipeline', errorMessage, false);

      logger.error(`Pipeline ${pipelineId} failed`, { error: errorMessage });

      this.metrics.totalTime = Date.now() - this.startTime;

      return {
        success: false,
        videoPath: '',
        title: input.title || '',
        description: '',
        duration: 0,
        cost: calculateCost(this.usage),
        metrics: this.metrics,
        errors: this.errors,
      };
    }
  }

  /**
   * Adjust scene durations to match audio duration
   */
  private adjustSceneDurations(script: ParsedScript, audioDuration: number): void {
    const sceneCount = script.scenes.length;
    if (sceneCount === 0) return;

    const totalScriptDuration = script.scenes.reduce((sum, s) => sum + s.duration, 0);

    if (totalScriptDuration === 0) {
      // Distribute evenly
      const durationPerScene = audioDuration / sceneCount;
      script.scenes.forEach((scene) => {
        scene.duration = durationPerScene;
      });
    } else {
      // Scale proportionally
      const scaleFactor = audioDuration / totalScriptDuration;
      script.scenes.forEach((scene) => {
        scene.duration = Math.max(2, scene.duration * scaleFactor);
      });
    }

    // Update start times
    let currentTime = 0;
    for (const scene of script.scenes) {
      scene.startTime = currentTime;
      currentTime += scene.duration;
    }
  }

  /**
   * Fetch all media assets for the script
   * PRIORITY: Relevance over quantity - prefer AI images over irrelevant stock footage
   */
  private async fetchMediaAssets(
    script: ParsedScript,
    audioDuration: number,
    options?: {
      imageRacing?: boolean;
      imageCache?: boolean;
    }
  ): Promise<MediaAsset[]> {
    const assets: MediaAsset[] = [];
    const aiImageDuration = 2.5; // Longer duration for AI images (was 1.2s)
    let totalCoveredDuration = 0;
    const useRacing = options?.imageRacing ?? config.imageRacing.enabled;
    const useCache = options?.imageCache;
    
    // Track used video IDs to avoid duplicates
    const usedVideoIds = new Set<string>();
    
    // Get topic for context-aware fallbacks
    const topic = script.topic;

    // Process each scene
    for (const scene of script.scenes) {
      try {
        const sceneDuration = scene.duration;
        let sceneFilledDuration = 0;
        
        // Build Pexels search queries - ONLY use topic-relevant queries
        const primaryPexelsQuery = scene.pexelsQuery || '';
        // Only generate fallbacks from the TOPIC, not from visual description
        // This prevents useless queries like "aerial", "shot", "dramatic"
        const topicFallbacks = pexelsService.generateFallbackQueries('', topic);
        
        logger.info(`\n━━━ Scene ${scene.index} ━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        logger.info(`Narration: "${scene.text.substring(0, 50)}..."`);
        logger.info(`AI Prompt: "${scene.visualDescription.substring(0, 60)}..."`);
        logger.info(`Pexels: "${primaryPexelsQuery}" | Topic fallbacks: [${topicFallbacks.join(', ')}]`);
        
        // STRATEGY: Alternate between AI images and stock video for variety
        // But ALWAYS prefer relevance - no generic fallbacks
        
        let clipIndex = 0;
        let consecutiveAiImages = 0;
        const maxConsecutiveAi = 2; // Don't have too many AI images in a row
        
        while (sceneFilledDuration < sceneDuration - 0.3) {
          const neededDuration = sceneDuration - sceneFilledDuration;
          
          // Decide: try Pexels first or AI image first
          const tryPexelsFirst = consecutiveAiImages >= maxConsecutiveAi || clipIndex % 2 === 0;
          
          if (tryPexelsFirst && primaryPexelsQuery) {
            // Only try the PRIMARY Pexels query (scene-specific)
            // For additional clips, try topic-based fallbacks ONLY
            const searchQuery = clipIndex === 0 
              ? primaryPexelsQuery 
              : topicFallbacks[clipIndex - 1] || primaryPexelsQuery;
            
            // Skip if this is a repeat query we already tried
            if (clipIndex > 0 && searchQuery === primaryPexelsQuery) {
              logger.info(`  [${clipIndex}] Skipping Pexels (already tried "${searchQuery}"), using AI`);
            } else {
              logger.info(`  [${clipIndex}] Trying Pexels: "${searchQuery}"`);
              
              const videoResult = await this.fetchUniqueVideo(
                searchQuery, 
                scene.index * 100 + clipIndex, 
                Math.min(neededDuration, 10),
                usedVideoIds
                // NO fallbacks passed - we only try exact queries now
              );

              if (videoResult) {
                const actualDuration = Math.min(videoResult.duration, neededDuration);
                videoResult.duration = actualDuration;
                assets.push(videoResult);
                sceneFilledDuration += actualDuration;
                consecutiveAiImages = 0;
                clipIndex++;
                logger.info(`      ✓ Video found: ${actualDuration.toFixed(1)}s`);
                continue;
              }
              
              logger.info(`      ✗ No relevant video, using AI image instead`);
            }
          }
          
          // Generate AI image (always relevant to the scene)
          const aiPrompt = clipIndex === 0 
            ? scene.visualDescription 
            : this.varyAIPrompt(scene.visualDescription, clipIndex);
          
          logger.info(`  [${clipIndex}] Generating AI image (racing 6 providers)...`);
          
          const imageResult = useRacing
            ? await pollinationsService.generateImageWithRacing(
                aiPrompt,
                scene.index * 100 + clipIndex,
                { width: 1080, height: 1920, style: scene.visualStyle, cache: useCache }
              )
            : await pollinationsService.generateImageForScene(
                aiPrompt, 
                scene.index * 100 + clipIndex,
                scene.visualStyle,
                useCache
              );
          
          if (imageResult.success) {
            this.usage.stabilityImages++;
            // Give AI images longer duration for smoother viewing
            imageResult.data.duration = Math.min(neededDuration, aiImageDuration);
            assets.push(imageResult.data);
            sceneFilledDuration += imageResult.data.duration;
            consecutiveAiImages++;
            clipIndex++;
            logger.info(`      ✓ AI image: ${imageResult.data.duration.toFixed(1)}s`);
          } else {
            // AI image failed - try to extend previous clip or break
            logger.warn(`      ✗ AI image generation failed`);
            if (assets.length > 0) {
              const lastAsset = assets[assets.length - 1];
              if (lastAsset) {
                lastAsset.duration += neededDuration;
                sceneFilledDuration += neededDuration;
                logger.info(`      → Extended previous clip by ${neededDuration.toFixed(1)}s`);
              }
            }
            break;
          }
          
          // Safety: max 8 clips per scene
          if (clipIndex >= 8) {
            if (sceneFilledDuration < sceneDuration - 0.3 && assets.length > 0) {
              const remaining = sceneDuration - sceneFilledDuration;
              assets[assets.length - 1]!.duration += remaining;
              sceneFilledDuration = sceneDuration;
            }
            break;
          }
        }
        
        totalCoveredDuration += sceneFilledDuration;
        logger.info(`Scene ${scene.index} complete: ${clipIndex} clips, ${sceneFilledDuration.toFixed(1)}s`);
        
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        throw new Error(`Failed to fetch media for scene ${scene.index}: ${errorMessage}`);
      }
    }

    logger.info(`\n━━━ Media Fetch Complete ━━━━━━━━━━━━━━━━━━━━━━`);
    logger.info(`Target: ${audioDuration.toFixed(1)}s | Covered: ${totalCoveredDuration.toFixed(1)}s`);
    logger.info(`Clips: ${assets.length} | AI Images: ${this.usage.stabilityImages} | Videos: ${usedVideoIds.size}`);

    // Add ending content if there's still a gap
    if (totalCoveredDuration < audioDuration - 0.5) {
      await this.addEndingContent(assets, totalCoveredDuration, audioDuration, options);
    }

    return assets;
  }
  
  /**
   * Vary an AI image prompt for additional images in the same scene
   * Creates different perspectives of the SAME subject (not generic variations)
   */
  private varyAIPrompt(basePrompt: string, variation: number): string {
    const perspectives = [
      '', // Original
      ', close-up shot focusing on key details',
      ', wide establishing shot showing full context',
      ', dynamic angle with dramatic lighting',
      ', birds eye view perspective',
      ', side profile view with bokeh background'
    ];
    
    const modifier = perspectives[variation % perspectives.length] || '';
    return basePrompt + modifier;
  }

  /**
   * Fetch a unique video that hasn't been used yet
   * Uses provided fallback queries (no generic fallbacks to maintain relevance)
   */
  private async fetchUniqueVideo(
    query: string, 
    sceneIndex: number, 
    targetDuration: number,
    usedIds: Set<string>,
    fallbackQueries?: string[]
  ): Promise<MediaAsset | null> {
    // Build list of queries to try (primary + fallbacks, no generic ones)
    const queriesToTry = [query, ...(fallbackQueries || [])];
    
    for (const searchQuery of queriesToTry) {
      const result = await pexelsService.fetchVideoForDescription(
        searchQuery, 
        sceneIndex, 
        targetDuration
      );
      
      if (result.success) {
        const videoId = this.extractVideoId(result.data.localPath);
        if (!usedIds.has(videoId)) {
          usedIds.add(videoId);
          logger.debug(`Found unique video for "${searchQuery}"`);
          return result.data;
        } else {
          logger.debug(`Video ${videoId} already used, trying next query...`);
        }
      }
    }
    
    // No relevant video found - return null (caller will use AI image instead)
    return null;
  }

  /**
   * Extract video ID from file path
   */
  private extractVideoId(path: string): string {
    const match = path.match(/pexels_(\d+)/);
    return match && match[1] ? match[1] : path;
  }

  /**
   * Extract main keywords from a visual description
   */
  private extractKeywords(description: string): string {
    const stopWords = ['the', 'a', 'an', 'with', 'and', 'or', 'in', 'on', 'at', 'to', 'for', 'of', 'by', 'is', 'are'];
    return description
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopWords.includes(word))
      .slice(0, 3)
      .join(' ');
  }

  /**
   * Add ending/outro content if needed to fill remaining time
   */
  private async addEndingContent(
    assets: MediaAsset[], 
    currentDuration: number, 
    targetDuration: number,
    options?: {
      imageRacing?: boolean;
      imageCache?: boolean;
    }
  ): Promise<void> {
    const gap = targetDuration - currentDuration;
    
    if (gap <= 0.5) {
      return; // No significant gap
    }
    
    logger.info(`Adding ending content to fill ${gap.toFixed(1)}s gap`);
    
    // Generate an ending/subscribe image using racing system
    const endingPrompt = 'Glowing subscribe button with notification bell, thumbs up icon, vibrant red and white gradient, social media engagement icons, dark background with sparkles';
    
    const useRacing = options?.imageRacing ?? config.imageRacing.enabled;
    const useCache = options?.imageCache;
    const imageResult = useRacing
      ? await pollinationsService.generateImageWithRacing(endingPrompt, 999, { width: 1080, height: 1920, style: 'photorealistic cinematic', cache: useCache })
      : await pollinationsService.generateImageForScene(endingPrompt, 999, 'photorealistic cinematic', useCache);
    
    if (imageResult.success) {
      this.usage.stabilityImages++;
      imageResult.data.duration = Math.min(gap, 3); // Max 3s for ending
      assets.push(imageResult.data);
      logger.info('Added ending subscribe image');
    } else {
      // Try a stock video ending
      const videoResult = await pexelsService.fetchVideoForDescription('subscribe button animation', 999, gap);
      
      if (videoResult.success) {
        videoResult.data.duration = gap;
        assets.push(videoResult.data);
        logger.info('Added ending stock video');
      }
    }
  }

  // Removed createSymbolicPrompt - now using actual visualDescription from Perplexity
  // Removed varyPrompt - replaced by varyAIPrompt in fetchMediaAssets

  /**
   * Build render input from script and assets
   * Ensures clips cover the full audio duration
   */
  private buildRenderInput(
    script: ParsedScript, 
    mediaAssets: MediaAsset[], 
    audio: AudioAsset, 
    input: PipelineInput,
    captionsPath?: string
  ): {
    scenes: SceneRenderInput[];
    audio: AudioAsset;
    outputPath: string;
    title: string;
    captionsPath?: string;
  } {
    const audioDuration = audio.duration;
    
    // Calculate total clips duration
    let totalClipsDuration = mediaAssets.reduce((sum, asset) => sum + asset.duration, 0);
    
    logger.info('Checking clip coverage', { 
      audioDuration: audioDuration.toFixed(1), 
      clipsDuration: totalClipsDuration.toFixed(1),
      gap: (audioDuration - totalClipsDuration).toFixed(1)
    });

    // If clips are shorter than audio, extend the last clip or distribute evenly
    if (totalClipsDuration < audioDuration) {
      const gap = audioDuration - totalClipsDuration;
      
      if (gap <= 3 && mediaAssets.length > 0) {
        // Small gap (≤3s): extend the last clip
        const lastAsset = mediaAssets[mediaAssets.length - 1]!;
        lastAsset.duration += gap;
        logger.info(`Extended last clip by ${gap.toFixed(1)}s to cover audio`);
      } else {
        // Larger gap: distribute extra time across all clips proportionally
        const scaleFactor = audioDuration / totalClipsDuration;
        for (const asset of mediaAssets) {
          asset.duration *= scaleFactor;
        }
        logger.info(`Scaled all clips by ${scaleFactor.toFixed(2)}x to match audio duration`);
      }
      
      totalClipsDuration = audioDuration;
    }

    // Build scenes from media assets
    const scenes: SceneRenderInput[] = [];
    let currentTime = 0;

    for (let i = 0; i < mediaAssets.length; i++) {
      const asset = mediaAssets[i]!;
      
      scenes.push({
        index: i,
        mediaAsset: asset,
        text: '', // Text overlay handled by captions now
        startTime: currentTime,
        duration: asset.duration,
        transition: i === 0 ? 'fade' : 'cut',
      });

      currentTime += asset.duration;
    }

    const title = input.title || script.title;
    const outputPath = getOutputPath(generateFilename(sanitizeFilename(title), 'mp4'));

    return {
      scenes,
      audio,
      outputPath,
      title,
      captionsPath,
    };
  }

  /**
   * Build video description
   */
  private buildDescription(input: PipelineInput, script: ParsedScript): string {
    if (input.description) {
      return input.description;
    }

    return `${script.topic}

🤖 Generated with AI Video Automation
📺 Subscribe for more content!

#Shorts #AI #Technology`;
  }

  /**
   * Extract tags from topic and script
   */
  private extractTags(topic: string, script: ParsedScript): string[] {
    const baseTags = ['Shorts', 'AI', 'Technology', 'Educational'];

    // Extract keywords from topic
    const topicWords = topic
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((word) => word.length > 3);

    return [...new Set([...baseTags, ...topicWords.slice(0, 5)])];
  }

  /**
   * Add an error to the pipeline errors list
   */
  private addError(phase: string, message: string, recoverable: boolean): void {
    this.errors.push({
      phase,
      message,
      recoverable,
      timestamp: new Date(),
    });
  }
}

export const pipelineOrchestrator = new PipelineOrchestrator();

