import urllib.request
import urllib.parse
import json
import ssl
import sys
import os
import io
import re
import subprocess
import time

# Sửa lỗi encoding khi in emoji trên console Windows (cp1252)
if sys.stdout and sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    except Exception:
        pass
if sys.stderr and sys.stderr.encoding != 'utf-8':
    try:
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')
    except Exception:
        pass

def reencode_to_h264_direct(video_path):
    print("🎬 Đang chuẩn hóa codec video (H.264 + AAC) trực tiếp...")
    
    ffmpeg_exe = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "node_modules", "ffmpeg-static", "ffmpeg.exe"))
    if not os.path.exists(ffmpeg_exe):
        ffmpeg_exe = "ffmpeg"

    # Tạo tên file tạm duy nhất theo timestamp để tránh trùng file lock trên Windows
    temp_encoded = video_path + f".tmp_{int(time.time())}.mp4"
    cmd = [
        ffmpeg_exe, "-y",
        "-i", video_path,
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        temp_encoded
    ]
    
    try:
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if res.returncode == 0 and os.path.exists(temp_encoded):
            time.sleep(0.2)
            if os.path.exists(video_path):
                os.remove(video_path)
            os.rename(temp_encoded, video_path)
            print("✅ Đã chuẩn hóa H.264/AAC trực tiếp thành công!")
            return True
    except Exception as e:
        print("⚠️ Cảnh báo chuẩn hóa video:", e)
        if os.path.exists(temp_encoded):
            try: os.remove(temp_encoded)
            except: pass
    return False

def download_tiktok(tiktok_url, output_path):
    clean_url = re.sub(r'\?.*$', '', tiktok_url.strip())
    
    print("==================================================")
    print("🎬 Bắt đầu tải video TikTok không logo...")
    print(f"🔗 Link input: {clean_url}")

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)

    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE

    headers_base = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    }

    success = False

    # ── Phương án 1: SSSTik API ──
    try:
        print("🔄 Kết nối tới server SSSTik...")
        req = urllib.request.Request(
            "https://ssstik.io/abc?url=dl",
            data=urllib.parse.urlencode({'id': clean_url, 'locale': 'en', 'tt': 'RFZzZzZz'}).encode('utf-8'),
            headers={
                **headers_base,
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'HX-Request': 'true',
                'HX-Target': 'target',
                'HX-Current-URL': 'https://ssstik.io/en'
            }
        )
        with urllib.request.urlopen(req, context=ctx, timeout=20) as res:
            html = res.read().decode('utf-8')
            match = (
                re.search(r'href="(https://tikcdn\.io/[^"]+)"', html) or
                re.search(r'href="(https://[^"]+without_watermark[^"]+)"', html) or
                re.search(r'href="(https://api16-[^"]+)"', html)
            )
            if match:
                video_dl_url = match.group(1)
                print("⏬ Đang tải video từ CDN...")
                dl_req = urllib.request.Request(video_dl_url, headers={**headers_base, 'Referer': 'https://ssstik.io/'})
                with urllib.request.urlopen(dl_req, context=ctx, timeout=90) as vres:
                    file_bytes = vres.read()
                    with open(output_path, 'wb') as f:
                        f.write(file_bytes)
                success = True
    except Exception as e:
        print(f"⚠️ SSSTik chưa phản hồi: {e}")

    # ── Phương án 2: TikWM API Fallback ──
    if not success:
        try:
            print("🔄 Thử phương án 2 (TikWM)...")
            api_url = "https://www.tikwm.com/api/"
            data = urllib.parse.urlencode({'url': clean_url, 'hd': 1}).encode('utf-8')
            req = urllib.request.Request(
                api_url,
                data=data,
                headers={
                    **headers_base,
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            )
            with urllib.request.urlopen(req, context=ctx, timeout=20) as response:
                res_json = json.loads(response.read().decode('utf-8'))
                if res_json.get('code') == 0 and 'data' in res_json:
                    video_url = res_json['data'].get('play') or res_json['data'].get('hdplay')
                    dl_req = urllib.request.Request(video_url, headers=headers_base)
                    with urllib.request.urlopen(dl_req, context=ctx, timeout=90) as vres:
                        file_bytes = vres.read()
                        with open(output_path, 'wb') as f:
                            f.write(file_bytes)
                    success = True
        except Exception as e:
            print(f"⚠️ TikWM lỗi: {e}")

    if success and os.path.exists(output_path):
        reencode_to_h264_direct(output_path)
        size_mb = round(os.path.getsize(output_path) / (1024 * 1024), 2)
        print(f"✅ THÀNH CÔNG! Đã lưu video KHÔNG LOGO vào: {output_path} ({size_mb} MB)")
        print("==================================================")
        return True
    else:
        print("❌ Không thể tải video TikTok. Vui lòng kiểm tra lại đường dẫn link!")
        print("==================================================")
        return False

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Sử dụng: python download-tiktok.py <LINK_TIKTOK> [OUTPUT_PATH]")
        sys.exit(1)

    url = sys.argv[1]
    output = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), "..", "public", "input-video.mp4")
    download_tiktok(url, output)
