import axios from 'axios';
import { writeFile } from 'fs/promises';
import { config } from '../config/index.js';
import { logger, logAPICall } from '../utils/logger.js';
import { getTempPath, generateFilename, withRetry, ensureParentDir } from '../utils/helpers.js';
import type { AudioAsset, WordTiming, Result } from '../types/index.js';
import { ok, err } from '../types/index.js';

interface TTSTimepoint {
  markName: string;
  timeSeconds: number;
}

interface TTSResponseWithTimepoints {
  audioContent: string;
  timepoints?: TTSTimepoint[];
}

/**
 * Options for TTS audio generation
 */
export interface TTSOptions {
  voice?: string;
  speakingRate?: number;
  pitch?: number;
  outputPath?: string;
}

/**
 * Google Cloud Text-to-Speech Service using REST API with API Key
 * Uses v1beta1 API for word-level timing support
 */
export class TTSService {
  private readonly apiKey: string;
  private readonly endpoint: string;
  private readonly endpointBeta: string;
  private readonly voice: string;
  private readonly speakingRate: number;
  private readonly pitch: number;

  constructor() {
    this.apiKey = config.env.GOOGLE_CLOUD_TTS_API_KEY;
    this.endpoint = config.apis.googleTTS;
    this.endpointBeta = 'https://texttospeech.googleapis.com/v1beta1/text:synthesize';
    this.voice = config.env.TTS_VOICE;
    this.speakingRate = config.env.TTS_SPEAKING_RATE;
    this.pitch = config.env.TTS_PITCH;
  }

