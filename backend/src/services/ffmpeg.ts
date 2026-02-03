import ffmpeg from 'fluent-ffmpeg';
import { access, writeFile, readFile, unlink } from 'fs/promises';
import { join } from 'path';
import { config } from '../config/index.js';
import { logger, logAPICall } from '../utils/logger.js';
import { getTempPath, getOutputPath, generateFilename, ensureDirectory, ensureParentDir } from '../utils/helpers.js';
import type { RenderInput, RenderOutput, MediaAsset, AudioAsset, Result } from '../types/index.js';
import { ok, err } from '../types/index.js';

/**
 * FFmpeg Service for smooth video rendering
 */
export class FFmpegService {
  private readonly width: number;
  private readonly height: number;
  private readonly fps: number;

  constructor() {
    this.width = config.video.width;
    this.height = config.video.height;
    this.fps = config.video.fps;
  }

  /**
   * Render complete video from scenes and audio with smooth transitions
   */
  async renderVideo(input: RenderInput): Promise<Result<RenderOutput>> {
    logAPICall('FFmpeg', 'renderVideo', 'start', {
      scenes: input.scenes.length,
      title: input.title,
    });

    try {
      await ensureDirectory(config.paths.temp);
      await ensureParentDir(input.outputPath);

      // Step 1: Process each media asset with smooth animations
      const processedScenes: string[] = [];
      for (const scene of input.scenes) {
        const processedPath = await this.processMediaAssetSmooth(
          scene.mediaAsset, 
          scene.duration, 
          scene.index
        );
        processedScenes.push(processedPath);
      }

      // Step 2: Merge scenes with crossfade transitions
      const mergedPath = getTempPath(generateFilename('merged', 'mp4'));
      await this.mergeWithCrossfade(processedScenes, mergedPath);

      // Step 3: Add audio with proper sync
      const withAudioPath = input.captionsPath 
        ? getTempPath(generateFilename('with_audio', 'mp4'))
        : (input.outputPath || getOutputPath(generateFilename('final', 'mp4')));
      await this.addAudioWithSync(mergedPath, input.audio.localPath, withAudioPath);

      // Step 4: Add captions if provided
      const finalPath = input.outputPath || getOutputPath(generateFilename('final', 'mp4'));
      if (input.captionsPath) {
        await this.burnCaptions(withAudioPath, input.captionsPath, finalPath);
      } else if (withAudioPath !== finalPath) {
        await this.copyVideo(withAudioPath, finalPath);
      }

      // Get output info
      const outputInfo = await this.getVideoInfo(finalPath);

      const renderOutput: RenderOutput = {
        videoPath: finalPath,
        duration: outputInfo.duration,
        fileSize: outputInfo.size,
        format: 'mp4',
        resolution: {
          width: this.width,
          height: this.height,
        },
      };

      logAPICall('FFmpeg', 'renderVideo', 'success', {
        path: finalPath,
        duration: renderOutput.duration,
        size: `${renderOutput.fileSize}MB`,
      });

      return ok(renderOutput);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logAPICall('FFmpeg', 'renderVideo', 'error', { error: errorMessage });
      return err(new Error(`Failed to render video: ${errorMessage}`));
    }
  }

  /**
   * Process a single media asset with smooth animation
   */
  private async processMediaAssetSmooth(
    asset: MediaAsset, 
    duration: number, 
    index: number
  ): Promise<string> {
    const outputPath = getTempPath(generateFilename(`scene_${index}`, 'mp4'));

    if (asset.type === 'image') {
      // Apply smooth Ken Burns effect to image
      return this.createSmoothImageVideo(asset.localPath, duration, outputPath);
    } else {
      // Process video with smooth scaling
      return this.processVideoSmooth(asset.localPath, duration, outputPath);
    }
  }

