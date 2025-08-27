/**
 * DNA sequence format types for different compression levels
 */
export var DNASequenceFormat;
(function (DNASequenceFormat) {
    // Lossless formats (round-trip capable)
    DNASequenceFormat["TYPESCRIPT_ORIGINAL"] = "typescript_original";
    DNASequenceFormat["TYPESCRIPT_COMPRESSED"] = "typescript_compressed";
    // Lossy formats (one-way, behavior preserved)
    DNASequenceFormat["JAVASCRIPT_MINIFIED"] = "javascript_minified";
    DNASequenceFormat["WEBASSEMBLY_BYTECODE"] = "webassembly_bytecode";
    DNASequenceFormat["WEBASSEMBLY_COMPRESSED"] = "webassembly_compressed";
    // Future formats
    DNASequenceFormat["CUSTOM_BYTECODE"] = "custom_bytecode";
    DNASequenceFormat["COMPRESSED_BINARY"] = "compressed_binary"; // Additional compression on bytecode
})(DNASequenceFormat || (DNASequenceFormat = {}));
/**
 * Format type motifs for sequence identification
 */
export const FORMAT_TYPE_MOTIFS = {
    // Lossless TypeScript formats
    'typescript_original': 'GGAC', // Original TS code
    'typescript_compressed': 'GGAG', // TS with identifier compression
    // Lossy JavaScript formats  
    'javascript_minified': 'GGAT', // Minified JS from TS
    'webassembly_bytecode': 'GGCA', // WASM binary bytecode
    // Future/experimental formats
    'custom_bytecode': 'GGGC', // DNA-optimized VM bytecode
    'compressed_binary': 'GGGG' // Additional binary compression
};
/**
 * Version motifs for format versioning
 */
export const VERSION_MOTIFS = {
    'v1.0': 'GGGT', // Initial release
    'v1.1': 'GGTA', // Extended strings added
    'v1.2': 'GGTC', // Identifier compression added
    'v1.3': 'GGTG', // Lossy compression added
    'v2.0': 'GGTT', // WASM bytecode support
    'v2.1': 'GTAA' // Future enhancements
};
//# sourceMappingURL=format-types.js.map