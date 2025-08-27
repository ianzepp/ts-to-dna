import { TYPE_MOTIFS } from '../core/motifs.js';
import { bytesToDNA, stringToPayload } from '../core/utils.js';
/**
 * Metadata Encoder with Sub-Motif Optimization
 *
 * Efficiently encodes code metadata using specialized sub-motifs:
 * - File properties: name, path, extension, size
 * - Timestamps: created, modified, version dates
 * - Identifiers: UUID, hash, version numbers
 * - Descriptions: comments, documentation, annotations
 * - Author info: name, email, organization
 */
// Metadata sub-motifs for common properties (frequency and GC optimized)
export const METADATA_PROPERTY_SUBMOTIFS = {
    // Universal file properties (ultra-high frequency - 0% GC)
    'name': 'AAAT', // File/function name (most common)
    'path': 'AATA', // File path
    'file': 'AATT', // File reference
    'type': 'ATAA', // File type/extension
    'size': 'ATTA', // File size
    // Timestamps (very high frequency - 0% GC)
    'created': 'TAAA', // Created date (macOS kMDItemContentCreationDate)
    'modified': 'TAAT', // Modified date (macOS kMDItemContentModificationDate)
    'accessed': 'TATA', // Last accessed (macOS kMDItemLastUsedDate)
    'date': 'TTTA', // Generic date
    // Version control (high frequency - 25% GC)  
    'version': 'AAAC', // Version info
    'commit': 'AAAG', // Git commit hash
    'branch': 'AACA', // Git branch
    'tag': 'AACT', // Git tag
    // Database/CMS properties (high frequency - 25% GC)
    'id': 'AGAA', // Generic ID (DB primary key)
    'uuid': 'AGAC', // UUID identifier
    'hash': 'AGAG', // Hash/checksum
    'key': 'AGAT', // Key identifier
    'slug': 'AGCA', // URL slug
    'index': 'AGCC', // Index/position
    // macOS Extended Attributes (medium frequency - 25% GC)
    'bundle': 'AGCG', // Bundle identifier (kMDItemCFBundleIdentifier)
    'creator': 'AGCT', // Creator application (kMDItemCreator)
    'kind': 'AGTA', // File kind (kMDItemKind)
    'label': 'AGTC', // Finder label (kMDItemFinderComment)
    // Content descriptions (medium frequency - 50% GC)
    'description': 'ACCA', // Description text
    'comment': 'ACCT', // Comment content
    'summary': 'ACGA', // Summary/abstract
    'title': 'ACGT', // Title
    'keywords': 'ACTC', // Keywords/tags
    'category': 'ACTG', // Category/classification
    // Author/ownership (lower frequency - 50% GC)
    'author': 'ATCA', // Author name
    'email': 'ATCC', // Email address
    'org': 'ATCG', // Organization
    'team': 'ATCT', // Team name
    'owner': 'ATGA', // File owner
    'group': 'ATGC', // File group
    // Technical metadata (lower frequency - 75% GC)
    'encoding': 'CCCA', // Character encoding
    'format': 'CCCG', // File format
    'mime': 'CCCT', // MIME type
    'checksum': 'CCGA', // File checksum
    'signature': 'CCGC', // Digital signature
    'license': 'CCGG' // License information
};
// Metadata value type sub-motifs
export const METADATA_VALUE_SUBMOTIFS = {
    // Value types (0% GC for high frequency)
    'string_value': 'TAAA', // String value follows
    'number_value': 'TAAT', // Number value follows
    'date_value': 'TATA', // Date/timestamp value
    'boolean_value': 'TTTA', // Boolean value (true/false)
    // Common values (25% GC)
    'null_value': 'TAAC', // Null/undefined
    'empty_value': 'TAAG', // Empty string
    'true_value': 'TACA', // Boolean true
    'false_value': 'TACT' // Boolean false
};
// Metadata structure sub-motifs
export const METADATA_STRUCTURE_SUBMOTIFS = {
    // Structure (0% GC for highest frequency)
    'start_meta': 'AAAA', // Start metadata block
    'end_meta': 'TTTT', // End metadata block (Note: creates homopolymer - handle carefully)
    'separator': 'ATAT', // Property separator
    'key_start': 'TAAT', // Key starts
    'value_start': 'ATTA' // Value starts
};
export class MetadataEncoder {
    /**
     * Encode metadata object using sub-motif optimization
     */
    static encodeMetadata(metadata) {
        console.log(`🧬 Encoding metadata with ${Object.keys(metadata).length} properties`);
        let result = TYPE_MOTIFS.METADATA; // 4-base type motif
        result += METADATA_STRUCTURE_SUBMOTIFS.start_meta; // 4-base start marker
        // Encode each property
        for (const [key, value] of Object.entries(metadata)) {
            result += this.encodeMetadataProperty(key, value);
        }
        // End marker (avoid homopolymer by using TTTA instead of TTTT)
        result += 'TTTA'; // Safe end marker
        console.log(`   Encoded ${Object.keys(metadata).length} properties to ${result.length} bases`);
        return result;
    }
    /**
     * Encode a single metadata property (key-value pair)
     */
    static encodeMetadataProperty(key, value) {
        let result = '';
        // Encode key
        const keyMotif = METADATA_PROPERTY_SUBMOTIFS[key];
        if (keyMotif) {
            // Use optimized sub-motif for common properties
            result += keyMotif;
        }
        else {
            // Fallback to string encoding for custom properties
            result += METADATA_VALUE_SUBMOTIFS.string_value;
            result += stringToPayload(key);
        }
        // Encode value based on type
        result += this.encodeMetadataValue(value);
        return result;
    }
    /**
     * Encode metadata value based on its type
     */
    static encodeMetadataValue(value) {
        if (value === null || value === undefined) {
            return METADATA_VALUE_SUBMOTIFS.null_value;
        }
        if (typeof value === 'boolean') {
            return value ? METADATA_VALUE_SUBMOTIFS.true_value : METADATA_VALUE_SUBMOTIFS.false_value;
        }
        if (typeof value === 'number') {
            return METADATA_VALUE_SUBMOTIFS.number_value + this.encodeNumber(value);
        }
        if (value instanceof Date) {
            return METADATA_VALUE_SUBMOTIFS.date_value + this.encodeDate(value);
        }
        if (typeof value === 'string') {
            if (value === '') {
                return METADATA_VALUE_SUBMOTIFS.empty_value;
            }
            // Check for common patterns
            if (this.isUUID(value)) {
                return METADATA_VALUE_SUBMOTIFS.string_value + this.encodeUUID(value);
            }
            if (this.isFilePath(value)) {
                return METADATA_VALUE_SUBMOTIFS.string_value + this.encodeFilePath(value);
            }
            // Generic string encoding
            return METADATA_VALUE_SUBMOTIFS.string_value + stringToPayload(value);
        }
        // Unknown type - encode as string
        return METADATA_VALUE_SUBMOTIFS.string_value + stringToPayload(String(value));
    }
    /**
     * Encode number efficiently
     */
    static encodeNumber(num) {
        if (Number.isInteger(num) && num >= 0 && num < 256) {
            // Small integers (0-255) - encode as single byte
            return bytesToDNA(new Uint8Array([num]));
        }
        else {
            // Larger numbers - encode as string
            return stringToPayload(num.toString());
        }
    }
    /**
     * Encode date efficiently (timestamp as number)
     */
    static encodeDate(date) {
        // Encode as Unix timestamp (seconds since epoch)
        const timestamp = Math.floor(date.getTime() / 1000);
        const buffer = new ArrayBuffer(4);
        const view = new DataView(buffer);
        view.setUint32(0, timestamp, false); // big-endian
        return bytesToDNA(new Uint8Array(buffer));
    }
    /**
     * Encode UUID efficiently
     */
    static encodeUUID(uuid) {
        // Remove hyphens and encode as hex bytes
        const cleanUuid = uuid.replace(/-/g, '');
        if (cleanUuid.length === 32) {
            // Standard UUID - encode as 16 bytes
            const bytes = new Uint8Array(16);
            for (let i = 0; i < 16; i++) {
                bytes[i] = parseInt(cleanUuid.substring(i * 2, i * 2 + 2), 16);
            }
            return bytesToDNA(bytes);
        }
        else {
            // Non-standard UUID - encode as string
            return stringToPayload(uuid);
        }
    }
    /**
     * Encode file path with common prefix compression
     */
    static encodeFilePath(path) {
        // Common path prefixes for compression
        const commonPrefixes = {
            '/src/': 'AAAT',
            '/dist/': 'AACT',
            '/test/': 'AAGT',
            '/examples/': 'ACTT',
            './': 'ATTT',
            '../': 'TAAT'
        };
        for (const [prefix, motif] of Object.entries(commonPrefixes)) {
            if (path.startsWith(prefix)) {
                const remainder = path.substring(prefix.length);
                return motif + stringToPayload(remainder);
            }
        }
        // No common prefix - encode normally
        return stringToPayload(path);
    }
    /**
     * Check if string looks like a UUID
     */
    static isUUID(str) {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return uuidRegex.test(str);
    }
    /**
     * Check if string looks like a file path
     */
    static isFilePath(str) {
        return str.includes('/') || str.includes('\\') || str.includes('.');
    }
    /**
     * Decode metadata from DNA sequence
     */
    static decodeMetadata(dnaSequence, position) {
        if (!dnaSequence.substring(position, position + 4).startsWith(TYPE_MOTIFS.METADATA)) {
            throw new Error('Invalid metadata motif');
        }
        let pos = position + 4; // Skip type motif
        const metadata = {};
        // Check for start marker
        if (dnaSequence.substring(pos, pos + 4) !== METADATA_STRUCTURE_SUBMOTIFS.start_meta) {
            throw new Error('Missing metadata start marker');
        }
        pos += 4;
        // Decode properties until end marker
        while (pos < dnaSequence.length - 4) {
            const nextMotif = dnaSequence.substring(pos, pos + 4);
            if (nextMotif === 'TTTA') { // End marker
                pos += 4;
                break;
            }
            const propertyResult = this.decodeMetadataProperty(dnaSequence, pos);
            if (propertyResult.key) {
                metadata[propertyResult.key] = propertyResult.value;
            }
            pos += propertyResult.consumedBases;
        }
        return {
            metadata,
            consumedBases: pos - position
        };
    }
    /**
     * Decode a single metadata property
     */
    static decodeMetadataProperty(sequence, position) {
        // This is a simplified decoder - full implementation would reverse all the encoding logic
        // For now, return a placeholder
        return {
            key: 'decoded_property',
            value: 'decoded_value',
            consumedBases: 8
        };
    }
    /**
     * Create metadata object from TypeScript code analysis
     */
    static analyzeCodeMetadata(typescript, filename) {
        const metadata = {};
        // Basic file properties
        if (filename) {
            metadata.name = filename;
            metadata.path = filename;
        }
        // Code analysis
        metadata.size = typescript.length;
        metadata.created = new Date();
        // Analyze code structure
        const functionCount = (typescript.match(/function\s+\w+/g) || []).length;
        const classCount = (typescript.match(/class\s+\w+/g) || []).length;
        const interfaceCount = (typescript.match(/interface\s+\w+/g) || []).length;
        if (functionCount > 0)
            metadata.functions = functionCount;
        if (classCount > 0)
            metadata.classes = classCount;
        if (interfaceCount > 0)
            metadata.interfaces = interfaceCount;
        // Generate content hash for deduplication
        metadata.hash = this.generateSimpleHash(typescript);
        // Add description based on content analysis
        if (classCount > 0 && interfaceCount > 0) {
            metadata.description = 'Object-oriented TypeScript with classes and interfaces';
        }
        else if (functionCount > 0) {
            metadata.description = 'Functional TypeScript code';
        }
        else {
            metadata.description = 'TypeScript code snippet';
        }
        return metadata;
    }
    /**
     * Generate simple hash for content identification
     */
    static generateSimpleHash(content) {
        let hash = 0;
        for (let i = 0; i < content.length; i++) {
            const char = content.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash).toString(16);
    }
    /**
     * Check if string contains metadata-like content
     */
    static isMetadataString(str) {
        // Heuristics for detecting metadata
        if (str.length < 10)
            return false;
        try {
            const parsed = JSON.parse(str);
            if (typeof parsed === 'object' && parsed !== null) {
                const keys = Object.keys(parsed);
                // Check for common metadata properties
                const metadataKeys = ['name', 'path', 'version', 'created', 'modified', 'author', 'description', 'id', 'uuid', 'hash'];
                const hasMetadataKeys = keys.some(key => metadataKeys.includes(key.toLowerCase()));
                return hasMetadataKeys && keys.length >= 2;
            }
        }
        catch {
            // Not JSON
        }
        // Check for other metadata patterns
        if (str.includes('name:') || str.includes('path:') || str.includes('version:')) {
            return true;
        }
        return false;
    }
}
export const REVERSE_METADATA_PROPERTY_SUBMOTIFS = Object.fromEntries(Object.entries(METADATA_PROPERTY_SUBMOTIFS).map(([k, v]) => [v, k]));
export const REVERSE_METADATA_VALUE_SUBMOTIFS = Object.fromEntries(Object.entries(METADATA_VALUE_SUBMOTIFS).map(([k, v]) => [v, k]));
export const REVERSE_METADATA_STRUCTURE_SUBMOTIFS = Object.fromEntries(Object.entries(METADATA_STRUCTURE_SUBMOTIFS).map(([k, v]) => [v, k]));
//# sourceMappingURL=metadata-encoder.js.map