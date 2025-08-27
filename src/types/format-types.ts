/**
 * DNA sequence format types for different compression levels
 */
export enum DNASequenceFormat {
  // Lossless formats (round-trip capable)
  TYPESCRIPT_ORIGINAL = 'typescript_original',           // Original TS with readable names
  TYPESCRIPT_COMPRESSED = 'typescript_compressed',       // TS with compressed identifiers
  
  // Lossy formats (one-way, behavior preserved)
  JAVASCRIPT_MINIFIED = 'javascript_minified',           // Minified JS from TS
  WEBASSEMBLY_BYTECODE = 'webassembly_bytecode',         // WASM binary format
  WEBASSEMBLY_COMPRESSED = 'webassembly_compressed',     // WASM with DNA-level compression
  
  // Future formats
  CUSTOM_BYTECODE = 'custom_bytecode',                   // DNA-optimized VM bytecode
  COMPRESSED_BINARY = 'compressed_binary'                // Additional compression on bytecode
}

/**
 * Format metadata included in DNA sequences
 */
export interface FormatMetadata {
  format: DNASequenceFormat;
  version: string;
  compressionOptions: {
    identifiersCompressed: boolean;
    stringsCompressed: boolean;
    bytecodeLevel: 'none' | 'wasm' | 'custom';
  };
  originalInfo?: {
    language: 'typescript' | 'javascript';
    originalLength: number;
    compressionRatio: number;
  };
}

/**
 * Enhanced start sequence with format identification
 */
export interface DNAHeader {
  startSequence: string;        // Always GAGGACAC (8 bases)
  formatType: string;           // Format identifier (4 bases) 
  version: string;              // Version info (4 bases)
  metadata?: string;            // Optional metadata (variable length)
  dataStart: number;            // Position where actual data begins
}

/**
 * Format type motifs for sequence identification
 */
export const FORMAT_TYPE_MOTIFS = {
  // Lossless TypeScript formats
  'typescript_original': 'GGAC',     // Original TS code
  'typescript_compressed': 'GGAG',   // TS with identifier compression
  
  // Lossy JavaScript formats  
  'javascript_minified': 'GGAT',     // Minified JS from TS
  'webassembly_bytecode': 'GGCA',    // WASM binary bytecode
  
  // Future/experimental formats
  'custom_bytecode': 'GGGC',         // DNA-optimized VM bytecode
  'compressed_binary': 'GGGG'        // Additional binary compression
} as const;

/**
 * Version motifs for format versioning
 */
export const VERSION_MOTIFS = {
  'v1.0': 'GGGT',   // Initial release
  'v1.1': 'GGTA',   // Extended strings added
  'v1.2': 'GGTC',   // Identifier compression added
  'v1.3': 'GGTG',   // Lossy compression added
  'v2.0': 'GGTT',   // WASM bytecode support
  'v2.1': 'GTAA'    // Future enhancements
} as const;

/**
 * Complete DNA sequence structure with format identification
 */
export interface IdentifiedDNASequence {
  // Header (16 bases total)
  startSequence: string;        // GAGGACAC (8 bases)
  formatType: string;           // Format ID (4 bases)  
  version: string;              // Version (4 bases)
  
  // Optional metadata section
  hasMetadata: boolean;
  metadataLength?: number;      // If has metadata
  metadata?: string;            // Serialized FormatMetadata
  
  // Data section
  dataSequence: string;         // Actual encoded content
  
  // Validation
  isValid: boolean;
  totalLength: number;
}

/**
 * Format detection result
 */
export interface FormatDetectionResult {
  format: DNASequenceFormat;
  version: string;
  confidence: number;           // 0.0-1.0
  supportedByDecoder: boolean;
  recommendedDecoder: string;
  metadata?: FormatMetadata;
}