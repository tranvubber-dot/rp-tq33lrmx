// Rạp, bản web. Kệ phim nằm trong máy người xem, không có máy chủ nào đứng sau.
import { doc, linkTap, tenMien, tenTuChu } from './link.js'

const BAN = '2.1', TIEN_ICH = '1.1'          // TIEN_ICH: số bản tiện ích đang để tải, khớp tien-ich/manifest.json
const $ = s => document.querySelector(s)
const tao = (the, lop, ...con) => { const e = document.createElement(the); if (lop) e.className = lop; e.append(...con.filter(c => c != null)); return e }
const NS = 'http://www.w3.org/2000/svg'
const net = (the, thuoc, ...con) => { const e = document.createElementNS(NS, the); for (const k in thuoc) e.setAttribute(k, thuoc[k]); e.append(...con); return e }
const hinh = ten => net('svg', { 'aria-hidden': 'true' }, net('use', { href: '#i-' + ten }))
const nutTron = (ten, nhan, lam, lop = '') => { const n = tao('button', 'tron ' + lop, hinh(ten)); n.type = 'button'; n.setAttribute('aria-label', nhan); n.title = nhan; n.onclick = lam; return n }
const nutChu = (chu, lam, lop = '', ten) => { const n = tao('button', lop, ten ? hinh(ten) : null, chu); n.type = 'button'; n.onclick = lam; return n }
const itDong = matchMedia('(prefers-reduced-motion: reduce)')
const phong = $('#phong'), man = $('#man'), oLink = $('#o-link')

/* ---------- tiện ích trình duyệt ----------
   Trang phim hay khoá không cho web khác chiếu phim của họ. Có tiện ích thì phim chiếu ngay trong Rạp, chưa có thì chỉ cách cài.
   KHÔNG BAO GIỜ đưa người xem sang trang phim. */
