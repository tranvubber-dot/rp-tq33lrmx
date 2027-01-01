#!/usr/bin/env python3
"""Đóng gói tiện ích Rạp: bộ mã chiếu phim với bộ mã đọc trang lấy của app iPhone, mặt mũi lấy của trang Rạp, ghép lại rồi nén thành một tệp tải."""
import base64, json, pathlib, re, shutil, subprocess, zipfile
G = pathlib.Path(__file__).resolve().parent.parent; T = G / "tien-ich"; APP = G.parent / "NguoiDepPassport/iPhone/App"; DAU = "// Tạo bằng cong_cu/dong_goi.py, đừng sửa tay\n"
doc = lambda f: (f if isinstance(f, pathlib.Path) else G / f).read_text()

def swift(chu, ten):
    """lấy một khúc mã JavaScript nằm trong tệp Swift"""
    m = re.search(rf'static let {ten} = (#?)"""\n(.*?)\n    """\1', chu, re.S)
    if not m: raise SystemExit(f"App iPhone không còn khúc {ten}")
    s = re.sub(r"(?m)^    ", "", m[2])
    if m[1]: return s
    if re.search(r"(?<!\\)(?:\\\\)*\\\(", s): raise SystemExit(f"Khúc {ten} có chỗ chèn biến của Swift")
    return re.sub(r'\\(u\{([0-9a-fA-F]+)\}|.)', lambda x: chr(int(x[2], 16)) if x[2] else {"n": "\n", "t": "\t", "r": "\r", "0": "\0"}.get(x[1], x[1]), s)
def thay(s, a, b):
    if s.count(a) != 1: raise SystemExit(f"Mã gốc đã đổi, xem lại chỗ này ({s.count(a)} lần): {a[:90]}")
    return s.replace(a, b)

def mo_dun(f):
    """một tệp có import, export thành một hàm trả về những gì nó cho mượn. Tệp nào ở nhà nấy, trùng tên cũng không sao"""
    s = doc(f); can = []
    def nhap(m): can.append(pathlib.Path(m[2]).stem); return "const { " + re.sub(r"(\w+) as (\w+)", r"\1: \2", m[1].strip()) + " } = M_" + pathlib.Path(m[2]).stem
    s = re.sub(r"(?m)^import \{([^}]*)\} from '([^']+)'$", nhap, s)
    if re.search(r"(?m)^import ", s): raise SystemExit(f"{f}: có dòng import lạ")
    ra = []
    for d in re.findall(r"(?m)^export (?:async )?(?:function|class) (\w+)", s): ra.append(d)
    for d in re.findall(r"(?m)^export const ([^\n]*)", s): ra += [d.split("=")[0].strip()] + (re.findall(r"^\w+ = \d+, (\w+) = \d+", d))
    return re.sub(r"(?m)^export ", "", s), can, ra
def khoi(f): s, _, ra = mo_dun(f); return "(() => {\n" + s + "\nreturn { " + ", ".join(ra) + " }\n})()"

# 1. bộ mã nằm trong khung chiếu: cùng gốc với app iPhone, chỉ đổi chỗ nói chuyện với bên ngoài
k = re.sub(r"(?m)^    ", "", re.search(r'static let KICH = #"""\n(.*?)\n    """#', doc(APP / "ManWeb.swift"), re.S)[1])
for a, b in (
    ("if (window.__rap) return; window.__rap = 1;", "if (window.__rap || window === window.top) return; window.__rap = 1;"),
    ("const goc = window === window.top, t0", "const goc = window.parent === window.top, t0"),
    ("gui = o => { try { webkit.messageHandlers.rap.postMessage(o) } catch (_) {} };", "gui = o => { if (o.k === 'bam') return bam(); try { window.top.postMessage({ __rapTin: o }, '*') } catch (_) {} };"),
    ("const css = document.createElement('style');", "const css = document.createElement('style'); window.__rapCss = css;"),
    ("const nhip = () => {", "const nhip = () => { if (!window.__rapMo) return;"),
    ("if (goc && BAN) xepBan();", "if (goc && BAN && window.__rapMo) xepBan();"),
    ("  let cu = '', daSan = false, docHong = '';", """  // ---- nối với phòng chiếu của tiện ích. Phòng chưa cho phép thì nằm im: khung chỉ để đọc trang không bao giờ tự phát
  document.addEventListener('DOMContentLoaded', () => { if (window.__rapMo && goc && BAN && !hang) xepBan(); nhip() });
  document.addEventListener('play', e => { if ((!window.__rapMo || window.__rapCho || window.__rapIm) && /^(VIDEO|AUDIO)$/.test(e.target.tagName)) { e.target.muted = true; if (!window.__rapMo) e.target.pause() } }, true);
  document.addEventListener('keydown', e => { if (!window.__rapMo || e.target.closest && e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return; gui({ k: 'phim', phim: e.key }); if (/^( |Arrow.+|[kfnmp])$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation() } }, true);
  window.addEventListener('message', e => {
    const m = e.data && e.data.__rapLenh; if (!m || e.source !== window.parent && e.source !== window.top) return; const cho = window.__rapCho;
    if (m.ban) window.__rapBan = m.ban; if ('cho' in m) window.__rapCho = m.cho; if ('im' in m) window.__rapIm = m.im; if ('nhin' in m) window.__rapNhin = m.nhin;
    if (m.mo && !window.__rapMo) { window.__rapMo = 1; if (goc && document.readyState !== 'loading' && window.__rapBan && !hang) xepBan(); nhip() }
    if (cho && !window.__rapCho && window.__rapTha) window.__rapTha();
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
  let cu = '', daSan = false, docHong = '';"""),
): k = thay(k, a, b)
n = k.count("loiPhat = e && e.name || '?'")
if n != 2: raise SystemExit(f"Chỗ bắt lỗi phát trong mã app đã đổi ({n} lần)")
k = k.replace("loiPhat = e && e.name || '?'", "loiPhat = e && e.name || '?'; if (loiPhat === 'NotAllowedError') gui({ k: 'xin' })")
(T / "khung.js").write_text(DAU + k + "\n")

