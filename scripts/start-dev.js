const { spawn } = require('child_process');
const path = require('path');

console.log("==================================================");
console.log("🚀 Khởi động Remotion Studio & Downloader API Server Local...");

// 1. Chạy API Server
const server = spawn('node', [path.join(__dirname, 'server.js')], { stdio: 'inherit', shell: true });

// 2. Chạy Remotion Studio
const studio = spawn('npx', ['remotion', 'studio'], { stdio: 'inherit', shell: true });

process.on('SIGINT', () => {
  server.kill();
  studio.kill();
  process.exit();
});
