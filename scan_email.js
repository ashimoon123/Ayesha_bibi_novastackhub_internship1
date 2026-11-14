const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (file === 'node_modules' || file === '.git') continue;
        if (fs.statSync(fullPath).isDirectory()) {
            results = results.concat(walk(fullPath));
        } else if (fullPath.endsWith('.js') || fullPath.endsWith('.env')) {
            results.push(fullPath);
        }
    }
    return results;
}

const files = walk(__dirname);
files.forEach(f => {
    try {
        const content = fs.readFileSync(f, 'utf8');
        const lines = content.split('\n');
        lines.forEach((line, i) => {
            if (line.match(/nodemailer\.createTransport/) || line.match(/pass:\s*['"`].+?['"`]/)) {
                console.log(`File: ${f} | Line: ${i + 1} | Content: ${line.replace(/(['"`]).+?\1/g, '$1[REDACTED]$1').trim()}`);
            }
        });
    } catch(e) {}
});
