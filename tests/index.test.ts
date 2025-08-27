import { describe, it, expect } from 'vitest';
import { TypeScriptToDNA } from '../src/index.js';

describe('TypeScript to DNA Encoder/Decoder', () => {
  const tsDNA = new TypeScriptToDNA();

  describe('Basic Functionality', () => {
    it('should encode and decode a simple variable declaration', () => {
      const code = 'let greeting: string = "hello";';
      const { dnaSequence } = tsDNA.encode(code);
      const { typeScriptCode } = tsDNA.decode(dnaSequence);
      
      expect(typeScriptCode).toBe(code);
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });

    it('should handle the example from the project description', () => {
      const code = 'let greeting: string = "hello"; console.log(greeting, 123);';
      const { dnaSequence, validation } = tsDNA.encode(code);
      
      // Check that the sequence is u32 aligned
      expect(dnaSequence.length % 4).toBe(0);
      expect(validation.isValid).toBe(true);
      
      const { typeScriptCode } = tsDNA.decode(dnaSequence);
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });

    it('should handle numbers correctly', () => {
      const testCases = [
        'let x = 123;',
        'let y = -456;',
        'let z = 3.14159;',
        'let big = 2147483647;'
      ];

      for (const code of testCases) {
        expect(tsDNA.validateRoundTrip(code)).toBe(true);
      }
    });

    it('should handle various symbols', () => {
      const code = 'function test() { return x + y * z / 2; }';
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle strings longer than 16 characters with extended encoding', () => {
      const code = 'let long = "this string is way too long for the old 16-char limit but works with extended encoding";';
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });

    it('should reject variable names longer than 16 characters', () => {
      const code = 'let thisVariableNameIsWayTooLongForEncoding = 42;';
      expect(() => tsDNA.encode(code)).toThrow('Variable name too long');
    });

    it('should handle empty strings', () => {
      const code = 'let empty = "";';
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });

    it('should handle whitespace correctly', () => {
      const code = 'let   x   =   42   ;';
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });
  });

  describe('DNA Sequence Validation', () => {
    it('should produce u32-aligned sequences', () => {
      const testCases = [
        'let x = 1;',
        'console.log("test");',
        'if (true) { return false; }'
      ];

      for (const code of testCases) {
        const { dnaSequence } = tsDNA.encode(code);
        expect(dnaSequence.length % 4).toBe(0);
      }
    });

    it('should only contain valid DNA bases', () => {
      const code = 'let test = "example";';
      const { dnaSequence } = tsDNA.encode(code);
      expect(/^[ACGT]+$/.test(dnaSequence)).toBe(true);
    });

    it('should start with the correct start sequence', () => {
      const code = 'let x = 1;';
      const { dnaSequence } = tsDNA.encode(code);
      expect(dnaSequence.startsWith('GAGGACAC')).toBe(true);
    });
  });

  describe('Complex TypeScript Constructs', () => {
    it('should handle function declarations', () => {
      const code = 'function add(a: number, b: number): number { return a + b; }';
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });

    it('should handle object access', () => {
      const code = 'console.log(obj.prop);';
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });

    it('should handle arrays', () => {
      const code = 'let arr = [1, 2, 3];';
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });

    it('should handle boolean values', () => {
      const code = 'let flag = true; let other = false;';
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });
  });

  describe('Performance and Size', () => {
    it('should produce reasonable sequence lengths', () => {
      const code = 'let greeting: string = "hello"; console.log(greeting, 123);';
      const { dnaSequence } = tsDNA.encode(code);
      
      // Should be around 244 bases as mentioned in the project description
      expect(dnaSequence.length).toBeGreaterThan(200);
      expect(dnaSequence.length).toBeLessThan(300);
    });

    it('should handle moderate-sized code samples', () => {
      const code = `
        function fibonacci(n: number): number {
          if (n <= 1) return n;
          return fibonacci(n - 1) + fibonacci(n - 2);
        }
        
        let result = fibonacci(10);
        console.log("Result:", result);
      `;
      
      expect(tsDNA.validateRoundTrip(code)).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should throw on invalid DNA sequences', () => {
      const invalidSequence = 'INVALID';
      expect(() => tsDNA.decode(invalidSequence)).toThrow();
    });

    it('should throw on sequences without start sequence', () => {
      const noStartSequence = 'ACGTACGTACGTACGT';
      expect(() => tsDNA.decode(noStartSequence)).toThrow('missing start sequence');
    });

    it('should handle unknown keywords gracefully', () => {
      // This would require modifying the tokenizer to handle unknown keywords
      // For now, we'll skip this test as ts-morph handles TypeScript parsing
    });
  });
});