import { describe, it, expect } from 'vitest';
import { TypeScriptToDNA } from '../src/index.js';
import { LossyCompressionPipeline } from '../src/encoding/lossy-compressor.js';
import { WASMBytecodeCompressor } from '../src/encoding/wasm-compressor.js';
import { DNAFormatDetector } from '../src/core/format-detector.js';
import { TypeScriptIdentifierCompressor } from '../src/core/identifier-compressor.js';

describe('Compression Levels and Format Identification', () => {
  const tsDNA = new TypeScriptToDNA();

  const testCases = [
    {
      name: 'Simple Function',
      code: 'function add(a: number, b: number): number { return a + b; }',
      expectedCompressionRatio: 0.5 // Should achieve at least 50% compression (realistic for simple code)
    },
    {
      name: 'Variable Declarations',
      code: 'let userInformation = "data"; const processedResult = process(userInformation);',
      expectedCompressionRatio: 0.5 // Should achieve at least 50% compression
    },
    {
      name: 'Class with Methods',
      code: `class DataProcessor {
        constructor(private configurationData: object) {}
        processUserInformation(userData: string): string {
          return this.transformUserData(userData);
        }
        private transformUserData(data: string): string {
          return data.toUpperCase();
        }
      }`,
      expectedCompressionRatio: 0.4 // Should achieve at least 60% compression (complex code compresses better)
    }
  ];

  describe('Format Detection', () => {
    it('should detect TypeScript original format', () => {
      const { dnaSequence } = tsDNA.encode('let x = 42;');
      const detection = DNAFormatDetector.detectFormat(dnaSequence);
      
      expect(detection.format).toBe('TYPESCRIPT_ORIGINAL');
      expect(detection.version).toBe('v1.3');
      expect(detection.confidence).toBe(1.0);
      expect(detection.supportedByDecoder).toBe(true);
    });

    it('should detect TypeScript compressed format', () => {
      const { dnaSequence } = tsDNA.encode(
        'function processLongVariableName(anotherLongVariableName: string) { return anotherLongVariableName; }',
        { enableIdentifierCompression: true }
      );
      const detection = DNAFormatDetector.detectFormat(dnaSequence);
      
      expect(detection.format).toBe('TYPESCRIPT_COMPRESSED');
      expect(detection.version).toBe('v1.3');
      expect(detection.confidence).toBe(1.0);
      expect(detection.supportedByDecoder).toBe(true);
    });

    it('should detect WASM bytecode format', () => {
      const lossyResult = LossyCompressionPipeline.compressForDNA('function test() { return 42; }');
      const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
      const detection = DNAFormatDetector.detectFormat(wasmResult.dnaSequence);
      
      expect(detection.format).toBe('WEBASSEMBLY_BYTECODE');
      expect(detection.version).toBe('v1.3');
      expect(detection.confidence).toBe(1.0);
    });
  });

  describe('Identifier Compression', () => {
    testCases.forEach(testCase => {
      it(`should compress identifiers in ${testCase.name}`, () => {
        const estimate = TypeScriptIdentifierCompressor.estimateCompression(testCase.code, {
          enableIdentifierCompression: true,
          minIdentifierLength: 2  // Very low threshold to ensure we catch 'add' (3 chars)
        });
        
        expect(estimate.estimatedSavings).toBeGreaterThan(0);
        expect(estimate.identifierStats.compressible).toBeGreaterThan(0);
        
        // Test actual compression
        const { compressedCode, symbolTable } = TypeScriptIdentifierCompressor.compressIdentifiers(testCase.code, {
          enableIdentifierCompression: true,
          minIdentifierLength: 2  // Match estimation settings
        });
        
        expect(compressedCode.length).toBeLessThan(testCase.code.length);
        expect(symbolTable.compressionStats.spaceSaved).toBeGreaterThan(0);
      });
    });

    it('should preserve built-in identifiers', () => {
      const code = 'console.log("test"); JSON.parse("{}"); Math.random();';
      const { compressedCode } = TypeScriptIdentifierCompressor.compressIdentifiers(code, {
        enableIdentifierCompression: true,
        minIdentifierLength: 2
      });
      
      // Built-ins should be preserved
      expect(compressedCode).toContain('console');
      expect(compressedCode).toContain('JSON');
      expect(compressedCode).toContain('Math');
    });
  });

  describe('Lossy Compression Pipeline', () => {
    testCases.forEach(testCase => {
      it(`should compress ${testCase.name} through full lossy pipeline`, () => {
        const result = LossyCompressionPipeline.compressForDNA(testCase.code);
        
        expect(result.finalCode.length).toBeLessThan(testCase.code.length);
        expect(result.compressionStages.totalReduction).toBeGreaterThan(0);
        
        // Should achieve expected compression ratio
        const actualRatio = result.finalCode.length / testCase.code.length;
        expect(actualRatio).toBeLessThanOrEqual(testCase.expectedCompressionRatio);
        
        // Verify pipeline stages
        expect(result.compressedTypeScript.length).toBeLessThanOrEqual(result.originalCode.length);
        expect(result.compiledJavaScript.length).toBeLessThanOrEqual(result.compressedTypeScript.length);
        expect(result.minifiedJavaScript.length).toBeLessThanOrEqual(result.compiledJavaScript.length);
      });
    });

    it('should preserve JavaScript execution behavior', () => {
      const code = `
        function calculate(x, y) {
          console.log("Calculating:", x, y);
          return x + y * 2;
        }
        calculate(5, 3);
      `;
      
      const result = LossyCompressionPipeline.compressForDNA(code);
      
      // Both should be valid JavaScript
      expect(() => new Function(code)).not.toThrow();
      expect(() => new Function(result.finalCode)).not.toThrow();
      
      // Test behavior preservation
      const behaviorTest = LossyCompressionPipeline.testBehaviorPreservation(code, result.finalCode);
      expect(behaviorTest.behaviorMatch).toBe(true);
    });
  });

  describe('WASM Bytecode Compression', () => {
    testCases.forEach(testCase => {
      it(`should compress ${testCase.name} to WASM bytecode`, () => {
        // First get minified JavaScript
        const lossyResult = LossyCompressionPipeline.compressForDNA(testCase.code);
        
        // Then compress to WASM
        const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
        
        expect(wasmResult.simulatedWASMBytecode.length).toBeGreaterThan(0);
        expect(wasmResult.dnaSequence.length).toBeGreaterThan(16); // At least header + some data
        expect(wasmResult.bytecodeInstructions.length).toBeGreaterThan(0);
        
        // Should start with WASM format identifier
        expect(wasmResult.dnaSequence.startsWith('GAGGACACGGCAGGTG')).toBe(true);
        
        // WASM bytecode may be larger than minified JS for simple cases (realistic)
        const compressionRatio = wasmResult.simulatedWASMBytecode.length / lossyResult.minifiedJavaScript.length;
        expect(compressionRatio).toBeLessThan(2.0); // Should not expand more than 2x
      });
    });

    it('should generate valid WASM instructions', () => {
      const jsCode = 'function test() { let x = 42; return x + 1; }';
      const wasmResult = WASMBytecodeCompressor.compressToWASM(jsCode);
      
      // Should have reasonable instruction count
      expect(wasmResult.bytecodeInstructions.length).toBeGreaterThan(2);
      expect(wasmResult.bytecodeInstructions.length).toBeLessThan(50);
      
      // Should have valid opcodes
      wasmResult.bytecodeInstructions.forEach(inst => {
        expect(inst.opcode).toBeGreaterThanOrEqual(0);
        expect(inst.opcode).toBeLessThanOrEqual(255);
        expect(inst.name).toBeTruthy();
        expect(inst.description).toBeTruthy();
      });
    });

    it('should support WASM round-trip through DNA', () => {
      const jsCode = 'function multiply(a, b) { return a * b; }';
      
      // Encode to WASM and DNA
      const wasmResult = WASMBytecodeCompressor.compressToWASM(jsCode);
      
      // Decode from DNA
      const decodedResult = WASMBytecodeCompressor.decompressFromDNA(wasmResult.dnaSequence);
      
      expect(decodedResult.wasmBytecode).toEqual(wasmResult.simulatedWASMBytecode);
      expect(decodedResult.instructions.length).toBe(wasmResult.bytecodeInstructions.length);
      expect(decodedResult.executableJS).toBeTruthy();
    });
  });

  describe('End-to-End Compression Tests', () => {
    const realWorldExamples = [
      {
        name: 'Authentication System',
        code: `
          function authenticateUser(username: string, password: string): boolean {
            const hashedPassword = hashPassword(password);
            const userRecord = getUserFromDatabase(username);
            return userRecord && userRecord.passwordHash === hashedPassword;
          }
          
          function hashPassword(password: string): string {
            return "hashed_" + password;
          }
          
          function getUserFromDatabase(username: string): object {
            return { username, passwordHash: "hashed_secret" };
          }
        `,
        minExpectedReduction: 0.6 // At least 60% reduction
      },
      {
        name: 'Data Processing Pipeline',
        code: `
          class DataProcessingManager {
            constructor(private configuration: ProcessingConfiguration) {}
            
            async processDataBatch(inputData: string[]): Promise<string[]> {
              const results = [];
              for (const dataItem of inputData) {
                const processedItem = await this.processDataItem(dataItem);
                results.push(processedItem);
              }
              return results;
            }
            
            private async processDataItem(dataItem: string): Promise<string> {
              const validationResult = this.validateDataItem(dataItem);
              if (validationResult.isValid) {
                return this.transformDataItem(dataItem);
              }
              throw new Error("Invalid data item");
            }
            
            private validateDataItem(dataItem: string): object {
              return { isValid: dataItem.length > 0 };
            }
            
            private transformDataItem(dataItem: string): string {
              return dataItem.toUpperCase().trim();
            }
          }
        `,
        minExpectedReduction: 0.7 // At least 70% reduction
      }
    ];

    realWorldExamples.forEach(example => {
      it(`should achieve significant compression on ${example.name}`, () => {
        // Test all compression levels
        const original = example.code.trim();
        
        // Level 1: Identifier compression only
        const identifierResult = tsDNA.encode(original, { enableIdentifierCompression: true });
        
        // Level 2: Lossy compression (TS → JS → Minified)
        const lossyResult = LossyCompressionPipeline.compressForDNA(original);
        const lossyDNA = tsDNA.encode(lossyResult.finalCode);
        
        // Level 3: Ultimate WASM compression
        const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
        
        // Verify compression progression
        expect(identifierResult.dnaSequence.length).toBeLessThan(original.length * 4); // Should be much better than naive
        expect(lossyDNA.dnaSequence.length).toBeLessThan(identifierResult.dnaSequence.length);
        expect(wasmResult.dnaSequence.length).toBeLessThan(lossyDNA.dnaSequence.length);
        
        // Verify minimum compression achieved
        const totalReduction = 1 - (wasmResult.dnaSequence.length / (original.length * 4));
        expect(totalReduction).toBeGreaterThanOrEqual(example.minExpectedReduction);
        
        console.log(`${example.name} compression: ${original.length} chars → ${wasmResult.dnaSequence.length} bases (${(totalReduction * 100).toFixed(1)}% reduction)`);
      });
    });

    it('should preserve execution behavior across all compression levels', () => {
      const code = `
        function fibonacci(n) {
          if (n <= 1) return n;
          return fibonacci(n - 1) + fibonacci(n - 2);
        }
        console.log("fib(5):", fibonacci(5));
      `;
      
      // Test lossy compression behavior preservation
      const lossyResult = LossyCompressionPipeline.compressForDNA(code);
      const behaviorTest = LossyCompressionPipeline.testBehaviorPreservation(code, lossyResult.finalCode);
      
      expect(behaviorTest.behaviorMatch).toBe(true);
      expect(behaviorTest.originalOutput).toBe(behaviorTest.compressedOutput);
    });
  });

  describe('Format-Specific Decoding', () => {
    it('should handle TypeScript original format', () => {
      const code = 'let message = "hello"; console.log(message);';
      const { dnaSequence } = tsDNA.encode(code);
      const { typeScriptCode } = tsDNA.decode(dnaSequence);
      
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });

    it('should handle TypeScript compressed format', () => {
      const code = 'function processLongVariableName(anotherLongName: string) { return anotherLongName; }';
      const { dnaSequence } = tsDNA.encode(code, { enableIdentifierCompression: true });
      const { typeScriptCode } = tsDNA.decode(dnaSequence);
      
      // Should decode to compressed version with single-letter function name
      expect(typeScriptCode).toMatch(/function [a-z]\(/); // Compressed function name (any single letter)
      expect(typeScriptCode.length).toBeLessThan(code.length);
    });

    it('should reject unsupported formats gracefully', () => {
      // Create a DNA sequence with unsupported format
      const fakeWasmSequence = 'GAGGACACGGCAGGTG' + 'A'.repeat(20); // WASM format
      
      expect(() => tsDNA.decode(fakeWasmSequence)).toThrow('WASM bytecode format requires special decoder');
    });
  });

  describe('Compression Ratio Validation', () => {
    it('should achieve progressive compression improvements', () => {
      const code = 'function calculateUserAccountBalance(userAccountInformation: object, transactionHistory: object[]): number { return 42; }';
      
      // Measure each compression level
      const original = code.length;
      
      // Level 1: Identifier compression  
      const { dnaSequence: level1DNA } = tsDNA.encode(code, { enableIdentifierCompression: true });
      
      // Level 2: Lossy compression
      const lossyResult = LossyCompressionPipeline.compressForDNA(code);
      const { dnaSequence: level2DNA } = tsDNA.encode(lossyResult.finalCode);
      
      // Level 3: WASM compression
      const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
      
      // Verify progressive improvement
      expect(level1DNA.length).toBeLessThan(original * 3); // Should be much better than naive
      expect(level2DNA.length).toBeLessThan(level1DNA.length);
      expect(wasmResult.dnaSequence.length).toBeLessThan(level2DNA.length);
      
      // Calculate final compression ratio
      const finalRatio = wasmResult.dnaSequence.length / (original * 4);
      expect(finalRatio).toBeLessThan(0.5); // Should achieve at least 50% compression vs naive
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle empty code', () => {
      expect(() => tsDNA.encode('')).not.toThrow();
    });

    it('should handle code with no compressible identifiers', () => {
      const code = 'let a = 1; let b = 2; console.log(a + b);';
      const estimate = TypeScriptIdentifierCompressor.estimateCompression(code, {
        enableIdentifierCompression: true,
        minIdentifierLength: 4
      });
      
      expect(estimate.identifierStats.compressible).toBe(0);
      expect(estimate.estimatedSavings).toBe(0);
    });

    it('should handle invalid JavaScript gracefully', () => {
      const invalidCode = 'function broken( { return undefined';
      
      expect(() => {
        LossyCompressionPipeline.compressForDNA(invalidCode);
      }).not.toThrow(); // Should handle compilation errors gracefully
    });

    it('should validate WASM format detection accuracy', () => {
      const testSequences = [
        'GAGGACACGGACGGTG' + 'AAAA',  // TypeScript original
        'GAGGACACGGAGGGTG' + 'AAAA',  // TypeScript compressed  
        'GAGGACACGGATGGTG' + 'AAAA',  // JavaScript minified
        'GAGGACACGGCAGGTG' + 'AAAA',  // WASM bytecode
        'GAGGACACTTTTGGTG' + 'AAAA'   // Unknown format (TTTT is not in FORMAT_TYPE_MOTIFS)
      ];
      
      const expectedFormats = [
        'TYPESCRIPT_ORIGINAL',
        'TYPESCRIPT_COMPRESSED', 
        'JAVASCRIPT_MINIFIED',
        'WEBASSEMBLY_BYTECODE',
        'unknown'
      ];
      
      testSequences.forEach((seq, index) => {
        const detection = DNAFormatDetector.detectFormat(seq);
        expect(detection.format).toBe(expectedFormats[index]);
        expect(detection.confidence).toBe(expectedFormats[index] === 'unknown' ? 0.5 : 1.0);
      });
    });
  });

  describe('Performance and Efficiency Metrics', () => {
    it('should achieve target efficiency metrics', () => {
      const complexCode = `
        class OrderProcessor {
          constructor(private configurationManager: ConfigurationManager) {}
          
          async processOrder(orderInformation: OrderInformation): Promise<boolean> {
            const validationResult = await this.validateOrderInformation(orderInformation);
            if (validationResult.isValid) {
              return this.executeOrderProcessing(orderInformation);
            }
            return false;
          }
          
          private async validateOrderInformation(order: OrderInformation): Promise<object> {
            return { isValid: true };
          }
          
          private executeOrderProcessing(order: OrderInformation): boolean {
            console.log("Processing order for:", order.customerName);
            return true;
          }
        }
      `;
      
      const wasmResult = WASMBytecodeCompressor.compressToWASM(
        LossyCompressionPipeline.compressForDNA(complexCode).minifiedJavaScript
      );
      
      // Should achieve excellent efficiency metrics
      const efficiency = (complexCode.length * 8) / wasmResult.dnaSequence.length;
      expect(efficiency).toBeGreaterThan(10); // At least 10 bits per base
      
      const totalCompression = wasmResult.dnaSequence.length / (complexCode.length * 4);
      expect(totalCompression).toBeLessThan(0.3); // At least 70% compression vs naive
    });
  });
});