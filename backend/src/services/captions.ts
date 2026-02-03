import { writeFile, readFile } from 'fs/promises';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { getTempPath, generateFilename, ensureParentDir } from '../utils/helpers.js';
import type { ParsedScript, ScriptScene, WordTiming, Result } from '../types/index.js';
// ScriptScene is used in extractTimedWords
import { ok, err } from '../types/index.js';

/**
 * Caption Style Options
 */
export type CaptionStyle = 'karaoke' | 'bounce' | 'emoji' | 'simple';

export interface CaptionOptions {
  style: CaptionStyle;
  fontSize?: number;
  fontName?: string;
  primaryColor?: string;      // Default text color (BGR format for ASS)
  highlightColor?: string;    // Karaoke highlight color
  outlineColor?: string;      // Text outline color
  backgroundColor?: string;   // Background box color
  position?: 'bottom' | 'center' | 'top';
  maxWordsPerLine?: number;
  enableEmojis?: boolean;
  bounceEffect?: boolean;
}

interface TimedWord {
  word: string;
  startTime: number;
  endTime: number;
  isEmoji: boolean;
}

interface CaptionLine {
  words: TimedWord[];
  startTime: number;
  endTime: number;
}

/**
 * Caption Service for TikTok-style Karaoke Captions
 * 
 * Features:
 * - Word-by-word color change (white → yellow)
 * - Bouncing/scaling text effects
 * - Emoji support with animations
 * - Multiple style presets
 */
export class CaptionService {
  private readonly defaultOptions: CaptionOptions = {
    style: 'karaoke',
    fontSize: 52,
    fontName: 'Arial Black',
    primaryColor: '&H00FFFFFF',      // White (AABBGGRR format)
    highlightColor: '&H0000FFFF',    // Yellow
    outlineColor: '&H00000000',      // Black outline
    backgroundColor: '&H80000000',   // Semi-transparent black
    position: 'center',
    maxWordsPerLine: 3,              // Fewer words per line = faster updates
    enableEmojis: true,
    bounceEffect: true,
  };

  // Common emojis for tech/AI content
  private readonly techEmojis = ['🤖', '🚀', '💡', '⚡', '🔥', '✨', '🎯', '💪', '🧠', '🌍', '📈', '🎬', '👆', '❤️', '😎', '🔮'];

  /**
   * Generate ASS subtitle file with karaoke effects from script
   * @deprecated Use generateCaptionsFromText for accurate TTS sync
   */
  async generateCaptions(
    script: ParsedScript,
    audioDuration: number,
    options: Partial<CaptionOptions> = {}
  ): Promise<Result<string>> {
    // Extract all text from scenes
    const fullText = script.scenes.map(s => s.text).join(' ');
    return this.generateCaptionsFromText(fullText, audioDuration, options);
  }

  /**
   * Generate ASS subtitle file from raw text (same text sent to TTS)
   * This ensures captions match exactly what is being spoken
   */
  async generateCaptionsFromText(
    narrationText: string,
    audioDuration: number,
    options: Partial<CaptionOptions> = {},
    wordTimings?: WordTiming[]  // Actual TTS word timings
  ): Promise<Result<string>> {
    const opts = { ...this.defaultOptions, ...options };

    logger.info('Generating karaoke captions from narration text', { 
      style: opts.style, 
      textLength: narrationText.length,
      hasWordTimings: !!wordTimings && wordTimings.length > 0
    });

    try {
      // Step 1: Extract words with timing - use TTS timings if available
      let timedWords: TimedWord[];
      
      if (wordTimings && wordTimings.length > 0) {
        // Use exact TTS word timings
        timedWords = this.applyTTSWordTimings(narrationText, wordTimings);
        logger.info('Using exact TTS word timings for captions', { words: timedWords.length });
      } else {
        // Fallback to estimation
        timedWords = this.extractTimedWordsFromText(narrationText, audioDuration);
        logger.warn('No TTS word timings available, using estimation');
      }

      // Step 2: Group words into caption lines
      const captionLines = this.groupIntoLines(timedWords, opts.maxWordsPerLine || 3);

      // Step 3: Generate ASS content based on style
      let assContent: string;

      switch (opts.style) {
        case 'karaoke':
          assContent = this.generateKaraokeASS(captionLines, opts);
          break;
        case 'bounce':
          assContent = this.generateBounceASS(captionLines, opts);
          break;
        case 'emoji':
          assContent = this.generateEmojiASS(captionLines, opts);
          break;
        default:
          assContent = this.generateSimpleASS(captionLines, opts);
      }

      // Step 4: Write ASS file
      const outputPath = getTempPath(generateFilename('captions', 'ass'));
      await ensureParentDir(outputPath);
      await writeFile(outputPath, assContent, 'utf-8');

      logger.info('Captions generated successfully', { path: outputPath, lines: captionLines.length });
      return ok(outputPath);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Caption generation failed', { error: errorMessage });
      return err(new Error(`Failed to generate captions: ${errorMessage}`));
    }
  }

