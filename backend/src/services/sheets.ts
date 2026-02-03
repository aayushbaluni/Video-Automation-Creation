import { google, sheets_v4 } from 'googleapis';
import { JWT } from 'google-auth-library';
import { config } from '../config/index.js';
import { logger, logAPICall } from '../utils/logger.js';
import { withRetry } from '../utils/helpers.js';
import type { SheetLogEntry, Result } from '../types/index.js';
import { ok, err } from '../types/index.js';

/**
 * Google Sheets Service for logging using Service Account
 */
export class SheetsService {
  private sheets: sheets_v4.Sheets | null = null;
  private readonly spreadsheetId: string;
  private readonly sheetName = 'Video Logs';
  private readonly headerRow = [
    'Timestamp',
    'Video ID',
    'Title',
    'Topic',
    'Duration (s)',
    'Status',
    'Watch URL',
    'Cost ($)',
    'Scenes',
    'AI Images',
    'Stock Videos',
    'Processing Time (s)',
    'Errors',
  ];

  constructor() {
    this.spreadsheetId = config.env.GOOGLE_SHEETS_ID || '';
    this.initializeClient();
  }

  /**
   * Initialize the Sheets client with Service Account credentials
   */
  private initializeClient(): void {
    const email = config.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = config.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

    if (!email || !privateKey || !this.spreadsheetId) {
      logger.warn('Google Sheets credentials not configured');
      return;
    }

    try {
      // Parse the private key (handle escaped newlines)
      const parsedKey = privateKey.replace(/\\n/g, '\n');

      const auth = new JWT({
        email,
        key: parsedKey,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });

      this.sheets = google.sheets({ version: 'v4', auth });
      logger.debug('Google Sheets client initialized');
    } catch (error) {
      logger.error('Failed to initialize Google Sheets client', { error });
    }
  }

  /**
   * Check if the service is configured
   */
  isConfigured(): boolean {
    return this.sheets !== null && !!this.spreadsheetId;
  }

  /**
   * Ensure the sheet exists and has headers
   */
  async ensureSheet(): Promise<void> {
    if (!this.isConfigured()) {
      return;
    }

    try {
      // Check if sheet exists
      const spreadsheet = await this.sheets!.spreadsheets.get({
        spreadsheetId: this.spreadsheetId,
      });

      const sheetExists = spreadsheet.data.sheets?.some((sheet) => sheet.properties?.title === this.sheetName);

      if (!sheetExists) {
        // Create the sheet
        await this.sheets!.spreadsheets.batchUpdate({
          spreadsheetId: this.spreadsheetId,
          requestBody: {
            requests: [
              {
                addSheet: {
                  properties: {
                    title: this.sheetName,
                  },
                },
              },
            ],
          },
        });

        logger.info(`Created sheet: ${this.sheetName}`);
      }

      // Check if header row exists
      const headerCheck = await this.sheets!.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: `${this.sheetName}!A1:M1`,
      });

