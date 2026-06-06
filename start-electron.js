// Cross-platform helper to start Electron without ELECTRON_RUN_AS_NODE
// This is needed because some environments set ELECTRON_RUN_AS_NODE=1
// which makes Electron run in Node.js mode instead of browser mode.

const { spawn } = require('child_process');
const path = require('path');

// Get the electron binary path
const electronPath = require('electron');

// Unset ELECTRON_RUN_AS_NODE in the child process
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const child = spawn(electronPath, ['.'], {
  stdio: 'inherit',
  env,
  windowsHide: false,
});

child.on('close', (code) => {
  process.exit(code);
});
