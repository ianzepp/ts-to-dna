import { LogLevel } from './logger.js';
import { CompressionStrategy } from './compression-manager.js';
import { ConfigurationError, ErrorFactory } from '../types/errors.js';

/**
 * Centralized configuration management for TypeScript to DNA encoder
 */

export interface DNAEncoderConfig {
  // Compression settings
  compression: {
    defaultStrategy: CompressionStrategy;
    enableIdentifierCompression: boolean;
    preserveExportNames: boolean;
    preserveTypeNames: boolean;
    minIdentifierLength: number;
    enableJSONOptimization: boolean;
  };
  
  // Biological safety settings
  biologicalSafety: {
    maxHomopolymerLength: number;
    targetGCContentMin: number;
    targetGCContentMax: number;
    maxSequenceLength: number;
    synthesisVendorCompatibility: 'strict' | 'relaxed' | 'none';
  };
  
  // Performance settings
  performance: {
    maxMemoryUsage: number; // MB
    maxProcessingTime: number; // seconds
    enableCaching: boolean;
    enableParallelProcessing: boolean;
  };
  
  // Logging settings
  logging: {
    level: LogLevel;
    enableFileLogging: boolean;
    logFilePath?: string;
    enablePerformanceLogging: boolean;
  };
  
  // Validation settings
  validation: {
    enableStrictValidation: boolean;
    enableBehaviorTesting: boolean;
    enableRoundTripValidation: boolean;
    maxErrorsBeforeAbort: number;
  };
  
  // Output settings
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
export const DEFAULT_CONFIG: DNAEncoderConfig = {
  compression: {
    defaultStrategy: CompressionStrategy.IDENTIFIERS,
    enableIdentifierCompression: false,
    preserveExportNames: true,
    preserveTypeNames: true,
    minIdentifierLength: 4,
    enableJSONOptimization: true
  },
  
  biologicalSafety: {
    maxHomopolymerLength: 4,
    targetGCContentMin: 0.4,
    targetGCContentMax: 0.6,
    maxSequenceLength: 10000, // 10KB for commercial synthesis
    synthesisVendorCompatibility: 'relaxed'
  },
  
  performance: {
    maxMemoryUsage: 512, // 512 MB
    maxProcessingTime: 60, // 60 seconds
    enableCaching: true,
    enableParallelProcessing: false
  },
  
  logging: {
    level: LogLevel.INFO,
    enableFileLogging: false,
    enablePerformanceLogging: false
  },
  
  validation: {
    enableStrictValidation: true,
    enableBehaviorTesting: false,
    enableRoundTripValidation: true,
    maxErrorsBeforeAbort: 10
  },
  
  output: {
    includeMetadata: true,
    includeCompressionStats: true,
    includeSymbolTable: false,
    formatDNAOutput: true
  }
};

/**
 * Configuration manager with validation and environment support
 */
export class ConfigManager {
  private static instance: ConfigManager;
  private config: DNAEncoderConfig;

  private constructor() {
    this.config = { ...DEFAULT_CONFIG };
    this.loadFromEnvironment();
  }

  static getInstance(): ConfigManager {
    if (!this.instance) {
      this.instance = new ConfigManager();
    }
    return this.instance;
  }

  /**
   * Get current configuration
   */
  getConfig(): DNAEncoderConfig {
    return { ...this.config }; // Return copy to prevent mutation
  }

  /**
   * Update configuration with validation
   */
  updateConfig(updates: Partial<DNAEncoderConfig>): void {
    const newConfig = { ...this.config, ...updates };
    this.validateConfig(newConfig);
    this.config = newConfig;
  }

