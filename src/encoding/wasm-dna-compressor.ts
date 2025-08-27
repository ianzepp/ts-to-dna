import { 
  START_SEQUENCE_BASE, 
  START_SEQUENCES,
  FORMAT_TYPE_MOTIFS,
  VERSION_MOTIFS,
  CURRENT_VERSION 
} from '../core/motifs.js';
import { 
  calculateCRC32, 
  ensureU32Alignment,
  bytesToDNA,
  dnaToBytes 
} from '../core/utils.js';
import {
  SEQUENCE_HEADER_LENGTH,
  CRC32_DNA_LENGTH,
  DNA_BASES_PER_U32,
  DICTIONARY_MAX_ENTRIES,
  DICTIONARY_SIZE_DNA_LENGTH,
  DICTIONARY_ENTRY_MOTIF_LENGTH,
  DICTIONARY_ENTRY_REF_LENGTH,
  DICTIONARY_ENTRY_TOTAL_LENGTH,
  MOTIF_MIN_FREQUENCY_FOR_COMPRESSION
} from '../core/constants.js';

/**
 * WASM-Aware DNA Compression
 * 
 * Compresses WASM DNA sequences while preserving structural integrity:
 * - Keeps 16-base header intact (start + format + version)
 * - Compresses only the internal WASM bytecode data
 * - Maintains U32 alignment
 * - Adds checksum for integrity verification
 * - Uses new WEBASSEMBLY_COMPRESSED format identifier
 */

export interface WASMDNACompressionResult {
  originalWASMDNA: string;
  compressedWASMDNA: string;
  compressionMethod: string;
  compressionRatio: number;
  metadata: {
    originalDataLength: number;
    compressedDataLength: number;
    headerLength: number;
    checksumLength: number;
    dictionarySize: number;
    spaceSaved: number;
    alignmentPadding: number;
  };
  dictionary: Record<string, string>;
  checksum: number;
}

export class WASMDNACompressor {
  
  /**
   * Compress WASM DNA sequence with structure preservation
   */
  static compressWASMDNA(wasmDnaSequence: string): WASMDNACompressionResult {
    // Validate input is WASM format
    if (!wasmDnaSequence.startsWith(START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.WEBASSEMBLY_BYTECODE)) {
      throw new Error('Input must be WEBASSEMBLY_BYTECODE format');
    }
    
    // Extract header and data (remainder)
    const header = wasmDnaSequence.substring(0, SEQUENCE_HEADER_LENGTH);
    const originalData = wasmDnaSequence.substring(SEQUENCE_HEADER_LENGTH);
    
    console.log(`🧬 Compressing WASM DNA: ${wasmDnaSequence.length} bases`);
    console.log(`   Header: ${header} (preserved)`);
    console.log(`   Data: ${originalData.length} bases (to compress)`);
    
    // Calculate checksum of original data
    const dataBytes = dnaToBytes(originalData);
    const checksum = calculateCRC32(dataBytes);
    const checksumDNA = this.encodeChecksum(checksum);
    
    // Compress the data portion using dictionary compression
    const compressionResult = this.compressWASMData(originalData);
    
    // Ensure compressed data is U32 aligned
    const alignedData = ensureU32Alignment(compressionResult.compressedData);
    const alignmentPadding = alignedData.length - compressionResult.compressedData.length;
    
    // Build new compressed format:
    // [16-base new header] + [8-base checksum] + [variable dictionary] + [aligned compressed data]
    const newHeader = START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.WEBASSEMBLY_COMPRESSED + VERSION_MOTIFS[CURRENT_VERSION];
    const compressedWASMDNA = newHeader + checksumDNA + compressionResult.dictionaryDNA + alignedData;
    
    console.log(`   Compressed: ${compressionResult.compressedData.length} bases`);
    console.log(`   Dictionary: ${compressionResult.dictionaryDNA.length} bases`);
    console.log(`   Checksum: ${checksumDNA.length} bases`);
    console.log(`   Alignment padding: ${alignmentPadding} bases`);
    console.log(`   Final: ${compressedWASMDNA.length} bases`);
    
    const totalReduction = wasmDnaSequence.length - compressedWASMDNA.length;
    console.log(`   Space saved: ${totalReduction} bases (${(totalReduction / wasmDnaSequence.length * 100).toFixed(1)}%)`);
    
    return {
      originalWASMDNA: wasmDnaSequence,
      compressedWASMDNA,
      compressionMethod: 'WASM-Aware Dictionary Compression',
      compressionRatio: compressedWASMDNA.length / wasmDnaSequence.length,
      metadata: {
        originalDataLength: originalData.length,
        compressedDataLength: compressionResult.compressedData.length,
        headerLength: SEQUENCE_HEADER_LENGTH,
        checksumLength: CRC32_DNA_LENGTH,
        dictionarySize: compressionResult.dictionaryDNA.length,
        spaceSaved: totalReduction,
        alignmentPadding
      },
      dictionary: compressionResult.dictionary,
      checksum
    };
  }
  