# 2. bộ mã đọc trang
js = doc(APP / "Js.swift"); d = doc("cong_cu/doc.goc.js"); chung = khoi("cong_cu/chu.js")
for a, b in [("/*CHU*/0", chung)] + [(f"/*{t.upper()}*/0", swift(js, t).strip().rstrip(";")) for t in ("soi", "them", "oTim")] + [("/*DONGHE*/", swift(js, "doNghe"))] + [(f"/*{t.upper()}*/", swift(js, t)) for t in ("khuc", "du", "hoc", "nhanh", "mucBay")]: d = thay(d, a, b)
(T / "doc.js").write_text(DAU + d)

# 3. phòng chiếu
chu = []
for m in re.findall(r"@font-face\s*{([^}]*)}", doc("rap.css")):
    lay = lambda t: (re.search(rf"{t}\s*:\s*([^;]+)", m) or [0, ""])[1].strip()
    chu.append([lay("font-family").strip("\"'"), lay("font-weight") or "400", base64.b64encode((G / re.search(r"url\([\"']?([^\"')]+)", m)[1]).read_bytes()).decode()])
kieu = re.sub(r"/\*.*?\*/", "", doc("chung.css") + "\n" + doc("cong_cu/phong.css"), flags=re.S); kieu = re.sub(r"\n\s*", "\n", kieu).strip()
p, can, _ = mo_dun("cong_cu/phong.goc.js"); p = thay(thay(p, "/*PHONG_CHU*/[]", json.dumps(chu, ensure_ascii=False)), "/*KIEU*/''", json.dumps(kieu, ensure_ascii=False))
xep = ["mau", "link", "chung", "chu", "bai"]; assert set(can) <= set(xep), can
(T / "phong.js").write_text(DAU + "(() => {\n" + "\n".join(f"const M_{t} = " + khoi(f"cong_cu/{t}.js" if t in ("chu", "bai") else f"{t}.js") for t in xep) + "\n" + p + "\n})()\n")
shutil.copyfile(G / "mau.js", T / "mau.js")

# 4. biểu tượng, soi cú pháp, tệp tải
for c in (16, 48, 128):
    if not (T / f"{c}.png").exists() or (T / f"{c}.png").stat().st_mtime < (G / "icon-512.png").stat().st_mtime: subprocess.run(["sips", "-z", str(c), str(c), str(G / "icon-512.png"), "--out", str(T / f"{c}.png")], check=True, capture_output=True)
for f in ("khung", "doc", "phong", "cau"): subprocess.run(["node", "--check", str(T / f"{f}.js")], check=True)
json.loads(doc("tien-ich/manifest.json")); z = G / "rap-tien-ich.zip"; z.unlink(missing_ok=True)
with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as o:
    for f in sorted(T.iterdir()):
        if f.name[0] != ".": o.write(f, f.name)          # để ngay ở gốc: thả thẳng tệp này vào trang tiện ích là cài được, khỏi giải nén
print("xong", {f.name: f.stat().st_size for f in sorted(T.iterdir())}, "tệp tải", z.stat().st_size)
