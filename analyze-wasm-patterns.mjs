#!/usr/bin/env node
/**
 * Analyze WASM→DNA sequences for repetition patterns and compression opportunities
 */

import { execSync } from 'child_process';

// Test cases to generate WASM sequences for analysis
const wasmTestCases = [
  "function add(a, b) { return a + b; }",
  "function multiply(x, y) { return x * y; }",
  "function subtract(a, b) { return a - b; }",
  "function divide(x, y) { return x / y; }",
  "function calculate(a, b, c) { return a + b * c; }",
  "function test() { return 42; }",
  "function identity(x) { return x; }",
  "function addTen(x) { return x + 10; }",
  "function square(n) { return n * n; }",
  "function isEven(n) { return n % 2 === 0; }"
];

function extractDNASequence(wasmOutput) {
  const match = wasmOutput.match(/Final DNA Sequence:\s+([ACGT]+)/);
  return match ? match[1] : null;
}

function analyzeDNAPatterns(dnaSequence) {
  console.log(`\n🧬 Analyzing DNA sequence: ${dnaSequence.length} bases`);
  console.log(`   Preview: ${dnaSequence.substring(0, 80)}...`);
  
  // Analyze 4-base motif frequency
  const motifCounts = {};
  for (let i = 0; i < dnaSequence.length - 3; i += 4) {
    const motif = dnaSequence.substring(i, i + 4);
    motifCounts[motif] = (motifCounts[motif] || 0) + 1;
  }
  
  // Find frequent motifs
  const frequentMotifs = Object.entries(motifCounts)
    .map(([motif, count]) => ({motif, count}))
    .filter(item => item.count >= 2) // Appears 2+ times
    .sort((a, b) => b.count - a.count);
  
  console.log(`   🔍 Unique 4-base motifs: ${Object.keys(motifCounts).length}`);
  console.log(`   🔁 Repeated motifs (2+ times): ${frequentMotifs.length}`);
  
  if (frequentMotifs.length > 0) {
    console.log(`   📊 Top repetitions:`);
    frequentMotifs.slice(0, 5).forEach(item => {
      const savings = (item.count - 1) * 2; // 4-base motif → 2-base reference saves 2 bases per occurrence
      console.log(`      ${item.motif}: ${item.count}x (${savings} bases saveable)`);
    });
  }
  
  // Analyze 8-base patterns (common WASM instruction pairs)
  const patternCounts = {};
  for (let i = 0; i < dnaSequence.length - 7; i += 8) {
    const pattern = dnaSequence.substring(i, i + 8);
    patternCounts[pattern] = (patternCounts[pattern] || 0) + 1;
  }
  
  const frequentPatterns = Object.entries(patternCounts)
    .map(([pattern, count]) => ({pattern, count}))
    .filter(item => item.count >= 2)
    .sort((a, b) => b.count - a.count);
  
  if (frequentPatterns.length > 0) {
    console.log(`   🔗 Repeated 8-base patterns: ${frequentPatterns.length}`);
    frequentPatterns.slice(0, 3).forEach(item => {
      const savings = (item.count - 1) * 4; // 8-base pattern → 4-base reference saves 4 bases per occurrence
      console.log(`      ${item.pattern}: ${item.count}x (${savings} bases saveable)`);
    });
  }
  
  return { motifCounts, frequentMotifs, patternCounts, frequentPatterns };
}

function calculateCompressionPotential(analyses) {
  let totalSavings = 0;
  let totalOriginalBases = 0;
  
  analyses.forEach(analysis => {
    totalOriginalBases += Object.values(analysis.motifCounts).reduce((sum, count) => sum + count * 4, 0);
    
    // Calculate motif compression savings
    analysis.frequentMotifs.forEach(item => {
      if (item.count >= 2) {
        totalSavings += (item.count - 1) * 2; // 4→2 base reduction per repeat
      }
    });
    
    // Calculate pattern compression savings  
    analysis.frequentPatterns.forEach(item => {
      if (item.count >= 2) {
        totalSavings += (item.count - 1) * 4; // 8→4 base reduction per repeat
      }
    });
  });
  
  return {
    totalSavings,
    totalOriginalBases,
    potentialCompressionPercent: (totalSavings / totalOriginalBases) * 100
  };
}

