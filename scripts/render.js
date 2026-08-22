const { spawnSync } = require('child_process');
const { cleanCache } = require('./clean-cache');
const path = require('path');
const fs = require('fs');

// Nhận tham số tên file output nếu có
let outputFile = 'out/cr7xemtrandau.mp4';
const lastArg = process.argv[process.argv.length - 1];
if (lastArg && lastArg.endsWith('.mp4')) {
  outputFile = lastArg;
}

// Đảm bảo thư mục out/ tồn tại
const outDir = path.dirname(path.resolve(outputFile));
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Dọn dẹp cache trước khi đóng gói Webpack để tránh lỗi wasm-hash trên Node v24
cleanCache();

console.log("==================================================");
console.log("🎬 Bắt đầu tiến trình Render video SIÊU TỐC...");
console.log(`📹 File đầu ra mong muốn: ${outputFile}`);

const renderCommand = `npx remotion render src/index.ts MyComp "${outputFile}" --gl=angle --timeout=600000`;

console.log(`🚀 Thực thi: ${renderCommand}`);
const result = spawnSync(renderCommand, { stdio: 'inherit', shell: true });

if (result.status === 0) {
  console.log(`✅ RENDER THÀNH CÔNG! Video đã xuất tại: ${outputFile}`);
} else {
  console.error(`⚠️ Tiến trình render kết thúc với mã lỗi: ${result.status}`);
}

// Tự động dọn dẹp cache sau mỗi lần render
cleanCache();
