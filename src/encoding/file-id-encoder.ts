import { TYPE_MOTIFS } from '../core/motifs.js';
import { bytesToDNA, dnaToBytes } from '../core/utils.js';
import crypto from 'crypto';

/**
 * File ID Encoder with Variable-Width Precision
 * 
 * Three precision levels for different biological filesystem scales:
 * - SHORT (16 bases): 4 hex chars, 65K address space, small projects
 * - MEDIUM (32 bases): 8 hex chars, 4.3B address space, standard projects  
 * - LONG (64 bases): 16 hex chars, 2^64 address space, enterprise scale
 */

export interface FileIdConfig {
  precision: 'short' | 'medium' | 'long';
  expectedFileCount?: number;
  collisionTolerance?: 'high' | 'medium' | 'low';
}

export interface FileIdResult {
  fileId: string;
  motif: string;
  dnaBases: number;
  addressSpace: number;
  collisionRisk: 'very_low' | 'low' | 'medium' | 'high';
  recommendedFor: string;
}

export class FileIdEncoder {
  
  /**
   * Generate optimally-sized file ID based on configuration
   */
  static generateFileId(content: string, config: FileIdConfig = { precision: 'medium' }): FileIdResult {
    const fullHash = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
    
    let length: number;
    let motif: string;
    let recommendedFor: string;
    
    switch (config.precision) {
      case 'short':
        length = 4;  // 4 hex chars = 16 DNA bases
        motif = TYPE_MOTIFS.FILE_ID_SHORT;
        recommendedFor = 'Small projects (<1K files)';
        break;
        
      case 'medium':
        length = 8;  // 8 hex chars = 32 DNA bases  
        motif = TYPE_MOTIFS.FILE_ID_MEDIUM;
        recommendedFor = 'Standard projects (<10K files)';
        break;
        
      case 'long':
        length = 16; // 16 hex chars = 64 DNA bases
        motif = TYPE_MOTIFS.FILE_ID_LONG;
        recommendedFor = 'Enterprise projects (unlimited files)';
        break;
        
      default:
        throw new Error(`Unknown precision: ${config.precision}`);
    }
    
    const fileId = fullHash.substring(0, length);
    const dnaBases = length * 2; // Each hex char = 4 bits = 2 DNA bases
    const addressSpace = Math.pow(16, length);
    
    // Assess collision risk
    let collisionRisk: 'very_low' | 'low' | 'medium' | 'high';
    const expectedFiles = config.expectedFileCount || 1000;
    const safeThreshold = Math.sqrt(addressSpace) * 0.5; // Conservative birthday paradox
    
    if (expectedFiles < safeThreshold * 0.1) {
      collisionRisk = 'very_low';
    } else if (expectedFiles < safeThreshold * 0.5) {
      collisionRisk = 'low';
    } else if (expectedFiles < safeThreshold) {
      collisionRisk = 'medium';
    } else {
      collisionRisk = 'high';
    }
    
    return {
      fileId,
      motif,
      dnaBases,
      addressSpace,
      collisionRisk,
      recommendedFor
    };
  }
  
  /**
   * Automatically choose optimal precision based on filesystem size
   */
  static autoSelectPrecision(expectedFileCount: number): 'short' | 'medium' | 'long' {
    if (expectedFileCount < 500) {
      return 'short';   // 16 DNA bases, 88.9% space savings vs UUID
    } else if (expectedFileCount < 5000) {
      return 'medium';  // 32 DNA bases, 77.8% space savings vs UUID
    } else {
      return 'long';    // 64 DNA bases, 55.6% space savings vs UUID
    }
  }
  
  /**
   * Encode file ID into DNA with appropriate motif
   */
  static encodeFileId(fileId: string, precision: 'short' | 'medium' | 'long'): string {
    let motif: string;
    let expectedLength: number;
    
    switch (precision) {
      case 'short':
        motif = TYPE_MOTIFS.FILE_ID_SHORT;
        expectedLength = 4;
        break;
      case 'medium':
        motif = TYPE_MOTIFS.FILE_ID_MEDIUM;
        expectedLength = 8;
        break;
      case 'long':
        motif = TYPE_MOTIFS.FILE_ID_LONG;
        expectedLength = 16;
        break;
    }
    
    if (fileId.length !== expectedLength) {
      throw new Error(`File ID length mismatch: expected ${expectedLength}, got ${fileId.length}`);
    }
    
    // Convert hex string to bytes then to DNA
    const bytes = Buffer.from(fileId, 'hex');
    const dnaBases = bytesToDNA(bytes);
    
    return motif + dnaBases;
  }
  
  /**
   * Decode file ID from DNA sequence
   */
  static decodeFileId(dnaSequence: string, position: number): {
    fileId: string;
    precision: 'short' | 'medium' | 'long';
    consumedBases: number;
  } {
    const motif = dnaSequence.substring(position, position + 4);
    
    let precision: 'short' | 'medium' | 'long';
    let idLength: number;
    
    switch (motif) {
      case TYPE_MOTIFS.FILE_ID_SHORT:
        precision = 'short';
        idLength = 4;
        break;
      case TYPE_MOTIFS.FILE_ID_MEDIUM:
        precision = 'medium';
        idLength = 8;
        break;
      case TYPE_MOTIFS.FILE_ID_LONG:
        precision = 'long';
        idLength = 16;
        break;
      default:
        throw new Error(`Unknown file ID motif: ${motif}`);
    }
    
    const dnaBases = idLength * 2; // Each hex char = 2 DNA bases
    const idDNA = dnaSequence.substring(position + 4, position + 4 + dnaBases);
    
    // Convert DNA back to hex string
    const bytes = dnaToBytes(idDNA);
    const fileId = Buffer.from(bytes).toString('hex').substring(0, idLength);
    
    return {
      fileId,
      precision,
      consumedBases: 4 + dnaBases
    };
  }
  
  /**
   * Compare space efficiency of different precisions
   */
  static compareSpaceEfficiency(fileCount: number): {
    precision: 'short' | 'medium' | 'long';
    dnaBasesPerFile: number;
    totalDnaBases: number;
    spaceSavingsVsUuid: number;
    collisionRisk: string;
    recommendation: string;
  }[] {
    const uuidBasesPerFile = 36 * 2; // UUID = 72 DNA bases
    
    return [
      {
        precision: 'short',
        dnaBasesPerFile: 20, // 4-base motif + 16-base ID
        totalDnaBases: fileCount * 20,
        spaceSavingsVsUuid: (1 - 20 / uuidBasesPerFile) * 100,
        collisionRisk: fileCount > 200 ? 'Medium-High' : 'Low',
        recommendation: fileCount < 500 ? 'Recommended' : 'Not Recommended'
      },
      {
        precision: 'medium', 
        dnaBasesPerFile: 36, // 4-base motif + 32-base ID
        totalDnaBases: fileCount * 36,
        spaceSavingsVsUuid: (1 - 36 / uuidBasesPerFile) * 100,
        collisionRisk: fileCount > 50000 ? 'Low' : 'Very Low',
        recommendation: fileCount < 10000 ? 'Recommended' : 'Consider Long'
      },
      {
        precision: 'long',
        dnaBasesPerFile: 68, // 4-base motif + 64-base ID
        totalDnaBases: fileCount * 68,
        spaceSavingsVsUuid: (1 - 68 / uuidBasesPerFile) * 100,
        collisionRisk: 'Negligible',
        recommendation: fileCount > 5000 ? 'Recommended' : 'Overkill'
      }
    ];
  }
}