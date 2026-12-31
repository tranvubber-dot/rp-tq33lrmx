#!/usr/bin/env python3
"""Đóng gói tiện ích Rạp: lấy bộ mã chiếu phim của app iPhone, link.js và phông chữ của bản web, ghép lại, nén thành một tệp tải."""
import base64, pathlib, re, subprocess, zipfile
G = pathlib.Path(__file__).resolve().parent.parent; T = G / "tien-ich"
# 1. bộ mã nằm trong trang phim: cùng gốc với app iPhone, chỉ đổi chỗ nói chuyện với bên ngoài
k = re.search(r'static let KICH = #"""\n(.*?)\n    """#', (G.parent / "NguoiDepPassport/iPhone/App/ManWeb.swift").read_text(), re.S)[1]
def va(a, b):
    global k
    if k.count(a) != 1: raise SystemExit(f"Mã app iPhone đã đổi, xem lại chỗ này ({k.count(a)} lần): {a[:90]}")
    k = k.replace(a, b)
va("if (window.__rap) return; window.__rap = 1;", "if (window.__rap || window === window.top) return; window.__rap = 1;")
va("const goc = window === window.top, t0", "const goc = window.parent === window.top, t0")
va("gui = o => { try { webkit.messageHandlers.rap.postMessage(o) } catch (_) {} };", "gui = o => { if (o.k === 'bam') return bam(); try { window.top.postMessage({ __rapTin: o }, '*') } catch (_) {} };")
va("v.play().catch(e => { loiPhat = e && e.name || '?' });", "v.play().catch(e => { loiPhat = e && e.name || '?'; if (loiPhat === 'NotAllowedError') gui({ k: 'xin' }) });")
va("if (!hang) { if (Date.now() - t0 < 4000) xepBan(); return }", "if (!hang) { if (Date.now() - t0 < 4000) xepBan(); if (!hang && hongBan) xepMay(); return }")
va("      const canhBan = () => {", """      // hàng chỉ có một loại bản: máy này mất phim thì bấm máy kế
      const xepMay = () => {
        for (const x of document.querySelectorAll('button,span,a,li,div')) {
          if (x.childElementCount > 2 || !x.parentElement || chuNut(x).length > 30 || !loaiBan(chuNut(x))) continue;
          const ds = [...x.parentElement.children].filter(y => chuNut(y).length < 31 && loaiBan(chuNut(y)) && !y.matches('a[href*="/"]') && !y.querySelector('a[href*="/"]'));
          if (ds.length > 1 && ds.includes(x)) { const n = ds.find(sangNut) || ds[0]; hang = ds; thuBan = [n, ...ds.filter(y => y !== n)]; lucBan = Date.now(); return }
        }
      };
      const canhBan = () => {""")
va("      let cu = '';\n", """      // ---- nối với phòng chiếu của tiện ích
      document.addEventListener('play', e => { if ((window.__rapCho || window.__rapIm) && e.target.tagName === 'VIDEO') e.target.muted = true }, true);
      document.addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea,select')) return; gui({ k: 'phim', phim: e.key }); if (/^( |Arrow.+|[kfnp])$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation() } }, true);
      window.addEventListener('message', e => {
        const m = e.data && e.data.__rapLenh; if (!m || e.source !== window.parent && e.source !== window.top) return;
        if ('cho' in m) window.__rapCho = m.cho; if ('im' in m) window.__rapIm = m.im;
        if (v) {
          if (m.to != null) v.volume = m.to;
          if (('cho' in m || 'im' in m) && !window.__rapCho && !window.__rapIm && chay) v.muted = false;
          if (m.k === 'phat') v.play().catch(x => { if (x && x.name === 'NotAllowedError') gui({ k: 'xin' }) });
          if (m.k === 'dung') v.pause();
          if (m.k === 'tua') v.currentTime = Math.max(0, Math.min((v.duration || 1e9) - .3, m.t));
        } else if (m.k === 'phat') { lan = 0; lucBam = 0; bam() }
        document.querySelectorAll('iframe').forEach(f => { if (f.contentWindow) f.contentWindow.postMessage({ __rapLenh: m }, '*') });
      });
      gui({ k: 'chao' });
""")
(T / "khung.js").write_text("// Tạo bằng cong_cu/dong_goi.py, đừng sửa tay\n" + re.sub(r"(?m)^    ", "", k) + "\n")
# 2. phòng chiếu
chu = []
for m in re.findall(r"@font-face\s*{([^}]*)}", (G / "rap.css").read_text()):
    lay = lambda t: (re.search(rf"{t}\s*:\s*([^;]+)", m) or [0, ""])[1].strip()
    f = re.search(r"url\([\"']?([^\"')]+)", m)[1]; chu.append([lay("font-family").strip("\"'"), lay("font-weight") or "400", lay("font-stretch") or "normal", base64.b64encode((G / f).read_bytes()).decode()])
import json
p = (G / "cong_cu/phong.goc.js").read_text(); link = re.sub(r"(?m)^export ", "", (G / "link.js").read_text())
for a, b in (("/*LINK*/", link), ("/*CHU*/[]", json.dumps(chu, ensure_ascii=False))):
    assert p.count(a) == 1, a; p = p.replace(a, b)
(T / "phong.js").write_text(p)
# 3. biểu tượng, tệp tải
for c in (16, 48, 128): subprocess.run(["sips", "-z", str(c), str(c), str(G / "icon-512.png"), "--out", str(T / f"{c}.png")], check=True, capture_output=True)
z = G / "rap-tien-ich.zip"
with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as o:
    for f in sorted(T.iterdir()):
        if f.name[0] != ".": o.write(f, "rap-tien-ich/" + f.name)
print("xong", {f.name: f.stat().st_size for f in sorted(T.iterdir())}, "tệp tải", z.stat().st_size)
