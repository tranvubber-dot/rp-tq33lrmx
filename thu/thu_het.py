"""Thử hết tiện ích với trang Rạp trên trang phim giả chạy trong máy, tắt tiếng, không ra mạng.
python thu/thu_het.py [tên nhóm…]   nhóm: sanh phim may dem quang_cao le hong khoa xac_minh nut ma hep mo_dau nut_dau rap"""
import sys, os, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent)); os.environ.setdefault("CONG", "8953")
from may_thu import *; import may_thu, re, trang_gia as G2; from trang_gia import H as H3
T = G2.T % "phim"; KQ = []
def dung(ten, ok, them=""): KQ.append(bool(ok)); print("  ✓" if ok else "  ✗ HỎNG", ten, "" if ok else str(them)[:700], flush=True); return ok
Q = "(s)=>{const S=document.body.firstElementChild?.shadowRoot||document;return [...S.querySelectorAll(s)].filter(x=>x.getClientRects().length).map(x=>(x.textContent||'').trim())}"
chu = lambda t, s: t.evaluate(Q, s)
bao = lambda t: t.evaluate("()=>{const b=document.body.firstElementChild.shadowRoot.querySelector('.bao');return b&&b.matches(':popover-open')?b.textContent:''}")
kho = lambda w, k=None: w.evaluate("k=>chrome.storage.local.get(k)", k)
async def sanh(c, w, o=T + "/", so=20, han=25):
    t = await mo(c, w, o); s, x = await cho_toi(t, lambda x: x["sanh"] and not x["cho"] and x["sanh"][2] >= so, han); assert s is not None, x; return t
async def trang_phim(c, w, i, vao=None):
    t = await mo(c, w, f"{T}/phim/{G2.SL[i]}/", vao); s, x = await cho_toi(t, lambda x: x["phim"] and not x["cho"], 25); assert s is not None, x; return t, x
async def chieu(t, han=25, tu=0):
    s, b, x = await cho_chay(t, han, tu); assert s is not None, x; return s, b, x
khung = lambda t: next((f.url for f in t.frames if "may.thu" in f.url), "")

async def nhom_sanh(c, w):
    t = await sanh(c, w); s, x = await cho_toi(t, lambda x: "đang lấy" not in x["sanh"][1], 40); dung("lấy đủ 75 phim, đi hết các mục", x["sanh"][1].startswith("75 phim"), x["sanh"]); dung("tên trang", x["sanh"][0] == "Phim Thử", x["sanh"][0])
    dung("không hiện quảng cáo của trang", "QUẢNG CÁO" not in await t.evaluate("document.body.innerText")); dau = (await chu(t, ".sanh .luoi .the"))[0]
    await bam(t, ".dau-luoi button"); await asyncio.sleep(.6); x = await chu(t, ".sanh .luoi .the"); dung("xếp theo tên", x[0].startswith("Ánh") and x[0] != dau, x[:3]); await bam(t, ".dau-luoi button"); await asyncio.sleep(.4)
    await t.keyboard.press("/"); await t.keyboard.type("bien ve"); await asyncio.sleep(1.2); x = await chu(t, ".sanh .luoi .the"); dung("gõ không dấu vẫn ra phim", x and x[0].startswith("Biển Về Nhà"), x[:3])
    await t.keyboard.press("Escape"); await asyncio.sleep(.3); await t.keyboard.press("/"); await t.keyboard.type("sao chi co"); s, x = await cho_toi(t, lambda x: x["sanh"] and x["sanh"][2] == 1, 14); dung("phim không có trong danh sách thì hỏi ô tìm của trang", s is not None, x and x["sanh"]); dung("đúng phim đó", (await chu(t, ".sanh .luoi .the"))[0].startswith(G2.KHAC))
    await t.keyboard.press("Escape"); await asyncio.sleep(.3); await t.keyboard.press("/"); await t.keyboard.type("zzz khong co"); await asyncio.sleep(6.5); dung("tìm không ra thì nói rõ", "không có phim nào tên vậy" in ''.join(await chu(t, ".kho-luoi .goi")), await chu(t, ".kho-luoi .goi")); await bam(t, ".sanh .o-tim button"); await asyncio.sleep(.5); dung("bấm dấu nhân thì hiện lại đủ", (await nhin(t))["sanh"][2] >= 20)
    await t.reload(); s, x = await cho_toi(t, lambda x: x["sanh"] and not x["cho"] and x["sanh"][1].startswith("7"), 15); dung(f"vào lại có liền danh sách ({s} giây)", s is not None and s < 3, x); dung("không lỗi, không cửa sổ lạ", not t.loi and not t.bat, [t.loi, t.bat]); await t.close()

