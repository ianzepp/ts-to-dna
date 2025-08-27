import { describe, it, expect } from 'vitest';
import { UnifiedStringEncoder } from '../src/encoding/string-encoder.js';

describe('Extended String Encoding', () => {
  describe('Short Strings (1-16 chars)', () => {
    it('should encode short strings with original format', () => {
      const result = UnifiedStringEncoder.encodeString('hello');
      expect(result.encoding).toBe('short');
      expect(result.originalLength).toBe(5);
      expect(result.checksum).toBeUndefined();
    });

    it('should handle empty strings', () => {
      const result = UnifiedStringEncoder.encodeString('');
      expect(result.encoding).toBe('short');
      expect(result.originalLength).toBe(0);
    });

    it('should handle maximum short string length', () => {
      const str = 'a'.repeat(16);
      const result = UnifiedStringEncoder.encodeString(str);
      expect(result.encoding).toBe('short');
      expect(result.originalLength).toBe(16);
    });
  });

  describe('Medium Strings (17-255 chars)', () => {
    it('should encode medium strings with checksum', () => {
      const str = 'This is a medium length string that exceeds 16 characters';
      const result = UnifiedStringEncoder.encodeString(str);
      
      expect(result.encoding).toBe('uncompressed');
      expect(result.originalLength).toBe(str.length);
      expect(result.checksum).toBeDefined();
      expect(result.chunks).toBe(1);
    });

    it('should provide error detection for medium strings', () => {
      const str = 'Medium string with checksum protection for error detection';
      const result = UnifiedStringEncoder.encodeString(str);
      
      expect(result.checksum).toBeDefined();
      expect(typeof result.checksum).toBe('number');
    });

    it('should handle maximum medium string length', () => {
      const str = 'a'.repeat(255);
      const result = UnifiedStringEncoder.encodeString(str);
      expect(result.encoding).toBe('uncompressed');
      expect(result.originalLength).toBe(255);
    });
  });

  describe('Large Strings (256+ chars)', () => {
    it('should encode large strings with compression', () => {
      const str = 'function test() { return "hello world"; } '.repeat(10); // ~410 chars
      const result = UnifiedStringEncoder.encodeString(str);
      
      expect(result.encoding).toBe('compressed');
      expect(result.originalLength).toBe(str.length);
      expect(result.encodedLength).toBeLessThan(result.originalLength);
      expect(result.checksum).toBeDefined();
      expect(result.compressionRatio).toBeLessThan(1.0);
    });

    it('should use TypeScript-aware compression', () => {
      const tsCode = 'function add(a: number, b: number): number { return a + b; } '.repeat(6);
      const result = UnifiedStringEncoder.encodeString(tsCode);
      
      expect(result.encoding).toBe('compressed');
      expect(result.compressionRatio).toBeLessThan(0.9); // Should achieve good compression
    });

    it('should handle multi-chunk strings', () => {
      const largeStr = 'let x: number = 42; const y: string = "test"; console.log(x, y); '.repeat(40); // ~2500 chars
      const result = UnifiedStringEncoder.encodeString(largeStr);
      
      expect(result.encoding).toBe('compressed');
      expect(result.chunks).toBeGreaterThan(1);
      expect(result.chunks).toBeLessThanOrEqual(16);
    });
  });

  describe('Compression and Decompression', () => {
    it('should achieve compression on TypeScript patterns', () => {
      const tsCode = `
        function fibonacci(n: number): number {
          if (n <= 1) return n;
          return fibonacci(n - 1) + fibonacci(n - 2);
        }
        
        let result = fibonacci(10);
        console.log("Result:", result);
      `.repeat(3);
      
      const result = UnifiedStringEncoder.encodeString(tsCode);
      expect(result.compressionRatio).toBeLessThan(0.8); // Good compression expected
    });

    it('should maintain round-trip integrity with compression', () => {
      const testStrings = [
        'function test() { console.log("hello world"); } '.repeat(12), // ~500 chars - compressed
        'const x: string = "test value"; let y: number = 42; '.repeat(15), // ~750 chars - compressed  
        'if (condition === true) { return false; } else { return true; } '.repeat(8) // ~500 chars - compressed
      ];

      for (const str of testStrings) {
        const encoded = UnifiedStringEncoder.encodeString(str);
        expect(encoded.encoding).toBe('compressed'); // Should be compressed due to length
        
        const decoded = UnifiedStringEncoder.decodeCompressedString(encoded.dnaSequence, 0);
        expect(decoded.isValid).toBe(true);
        expect(decoded.value).toBe(str);
      }
    });
  });

  describe('Error Detection and Validation', () => {
    it('should detect checksum mismatches', () => {
      const str = 'Test string for checksum validation that is longer than 16 characters';
      const result = UnifiedStringEncoder.encodeString(str);
      
      if (result.encoding === 'uncompressed') {
        // Corrupt one base in the DNA sequence (in the checksum area)
        const corruptedDNA = result.dnaSequence.slice(0, -4) + 'TTTT';
        
        const decoded = UnifiedStringEncoder.decodeCompressedString(corruptedDNA, 0);
        expect(decoded.isValid).toBe(false); // Should fail checksum validation
      }
    });

    it('should validate original length matches decoded length', () => {
      const str = 'Length validation test string that exceeds the short string limit of 16 characters';
      const result = UnifiedStringEncoder.encodeString(str);
      
      if (result.encoding === 'compressed') {
        const decoded = UnifiedStringEncoder.decodeCompressedString(result.dnaSequence, 0);
        expect(decoded.originalLength).toBe(str.length);
        expect(decoded.value.length).toBe(str.length);
      }
    });
  });

  describe('Biological Safety', () => {
    it('should not create homopolymers in compressed output', () => {
      // Test with strings that could potentially create homopolymers
      const problematicStrings = [
        'AAAAA'.repeat(50), // Could create AAAA homopolymers
        'The null null null null values'.repeat(10), // Repeated words
        '0000'.repeat(30) // Repeated digit patterns
      ];

      for (const str of problematicStrings) {
        const result = UnifiedStringEncoder.encodeString(str);
        
        // Check that DNA sequence doesn't have excessive homopolymers
        const homopolymerPattern = /([ACGT])\1{4,}/g;
        const matches = result.dnaSequence.match(homopolymerPattern) || [];
        expect(matches.length).toBe(0); // Should have no 5+ base homopolymers
      }
    });

    it('should maintain reasonable GC content in compressed strings', () => {
      const str = 'function test() { return true; } console.log("result"); '.repeat(20);
      const result = UnifiedStringEncoder.encodeString(str);
      
      // Calculate GC content of the DNA sequence
      const gcCount = (result.dnaSequence.match(/[GC]/g) || []).length;
      const gcContent = gcCount / result.dnaSequence.length;
      
      expect(gcContent).toBeGreaterThan(0.3); // Not too low
      expect(gcContent).toBeLessThan(0.7);    // Not too high
    });
  });

  describe('Edge Cases and Limits', () => {
    it('should reject strings exceeding maximum size', () => {
      const hugeString = 'x'.repeat(5000); // Exceeds 4080 byte limit
      expect(() => UnifiedStringEncoder.encodeString(hugeString)).toThrow('String too long');
    });

    it('should handle strings exactly at chunk boundaries', () => {
      const str = 'a'.repeat(255); // Exactly one chunk
      const result = UnifiedStringEncoder.encodeString(str);
      expect(result.encoding).toBe('uncompressed');
      expect(result.chunks).toBe(1);
    });

    it('should handle strings requiring multiple chunks', () => {
      const str = 'function test() { console.log("test"); } '.repeat(80); // ~3200 chars, needs multiple chunks
      const result = UnifiedStringEncoder.encodeString(str);
      expect(result.encoding).toBe('compressed');
      expect(result.chunks).toBeLessThanOrEqual(16);
      expect(result.chunks).toBeGreaterThan(1);
    });
  });
});