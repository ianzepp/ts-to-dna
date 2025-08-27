import { 
  TYPE_MOTIFS, 
  STRING_LENGTH_MOTIFS, 
  COMPRESSED_STRING_MOTIFS,
  REVERSE_STRING_LENGTH_MOTIFS,
  REVERSE_COMPRESSED_STRING_MOTIFS 
} from '../core/motifs.js';
import { bytesToDNA, dnaToBytes, calculateCRC32, stringToPayload, payloadToString } from '../core/utils.js';

import { StringEncodingResult, StringDecodingResult } from '../types/index.js';

/**
 * Unified string encoder supporting short strings, long strings, and compression
 */
export class UnifiedStringEncoder {
  private static readonly SHORT_STRING_LIMIT = 16;    // Use simple encoding
  private static readonly COMPRESSION_THRESHOLD = 256; // Start compression
  private static readonly MAX_CHUNK_SIZE = 255;       // Bytes per chunk
  private static readonly MAX_TOTAL_SIZE = 4080;      // 16 chunks max

  /**
   * Encode a string using the optimal strategy based on length
   */
  static encodeString(str: string): StringEncodingResult {
    const originalLength = str.length;
    
    if (originalLength <= this.SHORT_STRING_LIMIT) {
      return this.encodeShortString(str);
    } else if (originalLength < this.COMPRESSION_THRESHOLD) {
      return this.encodeUncompressedLongString(str);
    } else {
      return this.encodeCompressedString(str);
    }
  }

  /**
   * Decode a string from DNA sequence (public interface for decoder)
   */
  static decodeString(dnaSequence: string, position: number, typeMotif: string): StringDecodingResult {
    if (typeMotif === TYPE_MOTIFS.STRING) {
      return this.decodeShortString(dnaSequence, position);
    } else if (typeMotif === TYPE_MOTIFS.STRING_COMPRESSED) {
      return this.decodeCompressedString(dnaSequence, position);
    } else {
      throw new Error(`Unknown string type motif: ${typeMotif}`);
    }
  }

  /**
   * Decode compressed string (public interface for testing)
   */
  static decodeCompressedString(dnaSequence: string, position: number): StringDecodingResult {
    return this.decodeCompressedStringInternal(dnaSequence, position);
  }

  /**
   * Encode short strings (1-16 characters) using original format
   */
  private static encodeShortString(str: string): StringEncodingResult {
    // Handle empty strings with special encoding
    const actualLength = str.length === 0 ? 1 : str.length;
    const lengthMotif = STRING_LENGTH_MOTIFS[actualLength as keyof typeof STRING_LENGTH_MOTIFS];
    
    if (!lengthMotif) {
      throw new Error(`Invalid short string length: ${actualLength}`);
    }
    
    // For empty strings, use null byte payload; otherwise encode normally
    const payload = str.length === 0 ? 'AAAA' : stringToPayload(str);
    const dnaSequence = TYPE_MOTIFS.STRING + lengthMotif + payload;
    
    return {
      dnaSequence,
      encoding: 'short',
      originalLength: str.length
    };
  }

  /**
   * Encode medium strings (17-255 characters) without compression but with checksum
   */
  private static encodeUncompressedLongString(str: string): StringEncodingResult {
    if (str.length > 255) {
      throw new Error(`String too long for uncompressed encoding: ${str.length} (max 255)`);
    }

    const checksum = calculateCRC32(str);
    
    // Header: [STRING_COMPRESSED][1_CHUNK][LENGTH_2BYTES][CHECKSUM_4BYTES]
    let result = TYPE_MOTIFS.STRING_COMPRESSED;
    result += COMPRESSED_STRING_MOTIFS[1]; // Single chunk
    
    // Total length (2 bytes = 8 bases)
    const lengthBytes = new Uint8Array(2);
    new DataView(lengthBytes.buffer).setUint16(0, str.length, false);
    result += bytesToDNA(lengthBytes);
    
    // CRC32 checksum (4 bytes = 16 bases)
    const checksumBytes = new Uint8Array(4);
    new DataView(checksumBytes.buffer).setUint32(0, checksum, false);
    result += bytesToDNA(checksumBytes);
    
    // Single chunk: [CHUNK_LENGTH_1BYTE][CHUNK_DATA]
    result += bytesToDNA(new Uint8Array([str.length]));
    result += stringToPayload(str);
    
    return {
      dnaSequence: result,
      encoding: 'uncompressed',
      originalLength: str.length,
      checksum,
      chunks: 1
    };
  }

