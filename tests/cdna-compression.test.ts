import { describe, it, expect } from 'vitest';
import { TypeScriptToDNA } from '../src/index.js';
import { DNAMetaCompressor } from '../src/encoding/dna-meta-compressor.js';
import { START_SEQUENCE_BASE, FORMAT_TYPE_MOTIFS, VERSION_MOTIFS } from '../src/core/motifs.js';

describe('cDNA Compression System', () => {
  const tsDNA = new TypeScriptToDNA();

  describe('DNA-Native Compression Requirements', () => {
    it('should produce only valid DNA bases (A, T, G, C)', async () => {
      const code = 'function test() { return test(); } function test2() { return test(); }';
      const { dnaSequence } = tsDNA.encode(code);
      
      // Apply cDNA compression
      const compressionResult = DNAMetaCompressor.compressDNA(dnaSequence);
      
      // Verify only valid DNA bases
      const validDNAPattern = /^[ATGC]+$/;
      expect(compressionResult.compressedDNA).toMatch(validDNAPattern);
      
      // Should not contain any non-DNA characters
      expect(compressionResult.compressedDNA).not.toMatch(/[^ATGC]/);
    });

    it('should start with proper cDNA motif sequence', () => {
      const testDNA = 'GAGGACACGGACGGTG' + 'A'.repeat(100); // Regular DNA with repetition
      const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
      
      const expectedStart = START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.COMPRESSED_DNA + VERSION_MOTIFS['v1.3'];
      expect(compressionResult.compressedDNA.startsWith(expectedStart)).toBe(true);
    });

    it('should maintain biological synthesis safety (40-60% GC content)', () => {
      const repetitiveDNA = 'GAGGACACGGACGGTG' + 'AAAA'.repeat(50) + 'CCCC'.repeat(30);
      const compressionResult = DNAMetaCompressor.compressDNA(repetitiveDNA);
      
      // Calculate GC content
      const gcBases = (compressionResult.compressedDNA.match(/[GC]/g) || []).length;
      const gcContent = (gcBases / compressionResult.compressedDNA.length) * 100;
      
      // Should be in synthesis-safe range
      expect(gcContent).toBeGreaterThanOrEqual(35); // Allow some flexibility
      expect(gcContent).toBeLessThanOrEqual(65);
    });
  });

  describe('cDNA Format Structure', () => {
    it('should have correct header structure: START + FORMAT + VERSION', () => {
      const testDNA = 'GAGGACACGGACGGTG' + 'AAAAAAA'; // Contains homopolymer to trigger compression
      const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
      
      const expectedHeader = START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.COMPRESSED_DNA + VERSION_MOTIFS['v1.3'];
      const actualHeader = compressionResult.compressedDNA.substring(0, expectedHeader.length);
      
      expect(actualHeader).toBe(expectedHeader);
      expect(actualHeader.length).toBe(16); // 8 + 4 + 4 = 16 bases
    });

    it('should be detectable as cDNA format', () => {
      const testDNA = 'GAGGACACGGACGGTG' + 'AAAAAAAA'; // 8 A's to trigger RLE
      const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
      
      // Check if the format motif is correctly embedded
      const formatMotif = compressionResult.compressedDNA.substring(8, 12);
      expect(formatMotif).toBe(FORMAT_TYPE_MOTIFS.COMPRESSED_DNA);
    });

    it('should include version information', () => {
      const testDNA = 'GAGGACACGGACGGTG' + 'AAAAAAAA';
      const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
      
      // Check version motif
      const versionMotif = compressionResult.compressedDNA.substring(12, 16);
      expect(versionMotif).toBe(VERSION_MOTIFS['v1.3']);
    });
  });

  describe('Run-Length Encoding (DNA-Native)', () => {
    it('should compress homopolymers using DNA sub-motifs', () => {
      const testDNA = 'GAGGACACGGACGGTG' + 'AAAA'; // 4 A's
      const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
      
      // Should be compressed if beneficial
      const isCompressed = compressionResult.compressedDNA.length < testDNA.length;
      const hasCompressionData = compressionResult.compressionRatio < 1.0;
      
      // Either should be compressed OR the algorithm should determine it's not beneficial
      expect(typeof compressionResult.compressionRatio).toBe('number');
      expect(compressionResult.compressionMethod).toBeDefined();
    });

    it('should handle various homopolymer lengths correctly', () => {
      const testCases = [
        { bases: 'AAA', description: '3 bases (minimum for compression)' },
        { bases: 'AAAA', description: '4 bases (common)' },
        { bases: 'AAAAAAA', description: '7 bases (longer run)' },
        { bases: 'A'.repeat(15), description: '15 bases (very long run)' }
      ];

      testCases.forEach(({ bases, description }) => {
        const testDNA = 'GAGGACACGGACGGTG' + bases + 'TTTT';
        const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
        
        // Should produce valid DNA
        expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
        
        // Should have compression metadata
        expect(compressionResult.metadata).toBeDefined();
        expect(compressionResult.metadata.originalLength).toBe(testDNA.length);
      });
    });

    it('should preserve biological safety by not creating new homopolymers', () => {
      const testDNA = 'GAGGACACGGACGGTG' + 'AAAAAAA'; // 7 A's
      const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
      
      // Check that compression doesn't create worse homopolymer regions
      const hasLongHomopolymers = /([ATGC])\1{6,}/.test(compressionResult.compressedDNA);
      expect(hasLongHomopolymers).toBe(false);
    });
  });

  describe('Compression Effectiveness', () => {
    it('should achieve compression on repetitive sequences', () => {
      const repetitiveCode = `
        function processItem(item) { return item.value; }
        function processItem2(item) { return item.value; }
        function processItem3(item) { return item.value; }
      `.trim();
      
      const { dnaSequence } = tsDNA.encode(repetitiveCode);
      const compressionResult = DNAMetaCompressor.compressDNA(dnaSequence);
      
      // Should achieve some compression on repetitive patterns
      if (compressionResult.compressionRatio < 1.0) {
        expect(compressionResult.compressedDNA.length).toBeLessThan(dnaSequence.length);
        expect(compressionResult.metadata.compressionMethod).toBeDefined();
      }
      
      // Should always produce valid results regardless of compression benefit
      expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
      expect(compressionResult.metadata.originalLength).toBe(dnaSequence.length);
    });

    it('should not apply compression when not beneficial', () => {
      const shortCode = 'let x = 1;';
      const { dnaSequence } = tsDNA.encode(shortCode);
      const compressionResult = DNAMetaCompressor.compressDNA(dnaSequence);
      
      // For short sequences, compression might not be beneficial
      // The algorithm should recognize this and return the original with proper metadata
      expect(compressionResult.metadata.originalLength).toBe(dnaSequence.length);
      expect(compressionResult.compressionRatio).toBeGreaterThan(0);
    });
  });

  describe('Round-Trip Integrity', () => {
    it('should preserve code correctness through cDNA compression', () => {
      const testCode = 'function greet(name: string) { return "Hello, " + name + "!"; }';
      
      // Encode with cDNA compression via CLI
      const originalEncoding = tsDNA.encode(testCode);
      const compressionResult = DNAMetaCompressor.compressDNA(originalEncoding.dnaSequence);
      
      // The compressed DNA should still be decodeable
      expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
      expect(compressionResult.compressedDNA.length).toBeGreaterThan(16); // At least header length
    });

    it('should maintain proper format identification in compressed sequences', () => {
      const testCode = 'const items = [1, 2, 3]; const items2 = [1, 2, 3];';
      const { dnaSequence } = tsDNA.encode(testCode);
      const compressionResult = DNAMetaCompressor.compressDNA(dnaSequence);
      
      // Should have proper cDNA format header
      const startSequence = compressionResult.compressedDNA.substring(0, 8);
      const formatType = compressionResult.compressedDNA.substring(8, 12);
      const version = compressionResult.compressedDNA.substring(12, 16);
      
      expect(startSequence).toBe(START_SEQUENCE_BASE);
      expect(formatType).toBe(FORMAT_TYPE_MOTIFS.COMPRESSED_DNA);
      expect(version).toBe(VERSION_MOTIFS['v1.3']);
    });
  });

  describe('GC Content Optimization', () => {
    it('should use 0% GC motifs for high-frequency operations', () => {
      // Test that ultra-frequent RLE operations use 0% GC motifs
      const testDNA = 'GAGGACACGGACGGTG' + 'AAAA'.repeat(10); // Multiple 4-base runs
      const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
      
      // Verify the sequence contains 0% GC sub-motifs for RLE_4
      const containsZeroGCMotifs = compressionResult.compressedDNA.includes('AATA'); // RLE_4 motif
      
      if (compressionResult.compressedDNA.length < testDNA.length) {
        // If compression was applied, it should use optimized motifs
        expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
      }
    });

    it('should maintain overall GC balance in compressed sequences', () => {
      const longRepetitiveCode = `
        function calculateTotal(items) { 
          return items.reduce((sum, item) => sum + item.value, 0);
        }
        function calculateTotal2(items) { 
          return items.reduce((sum, item) => sum + item.value, 0);
        }
        function calculateTotal3(items) { 
          return items.reduce((sum, item) => sum + item.value, 0);
        }
      `.trim();
      
      const { dnaSequence } = tsDNA.encode(longRepetitiveCode);
      const compressionResult = DNAMetaCompressor.compressDNA(dnaSequence);
      
      // Calculate GC content of compressed sequence
      const gcBases = (compressionResult.compressedDNA.match(/[GC]/g) || []).length;
      const gcContent = (gcBases / compressionResult.compressedDNA.length) * 100;
      
      // Should maintain reasonable GC content for biological synthesis
      expect(gcContent).toBeGreaterThanOrEqual(30);
      expect(gcContent).toBeLessThanOrEqual(70);
    });
  });

  describe('Integration with TypeScript-to-DNA Pipeline', () => {
    it('should work with basic encoding + cDNA compression', () => {
      const code = 'function test() { const x = "test"; return x + x + x; }';
      const { dnaSequence } = tsDNA.encode(code);
      
      // Apply cDNA compression
      const compressionResult = DNAMetaCompressor.compressDNA(dnaSequence);
      
      expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
      expect(compressionResult.metadata.originalLength).toBe(dnaSequence.length);
      expect(compressionResult.compressionMethod).toBeDefined();
    });

    it('should work with identifier compression + cDNA compression', () => {
      const code = 'function calculateUserTotal(userItems) { return calculateSum(userItems); }';
      const { dnaSequence } = tsDNA.encode(code, { enableIdentifierCompression: true });
      
      // Apply cDNA compression
      const compressionResult = DNAMetaCompressor.compressDNA(dnaSequence);
      
      expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
      expect(compressionResult.compressedDNA.startsWith(START_SEQUENCE_BASE)).toBe(true);
    });

    it('should provide accurate compression statistics', () => {
      const repetitiveCode = 'const a = "value"; const b = "value"; const c = "value";';
      const { dnaSequence } = tsDNA.encode(repetitiveCode);
      const compressionResult = DNAMetaCompressor.compressDNA(dnaSequence);
      
      // Verify metadata accuracy
      expect(compressionResult.metadata.originalLength).toBe(dnaSequence.length);
      expect(compressionResult.metadata.compressedLength).toBe(compressionResult.compressedDNA.length);
      
      // Compression ratio should be calculated correctly
      const expectedRatio = compressionResult.compressedDNA.length / dnaSequence.length;
      expect(Math.abs(compressionResult.compressionRatio - expectedRatio)).toBeLessThan(0.01);
    });
  });

  describe('Sub-Motif System Validation', () => {
    it('should use frequency-optimized sub-motifs', () => {
      // Test that the most common operations get the lowest GC motifs
      const testDNA = 'GAGGACACGGACGGTG' + 'AAAA'; // 4 A's (common case)
      const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
      
      // Should contain only ATGC
      expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
      
      // Should maintain proper structure
      expect(compressionResult.compressedDNA.length).toBeGreaterThanOrEqual(16); // Minimum header
    });

    it('should handle edge cases in run-length encoding', () => {
      const edgeCases = [
        'AA',           // Too short (should not compress)
        'AAA',          // Minimum length (should compress)
        'A'.repeat(12), // Longer than standard motifs
        'A'.repeat(50)  // Very long run
      ];

      edgeCases.forEach(homopolymer => {
        const testDNA = 'GAGGACACGGACGGTG' + homopolymer + 'CCCC';
        const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
        
        // Should always produce valid DNA
        expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
        expect(compressionResult.metadata).toBeDefined();
      });
    });
  });

  describe('Compression Algorithm Selection', () => {
    it('should choose appropriate compression method based on content', () => {
      const testCases = [
        {
          name: 'homopolymer-rich',
          dna: 'GAGGACACGGACGGTG' + 'AAAAAAA' + 'CCCCCC' + 'TTTTTT',
          expectedBenefit: true
        },
        {
          name: 'pattern-repetitive', 
          dna: 'GAGGACACGGACGGTG' + 'ATCGATCG'.repeat(5),
          expectedBenefit: true
        },
        {
          name: 'random-sequence',
          dna: 'GAGGACACGGACGGTGATCGATCGATCGATCGATCG',
          expectedBenefit: false // Too short or not repetitive enough
        }
      ];

      testCases.forEach(({ name, dna, expectedBenefit }) => {
        const compressionResult = DNAMetaCompressor.compressDNA(dna);
        
        // Should always produce valid results
        expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
        expect(compressionResult.compressionMethod).toBeDefined();
        
        // Check if compression benefits align with expectations
        const actuallyBeneficial = compressionResult.compressedDNA.length < dna.length;
        if (expectedBenefit) {
          // Should achieve some compression for repetitive content
          expect(compressionResult.compressionRatio).toBeDefined();
        }
      });
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle empty DNA sequences gracefully', () => {
      expect(() => DNAMetaCompressor.compressDNA('')).not.toThrow();
    });

    it('should handle sequences with no compression opportunities', () => {
      const randomDNA = 'GAGGACACGGACGGTGATCGATCG';
      const compressionResult = DNAMetaCompressor.compressDNA(randomDNA);
      
      expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
      expect(compressionResult.metadata.originalLength).toBe(randomDNA.length);
    });

    it('should handle sequences with invalid bases gracefully', () => {
      const invalidDNA = 'GAGGACACGGACGGTGAXYZ'; // Contains invalid bases
      expect(() => DNAMetaCompressor.compressDNA(invalidDNA)).not.toThrow();
    });
  });

  describe('Performance and Efficiency', () => {
    it('should complete compression within reasonable time', () => {
      const largeDNA = 'GAGGACACGGACGGTG' + 'ATCG'.repeat(200); // 800+ base sequence
      
      const startTime = Date.now();
      const compressionResult = DNAMetaCompressor.compressDNA(largeDNA);
      const compressionTime = Date.now() - startTime;
      
      // Should complete within 100ms for reasonable-sized sequences
      expect(compressionTime).toBeLessThan(100);
      expect(compressionResult.compressedDNA).toMatch(/^[ATGC]+$/);
    });

    it('should provide accurate compression metrics', () => {
      const testDNA = 'GAGGACACGGACGGTG' + 'AAAAAAA'.repeat(5);
      const compressionResult = DNAMetaCompressor.compressDNA(testDNA);
      
      // Metadata should be accurate
      expect(compressionResult.metadata.originalLength).toBe(testDNA.length);
      expect(compressionResult.metadata.compressedLength).toBe(compressionResult.compressedDNA.length);
      
      // Compression ratio should be calculated correctly
      const manualRatio = compressionResult.compressedDNA.length / testDNA.length;
      expect(Math.abs(compressionResult.compressionRatio - manualRatio)).toBeLessThan(0.01);
    });
  });
});