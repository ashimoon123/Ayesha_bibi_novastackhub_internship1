const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function scanEnv(dir) {
    let results = [];
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (file === 'node_modules' || file === '.git') continue;
        
        if (fs.statSync(fullPath).isDirectory()) {
            results = results.concat(scanEnv(fullPath));
        } else {
            if (!fullPath.match(/\.(env|env\.example|js|json)$/)) continue;
            try {
                const content = fs.readFileSync(fullPath, 'utf8');
                const lines = content.split('\n');
                lines.forEach((line, index) => {
                    // Check for any line with "pass", "pwd", "email" containing an equal sign
                    if (line.match(/(pass|password|pwd|secret|auth|email|mail)[_a-z0-9]*\s*[:=]\s*(.+)/i)) {
                        let redacted = line.replace(/([:=]\s*['"]?)([^'"\n]+)(['"]?)/, '$1[REDACTED]$3');
                        results.push(`File: ${fullPath} | Line: ${index + 1} | Content: ${redacted.trim()}`);
                    }
                });
            } catch (e) {}
        }
    }
    return results;
}

try {
    console.log("--- LOCAL FILES SCAN (.env and js) ---");
    const localMatches = scanEnv(__dirname);
    console.log(localMatches.join('\n'));
    
    console.log("\n--- GIT HISTORY SEARCH ---");
    // Search git for "pass" or "email" changes
    const logOutput = execSync('git log -G "(pass|email).+[:=]" -p -n 10', { maxBuffer: 1024 * 1024 * 50 }).toString();
    const commits = logOutput.split(/^commit /m);
    commits.forEach(commitBlock => {
        if (!commitBlock.trim()) return;
        const lines = commitBlock.split('\n');
        const commitHash = lines[0].split(' ')[0];
        
        let found = false;
        lines.forEach(line => {
            if (line.startsWith('+') && line.match(/(pass|password|pwd|secret|auth|email|mail)[_a-z0-9]*\s*[:=]\s*(.+)/i)) {
                let redacted = line.replace(/([:=]\s*['"]?)([^'"\n]+)(['"]?)/, '$1[REDACTED]$3');
                console.log(`Commit: ${commitHash} | Diff: ${redacted.trim()}`);
                found = true;
            }
        });
    });
} catch (err) {
    console.error(err.message);
}