  /**
   * Encode large strings (256+ characters) with compression and chunking
   */
  private static encodeCompressedString(str: string): StringEncodingResult {
    if (str.length > this.MAX_TOTAL_SIZE) {
      throw new Error(`String too long: ${str.length} bytes (max ${this.MAX_TOTAL_SIZE})`);
    }

    // Apply TypeScript-aware compression
    const { compressed, ratio } = this.compressString(str);
    const chunks = this.chunkString(compressed, this.MAX_CHUNK_SIZE);
    const chunkCount = chunks.length;
    
    if (chunkCount > 16) {
      throw new Error(`Too many chunks: ${chunkCount} (max 16)`);
    }

    const checksum = calculateCRC32(str); // Checksum of original string
    
    // Header: [STRING_COMPRESSED][CHUNK_COUNT][ORIGINAL_LENGTH_2BYTES][CHECKSUM_4BYTES]
    let result = TYPE_MOTIFS.STRING_COMPRESSED;
    result += COMPRESSED_STRING_MOTIFS[chunkCount as keyof typeof COMPRESSED_STRING_MOTIFS];
    
    // Original length (2 bytes = 8 bases)
    const lengthBytes = new Uint8Array(2);
    new DataView(lengthBytes.buffer).setUint16(0, str.length, false);
    result += bytesToDNA(lengthBytes);
    
    // CRC32 checksum (4 bytes = 16 bases)
    const checksumBytes = new Uint8Array(4);
    new DataView(checksumBytes.buffer).setUint32(0, checksum, false);
    result += bytesToDNA(checksumBytes);
    
    // Encode chunks: [CHUNK_LENGTH_1BYTE][CHUNK_DATA]...
    for (const chunk of chunks) {
      const chunkBytes = new TextEncoder().encode(chunk);
      result += bytesToDNA(new Uint8Array([chunkBytes.length]));
      result += bytesToDNA(chunkBytes);
    }
    
    return {
      dnaSequence: result,
      encoding: 'compressed',
      originalLength: str.length,
      encodedLength: compressed.length,
      checksum,
      chunks: chunkCount,
      compressionRatio: ratio
    };
  }

  /**
   * Decode short string (original format)
   */
  private static decodeShortString(sequence: string, position: number): StringDecodingResult {
    const dataMotif = sequence.substring(position + 4, position + 8);
    const lengthKey = REVERSE_STRING_LENGTH_MOTIFS[dataMotif];
    const length = lengthKey ? parseInt(lengthKey.toString()) : 0;
    
    if (!length) {
      throw new Error(`Unknown string length motif: ${dataMotif}`);
    }
    
    const payloadStart = position + 8;
    const payloadBases = length * 4;
    const payload = sequence.substring(payloadStart, payloadStart + payloadBases);
    
    // Handle empty strings (encoded with length 1 and null byte payload)
    let value: string;
    if (length === 1 && payload === 'AAAA') {
      value = '';
    } else {
      value = payloadToString(payload, length);
    }
    
    return {
      value,
      consumedBases: 8 + payloadBases,
      encoding: 'short',
      isValid: true
    };
  }