async def nhom_phim(c, w):
    t, x = await trang_phim(c, w, 0); dung("đủ 12 tập, tên gọn", x["phim"][0] == G2.TEN[0] and x["phim"][1].startswith("12 tập"), x["phim"]); dung("có hai bản, chọn sẵn thuyết minh", x["phim"][3] == "Thuyết minh* Vietsub", x["phim"][3]); dung("lời giới thiệu", "Hai anh em" in ''.join(await chu(t, ".trang-phim p")), await chu(t, ".trang-phim p"))
    await bam(t, ".trang-phim button", 0, "Thích"); await asyncio.sleep(.5); m = (await kho(w, "xem"))["xem"]; k = next(iter(m)); dung("bấm Thích là nhớ", m[k].get("thich") is True, m)
    await bam(t, ".trang-phim button", 0, "Thêm"); await asyncio.sleep(.5); x = await chu(t, "[popover] button"); dung("bảng việc thêm", any("Đọc lại" in a for a in x) and any("Chép link" in a for a in x), x); await bam(t, "[popover] button", 0, "Chép link phim"); await asyncio.sleep(.6); dung("chép link phim cả ở trang không có khoá", "Đã chép" in (await bao(t) or ''), await bao(t)); await bam(t, ".trang-phim button", 0, "Thêm"); await asyncio.sleep(.5); await bam(t, "[popover] button", 0, "Đọc lại các tập"); await asyncio.sleep(.2); s, _ = None, None
    for _ in range(40):
        await asyncio.sleep(.25); s = await bao(t)
        if s and "Đã chép" not in s: break
    dung("đọc lại các tập", "tập mới" in (s or ''), s); await bam(t, ".chon-mot button", 0, "Vietsub"); await asyncio.sleep(.5); dung("đổi sang vietsub", (await nhin(t))["phim"][3] == "Thuyết minh Vietsub*")
    await bam(t, ".trang-phim .ghe", 2); await chieu(t); dung("ghế 3 chiếu đúng tập 3 vietsub", khung(t).endswith("/phat/0/3/vs"), khung(t)); await t.keyboard.press("Escape"); await asyncio.sleep(.7); await bam(t, ".chon-mot button", 0, "Thuyết minh"); await asyncio.sleep(.4)
    await bam(t, ".trang-phim .chinh"); await chieu(t); dung("nút trắng xem tiếp tập 3, bản thuyết minh", khung(t).endswith("/phat/0/3/tm"), khung(t)); dung("không lỗi, không cửa sổ lạ", not t.loi and not t.bat, [t.loi, t.bat]); await t.close()

async def nhom_may(c, w):
    t = await mo(c, w, f"{T}/xem/{G2.SL[0]}/tap-3-vs.html"); s, b, x = await chieu(t); dung(f"dán link một tập là chiếu ({s} giây)", "Tập 3" in x["ten"], x); await asyncio.sleep(2); dung("dán link vietsub vẫn qua bản thuyết minh", khung(t).endswith("/3/tm"), khung(t)); x = await nhin(t); dung("đọc được tên phim với 12 ghế", x["phu"] == G2.TEN[0] and "ghế" in x["nut"].lower() or "tập" in x["nut"].lower(), x)
    h = await hinh(t); dung("có tiếng", any(v[5] == "có tiếng" for v in h), h); await t.keyboard.press(" "); await asyncio.sleep(.6); dung("phím cách dừng", all(v[4] == "dừng" for v in await hinh(t)), await hinh(t)); await t.keyboard.press(" "); await asyncio.sleep(.6); dung("phím cách chạy tiếp", any(v[4] == "chạy" for v in await hinh(t)))
    a = (await hinh(t))[0][1]; await t.keyboard.press("ArrowRight"); await asyncio.sleep(.8); b1 = (await hinh(t))[0][1]; dung("phím phải tới 10 giây", 8 < b1 - a < 13, [a, b1]); await t.keyboard.press("ArrowLeft"); await asyncio.sleep(.8); b2 = (await hinh(t))[0][1]; dung("phím trái lùi 10 giây", b2 < b1 - 7, [b1, b2])
    await t.mouse.move(700, 400); await t.mouse.move(720, 420); await asyncio.sleep(.5); await bam(t, ".may button", 0, "Chọn tập"); await asyncio.sleep(.8); await chup(t, "h_may_ghe"); await bam(t, ".may .ghe", 4); await chieu(t); dung("chọn ghế 5 trong lúc xem", (await nhin(t))["ten"] == "Tập 5", (await nhin(t))["ten"])
    await t.evaluate(KEO, [60]); await asyncio.sleep(1); await t.mouse.move(650, 400); await t.mouse.move(690, 430); await asyncio.sleep(.4); await bam(t, ".may button", 0, "Thuyết minh"); s, b, x = await chieu(t, 25, 55); g = (await hinh(t))[0][1]; dung("đổi bản giữa chừng vẫn đúng giây", khung(t).endswith("/5/vs") and 58 < g < 75, [khung(t), g]); await bam(t, ".may button", 0, "Vietsub"); await chieu(t, 25, 55)
    await t.evaluate("()=>{const k=document.body.firstElementChild.shadowRoot.querySelector('.may input[type=range]:not(.keo)');k.value=.4;k.dispatchEvent(new Event('input'));k.dispatchEvent(new Event('change'))}"); await asyncio.sleep(.6); dung("nhớ mức tiếng", abs((await kho(w, "to")).get("to", 1) - .4) < .02, await kho(w, "to"))
    await t.keyboard.press("f"); await asyncio.sleep(.8); dung("phím f mở toàn màn hình", await t.evaluate("!!document.fullscreenElement")); await t.evaluate(KEO, [-60]); s, x = await cho_toi(t, lambda x: x["khung"] == 2, 12); dung("gần hết tập thì nạp sẵn tập kế", s is not None, x); await t.evaluate(KEO, [-3]); s, x = await cho_toi(t, lambda x: x["ten"] == "Tập 6", 12, .1); t0 = time.time(); await chieu(t, 10); dung(f"hết tập tự qua tập 6 ({time.time()-t0:.1f} giây)", s is not None and khung(t).endswith("/6/tm"), khung(t)); dung("vẫn đang toàn màn hình", await t.evaluate("!!document.fullscreenElement")); await t.keyboard.press("f"); await asyncio.sleep(.5)
    await t.evaluate(KEO, [40]); await asyncio.sleep(1); await t.keyboard.press("n"); await chieu(t); dung("phím n qua tập kế", (await nhin(t))["ten"] == "Tập 7", (await nhin(t))["ten"]); await t.evaluate(KEO, [50]); await asyncio.sleep(1.2); await t.reload(); s, b, x = await chieu(t, 25, 45); dung("tải lại trang vẫn đúng giây", 48 < (await hinh(t))[0][1] < 70, await hinh(t))
    v = (await kho(w, "xem"))["xem"]; m = next(iter(v.values())); dung("ghi đúng tập đang xem, tập đã xong", m["tap"] == 7 and "5" in str(m.get("da")), {k: m.get(k) for k in ("tap", "da", "vt")}); dung("không lỗi, không cửa sổ lạ", not t.loi and not t.bat, [t.loi, t.bat]); await t.close()
    t = await mo(c, w, f"{T}/xem/{G2.SL[0]}/tap-12-tm.html"); await asyncio.sleep(.1); s, b, x = await cho_chay(t, 32); dung("tập 12 chưa có thuyết minh thì chiếu vietsub", khung(t).endswith("/12/vs"), [khung(t), x and x["cho"]]); await t.evaluate(KEO, [-2]); s, x = await cho_toi(t, lambda x: x["tang"] != ".may", 12); dung("hết tập cuối thì tự về Rạp", s is not None or t.url.startswith(CONG), [t.url, x]); await t.close()

