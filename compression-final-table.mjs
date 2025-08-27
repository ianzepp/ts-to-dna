#!/usr/bin/env node
/**
 * Final Compression Comparison Table - Using test cases that work across all levels
 */

import { execSync } from 'child_process';

// Carefully chosen test cases that work with all compression levels
const testCases = [
  {
    name: "Simple Function",
    code: "function add(a: number, b: number) { return a + b; }",
    category: "Basic Math"
  },
  {
    name: "Variables",
    code: "let x = 42; const y = 'hello'; x = y.length;", 
    category: "Variables"
  },
  {
    name: "JSON Data",
    code: 'const data = {"id": 123, "name": "test", "active": true};',
    category: "JSON"
  },
  {
    name: "Class Simple",
    code: "class User { name: string; getName() { return this.name; } }",
    category: "OOP" 
  }
];

async function runSingleTest(code, command) {
  try {
    const output = execSync(command, {
      encoding: 'utf8',
      timeout: 10000,
      maxBuffer: 1024 * 1024
    });

    // Parse DNA length
    const dnaMatch = output.match(/Length: (\d+) bases|DNA length: (\d+) bases/);
    const dnaLength = dnaMatch ? parseInt(dnaMatch[1] || dnaMatch[2]) : 0;

    // Parse compression percentage
    const compressionMatch = output.match(/Total reduction: \d+ chars \((\d+\.?\d*)%\)|reduction: (\d+\.?\d*)%/);
    const reductionPercent = compressionMatch ? parseFloat(compressionMatch[1] || compressionMatch[2]) : 0;

    return {
      dnaLength,
      reductionPercent,
      success: true
    };
  } catch (error) {
    return {
      dnaLength: 0,
      reductionPercent: 0,
      success: false,
      error: error.message.includes('Variable name too long') ? 'TOO_LONG' : 'ERROR'
    };
  }
}

async function generateTable() {
  console.log('🧬 TypeScript-to-DNA Compression Comparison');
  console.log('=' .repeat(80));
  console.log('| Test Case      | Original | Basic    | +Identifier | +Lossy   | +WASM    |');
  console.log('|----------------|----------|----------|-------------|----------|----------|');

  const results = [];

  for (const testCase of testCases) {
    const original = testCase.code.length;
    
    // Test each compression level
    const basic = await runSingleTest(testCase.code, `npm run dev encode "${testCase.code}"`);
    const identifier = await runSingleTest(testCase.code, `npm run dev encode "${testCase.code}" -- --compress-identifiers`);
    const lossy = await runSingleTest(testCase.code, `npm run dev lossy "${testCase.code}"`);
    const wasm = await runSingleTest(testCase.code, `npm run dev wasm "${testCase.code}"`);

    results.push({ testCase, original, basic, identifier, lossy, wasm });

    // Format row
    const name = testCase.name.substring(0, 14).padEnd(14);
    const orig = `${original}`.padStart(8);
    
    const basicStr = basic.success ? `${basic.dnaLength}b (${basic.reductionPercent.toFixed(0)}%)`.padStart(8) : 'ERROR'.padStart(8);
    const identStr = identifier.success ? `${identifier.dnaLength}b (${identifier.reductionPercent.toFixed(0)}%)`.padStart(11) : 'ERROR'.padStart(11);
    const lossyStr = lossy.success ? `${lossy.dnaLength}b (${lossy.reductionPercent.toFixed(0)}%)`.padStart(8) : 'ERROR'.padStart(8);
    const wasmStr = wasm.success ? `${wasm.dnaLength}b (${wasm.reductionPercent.toFixed(0)}%)`.padStart(8) : 'ERROR'.padStart(8);

    console.log(`| ${name} | ${orig} | ${basicStr} | ${identStr} | ${lossyStr} | ${wasmStr} |`);
  }

  console.log('|----------------|----------|----------|-------------|----------|----------|');

  // Summary statistics
  const successfulTests = results.filter(r => r.basic.success && r.identifier.success && r.lossy.success && r.wasm.success);
  
  if (successfulTests.length > 0) {
    console.log('\n📊 SUMMARY STATISTICS:');
    console.log(`✅ Tests completed successfully: ${successfulTests.length}/${results.length}`);
    
    if (successfulTests.length > 0) {
      const avgBasicReduction = successfulTests.reduce((sum, r) => sum + r.basic.reductionPercent, 0) / successfulTests.length;
      const avgIdentReduction = successfulTests.reduce((sum, r) => sum + r.identifier.reductionPercent, 0) / successfulTests.length;
      const avgLossyReduction = successfulTests.reduce((sum, r) => sum + r.lossy.reductionPercent, 0) / successfulTests.length;
      const avgWasmReduction = successfulTests.reduce((sum, r) => sum + r.wasm.reductionPercent, 0) / successfulTests.length;

      console.log(`📈 Average compression rates:`);
      console.log(`   • Basic encoding: ${avgBasicReduction.toFixed(1)}% reduction`);
      console.log(`   • +Identifier compression: ${avgIdentReduction.toFixed(1)}% reduction`);
      console.log(`   • +Lossy pipeline: ${avgLossyReduction.toFixed(1)}% reduction`);
      console.log(`   • +WASM bytecode: ${avgWasmReduction.toFixed(1)}% reduction`);
    }
  }

  console.log('\n🏆 COMPRESSION PROGRESSION:');
  console.log('TypeScript → Basic DNA → +Identifiers → +Lossy → +WASM → Ultimate Compression');
  console.log('   (Type-safe) → (Long names) → (Minified) → (Bytecode) → (Maximum efficiency)');

  return results;
}

generateTable().catch(console.error);