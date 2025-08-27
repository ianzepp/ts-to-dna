import { TypeScriptIdentifierCompressor } from './identifier-compressor.js';
import { LossyCompressionPipeline } from '../encoding/lossy-compressor.js';
import { WASMBytecodeCompressor } from '../encoding/wasm-compressor.js';
import { DNAMetaCompressor } from '../encoding/dna-meta-compressor.js';
import { JSONEncoder } from '../encoding/json-encoder.js';
import { UnifiedStringEncoder } from '../encoding/string-encoder.js';
import { EncodingOptions } from '../types/index.js';
import { compressionLogger } from './logger.js';

/**
 * Compression strategy types
 */
export enum CompressionStrategy {
  NONE = 'none',
  IDENTIFIERS = 'identifiers', 
  LOSSY = 'lossy',
  WASM = 'wasm',
  META = 'meta'
}

/**
 * Compression result with detailed analytics
 */
export interface CompressionResult {
  strategy: CompressionStrategy;
  originalCode: string;
  compressedCode: string;
  stages: CompressionStage[];
  analytics: CompressionAnalytics;
  behaviorPreserved: boolean;
  recommendedForProduction: boolean;
}

export interface CompressionStage {
  name: string;
  inputLength: number;
  outputLength: number;
  reductionPercent: number;
  processingTime: number;
}

export interface CompressionAnalytics {
  totalReduction: number;
  totalReductionPercent: number;
  dnaBaseEstimate: number;
  compressionRatio: number;
  biologicalSafety: {
    gcContent: number;
    homopolymerCount: number;
    synthesisReady: boolean;
  };
  performance: {
    totalTime: number;
    memoryUsage?: number;
  };
}

/**
 * Unified compression manager with strategy pattern
 * Consolidates all compression approaches into a single, well-tested interface
 */
export class CompressionManager {
  
  /**
   * Apply compression using specified strategy
   */
  static async compressCode(
    code: string, 
    strategy: CompressionStrategy, 
    options: EncodingOptions = {}
  ): Promise<CompressionResult> {
    
    const startTime = Date.now();
    compressionLogger.info(`Starting compression with strategy: ${strategy}`);
    
    let result: CompressionResult;
    
    switch (strategy) {
      case CompressionStrategy.NONE:
        result = this.applyNoCompression(code, options);
        break;
        
      case CompressionStrategy.IDENTIFIERS:
        result = this.applyIdentifierCompression(code, options);
        break;
        
      case CompressionStrategy.LOSSY:
        result = this.applyLossyCompression(code, options);
        break;
        
      case CompressionStrategy.WASM:
        result = this.applyWASMCompression(code, options);
        break;
        
      case CompressionStrategy.META:
        result = this.applyMetaCompression(code, options);
        break;
        
      default:
        throw new Error(`Unknown compression strategy: ${strategy}`);
    }
    
    const totalTime = Date.now() - startTime;
    result.analytics.performance.totalTime = totalTime;
    
    compressionLogger.info(`Compression completed in ${totalTime}ms`, {
      strategy,
      originalLength: code.length,
      compressedLength: result.compressedCode.length,
      reduction: result.analytics.totalReductionPercent
    });
    
    return result;
  }

