"""Mấy trang phim giả để thử tiện ích, chạy trong máy, phim là hình thử không tiếng. Không dính tới trang thật nào.
phim.thu: trang thường, mỗi phim nhiều tập, hai bản. ma.thu: dựng bằng mã, kéo xuống mới ra thêm. khoa.thu: cấm mở trong trang khác. xm.thu: đòi xác minh. may.thu: chỗ để máy phát. qc.thu: quảng cáo."""
import functools, http.server, io, os, pathlib, re, subprocess, threading, time, colorsys, shutil
from PIL import Image, ImageDraw
SO = int(os.environ.get("CONG_GIA", "8960")); T = "http://%s.thu:" + str(SO)
DAU, SAU = "Biển Đường Mưa Đêm Chuyến Bóng Lời Vườn Người Ngôi Vùng Tiếng Khúc Dòng Ánh".split(), "Lặng|Về Nhà|Xa|Trắng|Cuối".split("|")
TEN = [f"{a} {b}" for b in SAU for a in DAU]          # 75 phim
BO = "àáảãạăằắẳẵặâầấẩẫậ=a èéẻẽẹêềếểễệ=e ìíỉĩị=i òóỏõọôồốổỗộơờớởỡợ=o ùúủũụưừứửữự=u ỳýỷỹỵ=y đ=d"
_d = {c: x.split("=")[1] for x in BO.split() for c in x.split("=")[0]}
dang = lambda s: re.sub(r"[^a-z0-9]+", "-", "".join(_d.get(c, c) for c in s.lower())).strip("-")
SL = [dang(t) for t in TEN]
SO_TAP = {0: 12, 1: 5, 2: 4, 3: 0, 4: 3, 5: 4}          # 5: ba tập đầu chung một đoạn mở đầu 22 giây nằm ở ba chỗ khác nhau, tập 4 không có · 0: đủ thứ, 1: có mẩu quảng cáo trong ô phim, 2: bật cửa sổ với lôi đi trang khác, 3: phim lẻ, 4: tập 2 hỏng
tap = lambda i: SO_TAP.get(i, 6)
KHAC = "Sao Chỉ Có Trong Ô Tìm"          # phim này không nằm trong mục nào, phải hỏi ô tìm của trang
@functools.lru_cache(200)
def bia(i):
    h = (i * 47 % 100) / 100; a, b = [tuple(int(x * 255) for x in colorsys.hsv_to_rgb((h + d) % 1, s, v)) for d, s, v in ((0, .75, .8), (.12, .8, .22))]; m = Image.new("RGB", (300, 420)); v = ImageDraw.Draw(m)
    for y in range(420): v.line([(0, y), (300, y)], tuple(int(a[k] + (b[k] - a[k]) * y / 420) for k in range(3)))
    v.ellipse((60 + i * 13 % 90, 70, 200 + i * 13 % 90, 210), fill=tuple(min(255, x + 60) for x in a)); r = io.BytesIO(); m.save(r, "JPEG", quality=80); return r.getvalue()
def tep(thu_muc):
    """phim 130 giây với mẩu quảng cáo 8 giây, làm một lần rồi để dành"""
    k = pathlib.Path(thu_muc); k.mkdir(parents=True, exist_ok=True); ff = shutil.which("ffmpeg") or os.path.expanduser("~/.local/bin/ffmpeg")
    for ten, nguon, dai in (("phim.mp4", "testsrc2=s=480x270:r=12", 130), ("qc.mp4", "mandelbrot=s=480x270:r=12", 8)):
        if not (k / ten).exists(): subprocess.run([ff, "-v", "error", "-y", "-f", "lavfi", "-i", nguon, "-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono", "-t", str(dai), "-c:v", "libx264", "-crf", "36", "-pix_fmt", "yuv420p", "-g", "24", "-c:a", "aac", "-b:a", "16k", "-shortest", "-movflags", "+faststart", str(k / ten)], check=True)
    for n in range(1, 5):
        if not (k / f"bai{n}.mp4").exists(): phim_bai(k / f"bai{n}.mp4", n, ff)
    return k