  /**
   * Decode compressed string with checksum validation (internal implementation)
   */
  private static decodeCompressedStringInternal(sequence: string, position: number): StringDecodingResult {
    let pos = position + 4; // Skip type motif
    
    // Get chunk count
    const chunkCountMotif = sequence.substring(pos, pos + 4);
    const chunkCountKey = REVERSE_COMPRESSED_STRING_MOTIFS[chunkCountMotif];
    const chunkCount = chunkCountKey ? parseInt(chunkCountKey.toString()) : 0;
    
    if (!chunkCount) {
      throw new Error(`Unknown compressed string chunk count motif: ${chunkCountMotif}`);
    }
    pos += 4;
    
    // Decode original length (2 bytes = 8 bases)
    const lengthDNA = sequence.substring(pos, pos + 8);
    const lengthBytes = dnaToBytes(lengthDNA);
    const originalLength = new DataView(lengthBytes.buffer).getUint16(0, false);
    pos += 8;
    
    // Decode checksum (4 bytes = 16 bases)
    const checksumDNA = sequence.substring(pos, pos + 16);
    const checksumBytes = dnaToBytes(checksumDNA);
    const expectedChecksum = new DataView(checksumBytes.buffer).getUint32(0, false);
    pos += 16;
    
    // Decode chunks
    const chunks: string[] = [];
    
    for (let i = 0; i < chunkCount; i++) {
      // Chunk length (1 byte = 4 bases)
      const chunkLengthDNA = sequence.substring(pos, pos + 4);
      const chunkLengthBytes = dnaToBytes(chunkLengthDNA);
      const chunkLength = chunkLengthBytes[0];
      pos += 4;
      
      // Chunk data
      const chunkDataDNA = sequence.substring(pos, pos + chunkLength * 4);
      const chunkDataBytes = dnaToBytes(chunkDataDNA);
      const chunkString = new TextDecoder().decode(chunkDataBytes);
      chunks.push(chunkString);
      
      pos += chunkLength * 4;
    }
    
    // Reconstruct and decompress
    const compressedString = chunks.join('');
    const decompressedString = this.decompressString(compressedString);
    
    // Verify checksum and length
    const calculatedChecksum = calculateCRC32(decompressedString);
    const isValid = calculatedChecksum === expectedChecksum && 
                   decompressedString.length === originalLength;
    
    return {
      value: decompressedString,
      consumedBases: pos - position,
      encoding: 'compressed',
      checksum: expectedChecksum,
      isValid,
      originalLength
    };
  }

  /**
   * Compress string using TypeScript-aware dictionary
   */
  private static compressString(str: string): { compressed: string; ratio: number } {
    // TypeScript-specific compression patterns (homopolymer-safe)
    const patterns = [
      ['function ', '\x01'], ['return ', '\x02'], ['console.log', '\x03'],
      ['const ', '\x04'], ['let ', '\x05'], [': string', '\x06'],
      [': number', '\x07'], [': boolean', '\x08'], [' = ', '\x09'],
      [' => ', '\x0A'], ['if (', '\x0B'], ['} else {', '\x0C'],
      ['true', '\x0D'], ['false', '\x0E'], ['null', '\x0F'], ['undefined', '\x10']
    ];
    
    let compressed = str;
    for (const [pattern, replacement] of patterns) {
      compressed = compressed.split(pattern).join(replacement);
    }
    
    // Prevent homopolymers in compressed output
    compressed = this.preventHomopolymers(compressed);
    
    const ratio = compressed.length / str.length;
    return { compressed, ratio };
  }

  /**
   * Decompress string using TypeScript dictionary
   */
  private static decompressString(compressed: string): string {
    let decompressed = compressed;
    
    // First, remove homopolymer prevention separators
    decompressed = decompressed.replace(/\x1F/g, '');
    
    // Then, decompress dictionary patterns
    const patterns = [
      ['\x01', 'function '], ['\x02', 'return '], ['\x03', 'console.log'],
      ['\x04', 'const '], ['\x05', 'let '], ['\x06', ': string'],
      ['\x07', ': number'], ['\x08', ': boolean'], ['\x09', ' = '],
      ['\x0A', ' => '], ['\x0B', 'if ('], ['\x0C', '} else {'],
      ['\x0D', 'true'], ['\x0E', 'false'], ['\x0F', 'null'], ['\x10', 'undefined']
    ];
    
    for (const [replacement, pattern] of patterns) {
      decompressed = decompressed.split(replacement).join(pattern);
    }
    
    return decompressed;
  }

  /**
   * Split string into chunks of specified size
   */
  private static chunkString(str: string, maxChunkSize: number): string[] {
    const chunks: string[] = [];
    const bytes = new TextEncoder().encode(str);
    
    for (let i = 0; i < bytes.length; i += maxChunkSize) {
      const chunkBytes = bytes.slice(i, i + maxChunkSize);
      const chunkStr = new TextDecoder().decode(chunkBytes);
      chunks.push(chunkStr);
    }
    
    return chunks;
  }

  /**
   * Prevent homopolymers in compressed strings
   */
  private static preventHomopolymers(str: string): string {
    // Check if string would create homopolymers when encoded to DNA
    const dna = stringToPayload(str);
    const homopolymerPattern = /([ACGT])\1{3,}/g;
    
    if (homopolymerPattern.test(dna)) {
      // Insert safe separator every 64 chars to break patterns
      let result = '';
      for (let i = 0; i < str.length; i += 64) {
        if (i > 0) result += '\x1F'; // Safe separator (encodes to ATTT)
        result += str.substring(i, i + 64);
      }
      return result;
    }
    
    return str;
  }
}