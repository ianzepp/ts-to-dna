import { FileIdEncoder } from '../encoding/file-id-encoder.js';
import { FilesystemMetadataEncoder } from '../encoding/filesystem-metadata-encoder.js';

/**
 * Smart FILE_ID Assignment Manager
 * 
 * Implements intelligent file ID assignment logic:
 * - Tiny files (<20 bytes): Embed inline, no ID needed
 * - Small files with few references: Consider duplication vs ID overhead
 * - Large files or heavily referenced: Assign appropriate precision FILE_ID
 */

export interface FileAnalysis {
  name: string;
  content: string;
  size: number;
  referenceCount: number;
  isImported: boolean;
  isExported: boolean;
  dependencies: string[]; // Files this file imports
}

export interface FileIdAssignment {
  strategy: 'inline' | 'duplicate' | 'file_id';
  precision?: 'short' | 'medium' | 'long';
  fileId?: string;
  reason: string;
  spaceSavings: number; // DNA bases saved vs naive approach
}

export class FileIdManager {
  
  /**
   * Analyze file and determine optimal ID assignment strategy
   */
  static analyzeFile(
    file: FileAnalysis,
    totalFilesInProject: number,
    options: {
      forceFileIds?: boolean; // Force FILE_ID assignment for all files
      maxInlineSize?: number; // Max size for inline embedding
      precisionOverride?: 'short' | 'medium' | 'long';
    } = {}
  ): FileIdAssignment {
    
    const maxInlineSize = options.maxInlineSize || 20;
    const idOverhead = this.calculateIdOverhead(totalFilesInProject, options.precisionOverride);
    const referenceOverhead = 20; // DNA bases per reference
    
    // Strategy 1: Inline for tiny files or unreferenced files
    if (file.size < maxInlineSize || file.referenceCount === 0) {
      return {
        strategy: 'inline',
        reason: file.size < maxInlineSize ? 
          `File too small (${file.size} < ${maxInlineSize} bytes)` :
          'File never referenced by other files',
        spaceSavings: idOverhead // Saves full ID overhead
      };
    }
    
    // Strategy 2: Consider duplication for small files with few references
    if (!options.forceFileIds && file.size < 100 && file.referenceCount <= 2) {
      const duplicateCost = file.size * file.referenceCount;
      const idCost = file.size + idOverhead + (file.referenceCount * referenceOverhead);
      
      if (duplicateCost < idCost) {
        return {
          strategy: 'duplicate',
          reason: `Duplication cheaper: ${duplicateCost} < ${idCost} DNA bases`,
          spaceSavings: idCost - duplicateCost
        };
      }
    }
    
    // Strategy 3: Assign FILE_ID for everything else
    const precision = options.precisionOverride || 
                     FileIdEncoder.autoSelectPrecision(totalFilesInProject);
    
    const fileId = FilesystemMetadataEncoder.generateFileId(file.content);
    const actualPrecision = this.adjustPrecisionForId(fileId, precision);
    
    return {
      strategy: 'file_id',
      precision: actualPrecision,
      fileId: fileId.substring(0, this.getPrecisionLength(actualPrecision)),
      reason: `File referenced ${file.referenceCount} times, ID cost-effective`,
      spaceSavings: (file.referenceCount - 1) * (file.size - referenceOverhead)
    };
  }
  
  /**
   * Calculate ID overhead based on project size and precision
   */
  private static calculateIdOverhead(
    totalFiles: number, 
    precisionOverride?: 'short' | 'medium' | 'long'
  ): number {
    const precision = precisionOverride || FileIdEncoder.autoSelectPrecision(totalFiles);
    
    switch (precision) {
      case 'short': return 20;  // 4-base motif + 16-base ID
      case 'medium': return 36; // 4-base motif + 32-base ID
      case 'long': return 68;   // 4-base motif + 64-base ID
      default: return 36;
    }
  }
  
  /**
   * Adjust precision if the generated ID can fit in a smaller precision
   */
  private static adjustPrecisionForId(
    fullFileId: string, 
    requestedPrecision: 'short' | 'medium' | 'long'
  ): 'short' | 'medium' | 'long' {
    // If the ID has leading zeros, we might be able to use smaller precision
    const shortId = fullFileId.substring(0, 4);
    const mediumId = fullFileId.substring(0, 8);
    
    // For now, stick with requested precision to maintain consistency
    // Future optimization: could downgrade precision for IDs with leading zeros
    return requestedPrecision;
  }
  
