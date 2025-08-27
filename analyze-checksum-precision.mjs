import { calculateCRC32 } from './src/core/utils.js';
import crypto from 'crypto';

/**
 * Analyze checksum precision for file identification in biological filesystem
 */

const testFiles = [
  {
    name: 'user-service.ts',
    content: `interface UserProfile {
  userId: string;
  username: string;
  email: string;
}

class UserService {
  async createUser(profile: UserProfile): Promise<boolean> {
    return this.validateUser(profile) && this.saveUser(profile);
  }
}`
  },
  
  {
    name: 'auth-service.ts', 
    content: `interface AuthResult {
  success: boolean;
  token?: string;
}

class AuthService {
  async authenticate(username: string, password: string): Promise<AuthResult> {
    return { success: true, token: "abc123" };
  }
}`
  },
  
  {
    name: 'config.json',
    content: `{
  "database": {
    "host": "localhost",
    "port": 5432
  },
  "api": {
    "version": "1.0.0"
  }
}`
  },
  
  // Similar content test
  {
    name: 'user-service-v2.ts',
    content: `interface UserProfile {
  userId: string;
  username: string;
  email: string;
}

class UserService {
  async createUser(profile: UserProfile): Promise<boolean> {
    return this.validateUser(profile) && this.saveUser(profile);
  }
}` // Identical to first file
  },
  
  // Slightly different content
  {
    name: 'user-service-modified.ts',
    content: `interface UserProfile {
  userId: string;
  username: string;
  email: string;
}

class UserService {
  async createUser(profile: UserProfile): Promise<boolean> {
    return this.validateUser(profile) && this.saveUser(profile);
  }
} // Added one character`
  }
];

function generateChecksums(content) {
  const buffer = Buffer.from(content, 'utf8');
  
  return {
    crc32: calculateCRC32(content),
    crc32_hex: calculateCRC32(content).toString(16),
    md5: crypto.createHash('md5').update(buffer).digest('hex'),
    sha1: crypto.createHash('sha1').update(buffer).digest('hex'), 
    sha256: crypto.createHash('sha256').update(buffer).digest('hex'),
    sha256_short: crypto.createHash('sha256').update(buffer).digest('hex').substring(0, 16),
    sha1_short: crypto.createHash('sha1').update(buffer).digest('hex').substring(0, 16)
  };
}

function analyzePrecision() {
  console.log('🔍 Checksum Precision Analysis for File Identification');
  console.log('=' .repeat(70));
  
  const checksums = testFiles.map(file => ({
    file,
    checksums: generateChecksums(file.content)
  }));
  
  console.log('📋 Checksum Results:');
  console.log('| File | CRC32 (8 chars) | SHA1-Short (16 chars) | SHA256-Short (16 chars) |');
  console.log('|------|-----------------|----------------------|-------------------------|');
  
  checksums.forEach(({file, checksums: cs}) => {
    const name = file.name.substring(0, 15).padEnd(15);
    console.log(`| ${name} | ${cs.crc32_hex.padEnd(15)} | ${cs.sha1_short.padEnd(20)} | ${cs.sha256_short.padEnd(23)} |`);
  });
  
  // Collision analysis
  console.log('\\n🔍 Collision Analysis:');
  
  const algorithms = ['crc32_hex', 'sha1_short', 'sha256_short'];
  algorithms.forEach(algo => {
    const values = checksums.map(c => c.checksums[algo]);
    const unique = new Set(values);
    const collisions = values.length - unique.size;
    
    console.log(`${algo.toUpperCase().padEnd(12)}: ${unique.size}/${values.length} unique (${collisions} collisions)`);
    
    if (collisions > 0) {
      console.log(`   Collisions detected in ${algo}!`);
      values.forEach((value, index) => {
        const duplicates = values.filter((v, i) => v === value && i !== index);
        if (duplicates.length > 0) {
          console.log(`      ${checksums[index].file.name} shares ${algo}: ${value}`);
        }
      });
    }
  });
  
  // Space efficiency analysis
  console.log('\\n📊 Space Efficiency Analysis:');
  console.log('| Method | Length | DNA Bases | Space vs UUID | Collision Risk |');
  console.log('|--------|--------|-----------|---------------|----------------|');
  
  const uuidBases = 36 * 4; // UUID = 36 chars = 144 bases
  
  const methods = [
    { name: 'UUID', chars: 36, bases: 144, risk: 'None (designed unique)' },
    { name: 'CRC32', chars: 8, bases: 32, risk: 'Medium (32-bit)' },
    { name: 'SHA1-Short', chars: 16, bases: 64, risk: 'Low (64-bit)' }, 
    { name: 'SHA256-Short', chars: 16, bases: 64, risk: 'Very Low (64-bit)' },
    { name: 'SHA256-Long', chars: 64, bases: 256, risk: 'Negligible (256-bit)' }
  ];
  
  methods.forEach(method => {
    const spaceSaving = ((uuidBases - method.bases) / uuidBases * 100).toFixed(1);
    console.log(`| ${method.name.padEnd(11)} | ${method.chars.toString().padStart(6)} | ${method.bases.toString().padStart(9)} | ${spaceSaving.padStart(6)}% saved | ${method.risk.padEnd(14)} |`);
  });
  
  // Recommendations
  console.log('\\n💡 Recommendations for Biological Filesystem:');
  
  console.log('\\n🎯 **SHA256-Short (16 hex chars = 64 DNA bases)**:');
  console.log('   ✅ 55.6% space savings vs UUID (144 → 64 bases)');
  console.log('   ✅ Virtually no collision risk (2^64 space)');
  console.log('   ✅ Content-based (identical files share same ID)');
  console.log('   ✅ Perfect for biological distributed storage');
  
  console.log('\\n🔧 **CRC32 (8 hex chars = 32 DNA bases)**:');
  console.log('   ✅ 77.8% space savings vs UUID (144 → 32 bases)');
  console.log('   ⚠️  Higher collision risk (2^32 = 4B possibilities)');
  console.log('   ✅ Very fast calculation');
  console.log('   💡 Good for small filesystems (<10K files)');
  
  console.log('\\n🏆 **Recommendation**: SHA256-Short for production biological filesystem');
  console.log('   • Excellent space efficiency');
  console.log('   • Negligible collision risk');  
  console.log('   • Content deduplication benefits');
  console.log('   • Cryptographically secure identification');
  
  return checksums;
}

analyzePrecision();