  /**
   * Generate natural-sounding audio from text with word-level timing
   * Uses v1beta1 API for timepoint support
   * 
   * @param text - The text to convert to speech
   * @param options - Optional TTS options (voice, speakingRate, pitch, outputPath)
   */
  async generateAudio(text: string, options?: TTSOptions): Promise<Result<AudioAsset>> {
    // Extract options with defaults from config
    const voice = options?.voice || this.voice;
    const speakingRate = options?.speakingRate ?? this.speakingRate;
    const pitch = options?.pitch ?? this.pitch;
    const outputPath = options?.outputPath;

    logAPICall('Google TTS', 'synthesizeSpeech', 'start', { 
      textLength: text.length,
      voice,
      speakingRate,
      pitch 
    });

    try {
      const audioPath = outputPath || getTempPath(generateFilename('audio', 'mp3'));
      await ensureParentDir(audioPath);

      // Clean and prepare text
      const cleanText = this.cleanText(text);
      
      // Get words for timing
      const words = this.getWords(cleanText);
      
      // Convert to SSML with mark tags for word timing
      const ssml = this.textToSSMLWithMarks(cleanText, words);

      // Use v1beta1 API which supports timepoints
      const requestBody = {
        input: { ssml },
        voice: {
          languageCode: 'en-US',
          name: voice,
        },
        audioConfig: {
          audioEncoding: 'MP3',
          speakingRate,
          pitch,
        },
        enableTimePointing: ['SSML_MARK'],
      };

      // Try v1beta1 API first for timepoint support
      let response: { data: TTSResponseWithTimepoints };
      let usedBetaAPI = false;
      
      try {
        response = await withRetry(
          async () => {
            const res = await axios.post<TTSResponseWithTimepoints>(
              `${this.endpointBeta}?key=${this.apiKey}`,
              requestBody,
              {
                headers: {
                  'Content-Type': 'application/json',
                },
                timeout: 60000,
              }
            );
            return res;
          },
          {
            maxAttempts: 2,
            onRetry: (attempt, error) => {
              logger.warn(`TTS beta retry ${attempt}`, { error });
            },
          }
        );
        usedBetaAPI = true;
        logger.info('Using v1beta1 API with word-level timing');
      } catch (betaError) {
        // Fallback to v1 API without timepoints
        logger.warn('v1beta1 API failed, falling back to v1 API', { error: betaError });
        
        // Remove enableTimePointing for v1 API
        const v1RequestBody = {
          input: { ssml: this.textToNaturalSSML(cleanText) },
          voice: {
            languageCode: 'en-US',
            name: this.voice,
          },
          audioConfig: {
            audioEncoding: 'MP3',
            speakingRate: this.speakingRate,
            pitch: this.pitch,
          },
        };
        
        response = await withRetry(
          async () => {
            const res = await axios.post<TTSResponseWithTimepoints>(
              `${this.endpoint}?key=${this.apiKey}`,
              v1RequestBody,
              {
                headers: {
                  'Content-Type': 'application/json',
                },
                timeout: 60000,
              }
            );
            return res;
          },
          {
            maxAttempts: 3,
            onRetry: (attempt, error) => {
              logger.warn(`TTS v1 retry ${attempt}`, { error });
            },
          }
        );
      }

      if (!response.data.audioContent) {
        throw new Error('No audio content received from TTS API');
      }

      // Decode base64 audio and write to file
      const audioBuffer = Buffer.from(response.data.audioContent, 'base64');
      await writeFile(audioPath, audioBuffer);

      // Parse word timings from beta API response or estimate
      let wordTimings: WordTiming[];
      let estimatedDuration: number;
      
      if (usedBetaAPI && response.data.timepoints && response.data.timepoints.length > 0) {
        // Use actual timepoints from Google TTS
        wordTimings = this.parseTimepointsToWordTimings(words, response.data.timepoints);
        const lastTiming = wordTimings[wordTimings.length - 1];
        estimatedDuration = lastTiming ? lastTiming.endTime + 0.3 : this.estimateDuration(words, cleanText);
        logger.info('Using Google TTS word-level timepoints', { timepointsCount: response.data.timepoints.length });
      } else {
        // Fallback to estimation
        estimatedDuration = this.estimateDuration(words, cleanText);
        wordTimings = this.estimateWordTimings(cleanText, words, estimatedDuration);
        logger.info('Using estimated word timings (no timepoints available)');
      }

      const audioAsset: AudioAsset = {
        localPath: audioPath,
        duration: Math.max(estimatedDuration, 10),
        sampleRate: 24000,
        format: 'mp3',
        wordTimings,
      };

      logAPICall('Google TTS', 'synthesizeSpeech', 'success', {
        duration: audioAsset.duration,
        characters: cleanText.length,
        voice: this.voice,
        wordCount: words.length,
        hasActualTimings: usedBetaAPI && !!response.data.timepoints,
      });

      return ok(audioAsset);
    } catch (error) {
      let errorMessage = 'Unknown error';
      
      if (axios.isAxiosError(error)) {
        const responseData = error.response?.data;
        const apiError = responseData?.error;
        
        if (apiError) {
          errorMessage = `${apiError.message || apiError.status} (Code: ${apiError.code || error.response?.status})`;
        } else if (error.response?.status === 400) {
          errorMessage = `Bad request: ${JSON.stringify(responseData)}`;
        } else if (error.response?.status === 403) {
          errorMessage = 'API key is invalid or TTS API is not enabled';
        } else if (error.response?.status === 429) {
          errorMessage = 'Rate limit exceeded. Try again later.';
        } else {
          errorMessage = error.message;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      logAPICall('Google TTS', 'synthesizeSpeech', 'error', { error: errorMessage });
      return err(new Error(`Failed to generate audio: ${errorMessage}`));
    }
  }

  /**
   * Convert plain text to natural-sounding SSML
   * Simplified for better compatibility with Neural2 voices
   */
  private textToNaturalSSML(text: string): string {
    // Escape special characters first
    let escapedText = this.escapeSSML(text);
    
    // Split into sentences
    const sentences = escapedText.split(/(?<=[.!?])\s+/);
    
    let ssml = '<speak>';
    
    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i]?.trim() || '';
      if (!sentence) continue;
      
      ssml += sentence;
      
      // Add natural pause between sentences
      if (i < sentences.length - 1) {
        ssml += ' <break time="300ms"/> ';
      }
    }
    
    ssml += '</speak>';
    return ssml;
  }