async def nhom_dem(c, w):          # người xem đi qua đi lại các tầng, nút lùi của trình duyệt
    t = await sanh(c, w); await bam(t, ".sanh .luoi .the", 0); s, x = await cho_toi(t, lambda x: x["phim"] and not x["cho"], 20); dung("bấm bìa ra trang phim", s is not None, x); await bam(t, ".trang-phim .ghe", 1); await chieu(t); await t.evaluate(KEO, [64]); await asyncio.sleep(1.2)
    await t.go_back(); await asyncio.sleep(.8); x = await nhin(t); dung("lùi một lần: về trang phim, phim tắt hẳn", x["tang"] == ".trang-phim" and not await hinh(t), [x["tang"], await hinh(t)]); dung("nút trắng nhớ chỗ dở", x["phim"][2].startswith("Xem tiếp tập 2"), x["phim"][2])
    await t.go_back(); await asyncio.sleep(.8); x = await nhin(t); dung("lùi hai lần: về sảnh, có hàng Đang xem", x["tang"] == ".sanh" and x["sanh"][3] == 1, x["sanh"]); await chup(t, "h_sanh"); await bam(t, ".hang-ngang .the", 0); s, x = await cho_toi(t, lambda x: x["phim"] and not x["cho"], 8); dung(f"bấm phim đang xem dở ({s} giây)", s is not None and s < 1.5, x); await bam(t, ".trang-phim .chinh"); s, b, x = await chieu(t, 20, 60); dung("xem tiếp đúng giây", 62 < (await hinh(t))[0][1] < 80, await hinh(t))
    await t.keyboard.press("Escape"); await asyncio.sleep(.5); await t.keyboard.press("Escape"); await asyncio.sleep(.5); await t.keyboard.press("Escape"); await asyncio.sleep(1.6); dung("Escape ba lần là về Rạp", t.url.startswith(CONG), t.url); dung("không lỗi, không cửa sổ lạ", not t.loi and not t.bat, [t.loi, t.bat]); await t.close()

async def nhom_quang_cao(c, w):
    t = await mo(c, w, f"{T}/xem/{G2.SL[1]}/tap-1-tm.html"); s, b, x = await chieu(t, 25); h = await hinh(t); dung(f"mẩu quảng cáo trong ô phim bị bỏ qua, lên phim sau {s} giây", any(v[2] > 100 for v in h) and s < 7.5, [s, h]); await t.close()
    t = await mo(c, w, f"{T}/xem/{G2.SL[2]}/tap-1-tm.html"); await chieu(t, 25); await t.mouse.click(700, 400); await asyncio.sleep(.6); await t.mouse.click(700, 400); await asyncio.sleep(8); dung("không có cửa sổ quảng cáo nào còn mở", len(c.pages) <= 2, [p.url for p in c.pages]); x = await nhin(t); dung("trang quảng cáo không lôi đi được", "phim.thu" in t.url and x and x["tang"] == ".may", [t.url, x and x["tang"]]); await t.close()