  /**
   * Decompress WASM DNA sequence back to original WASM format
   */
  static decompressWASMDNA(compressedWASMDNA: string): {
    originalWASMDNA: string;
    checksumValid: boolean;
    metadata: any;
  } {
    // Validate input is compressed WASM format
    const expectedHeader = START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.WEBASSEMBLY_COMPRESSED;
    if (!compressedWASMDNA.startsWith(expectedHeader)) {
      throw new Error('Input must be WEBASSEMBLY_COMPRESSED format');
    }
    
    // Extract components
    const newHeader = compressedWASMDNA.substring(0, 16);
    const checksumDNA = compressedWASMDNA.substring(SEQUENCE_HEADER_LENGTH, SEQUENCE_HEADER_LENGTH + CRC32_DNA_LENGTH);
    const payload = compressedWASMDNA.substring(SEQUENCE_HEADER_LENGTH + CRC32_DNA_LENGTH);
    
    // Decode checksum
    const expectedChecksum = this.decodeChecksum(checksumDNA);
    
    // Decompress the payload (dictionary + compressed data)
    const decompressed = this.decompressWASMData(payload);
    
    // Reconstruct original WASM DNA with original header
    const originalHeader = START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.WEBASSEMBLY_BYTECODE + VERSION_MOTIFS[CURRENT_VERSION];
    const originalWASMDNA = originalHeader + decompressed.originalData;
    
    // Verify checksum
    const dataBytes = dnaToBytes(decompressed.originalData);
    const calculatedChecksum = calculateCRC32(dataBytes);
    const checksumValid = calculatedChecksum === expectedChecksum;
    
    console.log(`🧬 Decompressing WASM DNA: ${compressedWASMDNA.length} → ${originalWASMDNA.length} bases`);
    console.log(`   Checksum verification: ${checksumValid ? '✅ Valid' : '❌ Invalid'}`);
    console.log(`   Dictionary entries: ${Object.keys(decompressed.dictionary).length}`);
    
    return {
      originalWASMDNA,
      checksumValid,
      metadata: {
        compressionRatio: compressedWASMDNA.length / originalWASMDNA.length,
        dictionarySize: Object.keys(decompressed.dictionary).length,
        spaceSaved: originalWASMDNA.length - compressedWASMDNA.length
      }
    };
  }
  
  /**
   * Compress WASM data portion using dictionary compression
   */
  private static compressWASMData(wasmData: string): {
    compressedData: string;
    dictionary: Record<string, string>;
    dictionaryDNA: string;
  } {
    // Analyze motif frequency in WASM data
    const motifCounts: Record<string, number> = {};
    
    // Analyze 4-base motifs
    for (let i = 0; i < wasmData.length - 3; i += 4) {
      const motif = wasmData.substring(i, i + 4);
      motifCounts[motif] = (motifCounts[motif] || 0) + 1;
    }
    
    // Find frequent motifs (appears 2+ times) - more aggressive than 5+ for small sequences
    const frequentMotifs = Object.entries(motifCounts)
      .map(([motif, count]) => ({ motif, count }))
      .filter(item => item.count >= MOTIF_MIN_FREQUENCY_FOR_COMPRESSION)
      .sort((a, b) => b.count - a.count)
      .slice(0, DICTIONARY_MAX_ENTRIES);
    
    // Build dictionary with safe reference codes (avoid homopolymers)
    const safeReferences = ['AC', 'AG', 'AT', 'CA', 'CG', 'CT', 'GA', 'GC', 'GT', 'TA', 'TC', 'TG'];
    const dictionary: Record<string, string> = {};
    let compressedData = wasmData;
    
    frequentMotifs.forEach((item, index) => {
      if (index < safeReferences.length) {
        const reference = safeReferences[index];
        dictionary[item.motif] = reference;
        
        // Replace all occurrences with reference
        const regex = new RegExp(item.motif, 'g');
        compressedData = compressedData.replace(regex, reference);
      }
    });
    
    // Encode dictionary as DNA: [motif_count][motif1][ref1][motif2][ref2]...
    let dictionaryDNA = this.encodeDictionarySize(Object.keys(dictionary).length);
    for (const [motif, ref] of Object.entries(dictionary)) {
      dictionaryDNA += motif + ref;
    }
    
    return {
      compressedData,
      dictionary,
      dictionaryDNA
    };
  }
  