  /**
   * Clean text for TTS processing
   */
  private cleanText(text: string): string {
    return (
      text
        // Remove visual tags
        .replace(/\[VISUAL:[^\]]+\]/gi, '')
        // Remove timestamps
        .replace(/\[\d{2}:\d{2}\]/g, '')
        // Clean up multiple spaces
        .replace(/\s+/g, ' ')
        // Remove special characters that might cause issues
        .replace(/[*#_~`]/g, '')
        // Convert common abbreviations for better pronunciation
        .replace(/\bAI\b/g, 'A.I.')
        .replace(/\bUI\b/g, 'U.I.')
        .replace(/\bAPI\b/g, 'A.P.I.')
        .replace(/\bGPT\b/g, 'G.P.T.')
        .replace(/\bML\b/g, 'M.L.')
        // Handle numbers with commas
        .replace(/(\d),(\d)/g, '$1$2')
        // Trim
        .trim()
    );
  }

  /**
   * Extract words from text for timing
   */
  private getWords(text: string): string[] {
    return text
      .split(/\s+/)
      .filter(w => w.length > 0)
      .map(w => w.trim());
  }

  /**
   * Convert text to SSML with mark tags for word-level timing
   */
  private textToSSMLWithMarks(text: string, words: string[]): string {
    let ssml = '<speak>';
    
    // Build SSML with a mark before each word
    let wordIndex = 0;
    const sentences = text.split(/(?<=[.!?])\s+/);
    
    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i]?.trim() || '';
      if (!sentence) continue;
      
      const sentenceWords = sentence.split(/\s+/);
      
      for (const word of sentenceWords) {
        if (!word) continue;
        
        // Add mark before word with index
        ssml += `<mark name="w${wordIndex}"/>${this.escapeSSML(word)} `;
        wordIndex++;
      }
      
      // Add pause between sentences
      if (i < sentences.length - 1) {
        ssml += '<break time="300ms"/>';
      }
    }
    
    // Add final mark to capture end time
    ssml += `<mark name="end"/>`;
    ssml += '</speak>';
    