      if (!headerCheck.data.values || headerCheck.data.values.length === 0) {
        // Add header row
        await this.sheets!.spreadsheets.values.update({
          spreadsheetId: this.spreadsheetId,
          range: `${this.sheetName}!A1:M1`,
          valueInputOption: 'RAW',
          requestBody: {
            values: [this.headerRow],
          },
        });

        // Format header row (bold, freeze)
        const sheetId = await this.getSheetId();
        await this.sheets!.spreadsheets.batchUpdate({
          spreadsheetId: this.spreadsheetId,
          requestBody: {
            requests: [
              {
                repeatCell: {
                  range: {
                    sheetId,
                    startRowIndex: 0,
                    endRowIndex: 1,
                  },
                  cell: {
                    userEnteredFormat: {
                      textFormat: { bold: true },
                      backgroundColor: { red: 0.2, green: 0.2, blue: 0.3 },
                    },
                  },
                  fields: 'userEnteredFormat(textFormat,backgroundColor)',
                },
              },
              {
                updateSheetProperties: {
                  properties: {
                    sheetId,
                    gridProperties: { frozenRowCount: 1 },
                  },
                  fields: 'gridProperties.frozenRowCount',
                },
              },
            ],
          },
        });

        logger.info('Added header row to sheet');
      }
    } catch (error) {
      logger.error('Failed to ensure sheet exists', { error });
    }
  }

  /**
   * Get the sheet ID for the Video Logs sheet
   */
  private async getSheetId(): Promise<number> {
    if (!this.isConfigured()) return 0;

    const spreadsheet = await this.sheets!.spreadsheets.get({
      spreadsheetId: this.spreadsheetId,
    });

    const sheet = spreadsheet.data.sheets?.find((s) => s.properties?.title === this.sheetName);
    return sheet?.properties?.sheetId || 0;
  }

  /**
   * Log a video generation to the sheet
   */
  async logVideo(entry: SheetLogEntry): Promise<Result<void>> {
    if (!this.isConfigured()) {
      logger.warn('Google Sheets not configured, skipping logging');
      return ok(undefined);
    }

    logAPICall('Google Sheets', 'logVideo', 'start', { videoId: entry.videoId });

    try {
      await this.ensureSheet();

      const row = [
        entry.timestamp,
        entry.videoId,
        entry.title,
        entry.topic,
        entry.duration.toString(),
        entry.status,
        entry.watchUrl,
        entry.cost.toFixed(4),
        entry.scenes.toString(),
        entry.aiImages.toString(),
        entry.stockVideos.toString(),
        entry.processingTime.toString(),
        entry.errors || '',
      ];

      await withRetry(
        async () => {
          await this.sheets!.spreadsheets.values.append({
            spreadsheetId: this.spreadsheetId,
            range: `${this.sheetName}!A:M`,
            valueInputOption: 'USER_ENTERED',
            insertDataOption: 'INSERT_ROWS',
            requestBody: {
              values: [row],
            },
          });
        },
        {
          maxAttempts: 3,
          onRetry: (attempt, error) => {
            logger.warn(`Sheets API retry ${attempt}`, { error });
          },
        }
      );

      logAPICall('Google Sheets', 'logVideo', 'success', { videoId: entry.videoId });
      return ok(undefined);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logAPICall('Google Sheets', 'logVideo', 'error', { error: errorMessage });
      return err(new Error(`Failed to log to sheets: ${errorMessage}`));
    }
  }

  /**
   * Get all logged videos
   */
  async getLoggedVideos(): Promise<Result<SheetLogEntry[]>> {
    if (!this.isConfigured()) {
      return ok([]);
    }

    try {
      const response = await this.sheets!.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: `${this.sheetName}!A2:M`,
      });

      const rows = response.data.values || [];

      const entries: SheetLogEntry[] = rows.map((row) => ({
        timestamp: row[0] || '',
        videoId: row[1] || '',
        title: row[2] || '',
        topic: row[3] || '',
        duration: parseFloat(row[4] || '0'),
        status: row[5] || '',
        watchUrl: row[6] || '',
        cost: parseFloat(row[7] || '0'),
        scenes: parseInt(row[8] || '0', 10),
        aiImages: parseInt(row[9] || '0', 10),
        stockVideos: parseInt(row[10] || '0', 10),
        processingTime: parseFloat(row[11] || '0'),
        errors: row[12] || '',
      }));

      return ok(entries);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return err(new Error(`Failed to get logged videos: ${errorMessage}`));
    }
  }

  /**
   * Get summary statistics
   */
  async getSummaryStats(): Promise<
    Result<{
      totalVideos: number;
      totalCost: number;
      avgDuration: number;
      totalAIImages: number;
      totalStockVideos: number;
      successRate: number;
    }>
  > {
    const logsResult = await this.getLoggedVideos();

    if (!logsResult.success) {
      return err(logsResult.error);
    }

    const logs = logsResult.data;

    if (logs.length === 0) {
      return ok({
        totalVideos: 0,
        totalCost: 0,
        avgDuration: 0,
        totalAIImages: 0,
        totalStockVideos: 0,
        successRate: 0,
      });
    }

    const successfulLogs = logs.filter((l) => l.status === 'success');

    return ok({
      totalVideos: logs.length,
      totalCost: logs.reduce((sum, l) => sum + l.cost, 0),
      avgDuration: logs.reduce((sum, l) => sum + l.duration, 0) / logs.length,
      totalAIImages: logs.reduce((sum, l) => sum + l.aiImages, 0),
      totalStockVideos: logs.reduce((sum, l) => sum + l.stockVideos, 0),
      successRate: (successfulLogs.length / logs.length) * 100,
    });
  }

  /**
   * Test the API connection
   */
  async testConnection(): Promise<boolean> {
    if (!this.isConfigured()) {
      logger.warn('Google Sheets not configured');
      return false;
    }

    try {
      const response = await this.sheets!.spreadsheets.get({
        spreadsheetId: this.spreadsheetId,
      });

      logger.info(`Connected to spreadsheet: ${response.data.properties?.title}`);
      return true;
    } catch (error) {
      logger.error('Google Sheets connection test failed', { error });
      return false;
    }
  }
}

export const sheetsService = new SheetsService();
