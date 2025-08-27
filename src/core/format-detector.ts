import { 
  START_SEQUENCE_BASE, 
  FORMAT_TYPE_MOTIFS, 
  VERSION_MOTIFS, 
  START_SEQUENCES 
} from './motifs.js';
import { 
  DNASequenceFormat, 
  FormatDetectionResult, 
  FormatMetadata 
} from '../types/format-types.js';

/**
 * DNA sequence format detection and identification
 */
export class DNAFormatDetector {
  
  /**
   * Detect the format and version of a DNA sequence
   */
  static detectFormat(dnaSequence: string): FormatDetectionResult {
    // Check if sequence starts with our base sequence
    if (!dnaSequence.startsWith(START_SEQUENCE_BASE)) {
      return {
        format: DNASequenceFormat.TYPESCRIPT_ORIGINAL,
        version: 'unknown',
        confidence: 0.0,
        supportedByDecoder: false,
        recommendedDecoder: 'unknown'
      };
    }
    
    // Extract format and version from header (positions 8-15)
    if (dnaSequence.length < 16) {
      return {
        format: DNASequenceFormat.TYPESCRIPT_ORIGINAL,
        version: 'incomplete',
        confidence: 0.0,
        supportedByDecoder: false,
        recommendedDecoder: 'unknown'
      };
    }
    
    const formatMotif = dnaSequence.substring(8, 12);   // 4 bases
    const versionMotif = dnaSequence.substring(12, 16); // 4 bases
    
    // Detect format type
    const format = this.motifToFormat(formatMotif);
    const version = this.motifToVersion(versionMotif);
    
    const confidence = format !== 'unknown' && version !== 'unknown' ? 1.0 : 0.5;
    const supportedByDecoder = this.isFormatSupported(format);
    const recommendedDecoder = this.getRecommendedDecoder(format);
    
    return {
      format: format as DNASequenceFormat,
      version,
      confidence,
      supportedByDecoder,
      recommendedDecoder
    };
  }
  
  /**
   * Generate the appropriate start sequence for a given format
   */
  static generateStartSequence(
    format: DNASequenceFormat, 
    version: string = 'v1.3'
  ): string {
    const formatMotif = this.formatToMotif(format);
    const versionMotif = VERSION_MOTIFS[version as keyof typeof VERSION_MOTIFS] || VERSION_MOTIFS['v1.3'];
    
    return START_SEQUENCE_BASE + formatMotif + versionMotif;
  }
  
  /**
   * Extract format metadata from DNA sequence header
   */
  static extractMetadata(dnaSequence: string): FormatMetadata | null {
    const detection = this.detectFormat(dnaSequence);
    
    if (detection.confidence < 0.5) {
      return null;
    }
    
    // For now, derive metadata from format type
    // In future versions, could encode additional metadata in sequence
    return {
      format: detection.format,
      version: detection.version,
      compressionOptions: {
        identifiersCompressed: detection.format.includes('COMPRESSED') || detection.format.includes('MINIFIED'),
        stringsCompressed: true, // Always enabled in current version
        bytecodeLevel: detection.format === DNASequenceFormat.WEBASSEMBLY_BYTECODE ? 'wasm' : 'none'
      }
    };
  }
  
  /**
   * Validate that decoder can handle this format
   */
  static validateDecoderCompatibility(dnaSequence: string): {
    canDecode: boolean;
    requiredFeatures: string[];
    warnings: string[];
  } {
    const detection = this.detectFormat(dnaSequence);
    const requiredFeatures: string[] = [];
    const warnings: string[] = [];
    
    switch (detection.format) {
      case DNASequenceFormat.TYPESCRIPT_ORIGINAL:
        requiredFeatures.push('TypeScript tokenizer');
        break;
        
      case DNASequenceFormat.TYPESCRIPT_COMPRESSED:
        requiredFeatures.push('TypeScript tokenizer', 'Identifier decompression');
        warnings.push('Decoded code will have compressed variable names');
        break;
        
      case DNASequenceFormat.JAVASCRIPT_MINIFIED:
        requiredFeatures.push('JavaScript tokenizer', 'Minified code handling');
        warnings.push('Original TypeScript types lost - JavaScript only');
        break;
        
      case DNASequenceFormat.WEBASSEMBLY_BYTECODE:
        requiredFeatures.push('WASM bytecode decoder', 'WASM runtime');
        warnings.push('Binary format - requires WASM execution environment');
        break;
        
      default:
        requiredFeatures.push('Unknown decoder');
        warnings.push('Unsupported format - may not be decodable');
    }
    
    const canDecode = detection.supportedByDecoder && detection.confidence >= 0.5;
    
    return {
      canDecode,
      requiredFeatures,
      warnings
    };
  }
  
  // Helper methods
  private static motifToFormat(motif: string): string {
    const reverseMap = Object.fromEntries(
      Object.entries(FORMAT_TYPE_MOTIFS).map(([k, v]) => [v, k])
    );
    return reverseMap[motif] || 'unknown';
  }
  
  private static formatToMotif(format: DNASequenceFormat): string {
    const formatKey = format.toUpperCase().replace(/_/g, '_') as keyof typeof FORMAT_TYPE_MOTIFS;
    return FORMAT_TYPE_MOTIFS[formatKey] || FORMAT_TYPE_MOTIFS.TYPESCRIPT_ORIGINAL;
  }
  
  private static motifToVersion(motif: string): string {
    const reverseMap = Object.fromEntries(
      Object.entries(VERSION_MOTIFS).map(([k, v]) => [v, k])
    );
    return reverseMap[motif] || 'unknown';
  }
  
  private static isFormatSupported(format: string): boolean {
    return [
      'TYPESCRIPT_ORIGINAL',
      'TYPESCRIPT_COMPRESSED', 
      'JAVASCRIPT_MINIFIED'
      // WEBASSEMBLY_BYTECODE would be supported in future version
    ].includes(format);
  }
  
  private static getRecommendedDecoder(format: string): string {
    switch (format) {
      case 'TYPESCRIPT_ORIGINAL':
      case 'TYPESCRIPT_COMPRESSED':
        return 'TypeScriptToDNA.decode()';
      case 'JAVASCRIPT_MINIFIED':
        return 'JavaScriptDecoder.decode()';
      case 'WEBASSEMBLY_BYTECODE':
        return 'WASMDecoder.decode()';
      default:
        return 'unknown';
    }
  }
}