  /**
   * Get the character length for a precision level
   */
  private static getPrecisionLength(precision: 'short' | 'medium' | 'long'): number {
    switch (precision) {
      case 'short': return 4;
      case 'medium': return 8;
      case 'long': return 16;
    }
  }
  
  /**
   * Analyze entire project and assign FILE_IDs optimally
   */
  static assignFileIdsToProject(
    files: FileAnalysis[],
    options: {
      forceFileIds?: boolean;
      maxInlineSize?: number;
      precisionOverride?: 'short' | 'medium' | 'long';
    } = {}
  ): Map<string, FileIdAssignment> {
    
    const assignments = new Map<string, FileIdAssignment>();
    const totalFiles = files.length;
    
    console.log(`🗂️  Analyzing ${totalFiles} files for optimal FILE_ID assignment...`);
    
    // Analyze each file
    files.forEach(file => {
      const assignment = this.analyzeFile(file, totalFiles, options);
      assignments.set(file.name, assignment);
    });
    
    // Calculate overall statistics
    const strategies = Array.from(assignments.values());
    const inlineCount = strategies.filter(s => s.strategy === 'inline').length;
    const duplicateCount = strategies.filter(s => s.strategy === 'duplicate').length;
    const fileIdCount = strategies.filter(s => s.strategy === 'file_id').length;
    const totalSavings = strategies.reduce((sum, s) => sum + s.spaceSavings, 0);
    
    console.log(`   📊 Assignment results:`);
    console.log(`      Inline: ${inlineCount} files (no ID overhead)`);
    console.log(`      Duplicate: ${duplicateCount} files (cost-effective duplication)`);
    console.log(`      FILE_ID: ${fileIdCount} files (${this.getPrecisionStats(strategies)})`);
    console.log(`      Total DNA savings: ${totalSavings} bases`);
    
    return assignments;
  }
  
  /**
   * Get precision distribution statistics
   */
  private static getPrecisionStats(strategies: FileIdAssignment[]): string {
    const fileIdStrategies = strategies.filter(s => s.strategy === 'file_id');
    const shortCount = fileIdStrategies.filter(s => s.precision === 'short').length;
    const mediumCount = fileIdStrategies.filter(s => s.precision === 'medium').length;
    const longCount = fileIdStrategies.filter(s => s.precision === 'long').length;
    
    const parts = [];
    if (shortCount > 0) parts.push(`${shortCount} SHORT`);
    if (mediumCount > 0) parts.push(`${mediumCount} MEDIUM`);
    if (longCount > 0) parts.push(`${longCount} LONG`);
    
    return parts.join(', ');
  }
  
  /**
   * Create FileAnalysis from TypeScript content (simplified)
   */
  static analyzeTypeScriptFile(name: string, content: string): FileAnalysis {
    // Basic analysis - in a full implementation, this would parse imports/exports
    const dependencies = this.extractImports(content);
    const referenceCount = this.estimateReferenceCount(name, content);
    
    return {
      name,
      content,
      size: Buffer.byteLength(content, 'utf8'),
      referenceCount,
      isImported: referenceCount > 0,
      isExported: content.includes('export'),
      dependencies
    };
  }
  
  /**
   * Extract import statements (simplified)
   */
  private static extractImports(content: string): string[] {
    const importMatches = content.match(/import.*from\s+['"]([^'"]+)['"]/g) || [];
    return importMatches.map(match => {
      const pathMatch = match.match(/from\s+['"]([^'"]+)['"]/);
      return pathMatch ? pathMatch[1] : '';
    }).filter(path => path);
  }
  
  /**
   * Estimate how many times this file is likely referenced (heuristic)
   */
  private static estimateReferenceCount(name: string, content: string): number {
    // Heuristic-based estimation
    let count = 0;
    
    // Entry points are rarely imported
    if (name.includes('main.') || name.includes('index.') || name.includes('app.')) {
      count = 0;
    }
    // Services and utilities are often imported
    else if (name.includes('service') || name.includes('util') || name.includes('helper')) {
      count = content.includes('export') ? 3 : 1;
    }
    // Types and interfaces are frequently imported
    else if (content.includes('interface') || content.includes('type ')) {
      count = content.includes('export') ? 2 : 0;
    }
    // Regular files
    else {
      count = content.includes('export') ? 1 : 0;
    }
    
    return count;
  }
}