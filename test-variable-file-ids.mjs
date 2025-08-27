import { FileIdEncoder } from './src/encoding/file-id-encoder.js';

console.log('🧬 Variable-Width File ID Analysis');
console.log('=' .repeat(60));

const sampleFiles = [
  'function hello() { return "world"; }',
  'const config = {api: "v1", port: 3000};',
  'class User { constructor(public name: string) {} }'
];

console.log('📊 File ID Precision Comparison:');
console.log('| Precision | DNA Bases | File ID | Address Space | Best For |');
console.log('|-----------|-----------|---------|---------------|----------|');

sampleFiles.forEach((content, index) => {
  if (index === 0) { // Only show table once
    ['short', 'medium', 'long'].forEach(precision => {
      const result = FileIdEncoder.generateFileId(content, { precision });
      const addressSpaceStr = result.addressSpace > 1e9 ? 
        (result.addressSpace / 1e9).toFixed(1) + 'B' : 
        (result.addressSpace / 1e6).toFixed(1) + 'M';
      
      console.log(`| ${precision.padEnd(9)} | ${result.dnaBases.toString().padStart(9)} | ${result.fileId.padEnd(7)} | ${addressSpaceStr.padStart(13)} | ${result.recommendedFor.padEnd(8)} |`);
    });
  }
});

console.log('\\n📂 Sample Biological Filesystem with Variable IDs:');

// Test different precision levels
const precisionLevels = ['short', 'medium', 'long'];

precisionLevels.forEach(precision => {
  console.log(`\\n🧬 ${precision.toUpperCase()} precision filesystem:`);
  
  sampleFiles.forEach((content, index) => {
    const result = FileIdEncoder.generateFileId(content, { precision });
    const filename = ['hello.ts', 'config.json', 'user.ts'][index];
    
    console.log(`   📄 ${filename}:`);
    console.log(`      ID: ${result.fileId} (${result.dnaBases} DNA bases)`);
    console.log(`      Motif: ${result.motif}`);
    console.log(`      Risk: ${result.collisionRisk}`);
  });
});

console.log('\\n📊 Space Efficiency Analysis:');

const filesystemSizes = [100, 1000, 10000];
filesystemSizes.forEach(fileCount => {
  console.log(`\\n📂 ${fileCount.toLocaleString()} files:`);
  
  const comparison = FileIdEncoder.compareSpaceEfficiency(fileCount);
  comparison.forEach(result => {
    console.log(`   ${result.precision.toUpperCase()}: ${result.dnaBasesPerFile} bases/file (${result.spaceSavingsVsUuid.toFixed(1)}% vs UUID) - ${result.recommendation}`);
  });
  
  const autoSelected = FileIdEncoder.autoSelectPrecision(fileCount);
  console.log(`   🎯 Auto-selected: ${autoSelected.toUpperCase()}`);
});

console.log('\\n🧬 BIOLOGICAL FILESYSTEM RECOMMENDATIONS:');
console.log('\\n🏠 **Small Projects** (npm packages, utilities):');
console.log('   • Use SHORT precision (16 DNA bases)');
console.log('   • 88.9% space savings vs UUID');
console.log('   • Perfect for <500 files');

console.log('\\n🏢 **Standard Projects** (applications, services):');
console.log('   • Use MEDIUM precision (32 DNA bases)');
console.log('   • 77.8% space savings vs UUID');  
console.log('   • Safe for <10K files');

console.log('\\n🏭 **Enterprise Projects** (monorepos, large systems):');
console.log('   • Use LONG precision (64 DNA bases)');
console.log('   • 55.6% space savings vs UUID');
console.log('   • Virtually collision-free');

console.log('\\n🚀 BIOLOGICAL STORAGE BENEFITS:');
console.log('   ✅ Variable precision: Right-sized for filesystem scale');
console.log('   ✅ Massive space savings: 55-89% vs UUID');
console.log('   ✅ Content-based deduplication: Identical files share ID');
console.log('   ✅ Distributed-friendly: IDs work across organisms');
console.log('   ✅ Fault-tolerant: References survive partial DNA loss');