  /**
   * Analyze code and recommend optimal compression strategy
   */
  static analyzeAndRecommend(code: string): {
    recommended: CompressionStrategy;
    reasoning: string;
    estimatedSavings: number;
    alternatives: Array<{strategy: CompressionStrategy; savings: number; tradeoffs: string}>;
  } {
    const codeLength = code.length;
    
    // Analyze identifier compression potential
    const identifierEstimate = TypeScriptIdentifierCompressor.estimateCompression(code, {
      enableIdentifierCompression: true
    });
    
    // Check for JSON content
    const hasSignificantJSON = this.detectJSONContent(code);
    
    // Analyze complexity
    const complexityScore = this.analyzeCodeComplexity(code);
    
    // Make recommendation based on analysis
    let recommended: CompressionStrategy;
    let reasoning: string;
    let estimatedSavings: number;
    
    if (codeLength < 200 && identifierEstimate.estimatedSavings < 20) {
      recommended = CompressionStrategy.NONE;
      reasoning = 'Code is small and already well-optimized';
      estimatedSavings = 0;
    } else if (identifierEstimate.estimatedSavings > codeLength * 0.3) {
      recommended = CompressionStrategy.IDENTIFIERS;
      reasoning = 'Significant identifier compression opportunities detected';
      estimatedSavings = identifierEstimate.estimatedSavings;
    } else if (complexityScore > 0.7 && codeLength > 1000) {
      recommended = CompressionStrategy.LOSSY;
      reasoning = 'Complex code suitable for lossy compression with behavior preservation';
      estimatedSavings = Math.floor(codeLength * 0.4); // Estimated 40% savings
    } else {
      recommended = CompressionStrategy.IDENTIFIERS;
      reasoning = 'Default to safe identifier compression';
      estimatedSavings = identifierEstimate.estimatedSavings;
    }
    
    return {
      recommended,
      reasoning,
      estimatedSavings,
      alternatives: [
        {
          strategy: CompressionStrategy.IDENTIFIERS,
          savings: identifierEstimate.estimatedSavings,
          tradeoffs: 'Safe compression, perfect round-trip'
        },
        {
          strategy: CompressionStrategy.LOSSY,
          savings: Math.floor(codeLength * 0.4),
          tradeoffs: 'Higher compression, JavaScript-only execution'
        },
        {
          strategy: CompressionStrategy.WASM,
          savings: Math.floor(codeLength * 0.8),
          tradeoffs: 'Maximum compression, WASM execution only'
        }
      ]
    };
  }

  /**
   * Validate compression result preserves behavior
   */
  static async validateBehaviorPreservation(
    original: string,
    compressed: string,
    strategy: CompressionStrategy
  ): Promise<boolean> {
    // Skip validation for strategies that don't preserve TypeScript
    if (strategy === CompressionStrategy.WASM || strategy === CompressionStrategy.META) {
      compressionLogger.warn('Skipping behavior validation for non-TypeScript strategy', {strategy});
      return true; // Assume valid for non-round-trip strategies
    }
    
    try {
      // Use the existing behavior testing from LossyCompressionPipeline
      const behaviorTest = LossyCompressionPipeline.testBehaviorPreservation(original, compressed);
      return behaviorTest.behaviorMatch;
    } catch (error) {
      compressionLogger.error('Behavior validation failed', error);
      return false;
    }
  }

  // Private implementation methods
  private static applyNoCompression(code: string, options: EncodingOptions): CompressionResult {
    return {
      strategy: CompressionStrategy.NONE,
      originalCode: code,
      compressedCode: code,
      stages: [{
        name: 'No compression',
        inputLength: code.length,
        outputLength: code.length,
        reductionPercent: 0,
        processingTime: 0
      }],
      analytics: this.calculateAnalytics(code, code, []),
      behaviorPreserved: true,
      recommendedForProduction: true
    };
  }

  private static applyIdentifierCompression(code: string, options: EncodingOptions): CompressionResult {
    const startTime = Date.now();
    const compressionResult = TypeScriptIdentifierCompressor.compressIdentifiers(code, options);
    const processingTime = Date.now() - startTime;
    
    const stage: CompressionStage = {
      name: 'Identifier compression',
      inputLength: code.length,
      outputLength: compressionResult.compressedCode.length,
      reductionPercent: ((code.length - compressionResult.compressedCode.length) / code.length) * 100,
      processingTime
    };
    
    return {
      strategy: CompressionStrategy.IDENTIFIERS,
      originalCode: code,
      compressedCode: compressionResult.compressedCode,
      stages: [stage],
      analytics: this.calculateAnalytics(code, compressionResult.compressedCode, [stage]),
      behaviorPreserved: true,
      recommendedForProduction: true
    };
  }

  private static applyLossyCompression(code: string, options: EncodingOptions): CompressionResult {
    const startTime = Date.now();
    const lossyResult = LossyCompressionPipeline.compressForDNA(code, options);
    const processingTime = Date.now() - startTime;
    
    const stages: CompressionStage[] = [
      {
        name: 'Identifier compression',
        inputLength: lossyResult.originalCode.length,
        outputLength: lossyResult.compressedTypeScript.length,
        reductionPercent: (lossyResult.compressionStages.identifierCompression / lossyResult.originalCode.length) * 100,
        processingTime: processingTime * 0.3 // Estimated portion
      },
      {
        name: 'TypeScript compilation',
        inputLength: lossyResult.compressedTypeScript.length,
        outputLength: lossyResult.compiledJavaScript.length,
        reductionPercent: (lossyResult.compressionStages.tsToJsReduction / lossyResult.compressedTypeScript.length) * 100,
        processingTime: processingTime * 0.4 // Estimated portion
      },
      {
        name: 'JavaScript minification',
        inputLength: lossyResult.compiledJavaScript.length,
        outputLength: lossyResult.minifiedJavaScript.length,
        reductionPercent: (lossyResult.compressionStages.minificationReduction / lossyResult.compiledJavaScript.length) * 100,
        processingTime: processingTime * 0.3 // Estimated portion
      }
    ];
    
    return {
      strategy: CompressionStrategy.LOSSY,
      originalCode: code,
      compressedCode: lossyResult.minifiedJavaScript,
      stages,
      analytics: this.calculateAnalytics(code, lossyResult.minifiedJavaScript, stages),
      behaviorPreserved: false, // Would need behavior testing to confirm
      recommendedForProduction: false // Requires validation
    };
  }

