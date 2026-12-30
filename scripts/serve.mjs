import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const host = '127.0.0.1';
const port = Number(process.env.PORT || 4173);
const htmlPath = resolve(process.cwd(), 'index.html');

const server = createServer(async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD' });
        return res.end('Method Not Allowed');
    }

    let pathname;
    try {
        pathname = new URL(req.url || '/', `http://${host}:${port}`).pathname;
    } catch {
        res.writeHead(400);
        return res.end('Bad Request');
    }

    if (pathname !== '/' && pathname !== '/index.html') {
        res.writeHead(404);
        return res.end('Not Found');
    }

    try {
        const html = await readFile(htmlPath);
        res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store'
        });
        res.end(req.method === 'HEAD' ? undefined : html);
    } catch {
        res.writeHead(500);
        res.end('Unable to read index.html');
    }
});

server.on('error', error => {
    console.error('Server error:', error.message);
    process.exitCode = 1;
});

server.listen(port, host, () => {
    console.log(`Website test server: http://${host}:${port}`);
});