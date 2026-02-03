#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { config } from './config/index.js';
import { logger } from './utils/logger.js';
import { ensureDirectories } from './utils/helpers.js';
import { pipelineOrchestrator } from './pipeline/orchestrator.js';
import { perplexityService } from './services/perplexity.js';
import { ttsService } from './services/tts.js';
import { pexelsService } from './services/pexels.js';
import { pollinationsService } from './services/pollinations.js';
import { ffmpegService } from './services/ffmpeg.js';
import { youtubeService } from './services/youtube.js';
import { sheetsService } from './services/sheets.js';

const program = new Command();

program
  .name('ai-video-automation')
  .description('AI Video Automation Pipeline for YouTube Shorts')
  .version('1.0.0');

/**
 * Generate command - Create a new video
 */
program
  .command('generate')
  .description('Generate a new YouTube Short video')
  .requiredOption('-t, --topic <topic>', 'Topic for the video')
  .option('--title <title>', 'Custom video title')
  .option('--description <description>', 'Custom video description')
  .option('--tags <tags>', 'Comma-separated tags')
  .option('--privacy <status>', 'Privacy status: private, unlisted, public', 'private')
  .option('--no-upload', 'Skip YouTube upload (save locally only)')
  .option('--no-log', 'Skip Google Sheets logging')
  .option('--captions', 'Enable TikTok-style karaoke captions')
  .option('--caption-style <style>', 'Caption style: karaoke, bounce, emoji, simple', 'karaoke')
  .action(async (options) => {
    console.log(chalk.blue.bold('\n🎬 AI Video Automation Pipeline\n'));
    console.log(chalk.gray(`Topic: ${options.topic}`));
    console.log(chalk.gray(`Privacy: ${options.privacy}`));
    console.log(chalk.gray(`Upload: ${options.upload !== false ? 'Yes' : 'No'}`));
    if (options.captions) {
      console.log(chalk.magenta(`Captions: ${options.captionStyle} style 🎵`));
    }
    console.log();

    const spinner = ora('Starting pipeline...').start();

    try {
      const result = await pipelineOrchestrator.run({
        topic: options.topic,
        title: options.title,
        description: options.description,
        tags: options.tags ? options.tags.split(',').map((t: string) => t.trim()) : undefined,
        privacyStatus: options.privacy,
        uploadToYouTube: options.upload !== false,
        logToSheets: options.log !== false,
        enableCaptions: options.captions === true,
        captionStyle: options.captionStyle,
      });

      spinner.stop();

      if (result.success) {
        console.log(chalk.green.bold('\n✅ Video generated successfully!\n'));
        console.log(chalk.white('📊 Results:'));
        console.log(chalk.gray(`   Title: ${result.title}`));
        console.log(chalk.gray(`   Duration: ${result.duration}s`));
        console.log(chalk.gray(`   Cost: $${result.cost.total.toFixed(4)}`));
        console.log(chalk.gray(`   Video Path: ${result.videoPath}`));

        if (result.videoId) {
          console.log(chalk.cyan(`   Watch URL: https://youtube.com/shorts/${result.videoId}`));
        }

        console.log(chalk.white('\n⏱️ Timing:'));
        console.log(chalk.gray(`   Script: ${Math.round(result.metrics.scriptGenerationTime / 1000)}s`));
        console.log(chalk.gray(`   Audio: ${Math.round(result.metrics.audioGenerationTime / 1000)}s`));
        console.log(chalk.gray(`   Media: ${Math.round(result.metrics.mediaFetchTime / 1000)}s`));
        console.log(chalk.gray(`   Render: ${Math.round(result.metrics.renderTime / 1000)}s`));
        console.log(chalk.gray(`   Upload: ${Math.round(result.metrics.uploadTime / 1000)}s`));
        console.log(chalk.gray(`   Total: ${Math.round(result.metrics.totalTime / 1000)}s`));

        if (result.errors.length > 0) {
          console.log(chalk.yellow('\n⚠️ Warnings:'));
          result.errors.forEach((err) => {
            console.log(chalk.yellow(`   [${err.phase}] ${err.message}`));
          });
        }
      } else {
        console.log(chalk.red.bold('\n❌ Video generation failed\n'));
        result.errors.forEach((err) => {
          console.log(chalk.red(`   [${err.phase}] ${err.message}`));
        });
      }
    } catch (error) {
      spinner.stop();
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.log(chalk.red.bold(`\n❌ Error: ${errorMessage}\n`));
      process.exit(1);
    }
  });

