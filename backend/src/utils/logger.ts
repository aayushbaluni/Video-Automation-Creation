import winston from 'winston';
import { config } from '../config/index.js';

const { combine, timestamp, printf, colorize, errors } = winston.format;

/**
 * Custom log format
 */
const logFormat = printf(({ level, message, timestamp, stack, ...meta }) => {
  let log = `${timestamp} [${level}]: ${message}`;

  if (stack) {
    log += `\n${stack}`;
  }

  if (Object.keys(meta).length > 0) {
    log += ` ${JSON.stringify(meta)}`;
  }

  return log;
});

/**
 * Create Winston logger instance
 */
export const logger = winston.createLogger({
  level: config.env.LOG_LEVEL,
  format: combine(errors({ stack: true }), timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), logFormat),
  transports: [
    // Console transport with colors
    new winston.transports.Console({
      format: combine(
        colorize({ all: true }),
        errors({ stack: true }),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        logFormat
      ),
    }),
    // File transport for errors
    new winston.transports.File({
      filename: `${config.paths.output}/error.log`,
      level: 'error',
    }),
    // File transport for all logs
    new winston.transports.File({
      filename: `${config.paths.output}/combined.log`,
    }),
  ],
});

/**
 * Log operation timing
 */
export function logTiming(operation: string, startTime: number): void {
  const duration = Date.now() - startTime;
  logger.info(`${operation} completed in ${duration}ms`);
}

/**
 * Create a child logger with context
 */
export function createContextLogger(context: string) {
  return logger.child({ context });
}

/**
 * Log API call
 */
export function logAPICall(
  service: string,
  endpoint: string,
  status: 'start' | 'success' | 'error',
  details?: Record<string, unknown>
): void {
  const message = `[${service}] ${endpoint} - ${status.toUpperCase()}`;
  if (status === 'error') {
    logger.error(message, details);
  } else if (status === 'start') {
    logger.debug(message, details);
  } else {
    logger.info(message, details);
  }
}

/**
 * Log pipeline phase
 */
export function logPhase(phase: string, status: 'start' | 'complete' | 'error', details?: Record<string, unknown>): void {
  const emoji = status === 'start' ? '🚀' : status === 'complete' ? '✅' : '❌';
  const message = `${emoji} Phase: ${phase} - ${status.toUpperCase()}`;

  if (status === 'error') {
    logger.error(message, details);
  } else {
    logger.info(message, details);
  }
}

export default logger;

