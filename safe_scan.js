const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function scanDirectory(dir) {
    let results = [];
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (file === 'node_modules' || file === '.git') continue;
        
        if (fs.statSync(fullPath).isDirectory()) {
            results = results.concat(scanDirectory(fullPath));
        } else {
            if (!fullPath.match(/\.(js|json|env|md)$/)) continue;
            try {
                const content = fs.readFileSync(fullPath, 'utf8');
                const lines = content.split('\n');
                lines.forEach((line, index) => {
                    if (line.match(/(pass|password|pwd|secret|auth)\s*[:=]\s*['"][^'"]+['"]/i)) {
                        let redacted = line.replace(/(['"])([^'"]+)(['"])/g, '$1[REDACTED]$3');
                        results.push(`File: ${fullPath} | Line: ${index + 1} | Content: ${redacted.trim()}`);
                    }
                });
            } catch (e) {}
        }
    }
    return results;
}

try {
    console.log("--- LOCAL FILES SCAN ---");
    const localMatches = scanDirectory(__dirname);
    if (localMatches.length) {
        console.log(localMatches.join('\n'));
    } else {
        console.log("No hardcoded secrets found in local files.");
    }
    
    console.log("\n--- GIT HISTORY SCAN (Recent 100 commits) ---");
    const logOutput = execSync('git log -n 100 -p').toString();
    const commits = logOutput.split(/^commit /m);
    commits.forEach(commitBlock => {
        if (!commitBlock.trim()) return;
        const lines = commitBlock.split('\n');
        const commitHash = lines[0].split(' ')[0];
        
        lines.forEach(line => {
            if (line.startsWith('+') && line.match(/(pass|password|pwd|secret|auth)\s*[:=]\s*['"][^'"]+['"]/i)) {
                let redacted = line.replace(/(['"])([^'"]+)(['"])/g, '$1[REDACTED]$3');
                console.log(`Commit: ${commitHash} | Diff: ${redacted.trim()}`);
            }
        });
    });
} catch (err) {
    console.error(err.message);
}
