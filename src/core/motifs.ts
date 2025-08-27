export const TYPE_MOTIFS = {
  KEYWORD: 'ACAC',
  VARIABLE: 'AGGA', 
  STRING: 'ATTG',              // Short strings (<256 chars, uncompressed)
  STRING_COMPRESSED: 'GCAC',   // Long strings (>=256 chars, compressed with checksum)
  JSON: 'GCAG',                // JSON data with structure-aware compression
  METADATA: 'GCAA',            // Code metadata (name, path, date, description, etc.)
  FILE_ID_SHORT: 'GCGA',       // 16-base file ID (4 hex chars, small projects)
  FILE_ID_MEDIUM: 'GCGC',      // 32-base file ID (8 hex chars, standard projects)  
  FILE_ID_LONG: 'GCGG',        // 64-base file ID (16 hex chars, enterprise projects)
  NUMBER: 'ATTC',
  SYMBOL: 'ACCG',
  WHITESPACE: 'ACTA',
  START: 'GAGG'
} as const;

export const KEYWORD_MOTIFS = {
  // High frequency keywords get low-GC motifs
  'let': 'ATAT',      // Very high frequency → 0% GC
  'const': 'ATTT',    // Very high frequency → 0% GC
  'if': 'TATT',       // High frequency → 0% GC
  'return': 'TTAA',   // High frequency → 0% GC
  'function': 'TTAT', // High frequency → 0% GC
  'string': 'AAGA',   // Medium frequency → 25% GC
  'number': 'AAGT',   // Medium frequency → 25% GC
  'boolean': 'AATC',  // Medium frequency → 25% GC
  'else': 'AATG',     // Medium frequency → 25% GC
  'for': 'ACAA',      // Medium frequency → 25% GC
  'while': 'ACAT',    // Lower frequency → 25% GC
  'class': 'ACTA',    // Lower frequency → 25% GC
  'async': 'ACTT',    // Lower frequency → 25% GC
  
  // Lower frequency keywords
  'var': 'AGAA',
  'object': 'AGAT',
  'undefined': 'AGTA',
  'null': 'AGTT',
  'void': 'ATAC',
  'any': 'ATAG',
  'unknown': 'ATCA',
  'never': 'ATCT',
  'bigint': 'ATGA',
  'symbol': 'ATGT',
  'switch': 'ATTC',
  'case': 'ATTG',
  'default': 'CAAA',
  'break': 'CAAT',
  'continue': 'CATA',
  'do': 'CATT',
  'in': 'CTAA',
  'of': 'CTAT',
  'await': 'CTTA',
  'yield': 'CTTT',
  'constructor': 'GAAA',
  'console': 'GAAT',
  'log': 'GATA',
  'true': 'GATT',
  'false': 'GTAA',
  'interface': 'GTAT',
  'type': 'GTTA',
  'import': 'GTTT',
  'export': 'TAAC',
  'try': 'TAAG',
  'catch': 'TACA',
  'throw': 'TACT',
  'typeof': 'TAGA',
  'extends': 'TAGT',
  'implements': 'TATC',
  'enum': 'TATG',
  'namespace': 'TCAA',
  'module': 'TCAT',
  'public': 'TCTA',
  'private': 'TCTT',
  'protected': 'TGAA',
  'readonly': 'TGAT',
  'static': 'TGTA',
  'abstract': 'TGTT',
  'new': 'TTAC',
  'this': 'TTAG',
  'super': 'TTCA',
  'instanceof': 'TTCT',
  'delete': 'TTGA',
  'with': 'TTGT',
  'finally': 'TTTC',
  'throws': 'TTTG',
  'from': 'AACC',
  'as': 'AACG',
  'Array': 'AAGC',
  'Object': 'AAGG',
  'String': 'ACAC',
  'Number': 'ACAG',
  'Boolean': 'ACCA',
  'Date': 'ACCT',
  'RegExp': 'ACGA',
  'Error': 'ACGT',
  'Promise': 'ACTC',
  'Set': 'ACTG',
  'Map': 'AGAC',
  'WeakSet': 'AGAG',
  'WeakMap': 'AGCA',
  
  // Additional JavaScript globals for lossy compression
  'Math': 'AGCG',
  'JSON': 'AGCT'
} as const;

