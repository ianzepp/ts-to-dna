import { Token, TokenType } from '../types/index.js';
import {
  TYPE_MOTIFS,
  KEYWORD_MOTIFS,
  SYMBOL_MOTIFS,
  WHITESPACE_MOTIF,
  START_SEQUENCE,
  START_SEQUENCES,
  VARIABLE_LENGTH_MOTIFS,
  STRING_LENGTH_MOTIFS,
  NUMBER_LENGTH_MOTIFS
} from '../core/motifs.js';
import { bytesToDNA, stringToPayload, ensureU32Alignment } from '../core/utils.js';
import { UnifiedStringEncoder } from './string-encoder.js';
import { JSONEncoder } from './json-encoder.js';
import { MetadataEncoder } from './metadata-encoder.js';
import { FileIdEncoder } from './file-id-encoder.js';

export class DNAEncoder {
  encode(tokens: Token[], format: keyof typeof START_SEQUENCES = 'TYPESCRIPT_ORIGINAL'): string {
    // Use format-specific start sequence
    let dnaSequence = START_SEQUENCES[format];
    
    for (const token of tokens) {
      dnaSequence += this.encodeToken(token);
    }
    
    return ensureU32Alignment(dnaSequence);
  }

  private encodeToken(token: Token): string {
    switch (token.type) {
      case TokenType.KEYWORD:
        return this.encodeKeyword(token.value);
      
      case TokenType.VARIABLE:
        return this.encodeVariable(token.value);
      
      case TokenType.STRING:
        return this.encodeString(token.value);
      
      case TokenType.JSON:
        return this.encodeJSON(token.value);
      
      case TokenType.METADATA:
        // METADATA encoding disabled until FILE_ID system is integrated
        return this.encodeString(token.value);
      
      case TokenType.FILE_ID_SHORT:
        return this.encodeFileId(token.value, 'short');
      
      case TokenType.FILE_ID_MEDIUM:
        return this.encodeFileId(token.value, 'medium');
      
      case TokenType.FILE_ID_LONG:
        return this.encodeFileId(token.value, 'long');
      
      case TokenType.NUMBER:
        return this.encodeNumber(token.value);
      
      case TokenType.SYMBOL:
        return this.encodeSymbol(token.value);
      
      case TokenType.WHITESPACE:
        return this.encodeWhitespace(token.value);
      
      default:
        throw new Error(`Unknown token type: ${token.type}`);
    }
  }

  private encodeKeyword(keyword: string): string {
    const dataMotif = KEYWORD_MOTIFS[keyword as keyof typeof KEYWORD_MOTIFS];
    if (!dataMotif) {
      throw new Error(`Unknown keyword: ${keyword}`);
    }
    return TYPE_MOTIFS.KEYWORD + dataMotif;
  }

  private encodeVariable(variable: string): string {
    if (variable.length > 16) {
      throw new Error(`Variable name too long (max 16 chars): ${variable}`);
    }
    
    const lengthMotif = VARIABLE_LENGTH_MOTIFS[variable.length as keyof typeof VARIABLE_LENGTH_MOTIFS];
    if (!lengthMotif) {
      throw new Error(`Invalid variable length: ${variable.length}`);
    }
    
    const payload = stringToPayload(variable);
    return TYPE_MOTIFS.VARIABLE + lengthMotif + payload;
  }

  private encodeString(str: string): string {
    // Use the unified string encoder which handles all string lengths
    const result = UnifiedStringEncoder.encodeString(str);
    return result.dnaSequence;
  }

  private encodeJSON(jsonStr: string): string {
    // Use JSON sub-motif encoder for optimal compression
    try {
      const jsonData = JSON.parse(jsonStr);
      return JSONEncoder.encodeJSON(jsonData);
    } catch (error) {
      // If JSON parsing fails, fall back to string encoding
      const result = UnifiedStringEncoder.encodeString(jsonStr);
      return result.dnaSequence;
    }
  }

  private encodeMetadata(metadataStr: string): string {
    // Use metadata sub-motif encoder for optimal compression
    try {
      const metadataData = JSON.parse(metadataStr);
      return MetadataEncoder.encodeMetadata(metadataData);
    } catch (error) {
      // If metadata parsing fails, fall back to string encoding
      const result = UnifiedStringEncoder.encodeString(metadataStr);
      return result.dnaSequence;
    }
  }

  private encodeFileId(fileIdStr: string, precision: 'short' | 'medium' | 'long'): string {
    // Validate file ID format (hex string)
    if (!/^[0-9a-fA-F]+$/.test(fileIdStr)) {
      throw new Error(`Invalid file ID format: ${fileIdStr} (must be hex)`);
    }
    
    // Use file ID encoder
    return FileIdEncoder.encodeFileId(fileIdStr, precision);
  }

  private encodeNumber(numStr: string): string {
    const num = parseFloat(numStr);
    
    if (Number.isInteger(num)) {
      return this.encodeInteger(num);
    } else {
      return this.encodeFloat(num);
    }
  }

  private encodeInteger(num: number): string {
    let bits: number;
    let buffer: ArrayBuffer;
    let view: DataView;
    
    if (num >= -128 && num <= 127) {
      bits = 8;
      buffer = new ArrayBuffer(1);
      view = new DataView(buffer);
      view.setInt8(0, num);
    } else if (num >= -32768 && num <= 32767) {
      bits = 16;
      buffer = new ArrayBuffer(2);
      view = new DataView(buffer);
      view.setInt16(0, num, false); // big-endian
    } else if (num >= -2147483648 && num <= 2147483647) {
      bits = 32;
      buffer = new ArrayBuffer(4);
      view = new DataView(buffer);
      view.setInt32(0, num, false); // big-endian
    } else {
      bits = 64;
      buffer = new ArrayBuffer(8);
      view = new DataView(buffer);
      view.setBigInt64(0, BigInt(num), false); // big-endian
    }
    
    const lengthMotif = NUMBER_LENGTH_MOTIFS[bits as keyof typeof NUMBER_LENGTH_MOTIFS];
    const payload = this.bufferToPayload(buffer);
    
    return TYPE_MOTIFS.NUMBER + lengthMotif + payload;
  }

  private encodeFloat(num: number): string {
    const buffer = new ArrayBuffer(8);
    const view = new DataView(buffer);
    view.setFloat64(0, num, false); // big-endian
    
    const lengthMotif = NUMBER_LENGTH_MOTIFS[64];
    const payload = this.bufferToPayload(buffer);
    
    return TYPE_MOTIFS.NUMBER + lengthMotif + payload;
  }

  private encodeSymbol(symbol: string): string {
    const dataMotif = SYMBOL_MOTIFS[symbol as keyof typeof SYMBOL_MOTIFS];
    if (!dataMotif) {
      throw new Error(`Unknown symbol: ${symbol}`);
    }
    return TYPE_MOTIFS.SYMBOL + dataMotif;
  }

  private encodeWhitespace(whitespace: string): string {
    return TYPE_MOTIFS.WHITESPACE + WHITESPACE_MOTIF;
  }

  private bufferToPayload(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    return bytesToDNA(bytes);
  }
}