/**
 * Test APIs command
 */
program
  .command('test-apis')
  .description('Test all API connections')
  .action(async () => {
    console.log(chalk.blue.bold('\n🔧 Testing API Connections\n'));

    const tests = [
      { name: 'FFmpeg', test: () => ffmpegService.testInstallation() },
      { name: 'Perplexity AI', test: () => perplexityService.testConnection() },
      { name: 'Google TTS', test: () => ttsService.testConnection() },
      { name: 'Pexels', test: () => pexelsService.testConnection() },
      { name: 'Pollinations AI (FREE)', test: () => pollinationsService.testConnection() },
      { name: 'YouTube', test: () => youtubeService.testConnection() },
      { name: 'Google Sheets', test: () => sheetsService.testConnection() },
    ];

    let allPassed = true;

    for (const { name, test } of tests) {
      const spinner = ora(`Testing ${name}...`).start();

      try {
        const result = await test();
        if (result) {
          spinner.succeed(chalk.green(`${name}: Connected`));
        } else {
          spinner.fail(chalk.red(`${name}: Failed`));
          allPassed = false;
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        spinner.fail(chalk.red(`${name}: ${errorMessage}`));
        allPassed = false;
      }
    }

    console.log();

    if (allPassed) {
      console.log(chalk.green.bold('✅ All APIs connected successfully!\n'));
    } else {
      console.log(chalk.yellow.bold('⚠️ Some APIs failed. Check your .env configuration.\n'));
      process.exit(1);
    }
  });

/**
 * Refresh token command - Help generate OAuth tokens
 */
program
  .command('refresh-token')
  .description('Instructions for generating YouTube refresh token')
  .action(() => {
    console.log(chalk.blue.bold('\n🔐 YouTube OAuth 2.0 Refresh Token Setup\n'));

    console.log(chalk.white('Follow these steps to generate a refresh token:\n'));

    console.log(chalk.cyan('1. Go to Google Cloud Console:'));
    console.log(chalk.gray('   https://console.cloud.google.com\n'));

    console.log(chalk.cyan('2. Enable YouTube Data API v3:'));
    console.log(chalk.gray('   APIs & Services > Library > Search "YouTube Data API v3" > Enable\n'));

    console.log(chalk.cyan('3. Create OAuth 2.0 Credentials:'));
    console.log(chalk.gray('   APIs & Services > Credentials > Create Credentials > OAuth 2.0 Client ID'));
    console.log(chalk.gray('   Application type: Web application'));
    console.log(chalk.gray('   Authorized redirect URIs: https://developers.google.com/oauthplayground\n'));

    console.log(chalk.cyan('4. Go to OAuth 2.0 Playground:'));
    console.log(chalk.gray('   https://developers.google.com/oauthplayground\n'));

    console.log(chalk.cyan('5. Configure OAuth Playground:'));
    console.log(chalk.gray('   Click gear icon (top-right)'));
    console.log(chalk.gray('   ✓ Check "Use your own OAuth credentials"'));
    console.log(chalk.gray('   Enter your Client ID and Client Secret'));
    console.log(chalk.gray('   Access type: Offline\n'));

    console.log(chalk.cyan('6. Authorize APIs:'));
    console.log(chalk.gray('   Select "YouTube Data API v3" in the left panel'));
    console.log(chalk.gray('   Check: https://www.googleapis.com/auth/youtube.upload'));
    console.log(chalk.gray('   Check: https://www.googleapis.com/auth/youtube'));
    console.log(chalk.gray('   Click "Authorize APIs"'));
    console.log(chalk.gray('   Sign in with your YouTube channel account\n'));

    console.log(chalk.cyan('7. Exchange Authorization Code:'));
    console.log(chalk.gray('   Click "Exchange authorization code for tokens"'));
    console.log(chalk.gray('   Copy the "Refresh token" value\n'));

    console.log(chalk.cyan('8. Add to .env:'));
    console.log(chalk.gray('   YOUTUBE_REFRESH_TOKEN=your_refresh_token_here\n'));

    console.log(chalk.green.bold('✅ Your refresh token will not expire and can be used indefinitely!\n'));
  });

/**
 * Test generation command - Generate a test video
 */
program
  .command('test-generate')
  .description('Generate a quick test video without uploading')
  .option('--captions', 'Enable TikTok-style karaoke captions')
  .option('--caption-style <style>', 'Caption style: karaoke, bounce, emoji, simple', 'karaoke')
  .action(async (options) => {
    console.log(chalk.blue.bold('\n🧪 Test Video Generation\n'));
    
    if (options.captions) {
      console.log(chalk.magenta(`🎵 Captions enabled: ${options.captionStyle} style\n`));
    }

    const spinner = ora('Generating test video...').start();

    try {
      const result = await pipelineOrchestrator.run({
        topic: 'How AI is changing the world in 2026',
        uploadToYouTube: false,
        logToSheets: false,
        enableCaptions: options.captions === true,
        captionStyle: options.captionStyle,
      });

      spinner.stop();

      if (result.success) {
        console.log(chalk.green.bold('\n✅ Test video generated successfully!\n'));
        console.log(chalk.gray(`Video saved to: ${result.videoPath}`));
        console.log(chalk.gray(`Duration: ${result.duration}s`));
        console.log(chalk.gray(`Cost: $${result.cost.total.toFixed(4)}`));
        if (options.captions) {
          console.log(chalk.magenta(`Captions: ${options.captionStyle} style 🎵`));
        }
      } else {
        console.log(chalk.red.bold('\n❌ Test failed\n'));
        result.errors.forEach((err) => {
          console.log(chalk.red(`   [${err.phase}] ${err.message}`));
        });
      }
    } catch (error) {
      spinner.stop();
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.log(chalk.red.bold(`\n❌ Error: ${errorMessage}\n`));
    }
  });

/**
 * Batch generation command
 */
program
  .command('batch')
  .description('Generate multiple videos from a list of topics')
  .requiredOption('-f, --file <file>', 'File with topics (one per line)')
  .option('--privacy <status>', 'Privacy status for all videos', 'private')
  .option('--delay <ms>', 'Delay between videos in ms', '5000')
  .action(async (options) => {
    console.log(chalk.blue.bold('\n📦 Batch Video Generation\n'));

    try {
      const fs = await import('fs/promises');
      const content = await fs.readFile(options.file, 'utf-8');
      const topics = content
        .split('\n')
        .map((t) => t.trim())
        .filter((t) => t && !t.startsWith('#'));

      console.log(chalk.gray(`Found ${topics.length} topics\n`));

      let successful = 0;
      let failed = 0;

      for (let i = 0; i < topics.length; i++) {
        const topic = topics[i];
        if (!topic) continue;

        console.log(chalk.cyan(`\n[${i + 1}/${topics.length}] ${topic}`));

        try {
          const result = await pipelineOrchestrator.run({
            topic,
            privacyStatus: options.privacy,
            uploadToYouTube: true,
            logToSheets: true,
          });

          if (result.success) {
            console.log(chalk.green(`   ✅ Success: ${result.videoId || result.videoPath}`));
            successful++;
          } else {
            console.log(chalk.red(`   ❌ Failed: ${result.errors[0]?.message}`));
            failed++;
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          console.log(chalk.red(`   ❌ Error: ${errorMessage}`));
          failed++;
        }

        // Delay between videos
        if (i < topics.length - 1) {
          const delay = parseInt(options.delay, 10);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }

      console.log(chalk.blue.bold('\n📊 Batch Summary\n'));
      console.log(chalk.gray(`   Total: ${topics.length}`));
      console.log(chalk.green(`   Successful: ${successful}`));
      console.log(chalk.red(`   Failed: ${failed}`));
      console.log();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.log(chalk.red.bold(`\n❌ Error: ${errorMessage}\n`));
      process.exit(1);
    }
  });

/**
 * Stats command - Show generation statistics
 */
program
  .command('stats')
  .description('Show video generation statistics from Google Sheets')
  .action(async () => {
    console.log(chalk.blue.bold('\n📊 Video Generation Statistics\n'));

    try {
      const statsResult = await sheetsService.getSummaryStats();

      if (!statsResult.success) {
        console.log(chalk.red(`Error: ${statsResult.error.message}`));
        return;
      }

      const stats = statsResult.data;

      console.log(chalk.white('Summary:'));
      console.log(chalk.gray(`   Total Videos: ${stats.totalVideos}`));
      console.log(chalk.gray(`   Total Cost: $${stats.totalCost.toFixed(2)}`));
      console.log(chalk.gray(`   Average Duration: ${stats.avgDuration.toFixed(1)}s`));
      console.log(chalk.gray(`   AI Images Generated: ${stats.totalAIImages}`));
      console.log(chalk.gray(`   Stock Videos Used: ${stats.totalStockVideos}`));
      console.log(chalk.gray(`   Success Rate: ${stats.successRate.toFixed(1)}%`));
      console.log();

      if (stats.totalVideos > 0) {
        console.log(chalk.white('Cost Analysis:'));
        console.log(chalk.gray(`   Cost per Video: $${(stats.totalCost / stats.totalVideos).toFixed(4)}`));
        console.log(chalk.gray(`   AI Image Cost: $${(stats.totalAIImages * 0.04).toFixed(2)}`));
        console.log();
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.log(chalk.red(`Error: ${errorMessage}`));
    }
  });

// Setup command
program
  .command('setup')
  .description('Setup project directories and verify configuration')
  .action(async () => {
    console.log(chalk.blue.bold('\n🔧 Project Setup\n'));

    const spinner = ora('Creating directories...').start();

    try {
      await ensureDirectories();
      spinner.succeed('Directories created');

      // Check for env file
      const fs = await import('fs');
      if (!fs.existsSync('.env')) {
        console.log(chalk.yellow('\n⚠️ No .env file found. Copy env.template to .env and fill in your API keys.\n'));
        console.log(chalk.gray('   cp env.template .env'));
        console.log(chalk.gray('   # Then edit .env with your API keys\n'));
      } else {
        console.log(chalk.green('✅ .env file found'));
      }

      // Check for FFmpeg
      const ffmpegOk = await ffmpegService.testInstallation();
      if (ffmpegOk) {
        console.log(chalk.green('✅ FFmpeg installed'));
      } else {
        console.log(chalk.red('❌ FFmpeg not found. Install it:'));
        console.log(chalk.gray('   macOS: brew install ffmpeg'));
        console.log(chalk.gray('   Ubuntu: sudo apt install ffmpeg'));
        console.log(chalk.gray('   Windows: choco install ffmpeg'));
      }

      console.log(chalk.blue.bold('\n✅ Setup complete!\n'));
      console.log(chalk.gray('Next steps:'));
      console.log(chalk.gray('1. Fill in your API keys in .env'));
      console.log(chalk.gray('2. Run: npm run test-apis'));
      console.log(chalk.gray('3. Run: npm run generate -- -t "Your topic here"'));
      console.log();
    } catch (error) {
      spinner.stop();
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.log(chalk.red(`Error: ${errorMessage}`));
    }
  });

program.parse();

