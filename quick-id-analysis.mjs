import crypto from 'crypto';

// Quick analysis of file ID length vs space efficiency
console.log('🧬 Quick File ID Length Analysis');
console.log('=' .repeat(50));

const testContent = [
  'function test() { return 42; }',
  'const config = {port: 3000};', 
  'class User { name: string; }',
  'interface API { version: string; }'
];

console.log('📊 File ID Length Comparison:');
console.log('| Length | DNA Bases | Space Saved | Example ID |');
console.log('|--------|-----------|-------------|------------|');

// UUID baseline: 36 chars = 72 DNA bases (each hex char = 2 DNA bases)
const uuidBases = 36 * 2; // 72 DNA bases

[4, 6, 8, 10, 12, 16].forEach(length => {
  const dnaBases = length * 2; // Each hex char = 2 DNA bases
  const spaceSaved = ((uuidBases - dnaBases) / uuidBases * 100).toFixed(1);
  const sampleHash = crypto.createHash('sha256').update(testContent[0]).digest('hex').substring(0, length);
  
  console.log(`| ${length} chars | ${dnaBases.toString().padStart(9)} | ${spaceSaved.padStart(6)}% saved | ${sampleHash.padEnd(10)} |`);
});

console.log('\\n🎯 Collision Risk Analysis:');
console.log('| Length | Address Space | Collision Risk | Filesystem Size Limit |');
console.log('|--------|---------------|----------------|----------------------|');

[4, 6, 8, 10, 12].forEach(length => {
  const addressSpace = Math.pow(16, length);
  const safeFileCount = Math.sqrt(addressSpace); // Birthday paradox approximation
  
  let riskLevel, sizeLimit;
  if (safeFileCount > 100000) {
    riskLevel = 'Very Low';
    sizeLimit = '100K+ files';
  } else if (safeFileCount > 10000) {
    riskLevel = 'Low';
    sizeLimit = '10K+ files';
  } else if (safeFileCount > 1000) {
    riskLevel = 'Medium';
    sizeLimit = '1K+ files';
  } else {
    riskLevel = 'High';
    sizeLimit = '<1K files';
  }
  
  console.log(`| ${length} chars | ${addressSpace.toExponential(1).padStart(13)} | ${riskLevel.padStart(14)} | ${sizeLimit.padEnd(20)} |`);
});

console.log('\\n💡 RECOMMENDATIONS:');
console.log('\\n🏆 **8-character hash (16 DNA bases)** - OPTIMAL CHOICE:');
console.log('   ✅ 77.8% space savings vs UUID (72 → 16 bases)');
console.log('   ✅ 4.3 billion address space (very safe)');
console.log('   ✅ Good for 10K+ file repositories');
console.log('   ✅ Perfect balance of efficiency and safety');

console.log('\\n🔬 **6-character hash (12 DNA bases)** - ULTRA COMPACT:');
console.log('   ✅ 83.3% space savings vs UUID (72 → 12 bases)');
console.log('   ⚠️  16 million address space (moderate risk)');
console.log('   ✅ Good for small to medium projects');
console.log('   💡 Consider for space-critical biological storage');

console.log('\\n🛡️ **10-character hash (20 DNA bases)** - ULTRA SAFE:');
console.log('   ✅ 72.2% space savings vs UUID (72 → 20 bases)');
console.log('   ✅ 1 trillion address space (essentially collision-free)');
console.log('   ✅ Safe for massive enterprise repositories');
console.log('   🎯 Use for mission-critical biological archives');

console.log('\\n🎯 FINAL RECOMMENDATION FOR BIOLOGICAL FILESYSTEM:');
console.log('   **8-character content hash (16 DNA bases)**');
console.log('   • Massive space savings (77.8% vs UUID)');
console.log('   • Excellent collision resistance');
console.log('   • Perfect for distributed biological storage');
console.log('   • Enables efficient cross-organism file references');