/* Rạp: phòng chiếu. Chạy trên chính trang phim, trong trình duyệt của người xem.
   Trang phim nằm trong khung ở dưới và không nhận cú bấm nào: quảng cáo không hiện, không bật cửa sổ. Mặt mũi dùng chung với trang Rạp (chung.js, chung.css) */
import { doc as docLink, linkTap } from '../link.js'
import { denTuTen, SAN, bam } from '../mau.js'
import { tao, nut, nutTron, hinh, the, nghieng, luoi, sanKhau, trangPhim, tamTap, mayChieu, manCho, bangChon, timTen, logo, conLai, soViet, gonDai, trongDai, themDai, deSo } from '../chung.js'
import { gon, tenNgan, laNha, laDs, thanhPhim, tuTrang } from './chu.js'
import { NhinBai } from './bai.js'

;(async () => {
  if (window.__rapPhong || window !== top || !/html/.test(document.contentType)) return
  window.__rapPhong = 1
  const O = location.origin, DAU = location.href.replace(/#.*$/, ''), vao = window.__rapVao || {}, kho = chrome.storage.local, gui = m => chrome.runtime.sendMessage(m).catch(() => { }), ngu = g => new Promise(r => setTimeout(r, g * 1000))
  // trang đòi người xem tự xác minh thì để yên cho họ làm, qua rồi mới vào phòng chiếu. 'doi': vừa vào thử mà trang vẫn còn đòi, để yên hẳn tới lần mở sau
  if (sessionStorage.rapTay) {
    const nhac = () => { const e = tao('div'); e.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483647;width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;padding:14px 22px;border-radius:26px;background:#12151c;color:#fff;font:500 16px/1.4 -apple-system,"Segoe UI",Roboto,sans-serif;text-align:center;pointer-events:none;box-shadow:0 0 0 1px rgb(255 255 255/.12),0 12px 40px rgb(0 0 0/.5)'; e.textContent = 'Trang này cần bạn tự xác minh một lần. Xong là Rạp mở tiếp.'; h0().append(e) }, h0 = () => document.body || document.documentElement
    if (sessionStorage.rapTay === 'doi') { sessionStorage.rapTay = 1; return nhac() }
    try { const r = await fetch(location.href, { credentials: 'same-origin' }); if (!r.ok || r.headers.get('cf-mitigated') || /just a moment|cf-chl-|cf-turnstile|challenge-form|verify you are human|checking your browser/i.test((await r.text()).slice(0, 9000))) return nhac(); sessionStorage.removeItem('rapTay'); sessionStorage.rapVaoLuc = Date.now() } catch { return nhac() }
  }

  /* ---------- dọn trang, dựng phòng ---------- */
  // viết lại thành trang trắng: gỡ luôn mọi tai nghe chuột, phím mà trang vừa gắn. Đừng dùng window.stop(): trình duyệt sẽ không vẽ gì nữa (31/12)
  document.open(); document.write('<!doctype html><html lang="vi"><head></head><body></body></html>'); document.close()
  for (let i = 0; i < 80 && !document.body; i++) await ngu(.04)
  const h = document.documentElement, dau = document.head, than = document.body, nha = tao('div'), mt = tao('meta'); dau.replaceChildren(); than.replaceChildren()
  h.style.cssText = 'background:#07090c;overflow:hidden'; than.style.margin = 0; nha.style.cssText = 'position:fixed;inset:0;z-index:2147483647'; than.append(nha)
  mt.name = 'viewport'; mt.content = 'width=device-width,initial-scale=1,viewport-fit=cover'; dau.append(mt)
  const don = () => { for (const e of [...h.children]) if (e !== dau && e !== than) e.remove(); for (const e of [...than.children]) if (e !== nha) e.remove() }
  for (const e of [h, than]) new MutationObserver(don).observe(e, { childList: true })
  for (const [ten, weight, b] of /*PHONG_CHU*/[]) { try { document.fonts.add(new FontFace(ten, Uint8Array.from(atob(b), c => c.charCodeAt(0)), { weight })) } catch { } }
  try { CSS.registerProperty({ name: '--den', syntax: '<color>', inherits: true, initialValue: SAN }) } catch { }
  const S = nha.attachShadow({ mode: 'open' }), kieu = new CSSStyleSheet(); kieu.replaceSync(/*KIEU*/''); S.adoptedStyleSheets = [kieu]

  const goc = tao('div', 'rap nha'), khoDoc = tao('div', 'kho-doc'), cho = manCho(), loiNhan = tao('div', 'bao'), thoatCho = nutTron('dong', 'Thôi', () => huy(), 'be'); thoatCho.classList.add('thoat-cho'); cho.e.append(thoatCho); loiNhan.popover = 'manual'; loiNhan.setAttribute('role', 'status')
  goc.append(khoDoc, cho.e, loiNhan); S.append(goc); if (vao.ten) { goc.style.setProperty('--den', vao.mau || denTuTen(vao.ten)); cho.hien(vao, vao.tap ? 'Đang mở tập ' + vao.tap : vao.tim ? 'Đang tìm trong trang' : vao.trang ? 'Đang vào trang' : 'Đang tìm các tập') } else cho.hien({ ten: '', bia: '' }, 'Đang vào ' + location.hostname.replace(/^(www|m)\./, ''))
  let henBao = 0; const thoiBao = () => loiNhan.matches(':popover-open') && loiNhan.hidePopover(), bao = (chu, viec, lam) => { loiNhan.replaceChildren(chu, viec ? nut('', '', () => { thoiBao(); lam() }, viec) : ''); thoiBao(); loiNhan.showPopover(); clearTimeout(henBao); henBao = setTimeout(thoiBao, viec ? 7000 : 3800) }
  // trang không có khoá (http) thì trình duyệt giấu navigator.clipboard, phải chép kiểu cũ
  const chep = async s => { try { await navigator.clipboard.writeText(s) } catch { const o = tao('textarea'); o.value = s; o.style.cssText = 'position:fixed;top:0;opacity:0'; goc.append(o); o.select(); const ok = document.execCommand('copy'); o.remove(); if (!ok) return bao('Trang này không cho chép') } bao('Đã chép link') }
  const nutChu = (chu, lam, chinh) => nut(chinh ? 'chinh' : 'phu-nut kinh', '', lam, chu)
  let lanDen = 0; async function datDen(o) { const l = ++lanDen, m = o?.mau || (o?.bia ? await gui({ mau: o.bia }) || SAN : o?.ten ? denTuTen(o.ten) : SAN); if (o && o.bia && m !== SAN) o.mau = m; if (l === lanDen) goc.style.setProperty('--den', m); return m }

  /* ---------- các tầng: sảnh phim, trang của một phim, máy chiếu. Nút lùi của trình duyệt đóng đúng tầng trên cùng ---------- */
  const tang = []; let boLui = 0
  const datLink = (u, them) => { try { history[them ? 'pushState' : 'replaceState']({ rap: tang.length }, '', u && u.startsWith(O + '/') ? u : O + '/') } catch { } }
  function hienTang() { const t = tang.at(-1); sanh.inert = t !== 'sanh'; sanh.hidden = !tang.includes('sanh'); tp.e.hidden = !tang.includes('phim'); tp.e.inert = t !== 'phim'; may.e.hidden = t !== 'may' }
  function moTang(t, u) { const co = tang.includes(t); if (co) while (tang.at(-1) !== t) { roiTang(tang.pop()) } else tang.push(t); datLink(u, !co && tang.length > 1); hienTang() }
  function roiTang(t) { if (t === 'may') tatMay(); if (t === 'phim') trangDang = null }
  function dongTang(tuLui) {
    huyDoc(); if (tang.length < 2) return veRap(); roiTang(tang.pop()); hienTang(); if (!tuLui) { boLui = Date.now(); history.back() }
    if (tang.at(-1) === 'phim') tp.tieu(); xep.then(() => { if (tang.at(-1) === 'phim') vePhim(); else veSanh() })          // chỗ vừa xem ghi xong rồi mới vẽ lại
  }
  addEventListener('popstate', () => { if (Date.now() - boLui < 600) { boLui = 0; return } if (tang.length > 1) dongTang(true) })
  const veRap = () => { tatMay(); xep.then(() => gui({ ve: 1 })) }
  /** đang mở dở mà đổi ý: về lại chỗ vừa đứng */
  function huy() { huyDoc(); cho.an_(); if (tang.at(-1) === 'may') dongTang(); else if (!tang.length) veRap() }

  /* ---------- đọc trang trong khung kín ---------- */
  const HOP = 'allow-scripts allow-same-origin allow-forms allow-presentation', khungDoc = new Set(); let soXin = 0, luot = 0
  /** nói chuyện với doc.js nằm trong một khung. Trang tự nhảy qua trang khác giữa chừng thì hỏi lại từ đầu */
  function noiDoc(f, cua) {
    const viec = new Map(), hong = chu => { for (const v of viec.values()) v.hong(Object.assign(new Error(chu), { ma: chu })) }
    const k = {
      f, chao: 0, xin: (v, o = {}, giay = 60) => new Promise((ok, no) => { const id = ++soXin, xong = lam => x => { clearTimeout(hen); viec.delete(id); lam(x) }, g = { __rapXin: { ...o, v, id } }, hen = setTimeout(() => viec.get(id)?.hong(Object.assign(new Error('lau'), { ma: 'lau' })), giay * 1000); viec.set(id, { g, ok: xong(ok), hong: xong(no) }); if (k.chao) f.contentWindow?.postMessage(g, '*') }),
      nghe(m) { if (m.__rapChao) { k.chao++; k.ma = m.__rapChao.ma; for (const v of viec.values()) f.contentWindow?.postMessage(v.g, '*') } const t = m.__rapTra, v = t && viec.get(t.id); if (v) t.loi ? v.hong(new Error(t.loi)) : v.ok(t.x) }, bo() { khungDoc.delete(k); if (cua) f.remove(); hong('bo') }
    }
    f.addEventListener('load', () => setTimeout(() => { if (!k.chao) hong('khung') }, 2600)); khungDoc.add(k); return k
  }
  function moDoc(u) { const f = tao('iframe'); f.setAttribute('sandbox', HOP); f.allow = "autoplay 'none'"; f.tabIndex = -1; f.src = u; khoDoc.append(f); return noiDoc(f, true) }
  const nhin = (d, x) => { if (x?.xm) throw Object.assign(new Error('xác minh'), { ma: 'xm' }); if (!x || x.lau) throw Object.assign(new Error('lâu'), { ma: 'lau' }); if (d.ma === 404 || d.ma === 410) throw Object.assign(new Error('mất'), { ma: 'mat' }); return x }
  async function docMot(u, k, tr) { const d = moDoc(u); try { return nhin(d, await d.xin('doc', { k, tr }, 50)) } finally { d.bo() } }
  let docDang = null; const huyDoc = () => { luot++; docDang?.bo(); docDang = null }
  /** không vào được trang: nói đúng lý do, đưa đúng nút */
  function loiMo(e, lai) {
    if (e.ma === 'bo') return; if (e.ma === 'xm') { sessionStorage.rapTay = Date.now() - (+sessionStorage.rapVaoLuc || 0) < 30000 ? 'doi' : 1; location.reload(); return }
    const chu = e.ma === 'trong' ? 'Trang này em không thấy phim nào.' : e.ma === 'khung' ? 'Trang này không cho mở trong Rạp.' : e.ma === 'mat' ? 'Trang này không còn phim đó nữa.' : navigator.onLine ? 'Trang này mở lâu quá.' : 'Máy đang mất mạng.'
    cho.hien(cho.o, chu, [nutChu('Thử lại', lai, true), nutChu('Mở trang gốc', () => gui({ tay: 1 }))])
  }
  const hienCho = (o, chu, nuts) => { cho.o = o; cho.hien(o, chu, nuts); datDen(o) }

  /* ---------- phim đã đọc thì giữ trong máy, lần sau mở là có ghế liền ---------- */
  const doc1 = m => ({ ...m, tap: new Map(m.tap), tm: new Map(m.tm) })
  async function layNho(g) { const k = 'p:' + gon(g), m = (await kho.get(k))[k]; return m ? doc1(m) : null }
  async function luuNho(p) {
    if (!p.goc) return; const k = 'p:' + gon(p.goc), { dsNho = {} } = await kho.get('dsNho'); dsNho[k] = Date.now(); const cu = Object.keys(dsNho); if (cu.length > 160) { const bo = cu.sort((a, b) => dsNho[a] - dsNho[b]).slice(0, 40); for (const x of bo) delete dsNho[x]; await kho.remove(bo) }
    await kho.set({ dsNho, [k]: { goc: p.goc, ten: p.ten, bia: p.bia, loi: p.loi, xem: p.xem || '', tap: [...p.tap], tm: [...p.tm], vip: p.vip, luc: p.luc } })
  }
  /** từ những gì đọc được thành một phim. san: tên với bìa đã biết từ trước */
  function thanhMot(r, san, link) {
    const p = { goc: san.goc || '', ten: san.ten || r.ten || '', bia: san.bia || r.bia || '', mau: san.mau, loi: r.loi || '', xem: r.xem || '', tap: r.tap || new Map(), tm: r.tm || new Map(), vip: r.vip || [], luc: r.luc || Date.now() }
    if (/^http:/.test(p.bia) && location.protocol === 'https:') p.bia = 'https' + p.bia.slice(4); p.goc ||= p.tap.size ? p.tap.get(Math.min(...p.tap.keys())) : link; dungPhim(p); return p
  }
  function dungPhim(p) { p.so = [...p.tap.keys()].sort((a, b) => a - b); p.co = new Set(p.so); const l = p.so.length ? p.tap.get(p.so[0]) : p.xem || p.goc; p.khoa = docLink(l).khoa; if (!xem[p.khoa]) { const k = Object.keys(xem).find(k => xem[k].goc && gon(xem[k].goc) === gon(p.goc)); if (k) p.khoa = k } p.haiList = p.so.some(n => p.tm.get(n) !== p.tap.get(n)) && p.tm.size > 0; const m = xem[p.khoa]; if (m?.tenTay) p.ten = m.ten; if (m?.haiBan && !p.haiList) p.haiTrang = 1; return p }
  const haiBan = p => p.haiList || !!p.haiTrang
  const linkCua = (p, n) => { const t = p.tm.get(n), v = p.tap.get(n); return t && (banNay === 'tm' || !v || t === v) ? t : v }
  const banCua = c => c.ban || (phim.tm.get(c.n) === c.link ? 'tm' : phim.haiList ? 'vs' : banNay)

  /* ---------- chỗ xem dở ---------- */
  const cu = await kho.get(['xem', 'to', 'trang', 'ban', 'xepTen']); let xem = cu.xem || {}, trang = cu.trang || {}, banNay = cu.ban || window.__rapBan || 'tm', xep = Promise.resolve()
  kho.onChanged.addListener(c => { if (c.xem) xem = c.xem.newValue || {}; if (c.trang) { trang = c.trang.newValue || {}; veTenTrang() } })
  const suaXem = (p, lam) => xep = xep.then(async () => { const { xem: x = {} } = await kho.get('xem'), m = x[p.khoa] ||= { vt: {}, luc: 0 }; m.vt ||= {}; if (lam(m) === false) return; Object.assign(m, { ten: m.tenTay ? m.ten : p.ten, bia: p.bia || m.bia || '', goc: p.goc, mau: p.mau || m.mau, loi: p.loi || m.loi }); if (p.so.length) m.co = gonDai(p.so); m.haiBan = haiBan(p); m.link ||= linkCua(p, p.so[0]) || p.xem || p.goc; xem = x; await kho.set({ xem: x }) }).catch(() => { })
  const daCua = m => m?.da ?? (m?.xa ? '1-' + m.xa : '')
  const nhinTap = p => { const m = xem[p.khoa], da = daCua(m); return n => { const v = m?.vt?.[n]; return { t: v?.[0] || 0, d: v?.[1] || 0, xong: trongDai(da, n) } } }
  const choDo = (p, n) => { const v = xem[p.khoa]?.vt?.[n]; return v && v[0] > 20 && v[0] < v[1] - 20 ? v : null }
  /** tập nên mở: đang dở thì tập đó, xem xong rồi thì tập kế */
  const tapNen = p => { const m = xem[p.khoa]; if (!p.so.length) return 0; if (!m?.tap || !p.co.has(m.tap)) return p.so[0]; return choDo(p, m.tap) || !trongDai(daCua(m), m.tap) ? m.tap : p.so.find(n => n > m.tap) || m.tap }
  const TEN_BAN = { tm: 'Thuyết minh', vs: 'Vietsub' }
  const phanBan = p => ({ ban: haiBan(p) ? [['tm', 'Thuyết minh'], ['vs', 'Vietsub']] : null, khac: n => !p.haiList ? '' : banNay === 'tm' && !p.tm.has(n) ? 'chỉ có vietsub' : banNay === 'vs' && p.tm.get(n) === p.tap.get(n) ? 'chỉ có thuyết minh' : '', vip: n => p.vip.includes(n) })
  function thichPhim(p) { const co = !xem[p.khoa]?.thich; suaXem(p, m => { m.thich = co; m.ltich = Date.now() }).then(() => { vePhim(); if (nay) veTen() }) }

  /* ---------- trang của một phim ---------- */
  let trangDang = null          // phim đang bày trên trang phim
  const tp = trangPhim({ dong: () => dongTang(), xem: n => vaoXem(trangDang, n), ban: k => { doiBan(k); vePhim() }, thich: () => thichPhim(trangDang), them: b => bangChon(b, [['lai', 'Đọc lại các tập', () => docLai(trangDang, true)], ['gui', 'Chép link phim', () => chep(trangDang.goc)], ['mat', 'Mở trang gốc', () => gui({ tay: 1 })]]) })
  function vePhim(moi) {
    const p = trangDang; if (!p) return; const n = tapNen(p), v = choDo(p, n), m = xem[p.khoa], tong = m?.tong
    tp.dat({ ten: p.ten, bia: p.bia, phu: soViet(p.so.length) + ' tập', loi: p.loi, so: p.so, nay: n, xem: nhinTap(p), ...phanBan(p), banNay, moi: n => !!tong && n > tong, thich: !!m?.thich, chinh: (v ? 'Xem tiếp tập ' : 'Xem tập ') + n, chinhPhu: v ? conLai(v[1] - v[0]) : '', phan: v ? v[0] / v[1] : 0 }, moi)
  }
  function moPhim(p) { trangDang = p; moTang('phim', p.goc); document.title = p.ten; vePhim(true); cho.an_(); datDen(p); tp.tieu(); if (Date.now() - p.luc > 36e5) docLai(p); const c = p.so.at(-1); if (xem[p.khoa] && xem[p.khoa].tong !== c) setTimeout(() => suaXem(p, m => { m.tong = c }), 4000) }
  /** trang phim có thêm tập mới thì ghế mới hiện ra ngay */
  async function docLai(p, bam) { try { const r = await docPhim(p.goc, p); if (!r.so.length) return; const them = r.so.at(-1) > p.so.at(-1); gopTap(p, r); luuNho(p); if (trangDang === p) vePhim(); if (bam || them) bao(them ? 'Có tập mới: tập ' + p.so.at(-1) : 'Chưa có tập mới') } catch (e) { if (bam) bao('Chưa đọc lại được trang này') } }
  function gopTap(p, r) { if (r.so.length >= p.so.length) { p.tap = r.tap; p.tm = r.tm } else { for (const [n, u] of r.tap) p.tap.set(n, u); for (const [n, u] of r.tm) p.tm.set(n, u) } p.vip = r.vip; p.loi ||= r.loi; p.bia ||= r.bia; p.luc = Date.now(); const k = p.khoa; dungPhim(p); p.khoa = k }
  /** đọc trang của một phim. Từng tập nằm bên trong nút "Xem phim" thì vào trong đó mà đọc */
  async function docPhim(u, san, x) {
    x ||= await docMot(u, 'phim'); const r = tuTrang(x); r.xem = u
    if (!r.tap.size && !x.choi && x.nut && x.nut.startsWith(O)) { const q = tuTrang(await docMot(x.nut, 'phim')); r.tap = q.tap; r.tm = q.tm; r.vip = q.vip; r.xem = x.nut } if (r.tap.size) r.xem = ''
    nhoTrang(x); return thanhMot(r, { ...san, goc: san?.goc || u }, u)
  }

  /* ---------- máy chiếu ---------- */
  let phim = null, nay = null, ke = null, to = cu.to ?? 1, henLau = 0, lucGhi = 0
  const lenh = (m, c = nay) => c?.f.contentWindow?.postMessage({ __rapLenh: m }, '*'), ganTap = (n, d) => { const i = phim?.so.indexOf(n) ?? -1; return i < 0 ? 0 : phim.so[i + d] || 0 }
  const nhin1 = () => { if (nay) may.nhip(nay.t, nay.d, nay.dung) }
  const may = mayChieu({
    phatDung() { if (!nay) return; if (nay.xin) { nay.lanXin = (nay.lanXin || 0) + 1; nay.xin = 0; if (nay.lanXin > 1) { cho.an_(); may.e.classList.add('nhuong'); bao('Bấm thẳng vào hình để phát') } else { hienCho(phim, 'Đang mở'); canhLau() } } lenh({ k: nay.dung ? 'phat' : 'dung' }) },
    tua(s) { if (nay?.d) { nay.t = Math.max(0, Math.min(nay.d - 1, nay.t + s)); nay.vuaTua = Date.now(); lucGhi = 0; lenh({ k: 'tua', t: nay.t }); nhin1(); may.thuc() } }, toi(t) { if (nay) { nay.t = t; nay.vuaTua = Date.now(); lucGhi = 0; lenh({ k: 'tua', t }) } },
    to(v) { to = v; lenh({ k: 'to', to }); kho.set({ to }) }, dong: () => dongTang(), ke: () => sang(1), truoc: () => sang(-1), quaDau: () => quaDau(), moTap: () => { veTap(); tap.bat(!tap.mo) }, tha: () => tap.mo && (tap.bat(false), true), thich: () => thichPhim(phim)
  })
  const tap = tamTap({ xem: n => { tap.bat(false); if (n !== nay?.n) chieu(n) }, ban: k => doiBan(k), doi: b => may.ban(b) }); may.e.append(tap.e); may.datAm(to)
  function taoKhung(link, n, an) { const f = tao('iframe', an ? 'an-khung' : ''); f.setAttribute('sandbox', HOP); f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.tabIndex = -1; f.src = link; may.khung.append(f); return { f, link, n, luc: Date.now(), t: 0, d: 0, dung: true } }
  const boKhung = c => { if (c) { catBai(c); c.doc?.bo(); c.f.remove() } }          // gỡ hẳn ra, không để phim cũ chạy ngầm
  const canhLau = () => { clearTimeout(henLau); henLau = setTimeout(() => { if (nay && !nay.hien && !nay.xin) hong() }, 26000) }
  function tatMay() { ghiNho(); may.quaDau(0); boKhung(nay); boKhung(ke); nay = ke = null; tap.bat(false); clearTimeout(henLau); cho.an_(); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }) }
  /** bấm một ghế: vào phòng chiếu tập đó */
  function vaoXem(p, n, tu) { phim = p; moTang('may', p.goc); chieu(n || 0, tu) }
  function chieu(n, tu) {
    const link = n ? linkCua(phim, n) : phim.xem || phim.goc; if (!link) return hienCho(phim, 'Tập này trang chưa có', [nutChu('Đóng', () => huy())])
    may.e.classList.remove('nhuong'); boKhung(nay); boKhung(ke); ke = null; nay = taoKhung(link, n); nay.tu = tu ?? (choDo(phim, n)?.[0] || 0); vaoTap(); hienCho(phim, n ? 'Đang mở tập ' + n : 'Đang mở phim'); canhLau(); if (phim.chuaDoc || n && Date.now() - phim.luc > 36e5) docKhung(nay, phim)
  }
  /** đọc các tập ngay trong khung đang chiếu, khỏi mở trang hai lần */
  async function docKhung(c, p) {
    c.doc = noiDoc(c.f); let x = null; try { x = await c.doc.xin('doc', { k: 'phim' }, 45) } catch { } c.doc?.bo(); c.doc = null; if (!x?.tap) { if (p.chuaDoc) doanTap(p, c); return }
    const r = tuTrang(x), moi = thanhMot(r, p.goc ? p : { ...p, goc: '' }, c.link); nhoTrang(x); const doan = p.chuaDoc; p.chuaDoc = 0; if (!p.ten || p.tenDoan) { p.ten = r.ten || p.ten; p.tenDoan = 0 }
    if (moi.so.length) { gopTap(p, moi); p.goc ||= moi.goc; if (doan && !xem[p.khoa]) p.khoa = moi.khoa; luuNho(p); const l = doan && c.n && linkCua(p, c.n); if (l && l !== c.link && nay === c && (!c.hien || c.t < 4)) { c.link = l; if (!p.bia && r.bia) p.bia = r.bia; datDen(p); return chieu(c.n, c.tu) } } else if (doan) doanTap(p, c); if (!p.bia && r.bia) p.bia = r.bia; if (phim === p && nay) { if (doan) datDen(p); if (!cho.an && !nay.xin) hienCho(p, nay.n ? 'Đang mở tập ' + nay.n : 'Đang mở phim'); veTen(); veTap(); ghiNho(); napBai(nay, p) } if (trangDang === p) vePhim()
  }
  /** trang không bày danh sách tập: suy từ chính cái link, tới tập kế là hết */
  function doanTap(p, c) { p.chuaDoc = 0; const o = docLink(c.link); if (o.truoc == null || !c.n) return; for (let i = 1; i <= c.n + 1; i++) p.tap.set(i, linkTap(o, i)); p.doan = 1; dungPhim(p); veTen(); veTap() }
  function vaoTap() { if (phim.doan && nay.n === phim.so.at(-1)) doanTap(phim, nay); datLink(nay.link); may.nhip(nay.tu || 0, choDo(phim, nay.n)?.[1] || 0, true); may.quaDau(0); veTen(); veTap(); ghiNho(); napBai(nay, phim) }
  function veTen() {
    const n = nay.n, hai = haiBan(phim), k = banCua(nay); document.title = phim.ten + (n ? ', tập ' + n : ''); may.ten(n ? 'Tập ' + n : phim.ten, n ? phim.ten : tenTrang(), { tap: phim.so.length > 1, ke: ganTap(n, 1), thich: !!xem[phim.khoa]?.thich })
    may.hangBan.replaceChildren(hai ? nut('phu-nut kinh', 'Đổi sang ' + TEN_BAN[k === 'tm' ? 'vs' : 'tm'].toLowerCase(), () => doiBan(k === 'tm' ? 'vs' : 'tm'), TEN_BAN[k]) : '')
  }
  const veTap = () => { if (phim?.so.length > 1 && nay) tap.dat({ so: phim.so, nay: nay.n, chieu: true, xem: nhinTap(phim), ...phanBan(phim), banNay: banCua(nay) }) }
  function hong(chu) {
    const c = nay, k = banCua(c) === 'tm' ? 'vs' : 'tm', khac = haiBan(phim) && (phim.haiTrang || (k === 'tm' ? phim.tm : phim.tap).has(c.n)); chu ||= phim.doan && c.n === phim.so.at(-1) ? 'Có thể phim mới tới tập ' + (c.n - 1) : (c.n ? 'Tập ' + c.n : 'Phim này') + ' chưa lên hình'
    hienCho(phim, chu, [nutChu('Thử lại', () => chieu(c.n, c.tu), true), khac && nutChu('Xem bản ' + TEN_BAN[k].toLowerCase(), () => doiBan(k)), nutChu('Mở trang gốc', () => gui({ tay: 1 }))].filter(Boolean))
  }
  function ghiNho(xong) {
    if (!phim || !nay) return; lucGhi = Date.now(); const c = nay, p = phim
    suaXem(p, m => { Object.assign(m, { link: c.link, tap: c.n, luc: Date.now(), banNay: banCua(c) }); m.da = daCua(m); if (!c.hien || c.d < 91 || p.vip.includes(c.n)) return; if (xong) delete m.vt[c.n]; else m.vt[c.n] = [Math.floor(c.t), Math.floor(c.d)]; if (xong || c.t > c.d - Math.max(20, Math.min(90, c.d * .05))) m.da = themDai(m.da, c.n); const k = Object.keys(m.vt); if (k.length > 60) delete m.vt[k.find(x => +x !== c.n)] })
  }
  function doiBan(k) { if (k === banNay && !nay) return; banNay = k; gui({ ban: k }); tap.bat(false); if (nay) chieu(nay.n, nay.hien ? nay.t : nay.tu) }
  function sang(d) { const n = ganTap(nay?.n, d); if (!n) return; if (!nay.het) ghiNho(); if (d > 0 && ke?.n === n && ke.san) doiKhung(); else chieu(n) }
  /** tập kế nạp sẵn ở lớp dưới, hết tập là đổi lớp: không nháy, không thoát toàn màn hình */
  function napKe() { const n = ganTap(nay.n, 1), l = n && linkCua(phim, n); if (l && !ke && !(phim.doan && n > nay.n + 1)) ke = taoKhung(l, n, true) }
  function doiKhung() {
    const cu = nay, moi = ke; ke = null; nay = moi; moi.tu = 0; moi.hien = 1; moi.dung = false; moi.luc = Date.now(); moi.f.className = ''; boKhung(cu); lenh({ k: 'phat', cho: 0, im: 0, to, ten: phim.ten, tap: moi.n }); cho.an_(); vaoTap(); may.thuc()
    clearTimeout(henLau); henLau = setTimeout(() => { if (nay === moi && moi.t < .5) chieu(moi.n) }, 7000)
  }
  /* ---------- đoạn mở đầu: nhận mặt qua hình, từ tập thứ ba là tự qua. Dấu vân cất theo phim, giữ chừng bốn chục phim xem gần nhất ---------- */
  let xepBai = Promise.resolve()
  /** lấy những gì đã nhớ về phim này. Trang đọc xong mà hoá ra là phim đã quen thì nhớ theo phim đó, giữ mấy giây vừa nhìn */
  function napBai(c, p) {
    if (!c.n || p.so.length < 2) return; xepBai = xepBai.then(async () => {
      const k = 'bai:' + p.khoa, cu = c.nhin; if (cu?.k === k) return; const so = (await kho.get(k))[k]; if (c !== nay) return; const m = new NhinBai(c.n, so); m.k = k; m.lai = so?.lai || 0; if (cu) { m.nay = cu.nay; m.dem = cu.dem; m.toi = cu.toi; m.cuoi = cu.cuoi } c.nhin = m; lenh({ k: 'dat', nhin: 1 }, c)
    }).catch(() => { })
  }
  function catBai(c) {
    const m = c.nhin; if (!m || !m.moi && m.dem === (m.daCat || 0)) return; m.daCat = m.dem; m.moi = 0; const x = { ...m.ra(), lai: m.lai }
    xepBai = xepBai.then(async () => { const { dsBai = {} } = await kho.get('dsBai'), cu = Object.keys(dsBai); dsBai[m.k] = Date.now(); if (cu.length > 48) { const bo = cu.sort((a, b) => dsBai[a] - dsBai[b]).slice(0, 12); for (const y of bo) delete dsBai[y]; await kho.remove(bo) } await kho.set({ dsBai, [m.k]: x }) }).catch(() => { })
  }
  const tuaBai = (c, t) => { c.t = t; c.vuaTua = Date.now(); lucGhi = 0; lenh({ k: 'tua', t }, c); nhin1() }
  function nhinHinh(c, t) {
    const m = c.nhin; if (c.quaToi && (t.t > c.quaToi - 2 || t.t < c.quaTu - 3)) { c.quaToi = 0; may.quaDau(0) } if (t.p || m.thoi || t.h == null && !t.toi) return; const r = m.xem(t.t, t.h ?? null, t.l, t.d); if (m.dem - (m.daCat || 0) > 120) catBai(c); if (m.thoi) lenh({ k: 'dat', nhin: 0 }, c); if (!r) return
    if (r.viec === 'nhay') { c.dauTu = r.tu; tuaBai(c, r.toi) } else if (r.viec === 've') { m.moi = 1; tuaBai(c, r.toi) } else if (r.viec === 'nut') { c.quaToi = r.toi; c.quaTu = t.t; may.quaDau(1) } else if (r.viec === 'hoc') { m.moi = 1; catBai(c); bao('Đã nhớ đoạn mở đầu, từ tập sau tự qua') }
    else if (r.viec === 'xong') { if (r.con > 4) tuaBai(c, r.toi); bao('Đã qua đoạn mở đầu', 'Xem lại', () => { if (c !== nay) return; m.moi = 1; if (++m.lai > 1) m.tat = true; tuaBai(c, c.dauTu || 0); may.thuc() }) }
  }
  /** người xem tự bấm qua. Trước đó đã bảo đừng tự qua thì từ giờ lại tự qua */
  function quaDau() { const c = nay, m = c?.nhin; if (!c?.quaToi) return; tuaBai(c, c.quaToi); c.quaToi = 0; may.quaDau(0); if (m.tat) { m.tat = false; m.lai = 0; m.moi = 1; catBai(c); bao('Từ tập sau lại tự qua đoạn mở đầu') } }
  function het() { if (nay.het) return; nay.het = 1; ghiNho(true); const n = ganTap(nay.n, 1); if (n) return sang(1); dongTang() }

  addEventListener('message', e => {
    const m = e.data; if (!m || !e.source || e.source === window) return
    if (m.__rapChao || m.__rapTra) { for (const k of khungDoc) if (k.f.contentWindow === e.source) k.nghe(m); return }
    const t = m.__rapTin; if (!t) return; let w = e.source; for (let i = 0; i < 6 && w.parent !== window; i++) w = w.parent
    const c = [nay, ke].find(x => x?.f.contentWindow === w); if (!c) return
    if (t.k === 'chao') return e.source.postMessage({ __rapLenh: { k: 'dat', mo: 1, cho: c === ke ? 1 : 0, im: 0, nhin: c.nhin && !c.nhin.thoi ? 1 : 0, to, ban: banNay, ten: phim.ten, tap: c.n } }, '*')
    if (t.k === 'phim') return c === nay && phimBam(t.phim)
    if (t.k === 'ban') { phim.haiTrang = 1; c.ban = t.nay || banNay; if (c === nay) { veTen(); veTap(); if (t.thieu) bao('Tập này chưa có ' + TEN_BAN[banNay].toLowerCase() + ', đang chiếu bản ' + TEN_BAN[c.ban].toLowerCase()) } return }
    if (t.k === 'san') { c.san = true; c.d = t.d; return }
    if (c !== nay) return
    if (t.k === 'tay') return hienCho(phim, 'Trang này cần bạn tự xác minh một lần. Bấm Mở trang gốc, xác minh xong thì bấm nút Rạp trên thanh trình duyệt.', [nutChu('Mở trang gốc', () => gui({ tay: 1 }), true)])
    if (t.k === 'mau') { if (t.v) hienCho(phim, 'Đang bỏ qua quảng cáo của trang'); else if (c.hien) cho.an_(); return }
    if (t.k === 'qc') { may.e.classList.toggle('nhuong', t.v); if (t.v) cho.an_(); return }
    if (t.k === 'xin' && !c.hien) { if (!c.xin) { c.xin = 1; clearTimeout(henLau); hienCho(phim, c.n ? 'Tập ' + c.n + ' sẵn rồi' : 'Phim sẵn rồi', [nut('chinh', '', () => may.phim('k'), hinh('phat'), 'Phát')]) } return }
    if (t.k !== 'nhip') return
    if (!c.hien) { c.hien = 1; c.xin = 0; may.e.classList.remove('nhuong'); clearTimeout(henLau); lenh({ k: 'dat', im: 0, to }); if (c.tu > 5 && c.tu < t.d - 20) { c.vuaTua = Date.now(); c.t = c.tu; lenh({ k: 'tua', t: c.tu }) } may.thuc() } if (!cho.an) cho.an_()
    if (Date.now() - (c.vuaTua || 0) > 700) c.t = t.t; c.d = t.d; c.dung = t.p; may.doi(t.w && !t.p); nhin1(); if (c.nhin) nhinHinh(c, t)
    if (t.d > 90 && t.t > t.d - 80) napKe(); if (t.e || t.d > 90 && t.t >= t.d - .6) het(); else if (Date.now() - lucGhi > 5000 && !t.p) ghiNho()
  })
  const phimBam = k => tang.at(-1) === 'may' && !(k === 'Escape' && document.fullscreenElement) && may.phim(k)
  addEventListener('keydown', e => {
    const g = e.composedPath()[0]; if (e.metaKey || e.ctrlKey || e.altKey) return; const chu = g.matches?.('input:not([type=range])')
    if (e.key === 'Escape' && !cho.an && tang.at(-1) !== 'may') return huy(); if (tang.at(-1) === 'may') { if (chu || e.key === ' ' && g.matches?.('button')) return; if (phimBam(e.key)) e.preventDefault(); return }
    if (e.key === 'Enter' && tang.at(-1) === 'phim' && !g.matches?.('button')) return vaoXem(trangDang, tapNen(trangDang))
    if (e.key === 'Escape') { if (chu && oTim.value) { oTim.value = ''; timSanh() } else if (!S.querySelector(':popover-open')) dongTang() } else if (e.key === '/' && !chu && tang.at(-1) === 'sanh') { e.preventDefault(); oTim.focus() }
  })
  cho.e.addEventListener('click', e => { if (nay?.xin && !e.target.closest('button')) may.phim('k') })
  // đóng thẻ thì trang không kịp tự ghi, nhờ tiện ích ghi hộ chỗ đang xem
  addEventListener('pagehide', () => { if (nay?.hien && nay.d > 90 && !phim.vip.includes(nay.n)) gui({ cho: { khoa: phim.khoa, n: nay.n, t: Math.floor(nay.t), d: Math.floor(nay.d) } }); ghiNho(); if (D?.dat) luuDs() })

  /* ---------- sảnh: mọi phim của trang ---------- */
  const oTim = tao('input'), nutTim = nut('', 'Thôi tìm', () => { oTim.value = ''; timSanh(); oTim.focus() }, hinh('dong')), hangXem = tao('div', 'hang-ngang'), khuXem = tao('section', 'hang-phim', tao('h2', '', 'Đang xem'), hangXem), soPhim = tao('span'), nutXep = nut('', '', () => { xepTen = !xepTen; kho.set({ xepTen }); veLuoi(true) }), dauLuoi = tao('div', 'dau-luoi', soPhim, tao('span', 'gian'), nutXep), trong = tao('p', 'goi'), tenSanh = tao('h1'), oLogo = tao('span'), skSanh = sanKhau()
  oTim.type = 'text'; oTim.placeholder = 'Tìm phim trong trang này'; oTim.setAttribute('aria-label', oTim.placeholder); oTim.autocomplete = 'off'; oTim.spellcheck = false; nghieng(hangXem); let xepTen = !!cu.xepTen, D = null, dangLay = false, henTim = 0, lucVe = 0
  const sanh = tao('div', 'sanh', skSanh.e, tao('div', 'thanh-tren', nutTron('lui', 'Về Rạp', () => veRap(), 'be'), tao('span', 'gian'), tao('div', 'o-tim kinh', oTim, nutTim)), tao('div', 'ten-trang', oLogo, tenSanh), khuXem), lk = luoi(c => moThe(c), sanh), khoLuoi = tao('div', 'kho-luoi', dauLuoi, lk.e, trong); sanh.append(khoLuoi)
  khoDoc.after(sanh, tp.e, may.e); hienTang()
  /** hai link cùng đường dẫn, cùng tên, chỉ khác mấy chữ đếm khách sau dấu ? là một phim */
  const khoaThe = c => { const g = gon(c.link), i = g.indexOf('?'); return i < 0 ? g : g.slice(0, i) + '?' + c.ten.toLowerCase() }
  const tenTrang = () => trang[O]?.ten || location.hostname.replace(/^(www|m)\./, '')
  /** nhớ trang này: tên, logo. Lần đầu vào thì ghi thêm vào dải trang của Rạp */
  function nhoTrang(x, laNhaX) { const c = trang[O], cu = typeof c === 'number' ? { luc: c } : c || {}, chu = x?.web || laNhaX && x?.ten, ten = chu ? tenNgan(O + '/', chu) : ''; xep = xep.then(async () => { const { trang: t = {} } = await kho.get('trang'); t[O] = { ...cu, ten: cu.ten || ten || undefined, logo: x?.logo || cu.logo, luc: Date.now(), ...(D ? { so: D.ds.length, xong: D.xong || 0 } : {}) }; trang = t; await kho.set({ trang: t }) }).catch(() => { }) }
  async function napDs() { if (D) return; const k = 'ds:' + O, m = (await kho.get(k))[k]; D = m ? { ...m, ds: m.ds.map(([l, ten, bia]) => ({ link: l[0] === '/' ? O + l : l, ten, bia: bia || '' })) } : { ds: [] }; D.co = new Set(D.ds.map(khoaThe)) }
  function luuDs() { const { co, dat, ds, ...con } = D; D.dat = 0; return kho.set({ ['ds:' + O]: { ...con, luc: Date.now(), ds: ds.map(c => [c.link.startsWith(O + '/') ? c.link.slice(O.length) : c.link, c.ten, c.bia]) } }).then(() => nhoTrang()) }
  function datDs(ds) { const co = new Map(); for (const c of ds) { const g = khoaThe(c), x = co.get(g); if (!x) co.set(g, c); else if (!x.bia && c.bia) x.bia = c.bia } D.ds = [...co.values()]; D.co = new Set(co.keys()); D.dat = 1 }
  /** gắn chỗ đang xem vào tấm bìa */
  function theoDoi() { const r = new Map(); for (const m of Object.values(xem)) if (m.luc && m.link?.startsWith(O + '/')) { if (m.goc) r.set(gon(m.goc), m); r.set(deSo(m.ten), m) } return r }
  const nhan1 = (c, m) => { if (!m) return c; const v = m.vt?.[m.tap]; return { ...c, phu: m.tap ? 'Tập ' + m.tap : c.phu, phan: v ? v[0] / v[1] : 0 } }
  function veTenTrang() { const ten = tenTrang(), l = trang[O]?.logo, k = ten + '|' + (l || ''); if (oLogo.dataset.k === k) return; oLogo.dataset.k = k; tenSanh.textContent = ten; oLogo.replaceChildren(logo({ ten, logo: l })); if (tang.at(-1) === 'sanh') document.title = ten }
  function veSanh() {
    if (!tang.includes('sanh')) return; veTenTrang()
    const m = Object.values(xem).filter(x => x.luc && x.link?.startsWith(O + '/')).sort((a, b) => b.luc - a.luc).slice(0, 16); khuXem.hidden = !m.length || !!oTim.value.trim(); hangXem.replaceChildren(...m.map(x => the(nhan1({ ten: x.ten, bia: x.bia }, x), () => moXem(x)))); const d = m[0] || D?.ds[0]; if (tang.at(-1) === 'sanh') { skSanh.dat(d || null); datDen(d); document.title = tenTrang() } veLuoi()
  }
  function veLuoi(het) {
    if (!D || !tang.includes('sanh')) return; const q = oTim.value.trim(), cu = theoDoi(); nutTim.hidden = !q; nutXep.hidden = !!q || !D.ds.length; nutXep.replaceChildren(xepTen ? 'Tên A tới Z' : 'Mới cập nhật', hinh('xep')); soPhim.classList.toggle('dang', dangLay)
    const r = q ? timTen(D.ds, q, 240) : null, ds = r ? r.ds : xepTen ? D.ds.slice().sort((a, b) => a.ten.localeCompare(b.ten, 'vi', { numeric: true })) : D.ds; soPhim.textContent = r ? (!r.ds.length ? '' : r.gan ? 'Tên gần giống' : 'Tìm thấy ' + soViet(r.ds.length) + ' phim') : D.ds.length ? soViet(D.ds.length) + ' phim' + (dangLay ? ', đang lấy thêm' : '') : ''
    trong.textContent = ds.length ? '' : q ? timLau ? 'Đang hỏi ô tìm của trang' : 'Trang này không có phim nào tên vậy.' : dangLay ? 'Đang lấy phim của trang' : 'Trang này em không thấy phim nào.'; trong.hidden = !!ds.length
    const k = [q, xepTen].join('|'); if (!het && lk.k === k && lk.ds && ds.length > lk.ds.length && !xepTen && !q && lk.ds.every((c, i) => i > 400 || c.link === ds[i].link)) { lk.noi(ds.slice(lk.ds.length).map(c => nhan1(c, cu.get(gon(c.link)) || cu.get(deSo(c.ten))))); lk.ds = ds; return }
    if (!het && lk.k === k && lk.ds?.length === ds.length && lk.ds.every((c, i) => i > 400 || c.link === ds[i].link) && lk.moc === cu.size + '|' + [...cu.values()].reduce((a, m) => Math.max(a, m.luc), 0)) return
    if (!het && lk.k === k && sanh.scrollTop > 700) { lk.cho = 1; return } lk.cho = 0          // đang kéo dở thì để yên, về đầu trang rồi mới xếp lại
    lk.k = k; lk.ds = ds; lk.moc = cu.size + '|' + [...cu.values()].reduce((a, m) => Math.max(a, m.luc), 0); lk.dat(ds.map(c => nhan1(c, cu.get(gon(c.link)) || cu.get(deSo(c.ten)))))
  }
  /* gõ là lọc trong danh sách ngay, dừng tay thì hỏi thêm ô tìm của chính trang đó */
  let timLau = false, lanTim = 0, docTim = null; const daTim = new Set()
  function timSanh() {
    clearTimeout(henTim); const q = oTim.value.trim(), l = ++lanTim; docTim?.bo(); docTim = null; khuXem.hidden = !!q || !hangXem.childElementCount; sanh.classList.toggle('dang-tim', !!q); const chua = q.length > 1 && !daTim.has(q.toLowerCase()); timLau = chua; veLuoi(); if (!chua) return
    henTim = setTimeout(async () => {
      const m = /(^|\.)wetv\.vip$/.test(location.hostname) ? 'https://wetv.vip/vi/search/@@' : D.tim || O + '/?s=@@', d = docTim = moDoc(m.replace('@@', encodeURIComponent(q)))
      try { const x = await d.xin('doc', { k: 'tim' }, 30); if (x?.the) { daTim.add(q.toLowerCase()); const moi = timTen(thanhPhim(x.the), q, 60).ds.map(({ link, ten, bia }) => ({ link, ten, bia })).filter(c => !D.co.has(khoaThe(c))); if (moi.length) { datDs([...D.ds, ...moi]); luuDs() } } } catch { } finally { d.bo(); if (docTim === d) docTim = null }
      if (l === lanTim) { timLau = false; veLuoi() }
    }, 600)
  }
  sanh.addEventListener('scroll', () => { if (lk.cho && sanh.scrollTop < 300) veLuoi(true) }, { passive: true })
  oTim.addEventListener('input', () => { timSanh(); sanh.scrollTop = Math.min(sanh.scrollTop, 0) }); oTim.addEventListener('keydown', e => { if (e.key === 'Enter') oTim.blur() })

  async function moSanh(q, d, x) {
    await napDs(); if (x) { datDs([...thanhPhim(x.the), ...D.ds]); nhoTrang(x) } moTang('sanh', x ? DAU : O + '/'); if (q) oTim.value = q; const san = D.ds.length > 0
    if (san) { cho.an_(); veSanh() } else hienCho({ ten: tenTrang(), bia: '' }, 'Đang lấy phim của trang'); if (q) timSanh(); layHet(d, 0, x ? DAU : '')
  }

  /* ---------- lấy cho đủ phim của trang, y như app: có danh sách sẵn thì lấy một mạch, đọc thẳng mã trang được thì bốn trang một lượt, không thì bày từng trang ra mà đọc ---------- */
  const NHIEU = 15000, NGAY = 864e5, dangChieu = () => !!nay && !nay.dung
  function layHet(d, lai, tu) { if (dangLay) { d?.bo(); return } dangLay = true; const lam = async () => { try { await lay(d, lai, tu) } catch (e) { if (!D.ds.length) { if (tang.at(-1) === 'sanh') loiMo(e, () => { cho.hien(cho.o, 'Đang lấy phim của trang'); layHet() }) } } finally { dangLay = false; if (D.dat) luuDs(); veLuoi() } }; navigator.locks ? navigator.locks.request('rap-lay', { ifAvailable: true }, k => k ? lam() : void (dangLay = false, d?.bo(), veLuoi())) : lam() }
  const ve1 = () => { if (Date.now() - lucVe > 900) { lucVe = Date.now(); if (tang.at(-1) === 'sanh') { if (!cho.an && D.ds.length) { cho.an_(); veSanh() } else veLuoi() } } }
  async function lay(d, lai, tu) {
    const goc = tu || O + '/'; d ||= moDoc(goc); const bay = []
    try {
      let x = nhin(d, await d.xin('doc', { k: 'ds' }, 60)); if (D.xong && (lai || Date.now() - D.xong > 7 * NGAY)) { D.xong = 0; D.hang = D.da = null; D.du = 0 } const moiDu = !!D.xong, dau = thanhPhim(x.the), cu = D.ds, cuCo = D.co
      if (dau.length < 4 && !cu.length) throw Object.assign(new Error('không có phim'), { ma: 'trong' }); datDs([...dau, ...cu]); nhoTrang(x, !tu); lucVe = 0; ve1(); const m = await d.xin('oTim', {}, 10).catch(() => ''); if (m) D.tim = m
      const co = new Set(dau.map(khoaThe)), het = []; let n = 1, i = 1
      for (; i <= Math.min(n, 150); i++) {
        while (dangChieu() && i > 1) await ngu(2); const y = await d.xin('du', { i }, 45).catch(() => null); if (!y) break; const p = thanhPhim(y.ds); if (i === 1 && p.filter(c => co.has(khoaThe(c))).length < Math.min(3, dau.length)) break; n = y.n; het.push(...p)
        datDs([...dau, ...het, ...cu]); ve1(); if (moiDu && p.every(c => cuCo.has(khoaThe(c)))) return; if (i % 6 === 0) luuDs()
      }
      if (het.length) { D.du = i > Math.min(n, 150) ? 1 : 0; if (D.du) { D.hang = []; D.da = null; D.ke = ''; D.xong = Date.now() } datDs([...dau, ...het, ...(D.du ? [] : cu)]); return }
      if (moiDu) return; const hoc = await d.xin('hoc', { co: dau.map(c => c.link) }, 45).catch(() => null); if (hoc?.khop >= .6) return await diHet(d, dau, hoc, goc)
      let tr = 1; if (D.ke && !D.du) { tr = D.tr || 2; d.bo(); d = moDoc(D.ke); x = nhin(d, await d.xin('doc', { k: 'ds', tr }, 60)); datDs([...D.ds, ...thanhPhim(x.the)]) }
      const qua = new Set([gon(goc)]); let trongLien = 0; if (!D.du) for (let j = 0; j < 60; j++) {
        while (dangChieu()) await ngu(3); let y = null, moi = 0; if (x.ke && !qua.has(gon(x.ke))) { qua.add(gon(x.ke)); await ngu(1); d.bo(); d = moDoc(x.ke); y = nhin(d, await d.xin('doc', { k: 'ds', tr: tr + 1 }, 60)); moi = 1 } else y = await d.xin('them', { so: x.the.length, tr }, 20).catch(() => null)
        if (!y) { D.du = 1; D.ke = ''; break } if (moi) tr++; const c = D.ds.length; datDs([...D.ds, ...thanhPhim(y.the)]); trongLien = D.ds.length === c ? trongLien + 1 : 0; x = y; D.ke = y.ke || ''; D.tr = tr + 1; ve1(); if (trongLien > 1) { D.du = 1; D.ke = ''; break } if (j % 4 === 3) luuDs(); if (D.ds.length > NHIEU) break
      }
      d.bo(); d = null; await diHet(null, dau, hoc || { the: [], muc: [], ke: '' }, goc)
    } finally { d?.bo(); for (const b of bay) b.bo() }
  }
  /** đi hết một web như người ta bấm từng mục: trang nhà, rồi thể loại, năm, quốc gia, mấy hàng "xem tất cả". Nhớ đang tới đâu để lần sau đi tiếp */
  async function diHet(d, dau, l, goc) {
    const moi = !D.hang, hang = D.hang ||= [], da = new Set(D.da || []), thieu = new Map(D.ds.filter(c => !c.bia).map(c => [khoaThe(c), c])); let hong = 0, cham = false, soTrang = 0, luc = Date.now(), hocLai = 0, bay = []
    const xepHang = m => { for (const u of m || []) { const b = bam(gon(u)); if (da.size < 600 && !da.has(b)) { da.add(b); hang.push({ u, tr: 1, trong: 0 }) } } }
    const them = ds => { const moi = []; for (const c of ds) { const g = khoaThe(c); if (!D.co.has(g)) { D.co.add(g); moi.push(c); if (!c.bia) thieu.set(g, c) } else if (c.bia && thieu.has(g)) { thieu.get(g).bia = c.bia; thieu.delete(g) } } if (moi.length) { D.ds = D.ds.concat(moi); D.dat = 1 } return moi.length }
    const cat = het => { D.da = [...da]; D.hang = hang; if (het) { D.hang = []; D.da = null; D.xong = Date.now(); D.du = 1; D.ke = '' } luc = Date.now(); return luuDs() }
    if (moi) { da.add(bam(gon(goc))); if (d && l.ke) { da.add(bam(gon(l.ke))); hang.push({ u: l.ke, tr: 2, trong: 0 }) } xepHang([O + '/']); xepHang(l.muc) } them(thanhPhim(l.the))
    const muc = async (b, g) => { b.d?.bo(); b.d = moDoc(g.u); try { return await b.d.xin('muc', { tr: g.tr, u: g.u }, 110) } catch { return { ma: 0 } } }
    while (hang.length && D.ds.length < NHIEU && soTrang < 1500 && hong < 9) {
      let g = [], r = []
      if (d) {          // đang xem phim thì đi chậm, một trang một lượt
        const nhe = dangChieu(); g = hang.splice(0, nhe || cham ? 1 : 4); if (nhe || cham) await ngu(cham ? 2 : 1); const y = await d.xin('nhanh', { ds: g.map(x => [x.u, x.tr]) }, 60).catch(() => ({ mat: 1 }))
        if (y.mat) { hang.unshift(...g); if (++hocLai > 2) break; d.bo(); d = moDoc(goc); try { nhin(d, await d.xin('doc', { k: 'ds' }, 60)); await d.xin('hoc', { co: dau.map(c => c.link) }, 45) } catch { break } continue } r = y.ds
      } else { while (dangChieu()) await ngu(3); if (!bay.length || soTrang % 24 === 0) { for (const b of bay) b.d?.bo(); bay = [{}, {}] } g = hang.splice(0, 2); r = await Promise.all(g.map((x, i) => muc(bay[i], x))) }
      for (const [i, y] of r.entries()) {
        const x = g[i]; soTrang++; if (y.ma !== 200) { if ([0, 429, 503].includes(y.ma)) { hong++; if (x.trong < 9) hang.push({ ...x, trong: x.trong + 9 }); if (y.ma && !cham) { cham = true; await ngu(12) } } else if (y.ma === 403) hong++; continue }          // web kêu chậm lại thì chậm lại, hỏng thì để cuối hàng thử thêm một lần
        hong = 0; const ds = thanhPhim(y.the), n = them(ds), im = n ? 0 : x.trong % 9 + 1; if (ds.length > 2) xepHang(y.muc); const b = y.ke && bam(gon(y.ke)); if (b && ds.length && im < 2 && !da.has(b)) { da.add(b); hang.unshift({ u: y.ke, tr: x.tr + 1, trong: im }) }
      }
      ve1(); if (Date.now() - luc > Math.max(2, Math.min(8, D.ds.length / 900)) * 1000) await cat()
    }
    for (const b of bay) b.d?.bo(); d?.bo(); await cat(!hang.length || D.ds.length >= NHIEU || soTrang >= 1500)
  }

  /* ---------- mở một phim ---------- */
  const conMoi = m => !!m && (m.tap.size > 0 || Date.now() - m.luc < 36e5)          // hôm qua mới có một tập thì đọc lại, biết đâu nay thành phim bộ
  /** phim lẻ thì chiếu luôn, phim nhiều tập thì mở trang phim cho người xem chọn ghế */
  function vaoPhim(p, n) { if (!p.so.length) return vaoXem(p, 0); if (n && p.co.has(n)) return vaoXem(p, n); moPhim(p) }
  /** bấm một tấm bìa trong sảnh */
  async function moThe(c) {
    huyDoc(); const l = luot, san = { ten: c.ten, bia: c.bia, goc: c.link }, m = await layNho(c.link); if (l !== luot) return; if (conMoi(m)) return vaoPhim(dungPhim({ ...m, ten: c.ten || m.ten, bia: c.bia || m.bia })); if (D?.bo === 0) return vaoXem(thanhMot({ xem: c.link }, san, c.link), 0)
    hienCho(san, 'Đang tìm các tập'); const d = docDang = moDoc(c.link)
    try { const x = nhin(d, await d.xin('doc', { k: 'phim' }, 50)), p = await docPhim(c.link, san, x); if (l !== luot) return; luuNho(p); nhoBo(p); vaoPhim(p) } catch (e) { if (l === luot) loiMo(e, () => moThe(c)) } finally { d.bo(); if (docDang === d) docDang = null }
  }
  /** ba phim liền không có tập nào thì trang này toàn phim lẻ: lần sau chạm là chiếu luôn, khỏi đọc trước */
  function nhoBo(p) { if (!D || D.bo === 1) return; if (p.so.length) D.bo = 1; else if ((D.le = (D.le || 0) + 1) > 2) D.bo = 0; D.dat = 1 }
  /** bấm một phim đang xem dở */
  async function moXem(x) { const g = x.goc || x.link, m = await layNho(g); if (conMoi(m)) return vaoPhim(dungPhim({ ...m, ten: x.ten, bia: x.bia || m.bia, mau: x.mau })); if (x.goc) return moThe({ ten: x.ten, bia: x.bia, link: x.goc }); vaoTapLink(x.link, x.tap, x) }
  /** có link của đúng một tập: chiếu tập đó liền, danh sách tập đọc ngay trong khung đang chiếu */
  async function vaoTapLink(u, n, san) {
    const o = docLink(u), k = san.khoa || o.khoa, c = xem[k]; san = { ...san, ten: san.ten || c?.ten || '', bia: san.bia || c?.bia || '', goc: san.goc || c?.goc || '', mau: san.mau || c?.mau }; const m = san.goc && await layNho(san.goc)
    if (m) { const p = dungPhim({ ...m, ten: san.ten || m.ten, bia: san.bia || m.bia, mau: san.mau }); if (p.co.has(n) || !p.so.length) return vaoXem(p, p.so.length ? n : 0) }
    const p = { goc: san.goc, ten: san.ten || o.ten, tenDoan: san.ten && !san.doan ? 0 : 1, bia: san.bia, mau: san.mau, loi: c?.loi || '', xem: n ? '' : u, tap: new Map(n ? [[n, u]] : []), tm: new Map(), vip: [], luc: Date.now(), chuaDoc: 1 }; dungPhim(p); p.khoa = k; vaoXem(p, n)
  }
  async function moLink(u, san) {
    const l = ++luot, n = san.goc && gon(san.goc) === gon(u) ? 0 : san.tap || docLink(u).tap; if (san.trang || laNha(u)) { hienCho({ ten: san.ten || tenTrang(), bia: '' }, san.tim ? 'Đang tìm trong trang' : 'Đang vào trang'); return moSanh(san.tim) }
    if (n) return vaoTapLink(u, n, san); await napDs(); const g = san.goc || u, m = await layNho(g); if (l !== luot) return; if (conMoi(m)) return vaoPhim(dungPhim({ ...m, ten: san.ten || m.ten, bia: san.bia || m.bia, mau: san.mau }))
    hienCho(san, san.ten ? 'Đang tìm các tập' : 'Đang đọc trang'); const d = docDang = moDoc(u); let giu = false
    try {
      const x = nhin(d, await d.xin('doc', { k: san.goc ? 'phim' : 'link' }, 50)); if (l !== luot) return
      if (!san.goc && x.tap.length < 2 && !x.ban.length && laDs(u, x.the.length, x.choi, x.nut)) { giu = true; docDang = null; return moSanh('', d, x) }
      const p = await docPhim(u, san, x); if (l !== luot) return; luuNho(p); vaoPhim(p)
    } catch (e) { if (l === luot) loiMo(e, () => moLink(u, san)) } finally { if (!giu) d.bo(); if (docDang === d) docDang = null }
  }
  if (!trang[O]) nhoTrang(); moLink(DAU, vao)
})()
