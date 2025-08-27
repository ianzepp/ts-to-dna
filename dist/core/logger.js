/**
 * Structured logging system for TypeScript to DNA encoder
 * Replaces scattered console.log statements with proper logging levels
 */
export var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["DEBUG"] = 0] = "DEBUG";
    LogLevel[LogLevel["INFO"] = 1] = "INFO";
    LogLevel[LogLevel["WARN"] = 2] = "WARN";
    LogLevel[LogLevel["ERROR"] = 3] = "ERROR";
    LogLevel[LogLevel["SILENT"] = 4] = "SILENT";
})(LogLevel || (LogLevel = {}));
/**
 * Centralized logger with configurable output and levels
 */
export class Logger {
    static instance;
    logLevel = LogLevel.INFO;
    context = '';
    outputs = [];
    constructor() {
        // Default to console output
        this.outputs.push(new ConsoleLogOutput());
    }
    static getInstance() {
        if (!this.instance) {
            this.instance = new Logger();
        }
        return this.instance;
    }
    static create(context) {
        const logger = this.getInstance();
        const contextLogger = Object.create(logger);
        contextLogger.context = context;
        return contextLogger;
    }
    setLevel(level) {
        this.logLevel = level;
    }
    addOutput(output) {
        this.outputs.push(output);
    }
    debug(message, data) {
        this.log(LogLevel.DEBUG, message, data);
    }
    info(message, data) {
        this.log(LogLevel.INFO, message, data);
    }
    warn(message, data) {
        this.log(LogLevel.WARN, message, data);
    }
    error(message, data) {
        this.log(LogLevel.ERROR, message, data);
    }
    log(level, message, data) {
        if (level < this.logLevel) {
            return; // Skip if below current log level
        }
        const entry = {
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
export class LogOutput {
}
/**
 * Console output with colored formatting
 */
export class ConsoleLogOutput extends LogOutput {
    colors = {
        [LogLevel.DEBUG]: '\x1b[36m', // Cyan
        [LogLevel.INFO]: '\x1b[32m', // Green
        [LogLevel.WARN]: '\x1b[33m', // Yellow
        [LogLevel.ERROR]: '\x1b[31m', // Red
        [LogLevel.SILENT]: '', // No color for silent
    };
    reset = '\x1b[0m';
    write(entry) {
        const color = this.colors[entry.level] || '';
        const levelName = LogLevel[entry.level].padEnd(5);
        const context = entry.context ? `[${entry.context}] ` : '';
        const formattedMessage = `${color}${levelName}${this.reset} ${context}${entry.message}`;
        switch (entry.level) {
            case LogLevel.ERROR:
                console.error(formattedMessage);
                if (entry.data)
                    console.error('Data:', entry.data);
                break;
            case LogLevel.WARN:
                console.warn(formattedMessage);
                if (entry.data)
                    console.warn('Data:', entry.data);
                break;
            default:
                console.log(formattedMessage);
                if (entry.data)
                    console.log('Data:', entry.data);
        }
    }
}
/**
 * File output for logging to files
 */
export class FileLogOutput extends LogOutput {
    filePath;
    constructor(filePath) {
        super();
        this.filePath = filePath;
    }
    write(entry) {
        const logLine = JSON.stringify(entry) + '\n';
        // In a real implementation, would write to file
        // For now, just store in memory or use fs.appendFileSync
    }
}
/**
 * Memory output for testing
 */
export class MemoryLogOutput extends LogOutput {
    entries = [];
    write(entry) {
        this.entries.push(entry);
    }
    clear() {
        this.entries = [];
    }
    getEntries(level) {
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
export function logDebug(message, data) {
    Logger.getInstance().debug(message, data);
}
export function logInfo(message, data) {
    Logger.getInstance().info(message, data);
}
export function logWarn(message, data) {
    Logger.getInstance().warn(message, data);
}
export function logError(message, data) {
    Logger.getInstance().error(message, data);
}
//# sourceMappingURL=logger.js.map