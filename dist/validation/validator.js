import { isValidDNASequence, calculateGCContent, findHomopolymers, ensureU32Alignment } from '../core/utils.js';
import { validationLogger } from '../core/logger.js';
export class DNAValidator {
    validateSequence(sequence) {
        const errors = [];
        const warnings = [];
        // Check u32 alignment
        if (sequence.length % 4 !== 0) {
            errors.push(`Sequence length ${sequence.length} is not divisible by 4 (u32 alignment required)`);
        }
        // Check for valid DNA bases
        if (!isValidDNASequence(sequence)) {
            errors.push('Sequence contains invalid bases (only A, C, G, T allowed)');
        }
        // Check for homopolymers (>3 consecutive same bases)
        const homopolymers = findHomopolymers(sequence);
        if (homopolymers.length > 0) {
            const homopolymerStrings = homopolymers.map(h => `${h.sequence} at position ${h.position}`);
            warnings.push(`Found ${homopolymers.length} homopolymer regions (>3 consecutive bases): ${homopolymerStrings.slice(0, 5).join(', ')}${homopolymers.length > 5 ? '...' : ''}`);
        }
        // Check GC content (should be 40-60% for biological safety)
        const gcContent = calculateGCContent(sequence);
        if (gcContent < 0.4 || gcContent > 0.6) {
            warnings.push(`GC content ${(gcContent * 100).toFixed(1)}% is outside optimal range (40-60%)`);
        }
        // Check sequence length for synthesis constraints
        if (sequence.length > 10000) {
            warnings.push(`Sequence length ${sequence.length} exceeds typical synthesis limit (10,000 bases)`);
        }
        return {
            isValid: errors.length === 0,
            errors,
            warnings
        };
    }
    fixHomopolymers(sequence) {
        // With our new start sequence (GAGGACAC), we don't have intentional homopolymers
        // So we can safely warn about any homopolymers but not fix them automatically
        // as fixing would break the encoding structure
        return sequence;
    }
    getAlternatives(base) {
        switch (base) {
            case 'A': return ['C', 'G', 'T'];
            case 'C': return ['A', 'G', 'T'];
            case 'G': return ['A', 'C', 'T'];
            case 'T': return ['A', 'C', 'G'];
            default: return ['A', 'C', 'G', 'T'];
        }
    }
    adjustGCContent(sequence, targetGC = 0.5) {
        const currentGC = calculateGCContent(sequence);
        if (Math.abs(currentGC - targetGC) < 0.05) {
            return sequence; // Already close enough
        }
        // This is a simplified approach - in practice, you'd want more sophisticated methods
        // that preserve the encoding while adjusting GC content
        validationLogger.warn('GC content adjustment not implemented - would require more complex motif design');
        return sequence;
    }
    ensureU32Alignment(sequence) {
        return ensureU32Alignment(sequence);
    }
}
//# sourceMappingURL=validator.js.map