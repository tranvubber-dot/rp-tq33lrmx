"""Thử tiện ích trong trình duyệt riêng, tắt tiếng. Cách gọi: python thu/thu_tien_ich.py <link một tập> [link khác...]"""
import asyncio, base64, json, os, pathlib, shutil, subprocess, sys, tempfile, time
from playwright.async_api import async_playwright
G = pathlib.Path(__file__).resolve().parent.parent; RA = pathlib.Path(os.environ.get("RA", tempfile.gettempdir())); SO = os.environ.get("CONG", "8931"); THAT = os.environ.get("THAT"); CONG = "https://tranvubber-dot.github.io/rp-tq33lrmx/" if THAT else f"http://127.0.0.1:{SO}/"          # THAT=<thư mục tiện ích tải từ trang thật>: thử đúng cái người ta đang dùng
XEM = """()=>{const n=document.body?.firstElementChild?.shadowRoot;if(!n)return null;const q=s=>n.querySelector(s);return{cho:q('.cho').hidden||q('.chieu').hidden?'':q('.cho p').textContent,ten:q('.ten b').textContent,tap:q('.ten span').textContent,gio:q('.gio').textContent,dai:+q('.keo').max,ghe:n.querySelectorAll('.ghe').length,ban:[...n.querySelectorAll('.doi-ban:not([hidden]) button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join(' '),khung:n.querySelectorAll('.khung iframe').length,sanh:!q('.sanh').hidden,the:n.querySelectorAll('.sanh>.luoi .the').length,duong:location.pathname}}"""
PHIM = "()=>[...document.querySelectorAll('video')].filter(v=>v.readyState>1).map(v=>[+v.currentTime.toFixed(1),Math.round(v.duration||0),v.videoWidth+'x'+v.videoHeight,v.paused?'dừng':'chạy',v.muted?'câm':'có tiếng'])"
KEO = "([t])=>{const k=document.body.firstElementChild.shadowRoot.querySelector('.keo');k.value=t<0?+k.max+t:t;k.dispatchEvent(new Event('change'))}"
async def trinh_duyet(p):
    e = pathlib.Path(tempfile.mkdtemp()); shutil.copytree(THAT or G / "tien-ich", e / "x"); m = json.loads((e / "x/manifest.json").read_text()); m["content_scripts"][0]["matches"].append("http://127.0.0.1/*"); THAT or (e / "x/manifest.json").write_text(json.dumps(m))
    n = e / "x/nen.js"; THAT or n.write_text(n.read_text().replace("const RAP = 'https://tranvubber-dot.github.io/rp-tq33lrmx/'", f"const RAP = '{CONG}'"))
    c = await p.chromium.launch_persistent_context(str(e / "hs"), channel="chromium", headless=True, viewport={"width": 1180, "height": 700}, args=[f"--disable-extensions-except={e/'x'}", f"--load-extension={e/'x'}", "--mute-audio", "--autoplay-policy=document-user-activation-required"])
    return c, (c.service_workers[0] if c.service_workers else await c.wait_for_event("serviceworker", timeout=9000)), e
async def mo(c, w, k, link):
    t = await c.new_page(); t.bat = []; t.loi = []; t.on("popup", lambda q: t.bat.append(q.url[:70])); t.on("console", lambda m: t.loi.append(m.text[:160]) if m.type == "error" and "Rap" in m.text else None); t.on("pageerror", lambda x: t.loi.append(str(x)[:160]))
    await t.goto(CONG + "?k=" + k); await w.evaluate("async([k,l])=>{const t=(await chrome.tabs.query({})).find(t=>(t.url||'').endsWith('?k='+k));await mo(t.id,l)}", [k, link]); return t
async def nhin(t):
    """nhìn trạng thái mà không tính là người xem đã bấm (evaluate của Playwright thì có tính)"""
    if not hasattr(t, "cdp"): t.cdp = await t.context.new_cdp_session(t)
    return (await asyncio.wait_for(t.cdp.send("Runtime.evaluate", {"expression": f"({XEM})()", "returnByValue": True, "userGesture": False}), 5))["result"].get("value")
async def hinh(t):
    ra = []
    for f in t.frames:
        try: ra += [(f.url.split('/')[2], *v) for v in await f.evaluate(PHIM)]
        except Exception: pass
    return ra
async def chup(t, ten):
    try:
        d = await t.context.new_cdp_session(t); r = await asyncio.wait_for(d.send("Page.captureScreenshot", {"format": "jpeg", "quality": 82}), 6); (RA / f"{ten}.jpg").write_bytes(base64.b64decode(r["data"]))
    except Exception as x: print('không chụp được', ten, type(x).__name__, str(x)[:80])
async def cho_chay(t, han, tu=0):
    t0 = time.time(); bam = None; x = None
    while time.time() - t0 < han:
        await asyncio.sleep(.5)
        try: x = await nhin(t)
        except Exception: continue
        if x and "sẵn rồi" in x["cho"] and bam is None: bam = round(time.time() - t0, 1); await t.mouse.click(300, 300)
        if x and not x["cho"] and x["gio"] and any(v[1] > tu + 1 and v[4] == "chạy" for v in await hinh(t)): return round(time.time() - t0, 1), bam, x
        if x and "chưa" in x["cho"]: break
    return None, bam, x
