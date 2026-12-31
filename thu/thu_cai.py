"""Thử người mới: chưa có tiện ích thì không bao giờ bị đưa sang trang phim, cài xong là phim đang đợi tự chiếu.
Cách gọi: python thu/thu_cai.py <link một tập>. THAT=1 thì thử trang và tệp tải đang nằm trên mạng, không thì dùng tệp trong thư mục này."""
import asyncio, base64, io, mimetypes, os, pathlib, shutil, sys, tempfile, time, urllib.request, zipfile
from playwright.async_api import async_playwright
G = pathlib.Path(__file__).resolve().parent.parent; RA = pathlib.Path(os.environ.get("RA", tempfile.gettempdir())); THAT = os.environ.get("THAT"); RAP = "https://tranvubber-dot.github.io/rp-tq33lrmx/"
SAF = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"
async def nha(c):
    """trả tệp trong thư mục này dưới đúng địa chỉ thật, để thử nguyên bộ sẽ đưa lên mạng"""
    if THAT: return
    async def tra(r):
        f = G / (r.request.url.split("#")[0].split("?")[0][len(RAP):] or "index.html")
        await (r.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(f.name)[0] or "font/woff2") if f.is_file() else r.fulfill(status=404, body=""))
    await c.route(RAP + "**", tra)
async def chup(t, ten):
    d = await t.context.new_cdp_session(t); r = await asyncio.wait_for(d.send("Page.captureScreenshot", {"format": "jpeg", "quality": 84}), 8); (RA / f"{ten}.jpg").write_bytes(base64.b64decode(r["data"])); await d.detach()
async def dan(t, link): await t.locator("#o-link").fill(link); await t.keyboard.press("Enter"); await asyncio.sleep(.9)
O_NGOAI = "()=>[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>!h.startsWith(location.origin))"
async def dung_yen(c, t, ten):
    """bấm hết mọi nút có thể mở phim, lần nào cũng phải ra hộp thoại, trang phải đứng yên"""
    hong = []
    for s in ("#man button", "#duoi .nut.chinh", "#duoi .lon .nut:last-child", "#ghe .ghe:not(.khong)"):
        if await t.locator("#cai[open]").count(): await t.keyboard.press("Escape"); await asyncio.sleep(.2)
        n = t.locator(s).first
        if not await n.count(): hong.append("không có " + s); continue
        await n.click(); await asyncio.sleep(.35)
        if not await t.locator("#cai[open]").count(): hong.append(s + " không ra hộp")
    print(f"[{ten}] đứng yên:", t.url.split("#")[0] == RAP and len(c.pages) == 1, "| link ra ngoài:", await t.evaluate(O_NGOAI), "| hỏng:", hong or "không", flush=True)
async def may(p, ten, link, **k):
    b = await p.chromium.launch(channel="chromium", headless=True, args=["--mute-audio"]); c = await b.new_context(service_workers="block", **k); await nha(c); t = await c.new_page(); loi = []; t.on("pageerror", lambda x: loi.append(str(x)[:120]))
    await t.goto(RAP); await asyncio.sleep(1.2); await chup(t, f"cai_{ten}_1"); await dan(t, link); await chup(t, f"cai_{ten}_2"); print(f"[{ten}] hộp:", await t.locator("#cai-ten").inner_text(), "|", await t.locator("#cai .hang-nut .nut:visible").all_inner_texts(), "| lỗi:", loi or "không"); await dung_yen(c, t, ten); await b.close()
async def cai(p, link):
    e = pathlib.Path(tempfile.mkdtemp()); z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(RAP + "rap-tien-ich.zip", timeout=15).read()) if THAT else G / "rap-tien-ich.zip"); z.extractall(e / "x"); assert (e / "x/manifest.json").is_file(), "tệp tải phải có manifest ngay ở gốc"
    c = await p.chromium.launch_persistent_context(str(e / "hs"), channel="chromium", headless=True, viewport={"width": 1180, "height": 760}, args=["--mute-audio", "--enable-unsafe-extension-debugging"], ignore_default_args=["--disable-extensions"]); await nha(c)
    try:
        t = c.pages[0]; await t.goto(RAP); await asyncio.sleep(1.2); await chup(t, "cai_moi_1"); await dan(t, link); await chup(t, "cai_moi_2"); await dung_yen(c, t, "máy tính")
        if not await t.locator("#cai[open]").count(): await t.locator("#duoi .nut.chinh").click()
        khac = await c.new_page(); await khac.goto("about:blank"); d = await c.browser.new_browser_cdp_session(); t0 = time.time(); r = await d.send("Extensions.loadUnpacked", {"path": str(e / "x")}); print("[cài] tiện ích vào sau", round(time.time() - t0, 1), "giây", r)
        hinh = None
        while time.time() - t0 < 30 and not hinh:
            await asyncio.sleep(.4)
            for f in t.frames:
                try: v = await f.evaluate("()=>[...document.querySelectorAll('video')].filter(v=>v.readyState>1&&v.currentTime>.3).map(v=>v.videoWidth+'x'+v.videoHeight+' '+v.currentTime.toFixed(1)+'s')")
                except Exception: v = None
                if v: hinh = v
        print("[cài] có hình sau", round(time.time() - t0, 1), "giây kể từ lúc cài:", hinh, "| thẻ đang ở trước:", await t.evaluate("document.visibilityState"), "| số thẻ:", len(c.pages), flush=True); await asyncio.sleep(1); await chup(t, "cai_moi_3")
    finally: await c.close(); shutil.rmtree(e, ignore_errors=True)
async def main():
    link = sys.argv[1]
    async with async_playwright() as p:
        ip = p.devices["iPhone 15"]; ip = {k: ip[k] for k in ("user_agent", "viewport", "device_scale_factor", "is_mobile", "has_touch")}
        for r in await asyncio.gather(may(p, "dt", link, **ip), may(p, "safari", link, user_agent=SAF, viewport={"width": 1180, "height": 760}), cai(p, link), return_exceptions=True):
            if isinstance(r, Exception): print("HỎNG", type(r).__name__, str(r)[:300])
asyncio.run(main())
