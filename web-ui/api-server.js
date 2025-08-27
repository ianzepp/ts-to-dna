#!/usr/bin/env node

import { createServer } from 'http';
import { readFile, stat } from 'fs/promises';
import { join, extname, dirname } from 'path';
import { fileURLToPath } from 'url';
import { URL } from 'url';

// Import the TypeScript to DNA encoder using tsx
import { spawn } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon'
};

// Helper function to execute TypeScript-to-DNA operations via CLI
async function executeTsDnaCommand(args) {
    return new Promise((resolve, reject) => {
        const process = spawn('npx', ['tsx', '../src/cli/cli.ts', ...args], {
            cwd: __dirname,
            stdio: ['pipe', 'pipe', 'pipe']
        });

        let stdout = '';
        let stderr = '';

        process.stdout.on('data', (data) => {
            stdout += data.toString();
        });

        process.stderr.on('data', (data) => {
            stderr += data.toString();
        });

        process.on('close', (code) => {
            if (code === 0) {
                resolve({ stdout, stderr });
            } else {
                reject(new Error(`Process exited with code ${code}: ${stderr}`));
            }
        });
    });
}

// API routes
async function handleApiRequest(req, res, pathname) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (req.method === 'POST') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            try {
                const data = JSON.parse(body);

                switch (pathname) {
                    case '/api/encode':
                        await handleEncode(res, data);
                        break;
                    case '/api/decode':
                        await handleDecode(res, data);
                        break;
                    case '/api/compress':
                        await handleCompress(res, data);
                        break;
                    default:
                        res.writeHead(404, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: 'API endpoint not found' }));
                }
            } catch (error) {
                console.error('API Error:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: error.message }));
            }
        });
    } else {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
}


async function handleEncode(res, data) {
    const { code, options = {} } = data;
    
    if (!code) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Code is required' }));
        return;
    }

    try {
        // Build CLI command based on options
        let command = 'encode';
        if (options.compression === 'identifier') {
            command = 'encode'; // Basic encode with identifier compression flag
        } else if (options.compression === 'lossy') {
            command = 'lossy';
        } else if (options.compression === 'wasm') {
            command = 'wasm';
        }

        // Build args: [command, code, ...flags]
        const args = [command, code];
        
        // Add compression flags if needed
        if (options.compression === 'identifier') {
            args.push('--compress-identifiers');
        }

        if (options.useCdna) {
            args.push('--compressed-dna');
        }

        const result = await executeTsDnaCommand(args);
        
        // Parse the JSON output (all commands now output JSON by default)
        const cliResponse = JSON.parse(result.stdout.trim());
        
        if (!cliResponse.success) {
            throw new Error(cliResponse.error || 'Command failed');
        }
        
        // Extract the data from the CLI response
        const jsonResult = cliResponse.data;

        // Calculate size change ratio 
        const sizeChangeRatio = ((jsonResult.dnaLength - jsonResult.originalLength) / jsonResult.originalLength * 100).toFixed(1);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            success: true,
            dnaSequence: jsonResult.dnaSequence,
            stats: {
                originalLength: jsonResult.originalLength,
                dnaLength: jsonResult.dnaLength,
                sizeChangeRatio: parseFloat(sizeChangeRatio),
                compressionType: options.compression || 'basic',
                encodingTime: jsonResult.encodingTime,
                efficiency: jsonResult.efficiency,
                u32Aligned: jsonResult.u32Aligned
            },
            validation: jsonResult.validation,
            identifierCompression: jsonResult.identifierCompression,
            dnaCompression: jsonResult.dnaCompression,
            lossyCompression: jsonResult.lossyCompression,
            wasmCompression: jsonResult.wasmCompression
        }));

    } catch (error) {
        console.error('Encode error:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
            success: false, 
            error: `Encoding failed: ${error.message}` 
        }));
    }
}

async function handleDecode(res, data) {
    const { dnaSequence } = data;
    
    if (!dnaSequence) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'DNA sequence is required' }));
        return;
    }

    try {
        const result = await executeTsDnaCommand(['decode', dnaSequence]);
        
        // Parse the JSON output (all commands now output JSON by default)
        const cliResponse = JSON.parse(result.stdout.trim());
        
        if (!cliResponse.success) {
            throw new Error(cliResponse.error || 'Decoding failed');
        }
        
        const jsonResult = cliResponse.data;

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            success: true,
            typeScriptCode: jsonResult.typeScriptCode,
            stats: {
                dnaLength: jsonResult.dnaLength,
                outputLength: jsonResult.typeScriptCode.length,
                decodingTime: jsonResult.decodingTime
            },
            formatDetection: jsonResult.formatDetection,
            validation: jsonResult.validation
        }));

    } catch (error) {
        console.error('Decode error:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
            success: false, 
            error: `Decoding failed: ${error.message}` 
        }));
    }
}

async function handleCompress(res, data) {
    const { dnaSequence } = data;
    
    if (!dnaSequence) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'DNA sequence is required' }));
        return;
    }

    try {
        // Write DNA to temporary file and apply meta-compression
        const tempFile = '/tmp/temp-dna-for-compression.dna';
        await import('fs/promises').then(fs => fs.writeFile(tempFile, dnaSequence));

        const result = await executeTsDnaCommand(['--compressed-dna', tempFile]);
        
        const compressedDna = result.stdout.trim();

        const originalLength = dnaSequence.length;
        const compressedLength = compressedDna.length;
        const compressionRatio = ((originalLength - compressedLength) / originalLength * 100).toFixed(1);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            success: true,
            compressedDna,
            stats: {
                originalLength,
                compressedLength,
                compressionRatio: parseFloat(compressionRatio)
            }
        }));

        // Clean up temp file
        await import('fs/promises').then(fs => fs.unlink(tempFile).catch(() => {}));

    } catch (error) {
        console.error('Compression error:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
            success: false, 
            error: `Compression failed: ${error.message}` 
        }));
    }
}

// Static file serving
async function handleStaticFile(req, res, pathname) {
    try {
        const filePath = pathname === '/' ? '/index.html' : pathname;
        
        // Security check
        if (filePath.includes('..')) {
            res.writeHead(403);
            res.end('Forbidden');
            return;
        }

        const fullPath = join(__dirname, filePath);
        
        try {
            const stats = await stat(fullPath);
            if (!stats.isFile()) {
                throw new Error('Not a file');
            }
        } catch {
            res.writeHead(404);
            res.end('File not found');
            return;
        }

        const ext = extname(fullPath);
        const contentType = mimeTypes[ext] || 'application/octet-stream';
        
        const data = await readFile(fullPath);
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
        
    } catch (error) {
        console.error('Static file error:', error);
        res.writeHead(500);
        res.end('Internal Server Error');
    }
}

const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = url.pathname;

    if (pathname.startsWith('/api/')) {
        await handleApiRequest(req, res, pathname);
    } else {
        await handleStaticFile(req, res, pathname);
    }
});

server.listen(PORT, () => {
    console.log(`🧬 TypeScript to DNA API Server running at http://localhost:${PORT}`);
    console.log('API Endpoints:');
    console.log('  POST /api/encode   - Encode TypeScript to DNA');
    console.log('  POST /api/decode   - Decode DNA to TypeScript');
    console.log('  POST /api/compress - Apply cDNA compression');
    console.log('Press Ctrl+C to stop the server');
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down API server...');
    server.close(() => {
        console.log('Server stopped');
        process.exit(0);
    });
});