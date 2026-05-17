#!/usr/bin/env node
// Copia a extensão compilada para ~/.vscode/extensions e recarrega o VSCode
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
const extId = `${pkg.publisher}.${pkg.name}-${pkg.version}`;
const destDir = path.join(process.env.HOME, '.vscode', 'extensions', extId);

const ignore = new Set(['node_modules', 'src', '.git', 'scripts']);

function copyDir(src, dest) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        if (ignore.has(entry.name)) continue;
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) {
            copyDir(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

const root = path.join(__dirname, '..');
if (fs.existsSync(destDir)) fs.rmSync(destDir, { recursive: true });
copyDir(root, destDir);

console.log(`✓ Extensão instalada em: ${destDir}`);
console.log('  Reabra o VSCode (ou use Developer: Reload Window) para ativar.');