const tienIch = () => document.documentElement.dataset.tienIch || ''
const UA = navigator.userAgent
const LOAI = /Android|iPhone|iPad|iPod|Mobile/.test(UA) || matchMedia('(hover: none) and (pointer: coarse)').matches ? 'dt' : /Chrome\//.test(UA) ? 'cai' : 'khac'          // điện thoại, cài được, trình duyệt khác
const TRANG_CAI = (navigator.brave ? 'brave' : /Edg\//.test(UA) ? 'edge' : 'chrome') + '://extensions'
const moRap = link => window.postMessage({ rapMo: link }, location.origin)
const nhoDoi = l => { try { l ? sessionStorage.setItem('rapDoi', l) : sessionStorage.removeItem('rapDoi') } catch { } }
let doi = ''          // phim đang đợi cài xong tiện ích
/** chiếu phim của một trang khác */
function chieu(link) { if (tienIch()) return moRap(link); doi = link; nhoDoi(link); moCai() }
function moCai() {
  const h = $('#cai'); h.dataset.loai = LOAI
  $('#cai-ten').textContent = { cai: doi ? 'Cài một lần là phim chiếu ngay' : 'Cài tiện ích Rạp', khac: 'Mở Rạp bằng Brave, Chrome hoặc Edge', dt: doi ? 'Điện thoại chưa chiếu được trang này' : 'Coi trang phim trên máy tính' }[LOAI]
  $('#cai-chu').textContent = {
    cai: 'Trang phim khoá không cho web khác chiếu phim của họ. Có tiện ích này thì phim chiếu ngay trong Rạp, không quảng cáo.',
    khac: 'Trình duyệt này không cài được tiện ích chiếu phim. Chép link Rạp rồi dán vào Brave, Chrome hoặc Edge, phim đang chọn vẫn còn.',
    dt: 'Trang phim khoá không cho web khác chiếu phim của họ, mà trình duyệt điện thoại không cài được tiện ích Rạp. Gửi sang máy tính là coi được.' + (/iPhone/.test(UA) ? ' Máy nào có app Rạp thì dán link vào app.' : '')
  }[LOAI]
  if (!h.open) h.showModal()
}
/** tiện ích vừa có mặt: phim đang đợi thì chiếu luôn */
function coTienIch() { const l = doi; doi = ''; nhoDoi(''); if ($('#cai').open) $('#cai').close(); if (!may) ve(); veChan(); hoiVe(); if (l) { bao('Cài xong rồi, đang mở phim'); moRap(l) } else bao('Cài xong rồi, dán link là chiếu') }

/* ---------- kệ phim trong máy ---------- */
const KHO = 'rap1'
const doKho = () => { try { const o = JSON.parse(localStorage.getItem(KHO)); if (o && Array.isArray(o.phim)) return { phim: o.phim.filter(f => f && f.id && /^https?:/.test(f.link)), chon: o.chon } } catch { } return { phim: [], chon: '' } }
let { phim, chon } = doKho(), khongLuu = false
const nay = () => phim.find(f => f.id === chon) || phim[0]
function luu() { try { localStorage.setItem(KHO, JSON.stringify({ phim, chon })) } catch { if (!khongLuu) { khongLuu = true; bao('Trình duyệt này không cho lưu, tắt trang là mất kệ phim') } } }
const coTap = f => !!f && (f.truoc != null || !!f.ds)
const chuTap = f => coTap(f) ? 'Tập ' + f.tap : 'Phim'

/* ---------- màu và hình vẽ từ tên phim, giống bản iPhone ---------- */
const MAU = ['b23a24e2603cfff1e2', 'e2a62bf6cb5c211603', '1d4b392f7a5be8f6ec', '17386a2b63aeeaf2ff', '47204d7b387ffcebff', 'c7622ce98f502a1105', 'bf4a64e57f95fff2f4', '0e646b1c959de4fafb', 'e8ddc4cbb992201b10', '262a33434a58f3f4f7', '5c161696243effe8eb', '7e9f3ba8c95f161d05'].map(s => s.match(/.{6}/g).map(m => '#' + m))
const bam = s => { let h = 14695981039346656037n; for (const b of new TextEncoder().encode(s)) h = ((h ^ BigInt(b)) * 1099511628211n) & 0xffffffffffffffffn; return Number((h >> 8n) & 0xffffffn) }
const mauPhim = f => MAU[bam(f.khoa) % MAU.length]
const sangHon = (m, p) => '#' + m.slice(1).match(/../g).map(x => Math.round(parseInt(x, 16) + (255 - parseInt(x, 16)) * p).toString(16).padStart(2, '0')).join('')
function veHinh(khoa) {
  const h0 = bam(khoa), [nen, mau] = MAU[h0 % MAU.length], k = Math.floor(h0 / 12) % 6, h = Math.floor(h0 / 72), w = 160, c = 90, t = h % 100 / 100, u = Math.floor(h / 100) % 100 / 100, x = []
  const tron = (cx, cy, r, them) => net('circle', { cx, cy, r, ...(them || { fill: mau }) }), o = (x, y, width, height) => net('rect', { x, y, width, height, fill: mau }), gay = d => net('polygon', { points: d.map(p => p.join()).join(' '), fill: mau })
  if (k === 0) { const r = c * (.36 + t * .12); x.push(tron(w * (.42 + u * .3) + r * .6, c * .06 + r, r)) }
  else if (k === 1) for (let i = 0; i < 3; i++) { const d = w * (.16 + i * .36 + t * .12), b = w * (.2 - i * .045); x.push(gay([[d, 0], [d + b, 0], [d + b - c * .42, c], [d - c * .42, c]])) }
  else if (k === 2) for (let i = 1; i < 6; i++) x.push(tron(w * (.82 + t * .18), c * (.04 + u * .12), c * .17 * i, { fill: 'none', stroke: mau, 'stroke-width': c * .065 }))
  else if (k === 3) { let d = w * .1; for (let i = 0; i < 7; i++) { const b = w * (.03 + .022 * ((h + i * 3) % 5)); x.push(o(d, 0, b, c * (.34 + .09 * ((Math.floor(h / 7) + i * 2) % 6)))); d += b + w * .045 } }
  else if (k === 4) { const y = c * (.36 + t * .1), r = c * .33, cx = w * (.34 + u * .34); x.push(net('path', { d: `M${cx - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0z`, fill: mau })); for (let i = 0; i < 5; i++) x.push(o(0, y + c * .035 * (i + 1) + i * i * c * .004, w, Math.max(1, c * (.018 - i * .0028)))) }
  else { const a0 = [w * (.08 + t * .2), -c * .04]; for (let i = 0; i < 3; i++) { const a = .32 + i * .36 + u * .1, m = g => [a0[0] + Math.cos(g) * c * 1.9, a0[1] + Math.sin(g) * c * 1.9]; x.push(gay([a0, m(a), m(a + .19)])) } }
  return net('svg', { class: 've', viewBox: '0 0 160 90', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, net('rect', { width: w, height: c, fill: nen }), ...x)
}
function veBia(hop, f) {
  hop.replaceChildren(); const [nen, , chu] = mauPhim(f)
  if (f.anh) { const a = tao('img'); a.src = f.anh; a.alt = ''; a.loading = 'lazy'; a.onerror = () => { delete f.anh; veBia(hop, f) }; return hop.append(a) }
  const id = 'm' + bam(f.khoa), mo = net('svg', { class: 've', viewBox: '0 0 1 1', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, net('defs', {}, net('linearGradient', { id, x1: 0, y1: .2, x2: 0, y2: .75 }, net('stop', { 'stop-color': nen, 'stop-opacity': 0 }), net('stop', { offset: 1, 'stop-color': nen, 'stop-opacity': .78 }))), net('rect', { width: 1, height: 1, fill: `url(#${id})` }))
  const b = tao('b', '', f.ten); b.style.color = chu; b.style.setProperty('--co', f.ten.length > 46 ? '15cqh' : f.ten.length > 22 ? '18cqh' : '23cqh')
  hop.append(veHinh(f.khoa), mo, b)
}

/* ---------- nút mở một tập ---------- */
function denTap(f, n) { f.xa = Math.max(f.xa || 0, f.tap || 0, n - 1); f.tap = n; f.luc = Date.now(); chon = f.id; luu() }
function nutMo(f, n, lop, nhan) {
  const e = tao('button', lop); e.type = 'button'; if (nhan) e.setAttribute('aria-label', nhan)
  e.onclick = () => {
    if (f.loai !== 'trang') return xem(f, n)
    if (n && tienIch()) denTap(f, n); else { if (n) f.tap = n; f.luc = Date.now(); luu() }          // chưa chiếu được thì chưa tính là đã xem
    ve(); chieu(linkTap(f, n))
  }
  return e
}

/* ---------- màn chiếu ---------- */
let may = null, luot = 0          // máy đang phát: { dong(), tap(n), phat() }
function dongMay() { luot++; if (may) { const m = may; may = null; m.dong() } }
function veMan() {
  const f = nay(), g = document.documentElement.style; dongMay(); man.replaceChildren(); man.className = 'man'
  const m = f ? mauPhim(f) : ['#e9edf2', '#b9c6d8', '#10141b']
  g.setProperty('--pn', m[0]); g.setProperty('--pd', m[1]); g.setProperty('--pc', m[2]); g.setProperty('--ps', sangHon(m[1], .42))
  if (!f) { const n = tao('div', 'man-trong', tao('strong', '', 'Rạp đang trống')); n.append(nutChu('Dán link phim', () => danTuMay(), 'nut chinh', 'dan')); return man.append(n) }
  if (f.loai === 'yt') return manYt(f)
  if (f.loai === 'khung') { const k = tao('iframe', 'chay'); k.src = f.ma; k.title = f.ten; k.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; k.allowFullscreen = true; man.classList.add('phang'); return man.append(k) }
  const nut = nutMo(f, coTap(f) ? f.tap : 0, 'mo-man', 'Xem ' + (coTap(f) ? 'tập ' + f.tap : f.ten)), mau = { stroke: 'var(--pc)', fill: 'none' }
  const vach = net('svg', { class: 'vach', viewBox: '0 0 160 90', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, net('path', { d: 'M0 45H46M114 45H160M80 0V11M80 79V90', ...mau, 'stroke-width': .5, opacity: .5 }), net('circle', { cx: 80, cy: 45, r: 34, ...mau, 'stroke-width': 1.1 }), net('circle', { cx: 80, cy: 45, r: 30.6, ...mau, 'stroke-width': .45, opacity: .65 }))
  const dem = tao('div', 'dem', vach, tao('i', 'kim'))
  if (coTap(f)) { const b = tao('b', '', String(f.tap)); b.style.setProperty('--co', ['', '46cqh', '44cqh', '36cqh', '28cqh'][String(f.tap).length] || '24cqh'); dem.append(tao('span', '', 'Tập'), b) } else { const p = hinh('phat'); p.classList.add('phat'); dem.append(p) }
  const toi = tao('i', 've'); toi.style.background = `radial-gradient(circle at 50% 50%, ${m[0]}e0 26%, ${m[0]}66 62%, ${m[0]}22)`
  nut.append(veHinh(f.khoa), toi, dem); man.append(nut)
}
function manLoi(f, chu) {
  man.replaceChildren(); man.className = 'man phang'; let a = null
  if (f.loai === 'yt') { a = tao('a', 'nut', 'Mở ở YouTube'); a.href = linkTap(f, f.tap); a.target = '_blank'; a.rel = 'noopener noreferrer' } else if (tienIch() || LOAI === 'cai') a = nutChu('Chiếu bằng tiện ích', () => chieu(linkTap(f, f.tap)), 'nut')
  man.append(tao('div', 'man-loi', tao('p', '', chu), a))
}

function xem(f, n) {
  if (f.id !== nay()?.id) { chon = f.id; ve() }
  if (n) denTap(f, n)
  if (may) { may.tap(n); return veDuoiHet() }
  if (f.loai === 'tep') manTep(f)
  veDuoiHet()
}
const cho = (f, t, d) => { if (d > 0) { f.vt = f.vt || {}; f.vt[f.tap || 0] = [Math.floor(t), Math.floor(d)] } }
const tuGiay = f => { const p = f.vt?.[f.tap || 0]; return p && p[0] > 5 && p[0] < p[1] - 20 ? p[0] : 0 }

/** tệp phim: phát ngay trên màn, hết tập tự qua tập kế bằng chính thẻ đang phát để iPhone không chặn tiếng */
function manTep(f) {
  dongMay(); man.replaceChildren(); man.className = 'man phang'
  const v = tao('video'); let tuQua = false, luc = 0
  v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'
  const nap = () => { v.src = linkTap(f, f.tap); v.play().catch(() => { }); if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: f.ten, artist: coTap(f) ? 'Tập ' + f.tap : '' }) }
  const ghi = () => { cho(f, v.currentTime, v.duration); luu() }
  v.onloadedmetadata = () => { const t = tuGiay(f); if (t) v.currentTime = t; tuQua = false }
  v.ontimeupdate = () => { if (Date.now() - luc > 5000 && !v.paused) { luc = Date.now(); ghi(); veDong() } }
  v.onpause = ghi
  v.onended = () => { if (f.vt) delete f.vt[f.tap || 0]; if (coTap(f) && !(f.so && f.tap >= f.so)) { tuQua = true; denTap(f, f.tap + 1); nap(); veDuoiHet() } else { luu(); veMan(); veDuoiHet() } }
  v.onerror = () => {
    if (!may) return
    if (tuQua) { f.tap--; luu(); ve(); return bao('Tập ' + (f.tap + 1) + ' chưa có, dừng ở tập ' + f.tap) }
    may = null; manLoi(f, 'Link này không phát thẳng ở đây được.'); veDuoiHet()
  }
  may = { dong: () => { ghi(); v.onpause = v.onerror = v.onended = v.ontimeupdate = null; v.pause(); v.removeAttribute('src'); v.load() }, tap: () => { ghiTruoc(); nap() }, ghi }
  const ghiTruoc = () => { v.onpause = null; v.pause(); v.onpause = ghi }
  man.append(tao('div', 'chay', v)); nap()
}

let ytSan
const napYt = () => ytSan ??= new Promise((ok, hong) => { window.onYouTubeIframeAPIReady = () => ok(window.YT); const s = tao('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytSan = null; s.remove(); hong(new Error('mạng')) }; document.head.append(s) })
async function manYt(f) {
  const lan = luot, o = tao('div'); man.classList.add('phang'); if (f.anh) { const a = tao('img'); a.src = f.anh; a.alt = ''; a.style.objectFit = 'cover'; man.append(a) }
  let YT; try { YT = await napYt() } catch { return lan === luot && manLoi(f, 'Không tới được YouTube.') }
  if (lan !== luot) return
  man.replaceChildren(tao('div', 'chay', o)); let nhip, dem = 0
  const dsTap = () => { const n = f.ds && p.getPlaylist?.()?.length; if (n && f.so !== n) { f.so = n; luu(); veDuoiHet() } return !!n }          // danh sách có bao nhiêu tập
  const hoiDs = () => { if (lan === luot && f.ds && !dsTap() && dem++ < 24) setTimeout(hoiDs, 500) }
  const p = new YT.Player(o, {
    width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com', ...(f.ds ? {} : { videoId: f.v }), playerVars: { playsinline: 1, rel: 0, origin: location.origin, ...(f.ds ? {} : { start: tuGiay(f) }) },
    events: {
      onReady: () => { hoiDs(); if (lan === luot && f.ds) p.cuePlaylist({ listType: 'playlist', list: f.ds, index: Math.max(0, f.tap - 1), startSeconds: tuGiay(f) }) },
      onStateChange: e => {
        if (lan !== luot) return
        dsTap(); const i = f.ds ? p.getPlaylistIndex?.() : -1
        if (e.data === 1 && i >= 0 && i + 1 !== f.tap) { denTap(f, i + 1); veDuoiHet() }
        clearInterval(nhip); if (e.data === 1) nhip = setInterval(() => { cho(f, p.getCurrentTime(), p.getDuration()); luu() }, 5000)
        if (e.data === 0 && f.vt) { delete f.vt[f.tap || 0]; luu() }
      },
      onError: () => { if (lan === luot) { may = null; manLoi(f, 'Video này không cho phát ngoài YouTube.'); veDuoiHet() } }
    }
  })
  may = { dong: () => { clearInterval(nhip); try { p.destroy() } catch { } }, tap: n => n ? p.playVideoAt?.(n - 1) : p.playVideo?.() }
}

/* ---------- ghế ---------- */
let moHet = false, themHang = 0
function boGhe() {
  const w = phong.clientWidth - 2 * parseFloat(getComputedStyle(phong).paddingLeft), kieu = w < 520 ? [8, [4], 5, 14, .75, 1.1] : w < 760 ? [12, [3, 9], 5, 18, .5, .8] : [16, [4, 12], 6, 24, .34, .6], [cot, loi, ho, rongLoi] = kieu
  return { cot, loi, ho, rongLoi, cong: kieu[4], xoe: kieu[5], rong: Math.min(48, Math.floor((w - (cot - 1) * ho - loi.length * rongLoi) / cot)) }
}
function veGhe() {
  const f = nay(), hop = $('#ghe'), nut = $('#nut-ghe'), b = boGhe(), co = coTap(f), tong = co && f.so || 0, het = tong ? Math.ceil(tong / b.cot) - 1 : Infinity, o = co ? Math.floor((f.tap - 1) / b.cot) : 0
  const hien = b.cot === 8 && innerHeight < 790 ? innerHeight < 700 ? 1 : 2 : 3; let tu = 0, den = co ? hien : Math.min(hien, 2)
  if (co && moHet) den = tong ? het : o + 4 + themHang
  else if (co) { tu = Math.max(0, o - 1); den = Math.min(het, tu + hien); tu = Math.max(0, Math.min(tu, den - hien)) }
  hop.style.cssText = `--rong:${b.rong}px;--ho:${b.ho}px;--loi:${b.rongLoi}px`; hop.setAttribute('aria-hidden', co ? 'false' : 'true')
  hop.replaceChildren(...Array.from({ length: den - tu + 1 }, (_, i) => {
    const h = tao('div', 'hang'); h.style.setProperty('--r', Math.min(i, 9)); h.style.setProperty('--muc', Math.max(.2, 1 - i * .2).toFixed(2))
    for (let c = 0; c < b.cot; c++) {
      const n = (tu + i) * b.cot + c + 1, le = c - (b.cot - 1) / 2; let g
      if (co && !(tong && n > tong)) { g = nutMo(f, n, 'ghe' + (n === f.tap ? ' nay' : n <= (f.xa || 0) ? ' xong' : ''), 'Tập ' + n + (n === f.tap ? ', đang xem' : n <= (f.xa || 0) ? ', đã xem' : '')); g.textContent = n; if (n === f.tap) g.setAttribute('aria-current', 'true') } else { g = tao('span', 'ghe khong'); if (co) g.style.visibility = 'hidden' }
      if (b.loi.includes(c + 1)) g.classList.add('loi-di')
      g.style.setProperty('--y', (-le * le * b.cong).toFixed(1) + 'px'); g.style.setProperty('--g', (-le * b.xoe).toFixed(2) + 'deg'); h.append(g)
    }
    return h
  }))
  nut.replaceChildren()
  if (co && !(tong && het <= hien)) nut.append(nutChu(moHet ? 'Thu gọn' : 'Tất cả các tập', () => { moHet = !moHet; themHang = 0; veGhe(); if (moHet) hop.querySelector('.nay')?.scrollIntoView({ block: 'center' }); else phong.scrollIntoView() }))
  if (co && moHet && !tong) nut.append(nutChu('Thêm hàng ghế', () => { themHang += 4; veGhe() }))
}

/* ---------- tên phim, nút, kệ ---------- */
const phut = s => { const p = Math.max(1, Math.round(s / 60)); return p >= 60 ? Math.floor(p / 60) + ' tiếng' + (p % 60 > 4 ? ' ' + p % 60 : '') : p + ' phút' }
function veDong() {
  const f = nay(), p = $('#duoi .dong p'); if (!f || !p) return
  const t = tuGiay(f); p.replaceChildren(tao('b', '', chuTap(f)), t ? ', còn ' + phut(f.vt[f.tap || 0][1] - t) : '', ', ' + tenMien(f))
}
function veDuoi() {
  const f = nay(), hop = $('#duoi'); document.title = f ? f.ten + (coTap(f) ? ', tập ' + f.tap : '') + ' | Rạp' : 'Rạp'
  if (!f && tienIch()) return hop.replaceChildren(tao('h1', '', 'Dán link trang phim là có phim'), tao('p', 'loi-chi', 'Link trang chủ, link phim hay link một tập đều được. Phim chiếu ngay ở đây, không quảng cáo, hết tập tự qua tập kế.'))
  if (!f && LOAI === 'cai') return hop.replaceChildren(tao('h1', '', 'Dán link phim, coi ngay tại đây'), tao('p', 'loi-chi', 'Cài tiện ích Rạp một lần là trang phim nào cũng chiếu ngay trong này: chỉ có phim, không quảng cáo, hết tập tự qua tập kế.'), tao('div', 'lon', nutChu('Cài tiện ích', moCai, 'nut chinh')))
  if (!f) return hop.replaceChildren(tao('h1', '', 'Dán một link là có suất chiếu'), tao('p', 'loi-chi', LOAI === 'dt' ? 'Trên điện thoại, Rạp chiếu được link YouTube, Drive và tệp mp4. Trang phim thì mở Rạp trên máy tính, vì điện thoại không cài được tiện ích chiếu phim.' : 'Mở trang này bằng Brave, Chrome hoặc Edge là trang phim nào cũng chiếu ngay trong Rạp, không quảng cáo.'))
  const co = coTap(f), con = [tao('h1', f.ten.length > 30 ? 'dai' : '', f.ten)]
  const tim = nutTron('tim', f.thich ? 'Bỏ thích' : 'Thích', () => { f.thich = !f.thich; luu(); veDuoi(); veKe() }, f.thich ? 'thich' : ''); tim.setAttribute('aria-pressed', !!f.thich)
  con.push(tao('div', 'dong', tao('p'), tim, nutTron('gui', 'Gửi phim này cho bạn', () => gui(f)), nutTron('sua', 'Sửa tên phim, số tập', () => moSua(f))))
  const lon = tao('div', 'lon'), dangPhat = may && f.loai === 'tep'
  if (dangPhat) lon.append(nutChu('Đóng phim', () => { veMan(); veDuoiHet() }, 'nut'))
  else if (f.loai === 'trang' || f.loai === 'tep') { const n = nutMo(f, co ? f.tap : 0, 'nut chinh'); n.append(hinh('phat'), 'Xem ' + (co ? 'tập ' + f.tap : 'phim')); lon.append(n) }
  if (co && !(f.so && f.tap >= f.so)) { const n = nutMo(f, f.tap + 1, 'nut'); n.append(hinh('ke'), 'Tập ' + (f.tap + 1)); lon.append(n) }
  if (lon.childElementCount) con.push(lon)
  hop.replaceChildren(...con); veDong()
}
function veKe() {
  const f = nay(), con = phim.filter(x => x !== f).sort((a, b) => !!b.thich - !!a.thich || (b.luc || 0) - (a.luc || 0)); $('#ke').hidden = !con.length
  $('#ke-phim').replaceChildren(...con.map(x => {
    const bia = tao('div', 'bia'); veBia(bia, x); const n = tao('button', 'the', bia); n.type = 'button'; n.setAttribute('aria-label', x.ten + (coTap(x) ? ', tập ' + x.tap : ''))
    if (x.anh) n.append(tao('p', '', tao('span', 't', x.ten)))
    if (coTap(x) || x.thich) n.append(tao('p', '', x.thich ? hinh('tim') : null, coTap(x) ? 'Tập ' + x.tap : null))
    n.onclick = () => doiPhim(x.id); return n
  }))
}
let moiCai = null
function veChan() {
  const la = /iPhone|iPad/.test(navigator.userAgent), daCai = matchMedia('(display-mode: standalone)').matches || navigator.standalone, con = []
  if (moiCai) con.push(nutChu('Cài Rạp vào máy', async () => { const m = moiCai; moiCai = null; m.prompt(); await m.userChoice; veChan() }, 'nut'))
  if (la && !daCai) con.push(tao('p', '', 'Muốn có Rạp ngoài màn hình chính thì bấm Chia sẻ, Xem thêm, rồi Thêm vào Màn hình chính. Nên làm trước khi dán phim, vì Rạp ngoài đó có kệ riêng.'))
  if (tienIch() && tienIch() !== TIEN_ICH) con.push(nutChu('Tiện ích có bản mới', moCai, 'nut'))
  con.push(tao('p', '', 'Kệ phim chỉ nằm trong máy này. Bản ' + BAN + (tienIch() ? ', tiện ích ' + tienIch() : ''))); $('#chan').replaceChildren(...con)
}
const veDuoiHet = () => { veGhe(); veDuoi(); veKe() }
const ve = () => { veMan(); veDuoiHet() }

/** tắt đèn, thay phim, bật đèn: ánh sáng lan từ hàng ghế đầu xuống cuối */
let hen
function bat() { phong.classList.remove('tat', 'sang'); void phong.offsetWidth; phong.classList.add('sang') }
function doiPhim(id) { clearTimeout(hen); phong.classList.add('tat'); moHet = false; themHang = 0; scrollTo({ top: 0, behavior: itDong.matches ? 'auto' : 'smooth' }); hen = setTimeout(() => { chon = id; luu(); ve(); requestAnimationFrame(bat) }, itDong.matches ? 0 : 240) }

/* ---------- thêm phim ---------- */
function them(chu, ten) {
  const p = doc(chu, ten); if (p.loi) { bao(p.loi); return false }
  if (p.loai === 'trang' && tienIch()) { bao('Đang mở ' + (coTap(p) ? p.ten + ', tập ' + p.tap : tenMien(p))); moRap(p.link); return true }
  let f = phim.find(x => x.khoa === p.khoa); const moi = !f
  if (f) { const { ten: t, coDau, tap, khoa, ...con } = p; if (coTap(p) || !coTap(f)) { Object.assign(f, con); if (tap && tap !== f.tap) denTap(f, tap) } if (coDau && !f.suaTay) f.ten = t; f.luc = Date.now() }
  else { f = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), xa: Math.max(0, (p.tap || 0) - 1), luc: Date.now(), ...p }; phim.push(f) }
  if (f.loai !== 'trang') bao((moi ? 'Đã thêm ' : 'Đang ở ') + f.ten + (coTap(f) ? ', tập ' + f.tap : '') + (moi && !p.coDau && f.loai !== 'yt' ? '. Bấm hình bút để sửa tên' : ''))
  navigator.storage?.persist?.().catch(() => { }); doiPhim(f.id); tenThat(f); if (f.loai === 'trang') chieu(p.link); return true
}
/** YouTube, Vimeo cho hỏi tên và ảnh bìa thật */
async function tenThat(f) {
  const hoi = f.loai === 'yt' ? 'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(f.ds ? 'https://www.youtube.com/playlist?list=' + f.ds : 'https://www.youtube.com/watch?v=' + f.v) : /^vimeo\|/.test(f.khoa) ? 'https://vimeo.com/api/oembed.json?url=' + encodeURIComponent(f.link) : ''
  if (!hoi || f.anh) return
  try { const o = await (await fetch(hoi, { referrerPolicy: 'strict-origin-when-cross-origin' })).json(); if (o.title && !f.suaTay && !f.coDau) f.ten = String(o.title).slice(0, 90); if (/^https:\/\/i\.(ytimg|vimeocdn)\.com\//.test(o.thumbnail_url)) f.anh = o.thumbnail_url; luu(); if (nay() === f) veDuoi(); veKe() } catch { }
}
async function danTuMay() {
  let chu = ''; try { chu = await navigator.clipboard.readText() } catch { oLink.focus(); return bao('Bấm giữ vào ô bên dưới rồi chọn Dán') }
  if (them(chu)) oLink.value = ''
}
const doiNut = () => { const co = !!oLink.value.trim(), n = $('#nut-dan'); n.replaceChildren(hinh(co ? 'them' : 'dan')); n.setAttribute('aria-label', co ? 'Thêm phim' : 'Dán link vừa chép') }
$('#dan').addEventListener('submit', e => { e.preventDefault(); if (!oLink.value.trim()) return danTuMay(); if (them(oLink.value)) { oLink.value = ''; oLink.blur(); doiNut() } })
oLink.addEventListener('input', doiNut)
oLink.addEventListener('paste', () => setTimeout(() => { if (!doc(oLink.value).loi && them(oLink.value)) { oLink.value = ''; oLink.blur(); doiNut() } }))

/* ---------- gửi bạn, nhận từ bạn ---------- */
async function gui(f) {
  const u = new URL('./', location.href); u.hash = new URLSearchParams({ link: linkTap(f, f.tap), ten: f.ten })
  try { if (navigator.share) await navigator.share({ title: f.ten, text: f.ten + (coTap(f) ? ', tập ' + f.tap : ''), url: u.href }); else { await navigator.clipboard.writeText(u.href); bao('Đã chép link, dán gửi bạn là mở được') } } catch (e) { if (e.name !== 'AbortError') bao('Máy này chưa cho gửi') }
}
function nhanLink() {
  if (!/[#&]link=/.test(location.hash)) return
  const p = new URLSearchParams(location.hash.slice(1)); history.replaceState(null, '', location.pathname)
  const chu = p.get('link') || '', ten = p.get('ten') || tenTuChu(p.get('trang') || ''), f = doc(chu, ten); if (f.loi) return bao(f.loi)
  const h = $('#nhan'); veBia($('#nhan-bia'), f); $('#nhan-chu').textContent = (coTap(f) ? 'Tập ' + f.tap + ' ở ' : 'Ở ') + tenMien(f); h.returnValue = ''; h.showModal()
  h.onclose = () => { if (h.returnValue === 'them') them(chu, ten) }
}
addEventListener('hashchange', nhanLink)

/* ---------- sửa, xoá ---------- */
function moSua(f) {
  const h = $('#sua'), t = $('#s-ten'), s = $('#s-so'); t.value = f.ten; s.value = f.so || ''; s.closest('form').querySelectorAll('[for=s-so], #s-so').forEach(e => e.hidden = f.truoc == null); h.returnValue = ''; h.showModal()
  h.onclose = () => { if (h.returnValue !== 'luu') return; const ten = t.value.trim(); if (ten && ten !== f.ten) { f.ten = ten; f.suaTay = true } if (f.truoc != null) f.so = Math.max(0, parseInt(s.value) || 0) && Math.max(f.tap, parseInt(s.value)); luu(); veDuoiHet() }
  $('#s-xoa').onclick = () => { h.close(''); const i = phim.indexOf(f); if (i < 0) return; phim.splice(i, 1); const cu = chon; doiPhim((phim.slice().sort((a, b) => (b.luc || 0) - (a.luc || 0))[0] || {}).id || ''); bao('Đã xoá ' + f.ten, 'Hoàn tác', () => { phim.splice(i, 0, f); doiPhim(cu) }) }
}
$('#sua').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close('') })

let henBao
function bao(chu, nut, lam) { const b = $('#bao'); b.replaceChildren(tao('span', '', chu)); if (nut) b.append(nutChu(nut, () => { b.classList.remove('hien'); lam() })); b.classList.add('hien'); clearTimeout(henBao); henBao = setTimeout(() => b.classList.remove('hien'), nut ? 6500 : 3800) }

/* ---------- tiện ích trả lại phim đang coi dở và các trang phim đã mở ---------- */
function nhanVe(xem, trang) {
  let moi = null
  for (const [khoa, x] of Object.entries(xem)) {
    if (!x || !/^https?:/.test(x.link)) continue; const p = doc(x.link, x.ten); if (p.loi) continue
    let f = phim.find(y => y.khoa === khoa); if (f && (f.luc || 0) >= x.luc) continue
    if (!f) { f = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7) }; phim.push(f) }
    const ten = f.suaTay ? f.ten : x.ten || p.ten; Object.assign(f, p, { khoa, ten, tap: x.tap || 0, xa: x.xa || 0, vt: x.vt || {}, luc: x.luc }); if (/^https:/.test(x.bia)) f.anh = x.bia; if (!moi || f.luc > moi.luc) moi = f
  }
  if (moi) { chon = moi.id; luu(); ve(); requestAnimationFrame(bat) }
  const ds = Object.entries(trang).filter(([o]) => /^https?:\/\/[^/]+$/.test(o)).sort((a, b) => b[1] - a[1]).slice(0, 12); $('#trang').hidden = !ds.length
  $('#ds-trang').replaceChildren(...ds.map(([o]) => nutChu(new URL(o).hostname.replace(/^(www|m)\./, ''), () => moRap(o + '/'), 'nut')))
}
addEventListener('message', e => { if (e.source === window && e.data?.rapXem && !may) nhanVe(e.data.rapXem, e.data.rapTrang || {}) })
const hoiVe = () => { if (tienIch()) window.postMessage({ rapHoi: 1 }, location.origin) }
addEventListener('pageshow', hoiVe); addEventListener('focus', hoiVe)
const linkRap = () => { const f = nay(), u = new URL('./', location.href); if (f) u.hash = new URLSearchParams({ link: linkTap(f, f.tap), ten: f.ten }); return u.href }
$('#cai-xong').onclick = () => location.reload()
$('#cai').addEventListener('close', () => { if (!tienIch()) { doi = ''; nhoDoi('') } })
$('#cai-gui').onclick = () => { const f = nay(); f ? gui(f) : navigator.share?.({ title: 'Rạp', url: linkRap() }).catch(() => { }) }
$('#cai-chep').onclick = async e => { try { await navigator.clipboard.writeText(linkRap()); e.target.textContent = 'Đã chép' } catch { } }
$('#chep-dc').textContent = TRANG_CAI; $('#chep-dc').setAttribute('aria-label', 'Chép địa chỉ ' + TRANG_CAI)
$('#chep-dc').onclick = async e => { try { await navigator.clipboard.writeText(TRANG_CAI); e.target.classList.add('da-chep'); setTimeout(() => e.target.classList.remove('da-chep'), 2500) } catch { } }
new MutationObserver(coTienIch).observe(document.documentElement, { attributeFilter: ['data-tien-ich'] })

/* ---------- chạy ---------- */
let rongCu = 0
new ResizeObserver(() => { const w = phong.clientWidth; if (w !== rongCu) { rongCu = w; veGhe() } }).observe(phong)
addEventListener('pagehide', () => may?.ghi?.())
addEventListener('storage', e => { if (e.key === KHO && !may) { ({ phim, chon } = doKho()); ve() } })
addEventListener('beforeinstallprompt', e => { e.preventDefault(); moiCai = e; veChan() })
addEventListener('appinstalled', () => { moiCai = null; veChan() })
if (tienIch()) oLink.placeholder = 'Dán link phim hoặc link trang phim'
ve(); veChan(); nhanLink(); hoiVe()
try { doi = sessionStorage.getItem('rapDoi') || '' } catch { }
if (doi && tienIch()) coTienIch(); else if (doi) { moCai(); $('#cai-chua').hidden = false }          // bấm "Đã cài xong" mà chưa thấy tiện ích
document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(bat)))
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { })
