/**
 * DNA meta-compression system with multiple algorithms
 */
export class DNAMetaCompressor {
    /**
     * Compress DNA sequence using optimal algorithm
     */
    static compressDNA(dnaSequence) {
        // Analyze sequence to choose best compression method
        const analysis = this.analyzeDNAPatterns(dnaSequence);
        // Try different compression methods
        const methods = [
            this.dictionaryCompress(dnaSequence, analysis),
            this.runLengthCompress(dnaSequence),
            this.hybridCompress(dnaSequence, analysis)
        ];
        // Choose the best result
        const bestResult = methods.reduce((best, current) => current.compressionRatio < best.compressionRatio ? current : best);
        return bestResult;
    }
    /**
     * Dictionary compression targeting frequent motif patterns
     */
    static dictionaryCompress(dnaSequence, analysis) {
        if (!analysis)
            analysis = this.analyzeDNAPatterns(dnaSequence);
        // Build dictionary of frequent motifs (appears 5+ times)
        const dictionary = {
            motifMappings: {},
            patternMappings: {},
            statistics: { totalReferences: 0, spaceSaved: 0, compressionEfficiency: 0 }
        };
        // Use short DNA codes for references (avoid homopolymers)
        const referenceCodes = [
            'AC', 'AG', 'AT', 'CA', 'CG', 'CT', 'GA', 'GC', 'GT', 'TA', 'TC', 'TG', // 2-base references
            'ACA', 'ACG', 'ACT', 'AGA', 'AGC', 'AGT', 'ATA', 'ATC', 'ATG' // 3-base references if needed
        ];
        let referenceIndex = 0;
        let compressedDNA = dnaSequence;
        let totalSavings = 0;
        // Target highly frequent motifs first (like ACAA)
        const frequentMotifs = analysis.motifFrequency
            .filter(item => item.count >= 5 && item.motif.length === 4)
            .sort((a, b) => b.count - a.count)
            .slice(0, 10); // Top 10 most frequent
        for (const { motif, count } of frequentMotifs) {
            if (referenceIndex >= referenceCodes.length)
                break;
            const reference = referenceCodes[referenceIndex++];
            dictionary.motifMappings[motif] = reference;
            // Replace all occurrences (except first one which establishes the dictionary)
            const regex = new RegExp(motif, 'g');
            const replacements = compressedDNA.match(regex)?.length || 0;
            if (replacements > 1) {
                // Keep first occurrence, replace rest with reference
                let firstReplacement = true;
                compressedDNA = compressedDNA.replace(regex, (match) => {
                    if (firstReplacement) {
                        firstReplacement = false;
                        return match; // Keep first occurrence for dictionary
                    }
                    return reference; // Replace with short reference
                });
                const spaceSaved = (motif.length - reference.length) * (replacements - 1);
                totalSavings += spaceSaved;
                dictionary.statistics.totalReferences += replacements - 1;
            }
        }
        // Build compression header with dictionary
        const dictionaryData = this.encodeDictionary(dictionary);
        const compressedWithHeader = this.buildCompressionHeader('DICT') + dictionaryData + compressedDNA;
        dictionary.statistics.spaceSaved = totalSavings;
        dictionary.statistics.compressionEfficiency = totalSavings / dnaSequence.length;
        return {
            originalDNA: dnaSequence,
            compressedDNA: compressedWithHeader,
            compressionMethod: 'Dictionary Compression',
            compressionRatio: compressedWithHeader.length / dnaSequence.length,
            dictionary,
            metadata: {
                originalLength: dnaSequence.length,
                compressedLength: compressedWithHeader.length,
                compressionMethod: 'Dictionary',
                dictionarySize: dictionaryData.length,
                biologicalSafety: {
                    homopolymersCreated: this.checkHomopolymers(compressedWithHeader),
                    gcContentChange: this.calculateGCChange(dnaSequence, compressedWithHeader)
                }
            }
        };
    }
    /**
     * Run-length encoding for homopolymer compression
     */
    static runLengthCompress(dnaSequence) {
        const compressionHeader = this.buildCompressionHeader('RLE_');
        // Encode runs of 3+ identical bases
        let compressedDNA = dnaSequence.replace(/([ACGT])\1{2,}/g, (match, base) => {
            const length = match.length;
            if (length <= 9) {
                return base + length.toString(); // A4, C6, etc.
            }
            else {
                // For longer runs, use multiple digits
                return base + 'X' + length.toString(); // AX12 for very long runs
            }
        });
        const compressedWithHeader = compressionHeader + compressedDNA;
        return {
            originalDNA: dnaSequence,
            compressedDNA: compressedWithHeader,
            compressionMethod: 'Run-Length Encoding',
            compressionRatio: compressedWithHeader.length / dnaSequence.length,
            metadata: {
                originalLength: dnaSequence.length,
                compressedLength: compressedWithHeader.length,
                compressionMethod: 'RLE',
                dictionarySize: 0,
                biologicalSafety: {
                    homopolymersCreated: this.checkHomopolymers(compressedWithHeader),
                    gcContentChange: this.calculateGCChange(dnaSequence, compressedWithHeader)
                }
            }
        };
    }
    /**
     * Hybrid compression combining multiple approaches
     */
    static hybridCompress(dnaSequence, analysis) {
        if (!analysis)
            analysis = this.analyzeDNAPatterns(dnaSequence);
        // Apply dictionary compression first
        const dictResult = this.dictionaryCompress(dnaSequence, analysis);
        // Then apply run-length encoding to the result
        const rleResult = this.runLengthCompress(dictResult.compressedDNA);
        const compressionHeader = this.buildCompressionHeader('HYBR');
        const finalCompressed = compressionHeader + rleResult.compressedDNA;
        return {
            originalDNA: dnaSequence,
            compressedDNA: finalCompressed,
            compressionMethod: 'Hybrid (Dictionary + RLE)',
            compressionRatio: finalCompressed.length / dnaSequence.length,
            dictionary: dictResult.dictionary,
            metadata: {
                originalLength: dnaSequence.length,
                compressedLength: finalCompressed.length,
                compressionMethod: 'Hybrid',
                dictionarySize: dictResult.dictionary ? Object.keys(dictResult.dictionary.motifMappings).length : 0,
                biologicalSafety: {
                    homopolymersCreated: this.checkHomopolymers(finalCompressed),
                    gcContentChange: this.calculateGCChange(dnaSequence, finalCompressed)
                }
            }
        };
    }
    /**
     * Decompress DNA sequence back to original
     */
    static decompressDNA(compressedDNA) {
        // Extract compression method from header
        const method = compressedDNA.substring(0, 4);
        const payload = compressedDNA.substring(4);
        switch (method) {
            case 'DICT':
                return this.decompressDictionary(payload);
            case 'RLE_':
                return this.decompressRunLength(payload);
            case 'HYBR':
                return this.decompressHybrid(payload);
            default:
                throw new Error(`Unknown compression method: ${method}`);
        }
    }
    // Helper methods
    static analyzeDNAPatterns(dnaSequence) {
        const motifCounts = {};
        for (let i = 0; i < dnaSequence.length - 3; i += 4) {
            const motif = dnaSequence.substring(i, i + 4);
            motifCounts[motif] = (motifCounts[motif] || 0) + 1;
        }
        const motifFrequency = Object.entries(motifCounts)
            .map(([motif, count]) => ({ motif, count: count }))
            .sort((a, b) => b.count - a.count);
        return { motifFrequency };
    }
    static buildCompressionHeader(method) {
        // 4-base compression method identifier
        return method;
    }
    static encodeDictionary(dictionary) {
        // Encode dictionary as DNA (simplified for demo)
        let encoded = '';
        for (const [motif, reference] of Object.entries(dictionary.motifMappings)) {
            encoded += motif + reference;
        }
        return encoded;
    }
    static checkHomopolymers(sequence) {
        return /([ACGT])\1{3,}/.test(sequence);
    }
    static calculateGCChange(original, compressed) {
        const originalGC = (original.match(/[GC]/g) || []).length / original.length;
        const compressedGC = (compressed.match(/[GC]/g) || []).length / compressed.length;
        return compressedGC - originalGC;
    }
    static decompressDictionary(payload) {
        // Simplified decompression for demo
        return payload; // Would implement full dictionary restoration
    }
    static decompressRunLength(payload) {
        // Simplified decompression for demo  
        return payload; // Would implement RLE expansion
    }
    static decompressHybrid(payload) {
        // Simplified decompression for demo
        return payload; // Would implement hybrid decompression
    }
}
//# sourceMappingURL=dna-meta-compressor.js.map