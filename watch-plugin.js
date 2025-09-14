#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PLUGIN_DIR = './server/public/plugins/insert-variable-internal';
const RELOAD_SCRIPT = './reload-plugin.sh';

console.log('🔍 Watching plugin files for changes...');
console.log('📁 Directory:', path.resolve(PLUGIN_DIR));
console.log('⚡ Auto-reload enabled');
console.log('');

let reloadTimeout;
const fileHashes = new Map();
let isReloading = false;

function getFileHash(filePath) {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        return require('crypto').createHash('md5').update(content).digest('hex');
    } catch (error) {
        return null;
    }
}

function isValidPluginFile(filename) {
    // Only watch actual plugin files, not temporary files
    if (!filename) return false;
    
    // Skip temporary files, backups, and system files
    if (filename.startsWith('.') || 
        filename.includes('~') || 
        filename.includes('.tmp') ||
        filename.includes('.swp') ||
        filename.includes('.bak') ||
        filename.endsWith('.gz')) {
        return false;
    }
    
    // Only watch our plugin files
    return filename.endsWith('.html') || filename.endsWith('.json') || filename.endsWith('.js');
}

function reloadPlugin(filename) {
    if (reloadTimeout) {
        clearTimeout(reloadTimeout);
    }
    
    if (isReloading) {
        console.log('⏸️ Already reloading, skipping...');
        return;
    }
    
    // Debounce multiple file changes
    reloadTimeout = setTimeout(() => {
        isReloading = true;
        console.log('🔄 File changed:', filename, '- reloading OnlyOffice...');
        
        const reload = spawn('bash', [RELOAD_SCRIPT], {
            stdio: 'inherit'
        });
        
        reload.on('close', (code) => {
            if (code === 0) {
                console.log('✅ Reload complete. Refresh your browser to see changes.\n');
                
                // Wait a bit more before allowing new reloads (OnlyOffice needs time to settle)
                setTimeout(() => {
                    isReloading = false;
                    console.log('🔓 Ready for next reload');
                    // Re-initialize file hashes after OnlyOffice operations
                    initializeFileHashes();
                }, 5000);
            } else {
                console.log('❌ Reload failed with code:', code, '\n');
                isReloading = false;
            }
        });
    }, 1000); // Longer debounce to avoid rapid reloads
}

// Initialize file hashes
function initializeFileHashes() {
    try {
        const files = fs.readdirSync(PLUGIN_DIR);
        files.forEach(file => {
            if (isValidPluginFile(file)) {
                const filePath = path.join(PLUGIN_DIR, file);
                const hash = getFileHash(filePath);
                if (hash) {
                    fileHashes.set(file, hash);
                }
            }
        });
        console.log('📊 Monitoring', fileHashes.size, 'plugin files for changes');
    } catch (error) {
        console.error('Error initializing file hashes:', error.message);
    }
}

// Watch the plugin directory
fs.watch(PLUGIN_DIR, { recursive: true }, (eventType, filename) => {
    // Debug: log all events
    console.log(`🔍 Event: ${eventType}, File: ${filename || 'undefined'}, Time: ${new Date().toLocaleTimeString()}`);
    
    if (isReloading) {
        console.log('⏸️ Currently reloading, ignoring event');
        return;
    }
    
    if (!isValidPluginFile(filename)) {
        console.log(`⏭️ Skipping: ${filename} (not a valid plugin file)`);
        return;
    }
    
    const filePath = path.join(PLUGIN_DIR, filename);
    const currentHash = getFileHash(filePath);
    const previousHash = fileHashes.get(filename);
    
    console.log(`🔄 Checking ${filename}: current=${currentHash?.substring(0,8)}, previous=${previousHash?.substring(0,8)}`);
    
    if (currentHash && currentHash !== previousHash) {
        console.log('📝 Content changed:', filename);
        fileHashes.set(filename, currentHash);
        reloadPlugin(filename);
    } else {
        console.log('✓ No content change detected for:', filename);
    }
});

// Initialize file hashes
initializeFileHashes();

console.log('Watching for changes... Press Ctrl+C to stop.');

// Keep the process alive
process.on('SIGINT', () => {
    console.log('\n👋 Stopping file watcher...');
    process.exit(0);
});