async def nhom_le(c, w):
    t = await mo(c, w, f"{T}/phim/{G2.SL[3]}/"); s, b, x = await chieu(t, 30); dung(f"phim lẻ dán là chiếu ({s} giây)", x["ten"] == G2.TEN[3] and "tập" not in x["nut"].lower(), x); await t.evaluate(KEO, [70]); await asyncio.sleep(1.3); await t.keyboard.press("Escape"); await asyncio.sleep(1.5); dung("tắt phim thì về Rạp", t.url.startswith(CONG), t.url); v = (await kho(w, "xem"))["xem"]; dung("nhớ chỗ dở của phim lẻ", any(m["ten"] == G2.TEN[3] and m["vt"].get("0", [0])[0] >= 68 for m in v.values()), v); await t.close()

async def nhom_hong(c, w):
    t, x = await trang_phim(c, w, 4); await bam(t, ".trang-phim .ghe", 1); s, x = await cho_toi(t, lambda x: "chưa lên hình" in x["cho"], 34); dung(f"tập hỏng thì nói rõ sau {s} giây", s is not None and "Xem bản vietsub" in x["cho"] and "Mở trang gốc" in x["cho"], x); await chup(t, "h_hong"); await t.keyboard.press("Escape"); await asyncio.sleep(.6); dung("Escape là về trang phim", (await nhin(t))["tang"] == ".trang-phim", await nhin(t))
    await c.set_offline(True); await bam(t, ".trang-phim .ghe", 2); await asyncio.sleep(1); await c.set_offline(False); await t.close()
    t = await mo(c, w, T + "/phim/khong-co-that/"); s, x = await cho_toi(t, lambda x: "Thử lại" in x["cho"], 40); dung(f"phim đã bị gỡ thì nói rõ ({s} giây)", s is not None and "không còn phim đó" in x["cho"], x); await bam(t, ".cho button", 0, "Thôi"); await asyncio.sleep(1.4); dung("đóng thì về Rạp", t.url.startswith(CONG), t.url); await t.close()

async def nhom_khoa(c, w):
    t = await mo(c, w, G2.T % "khoa" + "/"); s, x = await cho_toi(t, lambda x: "Thử lại" in x["cho"], 45); dung(f"trang cấm mở trong Rạp thì nói rõ ({s} giây)", s is not None and "không cho mở trong Rạp" in x["cho"], x); await bam(t, ".cho button", 0, "Mở trang gốc"); await asyncio.sleep(1.5); dung("Mở trang gốc ra đúng trang đó", await t.evaluate("!!document.querySelector('.qc')"), t.url); await t.close()

async def nhom_xac_minh(c, w):
    t = await mo(c, w, G2.T % "xm" + "/"); s = None
    for _ in range(60):
        await asyncio.sleep(.5)
        try:
            if await t.evaluate("!!document.querySelector('a[href=\"/toi-la-nguoi\"]')?.getClientRects().length"): s = 1; break
        except Exception: pass
    dung("trang đòi xác minh thì đưa nguyên trang cho người xem", s, await nhin(t)); await chup(t, "h_xm"); await t.click("text=Tôi là người"); s, x = await cho_toi(t, lambda x: x["sanh"] and not x["cho"] and x["sanh"][2] > 9, 20)
    if s is None: await w.evaluate("async()=>{const [t]=await chrome.tabs.query({active:true});chrome.action.onClicked.dispatch(t)}"); s, x = await cho_toi(t, lambda x: x["sanh"] and not x["cho"] and x["sanh"][2] > 9, 20); print("   (phải bấm nút Rạp)")
    dung("xác minh xong thì vào được", s is not None, x); await t.close()

async def nhom_nut(c, w):          # nút Rạp trên thanh trình duyệt, ở một trang mở bình thường
    t = nghe(await c.new_page()); await t.goto(T + f"/xem/{G2.SL[5]}/tap-2-tm.html"); dung("trang mở thường thì để yên", await t.evaluate("!!document.querySelector('.qc').getClientRects().length")); await t.bring_to_front(); bat = "async()=>{const [t]=await chrome.tabs.query({active:true});chrome.action.onClicked.dispatch(t)}"
    await w.evaluate(bat); s, b, x = await cho_chay(t, 25); dung("bấm nút Rạp thì chiếu ngay tập đó", s is not None and x["ten"] == "Tập 2", x); await w.evaluate(bat); await asyncio.sleep(1.5); dung("bấm lần nữa thì trả trang về như cũ", await t.evaluate("!!document.querySelector('.qc')")); await t.close()

