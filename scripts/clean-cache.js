const fs = require('fs');
const path = require('path');
const os = require('os');

function cleanCache() {
  console.log("==================================================");
  console.log("🧹 Bắt đầu dọn dẹp bộ nhớ tạm (Cache)...");

  let cleanedCount = 0;

  // 1. Dọn dẹp node_modules/.cache trong dự án
  const projectCache = path.join(__dirname, '..', 'node_modules', '.cache');
  if (fs.existsSync(projectCache)) {
    try {
      fs.rmSync(projectCache, { recursive: true, force: true });
      console.log(`✅ Đã xóa cache dự án: node_modules/.cache`);
      cleanedCount++;
    } catch (err) {
      console.warn(`⚠️ Lỗi khi xóa node_modules/.cache:`, err.message);
    }
  }

  // 2. Dọn dẹp các thư mục tạm Remotion / Chrome / Webpack trong %TEMP%
  const tempDir = os.tmpdir();
  try {
    const files = fs.readdirSync(tempDir);
    for (const file of files) {
      const lower = file.toLowerCase();
      if (
        lower.startsWith('remotion') ||
        lower.startsWith('puppeteer_dev_chrome') ||
        lower.startsWith('terser') ||
        lower.includes('remotion-bundle')
      ) {
        const fullPath = path.join(tempDir, file);
        try {
          fs.rmSync(fullPath, { recursive: true, force: true });
          cleanedCount++;
        } catch (e) {
          // Bỏ qua các file đang bị khóa bởi OS
        }
      }
    }
    console.log(`✅ Đã dọn dẹp các tệp tạm Remotion trong Temp OS.`);
  } catch (err) {
    console.warn("⚠️ Lỗi truy cập thư mục Temp hệ thống:", err.message);
  }

  console.log("🎉 Hoàn tất dọn dẹp Cache hệ thống sạch sẽ!");
  console.log("==================================================");
}

if (require.main === module) {
  cleanCache();
}

module.exports = { cleanCache };
