"""Đồ nghề thử tiện ích trong trình duyệt riêng, tắt tiếng. Mọi link đưa vào từ ngoài, trong này không ghi trang nào."""
import asyncio, atexit, base64, functools, http.server, json, os, pathlib, shutil, signal, sys, tempfile, threading, time
from playwright.async_api import async_playwright
G = pathlib.Path(__file__).resolve().parent.parent; RA = pathlib.Path(os.environ.get("RA", tempfile.gettempdir())); SO = os.environ.get("CONG", "8941"); THAT = os.environ.get("THAT"); CONG = "https://tranvubber-dot.github.io/rp-tq33lrmx/" if THAT else f"http://127.0.0.1:{SO}/"          # THAT=<thư mục tiện ích tải từ trang thật>: thử đúng cái người ta đang dùng
XEM = """()=>{const n=document.body?.firstElementChild?.shadowRoot;if(!n)return null;const q=s=>n.querySelector(s),c=s=>(q(s)?.textContent||'').trim(),hien=s=>{const e=q(s);return !!e&&!e.hidden};
return{cho:q('.cho')?.classList.contains('tan')===false?[c('.cho strong'),c('.cho p'),[...n.querySelectorAll('.cho .hang-nut button')].map(b=>b.textContent||b.title).join(' | ')].filter(Boolean).join(' / '):'',tang:['.may','.trang-phim','.sanh'].find(hien)||'',ten:c('.may .hang-ten strong'),phu:c('.may .hang-ten span'),gio:c('.may .hang-keo span'),dai:Math.round(+q('.may .keo')?.max||0),nut:[...n.querySelectorAll('.may .hang-nut button:not([hidden])')].map(b=>b.textContent||b.title).join(' | '),khung:n.querySelectorAll('.may .khung iframe').length,doc:n.querySelectorAll('.kho-doc iframe').length,phim:hien('.trang-phim')?[c('.trang-phim h1'),c('.trang-phim .so-tap'),c('.trang-phim .chinh'),[...n.querySelectorAll('.trang-phim .chon-mot button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join(' ')]:null,sanh:hien('.sanh')?[c('.ten-trang h1'),c('.dau-luoi'),n.querySelectorAll('.sanh .luoi .the').length,n.querySelectorAll('.hang-ngang .the').length]:null,duong:location.pathname,lui:history.length}}"""
PHIM = "()=>[...document.querySelectorAll('video')].filter(v=>v.readyState>1).map(v=>[+v.currentTime.toFixed(1),Math.round(v.duration||0),v.videoWidth+'x'+v.videoHeight,v.paused?'dừng':'chạy',v.muted?'câm':'có tiếng'])"
KEO = "([t])=>{const k=document.body.firstElementChild.shadowRoot.querySelector('.may .keo');k.value=t<0?+k.max+t:t;k.dispatchEvent(new Event('change'))}"
BAM = "([s,i,chu])=>{const d=[...document.body.firstElementChild.shadowRoot.querySelectorAll(s)].filter(x=>!chu||x.textContent.includes(chu)||x.getAttribute('aria-label')===chu),e=d[i||0];if(!e)return 'không thấy '+s;e.click();return e.textContent||e.title}"
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except (BrokenPipeError, ConnectionResetError): pass
def phuc_vu(thu_muc=G):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", int(SO)), functools.partial(H, directory=str(thu_muc))); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
signal.signal(signal.SIGTERM, lambda *_: sys.exit(1))          # bị dừng giữa chừng cũng phải dọn
def hop_tam():
    """thư mục tạm của một lượt thử, xong lượt là tự xoá: mỗi hồ sơ trình duyệt nặng mấy trăm MB"""
    e = pathlib.Path(tempfile.mkdtemp(prefix="rap_thu_")); atexit.register(shutil.rmtree, e, True); return e
async def trong_tron(p, rong=1440, cao=860, **them):
    """trình duyệt chưa cài gì"""
    e = hop_tam(); return await p.chromium.launch_persistent_context(str(e / "hs"), channel="chromium", headless=True, viewport={"width": rong, "height": cao}, args=["--mute-audio", "--host-resolver-rules=MAP *.thu 127.0.0.1", "--disk-cache-size=40000000"], **them), e
