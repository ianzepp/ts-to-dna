import { KEYWORD_MOTIFS, SYMBOL_MOTIFS } from './src/core/motifs.js';

console.log('🔬 WebAssembly Bytecode vs Current Motifs Analysis');
console.log('='.repeat(60));

// WASM instruction categories and common opcodes
const wasmInstructions = {
  // Control flow (already have most)
  control: ['block', 'loop', 'if', 'else', 'end', 'br', 'br_if', 'br_table', 'return', 'call', 'call_indirect'],
  
  // Constants and variables  
  constants: ['i32.const', 'i64.const', 'f32.const', 'f64.const', 'local.get', 'local.set', 'local.tee', 'global.get', 'global.set'],
  
  // Arithmetic (some overlap)
  arithmetic: ['i32.add', 'i32.sub', 'i32.mul', 'i32.div_s', 'i32.div_u', 'i32.rem_s', 'i32.rem_u', 'i32.and', 'i32.or', 'i32.xor'],
  
  // Comparison (some overlap)
  comparison: ['i32.eq', 'i32.ne', 'i32.lt_s', 'i32.lt_u', 'i32.gt_s', 'i32.gt_u', 'i32.le_s', 'i32.le_u', 'i32.ge_s', 'i32.ge_u'],
  
  // Memory operations (new)
  memory: ['i32.load', 'i64.load', 'f32.load', 'f64.load', 'i32.store', 'i64.store', 'f32.store', 'f64.store', 'memory.size', 'memory.grow'],
  
  // Type conversion (new)
  conversion: ['i32.wrap_i64', 'i64.extend_i32_s', 'i64.extend_i32_u', 'f32.convert_i32_s', 'f32.convert_i64_s', 'f64.convert_i32_s']
};

console.log('🎯 Approach 1: Reuse Existing Motifs (Token-based)\n');

console.log('✅ Already Supported WASM Concepts:');
const supportedConcepts = [];
const missingSome = [];

// Check which WASM concepts we already support
Object.entries(wasmInstructions).forEach(([category, instructions]) => {
  console.log(`\n${category.toUpperCase()}:`);
  
  instructions.forEach(inst => {
    // Check if we have keywords/symbols that could represent this
    const baseInstruction = inst.split('.')[0]; // e.g., 'i32' from 'i32.add'
    const operation = inst.split('.')[1]; // e.g., 'add' from 'i32.add'
    
    let supported = false;
    let motif = '';
    
    // Check if base operation exists in our keywords/symbols
    if (operation && (KEYWORD_MOTIFS[operation] || SYMBOL_MOTIFS[operation])) {
      supported = true;
      motif = KEYWORD_MOTIFS[operation] || SYMBOL_MOTIFS[operation];
    } else if (KEYWORD_MOTIFS[inst] || SYMBOL_MOTIFS[inst]) {
      supported = true;
      motif = KEYWORD_MOTIFS[inst] || SYMBOL_MOTIFS[inst];
    }
    
    if (supported) {
      console.log(`   ✅ ${inst}: ${motif} (reuse existing)`);
      supportedConcepts.push(inst);
    } else {
      console.log(`   ❌ ${inst}: NEEDS NEW MOTIF`);
      missingSome.push(inst);
    }
  });
});

const totalInstructions = Object.values(wasmInstructions).flat().length;
console.log(`\n📊 Coverage: ${supportedConcepts.length}/${totalInstructions} (${((supportedConcepts.length / totalInstructions) * 100).toFixed(1)}%)`);

console.log(`\n🎯 Approach 2: Direct Bytecode Encoding (Binary-based)\n`);

console.log('🧬 WASM Binary Format Analysis:');
console.log('• WASM uses LEB128 variable-length integers');
console.log('• Opcodes are single bytes (0x00-0xFF = 256 opcodes)');
console.log('• Our motifs: 4 bases = 2 bits each = 8 bits = 1 byte = perfect match!');
console.log('• Could map each WASM byte directly to 2 DNA motifs');

console.log(`\n✅ Direct Binary Mapping:`)
console.log('   WASM byte: 0x20 (local.get) → DNA: ATAA AAAA (2 motifs)');
console.log('   WASM byte: 0x6A (i32.add)   → DNA: ATTT AACA (2 motifs)');
console.log('   WASM byte: 0x41 (i32.const) → DNA: ATAT AAAC (2 motifs)');

console.log(`\n📏 Size Comparison:`);
console.log('   Token-based: Need ~100-200 new motifs for WASM instructions');
console.log('   Binary-based: Reuse existing motifs, 2 motifs per byte');
console.log('   Available motifs: ~116 remaining');

console.log(`\n🎯 RECOMMENDATION:`);
console.log('📦 Binary approach is superior:');
console.log('✅ No new motifs needed - reuse existing infrastructure');
console.log('✅ Direct byte-to-DNA mapping (1 byte = 2 motifs = 8 bases)');  
console.log('✅ Handles any WASM bytecode without vocabulary limits');
console.log('✅ Simpler implementation - just binary encoding');

const currentMotifs = Object.keys(KEYWORD_MOTIFS).length + Object.keys(SYMBOL_MOTIFS).length;
console.log(`\n📊 Current motif usage: ${currentMotifs}/252 available`);
console.log(`📦 Binary WASM: Uses existing motifs, no new vocabulary needed`);
console.log(`🚀 Ready to implement: JS → WASM → Binary → DNA pipeline!`);