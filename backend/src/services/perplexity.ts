import axios, { AxiosError } from 'axios';
import { config } from '../config/index.js';
import { logger, logAPICall } from '../utils/logger.js';
import { withRetry } from '../utils/helpers.js';
import type { ParsedScript, ScriptScene, PerplexityResponse, Result } from '../types/index.js';
import { ok, err } from '../types/index.js';

/**
 * Perplexity AI Service for script generation
 */
export class PerplexityService {
  private readonly apiKey: string;
  private readonly endpoint: string;
  private readonly model = 'sonar-pro'; // Updated model name for 2026

  constructor() {
    this.apiKey = config.env.PERPLEXITY_API_KEY;
    this.endpoint = config.apis.perplexity;
  }

  /**
   * Generate a script with visual tags for a given topic
   */
  async generateScript(topic: string): Promise<Result<ParsedScript>> {
    logAPICall('Perplexity', 'generateScript', 'start', { topic });

    try {
      const prompt = config.prompts.scriptGeneration.replace('{TOPIC}', topic);

      const response = await withRetry(
        async () => {
          const res = await axios.post<PerplexityResponse>(
            this.endpoint,
            {
              model: this.model,
              messages: [
                {
                  role: 'system',
                  content:
                    `You are a viral TikTok/YouTube Shorts scriptwriter. Create scripts with EXACTLY 5 DISTINCT SCENES.

CRITICAL RULES:
1. Write EXACTLY 5 separate paragraphs, each with [VISUAL:], [STYLE:], AND [PEXELS:] tags
2. Each scene must have a DIFFERENT visual concept - no repeating the same imagery
3. Write like you're telling an exciting story to a friend - casual, energetic, punchy
4. NEVER use bullet points, numbered lists, or words like "first", "second", "number one"
5. Each [VISUAL:] must be a DETAILED prompt for AI image generation (photorealistic, specific)
6. Each [STYLE:] must be a short style cue (2-5 words), e.g. "photorealistic cinematic", "documentary", "3d render"
7. Each [PEXELS:] must be 2-3 word search query for finding RELEVANT stock footage

SCENE STRUCTURE (5 scenes required):
- Scene 1: Hook - grab attention with shocking fact/question
- Scene 2: Main insight - the core interesting information  
- Scene 3: Supporting detail - expand on the main point
- Scene 4: Mind-blowing fact - the "wow" moment
- Scene 5: Call-to-action - subscribe/like/comment prompt

VISUAL TAG EXAMPLES:
- For "India food facts": "Close-up of colorful Indian thali with dal, rice, naan, and curries, steam rising, warm restaurant lighting"
- For "Space exploration": "Mars rover on red dusty surface, rocky terrain, orange sky, NASA style realistic photograph"
- For "AI technology": "Robot arm assembling electronics in factory, blue LED lights, precision engineering, cinematic"

PEXELS TAG EXAMPLES:
- For "India food facts": "indian cuisine", "street food india", "cooking spices"
- For "Space exploration": "mars planet", "space rocket", "astronaut spacewalk"  
- For "AI technology": "robot factory", "artificial intelligence", "technology lab"

Each visual should show DIFFERENT content: different settings, different subjects, different moods.
ALWAYS include both [VISUAL:] and [PEXELS:] tags for every scene!`,
                },
                {
                  role: 'user',
                  content: prompt,
                },
              ],
              max_tokens: 2048,
              temperature: 0.7,
            },
            {
              headers: {
                Authorization: `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
              },
              timeout: 30000,
            }
          );
          return res;
        },
        {
          maxAttempts: 3,
          retryCondition: (error) => {
            if (error instanceof AxiosError) {
              const status = error.response?.status;
              return status === 429 || status === 500 || status === 503;
            }
            return false;
          },
          onRetry: (attempt, error) => {
            logger.warn(`Perplexity API retry ${attempt}`, { error });
          },
        }
      );

      const scriptText = response.data.choices[0]?.message.content ?? '';
      const parsedScript = this.parseScript(topic, scriptText);

      logAPICall('Perplexity', 'generateScript', 'success', {
        topic,
        scenes: parsedScript.scenes.length,
        totalDuration: parsedScript.totalDuration,
      });

      return ok(parsedScript);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logAPICall('Perplexity', 'generateScript', 'error', { error: errorMessage });
      return err(new Error(`Failed to generate script: ${errorMessage}`));
    }
  }

  /**
   * Parse raw script text into structured format
   */
  private parseScript(topic: string, scriptText: string): ParsedScript {
    const scenes: ScriptScene[] = [];

    // Extract all scenes with timestamps, visual tags, and pexels tags
    // Pattern: [00:00] "text" [VISUAL: description] [STYLE: optional] [PEXELS: query]
    const scenePattern = /\[(\d{2}:\d{2})\]\s*"?([^[]*?)"?\s*\n?\s*\[VISUAL:\s*([^\]]+)\]\s*(?:\n?\s*\[STYLE:\s*([^\]]+)\])?\s*(?:\n?\s*\[PEXELS:\s*([^\]]+)\])?/gi;
    let match;
    let index = 0;

    while ((match = scenePattern.exec(scriptText)) !== null) {
      const timestamp = match[1] ?? '00:00';
      const text = (match[2] ?? '').trim().replace(/^"|"$/g, '');
      const visualDescription = (match[3] ?? '').trim();
      const visualStyle = (match[4] ?? '').trim() || undefined;
      const pexelsQuery = (match[5] ?? '').trim() || this.extractPexelsQuery(visualDescription, topic);

      const startTime = this.parseTimestampToSeconds(timestamp);
      const classification = this.classifyVisual(visualDescription);

      scenes.push({
        index,
        timestamp,
        startTime,
        duration: 0, // Will be calculated after all scenes are parsed
        text,
        visualDescription,
        visualStyle,
        pexelsQuery,
        mediaType: classification.type,
        source: classification.source,
      });

      index++;
    }

    // If no scenes found, try alternative parsing
    if (scenes.length === 0) {
      const altScenes = this.parseAlternativeFormat(scriptText, topic);
      scenes.push(...altScenes);
    }

    // Calculate durations based on next scene start time
    for (let i = 0; i < scenes.length; i++) {
      const currentScene = scenes[i];
      const nextScene = scenes[i + 1];

      if (currentScene) {
        if (nextScene) {
          currentScene.duration = nextScene.startTime - currentScene.startTime;
        } else {
          // Last scene: use remaining time up to max duration
          currentScene.duration = Math.min(10, config.video.maxDuration - currentScene.startTime);
        }
      }
    }

    // Generate title from topic
    const title = this.generateTitle(topic);

    const totalDuration = scenes.reduce((sum, s) => sum + s.duration, 0);

    return {
      title,
      topic,
      fullText: scriptText,
      scenes,
      totalDuration: Math.min(totalDuration, config.video.maxDuration),
    };
  }

  /**
   * Alternative parsing for scripts that don't follow the exact format
   * Handles flowing narratives by splitting on [VISUAL:] tags
   */
  private parseAlternativeFormat(scriptText: string, topic: string): ScriptScene[] {
    const scenes: ScriptScene[] = [];
    
    // Find all [VISUAL:], [STYLE:], and [PEXELS:] tags
    const visualPattern = /\[VISUAL:\s*([^\]]+)\]/gi;
    const stylePattern = /\[STYLE:\s*([^\]]+)\]/gi;
    const pexelsPattern = /\[PEXELS:\s*([^\]]+)\]/gi;
    
    const visuals: { description: string; index: number }[] = [];
    const styles: { style: string; index: number }[] = [];
    const pexelsQueries: { query: string; index: number }[] = [];
    let match;
    
    while ((match = visualPattern.exec(scriptText)) !== null) {
      visuals.push({
        description: match[1]?.trim() ?? '',
        index: match.index,
      });
    }
    
    while ((match = stylePattern.exec(scriptText)) !== null) {
      styles.push({
        style: match[1]?.trim() ?? '',
        index: match.index,
      });
    }

    while ((match = pexelsPattern.exec(scriptText)) !== null) {
      pexelsQueries.push({
        query: match[1]?.trim() ?? '',
        index: match.index,
      });
    }
    
    if (visuals.length === 0) {
      // No visuals found, create a single scene with all text
      const cleanText = this.cleanScriptText(scriptText);
      if (cleanText) {
        scenes.push({
          index: 0,
          timestamp: '00:00',
          startTime: 0,
          duration: 10,
          text: cleanText,
          visualDescription: `${topic}, photorealistic, cinematic lighting`,
          pexelsQuery: this.extractPexelsQuery('', topic),
          mediaType: 'image',
          source: 'stability',
        });
      }
      return scenes;
    }
    
    // Extract text segments between visuals
    let lastEnd = 0;
    let currentTime = 0;
    
    for (let i = 0; i < visuals.length; i++) {
      const visual = visuals[i]!;
      
      // Get text before this visual
      const textBefore = scriptText.substring(lastEnd, visual.index);
      const cleanText = this.cleanScriptText(textBefore);
      
      // Find the corresponding pexels query (the one closest after this visual)
      const pexelsQuery = pexelsQueries.find(p => p.index > visual.index)?.query 
        || this.extractPexelsQuery(visual.description, topic);
      const visualStyle = styles.find(s => s.index > visual.index)?.style || undefined;
      
      // Skip if no text
      if (!cleanText) {
        lastEnd = visual.index + `[VISUAL: ${visual.description}]`.length;
        continue;
      }
      
      const classification = this.classifyVisual(visual.description);
      const defaultDuration = classification.source === 'stability' 
        ? config.scenes.aiImageDuration 
        : config.scenes.pexelsDuration;
      
      scenes.push({
        index: scenes.length,
        timestamp: this.formatTimestamp(currentTime),
        startTime: currentTime,
        duration: defaultDuration,
        text: cleanText,
        visualDescription: visual.description,
        visualStyle,
        pexelsQuery,
        mediaType: classification.type,
        source: classification.source,
      });
      
      currentTime += defaultDuration;
      lastEnd = visual.index + `[VISUAL: ${visual.description}]`.length;
    }
    
    // Handle any remaining text after the last visual
    if (lastEnd < scriptText.length) {
      const remainingText = this.cleanScriptText(scriptText.substring(lastEnd));
      if (remainingText && scenes.length > 0) {
        // Append to last scene
        const lastScene = scenes[scenes.length - 1]!;
        lastScene.text += ' ' + remainingText;
      }
    }
    
    return scenes;
  }
  
  /**
   * Extract a good Pexels search query from visual description or topic
   */
  private extractPexelsQuery(visualDescription: string, topic: string): string {
    // Remove common AI prompt words that don't help Pexels search
    const removeWords = [
      'photorealistic', 'cinematic', 'lighting', 'dramatic', 'glowing', 'futuristic',
      'holographic', 'neural', 'network', 'visualization', 'abstract', 'modern',
      'professional', 'high quality', 'detailed', '4k', 'hd', 'realistic',
      'beautiful', 'stunning', 'amazing', 'incredible', 'epic', 'vibrant',
      'with', 'and', 'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of'
    ];
    
    // Extract key nouns from visual description
    let source = visualDescription || topic;
    let words = source.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !removeWords.includes(w));
    
    // Get the most relevant 2-3 words
    const priorityWords = words.filter(w => 
      !['style', 'scene', 'shot', 'view', 'image', 'photo', 'picture', 'video'].includes(w)
    );
    
    if (priorityWords.length >= 2) {
      return priorityWords.slice(0, 3).join(' ');
    }
    
    // Fallback: use topic keywords
    words = topic.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !removeWords.includes(w));
    
    return words.slice(0, 3).join(' ') || 'technology innovation';
  }
  
  /**
   * Clean script text by removing timestamps, visual tags, and extra whitespace
   */
  /**
   * Clean script text to extract ONLY spoken narration
   * Removes all metadata: timestamps, visual tags, pexels tags, formatting
   */
  private cleanScriptText(text: string): string {
    return text
      .replace(/\[\d{2}:\d{2}\]/g, '') // Remove timestamps
      .replace(/\[VISUAL:[^\]]*\]/gi, '') // Remove visual tags
      .replace(/\[PEXELS:[^\]]*\]/gi, '') // Remove pexels tags
      .replace(/\[STYLE:[^\]]*\]/gi, '') // Remove style tags
      .replace(/\[[^\]]*\]/g, '') // Remove any other bracketed content
      .replace(/^["']|["']$/gm, '') // Remove quotes at start/end of lines
      .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove markdown bold
      .replace(/\*([^*]+)\*/g, '$1') // Remove markdown italic
      .replace(/_([^_]+)_/g, '$1') // Remove underscore formatting
      .replace(/#\w+/g, '') // Remove hashtags
      .replace(/\n+/g, ' ') // Replace newlines with spaces
      .replace(/\s+/g, ' ') // Collapse whitespace
      .trim();
  }

  /**
   * Classify visual description as generic (Pexels) or specific (Stability AI)
   */
  private classifyVisual(description: string): { type: 'video' | 'image'; source: 'pexels' | 'stability' } {
    const lowerDesc = description.toLowerCase();

    const isSpecific = config.classification.specificKeywords.some((keyword) => lowerDesc.includes(keyword.toLowerCase()));

    if (isSpecific) {
      return { type: 'image', source: 'stability' };
    }

    return { type: 'video', source: 'pexels' };
  }

  /**
   * Parse timestamp string to seconds
   */
  private parseTimestampToSeconds(timestamp: string): number {
    const parts = timestamp.split(':');
    const minutes = parseInt(parts[0] ?? '0', 10);
    const seconds = parseInt(parts[1] ?? '0', 10);
    return minutes * 60 + seconds;
  }

  /**
   * Format seconds to timestamp string
   */
  private formatTimestamp(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Generate video title from topic
   */
  private generateTitle(topic: string): string {
    // Capitalize first letter of each word
    const formatted = topic
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

    return `${formatted} #Shorts`;
  }

  /**
   * Test the API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await axios.post(
        this.endpoint,
        {
          model: this.model,
          messages: [{ role: 'user', content: 'Hello' }],
          max_tokens: 10,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );
      return response.status === 200;
    } catch (error) {
      logger.error('Perplexity API connection test failed', { error });
      return false;
    }
  }
}

export const perplexityService = new PerplexityService();

