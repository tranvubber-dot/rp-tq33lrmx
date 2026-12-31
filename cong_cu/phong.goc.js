/* Rạp: phòng chiếu. Chạy trên chính trang phim, trong trình duyệt của người xem.
   Trang phim nằm trong khung ở dưới và không nhận cú bấm nào: quảng cáo không hiện, không bật cửa sổ. */
(async () => {
  if (window.__rapPhong || window !== top || !/html/.test(document.contentType)) return
  window.__rapPhong = 1
  /*LINK*/
  const O = location.origin, kho = chrome.storage.local, gui = m => chrome.runtime.sendMessage(m).catch(() => { })
  const lay = async u => {
    const r = await fetch(u, { credentials: 'same-origin' })
    if (r.headers.get('cf-mitigated')) throw Object.assign(new Error('xác minh'), { xacMinh: true })
    return new DOMParser().parseFromString(await r.text(), 'text/html')
  }
  // trang đòi người xem tự xác minh thì để yên cho họ làm, qua rồi mới vào phòng chiếu
  let dDau = null
  if (sessionStorage.rapTay) { try { dDau = await lay(location.href); sessionStorage.removeItem('rapTay') } catch { return } }

  /* ---------- dọn trang, dựng phòng ---------- */
  const tao = (t, l, ...c) => { const e = document.createElement(t); if (l) e.className = l; e.append(...c.filter(x => x != null && x !== false)); return e }
  // viết lại thành trang trắng: gỡ luôn mọi tai nghe chuột, phím mà trang vừa gắn. Đừng dùng window.stop(): trình duyệt sẽ không vẽ gì nữa (31/12)
  document.open(); document.write('<!doctype html><html lang="vi"><head></head><body></body></html>'); document.close()
  for (let i = 0; i < 80 && !document.body; i++) await new Promise(r => setTimeout(r, 40))
  const h = document.documentElement, dau = document.head, than = document.body, nha = tao('div'), mt = tao('meta'); dau.replaceChildren(); than.replaceChildren()
  h.style.cssText = 'background:#07080b;overflow:hidden'; than.style.margin = 0; nha.style.cssText = 'position:fixed;inset:0;z-index:2147483647'; than.append(nha)
  mt.name = 'viewport'; mt.content = 'width=device-width,initial-scale=1,viewport-fit=cover'; dau.append(mt)
  const don = () => { for (const e of [...h.children]) if (e !== dau && e !== than) e.remove(); for (const e of [...than.children]) if (e !== nha) e.remove() }
  for (const e of [h, than]) new MutationObserver(don).observe(e, { childList: true })
  for (const [ten, weight, stretch, b] of /*CHU*/[]) { try { document.fonts.add(new FontFace(ten, Uint8Array.from(atob(b), c => c.charCodeAt(0)), { weight, stretch })) } catch { } }

  const S = nha.attachShadow({ mode: 'open' }), kieu = new CSSStyleSheet()
  kieu.replaceSync(`
*{box-sizing:border-box;margin:0}[hidden]{display:none!important}
.nha{position:absolute;inset:0;background:#07080b;color:#fff;font:500 16px/1.45 Archivo,system-ui,sans-serif;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
button,input{font:inherit;color:inherit;background:none;border:0;padding:0}button{cursor:pointer;touch-action:manipulation}
svg{display:block;flex:none;width:26px;height:26px;fill:currentColor}svg.net{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
:focus-visible{outline:2.5px solid #fff;outline-offset:3px}
.chieu,.sanh,.khung,.lop{position:absolute;inset:0}
.khung{background:#000;isolation:isolate}.khung iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}.khung iframe.an{opacity:0;z-index:-1}
.nghi{cursor:none}.dau,.duoi{position:absolute;left:0;right:0;transition:opacity .28s}.nghi .dau,.nghi .duoi{opacity:0;pointer-events:none}
.dau{top:0;display:flex;align-items:center;gap:12px;padding:16px 20px 64px;background:linear-gradient(rgb(0 0 0/.78),transparent);pointer-events:none}.dau>*{pointer-events:auto}
.duoi{bottom:0;padding:76px 20px 14px;background:linear-gradient(transparent,rgb(0 0 0/.86));pointer-events:none}.duoi>*{pointer-events:auto}
.tron{display:grid;place-items:center;width:46px;height:46px;border-radius:50%}@media(hover:hover){.tron:hover{background:rgb(255 255 255/.14)}}.tron:disabled{opacity:.3;cursor:default;background:none}
.ten{min-width:0}.ten b{display:block;font:800 21px/1.25 "Archivo Hep",Archivo,system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ten span{color:#c3cad4;font-size:15px}
.hang{display:flex;align-items:center;gap:4px}.gian{flex:1}.gio{padding:0 10px;font-variant-numeric:tabular-nums;white-space:nowrap;color:#dfe4ea;font-size:15px}
.muoi{position:relative}.muoi span{position:absolute;inset:0;display:grid;place-items:center;font:800 10px/1 Archivo,system-ui;padding-top:3px}.toi svg{transform:scaleX(-1)}
input[type=range]{appearance:none;-webkit-appearance:none;display:block;width:100%;height:24px;cursor:pointer;--p:0%}
input[type=range]::-webkit-slider-runnable-track{height:5px;border-radius:3px;background:linear-gradient(90deg,#3de887 var(--p),rgb(255 255 255/.28) var(--p))}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px;margin-top:-5px;border-radius:50%;background:#fff;box-shadow:0 1px 6px rgb(0 0 0/.5)}
.to{width:92px!important}.to::-webkit-slider-runnable-track{background:linear-gradient(90deg,#fff var(--p),rgb(255 255 255/.28) var(--p))!important}
.vien{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 17px;border-radius:22px;background:rgb(255 255 255/.13);font-weight:700;white-space:nowrap}@media(hover:hover){.vien:hover{background:rgb(255 255 255/.22)}}
.vien.chinh{background:#3de887;color:#051f12}
.nut-to{position:absolute;left:50%;top:50%;width:92px;height:92px;margin:-46px;border-radius:50%;display:grid;place-items:center;background:rgb(10 12 16/.62);box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.32);pointer-events:none}.nut-to svg{width:44px;height:44px;margin-left:4px}
.cho{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:20px;padding:24px;background:#07080b;text-align:center;overflow:hidden}
.cho .nen-bia{position:absolute;inset:-60px;background:center/cover;filter:blur(46px) brightness(.34) saturate(1.2)}.cho>*{position:relative}
.cho img{width:min(190px,34vh);aspect-ratio:2/3;object-fit:cover;border-radius:16px;box-shadow:0 22px 60px rgb(0 0 0/.6)}
.cho strong{font:800 clamp(24px,3.4vw,38px)/1.2 "Archivo Hep",Archivo,system-ui,sans-serif;max-width:20ch;text-wrap:balance}.cho p{color:#d4dae2;max-width:46ch}
.cho .hang{gap:10px;flex-wrap:wrap;justify-content:center}.cho i{width:180px;height:3px;border-radius:2px;overflow:hidden;background:rgb(255 255 255/.18)}.cho i::before{content:"";display:block;width:40%;height:100%;border-radius:2px;background:#3de887;animation:chay 1.25s cubic-bezier(.45,0,.55,1) infinite alternate}.cho:not(.doi) i{display:none}
@keyframes chay{from{transform:translateX(-10%)}to{transform:translateX(160%)}}
.tap{position:absolute;right:16px;bottom:104px;width:min(460px,calc(100% - 32px));max-height:min(64vh,540px);display:flex;flex-direction:column;gap:14px;padding:18px;border-radius:22px;background:rgb(15 18 24/.96);box-shadow:0 24px 70px rgb(0 0 0/.6),inset 0 0 0 1px rgb(255 255 255/.09)}
.tap header{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:38px}.tap h2{font:800 20px/1.2 "Archivo Hep",Archivo,system-ui,sans-serif}
.doi-ban{display:flex;padding:3px;border-radius:20px;background:rgb(255 255 255/.1)}.doi-ban button{min-height:34px;padding:0 14px;border-radius:17px;font-size:14px;font-weight:700;color:#c3cad4}.doi-ban button[aria-pressed=true]{background:#fff;color:#0a0c10}
.ghe-ngoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:8px;overflow:auto;padding:2px 2px 6px;scrollbar-width:thin;scrollbar-color:#3a4250 transparent}
.ghe{height:45px;border-radius:13px 13px 8px 8px;background:linear-gradient(#273042,#10151d 84%);color:#e3e8ef;font:900 17px/1 "Archivo Hep",Archivo,system-ui,sans-serif}.ghe.xong{background:linear-gradient(#141920,#0b0e13 84%);color:#7b8595}.ghe.nay{background:linear-gradient(#5cf5a0,#2ecb72);color:#051f12}@media(hover:hover){.ghe:not(.nay):hover{background:linear-gradient(#36425a,#18202b 84%);color:#fff}}
.sanh{overflow:auto;padding:0 clamp(16px,4vw,60px) 70px;scrollbar-width:thin;scrollbar-color:#3a4250 transparent}
.tren{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:16px 0 18px;background:linear-gradient(#07080b 78%,transparent)}.tren b{font:800 21px/1.2 "Archivo Hep",Archivo,system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.o-tim{display:flex;align-items:center;gap:9px;width:min(380px,56%);height:46px;padding:0 16px;border-radius:23px;background:#15181e;box-shadow:inset 0 0 0 1px rgb(255 255 255/.1);color:#9aa3b0}.o-tim svg{width:20px;height:20px}.o-tim input{flex:1;min-width:0;height:100%;outline:0;color:#fff;font-size:16px}.o-tim:focus-within{box-shadow:inset 0 0 0 2px #fff}
.sanh h2{margin:20px 0 14px;font:800 20px/1.2 "Archivo Hep",Archivo,system-ui,sans-serif}
.luoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(150px,29vw),1fr));gap:22px 16px}
.the{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;align-self:start;text-align:left;content-visibility:auto;contain-intrinsic-size:auto 300px}.the .anh{position:relative;display:block;aspect-ratio:2/3;border-radius:14px;overflow:hidden;background:#15181e}.the img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .35s cubic-bezier(.2,.72,.25,1)}@media(hover:hover){.the:hover img{transform:scale(1.045)}}
.the .chu{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;margin-top:9px;font-size:15px;line-height:1.35;font-weight:600}.the .phu{display:block;color:#9aa3b0;font-size:14px;margin-top:2px}
.the .da{position:absolute;left:0;bottom:0;height:4px;background:#3de887}
.trong{padding:40px 0;color:#9aa3b0}
@media(max-width:700px){.to-hop,.muoi{display:none}.gio{padding:0 4px;font-size:14px}.dau,.duoi{padding-left:12px;padding-right:12px}.vien{padding:0 13px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation-duration:4s!important}}`)
  S.adoptedStyleSheets = [kieu]

  const DAY = { phat: 'M8 5.2v13.6L19 12z', dung: 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z', ke: 'M6 5.5v13l9.5-6.5zM16.5 5.5H19v13h-2.5z' }
  const NET = { lui: 'M15.5 5l-7 7 7 7', muoi: 'M11.8 5.6a7.6 7.6 0 1 1-6.9 4.4M11.8 5.6L8.6 2.6M11.8 5.6L8.6 8.8', to: 'M4 9.2v5.6h3.6L12.4 19V5L7.6 9.2zM16 8.6a4.8 4.8 0 0 1 0 6.8', im: 'M4 9.2v5.6h3.6L12.4 19V5L7.6 9.2zM16.4 9.6l4.8 4.8M21.2 9.6l-4.8 4.8', rong: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', ghe: 'M7 12V6.5A2.5 2.5 0 0 1 9.500 4h5A2.5 2.5 0 0 1 17 6.500V12M4 11.500h3V15h10v-3.500h3V19H4z', tim: 'M10.500 4a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM15.300 15.300L20 20' }
  const hinh = k => { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (NET[k]) s.setAttribute('class', 'net'); p.setAttribute('d', DAY[k] || NET[k]); s.append(p); return s }
  const nut = (lop, nhan, lam, ...con) => { const b = tao('button', lop, ...con); b.type = 'button'; if (nhan) { b.setAttribute('aria-label', nhan); b.title = nhan } b.onclick = lam; return b }
  const thanh = (lop, nhan) => { const r = tao('input', lop); r.type = 'range'; r.min = 0; r.step = 'any'; r.setAttribute('aria-label', nhan); return r }
  const gio = s => { s = Math.max(0, Math.floor(s || 0)); const g = Math.floor(s / 3600), p = Math.floor(s / 60) % 60; return (g ? g + ':' + String(p).padStart(2, '0') : p) + ':' + String(s % 60).padStart(2, '0') }
  const loaiBan = s => { s = (s || '').normalize('NFC'); const t = /thuyết\s?minh|lồng\s?tiếng/i.test(s), v = /vi[eệ]t\s?sub|phụ\s?đề/i.test(s); return t === v ? '' : t ? 'tm' : 'vs' }, TEN_BAN = { tm: 'Thuyết minh', vs: 'Vietsub' }

  /* ---------- đọc trang ---------- */
  const nguyen = (a, u) => { try { const x = new URL(a.getAttribute('href'), u); return x.origin === O && /^http/.test(x.protocol) ? x : null } catch { return null } }
  const cuoiLink = u => (giai(new URL(u).pathname).split('/').filter(Boolean).pop() || '').replace(/\.\w{3,5}$/, '')
  const gonLink = u => u.replace(/[#?].*$/, '').replace(/\/$/, '')
  const anhCua = (e, u) => {
    const i = e.querySelector('img'); let s = i && (i.dataset.src || i.dataset.lazySrc || i.dataset.original || (i.getAttribute('data-srcset') || i.getAttribute('srcset') || '').trim().split(/[\s,]/)[0] || i.getAttribute('src'))
    if (!s || /^data:/.test(s)) s = (/url\(["']?([^"')]+)/.exec([e, ...e.querySelectorAll('[style*="url"]')].map(x => x.getAttribute('style') || '').join(' ')) || [])[1]
    try { return s && !/^data:/.test(s) ? new URL(s, u).href : '' } catch { return '' }
  }
  const tenTrang = d => tenTuChu(d.querySelector('meta[property="og:title"]')?.content) || tenTuChu(d.title) || (d.querySelector('h1')?.textContent || '').trim().slice(0, 90)
  const biaTrang = (d, u) => { try { return new URL(d.querySelector('meta[property="og:image"]')?.content || '', u).href.replace(gonLink(u), '') ? new URL(d.querySelector('meta[property="og:image"]').content, u).href : '' } catch { return '' } }

  /** gom link tập của đúng một phim, giữ nguyên link trang đã ghi để bấm ghế nào ra đúng tập đó */
  function phimTu(d, u) {
    const o = doc(u), nhom = new Map(), cuoi = cuoiLink(u)
    for (const a of d.querySelectorAll('a[href]')) {
      const x = nguyen(a, u), p = x && doc(x.href); if (!p || p.loai !== 'trang' || p.truoc == null) continue
      if (!nhom.has(p.truoc)) nhom.set(p.truoc, { truoc: p.truoc, ban: new Map(), so: new Set() })
      const g = nhom.get(p.truoc); if (!g.ban.has(p.sau)) g.ban.set(p.sau, { sau: p.sau, loai: '', tap: new Map() })
      g.ban.get(p.sau).tap.set(p.tap, x.href); g.so.add(p.tap)
    }
    const nhieu = [...nhom.values()].sort((a, b) => b.so.size - a.so.size)
    const cua = g => { const s = g.truoc.split('/'); return (s.pop().replace(/[-_. ]*(tap|tập|ep|episode)[-_. ]*$/i, '') || s.pop() || '').includes(cuoi) }
    let g = o.truoc != null ? nhom.get(o.truoc) : cuoi ? nhieu.find(cua) || (nhieu[0]?.so.size > 2 ? nhieu[0] : null) : null
    if (o.truoc != null && !g) { const so = Array.from({ length: o.tap + 1 }, (_, i) => i + 1); g = { ban: new Map([[o.sau, { sau: o.sau, loai: '', tap: new Map(so.map(n => [n, linkTap(o, n)])) }]]), so: new Set(so) } }
    return g ? { ten: tenTrang(d) || o.ten, bia: biaTrang(d, u), sau: o.sau, ban: [...g.ban.values()], so: [...g.so].sort((a, b) => a - b) } : null
  }
  /** hai danh sách tập song song: hỏi tên trang của một tập mỗi bên là biết bên nào thuyết minh */
  async function nhanBan(p, d, u) {
    if (p.ban.length < 2) return p
    await Promise.all(p.ban.slice(0, 3).map(async b => { const l = b.tap.values().next().value; try { b.loai = loaiBan((b.sau === p.sau && d ? d : await lay(l)).title) } catch { } }))
    const co = p.ban.filter(b => b.loai), chua = p.ban.filter(b => !b.loai); if (co.length === 1 && chua.length === 1) chua[0].loai = co[0].loai === 'tm' ? 'vs' : 'tm'
    return p
  }
  const nutXem = (d, u) => { const c = cuoiLink(u); for (const a of d.querySelectorAll('a[href]')) { const x = nguyen(a, u); if (x && x.pathname !== '/' && gonLink(x.href) !== gonLink(u) && (c && x.pathname.includes(c) && /(xem|watch|play)/i.test(x.pathname) || /^\W*(xem phim|xem ngay|play|watch now)\W*$/i.test(a.textContent))) return x.href } }
  function theTu(d, u) {
    const ra = new Map(), day = gonLink(u)
    for (const a of d.querySelectorAll('a[href]')) {
      const x = nguyen(a, u); if (!x) continue; const k = gonLink(x.href); if (x.pathname === '/' || k === day || /\/(page|tag|category|the-loai|quoc-gia|author|account|login|dang-nhap)(\/|$)/i.test(x.pathname)) continue
      if (!ra.has(k)) ra.set(k, { link: x.href }); const o = ra.get(k), t = (a.title || a.querySelector('img')?.alt || a.textContent || '').replace(/\s+/g, ' ').trim()
      if (!o.bia) o.bia = anhCua(a, u); if (!o.ten && t.length > 1 && t.length < 140) o.ten = tenTuChu(t) || t
    }
    return [...ra.values()].filter(o => o.bia && o.ten)
  }

  /* ---------- phòng chiếu ---------- */
  let phim = null, nay = null, ke = null, banNay = window.__rapBan || 'tm', to = 1, xem = {}, luot = 0, henLau = 0, henNghi = 0, lucGhi = 0, dangKeo = false
  const lenh = (m, c = nay) => c?.f.contentWindow?.postMessage({ __rapLenh: m }, '*')
  const khungHop = tao('div', 'khung'), lop = tao('div', 'lop'), tenPhim = tao('b'), tenTap = tao('span'), thoiGian = tao('span', 'gio'), keo = thanh('keo', 'Tua phim'), keoTo = thanh('to', 'Âm lượng')
  const nenBia = tao('div', 'nen-bia'), biaCho = tao('img'), tenCho = tao('strong'), chuCho = tao('p'), nutCho = tao('div', 'hang'), cho = tao('div', 'cho', nenBia, biaCho, tenCho, chuCho, tao('i'), nutCho)
  biaCho.alt = ''; biaCho.onerror = () => { biaCho.hidden = true }
  const nutPhat = nut('tron', 'Phát', () => phatDung(), hinh('phat')), nutKe = nut('tron', 'Tập kế', () => sang(1), hinh('ke')), nutTo = tao('div', 'nut-to', hinh('phat')), nutIm = nut('tron', 'Tắt tiếng', () => datTo(to ? 0 : 1), hinh('to'))
  const ghe = tao('div', 'ghe-ngoi'), doiBan = tao('div', 'doi-ban'), tap = tao('div', 'tap', tao('header', '', tao('h2', '', 'Các tập'), doiBan), ghe), nutTap = nut('vien', '', () => { tap.hidden = !tap.hidden; if (!tap.hidden) veTap(true) }, hinh('ghe'), 'Các tập')
  const chieuHop = tao('div', 'chieu', khungHop, lop, nutTo, cho,
    tao('div', 'dau', nut('tron', 'Phim khác của trang này', () => moSanh(), hinh('lui')), tao('div', 'ten', tenPhim, tenTap)),
    tao('div', 'duoi', keo, tao('div', 'hang', nutPhat, nut('tron muoi', 'Lùi 10 giây', () => tua(-10), hinh('muoi'), tao('span', '', '10')), nut('tron muoi toi', 'Tới 10 giây', () => tua(10), hinh('muoi'), tao('span', '', '10')), nutKe, thoiGian, tao('span', 'gian'), nutIm, tao('span', 'to-hop', keoTo), nutTap, nut('tron', 'Toàn màn hình', () => toanMan(), hinh('rong')))), tap)
  keoTo.max = 1; tap.hidden = true

  function hienCho(chu, nutDs = []) {
    const b = phim?.bia || ''; if (biaCho.dataset.u !== b) { biaCho.dataset.u = b; biaCho.hidden = !b; if (b) biaCho.src = b; nenBia.style.backgroundImage = b ? `url("${b.replace(/["\\\n]/g, '')}")` : '' }
    tenCho.textContent = phim?.ten || ''; chuCho.textContent = chu; nutCho.replaceChildren(...nutDs); cho.classList.toggle('doi', !nutDs.length); cho.hidden = false; nutTo.hidden = true; thuc()
  }
  const nutChu = (chu, lam, chinh) => nut('vien' + (chinh ? ' chinh' : ''), '', lam, chu)
  const nutGoc = () => nutChu('Mở trang gốc', () => gui({ tay: 1 }))
  const linkCua = n => (phim.ban.find(b => b.loai === banNay && b.tap.has(n)) || phim.ban.find(b => b.sau === phim.sau && b.tap.has(n)) || phim.ban.find(b => b.tap.has(n)))?.tap.get(n)
  const banCua = c => phim.ban.find(b => b.loai && b.tap.get(c.n) === c.link)?.loai || c.ban || ''
  const ganTap = (n, d) => { const i = phim?.so.indexOf(n) ?? -1; return i < 0 ? 0 : phim.so[i + d] || 0 }
  const choCu = n => { const p = xem[phim.khoa]?.vt?.[n]; return p && p[0] > 5 && p[0] < p[1] - 30 ? p[0] : 0 }
  function taoKhung(link, n, an) {
    const f = tao('iframe', an ? 'an' : ''); f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-presentation'); f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.tabIndex = -1; f.src = link; khungHop.append(f)
    return { f, link, n, luc: Date.now(), t: 0, d: 0, dung: true }
  }
  const boKhung = c => c?.f.remove()          // gỡ hẳn ra, không để phim cũ chạy ngầm
  function chieu(n, tu) {
    const link = n ? linkCua(n) : phim.link; if (!link) return
    boKhung(nay); boKhung(ke); ke = null; nay = taoKhung(link, n); nay.tu = tu ?? choCu(n); vaoTap(); hienCho(n ? 'Đang mở tập ' + n : 'Đang mở phim')
    clearTimeout(henLau); henLau = setTimeout(() => { if (nay && !nay.hien && !nay.xin) hong() }, 26000)
  }
  function vaoTap() {
    try { history.replaceState(null, '', nay.link) } catch { }
    tenPhim.textContent = phim.ten; tenTap.textContent = nay.n ? 'Tập ' + nay.n : ''; document.title = phim.ten + (nay.n ? ', tập ' + nay.n : ''); nutKe.hidden = nutTap.hidden = phim.so.length < 2; nutKe.disabled = !ganTap(nay.n, 1); veTap(); ghiNho()
  }
  function hong(chu = 'Tập này chưa lên hình') {
    const c = nay, khac = phim.ban.find(b => b.loai && b.loai !== banCua(c) && b.tap.has(c.n))
    hienCho(chu, [nutChu('Thử lại', () => chieu(c.n, c.tu), true), khac && nutChu('Coi bản ' + TEN_BAN[khac.loai].toLowerCase(), () => chonBan(khac.loai)), nutGoc()].filter(Boolean))
  }
  async function ghiNho() {
    if (!phim || !nay) return; lucGhi = Date.now()
    const { xem: x = {} } = await kho.get('xem'), m = x[phim.khoa] || { vt: {} }, c = nay; if (!c) return
    Object.assign(m, { ten: phim.ten, bia: phim.bia, link: c.link, tap: c.n, xa: Math.max(m.xa || 0, c.n - 1), luc: Date.now() })
    if (c.hien && c.d > 90) { m.vt[c.n] = [Math.floor(c.t), Math.floor(c.d)]; const k = Object.keys(m.vt); if (k.length > 60) delete m.vt[k[0]] }
    x[phim.khoa] = m; xem = x; kho.set({ xem: x })
  }
  function veTap(cuon) {
    if (!phim) return; const xa = xem[phim.khoa]?.xa || 0
    ghe.replaceChildren(...phim.so.map(n => { const b = nut('ghe' + (n === nay?.n ? ' nay' : n <= xa ? ' xong' : ''), 'Tập ' + n, () => { tap.hidden = true; chieu(n) }, String(n)); return b }))
    const co = new Set(phim.ban.map(b => b.loai).filter(Boolean)); if (phim.haiBan) co.add('tm').add('vs')
    const dang = nay && banCua(nay) || banNay; doiBan.hidden = co.size < 2; doiBan.replaceChildren(...['tm', 'vs'].map(k => { const b = nut('', '', () => chonBan(k), TEN_BAN[k]); b.setAttribute('aria-pressed', dang === k); return b }))
    tenTap.textContent = (nay?.n ? 'Tập ' + nay.n : '') + (co.size > 1 ? ', ' + TEN_BAN[dang].toLowerCase() : '')
    if (cuon) ghe.querySelector('.nay')?.scrollIntoView({ block: 'center' })
  }
  async function chonBan(k) { banNay = k; tap.hidden = true; await gui({ ban: k }); if (nay) chieu(nay.n, nay.hien ? nay.t : nay.tu) }
  function phatDung() { if (!nay) return; if (nay.xin) { nay.xin = 0; hienCho('Đang mở'); clearTimeout(henLau); henLau = setTimeout(() => { if (nay && !nay.hien) hong() }, 26000) } lenh({ k: nay.dung ? 'phat' : 'dung' }); thuc() }
  function tua(s) { if (nay?.d) { nay.t = Math.max(0, Math.min(nay.d - 1, nay.t + s)); nay.vuaTua = Date.now(); lenh({ k: 'tua', t: nay.t }); veThanh(); thuc() } }
  function datTo(v) { to = Math.max(0, Math.min(1, v)); lenh({ k: 'to', to }); keoTo.value = to; keoTo.style.setProperty('--p', to * 100 + '%'); nutIm.replaceChildren(hinh(to ? 'to' : 'im')); nutIm.title = to ? 'Tắt tiếng' : 'Bật tiếng'; kho.set({ to }); thuc() }
  function toanMan() { document.fullscreenElement ? document.exitFullscreen() : h.requestFullscreen?.().catch(() => { }) }
  function sang(d) { const n = ganTap(nay?.n, d); if (!n) return; if (d > 0 && ke?.n === n && ke.san) doiKhung(); else chieu(n) }
  /** tập kế nạp sẵn ở lớp dưới, hết tập là đổi lớp: không nháy, không thoát toàn màn hình */
  function napKe() { const n = ganTap(nay.n, 1), l = n && linkCua(n); if (l && !ke) ke = taoKhung(l, n, true) }
  function doiKhung() {
    const cu = nay, moi = ke; ke = null; nay = moi; nay.tu = 0; nay.hien = 1; nay.luc = Date.now(); nay.f.className = ''; boKhung(cu); lenh({ k: 'phat', cho: 0, im: 0, to }); cho.hidden = true; vaoTap(); thuc()
    clearTimeout(henLau); henLau = setTimeout(() => { if (nay === moi && nay.t < .5) chieu(nay.n) }, 7000)
  }
  function het() { const n = ganTap(nay.n, 1); if (n) return sang(1); if (!nay.het) { nay.het = 1; tap.hidden = !phim.so.length; veTap(true); thuc() } }
  function veThanh() {
    const c = nay; if (!c) return
    if (!dangKeo) { keo.max = c.d || 1; keo.value = c.t; keo.style.setProperty('--p', (c.d ? c.t / c.d * 100 : 0) + '%') }
    thoiGian.textContent = c.d ? gio(dangKeo ? keo.value : c.t) + ' / ' + gio(c.d) : ''
    if (nutPhat.dataset.k !== String(c.dung)) { nutPhat.dataset.k = c.dung; nutPhat.replaceChildren(hinh(c.dung ? 'phat' : 'dung')); nutPhat.title = c.dung ? 'Phát' : 'Dừng'; nutPhat.setAttribute('aria-label', nutPhat.title) }
    nutTo.hidden = !c.dung || !cho.hidden
  }
  function thuc() { chieuHop.classList.remove('nghi'); clearTimeout(henNghi); henNghi = setTimeout(() => { if (nay && !nay.dung && cho.hidden && tap.hidden && !dangKeo) chieuHop.classList.add('nghi') }, 2600) }

  addEventListener('message', e => {
    const m = e.data?.__rapTin; if (!m || !e.source || e.source === window) return
    let w = e.source; for (let i = 0; i < 6 && w.parent !== window; i++) w = w.parent
    const c = [nay, ke].find(x => x && x.f.contentWindow === w); if (!c) return
    if (m.k === 'chao') return e.source.postMessage({ __rapLenh: { k: 'dat', cho: c === ke ? 1 : 0, im: c.im ? 1 : 0, to } }, '*')
    if (m.k === 'phim') return c === nay && phimBam(m.phim)
    if (m.k === 'ban') { phim.haiBan = true; c.ban = m.nay || banNay; return c === nay && veTap() }
    if (m.k === 'san') { c.san = true; c.d = m.d; return }
    if (c !== nay) return
    if (m.k === 'tay') return hienCho('Trang này cần bạn tự xác minh một lần. Bấm Mở trang gốc, xác minh xong thì bấm nút Rạp trên thanh trình duyệt.', [nutGoc()])
    if (m.k === 'xin' && !c.hien) { if (!c.xin) { c.xin = 1; hienCho(c.n ? 'Tập ' + c.n + ' sẵn rồi' : 'Phim sẵn rồi', [nutChu('Phát', () => phatDung(), true)]) } return }
    if (m.k !== 'nhip') return
    // clip ngắn chạy trước phim là quảng cáo: che lại, tắt tiếng, chờ phim thật
    if (!c.hien && c.n && m.d && m.d < 90 && Date.now() - c.luc < 75000) { if (!c.im) { c.im = 1; lenh({ k: 'dat', im: 1 }) } chuCho.textContent = 'Đang bỏ qua quảng cáo của trang'; return }
    if (!c.hien) { c.hien = 1; c.im = 0; clearTimeout(henLau); lenh({ k: 'dat', im: 0, to }); if (c.tu > 5 && c.tu < m.d - 20) lenh({ k: 'tua', t: c.tu }); cho.hidden = true; thuc() }
    if (Date.now() - (c.vuaTua || 0) > 700) c.t = m.t; c.d = m.d; c.dung = m.p; veThanh()
    if (m.d > 90 && m.t > m.d - 80) napKe()
    if (m.e || m.d > 90 && m.t >= m.d - .6) het()
    else if (Date.now() - lucGhi > 5000 && !m.p) ghiNho()
  })

  function phimBam(k) {
    if (sanhHop.hidden === false) return
    const v = { ' ': phatDung, k: phatDung, ArrowLeft: () => tua(-10), ArrowRight: () => tua(10), ArrowUp: () => datTo(to + .1), ArrowDown: () => datTo(to - .1), f: toanMan, n: () => sang(1), p: () => sang(-1), Escape: () => { tap.hidden = true } }[k]; if (v) { v(); return true }
  }
  addEventListener('keydown', e => { const g = e.composedPath()[0]; if (e.metaKey || e.ctrlKey || e.altKey || g.matches?.('input:not([type=range])') || e.key === ' ' && g.matches?.('button')) return; if (phimBam(e.key)) e.preventDefault() })
  chieuHop.addEventListener('mousemove', thuc); chieuHop.addEventListener('pointerdown', thuc)
  let henBam = 0
  lop.onclick = () => { if (!tap.hidden) { tap.hidden = true; return } clearTimeout(henBam); henBam = setTimeout(phatDung, 210) }
  lop.ondblclick = () => { clearTimeout(henBam); toanMan() }
  cho.onclick = e => { if (nay?.xin && !e.target.closest('button')) phatDung() }
  keo.oninput = () => { dangKeo = true; keo.style.setProperty('--p', keo.value / keo.max * 100 + '%'); veThanh() }
  keo.onchange = () => { dangKeo = false; if (nay) { nay.t = +keo.value; nay.vuaTua = Date.now(); lenh({ k: 'tua', t: nay.t }); veThanh() } keo.blur(); thuc() }
  keoTo.oninput = () => datTo(+keoTo.value)
  addEventListener('pagehide', ghiNho)

  /* ---------- sảnh: mọi phim của trang ---------- */
  const oTim = tao('input'), nhanTim = tao('label', 'o-tim', hinh('tim'), oTim), luoiXem = tao('div', 'luoi'), khuXem = tao('section', '', tao('h2', '', 'Đang xem'), luoiXem), luoi = tao('div', 'luoi'), trong = tao('p', 'trong'), day = tao('div'), tenSanh = tao('b')
  oTim.type = 'search'; oTim.placeholder = 'Tìm phim'; oTim.setAttribute('aria-label', 'Tìm phim'); oTim.autocomplete = 'off'
  const tieuDe = tao('h2', '', 'Tất cả phim'), sanhHop = tao('div', 'sanh', tao('div', 'tren', nut('tron', 'Về Rạp', () => gui({ ve: 1 }), hinh('lui')), tenSanh, nhanTim), khuXem, tieuDe, luoi, trong, day)
  S.append(tao('div', 'nha', chieuHop, sanhHop)); sanhHop.hidden = true
  let ds = [], co = new Set(), sau = null, sanhU = ''
  const theDom = (c, lam, phu, pt) => { const i = tao('img'); i.loading = 'lazy'; i.decoding = 'async'; i.alt = ''; i.src = c.bia; i.onerror = () => i.remove(); const da = pt && tao('span', 'da'); if (da) da.style.width = pt + '%'; const e = tao('button', 'the', tao('span', 'anh', i, da), tao('span', 'chu', c.ten), phu && tao('span', 'phu', phu)); e.type = 'button'; e.onclick = lam; return e }
  function themThe(moi, thayHet) {
    if (thayHet) { ds = []; co = new Set(); luoi.replaceChildren() }
    const m = moi.filter(c => { const k = gonLink(c.link); if (co.has(k)) return false; co.add(k); c.tim = boDau(c.ten); return true }); ds.push(...m); luoi.append(...m.map(c => c.dom = theDom(c, () => moThe(c)))); loc()
  }
  function loc() { const q = boDau(oTim.value).split(/\s+/).filter(Boolean); let n = 0; for (const c of ds) { const g = q.every(t => c.tim.includes(t)); c.dom.hidden = !g; n += g } khuXem.hidden = !!q.length || !luoiXem.childElementCount; tieuDe.textContent = q.length ? 'Tìm thấy ' + n + ' phim' : 'Tất cả phim (' + ds.length + ')'; trong.textContent = !n && q.length && sanhXong ? 'Trang này không có phim nào tên vậy.' : ''; }
  let sanhXong = false
  oTim.oninput = () => { loc(); sanhHop.scrollTop = 0 }
  const chuHtml = s => new DOMParser().parseFromString(s, 'text/html').body.textContent.trim()
  /** trang làm bằng WordPress thì có sẵn danh sách đủ mọi phim, mới cập nhật đứng đầu */
  async function dsDu(mau, l) {
    const U = O + '/wp-json/wp/v2/posts?per_page=100&orderby=modified&_embed=wp:featuredmedia&_fields=link,title,_links,_embedded&page='
    const doi = x => x.map(x => { const m = x._embedded?.['wp:featuredmedia']?.[0], c = Object.values(m?.media_details?.sizes || {}).filter(s => s.width >= 280 && s.height > s.width).sort((a, b) => a.width - b.width)[0]; return { link: x.link, ten: chuHtml(x.title.rendered), bia: c?.source_url || m?.source_url } }).filter(x => x.bia && x.ten)
    for (let i = 1, n = 1; i <= n && l === luot; i++) {
      const r = await fetch(U + i); if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) return i > 1
      n = Math.min(20, +r.headers.get('x-wp-totalpages') || 1); const x = doi(await r.json()); if (l !== luot) return true
      if (i === 1 && x.filter(c => mau.has(gonLink(c.link))).length < 3) return false          // bài viết của trang không phải là phim
      themThe(x, i === 1)
    }
    return true
  }
  const trangSau = (d, u) => { const a = d.querySelector('a[rel~=next],link[rel=next],a.next,.next a,a.nextpostslink,.pagination .active + * a'); return a && nguyen(a, u)?.href }
  new IntersectionObserver(async v => { if (!v[0].isIntersecting || !sau || sanhHop.hidden) return; const u = sau, l = luot; sau = null; try { const d = await lay(u); if (l === luot) { themThe(theTu(d, u)); const k = trangSau(d, u); sau = k && k !== u ? k : null } } catch { } }, { root: sanhHop, rootMargin: '900px' }).observe(day)
  function veDangXem() {
    const m = Object.entries(xem).filter(([, x]) => x.link?.startsWith(O + '/') && x.bia).sort((a, b) => b[1].luc - a[1].luc).slice(0, 8)
    luoiXem.replaceChildren(...m.map(([, x]) => { const v = x.vt?.[x.tap]; return theDom(x, () => moThe({ ten: x.ten, bia: x.bia, link: x.link, tap: x.tap }), x.tap ? 'Tập ' + x.tap : '', v ? Math.min(100, v[0] / v[1] * 100) : 0) })); khuXem.hidden = !m.length
  }
  async function moSanh(u = O + '/', d) {
    const l = ++luot; ghiNho(); boKhung(nay); boKhung(ke); nay = ke = null; clearTimeout(henLau); tap.hidden = true; chieuHop.hidden = true; sanhHop.hidden = false; document.title = tenSanh.textContent = location.hostname.replace(/^(www|m)\./, ''); try { history.replaceState(null, '', u) } catch { }
    veDangXem(); if (sanhU === u && ds.length) return; sanhU = u; sanhXong = false; themThe([], true); trong.textContent = 'Đang lấy danh sách phim'
    try { d = d || await lay(u); if (l !== luot) return; const t = theTu(d, u); themThe(t, true); if (!await dsDu(new Set(t.map(c => gonLink(c.link))), l)) sau = trangSau(d, u) } catch (e) { if (loiMo(e)) return }
    sanhXong = true; if (l === luot) { loc(); if (!ds.length) trong.textContent = 'Em không thấy phim nào trong trang này.' }
  }
  function loiMo(e) { if (!e.xacMinh) return false; sessionStorage.rapTay = 1; location.reload(); return true }

  /* ---------- mở một phim ---------- */
  function vaoPhim(p, n) {
    phim = p; phim.khoa = doc(p.so.length ? p.ban[0].tap.values().next().value : p.link).khoa; const m = xem[phim.khoa]
    if (!n && m?.tap && p.so.includes(m.tap)) n = m.tap; if (n && !p.so.includes(n)) n = 0; chieu(n || p.so[0] || 0)
  }
  async function moLink(u, d, san = {}) {
    const l = ++luot; phim = { ten: san.ten || '', bia: san.bia || '', so: [], ban: [] }; sanhHop.hidden = true; chieuHop.hidden = false; tenPhim.textContent = phim.ten; tenTap.textContent = ''; keo.value = 0; thoiGian.textContent = ''; hienCho('Đang tìm các tập')
    try {
      d = d || await lay(u); let p = phimTu(d, u), noi = u
      if (!p) { const the = theTu(d, u), x = new URL(u).pathname !== '/' && nutXem(d, u); if (x) { const d2 = await lay(x); p = phimTu(d2, x); if (p) { d = d2; noi = x } else p = { ten: tenTrang(d), bia: biaTrang(d, u), link: x, so: [], ban: [] } } else if (!san.ten && the.length > 5) return moSanh(u, d); else p = { ten: tenTrang(d), bia: biaTrang(d, u), link: u, so: [], ban: [] } }
      p.ten = san.ten || p.ten; p.bia = san.bia || p.bia; await nhanBan(p, d, noi); if (l === luot) vaoPhim(p, san.tap || doc(u).tap)
    } catch (e) { if (l === luot && !loiMo(e)) hienCho('Chưa vào được trang này. Xem lại mạng rồi thử lại.', [nutChu('Thử lại', () => moLink(u, null, san), true), nutGoc()]) }
  }
  const moThe = c => moLink(c.link, null, c)

  const cu = await kho.get(['xem', 'to', 'trang']); xem = cu.xem || {}; datTo(cu.to ?? 1)
  kho.set({ trang: { ...cu.trang, [O]: Date.now() } })
  moLink(location.href.replace(/#.*$/, ''), dDau)
})()