  /**
   * Load configuration from environment variables
   */
  private loadFromEnvironment(): void {
    const env = process.env;
    
    // Compression settings
    if (env.DNA_COMPRESSION_STRATEGY) {
      const strategy = env.DNA_COMPRESSION_STRATEGY as CompressionStrategy;
      if (Object.values(CompressionStrategy).includes(strategy)) {
        this.config.compression.defaultStrategy = strategy;
      }
    }
    
    if (env.DNA_ENABLE_IDENTIFIER_COMPRESSION === 'true') {
      this.config.compression.enableIdentifierCompression = true;
    }
    
    if (env.DNA_MIN_IDENTIFIER_LENGTH) {
      const length = parseInt(env.DNA_MIN_IDENTIFIER_LENGTH);
      if (!isNaN(length) && length > 0) {
        this.config.compression.minIdentifierLength = length;
      }
    }
    
    // Biological safety settings
    if (env.DNA_MAX_SEQUENCE_LENGTH) {
      const length = parseInt(env.DNA_MAX_SEQUENCE_LENGTH);
      if (!isNaN(length) && length > 0) {
        this.config.biologicalSafety.maxSequenceLength = length;
      }
    }
    
    if (env.DNA_TARGET_GC_MIN) {
      const gc = parseFloat(env.DNA_TARGET_GC_MIN);
      if (!isNaN(gc) && gc >= 0 && gc <= 1) {
        this.config.biologicalSafety.targetGCContentMin = gc;
      }
    }
    
    if (env.DNA_TARGET_GC_MAX) {
      const gc = parseFloat(env.DNA_TARGET_GC_MAX);
      if (!isNaN(gc) && gc >= 0 && gc <= 1) {
        this.config.biologicalSafety.targetGCContentMax = gc;
      }
    }
    
    // Logging settings
    if (env.DNA_LOG_LEVEL) {
      const levelName = env.DNA_LOG_LEVEL.toUpperCase();
      const level = LogLevel[levelName as keyof typeof LogLevel];
      if (level !== undefined) {
        this.config.logging.level = level;
      }
    }
    
    if (env.DNA_ENABLE_FILE_LOGGING === 'true') {
      this.config.logging.enableFileLogging = true;
      this.config.logging.logFilePath = env.DNA_LOG_FILE_PATH || './dna-encoder.log';
    }
  }

  /**
   * Validate configuration values
   */
  private validateConfig(config: DNAEncoderConfig): void {
    // Validate GC content range
    if (config.biologicalSafety.targetGCContentMin >= config.biologicalSafety.targetGCContentMax) {
      throw ErrorFactory.createConfigurationError(
        'GC content minimum must be less than maximum',
        'biologicalSafety.targetGCContent'
      );
    }
    
    if (config.biologicalSafety.targetGCContentMin < 0 || config.biologicalSafety.targetGCContentMax > 1) {
      throw ErrorFactory.createConfigurationError(
        'GC content values must be between 0 and 1',
        'biologicalSafety.targetGCContent'
      );
    }
    
    // Validate sequence length
    if (config.biologicalSafety.maxSequenceLength <= 0) {
      throw ErrorFactory.createConfigurationError(
        'Maximum sequence length must be positive',
        'biologicalSafety.maxSequenceLength'
      );
    }
    
    // Validate performance settings
    if (config.performance.maxMemoryUsage <= 0) {
      throw ErrorFactory.createConfigurationError(
        'Maximum memory usage must be positive',
        'performance.maxMemoryUsage'
      );
    }
    
    if (config.performance.maxProcessingTime <= 0) {
      throw ErrorFactory.createConfigurationError(
        'Maximum processing time must be positive',
        'performance.maxProcessingTime'
      );
    }
    
    // Validate compression settings
    if (config.compression.minIdentifierLength < 1) {
      throw ErrorFactory.createConfigurationError(
        'Minimum identifier length must be at least 1',
        'compression.minIdentifierLength'
      );
    }
  }

  /**
   * Reset to default configuration
   */
  reset(): void {
    this.config = { ...DEFAULT_CONFIG };
    this.loadFromEnvironment();
  }

  /**
   * Export configuration for debugging/sharing
   */
  exportConfig(): string {
    return JSON.stringify(this.config, null, 2);
  }

  /**
   * Import configuration from JSON
   */
  importConfig(configJson: string): void {
    try {
      const imported = JSON.parse(configJson);
      this.updateConfig(imported);
    } catch (error) {
      throw ErrorFactory.createConfigurationError(
        'Invalid configuration JSON',
        'import',
        error
      );
    }
  }
}

// Global configuration instance
export const config = ConfigManager.getInstance();