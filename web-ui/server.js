#!/usr/bin/env node

import { createServer } from 'http';
import { readFile, stat } from 'fs/promises';
import { join, extname, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.ts': 'application/javascript', // Serve TypeScript as JavaScript for module imports
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon'
};

const server = createServer(async (req, res) => {
    try {
        let filePath = req.url === '/' ? '/index.html' : req.url;
        
        // Security check
        if (filePath.includes('..')) {
            res.writeHead(403);
            res.end('Forbidden');
            return;
        }

        // Map requests from parent directory
        if (filePath.startsWith('/src/')) {
            filePath = join('..', filePath);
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
        console.error('Server error:', error);
        res.writeHead(500);
        res.end('Internal Server Error');
    }
});

server.listen(PORT, () => {
    console.log(`🧬 TypeScript to DNA Web UI running at http://localhost:${PORT}`);
    console.log('Note: This serves TypeScript files directly - some features may not work until build issues are resolved');
    console.log('Press Ctrl+C to stop the server');
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down server...');
    server.close(() => {
        console.log('Server stopped');
        process.exit(0);
    });
});