// Simplified TypeScript to DNA encoder for web UI
// This is a basic implementation that demonstrates the concept

// Basic motifs from the project
const TYPE_MOTIFS = {
    KEYWORD: 'ACAC',
    VARIABLE: 'AGGA', 
    STRING: 'ATTG',
    NUMBER: 'ATTC',
    SYMBOL: 'ACCG',
    WHITESPACE: 'ACTA'
};

const KEYWORD_MOTIFS = {
    'let': 'AAAA',
    'const': 'AAAG',
    'var': 'AAAT',
    'function': 'AAGA',
    'return': 'AAGT',
    'if': 'AATA',
    'else': 'AATG',
    'for': 'AATT',
    'while': 'AGAA',
    'class': 'AGAG',
    'interface': 'AGAT',
    'type': 'AGCA',
    'import': 'AGCC',
    'export': 'AGCG',
    'async': 'AGCT',
    'await': 'AGGA'
};

const SYMBOL_MOTIFS = {
    '=': 'ATAA',
    ';': 'AAAT',
    '(': 'AATA', 
    ')': 'AATT',
    '{': 'ATAG',
    '}': 'ATAT',
    ':': 'AAAG',
    ',': 'ATAC',
    '.': 'ATCA',
    '+': 'ATCC',
    '-': 'ATCG',
    '*': 'ATCT',
    '/': 'ATGA'
};

const START_SEQUENCE = 'GAGGACACGGACGGTG'; // TypeScript original format

class SimpleTypeScriptToDNA {
    constructor() {
        this.isReady = true;
    }

    // Simple tokenizer that splits on common delimiters
    tokenize(code) {
        const tokens = [];
        let current = '';
        
        const delimiters = /([(){};:,=+\-*/\s])/;
        const parts = code.split(delimiters).filter(part => part.length > 0);
        
        for (const part of parts) {
            if (part.match(/\s/)) {
                if (part.trim().length === 0) {
                    tokens.push({ type: 'WHITESPACE', value: part });
                }
            } else if (KEYWORD_MOTIFS[part]) {
                tokens.push({ type: 'KEYWORD', value: part });
            } else if (SYMBOL_MOTIFS[part]) {
                tokens.push({ type: 'SYMBOL', value: part });
            } else if (part.match(/^\d+$/)) {
                tokens.push({ type: 'NUMBER', value: part });
            } else if (part.match(/^["'].*["']$/)) {
                tokens.push({ type: 'STRING', value: part });
            } else if (part.length > 0) {
                tokens.push({ type: 'VARIABLE', value: part });
            }
        }
        
        return tokens;
    }

    encode(typeScriptCode) {
        const tokens = this.tokenize(typeScriptCode);
        let dnaSequence = START_SEQUENCE;
        
        for (const token of tokens) {
            // Add type motif
            const typeMotif = TYPE_MOTIFS[token.type] || TYPE_MOTIFS.VARIABLE;
            
            // Add data motif
            let dataMotif;
            if (token.type === 'KEYWORD' && KEYWORD_MOTIFS[token.value]) {
                dataMotif = KEYWORD_MOTIFS[token.value];
            } else if (token.type === 'SYMBOL' && SYMBOL_MOTIFS[token.value]) {
                dataMotif = SYMBOL_MOTIFS[token.value];
            } else if (token.type === 'NUMBER') {
                // Simple number encoding (first 4 bases of hash)
                dataMotif = this.hashToMotif(token.value);
            } else if (token.type === 'STRING') {
                // Simple string encoding
                dataMotif = this.hashToMotif(token.value);
            } else {
                // Variable name encoding
                dataMotif = this.hashToMotif(token.value);
            }
            
            dnaSequence += typeMotif + dataMotif;
        }
        
        return {
            dnaSequence,
            validation: {
                isValid: true,
                warnings: [],
                errors: []
            }
        };
    }

    decode(dnaSequence) {
        if (!dnaSequence.startsWith(START_SEQUENCE)) {
            throw new Error('Invalid DNA sequence: missing start sequence');
        }
        
        const sequence = dnaSequence.slice(START_SEQUENCE.length);
        const tokens = [];
        
        // Parse in 8-base chunks (4 type + 4 data)
        for (let i = 0; i < sequence.length; i += 8) {
            const chunk = sequence.slice(i, i + 8);
            if (chunk.length === 8) {
                const typeMotif = chunk.slice(0, 4);
                const dataMotif = chunk.slice(4, 8);
                
                const tokenType = this.getTypeFromMotif(typeMotif);
                const tokenValue = this.getValueFromMotif(tokenType, dataMotif);
                
                tokens.push({ type: tokenType, value: tokenValue });
            }
        }
        
        // Reconstruct code
        let reconstructed = '';
        for (const token of tokens) {
            reconstructed += token.value;
        }
        
        return {
            typeScriptCode: reconstructed,
            validation: {
                isValid: true,
                warnings: [],
                errors: []
            }
        };
    }

    // Helper methods
    hashToMotif(value) {
        // Simple hash to 4-base motif
        let hash = 0;
        for (let i = 0; i < value.length; i++) {
            hash = ((hash << 5) - hash + value.charCodeAt(i)) & 0xffffffff;
        }
        
        const bases = ['A', 'T', 'G', 'C'];
        let motif = '';
        for (let i = 0; i < 4; i++) {
            motif += bases[Math.abs(hash) % 4];
            hash = Math.floor(hash / 4);
        }
        return motif;
    }

    getTypeFromMotif(motif) {
        for (const [type, typeMotif] of Object.entries(TYPE_MOTIFS)) {
            if (typeMotif === motif) {
                return type;
            }
        }
        return 'VARIABLE';
    }

    getValueFromMotif(type, motif) {
        if (type === 'KEYWORD') {
            for (const [keyword, keywordMotif] of Object.entries(KEYWORD_MOTIFS)) {
                if (keywordMotif === motif) {
                    return keyword;
                }
            }
        } else if (type === 'SYMBOL') {
            for (const [symbol, symbolMotif] of Object.entries(SYMBOL_MOTIFS)) {
                if (symbolMotif === motif) {
                    return symbol;
                }
            }
        }
        
        // For other types, return a placeholder based on the motif
        return `token_${motif}`;
    }

    // Identifier compression placeholder
    encodeWithIdentifierCompression(code) {
        // Simple compression: replace long variable names
        let compressed = code;
        const longVars = code.match(/\b[a-zA-Z_][a-zA-Z0-9_]{5,}\b/g) || [];
        const uniqueVars = [...new Set(longVars)];
        
        uniqueVars.forEach((longVar, index) => {
            const shortVar = `v${index}`;
            compressed = compressed.replace(new RegExp(`\\b${longVar}\\b`, 'g'), shortVar);
        });
        
        return this.encode(compressed);
    }
}

// Make available globally
window.SimpleTypeScriptToDNA = SimpleTypeScriptToDNA;