async def tap(c, w, k, link):
    t = await mo(c, w, k, link); s, bam, x = await cho_chay(t, 30); print(f"[{k}] lên hình sau {s} giây (chờ bấm lúc {bam}):", x, await hinh(t), flush=True); await chup(t, f"te_{SO}_1")
    if s is None: return print(f"[{k}] khung:", [f.url[:80] for f in t.frames], t.bat, t.loi)
    await t.evaluate(KEO, [-85]); await asyncio.sleep(9); x = await nhin(t); print(f"[{k}] gần hết tập: {x['khung']} khung,", await hinh(t), flush=True)
    await t.evaluate(KEO, [-4]); d = x["duong"]; t0 = time.time()
    while time.time() - t0 < 14 and (await nhin(t))["duong"] == d: await asyncio.sleep(.4)
    await asyncio.sleep(2.5); x = await nhin(t); print(f"[{k}] qua tập sau {time.time()-t0-2.5:.1f} giây:", x["tap"], x["duong"], x["gio"], f"{x['khung']} khung", await hinh(t), "| cửa sổ bật ra:", t.bat, "| lỗi:", t.loi[:3]); await chup(t, f"te_{SO}_2")
BAM = "([s,i])=>{const e=document.body.firstElementChild.shadowRoot.querySelectorAll(s)[i||0];e.click();return e.textContent}"
async def sanh(c, w, k, link):
    """trang chủ: danh sách phim, tìm, chọn một phim"""
    link, _, tim = link.partition("|"); t0 = time.time(); t = await mo(c, w, k, link); x = None; dau = None
    while time.time() - t0 < 20:
        await asyncio.sleep(.4)
        try: x = await nhin(t)
        except Exception: continue
        if x and x["the"] and dau is None: dau = (round(time.time() - t0, 1), x["the"])
        if x and x["the"] > 300: break
    await asyncio.sleep(1.5); print(f"[sảnh] đầu tiên {dau}, đủ {x and x['the']} phim sau {time.time()-t0:.1f} giây", t.loi[:2], flush=True); await chup(t, f"te_{SO}_sanh")
    if tim:
        n = await t.evaluate("q=>{const r=document.body.firstElementChild.shadowRoot,i=r.querySelector('.o-tim input');i.value=q;i.dispatchEvent(new Event('input'));return [...r.querySelectorAll('.sanh>.luoi .the:not([hidden]) .chu')].map(e=>e.textContent)}", tim); print("[tìm]", tim, "→", n[:6], len(n), flush=True); await chup(t, f"te_{SO}_tim")
        await t.evaluate("()=>document.body.firstElementChild.shadowRoot.querySelector('.sanh>.luoi .the:not([hidden])').click()"); await asyncio.sleep(1.1); await chup(t, f"te_{SO}_cho")
        s, bam, x = await cho_chay(t, 25); print(f"[chọn phim] lên hình sau {s} giây:", x, await hinh(t), "| bật ra:", t.bat, t.loi[:3]); await asyncio.sleep(1); await chup(t, f"te_{SO}_1")
async def ban(c, w, k, link):
    """bảng tập, đổi vietsub giữ chỗ đang coi, toàn màn hình qua tập"""
    t = await mo(c, w, k, link); s, bam, x = await cho_chay(t, 28); print(f"[{k}] lên hình sau {s} giây (bấm {bam}):", x, await hinh(t), t.loi[:3], [f.url[:70] for f in t.frames][2:] if s is None else "", flush=True)
    if s is None: return await chup(t, f"te_{SO}_hong")
    if x["ghe"] > 1: await t.evaluate(BAM, [".duoi .vien", 0]); await asyncio.sleep(.6); await chup(t, f"te_{SO}_tap")
    if x["ban"]:
        await t.evaluate(KEO, [300]); await asyncio.sleep(2); await t.evaluate(BAM, [".doi-ban button", 1]); await asyncio.sleep(1); s, bam, x = await cho_chay(t, 22, 290); print(f"[{k}] đổi vietsub, lên lại sau {s} giây:", x and (x["tap"], x["gio"], x["duong"]), await hinh(t), flush=True)
    await t.mouse.click(400, 300); await asyncio.sleep(.8); print("bấm giữa hình:", await hinh(t)); await chup(t, f"te_{SO}_dung"); await t.keyboard.press("k"); await asyncio.sleep(.6); await t.keyboard.press("f"); await asyncio.sleep(.8); a = await t.evaluate("!!document.fullscreenElement")
    await t.keyboard.press("n"); await asyncio.sleep(7); x = await nhin(t); print("phím N:", x["tap"], x["gio"], "| toàn màn hình trước và sau:", a, await t.evaluate("!!document.fullscreenElement"), "| bật ra:", t.bat, t.loi[:3])
