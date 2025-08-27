import { promises as fs } from 'fs';
import { execSync } from 'child_process';
import { MetadataEncoder } from '../encoding/metadata-encoder.js';

/**
 * File Metadata Extractor
 * 
 * Extracts metadata from the source file itself:
 * - File system properties (size, dates, permissions)
 * - Git information (commit, branch, author)
 * - macOS extended attributes
 * - Project context (package.json, tsconfig.json)
 */

export interface SourceFileMetadata {
  // File system metadata
  name: string;
  path: string;
  size: number;
  created: Date;
  modified: Date;
  accessed: Date;
  extension: string;
  
  // Git metadata (if available)
  commit?: string;
  branch?: string;
  author?: string;
  commitDate?: Date;
  
  // Project metadata (if available)
  projectName?: string;
  projectVersion?: string;
  packageName?: string;
  
  // macOS extended attributes (if available)
  bundle?: string;
  creator?: string;
  kind?: string;
  label?: string;
  
  // Content analysis
  contentHash: string;
  functions: number;
  classes: number;
  interfaces: number;
  lines: number;
}

export class FileMetadataExtractor {
  
  /**
   * Extract comprehensive metadata from a source file
   */
  static async extractMetadata(filePath: string, typeScriptContent: string): Promise<SourceFileMetadata> {
    const metadata: SourceFileMetadata = {
      name: '',
      path: filePath,
      size: 0,
      created: new Date(),
      modified: new Date(),
      accessed: new Date(),
      extension: '',
      contentHash: '',
      functions: 0,
      classes: 0,
      interfaces: 0,
      lines: 0
    };
    
    try {
      // File system metadata
      const stats = await fs.stat(filePath);
      metadata.name = filePath.split('/').pop() || 'unknown';
      metadata.size = stats.size;
      metadata.created = stats.birthtime;
      metadata.modified = stats.mtime;
      metadata.accessed = stats.atime;
      metadata.extension = metadata.name.split('.').pop() || '';
      
      // Git metadata (if in git repository)
      try {
        const gitData = await this.extractGitMetadata(filePath);
        Object.assign(metadata, gitData);
      } catch {
        // Not in git repository or git not available
      }
      
      // Project metadata (look for package.json, tsconfig.json)
      try {
        const projectData = await this.extractProjectMetadata(filePath);
        Object.assign(metadata, projectData);
      } catch {
        // No project files found
      }
      
      // macOS metadata (if on macOS)
      if (process.platform === 'darwin') {
        try {
          const macData = await this.extractMacOSMetadata(filePath);
          Object.assign(metadata, macData);
        } catch {
          // macOS metadata extraction failed
        }
      }
      
      // Content analysis
      const contentData = this.analyzeTypeScriptContent(typeScriptContent);
      Object.assign(metadata, contentData);
      
    } catch (error) {
      console.warn(`Metadata extraction failed for ${filePath}:`, error.message);
    }
    
    return metadata;
  }
  
  /**
   * Extract Git metadata for the file
   */
  private static async extractGitMetadata(filePath: string): Promise<Partial<SourceFileMetadata>> {
    const gitMetadata: Partial<SourceFileMetadata> = {};
    
    try {
      // Get current commit hash
      const commit = execSync('git rev-parse HEAD', { 
        encoding: 'utf8', 
        cwd: process.cwd(),
        timeout: 5000 
      }).trim();
      gitMetadata.commit = commit.substring(0, 8); // Short hash
      
      // Get current branch
      const branch = execSync('git branch --show-current', { 
        encoding: 'utf8', 
        cwd: process.cwd(),
        timeout: 5000 
      }).trim();
      gitMetadata.branch = branch;
      
      // Get last commit author and date for this file
      const logOutput = execSync(`git log -1 --format="%an|%ad" --date=iso -- "${filePath}"`, { 
        encoding: 'utf8', 
        cwd: process.cwd(),
        timeout: 5000 
      }).trim();
      
      if (logOutput) {
        const [author, dateStr] = logOutput.split('|');
        gitMetadata.author = author;
        gitMetadata.commitDate = new Date(dateStr);
      }
      
    } catch (error) {
      // Git commands failed - not in a git repository or git not available
    }
    
    return gitMetadata;
  }
  
