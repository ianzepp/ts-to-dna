/**
 * Structured logging system for TypeScript to DNA encoder
 * Replaces scattered console.log statements with proper logging levels
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  SILENT = 4
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: string;
  data?: any;
}

/**
 * Centralized logger with configurable output and levels
 */
export class Logger {
  private static instance: Logger;
  private logLevel: LogLevel = LogLevel.INFO;
  private context: string = '';
  private outputs: LogOutput[] = [];

  private constructor() {
    // Default to console output
    this.outputs.push(new ConsoleLogOutput());
  }

  static getInstance(): Logger {
    if (!this.instance) {
      this.instance = new Logger();
    }
    return this.instance;
  }

  static create(context: string): Logger {
    const logger = this.getInstance();
    const contextLogger = Object.create(logger);
    contextLogger.context = context;
    return contextLogger;
  }

  setLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  addOutput(output: LogOutput): void {
    this.outputs.push(output);
  }

  debug(message: string, data?: any): void {
    this.log(LogLevel.DEBUG, message, data);
  }

  info(message: string, data?: any): void {
    this.log(LogLevel.INFO, message, data);
  }

  warn(message: string, data?: any): void {
    this.log(LogLevel.WARN, message, data);
  }

  error(message: string, data?: any): void {
    this.log(LogLevel.ERROR, message, data);
  }

  private log(level: LogLevel, message: string, data?: any): void {
    if (level < this.logLevel) {
      return; // Skip if below current log level
    }

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context: this.context,
      data
    };

    this.outputs.forEach(output => output.write(entry));
  }
}

/**
 * Abstract base class for log outputs
 */
export abstract class LogOutput {
  abstract write(entry: LogEntry): void;
}

/**
 * Console output with colored formatting
 */
export class ConsoleLogOutput extends LogOutput {
  private readonly colors = {
    [LogLevel.DEBUG]: '\x1b[36m', // Cyan
    [LogLevel.INFO]: '\x1b[32m',  // Green
    [LogLevel.WARN]: '\x1b[33m',  // Yellow
    [LogLevel.ERROR]: '\x1b[31m', // Red
    [LogLevel.SILENT]: '', // No color for silent
  };

  private readonly reset = '\x1b[0m';

  write(entry: LogEntry): void {
    const color = this.colors[entry.level] || '';
    const levelName = LogLevel[entry.level].padEnd(5);
    const context = entry.context ? `[${entry.context}] ` : '';
    
    const formattedMessage = `${color}${levelName}${this.reset} ${context}${entry.message}`;
    
    switch (entry.level) {
      case LogLevel.ERROR:
        console.error(formattedMessage);
        if (entry.data) console.error('Data:', entry.data);
        break;
      case LogLevel.WARN:
        console.warn(formattedMessage);
        if (entry.data) console.warn('Data:', entry.data);
        break;
      default:
        console.log(formattedMessage);
        if (entry.data) console.log('Data:', entry.data);
    }
  }
}

/**
 * File output for logging to files
 */
export class FileLogOutput extends LogOutput {
  constructor(private filePath: string) {
    super();
  }

  write(entry: LogEntry): void {
    const logLine = JSON.stringify(entry) + '\n';
    // In a real implementation, would write to file
    // For now, just store in memory or use fs.appendFileSync
  }
}

/**
 * Memory output for testing
 */
export class MemoryLogOutput extends LogOutput {
  public entries: LogEntry[] = [];

  write(entry: LogEntry): void {
    this.entries.push(entry);
  }

  clear(): void {
    this.entries = [];
  }

  getEntries(level?: LogLevel): LogEntry[] {
    if (level !== undefined) {
      return this.entries.filter(entry => entry.level === level);
    }
    return this.entries;
  }
}

// Create pre-configured loggers for different components
export const coreLogger = Logger.create('Core');
export const encodingLogger = Logger.create('Encoding');
export const validationLogger = Logger.create('Validation');
export const cliLogger = Logger.create('CLI');
export const compressionLogger = Logger.create('Compression');

// Convenience functions for backward compatibility
export function logDebug(message: string, data?: any): void {
  Logger.getInstance().debug(message, data);
}

export function logInfo(message: string, data?: any): void {
  Logger.getInstance().info(message, data);
}

export function logWarn(message: string, data?: any): void {
  Logger.getInstance().warn(message, data);
}

export function logError(message: string, data?: any): void {
  Logger.getInstance().error(message, data);
}