  /**
   * Create smooth video from image with gentle Ken Burns effect
   */
  private createSmoothImageVideo(
    imagePath: string, 
    duration: number, 
    outputPath: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      // Gentle Ken Burns: slow zoom with slight pan
      // Using smoother easing function
      const totalFrames = Math.ceil(duration * this.fps);
      const zoomStart = 1.0;
      const zoomEnd = 1.08; // Very subtle 8% zoom
      
      // Smooth easing zoom expression
      const zoomExpr = `${zoomStart}+(${zoomEnd}-${zoomStart})*(1-cos(on/${totalFrames}*PI))/2`;
      
      ffmpeg(imagePath)
        .loop(duration)
        .inputOptions([
          '-framerate', this.fps.toString(),
        ])
        .complexFilter([
          // Scale image larger for zoom headroom
          `[0:v]scale=${this.width * 1.2}:${this.height * 1.2}:force_original_aspect_ratio=increase,` +
          `crop=${this.width * 1.2}:${this.height * 1.2},` +
          // Smooth Ken Burns with eased zoom
          `zoompan=z='${zoomExpr}':` +
          `x='iw/2-(iw/zoom/2)':` +
          `y='ih/2-(ih/zoom/2)':` +
          `d=${totalFrames}:s=${this.width}x${this.height}:fps=${this.fps},` +
          // Apply slight blur to reduce artifacts
          `unsharp=5:5:0.5:5:5:0.5,` +
          // Set proper pixel format
          `format=yuv420p[out]`
        ], 'out')
        .outputOptions([
          '-c:v', 'libx264',
          '-preset', 'slow', // Better quality
          '-crf', '18', // Higher quality
          '-profile:v', 'high',
          '-level', '4.1',
          '-movflags', '+faststart',
          '-t', duration.toString(),
          '-r', this.fps.toString(),
        ])
        .output(outputPath)
        .on('error', (err) => {
          logger.warn('Ken Burns failed, using simple zoom', { error: err.message });
          this.createSimpleImageVideo(imagePath, duration, outputPath)
            .then(resolve)
            .catch(reject);
        })
        .on('end', () => resolve(outputPath))
        .run();
    });
  }

  /**
   * Simpler image to video conversion (fallback)
   */
  private createSimpleImageVideo(
    imagePath: string, 
    duration: number, 
    outputPath: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      ffmpeg(imagePath)
        .loop(duration)
        .inputOptions(['-framerate', this.fps.toString()])
        .complexFilter([
          `[0:v]scale=${this.width}:${this.height}:force_original_aspect_ratio=decrease,` +
          `pad=${this.width}:${this.height}:(ow-iw)/2:(oh-ih)/2:black,` +
          `format=yuv420p[out]`
        ], 'out')
        .outputOptions([
          '-c:v', 'libx264',
          '-preset', 'medium',
          '-crf', '20',
          '-profile:v', 'high',
          '-t', duration.toString(),
          '-r', this.fps.toString(),
        ])
        .output(outputPath)
        .on('error', reject)
        .on('end', () => resolve(outputPath))
        .run();
    });
  }

  /**
   * Process video clip with smooth scaling and frame interpolation
   */
  private processVideoSmooth(
    videoPath: string, 
    duration: number, 
    outputPath: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .setDuration(duration)
        .complexFilter([
          // Scale to target size smoothly
          `[0:v]scale=${this.width}:${this.height}:force_original_aspect_ratio=decrease,` +
          `pad=${this.width}:${this.height}:(ow-iw)/2:(oh-ih)/2:black,` +
          // Ensure consistent frame rate with motion interpolation
          `fps=${this.fps},` +
          // Apply slight sharpening
          `unsharp=3:3:0.3:3:3:0.3,` +
          `format=yuv420p[out]`
        ], 'out')
        .outputOptions([
          '-c:v', 'libx264',
          '-preset', 'slow',
          '-crf', '18',
          '-profile:v', 'high',
          '-level', '4.1',
          '-an', // Remove audio from clips
          '-r', this.fps.toString(),
        ])
        .output(outputPath)
        .on('error', (err) => {
          logger.warn('Smooth video processing failed, using simple', { error: err.message });
          this.processVideoSimple(videoPath, duration, outputPath)
            .then(resolve)
            .catch(reject);
        })
        .on('end', () => resolve(outputPath))
        .run();
    });
  }

  /**
   * Simple video processing (fallback)
   */
  private processVideoSimple(
    videoPath: string, 
    duration: number, 
    outputPath: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .setDuration(duration)
        .videoFilters([
          `scale=${this.width}:${this.height}:force_original_aspect_ratio=decrease`,
          `pad=${this.width}:${this.height}:(ow-iw)/2:(oh-ih)/2:black`,
          `fps=${this.fps}`,
          'format=yuv420p',
        ])
        .outputOptions([
          '-c:v', 'libx264',
          '-preset', 'medium',
          '-crf', '20',
          '-an',
          '-r', this.fps.toString(),
        ])
        .output(outputPath)
        .on('error', reject)
        .on('end', () => resolve(outputPath))
        .run();
    });
  }

  /**
   * Merge scenes with smooth fade transitions
   */
  private async mergeWithCrossfade(
    videoPaths: string[], 
    outputPath: string
  ): Promise<string> {
    if (videoPaths.length === 0) {
      throw new Error('No videos to merge');
    }

    if (videoPaths.length === 1) {
      return this.copyVideo(videoPaths[0]!, outputPath);
    }

    // Add fade in/out to each clip then concatenate
    const fadedPaths: string[] = [];
    const fadeTime = 0.25; // 250ms fade

    for (let i = 0; i < videoPaths.length; i++) {
      const inputPath = videoPaths[i]!;
      const fadedPath = getTempPath(generateFilename(`faded_${i}`, 'mp4'));
      
      try {
        await this.addFadeToClip(inputPath, fadedPath, fadeTime, i === 0, i === videoPaths.length - 1);
        fadedPaths.push(fadedPath);
      } catch {
        // If fade fails, use original
        fadedPaths.push(inputPath);
      }
    }

    // Concatenate the faded clips
    return this.concatenateSimple(fadedPaths, outputPath);
  }

  /**
   * Add fade in/out to a single clip
   */
  private addFadeToClip(
    inputPath: string,
    outputPath: string,
    fadeTime: number,
    isFirst: boolean,
    isLast: boolean
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      let filters = `fps=${this.fps},format=yuv420p`;
      
      // Add fade in for first clip or fade out for last clip
      if (!isFirst) {
        filters += `,fade=t=in:st=0:d=${fadeTime}`;
      }
      
      ffmpeg(inputPath)
        .videoFilters(filters)
        .outputOptions([
          '-c:v', 'libx264',
          '-preset', 'fast',
          '-crf', '20',
          '-an',
          '-r', this.fps.toString(),
        ])
        .output(outputPath)
        .on('error', reject)
        .on('end', () => resolve(outputPath))
        .run();
    });
  }

  /**
   * Simple video copy
   */
  private copyVideo(inputPath: string, outputPath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .outputOptions(['-c', 'copy'])
        .output(outputPath)
        .on('error', reject)
        .on('end', () => resolve(outputPath))
        .run();
    });
  }

  /**
   * Simple concatenation fallback
   */
  private async concatenateSimple(
    videoPaths: string[], 
    outputPath: string
  ): Promise<string> {
    // Create concat file
    const concatFilePath = getTempPath(generateFilename('concat', 'txt'));
    const content = videoPaths.map(p => `file '${p}'`).join('\n');
    await writeFile(concatFilePath, content);

    return new Promise((resolve, reject) => {
      ffmpeg()
        .input(concatFilePath)
        .inputOptions(['-f', 'concat', '-safe', '0'])
        .outputOptions([
          '-c:v', 'libx264',
          '-preset', 'medium',
          '-crf', '20',
          '-r', this.fps.toString(),
        ])
        .output(outputPath)
        .on('error', reject)
        .on('end', () => resolve(outputPath))
        .run();
    });
  }

  /**
   * Add audio track with proper synchronization
   */
  private addAudioWithSync(
    videoPath: string, 
    audioPath: string, 
    outputPath: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      ffmpeg()
        .input(videoPath)
        .input(audioPath)
        .outputOptions([
          '-c:v', 'libx264',
          '-preset', 'medium',
          '-crf', '20',
          '-profile:v', 'high',
          '-c:a', 'aac',
          '-b:a', '192k',
          '-ar', '44100',
          '-ac', '2',
          '-shortest',
          '-movflags', '+faststart',
          '-vsync', 'cfr',
          '-r', this.fps.toString(),
          '-map', '0:v:0',
          '-map', '1:a:0',
        ])
        .output(outputPath)
        .on('error', (err) => {
          logger.warn('Audio sync failed, using simple merge', { error: err.message });
          this.addAudioSimple(videoPath, audioPath, outputPath)
            .then(resolve)
            .catch(reject);
        })
        .on('end', () => resolve(outputPath))
        .run();
    });
  }

  /**
   * Simple audio merge fallback
   */
  private addAudioSimple(
    videoPath: string, 
    audioPath: string, 
    outputPath: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      ffmpeg()
        .input(videoPath)
        .input(audioPath)
        .outputOptions([
          '-c:v', 'copy',
          '-c:a', 'aac',
          '-b:a', '192k',
          '-shortest',
          '-map', '0:v:0',
          '-map', '1:a:0',
        ])
        .output(outputPath)
        .on('error', reject)
        .on('end', () => resolve(outputPath))
        .run();
    });
  }

  /**
   * Get video information
   */
  private getVideoInfo(videoPath: string): Promise<{ duration: number; size: number }> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(videoPath, (err, metadata) => {
        if (err) {
          reject(err);
          return;
        }

        const duration = metadata.format.duration || 0;
        const size = metadata.format.size ? metadata.format.size / (1024 * 1024) : 0;

        resolve({
          duration: Math.round(duration * 100) / 100,
          size: Math.round(size * 100) / 100,
        });
      });
    });
  }

  /**
   * Get audio duration
   */
  async getAudioDuration(audioPath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(audioPath, (err, metadata) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(metadata.format.duration || 0);
      });
    });
  }

  /**
   * Create a simple test video
   */
  async createTestVideo(outputPath: string): Promise<Result<string>> {
    try {
      await ensureParentDir(outputPath);

      await new Promise<void>((resolve, reject) => {
        ffmpeg()
          .input('testsrc=duration=5:size=1080x1920:rate=30')
          .inputOptions(['-f', 'lavfi'])
          .outputOptions([
            '-c:v', 'libx264',
            '-preset', 'ultrafast',
            '-pix_fmt', 'yuv420p'
          ])
          .output(outputPath)
          .on('error', reject)
          .on('end', () => resolve())
          .run();
      });

      return ok(outputPath);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return err(new Error(`Failed to create test video: ${errorMessage}`));
    }
  }

  /**
   * Burn ASS/SRT captions into video
   */
  private burnCaptions(
    videoPath: string,
    captionsPath: string,
    outputPath: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      logger.info('Burning captions into video', { captionsPath });

      // Escape the path for FFmpeg filter (handle special characters)
      const escapedPath = captionsPath
        .replace(/\\/g, '/')
        .replace(/:/g, '\\:')
        .replace(/'/g, "\\'");

      ffmpeg(videoPath)
        .videoFilters(`ass='${escapedPath}'`)
        .outputOptions([
          '-c:v', 'libx264',
          '-preset', 'medium',
          '-crf', '20',
          '-profile:v', 'high',
          '-c:a', 'copy',
          '-movflags', '+faststart',
        ])
        .output(outputPath)
        .on('error', (err) => {
          logger.warn('ASS filter failed, trying subtitles filter', { error: err.message });
          // Fallback to subtitles filter
          this.burnCaptionsFallback(videoPath, captionsPath, outputPath)
            .then(resolve)
            .catch(reject);
        })
        .on('end', () => {
          logger.info('Captions burned successfully');
          resolve(outputPath);
        })
        .run();
    });
  }

  /**
   * Fallback caption burning using subtitles filter
   */
  private burnCaptionsFallback(
    videoPath: string,
    captionsPath: string,
    outputPath: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const escapedPath = captionsPath
        .replace(/\\/g, '/')
        .replace(/:/g, '\\:')
        .replace(/'/g, "\\'");

      ffmpeg(videoPath)
        .videoFilters(`subtitles='${escapedPath}'`)
        .outputOptions([
          '-c:v', 'libx264',
          '-preset', 'medium',
          '-crf', '20',
          '-c:a', 'copy',
        ])
        .output(outputPath)
        .on('error', reject)
        .on('end', () => resolve(outputPath))
        .run();
    });
  }

  /**
   * Test FFmpeg installation
   */
  async testInstallation(): Promise<boolean> {
    return new Promise((resolve) => {
      ffmpeg.getAvailableFormats((err) => {
        if (err) {
          logger.error('FFmpeg not installed or not in PATH', { error: err });
          resolve(false);
        } else {
          logger.info('FFmpeg is available');
          resolve(true);
        }
      });
    });
  }
}

export const ffmpegService = new FFmpegService();