async def trinh_duyet(p, rong=1440, cao=860, tu_phat=False, hs=None):
    e = hop_tam(); shutil.copytree(THAT or os.environ.get("TI") or G / "tien-ich", e / "x")
    if not THAT:
        m = json.loads((e / "x/manifest.json").read_text()); m["content_scripts"][0]["matches"].append("http://127.0.0.1/*"); (e / "x/manifest.json").write_text(json.dumps(m)); n = e / "x/nen.js"; n.write_text(n.read_text().replace("const RAP = 'https://tranvubber-dot.github.io/rp-tq33lrmx/'", f"const RAP = '{CONG}'"))
    c = await p.chromium.launch_persistent_context(str(hs or e / "hs"), channel="chromium", headless=True, viewport={"width": rong, "height": cao}, args=[f"--disable-extensions-except={e/'x'}", f"--load-extension={e/'x'}", "--mute-audio", "--host-resolver-rules=MAP *.thu 127.0.0.1", "--disk-cache-size=40000000", "--media-cache-size=20000000", "--autoplay-policy=" + ("no-user-gesture-required" if tu_phat else "document-user-activation-required")])
    w = c.service_workers[0] if c.service_workers else await c.wait_for_event("serviceworker", timeout=9000); w.on("console", lambda m: print("   [nền]", m.text[:200]) if m.type == "error" else None); return c, w, e
def nghe(t):
    t.bat = []; t.loi = []; t.on("popup", lambda q: t.bat.append(q.url[:70])); t.on("console", lambda m: t.loi.append(m.text[:220]) if m.type == "error" and "chrome-extension" in (str(m.location.get("url", "")) + m.text) else None); t.on("pageerror", lambda x: t.loi.append(str(x)[:220]) if "chrome-extension" in str(x.stack or "") else None); return t
async def mo(c, w, link, vao=None):
    """mở một link y như bấm trong trang Rạp"""
    t = nghe(await c.new_page()); await t.goto(CONG + "thu/trong.html?k=" + str(id(t))); t.luc = time.time()
    await t.evaluate("([l,v])=>postMessage({rapMo:l,...v},location.origin)", [link, vao or {}]); return t
async def nhin(t):
    """nhìn trạng thái mà không tính là người xem đã bấm (evaluate của Playwright thì có tính)"""
    try:
        if not hasattr(t, "cdp"): t.cdp = await t.context.new_cdp_session(t)
        return (await asyncio.wait_for(t.cdp.send("Runtime.evaluate", {"expression": f"({XEM})()", "returnByValue": True, "userGesture": False}), 6))["result"].get("value")
    except Exception: return None
O = """([s,i,chu])=>{const S=document.body.firstElementChild?.shadowRoot||document,d=[...S.querySelectorAll(s)].filter(x=>x.getClientRects().length&&(!chu||x.textContent.trim()===chu||x.getAttribute('aria-label')===chu||x.textContent.includes(chu))),e=d.at(i);if(!e)return null;e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=S.elementFromPoint(x,y);return{x,y,chu:(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,60),che:!h||!(e.contains(h)||h.contains(e))?(h?h.className||h.tagName:'ngoài màn'):'',so:d.length}}"""
async def bam(t, s, i=0, chu='', nut='left'):
    """đưa chuột tới đúng chỗ rồi bấm thật, nút bị cái khác che thì báo ngay"""
    o = await t.evaluate(O, [s, i, chu])
    if not o: raise AssertionError(f"không thấy {s} {chu}")
    if o["che"]: await asyncio.sleep(.5); o = await t.evaluate(O, [s, i, chu])
    if o["che"]: raise AssertionError(f"{s} {chu} bị che bởi {o['che']}")
    await t.mouse.click(o["x"], o["y"], button=nut); return o["chu"]
async def hinh(t):
    ra = []
    for f in t.frames:
        try: ra += [(f.url.split('/')[2], *v) for v in await f.evaluate(PHIM)]
        except Exception: pass
    return ra
async def chup(t, ten):
    try:
        d = await t.context.new_cdp_session(t); r = await asyncio.wait_for(d.send("Page.captureScreenshot", {"format": "jpeg", "quality": 84}), 9); (RA / f"{ten}.jpg").write_bytes(base64.b64decode(r["data"])); await d.detach()
    except Exception as x: print('không chụp được', ten, type(x).__name__, str(x)[:80])
async def cho_toi(t, xong, han=30, buoc=.25):
    """chờ tới khi xong(x) đúng. Trả về (giây, x)"""
    t0 = time.time(); x = None
    while time.time() - t0 < han:
        x = await nhin(t) or x
        if x and xong(x): return round(time.time() - t0, 1), x
        await asyncio.sleep(buoc)
    return None, x
async def cho_chay(t, han=30, tu=0):
    """chờ phim lên hình, gặp nút Phát thì bấm một cái như người xem"""
    t0 = time.time(); bam = None; x = None
    while time.time() - t0 < han:
        await asyncio.sleep(.25); x = await nhin(t) or x
        if x and "sẵn rồi" in x["cho"] and bam is None: bam = round(time.time() - t0, 1); await t.mouse.click(300, 300)
        if x and not x["cho"] and x["tang"] == ".may" and x["gio"] and any(v[1] > tu + 1 and v[4] == "chạy" for v in await hinh(t)): return round(time.time() - t0, 1), bam, x
        if x and "chưa lên hình" in x["cho"]: break
    return None, bam, x
