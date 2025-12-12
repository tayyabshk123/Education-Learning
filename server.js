const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// Helper: Content Type Lookup
const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
};

const server = http.createServer((req, res) => {
    console.log(`${req.method} ${req.url}`);

    // --- 1. HANDLE API REQUESTS ---
    
    // API: Contact Form (POST)
    if (req.url === '/api/contact' && req.method === 'POST') {
        let body = '';
        
        // Native way to read request body
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                console.log('New Sign Up:', data);
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, message: "Added to waitlist" }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: "Invalid JSON" }));
            }
        });
        return;
    }

    // API: Game Profile (GET)
    if (req.url === '/api/gamified/profile' && req.method === 'GET') {
        const profileData = {
            player: "Alex Rivera",
            level: 12,
            role: "Strategist",
            xp: 8420,
            maxXp: 10000,
            streak: 27
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(profileData));
        return;
    }

    // API: Analytics (GET)
    if (req.url === '/api/analytics/kpis' && req.method === 'GET') {
        const analyticsData = {
            summary: {
                sessions: 42000 + Math.floor(Math.random() * 500),
                conversion: "4.7%",
                churnRisk: "12%"
            },
            kpis: [
                { value: 86 },
                { value: "92%" },
                { value: "137 ms" }
            ]
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(analyticsData));
        return;
    }

    // --- 2. HANDLE STATIC FILES (HTML/CSS/JS) ---

    // Clean URL Mapping (e.g., /game -> /public/game.html)
    let filePath = '.' + req.url;
    if (filePath === './') filePath = './public/index.html';
    
    // Map clean routes to files in public folder
    if (req.url === '/adaptive' || req.url === '/adative.html') filePath = './public/adative.html';
    if (req.url === '/deep' || req.url === '/deep.html') filePath = './public/deep.html';
    if (req.url === '/game' || req.url === '/game.html') filePath = './public/game.html';
    
    // If it's a direct file request (like styles.css), look in public
    if (!filePath.startsWith('./public')) {
        filePath = './public' + req.url;
    }

    const extname = path.extname(filePath);
    const contentType = MIME_TYPES[extname] || 'text/html';

    // Read and Serve File
    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                // 404 Page
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 Not Found</h1><p>The page you are looking for does not exist.</p>', 'utf-8');
            } else {
                // 500 Server Error
                res.writeHead(500);
                res.end(`Server Error: ${error.code}`);
            }
        } else {
            // Success
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});