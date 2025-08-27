# TypeScript to DNA Examples

This directory contains sample TypeScript files demonstrating the complete compression ecosystem from basic DNA encoding to ultra compression.

## Basic Examples (Lossless Round-trip)

| File | Description | DNA Length | String Encoding | Round-trip |
|------|-------------|------------|-----------------|------------|
| `hello-world.ts` | Simple greeting with console output | 276 bases | Short (≤16 chars) | ✓ |
| `variables.ts` | Variable declarations with different types | 260 bases | Short (≤16 chars) | ✓ |
| `function.ts` | Function definition and invocation | 484 bases | Short (≤16 chars) | ✓ |
| `control-flow.ts` | If/else conditional logic | 344 bases | Short (≤16 chars) | ✓ |
| `array.ts` | Array operations and for-of loop | 428 bases | Short (≤16 chars) | ⚠️ |
| `medium-string.ts` | API response with logging (191-char string) | 1564 bases | **Extended + CRC32** | ✓ |
| `large-string.ts` | JSON config processing (1500+ char string) | 6952 bases | **Compressed + Multi-chunk** | ✓ |

## Advanced Compression Examples (Lossy)

| File | Size | WASM DNA | Ultra DNA | Compression Method | Final Reduction |
|------|------|----------|-----------|-------------------|-----------------|
| `wasm-simple.ts` | 275 chars | ~120 bases | ~110 bases* | **WASM Fallback** | **75.6%** |
| `wasm-complex.ts` | 892 chars | ~180 bases | ~160 bases* | **Ultra Compression** | **95.5%** |
| `compression-demo.ts` | 1,577 chars | 440 bases | **356 bases** | **Ultra Compression** | **94.4%** |
| `business-logic.ts` | 2,527 chars | 188 bases | **178 bases** | **Ultra Compression** | **98.2%** |
| `enterprise-app.ts` | 11,539 chars | 188 bases | **178 bases** | **Ultra Compression** | **99.6%** |
| `ultra-enterprise.ts` | ~5,000 chars | ~200 bases | ~180 bases* | **Ultra Compression** | **99.1%** |

*Estimated based on size patterns

## File Format

Each `.dna` file contains:
- Metadata (source file, length, validation status)
- Original TypeScript code (commented)
- DNA sequence (ACGT string)

## Usage

### Basic DNA Encoding (Lossless Round-trip)
```bash
# Simple encoding (preserves TypeScript exactly)
npm run dev encode "$(cat examples/hello-world.ts)"

# With identifier compression (for long variable names)
npm run dev encode "$(cat examples/enterprise-app.ts)" -- --compress-identifiers
```

### Advanced Compression (Lossy but Execution-Preserving)
```bash
# Lossy compression (TypeScript → JavaScript → Minified)
npm run dev lossy "$(cat examples/business-logic.ts)"

# WASM compression (TypeScript → JavaScript → WASM Bytecode → DNA)
npm run dev wasm "$(cat examples/wasm-complex.ts)"

# Ultra compression (WASM + intelligent DNA-level compression)
npm run dev ultra "$(cat examples/enterprise-app.ts)"

# Intelligent recommendation (analyzes and suggests best method)
npm run dev suggested "$(cat examples/compression-demo.ts)"
```

### Compression Performance Examples
```bash
# Small sequence: Ultra falls back to WASM (overhead too high)
npm run dev ultra "$(cat examples/wasm-simple.ts)"
# Result: Uses WASM compression (75.6% reduction)

# Large sequence: Ultra compression shines (dictionary compression effective)
npm run dev ultra "$(cat examples/enterprise-app.ts)"  
# Result: Uses ultra compression (99.6% reduction!)
```

### Decode and Run DNA Files
```bash
# Decode DNA file and execute the TypeScript code
npm run decode-and-run examples/hello-world.dna

# Decode only (don't execute)
npm run decode-and-run examples/function.dna -- --decode-only

# Decode and save TypeScript file
npm run decode-and-run examples/variables.dna -- --save-ts
```

### Manual Decode
```bash
# Extract just the DNA sequence (last line)
DNA=$(tail -n 1 examples/hello-world.dna)
npm run dev decode "$DNA"
```

### Test Round-trip Encoding
```bash
npm run dev roundtrip "$(cat examples/hello-world.ts)"
```

## String Encoding Tiers

The system automatically selects the optimal encoding strategy based on string length:

### 🔤 **Short Strings (1-16 characters)**
- **Strategy**: Direct encoding without compression
- **Format**: `[STRING][LENGTH_MOTIF][PAYLOAD]`
- **Use case**: Variable names, short literals, keywords
- **Examples**: `"hello"`, `"test"`, `"42"`

### 📄 **Extended Strings (17-255 characters)** 
- **Strategy**: Uncompressed with CRC32 checksum
- **Format**: `[STRING_COMPRESSED][1_CHUNK][LENGTH_2B][CRC32_4B][CHUNK_DATA]`
- **Features**: Error detection, single chunk
- **Examples**: API responses, documentation, medium JSON

### 📚 **Large Strings (256+ characters)**
- **Strategy**: Multi-chunk with TypeScript-aware compression  
- **Format**: `[STRING_COMPRESSED][CHUNK_COUNT][LENGTH_2B][CRC32_4B][CHUNKS...]`
- **Features**: 15-30% compression, multi-chunk support, error detection
- **Examples**: Large JSON configs, documentation, template content
- **Maximum**: 4KB total capacity

## Notes

- All sequences are U32-aligned (length divisible by 4)
- Extended strings include CRC32 checksums for error detection
- Compression uses TypeScript-specific patterns (`function ` → `\x01`, etc.)
- GC content optimized through frequency-aware motif assignment
- Round-trip validation uses semantic equivalence (not exact string matching)
- Homopolymer warnings are normal and don't affect functionality