export const SYMBOL_MOTIFS = {
  // Very high frequency symbols get 0% GC motifs
  ';': 'AAAT',       // Every statement → 0% GC
  '(': 'AATA',       // Every function call → 0% GC
  ')': 'AATT',       // Every function call → 0% GC
  '=': 'ATAA',       // Every assignment → 0% GC
  '.': 'ATTA',       // Property access → 0% GC
  ',': 'TAAA',       // Parameter separation → 0% GC
  '{': 'TAAT',       // Code blocks → 0% GC
  '}': 'TATA',       // Code blocks → 0% GC
  '[': 'TTTA',       // Array access → 0% GC
  
  // High frequency symbols get 25% GC motifs
  ']': 'AAAC',       // Array access → 25% GC
  ':': 'AAAG',       // Type annotations → 25% GC
  '+': 'AACA',       // Addition → 25% GC
  '-': 'AACT',       // Subtraction → 25% GC
  
  // Medium/lower frequency symbols
  '*': 'AGCT',
  '/': 'AGGA',
  '%': 'AGGT',
  '**': 'AGTC',
  '+=': 'AGTG',
  '-=': 'ATCC',
  '*=': 'ATCG',
  '/=': 'ATGC',
  '%=': 'ATGG',
  '**=': 'CAAC',
  '==': 'CAAG',
  '===': 'CACA',
  '!=': 'CACT',
  '!==': 'CAGA',
  '<': 'CAGT',
  '>': 'CATC',
  '<=': 'CATG',
  '>=': 'CCAA',
  '&&': 'CCAT',
  '||': 'CCTA',
  '!': 'CCTT',
  '&': 'CGAA',
  '|': 'CGAT',
  '^': 'CGTA',
  '~': 'CGTT',
  '<<': 'CTAC',
  '>>': 'CTAG',
  '&=': 'CTCA',
  '|=': 'CTCT',
  '^=': 'CTGA',
  '<<=': 'CTGT',
  '>>=': 'CTTC',
  '++': 'CTTG',
  '--': 'GAAC',
  '?': 'GAAG',
  '??': 'GACA',
  '?.': 'GACT',
  '=>': 'GAGA',
  '...': 'GAGT',
  '`': 'GATC',
  '${': 'GATG',
  '>>>': 'GCAA',
  '>>>=': 'GCAT',
  
  // Comment symbols for complete JavaScript support
  '//': 'GCCC',
  '/*': 'GCCG',
  '*/': 'GCCT'
} as const;


export const WHITESPACE_MOTIF = 'GAGT'; // Not used in current implementation

// Enhanced start sequence with format identification
export const START_SEQUENCE_BASE = 'GAGGACAC';  // 8 bases - universal start marker

// Format identification motifs (4 bases each)
export const FORMAT_TYPE_MOTIFS = {
  'TYPESCRIPT_ORIGINAL': 'GGAC',     // Original TS code  
  'TYPESCRIPT_COMPRESSED': 'GGAG',   // TS with identifier compression
  'JAVASCRIPT_MINIFIED': 'GGAT',     // Minified JS from TS
  'WEBASSEMBLY_BYTECODE': 'GGCA',    // WASM binary bytecode
  'WEBASSEMBLY_COMPRESSED': 'GGCC',  // WASM with DNA-level compression
  'CUSTOM_BYTECODE': 'GGGC',         // DNA-optimized VM bytecode  
  'COMPRESSED_BINARY': 'GGGG',       // Additional binary compression
  'COMPRESSED_DNA': 'GCCC'           // cDNA - DNA-level compressed sequences
} as const;

// Version motifs for backward compatibility
export const VERSION_MOTIFS = {
  'v1.0': 'GGGT',   // Initial release
  'v1.1': 'GGTA',   // Extended strings
  'v1.2': 'GGTC',   // Identifier compression  
  'v1.3': 'GGTG',   // Lossy compression
  'v2.0': 'GGTT',   // WASM bytecode support
  'v2.1': 'GTAA'    // Future enhancements
} as const;

// Current version and format
export const CURRENT_VERSION = 'v1.3';
export const DEFAULT_FORMAT = 'TYPESCRIPT_ORIGINAL';

// Complete start sequences (16 bases: start + format + version)
export const START_SEQUENCES = {
  TYPESCRIPT_ORIGINAL: START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.TYPESCRIPT_ORIGINAL + VERSION_MOTIFS[CURRENT_VERSION],
  TYPESCRIPT_COMPRESSED: START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.TYPESCRIPT_COMPRESSED + VERSION_MOTIFS[CURRENT_VERSION],
  JAVASCRIPT_MINIFIED: START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.JAVASCRIPT_MINIFIED + VERSION_MOTIFS[CURRENT_VERSION],
  WEBASSEMBLY_BYTECODE: START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.WEBASSEMBLY_BYTECODE + VERSION_MOTIFS[CURRENT_VERSION],
  WEBASSEMBLY_COMPRESSED: START_SEQUENCE_BASE + FORMAT_TYPE_MOTIFS.WEBASSEMBLY_COMPRESSED + VERSION_MOTIFS[CURRENT_VERSION]
} as const;