async def noi(c, w, k, link):
    """dán link ở trang Rạp, coi, về lại Rạp: phim phải nằm trên kệ đúng chỗ"""
    t = await c.new_page(); t.bat = []; t.loi = []; t.on("pageerror", lambda x: t.loi.append(str(x)[:160])); t.on("console", lambda m: t.loi.append(m.text[:160]) if m.type == "error" and "127.0.0.1" in str(m.location) else None)
    await t.goto(CONG); await asyncio.sleep(1.2); await chup(t, f"te_{SO}_rap0"); await t.fill("#o-link", link); await t.press("#o-link", "Enter"); s, bam, x = await cho_chay(t, 28); print(f"[nối] dán link, lên hình sau {s} giây (bấm {bam}):", x and (x["ten"], x["tap"]), flush=True)
    await t.evaluate(KEO, [400]); await asyncio.sleep(6.5); await t.evaluate(BAM, [".dau .tron"]); await asyncio.sleep(2.5); x = await nhin(t); print("[nối] lùi một nấc:", "sảnh" if x["sanh"] else "?", x["the"], "phim", flush=True); await chup(t, f"te_{SO}_sanh2")
    del t.cdp; await t.evaluate(BAM, [".tren .tron"]); await asyncio.sleep(2.5); print("[nối] về Rạp:", t.url, await t.evaluate("()=>({h1:document.querySelector('#duoi h1').textContent,dong:document.querySelector('#duoi .dong p').textContent,nut:[...document.querySelectorAll('#duoi .lon > *')].map(e=>e.textContent),trang:[...document.querySelectorAll('#ds-trang button')].map(e=>e.textContent),chan:document.querySelector('#chan').textContent})"), t.loi[:4]); await chup(t, f"te_{SO}_rap1")
async def chua(c, w, k, link):
    """máy chưa có tiện ích: phải thấy lời mời cài"""
    b = await c.browser.new_context(viewport={"width": 1180, "height": 760}) if c.browser else None; t = await (b or c).new_page(); await t.add_init_script("addEventListener('DOMContentLoaded',()=>delete document.documentElement.dataset.tienIch,{capture:true,once:true});new MutationObserver(()=>delete document.documentElement.dataset.tienIch).observe(document.documentElement,{attributes:true})")
    await t.goto(CONG); await asyncio.sleep(1.2); print("[chưa cài]", await t.evaluate("document.querySelector('#duoi').innerText.replace(/\\n+/g,' | ')")); await chup(t, f"te_{SO}_chua"); await t.click("#duoi .lon button"); await asyncio.sleep(.5); await chup(t, f"te_{SO}_cai")
async def nut(c, w, k, link):
    """đang ở trang phim thường, bấm nút Rạp trên thanh trình duyệt; bị lôi sang trang khác; bấm nút lần nữa để thôi"""
    t = await c.new_page(); await t.goto(link, wait_until="commit"); await asyncio.sleep(3); co = "()=>!!document.body?.firstElementChild?.shadowRoot"; print("[nút] chưa bấm:", await t.evaluate(co), flush=True)
    bam = "async l=>{const t=(await chrome.tabs.query({})).find(t=>(t.url||'').startsWith(l));chrome.action.onClicked.dispatch(t);return t.url}"; goc = "/".join(link.split("/")[:3]); await w.evaluate(bam, goc); s, b, x = await cho_chay(t, 28); print(f"[nút] bấm một lần, lên hình sau {s} giây:", x and (x["ten"], x["tap"]), flush=True); await asyncio.sleep(3)
    try: await t.evaluate("()=>{location.href='https://www.wikipedia.org/'}")
    except Exception: pass
    await cho_chay(t, 14); print("[nút] bị lôi sang trang khác thì về lại:", t.url.split("/")[2] == link.split("/")[2], await t.evaluate(co), flush=True)
    await t.evaluate("()=>history.back()"); await asyncio.sleep(2.5); print("[nút] tự bấm Quay lại thì để đi:", t.url.split("/")[2] != link.split("/")[2] or t.url, flush=True); await t.goto(link, wait_until="commit"); await asyncio.sleep(2.5); await w.evaluate(bam, goc); await cho_chay(t, 14); await w.evaluate(bam, goc); await asyncio.sleep(3); print("[nút] bấm lần nữa, trả lại trang thường:", not await t.evaluate(co), t.url.split("/")[2] == link.split("/")[2])
KIEU = {"nut": nut, "sanh": sanh, "ban": ban, "noi": noi, "chua": chua}
async def chinh():
    m = None if THAT else subprocess.Popen([sys.executable, "-m", "http.server", SO, "--bind", "127.0.0.1", "-d", str(G)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        async with async_playwright() as p:
            c, w, e = await trinh_duyet(p); await asyncio.gather(*(KIEU.get(l.split(':')[0], tap)(c, w, chr(97 + i), l.split(':', 1)[1] if l.split(':')[0] in KIEU else l) for i, l in enumerate(sys.argv[1:]))); await c.close(); shutil.rmtree(e, ignore_errors=True)
    finally: m and m.terminate()
if __name__ == "__main__": asyncio.run(chinh())