async function analyzeWASMPatterns() {
  console.log('🧬 WASM→DNA Pattern Analysis');
  console.log('=' .repeat(60));
  console.log(`Analyzing ${wasmTestCases.length} WASM sequences for repetition patterns...\n`);

  const analyses = [];
  
  for (const [index, testCase] of wasmTestCases.entries()) {
    console.log(`📋 ${index + 1}/${wasmTestCases.length}: ${testCase}`);
    
    try {
      // Generate WASM sequence
      const output = execSync(`npm run dev wasm "${testCase}"`, {
        encoding: 'utf8',
        timeout: 15000,
        stdio: ['pipe', 'pipe', 'ignore'] // Suppress stderr
      });
      
      const dnaSequence = extractDNASequence(output);
      if (dnaSequence) {
        const analysis = analyzeDNAPatterns(dnaSequence);
        analyses.push(analysis);
      } else {
        console.log(`   ❌ Could not extract DNA sequence`);
      }
      
    } catch (error) {
      console.log(`   💥 Error: ${error.message.substring(0, 50)}...`);
    }
  }
  
  // Aggregate analysis
  console.log('\n' + '='.repeat(60));
  console.log('📊 AGGREGATE PATTERN ANALYSIS');
  console.log('='.repeat(60));
  
  const compression = calculateCompressionPotential(analyses);
  console.log(`🎯 DNA Meta-Compression Potential: ${compression.potentialCompressionPercent.toFixed(1)}%`);
  console.log(`   💾 Total savings possible: ${compression.totalSavings} bases`);
  console.log(`   📏 Total original bases: ${compression.totalOriginalBases} bases`);
  
  // Find most common patterns across all sequences
  const allMotifs = {};
  const allPatterns = {};
  
  analyses.forEach(analysis => {
    Object.entries(analysis.motifCounts).forEach(([motif, count]) => {
      allMotifs[motif] = (allMotifs[motif] || 0) + count;
    });
    Object.entries(analysis.patternCounts).forEach(([pattern, count]) => {
      allPatterns[pattern] = (allPatterns[pattern] || 0) + count;
    });
  });
  
  const globalFrequentMotifs = Object.entries(allMotifs)
    .map(([motif, count]) => ({motif, count}))
    .filter(item => item.count >= 5)
    .sort((a, b) => b.count - a.count);
  
  const globalFrequentPatterns = Object.entries(allPatterns)
    .map(([pattern, count]) => ({pattern, count}))
    .filter(item => item.count >= 3)
    .sort((a, b) => b.count - a.count);
  
  console.log(`\n🔍 GLOBAL REPETITION ANALYSIS:`);
  console.log(`   🧬 Highly repeated 4-base motifs (5+ times): ${globalFrequentMotifs.length}`);
  if (globalFrequentMotifs.length > 0) {
    globalFrequentMotifs.slice(0, 5).forEach(item => {
      console.log(`      ${item.motif}: ${item.count} occurrences across all sequences`);
    });
  }
  
  console.log(`   🔗 Highly repeated 8-base patterns (3+ times): ${globalFrequentPatterns.length}`);
  if (globalFrequentPatterns.length > 0) {
    globalFrequentPatterns.slice(0, 3).forEach(item => {
      console.log(`      ${item.pattern}: ${item.count} occurrences across all sequences`);
    });
  }
  
  console.log(`\n💡 COMPRESSION RECOMMENDATIONS:`);
  if (compression.potentialCompressionPercent > 15) {
    console.log(`   ✅ Excellent meta-compression opportunity: ${compression.potentialCompressionPercent.toFixed(1)}%`);
    console.log(`   🎯 Recommend implementing DNA meta-compression layer`);
  } else if (compression.potentialCompressionPercent > 5) {
    console.log(`   📈 Moderate meta-compression opportunity: ${compression.potentialCompressionPercent.toFixed(1)}%`);
    console.log(`   💭 Consider DNA meta-compression for large datasets`);
  } else {
    console.log(`   🔒 Limited meta-compression opportunity: ${compression.potentialCompressionPercent.toFixed(1)}%`);
    console.log(`   💡 WASM sequences may already be well-optimized`);
  }
  
  return { analyses, compression, globalFrequentMotifs, globalFrequentPatterns };
}

analyzeWASMPatterns().catch(console.error);