  /**
   * Apply TTS word timings to create accurately timed caption words
   * Ensures sequential, non-overlapping timing
   */
  private applyTTSWordTimings(narrationText: string, wordTimings: WordTiming[]): TimedWord[] {
    const timedWords: TimedWord[] = [];
    const textWords = this.tokenizeText(narrationText);
    
    // Map TTS word timings to our text words
    let timingIndex = 0;
    let lastEndTime = 0;
    
    for (const word of textWords) {
      if (!word || word.trim().length === 0) continue;
      
      const isEmoji = this.isEmoji(word);
      
      // Find matching timing - clean both for comparison
      const cleanWord = word.replace(/[.,!?;:'"]/g, '').toLowerCase();
      
      let matched = false;
      for (let i = timingIndex; i < wordTimings.length && i < timingIndex + 5; i++) {
        const timing = wordTimings[i];
        if (!timing) continue;
        
        const cleanTimingWord = timing.word.replace(/[.,!?;:'"]/g, '').toLowerCase();
        
        if (cleanTimingWord === cleanWord || 
            cleanTimingWord.includes(cleanWord) || 
            cleanWord.includes(cleanTimingWord)) {
          // Ensure this word doesn't start before the previous ended
          const startTime = Math.max(timing.startTime, lastEndTime);
          const endTime = Math.max(timing.endTime, startTime + 0.1);
          
          timedWords.push({
            word,
            startTime,
            endTime,
            isEmoji,
          });
          lastEndTime = endTime;
          timingIndex = i + 1;
          matched = true;
          break;
        }
      }
      
      // If no match found, place word after previous one
      if (!matched) {
        const startTime = lastEndTime;
        const wordDuration = 0.2; // Default 200ms per word
        const endTime = startTime + wordDuration;
        
        timedWords.push({
          word,
          startTime,
          endTime,
          isEmoji,
        });
        lastEndTime = endTime;
      }
    }
    
    return timedWords;
  }

  /**
   * Extract timed words from script scenes
   * @deprecated Use extractTimedWordsFromText for accurate TTS sync
   */
  private extractTimedWords(script: ParsedScript, audioDuration: number): TimedWord[] {
    const fullText = script.scenes.map(s => s.text).join(' ');
    return this.extractTimedWordsFromText(fullText, audioDuration);
  }

  /**
   * Extract timed words from raw narration text
   * Uses character-based proportional timing for accurate TTS sync
   */
  private extractTimedWordsFromText(narrationText: string, audioDuration: number): TimedWord[] {
    const allWords: TimedWord[] = [];
    
    // Tokenize the exact text that was sent to TTS
    const words = this.tokenizeText(narrationText);
    
    // Calculate total character weight
    let totalCharWeight = 0;
    for (const word of words) {
      totalCharWeight += this.getWordWeight(word);
    }
    
    // Calculate time per character unit based on actual audio duration
    const timePerCharUnit = audioDuration / Math.max(totalCharWeight, 1);
    
    // Assign precise timing based on character weight
    let currentTime = 0;
    
    for (const word of words) {
      const isEmoji = this.isEmoji(word);
      const charWeight = this.getWordWeight(word);
      const wordDuration = charWeight * timePerCharUnit;
      
      allWords.push({
        word,
        startTime: currentTime,
        endTime: currentTime + wordDuration,
        isEmoji,
      });
      
      currentTime += wordDuration;
    }

    return allWords;
  }

  /**
   * Get word weight based on how long it takes to speak
   * Accounts for TTS behavior: punctuation adds pauses, numbers expand, etc.
   */
  private getWordWeight(word: string): number {
    if (this.isEmoji(word)) {
      return 0.5; // Emojis are not spoken
    }
    
    // Base weight is character count
    let weight = word.length;
    
    // Punctuation adds pause time
    if (word.endsWith('.') || word.endsWith('!') || word.endsWith('?')) {
      weight += 2; // End of sentence pause
    } else if (word.endsWith(',') || word.endsWith(':') || word.endsWith(';')) {
      weight += 1; // Short pause
    }
    
    // Numbers are spoken as words (e.g., "2026" = "two thousand twenty six")
    const numberMatch = word.match(/\d+/);
    if (numberMatch) {
      const num = numberMatch[0];
      // Approximate spoken length of numbers
      if (num.length === 4) {
        weight += 8; // Year like "2026" takes time
      } else if (num.length >= 2) {
        weight += num.length * 2;
      }
    }
    
    // Percentage signs
    if (word.includes('%')) {
      weight += 3; // "percent" is spoken
    }
    
    // Abbreviations that expand (AI, US, etc.)
    if (word === 'AI' || word === 'A.I.') {
      weight = 4; // "A I" spoken as letters
    }
    
    // Minimum weight
    return Math.max(weight, 1);
  }

  /**
   * Tokenize text into words, preserving emojis
   */
  private tokenizeText(text: string): string[] {
    // Remove visual tags and clean text
    let cleanText = text
      .replace(/\[VISUAL:.*?\]/gi, '')
      .replace(/\[.*?\]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    // Split into words, keeping emojis as separate tokens
    const emojiRegex = /(\p{Emoji_Presentation}|\p{Extended_Pictographic})/gu;
    const tokens: string[] = [];
    
    // Replace emojis with placeholders, then split
    const parts = cleanText.split(emojiRegex);
    
    for (const part of parts) {
      if (this.isEmoji(part)) {
        tokens.push(part);
      } else {
        const words = part.trim().split(/\s+/).filter(w => w.length > 0);
        tokens.push(...words);
      }
    }

    return tokens;
  }

  /**
   * Check if string is an emoji
   */
  private isEmoji(str: string): boolean {
    const emojiRegex = /^(\p{Emoji_Presentation}|\p{Extended_Pictographic})$/u;
    return emojiRegex.test(str);
  }

  /**
   * Group words into display lines with guaranteed non-overlapping times
   */
  private groupIntoLines(words: TimedWord[], maxWords: number): CaptionLine[] {
    const lines: CaptionLine[] = [];
    let currentLine: TimedWord[] = [];

    for (const word of words) {
      currentLine.push(word);

      if (currentLine.length >= maxWords) {
        lines.push({
          words: [...currentLine],
          startTime: currentLine[0]!.startTime,
          endTime: currentLine[currentLine.length - 1]!.endTime,
        });
        currentLine = [];
      }
    }

    // Add remaining words
    if (currentLine.length > 0) {
      lines.push({
        words: currentLine,
        startTime: currentLine[0]!.startTime,
        endTime: currentLine[currentLine.length - 1]!.endTime,
      });
    }

    // CRITICAL: Ensure no overlap - each line ends exactly when next starts
    for (let i = 0; i < lines.length - 1; i++) {
      const currentLine = lines[i]!;
      const nextLine = lines[i + 1]!;
      
      // If this line would end after next line starts, cut it short
      if (currentLine.endTime >= nextLine.startTime) {
        currentLine.endTime = nextLine.startTime - 0.001; // 1ms gap
      }
    }

    return lines;
  }

  /**
   * Generate ASS header with Collisions set to Reverse (newer replaces older)
   */
  private generateASSHeader(opts: CaptionOptions): string {
    const positionY = opts.position === 'top' ? 100 : opts.position === 'center' ? 540 : 900;
    
    return `[Script Info]
Title: AI Video Captions
ScriptType: v4.00+
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: None
PlayResX: 1080
PlayResY: 1920
Collisions: Reverse

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${opts.fontName},${opts.fontSize},${opts.primaryColor},${opts.highlightColor},${opts.outlineColor},${opts.backgroundColor},-1,0,0,0,100,100,0,0,1,3,2,5,50,50,${positionY},1
Style: Highlight,${opts.fontName},${opts.fontSize},${opts.highlightColor},${opts.primaryColor},${opts.outlineColor},${opts.backgroundColor},-1,0,0,0,100,100,0,0,1,3,2,5,50,50,${positionY},1
Style: Emoji,${opts.fontName},${Math.round((opts.fontSize || 48) * 1.2)},${opts.primaryColor},${opts.highlightColor},${opts.outlineColor},&H00000000,-1,0,0,0,100,100,0,0,1,0,0,5,50,50,${positionY},1
Style: Bounce,${opts.fontName},${opts.fontSize},${opts.primaryColor},${opts.highlightColor},${opts.outlineColor},${opts.backgroundColor},-1,0,0,0,100,100,0,0,1,3,2,5,50,50,${positionY},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  }

  /**
   * Format time for ASS (H:MM:SS.cc)
   */
  private formatASSTime(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const cs = Math.floor((seconds % 1) * 100);
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${cs.toString().padStart(2, '0')}`;
  }

  /**
   * Generate TikTok-style Karaoke ASS (word-by-word highlight)
   * Fast-paced with snappy word changes - NO OVERLAP between lines
   */
  private generateKaraokeASS(lines: CaptionLine[], opts: CaptionOptions): string {
    let ass = this.generateASSHeader(opts);

    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      const line = lines[lineIndex]!;
      const nextLine = lines[lineIndex + 1];
      
      const startTime = this.formatASSTime(line.startTime);
      // End exactly when next line starts to prevent overlap
      const endTimeValue = nextLine ? nextLine.startTime : line.endTime + 0.05;
      const endTime = this.formatASSTime(endTimeValue);

      // Build karaoke text with \k timing tags (faster timing)
      let karaokeText = '';
      
      for (let i = 0; i < line.words.length; i++) {
        const word = line.words[i]!;
        // Convert to centiseconds, minimum 10cs for visibility
        const wordDuration = Math.max(10, Math.round((word.endTime - word.startTime) * 100));
        
        if (word.isEmoji && opts.enableEmojis) {
          // Emoji with quick pop animation
          karaokeText += `{\\kf${wordDuration}\\fscx130\\fscy130}${word.word} `;
        } else {
          // Regular word with fast karaoke fill effect
          karaokeText += `{\\kf${wordDuration}}${word.word} `;
        }
      }

      ass += `Dialogue: 0,${startTime},${endTime},Default,,0,0,0,,${karaokeText.trim()}\n`;
    }

    return ass;
  }

  /**
   * Generate Bounce-style ASS (words scale/bounce in) - Fast paced
   * Each line replaces the previous - NO OVERLAP
   */
  private generateBounceASS(lines: CaptionLine[], opts: CaptionOptions): string {
    let ass = this.generateASSHeader(opts);

    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      const line = lines[lineIndex]!;
      const nextLine = lines[lineIndex + 1];
      
      // End exactly when next line starts
      const lineEndTime = nextLine ? nextLine.startTime : line.endTime + 0.05;
      
      // Each word appears with a bounce animation, but line ends when next line starts
      for (let i = 0; i < line.words.length; i++) {
        const word = line.words[i]!;
        const nextWord = line.words[i + 1];
        
        const startTime = this.formatASSTime(word.startTime);
        // Word ends when next word starts, or when line ends
        const wordEndTime = nextWord ? nextWord.startTime : lineEndTime;
        const endTime = this.formatASSTime(wordEndTime);

        // Build the full line text with current word highlighted
        let lineText = '';
        for (let j = 0; j < line.words.length; j++) {
          const w = line.words[j]!;
          if (j < i) {
            // Previous words in highlight color
            lineText += `{\\c${opts.highlightColor}}${w.word} `;
          } else if (j === i) {
            // Current word with fast bounce animation (80ms up, 80ms down)
            lineText += `{\\c${opts.highlightColor}\\t(0,80,\\fscx125\\fscy125)\\t(80,160,\\fscx100\\fscy100)}${w.word} `;
          } else {
            // Future words in primary color (dimmed)
            lineText += `{\\c${opts.primaryColor}\\alpha&H60&}${w.word} `;
          }
        }

        ass += `Dialogue: 0,${startTime},${endTime},Bounce,,0,0,0,,${lineText.trim()}\n`;
      }
    }

    return ass;
  }

  /**
   * Generate Emoji-enhanced ASS (text with animated emojis) - Fast & fun
   * Only adds emojis to contextually relevant lines (not every line)
   * IMPORTANT: Each line ends exactly when the next starts to prevent overlap
   */
  private generateEmojiASS(lines: CaptionLine[], opts: CaptionOptions): string {
    let ass = this.generateASSHeader(opts);
    let lastEmojiLine = -3; // Track when we last added an emoji

    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      const line = lines[lineIndex]!;
      const nextLine = lines[lineIndex + 1];
      
      const startTime = this.formatASSTime(line.startTime);
      // End exactly when next line starts (no overlap), or at line end + tiny buffer for last line
      const endTimeValue = nextLine ? nextLine.startTime : line.endTime + 0.05;
      const endTime = this.formatASSTime(endTimeValue);

      let lineText = '';
      const lineContent = line.words.map(w => w.word).join(' ');
      
      // Only add emoji if:
      // 1. Line has strong contextual match
      // 2. At least 3 lines since last emoji (avoid spam)
      const contextEmoji = this.getContextEmojiIfRelevant(lineContent);
      const shouldAddEmoji = contextEmoji !== null && (lineIndex - lastEmojiLine >= 3);
      
      if (shouldAddEmoji && contextEmoji) {
        // Add opening emoji with quick pop animation
        const emojiAnim = `{\\fscx60\\fscy60\\t(0,60,\\fscx130\\fscy130)\\t(60,120,\\fscx100\\fscy100)}`;
        lineText += `${emojiAnim}${contextEmoji} `;
        lastEmojiLine = lineIndex;
      }

      // Build fast karaoke text with word timing
      for (let i = 0; i < line.words.length; i++) {
        const word = line.words[i]!;
        const wordDuration = Math.max(10, Math.round((word.endTime - word.startTime) * 100));
        
        if (word.isEmoji) {
          // Emoji with quick pop
          lineText += `{\\kf${wordDuration}\\t(0,60,\\fscx130\\fscy130)\\t(60,120,\\fscx100\\fscy100)}${word.word} `;
        } else {
          // Fast word highlight with color change
          lineText += `{\\kf${wordDuration}}${word.word} `;
        }
      }

      ass += `Dialogue: 0,${startTime},${endTime},Default,,0,0,0,,${lineText.trim()}\n`;
    }

    return ass;
  }

  /**
   * Generate Simple ASS (basic captions) - NO OVERLAP
   */
  private generateSimpleASS(lines: CaptionLine[], opts: CaptionOptions): string {
    let ass = this.generateASSHeader(opts);

    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      const line = lines[lineIndex]!;
      const nextLine = lines[lineIndex + 1];
      
      const startTime = this.formatASSTime(line.startTime);
      // End exactly when next line starts
      const endTimeValue = nextLine ? nextLine.startTime : line.endTime + 0.05;
      const endTime = this.formatASSTime(endTimeValue);
      const text = line.words.map(w => w.word).join(' ');

      ass += `Dialogue: 0,${startTime},${endTime},Default,,0,0,0,,${text}\n`;
    }

    return ass;
  }

  /**
   * Get context-appropriate emoji ONLY if there's a strong match
   * Returns null if no strong contextual match found
   */
  private getContextEmojiIfRelevant(text: string): string | null {
    const lowerText = text.toLowerCase();

    // Strong contextual matches - only return emoji for these
    if (lowerText.includes('ai') || lowerText.includes('artificial')) return '🤖';
    if (lowerText.includes('robot')) return '🦾';
    if (lowerText.includes('brain') || lowerText.includes('think')) return '🧠';
    if (lowerText.includes('future') || lowerText.includes('2026') || lowerText.includes('2030')) return '🔮';
    if (lowerText.includes('world') || lowerText.includes('global')) return '🌍';
    if (lowerText.includes('grow') || lowerText.includes('increase') || lowerText.includes('skyrocket')) return '📈';
    if (lowerText.includes('fast') || lowerText.includes('speed') || lowerText.includes('quick')) return '⚡';
    if (lowerText.includes('idea') || lowerText.includes('innovation') || lowerText.includes('breakthrough')) return '💡';
    if (lowerText.includes('crazy') || lowerText.includes('insane') || lowerText.includes('wild')) return '🔥';
    if (lowerText.includes('amazing') || lowerText.includes('incredible')) return '✨';
    if (lowerText.includes('health') || lowerText.includes('medical') || lowerText.includes('doctor')) return '🏥';
    if (lowerText.includes('money') || lowerText.includes('cost') || lowerText.includes('billion')) return '💰';
    if (lowerText.includes('love')) return '❤️';
    if (lowerText.includes('subscribe') || lowerText.includes('follow')) return '👆';
    if (lowerText.includes('comment')) return '💬';
    if (lowerText.includes('shock') || lowerText.includes('mind-blow') || lowerText.includes('blow your mind')) return '🤯';
    if (lowerText.includes('warning') || lowerText.includes('danger')) return '⚠️';
    if (lowerText.includes('job') || lowerText.includes('work') || lowerText.includes('career')) return '💼';

    // No strong match - return null (no emoji for this line)
    return null;
  }

  /**
   * Get context-appropriate emoji based on text content (always returns something)
   * Used by other styles that need a fallback
   */
  private getContextEmoji(text: string): string {
    return this.getContextEmojiIfRelevant(text) || '✨';
  }

  /**
   * Get available caption styles
   */
  getAvailableStyles(): CaptionStyle[] {
    return ['karaoke', 'bounce', 'emoji', 'simple'];
  }
}

export const captionService = new CaptionService();