def phim_bai(ra, n, ff):
    """140 giây toàn mảng sáng tối trôi chậm, hai giây một cảnh. Tập nào cũng có 11 cảnh mở đầu y như nhau, còn lại là cảnh riêng"""
    import numpy as np; R, C, F = 160, 90, 12; p = subprocess.Popen([ff, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{R}x{C}", "-r", str(F), "-i", "-", "-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono", "-shortest", "-vf", "scale=480:270", "-c:v", "libx264", "-crf", str(26 + n), "-pix_fmt", "yuv420p", "-g", "24", "-c:a", "aac", "-b:a", "16k", "-movflags", "+faststart", str(ra)], stdin=subprocess.PIPE)
    dau = {1: 0, 2: 3, 3: 1.25}.get(n, 999); vuon = {}
    for f in range(140 * F):
        t = f / F; trong = dau <= t < dau + 22; c = int((t - dau) // 2) if trong else 1000 * n + int(t // 2); g = (t - dau if trong else t) % 2
        if c not in vuon: r = np.random.default_rng(c + 7); vuon = {c: np.asarray(Image.fromarray((r.random((7, 12)) * 235 + 10).astype("uint8")).resize((R + 24, C + 14), Image.BICUBIC))}
        x = int(g * 10); y = int(g * 6); p.stdin.write(vuon[c][y:y + C, x:x + R].tobytes())
    p.stdin.close(); p.wait()
the = lambda i: f'<div class="item"><a href="/phim/{SL[i]}/" title="{TEN[i]}"><img src="/bia/{i}.jpg" alt="{TEN[i]}" width="150" height="210"><h3>{TEN[i]}</h3></a></div>'
MUC = [("Hành Động", "hanh-dong", 0), ("Tình Cảm", "tinh-cam", 1), ("Cổ Trang", "co-trang", 2)]
CSS = "<style>body{margin:0;background:#223;color:#fff;font:15px sans-serif}.luoi{display:flex;flex-wrap:wrap;gap:12px}.item{width:150px}a{color:#9cf}.qc{height:90px;background:#a00}</style>"
def trang(ten, than, dau=""): return f'<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>{ten}</title><meta property="og:site_name" content="Phim Thử"><link rel="icon" href="/bia/7.jpg" sizes="64x64">{dau}{CSS}</head><body><header><nav><a href="/">Trang chủ</a> ' + " ".join(f'<a href="/the-loai/{s}/">{t}</a>' for t, s, _ in MUC) + f'</nav><form action="/"><input name="s" placeholder="Tìm phim"></form></header><div class="qc">QUẢNG CÁO</div>{than}<footer>chân trang</footer></body></html>'
def bay(ds, tr, goc, ten):
    n = 20; m = (len(ds) + n - 1) // n; k = "".join(f'<a href="{goc}page/{i}/">{i}</a> ' for i in range(1, m + 1)); return trang(ten, f"<h1>{ten}</h1><div class=luoi>" + "".join(the(i) for i in ds[(tr - 1) * n:tr * n]) + f"</div><div class=pagination>{k}</div>")
def phim(i):
    ds = "".join(f'<div class="server"><h4>{t}</h4><ul class="list-episode">' + "".join(f'<li><a href="/xem/{SL[i]}/tap-{n}-{b}.html">{n}</a></li>' for n in range(1, tap(i) + 1 - (b == "tm" and i == 0))) + "</ul></div>" for t, b in (("Thuyết Minh", "tm"), ("Vietsub", "vs"))) if tap(i) else f'<a class="btn" href="/xem/{SL[i]}/full-vs.html">Xem phim</a>'
    return trang(f"Xem phim {TEN[i]} Vietsub | Phim Thử", f'<h1>{TEN[i]}</h1><img src="/bia/{i}.jpg" width="200" height="280"><p class="description">Hai anh em lạc nhau từ nhỏ, hai mươi năm sau gặp lại trên cùng một chuyến tàu mà không ai nhận ra ai.</p>{ds}', f'<meta property="og:title" content="Xem phim {TEN[i]} Vietsub"><meta property="og:image" content="/bia/{i}.jpg"><meta name="description" content="Hai anh em lạc nhau từ nhỏ, hai mươi năm sau gặp lại trên cùng một chuyến tàu mà không ai nhận ra ai.">')
def xem(i, n, b):
    ds = "".join(f'<div class="server"><h4>{t}</h4><ul class="list-episode">' + "".join(f'<li><a href="/xem/{SL[i]}/tap-{k}-{x}.html"{" class=active" if (k, x) == (n, b) else ""}>{k}</a></li>' for k in range(1, tap(i) + 1 - (x == "tm" and i == 0))) + "</ul></div>" for t, x in (("Thuyết Minh", "tm"), ("Vietsub", "vs"))) if tap(i) else ""
    return trang(f"{TEN[i]}{f' tập {n}' if n else ''} | Phim Thử", f'<h1><a href="/phim/{SL[i]}/">{TEN[i]}</a>{f" tập {n}" if n else ""}</h1><div class="player"><iframe src="{T % "may"}/phat/{i}/{n}/{b}" width="800" height="450" allowfullscreen allow="autoplay; fullscreen"></iframe></div>{ds}<div class="qc">QUẢNG CÁO</div>', f'<meta property="og:title" content="{TEN[i]}{f" tập {n}" if n else ""}"><meta property="og:image" content="/bia/{i}.jpg">')
def phat(i, n, b):
    if i == 4 and n == 2: return CSS + "<p>Máy chủ đang bảo trì</p>"
    loi = {1: "const chinh=v.getAttribute('src');let qc=0,xong=0;v.addEventListener('play',()=>{if(!qc&&!xong){qc=1;v.src='/qc.mp4';v.play().catch(()=>{})}});v.addEventListener('ended',()=>{if(qc&&!xong){xong=1;v.src=chinh;v.play().catch(()=>{})}});",
           2: f"addEventListener('click',()=>window.open('{T % 'qc'}/bat'));if(!sessionStorage.da){{sessionStorage.da=1;setTimeout(()=>{{try{{top.location.href='{T % 'qc'}/loi'}}catch(e){{}}}},6500)}}"}.get(i, "")
    return f'<!doctype html><html><head><meta charset="utf-8">{CSS}</head><body><video id="v" src="/{f"bai{n}" if i == 5 else "phim"}.mp4?{i}-{n}-{b}" width="800" height="450" playsinline></video><button class="play" style="position:absolute;left:380px;top:200px">Play</button><script>const v=document.querySelector("#v");document.querySelector(".play").onclick=()=>v.play();v.onclick=()=>v.paused?v.play():v.pause();setTimeout(()=>v.play().catch(()=>{{}}),250);{loi}</script></body></html>'
MA = """<div id=goc class=luoi></div><script>const DS=%s;let co=0;const them=()=>{const g=document.querySelector('#goc');for(const x of DS.slice(co,co+15)){const d=document.createElement('div');d.className='item';d.innerHTML=x;g.append(d)}co+=15};setTimeout(them,400);addEventListener('scroll',()=>{if(innerHeight+scrollY>document.documentElement.scrollHeight-200&&co<DS.length)setTimeout(them,300)})</script>"""
class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"; K = None; DEM = {}
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except (BrokenPipeError, ConnectionResetError): pass
    def ra(self, r, loai="text/html; charset=utf-8", ma=200, them=()):
        r = r.encode() if isinstance(r, str) else r; self.send_response(ma); self.send_header("Content-Type", loai); self.send_header("Content-Length", str(len(r)))
        for k, v in them: self.send_header(k, v)
        self.end_headers(); self.wfile.write(r)
    def do_GET(self):
        d, _, hoi = self.path.partition("?"); h = (self.headers.get("Host") or "").split(".")[0]; H.DEM[h] = H.DEM.get(h, 0) + 1; tu = lambda x: SL.index(x) if x in SL else -1
        if m := re.fullmatch(r"/bia/(\d+)\.jpg", d): return self.ra(bia(int(m[1])), "image/jpeg", them=[("Cache-Control", "max-age=900")])
        if re.fullmatch(r"/(?:phim|qc|bai\d)\.mp4", d): return self.film(H.K / d[1:])
        if h == "may" and (m := re.fullmatch(r"/phat/(\d+)/(\d+)/(\w+)", d)): return self.ra(phat(int(m[1]), int(m[2]), m[3]))
        if h == "qc": return self.ra(CSS + "<h1>TRANG QUẢNG CÁO</h1>")
        khoa = [("X-Frame-Options", "DENY")] if h == "khoa" else []
        if h == "xm":
            if d == "/toi-la-nguoi": return self.ra("", ma=302, them=[("Set-Cookie", "nguoi=1; Path=/"), ("Location", "/")])
            if "nguoi=1" not in (self.headers.get("Cookie") or ""): return self.ra('<!doctype html><title>Just a moment...</title><div id="cf-chl-widget" class="cf-turnstile"></div><h1>Đang kiểm tra trình duyệt</h1><a href="/toi-la-nguoi">Tôi là người</a><script src="/cdn-cgi/challenge-platform/h/b/orchestrate/x.js"></script>', ma=403)
        if m := re.fullmatch(r"/phim/([\w-]+)/", d):
            return self.ra(phim(tu(m[1])), them=khoa) if tu(m[1]) >= 0 else self.ra(phim(9).replace(TEN[9], KHAC), them=khoa) if m[1] == dang(KHAC) else self.ra(trang("Không thấy", "<h1>404</h1>"), ma=404)
        if (m := re.fullmatch(r"/xem/([\w-]+)/(?:tap-(\d+)|full)-(\w+)\.html", d)) and tu(m[1]) >= 0: return self.ra(xem(tu(m[1]), int(m[2] or 0), m[3]), them=khoa)
        if h == "ma" and d == "/": return self.ra(trang("Phim Bằng Mã", MA % repr([the(i) for i in range(60)]).replace("</", "<\\/")))
        if hoi.startswith("s="):
            import urllib.parse; q = dang(urllib.parse.unquote_plus(hoi[2:])); r = [the(i) for i in range(75) if q in SL[i]] + ([f'<div class="item"><a href="/phim/{dang(KHAC)}/" title="{KHAC}"><img src="/bia/99.jpg" alt="{KHAC}" width="150" height="210"><h3>{KHAC}</h3></a></div>'] if q and q in dang(KHAC) else []); return self.ra(trang("Kết quả", "<h1>Kết quả</h1><div class=luoi>" + "".join(r) + "</div>"), them=khoa)
        if m := re.fullmatch(r"/(?:page/(\d+)/)?", d): return self.ra(bay(list(range(50)), int(m[1] or 1), "/", "Phim Thử"), them=khoa)
        if m := re.fullmatch(r"/the-loai/([\w-]+)/(?:page/(\d+)/)?", d): i = [s for _, s, _ in MUC].index(m[1]); return self.ra(bay([k for k in range(75) if k % 3 == i], int(m[2] or 1), f"/the-loai/{m[1]}/", MUC[i][0]), them=khoa)
        self.ra(trang("Không thấy", "<h1>404</h1>"), ma=404)
    def film(self, p):
        b = p.read_bytes(); n = len(b); m = re.match(r"bytes=(\d+)-(\d*)", self.headers.get("Range") or "")
        if not m: return self.ra(b, "video/mp4", them=[("Accept-Ranges", "bytes")])
        x, y = int(m[1]), min(int(m[2]) if m[2] else n - 1, n - 1); self.ra(b[x:y + 1], "video/mp4", 206, [("Accept-Ranges", "bytes"), ("Content-Range", f"bytes {x}-{y}/{n}")])
def chay(thu_muc):
    H.K = tep(thu_muc); s = http.server.ThreadingHTTPServer(("127.0.0.1", SO), H); s.daemon_threads = True; threading.Thread(target=s.serve_forever, daemon=True).start(); return s
if __name__ == "__main__":
    import tempfile; chay(pathlib.Path(tempfile.gettempdir()) / "rap_phim_gia"); print(T % "phim"); time.sleep(1e9)