async def nhom_ma(c, w):
    t = await sanh(c, w, G2.T % "ma" + "/", 12, 30); s, x = await cho_toi(t, lambda x: "đang lấy" not in x["sanh"][1], 100, 1); dung("trang dựng bằng mã, kéo mới ra: vẫn đủ phim", x["sanh"][1].startswith("75 phim"), x["sanh"]); dung("không lỗi", not t.loi, t.loi); await t.close()

async def giay(t): return max([v[1] for v in await hinh(t)] or [0])
async def toi_giay(t, g, han=60):
    t0 = time.time()
    while time.time() - t0 < han:
        if await giay(t) >= g: return True
        await asyncio.sleep(.2)
    return False
async def dem_nhin(t):          # trong một giây rưỡi trang phim gửi lên mấy dấu vân hình
    return await t.evaluate("()=>new Promise(r=>{let n=0;const f=e=>{if(e.data?.__rapTin?.h!=null)n++};addEventListener('message',f,true);setTimeout(()=>{removeEventListener('message',f,true);r(n)},1500)})")
async def nhom_mo_dau(c, w):          # đoạn mở đầu: xem hai tập là nhớ, tập ba tự qua. Nhóm này chạy theo giây thật của phim nên mất hai phút
    t = await mo(c, w, f"{T}/xem/{G2.SL[5]}/tap-1-vs.html"); await chieu(t); await toi_giay(t, 47); await t.keyboard.press("n"); await chieu(t); await toi_giay(t, 2); truoc = await dem_nhin(t); b = ""; t0 = time.time()
    while time.time() - t0 < 60 and "Đã nhớ" not in b: await asyncio.sleep(.3); b = await bao(t)
    g = await giay(t); await asyncio.sleep(.6); k = next((x for x in (await kho(w)).items() if x[0].startswith("bai:")), None); dai = k and [len(base64.b64decode(b["v"]["c"])) / 4 for b in k[1]["bai"]]; dung(f"tập hai: tới giây {g} thì nhớ được đoạn mở đầu dài {dai} giây", "từ tập sau tự qua" in b and dai and abs(dai[0] - 22) < 1.1, [b, dai])
    await asyncio.sleep(.5); x = await dem_nhin(t); dung("nhớ rồi thì thôi nhìn hình cho nhẹ máy", x == 0 < truoc, [truoc, x]); await t.keyboard.press("n")
    if k: (pathlib.Path(H3.K) / "bai_mau.json").write_text(json.dumps(k))
    await chieu(t); t0 = time.time(); ok = await toi_giay(t, 19, 12); g = await giay(t); dung(f"tập ba tự qua: sau {time.time() - t0:.1f} giây đã ở giây {g}", ok and 19 <= g < 24.5, g); await asyncio.sleep(1.6); dung("có báo, có nút xem lại", "Đã qua đoạn mở đầu" in await bao(t), await bao(t)); await chup(t, "mo_dau_bao")
    await bam(t, ".bao button"); await asyncio.sleep(.8); g = await giay(t); dung("bấm Xem lại thì về đầu đoạn", 1 <= g < 6, g); await asyncio.sleep(3); g = await giay(t); dung("xem lại thì để yên, không tự qua nữa", 3 < g < 10, g)
    await t.keyboard.press("n"); await chieu(t); await toi_giay(t, 1); x = []
    for _ in range(24): await asyncio.sleep(.25); x.append(await giay(t))
    dung("tập bốn không có đoạn đó thì chiếu bình thường", max(x) < 11, x); dung("không lỗi", not t.loi, t.loi); await t.close()
async def nhom_nut_dau(c, w):          # bảo đừng tự qua hai lần thì chỉ còn nút bấm. Lấy lại dấu vân nhóm mo_dau vừa cất
    k = json.loads((pathlib.Path(H3.K) / "bai_mau.json").read_text()); k[1]["tat"] = True; await w.evaluate("([k,v])=>chrome.storage.local.set({[k]:v})", list(k)); t = await mo(c, w, f"{T}/xem/{G2.SL[5]}/tap-1-vs.html"); await chieu(t); await toi_giay(t, 4); g = await giay(t); x = await chu(t, ".may .qua-dau"); dung("hiện nút, không tự qua", x == ["Qua đoạn mở đầu"] and g < 9, [x, g]); await chup(t, "mo_dau_nut"); await asyncio.sleep(3); await chup(t, "mo_dau_nut_nghi")
    await bam(t, ".may .qua-dau"); await asyncio.sleep(.8); g = await giay(t); dung("bấm là qua hết đoạn", 20 < g < 25, g); dung("nút biến mất", not await chu(t, ".may .qua-dau")); dung("báo từ sau lại tự qua", "lại tự qua" in await bao(t), await bao(t)); await t.close()
