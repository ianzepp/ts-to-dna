// Debug WASM decode
import { WASMBytecodeCompressor } from './src/encoding/wasm-compressor.js';
import { LossyCompressionPipeline } from './src/encoding/lossy-compressor.js';

try {
  const lossyResult = LossyCompressionPipeline.compressForDNA('function add(a,b){return a+b}');
  console.log('Minified JS:', lossyResult.minifiedJavaScript);
  
  const wasmResult = WASMBytecodeCompressor.compressToWASM(lossyResult.minifiedJavaScript);
  console.log('WASM Instructions Generated:', wasmResult.bytecodeInstructions.length);
  
  const decoded = WASMBytecodeCompressor.decompressFromDNA(wasmResult.dnaSequence);
  
  console.log('\n=== DECODED INSTRUCTIONS ===');
  decoded.instructions.forEach((inst, i) => {
    console.log(`${i+1}. ${inst.name} (${inst.operands}) - ${inst.description}`);
  });
  
  console.log('\n=== EXECUTABLE JS ===');
  console.log(decoded.executableJS);
  
} catch (error) {
  console.error('Debug failed:', error);
}