/**
 * AI Video Automation Pipeline
 * 
 * A complete automation solution for generating and uploading YouTube Shorts
 * using a hybrid approach with Pexels stock videos and Stability AI images.
 * 
 * @module ai-video-automation
 */

// Configuration
export { config } from './config/index.js';

// Types
export * from './types/index.js';

// Services
export { perplexityService, PerplexityService } from './services/perplexity.js';
export { ttsService, TTSService } from './services/tts.js';
export { pexelsService, PexelsService } from './services/pexels.js';
export { pollinationsService, PollinationsService, stabilityService, StabilityService } from './services/pollinations.js';
export { ffmpegService, FFmpegService } from './services/ffmpeg.js';
export { youtubeService, YouTubeService } from './services/youtube.js';
export { sheetsService, SheetsService } from './services/sheets.js';

// Pipeline
export { pipelineOrchestrator, PipelineOrchestrator } from './pipeline/orchestrator.js';

// Utilities
export { logger, logPhase, logTiming, logAPICall } from './utils/logger.js';
export * from './utils/helpers.js';

/**
 * Main entry point for programmatic usage
 */
export async function generateVideo(options: {
  topic: string;
  title?: string;
  description?: string;
  tags?: string[];
  privacyStatus?: 'private' | 'unlisted' | 'public';
  uploadToYouTube?: boolean;
  logToSheets?: boolean;
}) {
  const { pipelineOrchestrator } = await import('./pipeline/orchestrator.js');
  return pipelineOrchestrator.run(options);
}

/**
 * Test all API connections
 */
export async function testAllAPIs(): Promise<Record<string, boolean>> {
  const results: Record<string, boolean> = {};

  const { ffmpegService } = await import('./services/ffmpeg.js');
  const { perplexityService } = await import('./services/perplexity.js');
  const { ttsService } = await import('./services/tts.js');
  const { pexelsService } = await import('./services/pexels.js');
  const { pollinationsService } = await import('./services/pollinations.js');
  const { youtubeService } = await import('./services/youtube.js');
  const { sheetsService } = await import('./services/sheets.js');

  results['ffmpeg'] = await ffmpegService.testInstallation();
  results['perplexity'] = await perplexityService.testConnection();
  results['tts'] = await ttsService.testConnection();
  results['pexels'] = await pexelsService.testConnection();
  results['pollinations'] = await pollinationsService.testConnection();
  results['youtube'] = await youtubeService.testConnection();
  results['sheets'] = await sheetsService.testConnection();

  return results;
}

// Run CLI if executed directly
if (process.argv[1]?.endsWith('index.ts') || process.argv[1]?.endsWith('index.js')) {
  import('./cli.js');
}

