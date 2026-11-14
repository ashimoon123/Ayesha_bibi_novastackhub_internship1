const { execSync } = require('child_process');

try {
    const output = execSync('git rev-list --all').toString().trim().split('\n');
    for (const commit of output) {
        if (!commit) continue;
        try {
            const diff = execSync(`git show ${commit} --oneline`).toString();
            const lines = diff.split('\n');
            for (const line of lines) {
                if (line.startsWith('+') && line.match(/(pass|password|smtp_pass|mail_pass|secret)\s*[:=]\s*['"][^'"]+['"]/i)) {
                    // Check if it's not just a placeholder
                    if (!line.match(/your_super_secret|admin123|password123/i)) {
                        console.log(`Commit: ${commit.substring(0,7)} | Content: ${line.replace(/(['"]).+?\1/g, '$1[REDACTED]$1').trim()}`);
                    }
                }
            }
        } catch(e) {}
    }
} catch (e) {
    console.log(e.message);
}