  /**
   * Decompress WASM data using dictionary
   */
  private static decompressWASMData(payload: string): {
    originalData: string;
    dictionary: Record<string, string>;
  } {
    console.log(`   📤 Decompressing payload: ${payload.length} bases`);
    
    // Extract dictionary size
    const dictionarySizeDNA = payload.substring(0, DICTIONARY_SIZE_DNA_LENGTH);
    const dictionarySize = this.decodeDictionarySize(dictionarySizeDNA);
    let position = DICTIONARY_SIZE_DNA_LENGTH;
    
    console.log(`   📚 Dictionary size: ${dictionarySize} (from ${dictionarySizeDNA})`);
    
    // Extract dictionary entries (all are 4-base motif + 2-base reference = 6 bases each)
    const dictionary: Record<string, string> = {};
    for (let i = 0; i < dictionarySize; i++) {
      if (position + DICTIONARY_ENTRY_TOTAL_LENGTH > payload.length) {
        console.log(`   ⚠️  Dictionary entry ${i} would exceed payload length`);
        break;
      }
      
      const motif = payload.substring(position, position + DICTIONARY_ENTRY_MOTIF_LENGTH);
      const reference = payload.substring(position + DICTIONARY_ENTRY_MOTIF_LENGTH, position + DICTIONARY_ENTRY_MOTIF_LENGTH + DICTIONARY_ENTRY_REF_LENGTH);
      dictionary[reference] = motif; // Reverse mapping for decompression
      console.log(`   📖 Dictionary[${i}]: ${reference} → ${motif}`);
      position += DICTIONARY_ENTRY_TOTAL_LENGTH;
    }
    
    // Extract and decompress data
    const compressedData = payload.substring(position);
    console.log(`   🗜️  Compressed data: ${compressedData.length} bases (starting at position ${position})`);
    console.log(`   📄 Compressed data: ${compressedData.substring(0, 40)}...`);
    
    let originalData = compressedData;
    
    // Apply reverse dictionary mappings
    for (const [reference, motif] of Object.entries(dictionary)) {
      const beforeLength = originalData.length;
      const regex = new RegExp(reference, 'g');
      originalData = originalData.replace(regex, motif);
      const afterLength = originalData.length;
      const replacements = (afterLength - beforeLength) / (motif.length - reference.length);
      console.log(`   🔄 Replaced ${reference} → ${motif}: ${replacements} occurrences`);
    }
    
    console.log(`   📤 Decompressed data: ${originalData.length} bases`);
    
    // Remove any padding that was added during compression
    // The original WASM data should be exactly what we started with
    if (originalData.length % DNA_BASES_PER_U32 !== 0) {
      console.log(`   ⚠️  Removing alignment padding: ${originalData.length % DNA_BASES_PER_U32} bases`);
      originalData = originalData.substring(0, originalData.length - (originalData.length % DNA_BASES_PER_U32));
      console.log(`   ✅ Aligned data: ${originalData.length} bases`);
    }
    
    return { originalData, dictionary };
  }
  
  /**
   * Encode CRC32 checksum as 8-base DNA sequence
   */
  private static encodeChecksum(checksum: number): string {
    const buffer = new ArrayBuffer(4);
    const view = new DataView(buffer);
    view.setUint32(0, checksum, false); // big-endian
    const bytes = new Uint8Array(buffer);
    return bytesToDNA(bytes);
  }
  
  /**
   * Decode CRC32 checksum from 8-base DNA sequence
   */
  private static decodeChecksum(checksumDNA: string): number {
    const bytes = dnaToBytes(checksumDNA);
    const buffer = new ArrayBuffer(4);
    const view = new DataView(buffer);
    bytes.forEach((byte, index) => view.setUint8(index, byte));
    return view.getUint32(0, false); // big-endian
  }
  
  /**
   * Encode dictionary size as 4-base DNA (simple approach)
   */
  private static encodeDictionarySize(size: number): string {
    if (size > DICTIONARY_MAX_ENTRIES) throw new Error(`Dictionary too large (max ${DICTIONARY_MAX_ENTRIES} entries)`);
    
    // Simple encoding: use repeated bases to represent count
    // 0 = AAAA, 1 = AAAC, 2 = AAAG, 3 = AAAT, 4 = AACA, etc.
    const bases = ['A', 'C', 'G', 'T'];
    let result = 'AAA'; // First 3 bases always AAA
    result += bases[size % 4]; // Last base encodes the count (0-15)
    
    return result;
  }
  
  /**
   * Decode dictionary size from 4-base DNA
   */
  private static decodeDictionarySize(sizeDNA: string): number {
    console.log(`   🔍 Decoding size from: "${sizeDNA}" (length: ${sizeDNA.length})`);
    
    if (sizeDNA.length !== DICTIONARY_SIZE_DNA_LENGTH) {
      throw new Error(`Dictionary size DNA must be ${DICTIONARY_SIZE_DNA_LENGTH} bases, got ${sizeDNA.length}`);
    }
    
    if (!sizeDNA.startsWith('AAA')) {
      throw new Error(`Invalid dictionary size encoding: expected AAA*, got ${sizeDNA}`);
    }
    
    const bases = ['A', 'C', 'G', 'T'];
    const lastBase = sizeDNA[3];
    const size = bases.indexOf(lastBase);
    console.log(`   📊 Decoded size: ${size} (from last base: ${lastBase})`);
    return size;
  }
}