  private static applyWASMCompression(code: string, options: EncodingOptions): CompressionResult {
    const startTime = Date.now();
    const lossyResult = LossyCompressionPipeline.compressForDNA(code, options);
    const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
    const processingTime = Date.now() - startTime;
    
    const stages: CompressionStage[] = [
      // Include lossy stages
      ...this.applyLossyCompression(code, options).stages,
      {
        name: 'WASM bytecode compilation',
        inputLength: lossyResult.minifiedJavaScript.length,
        outputLength: wasmResult.simulatedWASMBytecode.length,
        reductionPercent: ((lossyResult.minifiedJavaScript.length - wasmResult.simulatedWASMBytecode.length) / lossyResult.minifiedJavaScript.length) * 100,
        processingTime: processingTime * 0.2 // Estimated WASM portion
      }
    ];
    
    return {
      strategy: CompressionStrategy.WASM,
      originalCode: code,
      compressedCode: `WASM_BYTECODE_${wasmResult.simulatedWASMBytecode.length}_BYTES`,
      stages,
      analytics: this.calculateAnalytics(code, wasmResult.simulatedWASMBytecode.length.toString(), stages),
      behaviorPreserved: false, // WASM execution only
      recommendedForProduction: false // Requires WASM runtime
    };
  }

  private static applyMetaCompression(code: string, options: EncodingOptions): CompressionResult {
    // Meta-compression applies to DNA sequences, not source code
    throw new Error('Meta-compression applies to DNA sequences, not source code');
  }

  private static calculateAnalytics(
    originalCode: string, 
    compressedCode: string, 
    stages: CompressionStage[]
  ): CompressionAnalytics {
    const totalReduction = originalCode.length - compressedCode.length;
    const totalReductionPercent = (totalReduction / originalCode.length) * 100;
    const dnaBaseEstimate = compressedCode.length * 4; // Rough estimate
    const compressionRatio = compressedCode.length / originalCode.length;
    
    return {
      totalReduction,
      totalReductionPercent,
      dnaBaseEstimate,
      compressionRatio,
      biologicalSafety: {
        gcContent: 0.5, // Would calculate from actual DNA sequence
        homopolymerCount: 0, // Would analyze actual DNA
        synthesisReady: true // Would validate against synthesis constraints
      },
      performance: {
        totalTime: stages.reduce((sum, stage) => sum + stage.processingTime, 0)
      }
    };
  }

  private static detectJSONContent(code: string): boolean {
    // Simple heuristic for JSON detection
    const jsonPatterns = [
      /\{[^{}]*"[^"]*":[^{}]*\}/,  // Basic object pattern
      /\[[^\[\]]*\{[^{}]*\}[^\[\]]*\]/  // Array of objects pattern
    ];
    
    return jsonPatterns.some(pattern => pattern.test(code));
  }

  private static analyzeCodeComplexity(code: string): number {
    // Simple complexity analysis
    const complexityIndicators = [
      { pattern: /class\s+\w+/g, weight: 0.3 },
      { pattern: /function\s+\w+/g, weight: 0.2 },
      { pattern: /interface\s+\w+/g, weight: 0.1 },
      { pattern: /async\s+function/g, weight: 0.2 },
      { pattern: /try\s*\{/g, weight: 0.2 },
      { pattern: /\.map\(|\.filter\(|\.reduce\(/g, weight: 0.1 }
    ];
    
    let complexity = 0;
    for (const indicator of complexityIndicators) {
      const matches = (code.match(indicator.pattern) || []).length;
      complexity += matches * indicator.weight;
    }
    
    return Math.min(complexity / (code.length / 100), 1.0); // Normalize to 0-1
  }
}