async def nhom_hep(c, w):          # cửa sổ hẹp như điện thoại
    for t in [await sanh(c, w), (await trang_phim(c, w, 0))[0]]:
        await t.set_viewport_size({"width": 390, "height": 780}); await asyncio.sleep(.7); x = await t.evaluate("()=>{const S=document.body.firstElementChild.shadowRoot,r=[];for(const e of S.querySelectorAll('button,input,h1,h2,p')){const b=e.getBoundingClientRect();if(!b.width||e.closest('[hidden],.hang-ngang,.dai,.ghe-hop,.cho.tan'))continue;const c=getComputedStyle(e);if(c.visibility=='hidden')continue;if(b.right>391||b.left<-1)r.push(e.className+' '+(e.textContent||'').slice(0,20)+' '+Math.round(b.left)+'..'+Math.round(b.right))}return [r,document.documentElement.scrollWidth]}")
        dung("cửa sổ hẹp không tràn: " + (await nhin(t))["tang"], not x[0] and x[1] <= 390, x); await chup(t, "h_hep" + (await nhin(t))["tang"][1:]); await t.close()

CHU = "s=>[...document.querySelectorAll(s)].filter(x=>x.getClientRects().length).map(x=>(x.textContent||'').trim())"
nut_ = lambda t, s, ten: t.evaluate("([s,t])=>{const e=[...document.querySelectorAll(s)].find(x=>x.getClientRects().length&&(x.textContent.trim().startsWith(t)||x.getAttribute('aria-label')===t));return !!e}", [s, ten])
async def ve_rap(t, han=9):
    """bấm Escape tới khi về trang Rạp"""
    for _ in range(int(han / .7)):
        if t.url.startswith(CONG): await asyncio.sleep(.7); return True
        await t.keyboard.press("Escape"); await asyncio.sleep(.7)
    return False
async def dan(t, link): await t.click("#o-link"); await t.keyboard.insert_text(link); await t.keyboard.press("Enter")
async def nhom_rap(c, w):          # trang Rạp nối với tiện ích
    t = nghe(await c.new_page()); loi = []; t.on("pageerror", lambda e: loi.append(str(e)[:200])); t.on("console", lambda m: loi.append(m.text[:200]) if m.type == "error" and "Failed to load resource" not in m.text else None); t.on("response", lambda r: loi.append(f"{r.status} {r.url}") if r.status > 399 and r.url.startswith(CONG) else None); await t.goto(CONG); await asyncio.sleep(1.2)
    dung("rạp trống mời dán link", "Dán link phim" in (await chu(t, "#bang h1"))[0], await chu(t, "#bang h1")); await chup(t, "r_trong"); await dan(t, f"{T}/xem/{G2.SL[0]}/tap-3-vs.html"); s, b, x = await chieu(t, 30); dung(f"dán link một tập là chiếu ({s} giây)", x["ten"] == "Tập 3", x); await t.evaluate(KEO, [66]); await asyncio.sleep(1.4); dung("Escape về tới Rạp", await ve_rap(t), t.url)
    await asyncio.sleep(.8); h, p, n = await chu(t, "#bang h1"), await chu(t, "#bang > p"), await chu(t, "#bang .hang-nut button"); dung("bảng to có phim vừa xem, đúng tập, còn mấy phút", h[0] == G2.TEN[0] and p[0].startswith("Tập 3, còn"), [h, p, n]); await chup(t, "r_bang"); await bam(t, "#bang .chinh"); s, b, x = await chieu(t, 25, 62); dung("Xem tiếp đúng giây", 64 < (await hinh(t))[0][1] < 80, await hinh(t)); await ve_rap(t)
    await bam(t, "#bang button", 0, "Chọn tập"); await asyncio.sleep(.8); await chup(t, "r_phim"); g = await chu(t, "#tang-phim .ghe"); dung("trang phim trong Rạp đủ 12 ghế", len(g) == 12, len(g)); await bam(t, "#tang-phim button", 0, "Thích"); await asyncio.sleep(.4); await bam(t, "#tang-phim .ghe", 4); s, b, x = await chieu(t, 25); dung("bấm ghế 5 thì chiếu tập 5", x["ten"] == "Tập 5", x); await t.evaluate(KEO, [40]); await asyncio.sleep(1.3); await ve_rap(t); await asyncio.sleep(.6)
    dung("có hàng Phim thích", await t.evaluate("!document.querySelector('#thich').hidden")); dung("bảng to qua tập 5", (await chu(t, "#bang > p"))[0].startswith("Tập 5"), await chu(t, "#bang > p"))
    await bam(t, "#bang button", 0, "Thêm"); await asyncio.sleep(.4); await bam(t, "[popover] button", 0, "Sửa tên"); await asyncio.sleep(.4); await t.fill("#s-ten", "Biển của tôi"); await bam(t, "#sua .chinh"); await asyncio.sleep(.5); await t.reload(); await asyncio.sleep(1); dung("sửa tên phim, tải lại vẫn giữ", (await chu(t, "#bang h1"))[0] == "Biển của tôi", await chu(t, "#bang h1"))
    await dan(t, T); s, x = await cho_toi(t, lambda x: x["sanh"] and not x["cho"] and "đang lấy" not in x["sanh"][1], 40); dung("dán link trang nhà ra sảnh đủ phim", s is not None and x["sanh"][1].startswith("75"), x and x["sanh"]); await ve_rap(t); await asyncio.sleep(1); x = [await chu(t, "#dai button"), await chu(t, "#so-phim"), len(await chu(t, "#luoi .the"))]; dung("về Rạp thấy trang đó với 75 phim", "Phim Thử" in ''.join(x[0]) and x[1] == ["75 phim"] and x[2] > 20, x); await t.evaluate("document.querySelector('#kho').scrollIntoView()"); await asyncio.sleep(.6); await chup(t, "r_kho")
    await t.evaluate("scrollTo(0,0)"); await t.click("#o-link"); await t.keyboard.type("bien"); await asyncio.sleep(.8); x = await chu(t, "#tim .the"); dung("tìm trong mọi trang đã vào, phim đã đổi tên không hiện hai lần", len(x) in (5, 6), x); await chup(t, "r_tim"); await bam(t, "#tim .hoi .phu-nut"); s, x = await cho_toi(t, lambda x: x["sanh"] and not x["cho"] and "Tìm thấy" in x["sanh"][1], 15); dung("tìm thẳng trong trang", s is not None and x["sanh"][2] == 5, x and x["sanh"]); await ve_rap(t); await asyncio.sleep(.5)
    if await t.evaluate("document.querySelector('#o-link').value"): await t.click("#o-link"); await t.keyboard.press("Escape"); await asyncio.sleep(.4)
    await bam(t, "#luoi .the", 6); s, x = await cho_toi(t, lambda x: x["phim"] and not x["cho"], 20); dung("bấm bìa trong Rạp ra trang phim", s is not None, x); await ve_rap(t); await asyncio.sleep(.5)
    await bam(t, "#bang button", 0, "Thêm"); await asyncio.sleep(.4); await bam(t, "[popover] button", 0, "Xoá khỏi Rạp"); await asyncio.sleep(.5); dung("xoá phim thì có nút Hoàn tác", (await chu(t, "#bang h1"))[0] != "Biển của tôi" and "Hoàn tác" in ''.join(await chu(t, "#bao")), [await chu(t, "#bang h1"), await chu(t, "#bao")]); await bam(t, "#bao button"); await asyncio.sleep(.6); dung("hoàn tác thì có lại", (await chu(t, "#bang h1"))[0] == "Biển của tôi", await chu(t, "#bang h1"))
    await bam(t, "#bang button", 0, "Thêm"); await asyncio.sleep(.4); await bam(t, "[popover] button", 0, "Xoá khỏi Rạp"); await asyncio.sleep(.5); await t.reload(); await asyncio.sleep(1.2); dung("đã xoá thì tải lại không hiện về", "Biển của tôi" not in ''.join(await chu(t, "#bang h1")), await chu(t, "#bang h1")); await t.evaluate("document.querySelector('#them-trang').scrollIntoView({block:'center'})"); await asyncio.sleep(.3); await bam(t, "#them-trang"); await asyncio.sleep(.4); await bam(t, "[popover] button", 0, "Bỏ trang này"); await asyncio.sleep(.6); a = await t.evaluate("document.querySelector('#kho').hidden"); await bam(t, "#bao button"); await asyncio.sleep(.9); dung("bỏ trang rồi hoàn tác", a and (await chu(t, "#so-phim")) == ["75 phim"], [a, await chu(t, "#so-phim")])
    dung("không có lỗi nào trong trang Rạp", not loi and not t.loi, [loi, t.loi]); await t.close()

