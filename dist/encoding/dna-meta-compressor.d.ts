/**
 * DNA Meta-Compression: Compress DNA sequences themselves
 *
 * Applies compression algorithms to DNA sequences to reduce repetitive patterns
 * while maintaining biological safety and decompression capability.
 */
export interface DNACompressionResult {
    originalDNA: string;
    compressedDNA: string;
    compressionMethod: string;
    compressionRatio: number;
    dictionary?: CompressionDictionary;
    metadata: DNACompressionMetadata;
}
export interface CompressionDictionary {
    motifMappings: Record<string, string>;
    patternMappings: Record<string, string>;
    statistics: {
        totalReferences: number;
        spaceSaved: number;
        compressionEfficiency: number;
    };
}
export interface DNACompressionMetadata {
    originalLength: number;
    compressedLength: number;
    compressionMethod: string;
    dictionarySize: number;
    biologicalSafety: {
        homopolymersCreated: boolean;
        gcContentChange: number;
    };
}
/**
 * DNA meta-compression system with multiple algorithms
 */
export declare class DNAMetaCompressor {
    /**
     * Compress DNA sequence using optimal algorithm
     */
    static compressDNA(dnaSequence: string): DNACompressionResult;
    /**
     * Dictionary compression targeting frequent motif patterns
     */
    static dictionaryCompress(dnaSequence: string, analysis?: any): DNACompressionResult;
    /**
     * Run-length encoding for homopolymer compression
     */
    static runLengthCompress(dnaSequence: string): DNACompressionResult;
    /**
     * Hybrid compression combining multiple approaches
     */
    static hybridCompress(dnaSequence: string, analysis?: any): DNACompressionResult;
    /**
     * Decompress DNA sequence back to original
     */
    static decompressDNA(compressedDNA: string): string;
    private static analyzeDNAPatterns;
    private static buildCompressionHeader;
    private static encodeDictionary;
    private static checkHomopolymers;
    private static calculateGCChange;
    private static decompressDictionary;
    private static decompressRunLength;
    private static decompressHybrid;
}
//# sourceMappingURL=dna-meta-compressor.d.ts.map