import { LogLevel } from './logger.js';
import { CompressionStrategy } from './compression-manager.js';
/**
 * Centralized configuration management for TypeScript to DNA encoder
 */
export interface DNAEncoderConfig {
    compression: {
        defaultStrategy: CompressionStrategy;
        enableIdentifierCompression: boolean;
        preserveExportNames: boolean;
        preserveTypeNames: boolean;
        minIdentifierLength: number;
        enableJSONOptimization: boolean;
    };
    biologicalSafety: {
        maxHomopolymerLength: number;
        targetGCContentMin: number;
        targetGCContentMax: number;
        maxSequenceLength: number;
        synthesisVendorCompatibility: 'strict' | 'relaxed' | 'none';
    };
    performance: {
        maxMemoryUsage: number;
        maxProcessingTime: number;
        enableCaching: boolean;
        enableParallelProcessing: boolean;
    };
    logging: {
        level: LogLevel;
        enableFileLogging: boolean;
        logFilePath?: string;
        enablePerformanceLogging: boolean;
    };
    validation: {
        enableStrictValidation: boolean;
        enableBehaviorTesting: boolean;
        enableRoundTripValidation: boolean;
        maxErrorsBeforeAbort: number;
    };
    output: {
        includeMetadata: boolean;
        includeCompressionStats: boolean;
        includeSymbolTable: boolean;
        formatDNAOutput: boolean;
    };
}
/**
 * Default configuration values
 */
export declare const DEFAULT_CONFIG: DNAEncoderConfig;
/**
 * Configuration manager with validation and environment support
 */
export declare class ConfigManager {
    private static instance;
    private config;
    private constructor();
    static getInstance(): ConfigManager;
    /**
     * Get current configuration
     */
    getConfig(): DNAEncoderConfig;
    /**
     * Update configuration with validation
     */
    updateConfig(updates: Partial<DNAEncoderConfig>): void;
    /**
     * Load configuration from environment variables
     */
    private loadFromEnvironment;
    /**
     * Validate configuration values
     */
    private validateConfig;
    /**
     * Reset to default configuration
     */
    reset(): void;
    /**
     * Export configuration for debugging/sharing
     */
    exportConfig(): string;
    /**
     * Import configuration from JSON
     */
    importConfig(configJson: string): void;
}
export declare const config: ConfigManager;
//# sourceMappingURL=config.d.ts.map