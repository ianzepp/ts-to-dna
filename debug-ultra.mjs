import { LossyCompressionPipeline } from './src/encoding/lossy-compressor.js';
import { WASMBytecodeCompressor } from './src/encoding/wasm-compressor.js';
import { WASMDNACompressor } from './src/encoding/wasm-dna-compressor.js';

try {
  console.log('🔍 Ultra Compression Debug');
  console.log('='.repeat(50));
  
  const input = 'function add(a,b){return a+b}';
  console.log('Input:', input);
  
  // Step 1: Generate WASM
  const lossy = LossyCompressionPipeline.compressForDNA(input);
  const wasm = WASMBytecodeCompressor.compressToWASM(lossy.minifiedJavaScript);
  console.log('\\nWASM DNA:', wasm.dnaSequence.length, 'bases');
  console.log('WASM DNA:', wasm.dnaSequence);
  
  // Step 2: Extract header and data
  const header = wasm.dnaSequence.substring(0, 16);
  const data = wasm.dnaSequence.substring(16);
  console.log('\\nHeader:', header, '(16 bases)');
  console.log('Data:', data, '(' + data.length + ' bases)');
  
  // Step 3: Compress
  console.log('\\n🗜️  Compressing...');
  const compressed = WASMDNACompressor.compressWASMDNA(wasm.dnaSequence);
  console.log('Compressed:', compressed.compressedWASMDNA.length, 'bases');
  console.log('Dictionary:', compressed.dictionary);
  console.log('Compressed sequence breakdown:');
  console.log('  Header (16):', compressed.compressedWASMDNA.substring(0, 16));
  console.log('  Checksum (16):', compressed.compressedWASMDNA.substring(16, 32));
  console.log('  Payload (rest):', compressed.compressedWASMDNA.substring(32, 72), '...');
  
  // Step 4: Decompress
  console.log('\\n📤 Decompressing...');
  const decompressed = WASMDNACompressor.decompressWASMDNA(compressed.compressedWASMDNA);
  console.log('Decompressed:', decompressed.originalWASMDNA.length, 'bases');
  console.log('Checksum valid:', decompressed.checksumValid);
  
  // Step 5: Compare
  console.log('\\n🔍 Comparison:');
  console.log('Original WASM DNA:   ', wasm.dnaSequence);
  console.log('Decompressed WASM DNA:', decompressed.originalWASMDNA);
  console.log('Match:', wasm.dnaSequence === decompressed.originalWASMDNA);
  
} catch (error) {
  console.error('Debug failed:', error.message);
  console.error(error.stack);
}