// Backward compatibility - current default  
export const START_SEQUENCE = START_SEQUENCES.TYPESCRIPT_ORIGINAL;

export const VARIABLE_LENGTH_MOTIFS = {
  1: 'AGAA',   // 1 byte
  2: 'AGAC',   // 2 bytes  
  3: 'AGAG',   // 3 bytes
  4: 'AGAT',   // 4 bytes
  5: 'AGCA',   // 5 bytes
  6: 'AGCC',   // 6 bytes
  7: 'AGCG',   // 7 bytes
  8: 'AGCT',   // 8 bytes
  9: 'AGGA',   // 9 bytes
  10: 'AGGC',  // 10 bytes
  11: 'AGGG',  // 11 bytes
  12: 'AGGT',  // 12 bytes
  13: 'AGTA',  // 13 bytes
  14: 'AGTC',  // 14 bytes
  15: 'AGTG',  // 15 bytes
  16: 'AGTT'   // 16 bytes
} as const;

export const STRING_LENGTH_MOTIFS = {
  1: 'ATAA',   // 1 byte
  2: 'ATAC',   // 2 bytes
  3: 'ATAG',   // 3 bytes
  4: 'ATAT',   // 4 bytes
  5: 'ATCA',   // 5 bytes
  6: 'ATCC',   // 6 bytes
  7: 'ATCG',   // 7 bytes
  8: 'ATCT',   // 8 bytes
  9: 'ATGA',   // 9 bytes
  10: 'ATGC',  // 10 bytes
  11: 'ATGG',  // 11 bytes
  12: 'ATGT',  // 12 bytes
  13: 'ATTA',  // 13 bytes
  14: 'ATTC',  // 14 bytes
  15: 'ATTG',  // 15 bytes
  16: 'ATTT'   // 16 bytes
} as const;

// For compressed strings - chunk count indicators
export const COMPRESSED_STRING_MOTIFS = {
  1: 'GCAG',   // 1-255 bytes (1 chunk)
  2: 'GCAT',   // 256-510 bytes (2 chunks)  
  3: 'GCCA',   // 511-765 bytes (3 chunks)
  4: 'GCCG',   // 766-1020 bytes (4 chunks)
  5: 'GCCT',   // 1021-1275 bytes (5 chunks)
  6: 'GCGA',   // 1276-1530 bytes (6 chunks)
  7: 'GCGC',   // 1531-1785 bytes (7 chunks)
  8: 'GCGG',   // 1786-2040 bytes (8 chunks)
  9: 'GCGT',   // 2041-2295 bytes (9 chunks)
  10: 'GCTA',  // 2296-2550 bytes (10 chunks)
  11: 'GCTC',  // 2551-2805 bytes (11 chunks)
  12: 'GCTG',  // 2806-3060 bytes (12 chunks)
  13: 'GCTT',  // 3061-3315 bytes (13 chunks)
  14: 'GGAA',  // 3316-3570 bytes (14 chunks)
  15: 'GGAC',  // 3571-3825 bytes (15 chunks)
  16: 'GGAG'   // 3826-4080 bytes (16 chunks, ~4KB max)
} as const;

export const NUMBER_LENGTH_MOTIFS = {
  8: 'ATCC',   // 8 bits (1 byte)
  16: 'ATGG',  // 16 bits (2 bytes)
  32: 'ATGC',  // 32 bits (4 bytes)
  64: 'ATAA'   // 64 bits (8 bytes)
} as const;

export type TypeMotif = typeof TYPE_MOTIFS[keyof typeof TYPE_MOTIFS];
export type KeywordMotif = typeof KEYWORD_MOTIFS[keyof typeof KEYWORD_MOTIFS];
export type SymbolMotif = typeof SYMBOL_MOTIFS[keyof typeof SYMBOL_MOTIFS];

export function reverseMap<T extends Record<string, string>>(obj: T): Record<string, keyof T> {
  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => [value, key])
  ) as Record<string, keyof T>;
}

export const REVERSE_TYPE_MOTIFS = reverseMap(TYPE_MOTIFS);
export const REVERSE_KEYWORD_MOTIFS = reverseMap(KEYWORD_MOTIFS);
export const REVERSE_SYMBOL_MOTIFS = reverseMap(SYMBOL_MOTIFS);
export const REVERSE_VARIABLE_LENGTH_MOTIFS = reverseMap(VARIABLE_LENGTH_MOTIFS);
export const REVERSE_STRING_LENGTH_MOTIFS = reverseMap(STRING_LENGTH_MOTIFS);
export const REVERSE_COMPRESSED_STRING_MOTIFS = reverseMap(COMPRESSED_STRING_MOTIFS);
export const REVERSE_NUMBER_LENGTH_MOTIFS = reverseMap(NUMBER_LENGTH_MOTIFS);