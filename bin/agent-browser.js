#!/usr/bin/env node

/**
 * agent-browser CLI wrapper
 * Cross-platform entry point that detects OS/arch and runs the appropriate native binary
 */

import { platform, arch } from 'os';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import { spawn } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Detect platform and architecture
const platformKey = platform();
const archKey = arch();

// Normalize platform names
let osName = platformKey;
if (platformKey === 'win32') osName = 'win32';
else if (platformKey === 'darwin') osName = 'darwin';
else if (platformKey === 'linux') osName = 'linux';

// Normalize architecture names
let archName = archKey;
if (archKey === 'x64' || archKey === 'amd64') archName = 'x64';
else if (archKey === 'arm64' || archKey === 'aarch64') archName = 'arm64';

// Construct binary name
const ext = platformKey === 'win32' ? '.exe' : '';
const binaryName = `agent-browser-${osName}-${archName}${ext}`;
const binaryPath = join(__dirname, binaryName);

// Check if native binary exists
if (!existsSync(binaryPath)) {
  console.error(`Error: No binary found for ${osName}-${archName}`);
  console.error(`Expected path: ${binaryPath}`);
  console.error(`Run 'npm run build:native' to build for your platform`);
  process.exit(1);
}

// Execute the native binary with all arguments
const spawnOptions = {
  stdio: 'inherit',
  windowsHide: true, // Hide console window on Windows
};

// On Windows, use detached mode to prevent console window
if (platformKey === 'win32') {
  spawnOptions.detached = false; // Keep attached to parent
  spawnOptions.windowsVerbatimArguments = false; // Proper argument escaping
}

const child = spawn(binaryPath, process.argv.slice(2), spawnOptions);

child.on('error', (err) => {
  console.error(`Failed to execute binary: ${err.message}`);
  process.exit(1);
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
