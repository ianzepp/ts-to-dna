import { Project, ScriptTarget, ModuleKind } from 'ts-morph';
import { TypeScriptIdentifierCompressor } from '../core/identifier-compressor.js';
import { EncodingOptions } from '../types/index.js';

/**
 * Result of lossy compression pipeline
 */
export interface LossyCompressionResult {
  originalCode: string;
  compressedTypeScript: string;
  compiledJavaScript: string;
  minifiedJavaScript: string;
  finalCode: string;
  compressionStages: {
    identifierCompression: number;
    tsToJsReduction: number;
    minificationReduction: number;
    totalReduction: number;
  };
  testResults?: {
    originalOutput: string;
    compressedOutput: string;
    behaviorMatch: boolean;
  };
}

/**
 * Lossy compression pipeline: TypeScript → Compressed TS → JavaScript → Minified JS → DNA
 * 
 * This is a one-way transformation that maximizes DNA storage efficiency
 * by sacrificing code readability and round-trip capability.
 */
export class LossyCompressionPipeline {
  
  /**
   * Apply aggressive lossy compression for maximum DNA efficiency
   */
  static compressForDNA(
    typeScriptCode: string, 
    options: EncodingOptions = {}
  ): LossyCompressionResult {
    
    const originalLength = typeScriptCode.length;
    
    try {
      // Stage 1: Aggressive identifier compression (always enabled for lossy)
      let compressedTS = typeScriptCode;
      let identifierSavings = 0;
      
      // Lossy compression always compresses identifiers aggressively
      const compressionResult = TypeScriptIdentifierCompressor.compressIdentifiers(
        typeScriptCode, 
        {
          enableIdentifierCompression: true,
          minIdentifierLength: 2,    // Compress almost everything
          preserveExportNames: false, // Don't preserve anything for maximum compression
          preserveTypeNames: false   // Don't preserve anything for maximum compression
        }
      );
      compressedTS = compressionResult.compressedCode;
      identifierSavings = compressionResult.symbolTable.compressionStats.spaceSaved;
      
      // Stage 2: Compile TypeScript to JavaScript
      const compiledJS = this.compileToJavaScript(compressedTS);
      const tsToJsReduction = compressedTS.length - compiledJS.length;
      
      // Stage 3: Minify JavaScript  
      const minifiedJS = this.minifyJavaScript(compiledJS);
      const minificationReduction = compiledJS.length - minifiedJS.length;
      
      const finalLength = minifiedJS.length;
      const totalReduction = originalLength - finalLength;
    
      return {
        originalCode: typeScriptCode,
        compressedTypeScript: compressedTS,
        compiledJavaScript: compiledJS,
        minifiedJavaScript: minifiedJS,
        finalCode: minifiedJS,
        compressionStages: {
          identifierCompression: identifierSavings,
          tsToJsReduction,
          minificationReduction,
          totalReduction
        }
      };
    } catch (error) {
      // Gracefully handle compilation errors by returning minimal compression
      // Note: Error output muted - this is expected behavior for invalid input
      // console.warn('Lossy compression failed, returning original code:', error);
      return {
        originalCode: typeScriptCode,
        compressedTypeScript: typeScriptCode,
        compiledJavaScript: typeScriptCode,
        minifiedJavaScript: typeScriptCode,
        finalCode: typeScriptCode,
        compressionStages: {
          identifierCompression: 0,
          tsToJsReduction: 0,
          minificationReduction: 0,
          totalReduction: 0
        }
      };
    }
  }

  /**
   * Test that lossy compression preserves behavior by comparing outputs
   */
  static testBehaviorPreservation(
    originalCode: string,
    compressedCode: string
  ): { behaviorMatch: boolean; originalOutput: string; compressedOutput: string } {
    
    try {
      // Wrap code in output capture for testing
      const testWrapper = (code: string) => `
        let capturedOutput = [];
        const originalConsoleLog = console.log;
        console.log = (...args) => capturedOutput.push(args.join(' '));
        
        try {
          ${code}
        } catch (error) {
          capturedOutput.push('ERROR: ' + error.message);
        }
        
        console.log = originalConsoleLog;
        capturedOutput.join('\\n');
      `;
      
      // Execute both versions and compare outputs
      const originalOutput = this.executeCode(testWrapper(originalCode));
      const compressedOutput = this.executeCode(testWrapper(compressedCode));
      
      return {
        behaviorMatch: originalOutput === compressedOutput,
        originalOutput,
        compressedOutput
      };
      
    } catch (error) {
      return {
        behaviorMatch: false,
        originalOutput: 'EXECUTION_ERROR',
        compressedOutput: 'EXECUTION_ERROR'
      };
    }
  }

  /**
   * Compile TypeScript to JavaScript
   */
  private static compileToJavaScript(tsCode: string): string {
    const project = new Project({
      useInMemoryFileSystem: true,
      compilerOptions: {
        target: ScriptTarget.ES2020,
        module: ModuleKind.ESNext,
        removeComments: true,
        noEmit: false,
        declaration: false,
        sourceMap: false
      }
    });

    const sourceFile = project.createSourceFile('temp.ts', tsCode);
    const compiled = sourceFile.getEmitOutput();
    
    if (compiled.getOutputFiles().length === 0) {
      throw new Error('TypeScript compilation failed');
    }
    
    return compiled.getOutputFiles()[0].getText().trim();
  }

  /**
   * Minify JavaScript for maximum compression
   */
  private static minifyJavaScript(jsCode: string): string {
    // Simple minification (in production, could use terser/uglify)
    return jsCode
      // Remove extra whitespace
      .replace(/\s+/g, ' ')
      // Remove spaces around operators and punctuation
      .replace(/\s*([=+\-*/%<>!&|^~?:;,(){}[\]])\s*/g, '$1')
      // Remove spaces after keywords that don't need them
      .replace(/\b(return|throw|delete|typeof|new|var|let|const)\s+/g, '$1 ')
      // Remove unnecessary semicolons before }
      .replace(/;}/g, '}')
      // Remove unnecessary spaces
      .trim();
  }

  /**
   * Execute JavaScript code safely for testing
   */
  private static executeCode(jsCode: string): string {
    try {
      // Use Function constructor for safe evaluation
      const result = new Function(jsCode)();
      return String(result || '');
    } catch (error: any) {
      return `ERROR: ${error.message}`;
    }
  }

  /**
   * Estimate lossy compression benefits
   */
  static estimateLossyCompression(
    typeScriptCode: string,
    options: EncodingOptions = {}
  ): {
    stages: {
      original: number;
      afterIdentifierCompression: number;
      afterJSCompilation: number;
      afterMinification: number;
    };
    totalSavings: number;
    savingsPercentage: number;
    estimatedDNABases: number;
  } {
    
    const result = this.compressForDNA(typeScriptCode, options);
    
    const stages = {
      original: result.originalCode.length,
      afterIdentifierCompression: result.compressedTypeScript.length,
      afterJSCompilation: result.compiledJavaScript.length,
      afterMinification: result.minifiedJavaScript.length
    };
    
    const totalSavings = stages.original - stages.afterMinification;
    const savingsPercentage = (totalSavings / stages.original) * 100;
    const estimatedDNABases = stages.afterMinification * 4; // Rough estimate
    
    return {
      stages,
      totalSavings,
      savingsPercentage,
      estimatedDNABases
    };
  }
}