async def nhom_chua_cai(c, w):          # người mới, chưa cài tiện ích
    c2, e2 = await trong_tron(c.p_, permissions=["clipboard-read", "clipboard-write"]); t = await c2.new_page(); loi = []; t.on("pageerror", lambda e: loi.append(str(e)[:200])); phim = (H3.K / "phim.mp4").read_bytes()
    async def tep(r):
        n = len(phim); m = re.match(r"bytes=(\d+)-(\d*)", r.request.headers.get("range", ""));
        if "tap-04" in r.request.url: return await r.fulfill(status=404, body="")
        if not m: return await r.fulfill(status=200, body=phim, headers={"Content-Type": "video/mp4", "Accept-Ranges": "bytes"})
        a, b = int(m[1]), min(int(m[2]) if m[2] else n - 1, n - 1); await r.fulfill(status=206, body=phim[a:b + 1], headers={"Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Range": f"bytes {a}-{b}/{n}"})
    await c2.route("https://tep.vi.du/**", tep); await t.goto(CONG); await asyncio.sleep(1); dung("người mới thấy lời mời với nút cài", "Cài tiện ích" in ''.join(await chu(t, "#bang button")), await chu(t, "#bang button")); await chup(t, "r_moi")
    await dan(t, "https://phim.vi.du/xem-phim-chuyen-tau-dem/tap-12.html"); await asyncio.sleep(.8); dung("dán link trang phim thì ra ba bước cài, không văng qua trang phim", await t.evaluate("document.querySelector('#cai').open") and t.url.startswith(CONG), t.url); await chup(t, "r_cai"); await bam(t, "#cai-xong"); await asyncio.sleep(1.2); dung("bấm Đã cài xong mà chưa có thì nhắc xem lại", await t.evaluate("!document.querySelector('#cai-chua').hidden")); await bam(t, "#cai .phu-nut", 0, "Để sau"); await asyncio.sleep(.5); dung("phim đang đợi vẫn nằm trong Rạp", (await chu(t, "#bang h1"))[0] == "Chuyen Tau Dem", await chu(t, "#bang h1"))
    V = "()=>{const v=document.querySelector('#tang-may video');return v&&[+v.currentTime.toFixed(1),v.videoWidth,v.paused,v.src.slice(-22)]}"; await dan(t, "https://tep.vi.du/hem-so-bay/tap-02.mp4"); await asyncio.sleep(1.6); await bam(t, "#bang .chinh"); await asyncio.sleep(2); x = await t.evaluate(V); dung("tệp mp4 phát ngay trong Rạp", x and x[0] > .5 and x[1] and not x[2], x); await t.mouse.move(600, 400); await t.mouse.move(640, 420); await asyncio.sleep(.4); await chup(t, "r_tep")
    k = "([t])=>{const k=document.querySelector('#tang-may .keo');k.value=t<0?+k.max+t:t;k.dispatchEvent(new Event('change'))}"; await t.evaluate(k, [-2]); await asyncio.sleep(4.5); x = await t.evaluate(V); dung("hết tập mp4 tự qua tập kế", x and x[3].endswith("tap-03.mp4") and not x[2], x); await t.evaluate(k, [-2]); await asyncio.sleep(4.5); dung("tập chưa có thì báo phim mới có tới đâu", "Phim mới có tới tập 3" in ''.join(await chu(t, "#bao")) and await t.evaluate("document.querySelector('#tang-may').hidden"), await chu(t, "#bao")); await asyncio.sleep(.5)
    dung("bảng to nhớ phim mp4 tập 3", (await chu(t, "#bang h1"))[0] == "Hem So Bay" and "Tập 3" in (await chu(t, "#bang > p"))[0], [await chu(t, "#bang h1"), await chu(t, "#bang > p")]); await bam(t, "#bang button", 0, "Thêm"); await asyncio.sleep(.4); await bam(t, "[popover] button", 0, "Gửi cho bạn"); await asyncio.sleep(.5); l = await t.evaluate("navigator.clipboard.readText()"); dung("chép link gửi bạn", l.startswith(CONG + "#link="), l)
    t2 = await c2.new_page(); c3, e3 = await trong_tron(c.p_); t3 = await c3.new_page(); await t3.goto(l); await asyncio.sleep(1); dung("bạn mở link thì hỏi thêm phim", await t3.evaluate("document.querySelector('#nhan').open"), t3.url); await chup(t3, "r_nhan"); await bam(t3, "#nhan .chinh"); await asyncio.sleep(.6); dung("bạn bấm Thêm là có phim", (await chu(t3, "#bang h1"))[0] == "Hem So Bay", await chu(t3, "#bang h1")); await c3.close(); shutil.rmtree(e3, True)
    await t2.goto(CONG); await asyncio.sleep(1); await bam(t2, "#bang button", 0, "Thêm"); await asyncio.sleep(.4); await bam(t2, "[popover] button", 0, "Thích"); await asyncio.sleep(.6); dung("hai thẻ Rạp cùng đổi theo nhau", await t.evaluate("!document.querySelector('#thich').hidden")); await t2.close()
    await t.evaluate("navigator.serviceWorker.ready.then(()=>1)"); await asyncio.sleep(1.5); await t.reload(); await asyncio.sleep(1); await c2.set_offline(True); await t.reload(); await asyncio.sleep(1.5); dung("mất mạng vẫn mở được Rạp", (await chu(t, "#bang h1"))[0] == "Hem So Bay" and await t.evaluate("getComputedStyle(document.body).backgroundColor!=='rgba(0, 0, 0, 0)'&&document.fonts.size>0"), await chu(t, "#bang h1")); await c2.set_offline(False); dung("không có lỗi nào", not loi, loi); await c2.close(); shutil.rmtree(e2, True)

NHOM = {k[5:]: v for k, v in list(globals().items()) if k.startswith("nhom_")}
async def chinh():
    chon = sys.argv[1:] or list(NHOM); phuc_vu(); G2.chay(pathlib.Path(tempfile.gettempdir()) / "rap_phim_gia" if not os.environ.get("PHIM_GIA") else os.environ["PHIM_GIA"])
    async with async_playwright() as p:
        for k in chon:
            t0 = time.time(); print(k, flush=True); c, w, e = await trinh_duyet(p); c.p_ = p
            try: await NHOM[k](c, w)
            except Exception as x: dung(f"{k} đứt giữa chừng", 0, f"{type(x).__name__}: {str(x)[:300]}"); [await chup(t, "h_loi_" + k) for t in c.pages[-1:]]
            await c.close(); shutil.rmtree(e, True); print(f"  {time.time()-t0:.0f} giây", flush=True)
    print(f"{sum(KQ)}/{len(KQ)} đạt"); sys.exit(0 if all(KQ) else 1)
asyncio.run(chinh())
