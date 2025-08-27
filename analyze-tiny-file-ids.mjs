import crypto from 'crypto';

console.log('🧬 FILE_ID_TINY Analysis - 8 DNA Bases (2 hex chars)');
console.log('=' .repeat(60));

// Calculate collision probability for TINY IDs
const tinyAddressSpace = Math.pow(16, 2); // 2 hex chars = 256 possibilities
const tinyDnaBases = 8; // 2 hex chars = 8 DNA bases

console.log('📊 TINY ID Collision Analysis:');
console.log(`Address space: ${tinyAddressSpace} possible IDs`);
console.log(`DNA storage: 8 bases (vs 72 for UUID = 88.9% savings)`);

// Birthday paradox calculation
const safeFileCount = Math.sqrt(tinyAddressSpace) * 0.5; // Conservative estimate
console.log(`Safe file count: ~${Math.floor(safeFileCount)} files before high collision risk`);

// Test with actual small files
const verySmallFiles = [
  'let x=42;',
  'const y=true;', 
  'type T=string;',
  'export {};',
  'import "./a";',
  '//comment',
  'debugger;',
  'return 0;',
  'break;',
  'continue;'
];

console.log('\\n🔍 Testing TINY IDs with very small files:');
const tinyIds = verySmallFiles.map(content => {
  const hash = crypto.createHash('sha256').update(content).digest('hex');
  return hash.substring(0, 2); // 2 hex chars
});

console.log('| File | Content | TINY ID |');
console.log('|------|---------|---------|');
verySmallFiles.forEach((content, index) => {
  console.log(`| ${(index + 1).toString().padStart(4)} | ${content.padEnd(15)} | ${tinyIds[index].padEnd(7)} |`);
});

// Check for collisions in this small sample
const uniqueIds = new Set(tinyIds);
const collisions = tinyIds.length - uniqueIds.size;

console.log(`\\nCollision test: ${collisions} collisions in ${tinyIds.length} files`);

if (collisions > 0) {
  console.log('Collision detected! TINY IDs are too small even for this tiny sample.');
} else {
  console.log('No collisions in small sample, but...');
}

console.log('\\n💡 ANALYSIS:');

console.log('\\n✅ **TINY ID Benefits:**');
console.log('   • Ultimate space efficiency: 8 bases vs 72 for UUID (88.9% savings)');
console.log('   • Perfect for config fragments, imports, small utilities');
console.log('   • Minimal DNA storage overhead');

console.log('\\n❌ **TINY ID Limitations:**');
console.log('   • Only 256 possible IDs (extremely limited)');
console.log('   • High collision risk with >8-10 files');
console.log('   • Requires very careful collision management');
console.log('   • Not practical for real projects');

console.log('\\n🎯 **VERDICT: Over-optimization**');
console.log('   While TINY IDs achieve maximum space efficiency, the collision risk');
console.log('   makes them impractical for any real biological filesystem.');

console.log('\\n🏆 **STICK WITH CURRENT 3-LEVEL SYSTEM:**');
console.log('   • SHORT (16 bases): Small projects (<500 files)');
console.log('   • MEDIUM (32 bases): Standard projects (<10K files)');
console.log('   • LONG (64 bases): Enterprise scale (unlimited)');

console.log('\\n💡 **Alternative for Ultra-Small Files:**');
console.log('   Instead of TINY IDs, consider:');
console.log('   • Inline tiny files directly in metadata (no separate ID needed)');
console.log('   • Bundle multiple tiny files into single DNA sequence');
console.log('   • Use SHORT IDs but with smart collision detection');

const totalOverhead = 4; // TYPE_MOTIF overhead
console.log('\\n📊 **Overhead Analysis:**');
console.log('| Precision | ID Bases | Motif Bases | Total Overhead | % of 8-base tiny file |');
console.log('|-----------|----------|-------------|----------------|---------------------|');
console.log(`| TINY      | 8        | 4           | 12             | 150%                |`);
console.log(`| SHORT     | 16       | 4           | 20             | 250%                |`);
console.log(`| MEDIUM    | 32       | 4           | 36             | 450%                |`);

console.log('\\n🔍 **The overhead reveals the issue:**');
console.log('   For an 8-base tiny file, even TINY ID overhead is 150% of content!');
console.log('   This suggests tiny files should be handled differently altogether.');