    return ssml;
  }

  /**
   * Estimate word timings based on text analysis
   * Accounts for pauses at punctuation and word complexity
   */
  private estimateWordTimings(text: string, words: string[], totalDuration: number): WordTiming[] {
    const wordTimings: WordTiming[] = [];
    
    // Calculate weight for each word based on:
    // 1. Character count (longer words take longer)
    // 2. Punctuation (adds pause)
    // 3. Complex words (numbers, abbreviations)
    
    let totalWeight = 0;
    const wordWeights: number[] = [];
    
    for (const word of words) {
      let weight = word.length; // Base: character count
      
      // Add pause weight for punctuation
      if (word.endsWith('.') || word.endsWith('!') || word.endsWith('?')) {
        weight += 4; // Sentence pause
      } else if (word.endsWith(',') || word.endsWith(';') || word.endsWith(':')) {
        weight += 2; // Comma pause
      } else if (word.endsWith('-')) {
        weight += 1; // Dash pause
      }
      
      // Numbers take longer to pronounce
      if (/\d/.test(word)) {
        weight += 2;
      }
      
      // Abbreviations with periods (A.I.) take longer
      if (/[A-Z]\.[A-Z]/.test(word)) {
        weight += 3;
      }
      
      wordWeights.push(weight);
      totalWeight += weight;
    }
    
    // Distribute duration based on weights
    let currentTime = 0;
    
    for (let i = 0; i < words.length; i++) {
      const word = words[i]!;
      const weight = wordWeights[i] || 1;
      const wordDuration = (weight / totalWeight) * totalDuration;
      
      wordTimings.push({
        word,
        startTime: currentTime,
        endTime: currentTime + wordDuration,
      });
      
      currentTime += wordDuration;
    }
    
    logger.debug(`Estimated ${wordTimings.length} word timings`, { totalDuration });
    return wordTimings;
  }

  /**
   * Parse Google TTS timepoints to word timings
   */
  private parseTimepointsToWordTimings(words: string[], timepoints: TTSTimepoint[]): WordTiming[] {
    const wordTimings: WordTiming[] = [];
    
    // Build a map of mark name to time
    const timepointMap = new Map<string, number>();
    for (const tp of timepoints) {
      timepointMap.set(tp.markName, tp.timeSeconds);
    }
    
    // Get end time (if available)
    const endTime = timepointMap.get('end') || 0;
    
    // Create word timings from timepoints
    for (let i = 0; i < words.length; i++) {
      const word = words[i]!;
      const startTime = timepointMap.get(`w${i}`) ?? 0;
      
      // End time is start of next word, or use estimation
      let wordEndTime: number;
      if (i < words.length - 1) {
        const nextStart = timepointMap.get(`w${i + 1}`);
        wordEndTime = nextStart ?? startTime + 0.25;
      } else {
        wordEndTime = endTime > startTime ? endTime : startTime + 0.3;
      }
      
      wordTimings.push({
        word,
        startTime,
        endTime: wordEndTime,
      });
    }
    
    logger.debug(`Parsed ${wordTimings.length} word timings from Google TTS timepoints`);
    return wordTimings;
  }

  /**
   * Estimate audio duration based on word count and punctuation
   */
  private estimateDuration(words: string[], cleanText: string): number {
    const wordsPerMinute = 150 * this.speakingRate;
    const baseDuration = (words.length / wordsPerMinute) * 60;
    
    // Add time for pauses (sentences end with . ! ?)
    const sentenceCount = (cleanText.match(/[.!?]/g) || []).length;
    const pauseTime = sentenceCount * 0.3; // 300ms pause per sentence
    
    return baseDuration + pauseTime;
  }

  /**
   * Generate audio with custom SSML
   */
  async generateAudioWithSSML(ssml: string, outputPath?: string): Promise<Result<AudioAsset>> {
    logAPICall('Google TTS', 'synthesizeSpeechSSML', 'start');

    try {
      const audioPath = outputPath || getTempPath(generateFilename('audio', 'mp3'));
      await ensureParentDir(audioPath);

      const requestBody = {
        input: { ssml },
        voice: {
          languageCode: 'en-US',
          name: this.voice,
        },
        audioConfig: {
          audioEncoding: 'MP3',
          speakingRate: this.speakingRate,
          pitch: this.pitch,
        },
      };

      const response = await axios.post<{ audioContent: string }>(
        `${this.endpoint}?key=${this.apiKey}`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 60000,
        }
      );

      if (!response.data.audioContent) {
        throw new Error('No audio content received');
      }

      const audioBuffer = Buffer.from(response.data.audioContent, 'base64');
      await writeFile(audioPath, audioBuffer);

      const audioAsset: AudioAsset = {
        localPath: audioPath,
        duration: 30,
        sampleRate: 24000,
        format: 'mp3',
      };

      logAPICall('Google TTS', 'synthesizeSpeechSSML', 'success');
      return ok(audioAsset);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logAPICall('Google TTS', 'synthesizeSpeechSSML', 'error', { error: errorMessage });
      return err(new Error(`Failed to generate SSML audio: ${errorMessage}`));
    }
  }

  /**
   * Create SSML with pauses and emphasis for script scenes
   */
  createSSMLFromScript(scenes: Array<{ text: string; duration: number }>): string {
    let ssml = '<speak>';

    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      if (!scene) continue;
      
      const cleanText = this.escapeSSML(this.cleanText(scene.text));
      
      ssml += cleanText;
      
      // Add pause between scenes
      if (i < scenes.length - 1) {
        ssml += ' <break time="400ms"/> ';
      }
    }

    ssml += '</speak>';
    return ssml;
  }

  /**
   * Escape special characters for SSML
   */
  private escapeSSML(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  /**
   * List available voices using REST API
   */
  async listVoices(languageCode = 'en-US'): Promise<string[]> {
    try {
      const response = await axios.get<{ voices: Array<{ name: string; languageCodes: string[] }> }>(
        `https://texttospeech.googleapis.com/v1/voices?key=${this.apiKey}&languageCode=${languageCode}`,
        { timeout: 10000 }
      );
      
      return (response.data.voices || [])
        .filter(v => v.languageCodes.includes(languageCode))
        .map(v => v.name);
    } catch (error) {
      logger.error('Failed to list voices', { error });
      return [];
    }
  }

  /**
   * Get recommended voices for natural speech
   */
  getRecommendedVoices(): string[] {
    return [
      // Neural2 voices - very natural
      'en-US-Neural2-D', // Male, conversational
      'en-US-Neural2-F', // Female, conversational
      'en-US-Neural2-A', // Male, professional
      'en-US-Neural2-C', // Female, warm
      'en-US-Neural2-H', // Female, friendly
      'en-US-Neural2-I', // Male, casual
      'en-US-Neural2-J', // Male, enthusiastic
      // Journey voices - storytelling
      'en-US-Journey-D', // Male narrator
      'en-US-Journey-F', // Female narrator
      // Studio voices - professional
      'en-US-Studio-M', // Male studio
      'en-US-Studio-O', // Female studio
    ];
  }

  /**
   * Test the API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const voices = await this.listVoices();
      return voices.length > 0;
    } catch (error) {
      logger.error('Google TTS connection test failed', { error });
      return false;
    }
  }
}

export const ttsService = new TTSService();