  /**
   * Extract project metadata from package.json, tsconfig.json
   */
  private static async extractProjectMetadata(filePath: string): Promise<Partial<SourceFileMetadata>> {
    const projectMetadata: Partial<SourceFileMetadata> = {};
    
    try {
      // Look for package.json
      const packageJsonPath = await this.findProjectFile(filePath, 'package.json');
      if (packageJsonPath) {
        const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'));
        projectMetadata.projectName = packageJson.name;
        projectMetadata.projectVersion = packageJson.version;
        projectMetadata.packageName = packageJson.name;
      }
      
    } catch (error) {
      // Project files not found or invalid
    }
    
    return projectMetadata;
  }
  
  /**
   * Extract macOS extended attributes
   */
  private static async extractMacOSMetadata(filePath: string): Promise<Partial<SourceFileMetadata>> {
    const macMetadata: Partial<SourceFileMetadata> = {};
    
    try {
      // Use mdls (metadata list) command to get extended attributes
      const mdlsOutput = execSync(`mdls -name kMDItemCreator -name kMDItemKind -name kMDItemFinderComment "${filePath}"`, { 
        encoding: 'utf8',
        timeout: 5000 
      });
      
      // Parse mdls output
      const lines = mdlsOutput.split('\n');
      lines.forEach(line => {
        if (line.includes('kMDItemCreator')) {
          const match = line.match(/"([^"]+)"/);
          if (match) macMetadata.creator = match[1];
        }
        if (line.includes('kMDItemKind')) {
          const match = line.match(/"([^"]+)"/);
          if (match) macMetadata.kind = match[1];
        }
        if (line.includes('kMDItemFinderComment')) {
          const match = line.match(/"([^"]+)"/);
          if (match) macMetadata.label = match[1];
        }
      });
      
    } catch (error) {
      // mdls command failed or not available
    }
    
    return macMetadata;
  }
  
  /**
   * Analyze TypeScript content for structural metadata
   */
  private static analyzeTypeScriptContent(content: string): Partial<SourceFileMetadata> {
    const functions = (content.match(/function\s+\w+/g) || []).length;
    const classes = (content.match(/class\s+\w+/g) || []).length;
    const interfaces = (content.match(/interface\s+\w+/g) || []).length;
    const lines = content.split('\n').length;
    
    // Generate content hash
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    const contentHash = Math.abs(hash).toString(16);
    
    return {
      functions,
      classes,
      interfaces,
      lines,
      contentHash
    };
  }
  
  /**
   * Find project file (package.json, tsconfig.json) by walking up directories
   */
  private static async findProjectFile(startPath: string, targetFile: string): Promise<string | null> {
    let currentDir = startPath.split('/').slice(0, -1).join('/'); // Remove filename
    
    for (let i = 0; i < 10; i++) { // Limit to 10 levels up
      const candidatePath = `${currentDir}/${targetFile}`;
      
      try {
        await fs.access(candidatePath);
        return candidatePath;
      } catch {
        // File doesn't exist, try parent directory
        const parentDir = currentDir.split('/').slice(0, -1).join('/');
        if (parentDir === currentDir) break; // Reached root
        currentDir = parentDir;
      }
    }
    
    return null;
  }
  
  /**
   * Encode file metadata into DNA with compression
   */
  static async encodeFileWithMetadata(filePath: string, typeScriptContent: string): Promise<{
    contentDNA: string;
    metadataDNA: string;
    totalDNA: string;
    metadata: SourceFileMetadata;
    compressionStats: {
      contentBases: number;
      metadataBases: number;
      totalBases: number;
      metadataCompression: number;
    };
  }> {
    // Extract metadata from file
    const metadata = await this.extractMetadata(filePath, typeScriptContent);
    
    // Encode content normally
    const { TypeScriptToDNA } = await import('../index.js');
    const tsDNA = new TypeScriptToDNA();
    const contentResult = tsDNA.encode(typeScriptContent);
    
    // Encode metadata using sub-motif compression
    const metadataDNA = MetadataEncoder.encodeMetadata(metadata);
    
    // Combine with metadata header
    const totalDNA = contentResult.dnaSequence + metadataDNA;
    
    // Calculate compression stats
    const metadataAsJSON = JSON.stringify(metadata);
    const metadataCompression = (1 - metadataDNA.length / (metadataAsJSON.length * 4)) * 100;
    
    return {
      contentDNA: contentResult.dnaSequence,
      metadataDNA,
      totalDNA,
      metadata,
      compressionStats: {
        contentBases: contentResult.dnaSequence.length,
        metadataBases: metadataDNA.length,
        totalBases: totalDNA.length,
        metadataCompression
      }
    };
  }
}