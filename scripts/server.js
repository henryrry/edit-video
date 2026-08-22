const http = require('http');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const PORT = 3001;

const HTML_UI = `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>TikTok Video Downloader - Tool AI Remotion</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background: #0f172a; color: #f8fafc; display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 20px; }
    .card { background: rgba(30, 41, 59, 0.8); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 24px; padding: 32px; width: 100%; max-width: 520px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); backdrop-filter: blur(20px); }
    h1 { font-size: 22px; color: #38bdf8; margin-bottom: 8px; display: flex; align-items: center; gap: 8px; }
    p { font-size: 14px; color: #94a3b8; margin-bottom: 24px; }
    .form-group { margin-bottom: 16px; }
    label { display: block; font-size: 13px; font-weight: 600; color: #cbd5e1; margin-bottom: 6px; }
    input { width: 100%; padding: 14px 16px; border-radius: 12px; border: 1px solid #334155; background: #0f172a; color: #fff; font-size: 14px; outline: none; transition: all 0.2s; }
    input:focus { border-color: #38bdf8; box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2); }
    button { width: 100%; padding: 16px; border-radius: 12px; border: none; background: linear-gradient(135deg, #0284c7, #2563eb); color: white; font-weight: 700; font-size: 15px; cursor: pointer; transition: all 0.2s; margin-top: 8px; }
    button:hover { opacity: 0.95; transform: translateY(-1px); }
    button:disabled { background: #475569; cursor: not-allowed; transform: none; }
    .status { margin-top: 20px; padding: 12px 16px; border-radius: 12px; font-size: 13px; word-break: break-all; display: none; }
    .status.show { display: block; }
    .status.loading { background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }
    .status.success { background: rgba(34, 197, 94, 0.15); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.3); }
    .status.error { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }
  </style>
</head>
<body>
  <div class="card">
    <h1>🚀 TikTok Video Downloader</h1>
    <p>Tải video TikTok sạch logo + chuẩn hóa H.264 (0% Quota AI). Nhập thông tin bên dưới để đưa thẳng vào Remotion Studio!</p>

    <div class="form-group">
      <label>📌 Link TikTok:</label>
      <input type="text" id="urlInput" placeholder="https://www.tiktok.com/@user/video/123456789">
    </div>

    <div class="form-group">
      <label>📝 Tên File Video (Tùy chọn):</label>
      <input type="text" id="nameInput" placeholder="Ví dụ: musialachanthuong, cr7, video1">
    </div>

    <button id="dlBtn" onclick="startDownload()">⏬ TẢI VIDEO & NẠP VÀO EDIT</button>

    <div id="statusBox" class="status"></div>
  </div>

  <script>
    async function startDownload() {
      const url = document.getElementById('urlInput').value.trim();
      const name = document.getElementById('nameInput').value.trim();
      const btn = document.getElementById('dlBtn');
      const statusBox = document.getElementById('statusBox');

      if (!url) {
        statusBox.className = 'status show error';
        statusBox.innerText = '⚠️ Vui lòng dán link TikTok!';
        return;
      }

      btn.disabled = true;
      btn.innerText = '⏳ Đang tải video sạch logo & mã hóa H.264...';
      statusBox.className = 'status show loading';
      statusBox.innerText = '🔄 Hệ thống đang tải video và chuyển đổi codec...';

      try {
        const res = await fetch('/api/download', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url, name })
        });
        const data = await res.json();
        if (data.success) {
          statusBox.className = 'status show success';
          statusBox.innerText = '✅ THÀNH CÔNG! Đã cập nhật Composition sang file: ' + data.fileName;
          document.getElementById('urlInput').value = '';
        } else {
          statusBox.className = 'status show error';
          statusBox.innerText = '❌ Lỗi: ' + (data.error || 'Tải thất bại');
        }
      } catch (e) {
        statusBox.className = 'status show error';
        statusBox.innerText = '❌ Lỗi kết nối Server: ' + e.message;
      } finally {
        btn.disabled = false;
        btn.innerText = '⏬ TẢI VIDEO & NẠP VÀO EDIT';
      }
    }
  </script>
</body>
</html>
`;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Trả về trang Web Downloader độc lập ở trang chủ http://localhost:3001
  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML_UI);
    return;
  }

  if (req.method === 'POST' && req.url === '/api/download') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { url, name } = JSON.parse(body);
        if (!url || !url.trim()) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'Vui lòng dán link TikTok!' }));
          return;
        }

        let fileName = (name || 'input-video').trim();
        if (!fileName.endsWith('.mp4')) fileName += '.mp4';

        const publicDir = path.join(__dirname, '..', 'public');
        const outputPath = path.join(publicDir, fileName);

        console.log(`==================================================`);
        console.log(`🎬 [Host Downloader] Link=${url}, File=${fileName}`);

        const pyScript = path.join(__dirname, 'download-tiktok.py');
        const cmd = `python "${pyScript}" "${url}" "${outputPath}"`;

        exec(cmd, (err, stdout, stderr) => {
          if (err) {
            console.error("❌ Lỗi tải video:", stderr || err.message);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: stderr || err.message }));
            return;
          }

          console.log(stdout);

          // Cập nhật Composition.tsx tự động đổi tên src
          const compPath = path.join(__dirname, '..', 'src', 'Composition.tsx');
          if (fs.existsSync(compPath)) {
            let compContent = fs.readFileSync(compPath, 'utf-8');
            compContent = compContent.replace(
              /src=\{staticFile\("[^"]+"\)\}/g,
              `src={staticFile("${fileName}")}`
            );
            fs.writeFileSync(compPath, compContent, 'utf-8');
            console.log(`✅ Đã tự động đổi video nguồn trong Composition.tsx thành: ${fileName}`);
          }

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, fileName }));
        });
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: e.message }));
      }
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`🚀 Trang Web Tải Video Tách Biệt (Host Local) đang chạy tại: http://localhost:${PORT}`);
});
