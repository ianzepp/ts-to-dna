/**
 * Structured logging system for TypeScript to DNA encoder
 * Replaces scattered console.log statements with proper logging levels
 */
export declare enum LogLevel {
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
export declare class Logger {
    private static instance;
    private logLevel;
    private context;
    private outputs;
    private constructor();
    static getInstance(): Logger;
    static create(context: string): Logger;
    setLevel(level: LogLevel): void;
    addOutput(output: LogOutput): void;
    debug(message: string, data?: any): void;
    info(message: string, data?: any): void;
    warn(message: string, data?: any): void;
    error(message: string, data?: any): void;
    private log;
}
/**
 * Abstract base class for log outputs
 */
export declare abstract class LogOutput {
    abstract write(entry: LogEntry): void;
}
/**
 * Console output with colored formatting
 */
export declare class ConsoleLogOutput extends LogOutput {
    private readonly colors;
    private readonly reset;
    write(entry: LogEntry): void;
}
/**
 * File output for logging to files
 */
export declare class FileLogOutput extends LogOutput {
    private filePath;
    constructor(filePath: string);
    write(entry: LogEntry): void;
}
/**
 * Memory output for testing
 */
export declare class MemoryLogOutput extends LogOutput {
    entries: LogEntry[];
    write(entry: LogEntry): void;
    clear(): void;
    getEntries(level?: LogLevel): LogEntry[];
}
export declare const coreLogger: Logger;
export declare const encodingLogger: Logger;
export declare const validationLogger: Logger;
export declare const cliLogger: Logger;
export declare const compressionLogger: Logger;
export declare function logDebug(message: string, data?: any): void;
export declare function logInfo(message: string, data?: any): void;
export declare function logWarn(message: string, data?: any): void;
export declare function logError(message: string, data?: any): void;
//# sourceMappingURL=logger.d.ts.map