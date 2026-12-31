// Đồ dùng chung của trang Rạp với phòng chiếu trong tiện ích: bìa, sân khấu, phòng ghế, máy chiếu, lưới phim. Dáng theo đúng app iPhone
import { MAU, bam } from './mau.js'

export const tao = (the, lop, ...con) => { const e = document.createElement(the); if (lop) e.className = lop; e.append(...con.filter(c => c != null && c !== false)); return e }
const NS = 'http://www.w3.org/2000/svg'
export const net = (the, thuoc, ...con) => { const e = document.createElementNS(NS, the); for (const k in thuoc) e.setAttribute(k, thuoc[k]); e.append(...con); return e }
const DAY = {
  phat: 'M7 4.9v14.2a1.1 1.1 0 0 0 1.68.94l11.3-7.1a1.1 1.1 0 0 0 0-1.88L8.68 3.96A1.1 1.1 0 0 0 7 4.9z', dung: 'M7.2 4.5h2.6a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H7.2a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1zM14.2 4.5h2.6a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-2.6a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z',
  ke: 'M4.5 5.4v13.2a1 1 0 0 0 1.53.85l10.2-6.6a1 1 0 0 0 0-1.7L6.03 4.55a1 1 0 0 0-1.53.85zM17.6 4.6h1.9a.8.8 0 0 1 .8.8v13.2a.8.8 0 0 1-.8.8h-1.900z',
  ghe: 'M4.600 3.500h2.800a1.100 1.100 0 0 1 1.100 1.100v2.800a1.100 1.100 0 0 1-1.100 1.100H4.600a1.100 1.100 0 0 1-1.100-1.100V4.600a1.100 1.100 0 0 1 1.100-1.100zM10.600 3.500h2.800a1.100 1.100 0 0 1 1.100 1.100v2.800a1.100 1.100 0 0 1-1.100 1.100h-2.800a1.100 1.100 0 0 1-1.100-1.100V4.600a1.100 1.100 0 0 1 1.100-1.100zM16.600 3.500h2.800a1.100 1.100 0 0 1 1.100 1.100v2.800a1.100 1.100 0 0 1-1.100 1.100h-2.800a1.100 1.100 0 0 1-1.100-1.100V4.600a1.100 1.100 0 0 1 1.100-1.100zM4.600 9.500h2.800a1.100 1.100 0 0 1 1.100 1.100v2.800a1.100 1.100 0 0 1-1.100 1.100H4.600a1.100 1.100 0 0 1-1.100-1.100v-2.800a1.100 1.100 0 0 1 1.100-1.100zM10.600 9.500h2.800a1.100 1.100 0 0 1 1.100 1.100v2.800a1.100 1.100 0 0 1-1.100 1.100h-2.800a1.100 1.100 0 0 1-1.100-1.100v-2.800a1.100 1.100 0 0 1 1.100-1.100zM16.600 9.500h2.800a1.100 1.100 0 0 1 1.100 1.100v2.800a1.100 1.100 0 0 1-1.100 1.100h-2.800a1.100 1.100 0 0 1-1.100-1.100v-2.800a1.100 1.100 0 0 1 1.100-1.100zM4.600 15.500h2.800a1.100 1.100 0 0 1 1.100 1.100v2.800a1.100 1.100 0 0 1-1.100 1.100H4.600a1.100 1.100 0 0 1-1.100-1.100v-2.800a1.100 1.100 0 0 1 1.100-1.100zM10.600 15.500h2.800a1.100 1.100 0 0 1 1.100 1.100v2.800a1.100 1.100 0 0 1-1.100 1.100h-2.800a1.100 1.100 0 0 1-1.100-1.100v-2.800a1.100 1.100 0 0 1 1.100-1.100zM16.600 15.500h2.800a1.100 1.100 0 0 1 1.100 1.100v2.800a1.100 1.100 0 0 1-1.100 1.100h-2.800a1.100 1.100 0 0 1-1.100-1.100v-2.800a1.100 1.100 0 0 1 1.100-1.100z',
  bacham: 'M5.500 10.300a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400zM12 10.300a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400zM18.500 10.300a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400z',
  vuong: 'M3 7.500l4.600 3.700L12 4.500l4.400 6.700L21 7.500 19.300 18H4.700z', loa: 'M4 9.200v5.600h3.400L12 19V5L7.400 9.200zM14.500 8.500a5 5 0 0 1 0 7l1.300 1.300a6.900 6.900 0 0 0 0-9.600z'
}
const NET = {
  dong: 'M6 6l12 12M18 6L6 18', lui: 'M15 5l-7 7 7 7', kinh: 'M10.500 4a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM15.300 15.300L20 20', them: 'M12 5v14M5 12h14', xep: 'M8 9.500l4-4 4 4M8 14.500l4 4 4-4',
  thich: 'M12 20.300 4.600 13a4.900 4.900 0 0 1 0-7 4.800 4.800 0 0 1 6.800 0l.6.6.6-.6a4.800 4.800 0 0 1 6.800 0 4.900 4.900 0 0 1 0 7z', gui: 'M12 15V4m0 0L8 8m4-4 4 4M6 12v6.500A1.500 1.500 0 0 0 7.500 20h9a1.500 1.500 0 0 0 1.500-1.500V12', sua: 'm5 19 .9-3.900L16.600 4.400a1.700 1.700 0 0 1 2.400 0l.6.6a1.700 1.700 0 0 1 0 2.400L8.900 18.100z',
  dan: 'M9 4.500h6v3H9zM15 6h2.500A1.500 1.500 0 0 1 19 7.500v11a1.500 1.500 0 0 1-1.500 1.500h-11A1.500 1.500 0 0 1 5 18.500v-11A1.500 1.500 0 0 1 6.500 6H9', muoi: 'M11.800 4.600a7.900 7.900 0 1 1-7.200 4.700M11.800 4.600L8.700 1.800M11.800 4.600L8.700 7.600', to: 'M4 9.200v5.600h3.600L12.400 19V5L7.600 9.200zM16 8.600a4.800 4.800 0 0 1 0 6.800M18.600 6a8.500 8.500 0 0 1 0 12', im: 'M4 9.200v5.600h3.600L12.400 19V5L7.600 9.200zM16.400 9.600l4.800 4.800M21.200 9.600l-4.800 4.800',
  rong: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', hep: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5', nho: 'M4 6.500A1.500 1.500 0 0 1 5.500 5h13A1.500 1.500 0 0 1 20 6.500v11a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500zM12.500 12.500h5v4h-5z', xoa: 'M5 7h14M10 7V4.500h4V7M7 7l.8 12h8.400L17 7M10.300 10.500v5M13.700 10.500v5',
  mat: 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 9.300a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400z', giau: 'M4 4l16 16M9.900 6.300A9.700 9.700 0 0 1 12 6c5.500 0 9 6 9 6a16 16 0 0 1-2.700 3.300M6.500 7.800A16 16 0 0 0 3 12s3.500 6 9 6a9 9 0 0 0 4-.9', lai: 'M19.500 12a7.500 7.500 0 1 1-2.300-5.400L19.500 9M19.500 4v5h-5'
}
export const hinh = k => net('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', ...(NET[k] ? { class: 'net' } : {}) }, net('path', { d: DAY[k] || NET[k] }))
export const nut = (lop, nhan, lam, ...con) => { const b = tao('button', lop, ...con); b.type = 'button'; if (nhan) { b.setAttribute('aria-label', nhan); b.title = nhan } b.onclick = lam; return b }
export const nutTron = (k, nhan, lam, lop = '') => nut('tron kinh ' + lop, nhan, lam, hinh(k))

export const gio = s => { s = Math.max(0, Math.floor(s || 0)); const g = Math.floor(s / 3600), p = Math.floor(s / 60) % 60; return (g ? g + ':' + String(p).padStart(2, '0') : p) + ':' + String(s % 60).padStart(2, '0') }
export const conLai = s => { const p = Math.max(1, Math.round(s / 60)); return 'còn ' + (p >= 60 ? Math.floor(p / 60) + ' tiếng' + (p % 60 > 4 ? ' ' + p % 60 : '') : p + ' phút') }
export const soViet = n => n.toLocaleString('vi')
/** danh sách tập gọn thành chữ: '1-173' hay '1-50,52-60' */
export const moDai = s => { const r = []; for (const k of String(s || '').split(',')) { if (!k) continue; const [a, b = a] = k.split('-').map(Number); if (a >= 0 && b >= a && b - a < 6000) for (let i = a; i <= b; i++) r.push(i) } return r }
export const gonDai = ds => { const r = []; for (const n of [...new Set(ds)].sort((a, b) => a - b)) { const c = r.at(-1); if (c && c[1] === n - 1) c[1] = n; else r.push([n, n]) } return r.map(([a, b]) => a === b ? a : a + '-' + b).join() }
export const trongDai = (s, n) => String(s || '').split(',').some(k => { const [a, b = a] = k.split('-').map(Number); return k && n >= a && n <= b })
export const themDai = (s, n) => trongDai(s, n) ? s : gonDai([...moDai(s), n])
const itDong = matchMedia('(prefers-reduced-motion: reduce)'), coChuot = matchMedia('(hover: hover)')

/* ---------- bìa ---------- */
/** sáu kiểu hình khối vẽ từ tên phim: mặt trời, dải chéo, vòng đồng tâm, cột sọc, chân trời, luồng đèn chiếu. Bìa đứng, y như BiaChu.swift */
export function veHinh(ten, w = 100, c = 150) {
  const h0 = bam(ten), [nen, mau] = MAU[h0 % MAU.length], k = Math.floor(h0 / 12) % 6, h = Math.floor(h0 / 72), t = h % 100 / 100, u = Math.floor(h / 100) % 100 / 100, m = Math.min(w, c), x = []
  const tron = (cx, cy, r, them) => net('circle', { cx, cy, r, ...(them || { fill: mau }) }), o = (x, y, width, height) => net('rect', { x, y, width, height, fill: mau }), gay = d => net('polygon', { points: d.map(p => p.join()).join(' '), fill: mau })
  if (k === 0) { const r = m * (.36 + t * .12); x.push(tron(w * (.42 + u * .3) + r * .6, c * .06 + r, r)) }
  else if (k === 1) for (let i = 0; i < 3; i++) { const d = w * (.16 + i * .36 + t * .12), b = w * (.2 - i * .045); x.push(gay([[d, 0], [d + b, 0], [d + b - c * .42, c], [d - c * .42, c]])) }
  else if (k === 2) for (let i = 1; i < 6; i++) x.push(tron(w * (.82 + t * .18), c * (.04 + u * .12), m * .17 * i, { fill: 'none', stroke: mau, 'stroke-width': m * .065 }))
  else if (k === 3) { let d = w * .1; for (let i = 0; i < 7; i++) { const b = w * (.03 + .022 * ((h + i * 3) % 5)); x.push(o(d, 0, b, c * (.34 + .09 * ((Math.floor(h / 7) + i * 2) % 6)))); d += b + w * .045 } }
  else if (k === 4) { const y = c * (.36 + t * .1), r = m * .33, cx = w * (.34 + u * .34); x.push(net('path', { d: `M${cx - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0z`, fill: mau })); for (let i = 0; i < 5; i++) x.push(o(0, y + c * .035 * (i + 1) + i * i * c * .004, w, Math.max(1, c * (.018 - i * .0028)))) }
  else { const a0 = [w * (.08 + t * .2), -c * .04]; for (let i = 0; i < 3; i++) { const a = .32 + i * .36 + u * .1, q = g => [a0[0] + Math.cos(g) * c * 1.9, a0[1] + Math.sin(g) * c * 1.9]; x.push(gay([a0, q(a), q(a + .19)])) } }
  return net('svg', { viewBox: `0 0 ${w} ${c}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, net('rect', { width: w, height: c, fill: nen }), ...x)
}
/** tấm bìa: có ảnh thì ảnh, không thì vẽ. phan: xem tới đâu rồi */
export function bia(o, phan) {
  const e = tao('span', 'bia'), ve = () => { const b = tao('b', '', o.ten), mo = net('svg', { viewBox: '0 0 1 1', preserveAspectRatio: 'none', 'aria-hidden': 'true' }), c = MAU[bam(o.ten) % MAU.length], id = 'm' + bam(o.ten); mo.append(net('linearGradient', { id, x1: 0, y1: .2, x2: 0, y2: .75 }, net('stop', { 'stop-color': c[0], 'stop-opacity': 0 }), net('stop', { offset: 1, 'stop-color': c[0], 'stop-opacity': .72 })), net('rect', { width: 1, height: 1, fill: `url(#${id})` })); b.style.color = c[2]; b.style.setProperty('--co', o.ten.length > 46 ? '10cqw' : o.ten.length > 22 ? '12.5cqw' : '16cqw'); e.prepend(veHinh(o.ten), mo, b) }
  if (o.bia) { const i = tao('img'); i.loading = 'lazy'; i.decoding = 'async'; i.alt = ''; if (o.rieng) i.referrerPolicy = 'no-referrer'; i.onerror = () => { i.remove(); ve() }; i.onload = () => { if (i.naturalWidth > i.naturalHeight * 1.12) { const m = tao('i', 'lot'); m.style.backgroundImage = `url("${i.src}")`; i.before(m); i.classList.add('ngang') } }; i.src = o.bia; e.append(i) } else ve()
  if (phan > 0) { const v = tao('i'); v.style.width = Math.min(100, phan * 100) + '%'; e.append(tao('u', '', v)) }
  return e
}
/** thẻ phim trong lưới */
export function the(o, lam) { const e = nut('the', '', lam, bia(o, o.phan), tao('span', 'ten', o.ten), o.phu ? tao('span', 'phu', o.phu) : null); return e }
/** đưa chuột lên tấm bìa thì bìa nghiêng theo tay, mặt bìa bắt sáng chỗ con trỏ */
export function nghieng(hop) {
  if (!coChuot.matches || itDong.matches) return; let nay = null
  const tha = () => { if (nay) { nay.classList.remove('cam'); nay.style.cssText = ''; nay = null } }
  hop.addEventListener('pointermove', e => { const t = e.target.closest?.('.the'); if (t !== nay) { tha(); nay = t; if (t) t.classList.add('cam') } if (!t) return; const r = t.querySelector('.bia').getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); t.style.setProperty('--ry', ((x - .5) * 15).toFixed(1) + 'deg'); t.style.setProperty('--rx', ((.5 - y) * 12).toFixed(1) + 'deg'); t.style.setProperty('--mx', (x * 100).toFixed(0) + '%'); t.style.setProperty('--my', (y * 100).toFixed(0) + '%') })
  hop.addEventListener('pointerleave', tha); hop.addEventListener('pointerdown', () => nay?.classList.add('cam'))
}
/** lưới phim dài mấy chục ngàn cũng nhẹ: kéo tới đâu bày tới đó */
export function luoi(lam, cuon) {          // cuon: khung cuộn riêng, không có thì cuộn cả trang
  const e = tao('div', 'luoi'), day = tao('i'), goc = tao('div', '', e, day); let ds = [], n = 0; day.style.cssText = 'display:block;height:1px'; nghieng(e)
  const bay = k => { const toi = Math.min(ds.length, n + k); e.append(...ds.slice(n, toi).map(o => the(o, () => lam(o)))); n = toi }
  new IntersectionObserver(v => { if (v.at(-1).isIntersecting && n < ds.length) { bay(72); requestAnimationFrame(() => { const r = day.getBoundingClientRect(); if (r.top < innerHeight + 1400 && n < ds.length) bay(72) }) } }, { root: cuon || null, rootMargin: '1400px' }).observe(day)
  return { e: goc, dat(moi) { ds = moi; n = 0; e.replaceChildren(); bay(48) }, noi(them) { ds = ds.concat(them); if (n < 48) bay(48 - n) }, get so() { return ds.length } }
}

/* ---------- sân khấu ---------- */
/** bìa nhỏ hay có bản lớn nằm cạnh: bỏ cỡ hình ở đuôi tên tệp */
function banLon(u) { const m = /^(.*)-\d{2,4}x\d{2,4}(\.\w{3,4})$/.exec(u); if (m) return [...new Set((m[2] === '.webp' ? ['.jpg', '.png', '.webp', '.jpeg'] : [m[2], '.jpg', '.png', '.webp']).map(d => m[1] + d))]; return /\/(?:hq|mq)default\.jpg$/.test(u) ? [u.replace(/(?:hq|mq)default/, 'maxresdefault'), u.replace(/(?:hq|mq)default/, 'sddefault')] : [] }
const nap = u => new Promise((ok, hong) => { const i = new Image(); i.onload = () => i.naturalWidth > 130 ? ok(i) : hong(); i.onerror = hong; i.src = u })
const lonCua = new Map()
async function anhLon(u) { if (!lonCua.has(u)) lonCua.set(u, (async () => { const goc = await nap(u); for (const x of goc.naturalWidth < 900 ? banLon(u) : []) try { const i = await nap(x); if (i.naturalWidth > goc.naturalWidth) return i } catch { } return goc })()); return lonCua.get(u) }
export function sanKhau(lop = '') {
  const e = tao('div', 'san-khau ' + lop); let dang = null, lan = 0; e.setAttribute('aria-hidden', 'true')
  return { e, async dat(o) {
    const k = o ? (o.bia || '') + '|' + o.ten : ''; if (k === dang) return; dang = k; const l = ++lan, cu = [...e.children]; let i = null
    if (o?.bia) try { i = await anhLon(o.bia) } catch { } if (l !== lan) return
    if (o) {
      const doc = i ? i.naturalHeight > i.naturalWidth * .9 : true, mo = tao('div', 'mo'), tranh = tao('div', 'tranh'), t = tao('div', doc ? 'doc' : 'ngang', mo, tranh)
      if (i) { mo.style.backgroundImage = `url("${(o.bia || i.src).replace(/["\\\n]/g, '')}")`; const a = tao('img'); a.src = i.src; a.alt = ''; tranh.append(a) } else { mo.append(veHinh(o.ten)); tranh.append(veHinh(o.ten)); mo.firstChild.style.cssText = 'width:100%;height:100%' }
      e.append(t); void t.offsetWidth; t.classList.add('hien')
    }
    setTimeout(() => cu.forEach(x => x.remove()), 900); for (const x of cu) x.classList.remove('hien')
  } }
}

/* ---------- hàng chọn có miếng kính trượt ---------- */
export function mieng(hop, chon) {          // đặt miếng kính dưới nút đang chọn
  let m = hop.querySelector(':scope > .mieng'); if (!chon) { m?.remove(); return } const moi = !m; if (moi) { m = tao('i', 'mieng'); hop.prepend(m) }
  const dat = () => { m.style.width = chon.offsetWidth + 'px'; m.style.translate = chon.offsetLeft + 'px 0' }; if (moi) { m.style.transition = 'none'; dat(); requestAnimationFrame(() => requestAnimationFrame(() => { m.style.transition = '' })) } else dat()
}
export function chonMot(ds, nay, doi) {
  const e = tao('div', 'chon-mot'); const nuts = ds.map(([k, t]) => { const b = nut('', '', () => { if (b.getAttribute('aria-pressed') === 'true') return; dat(k); doi(k) }, t); b.dataset.k = k; return b })
  const dat = k => { for (const b of nuts) b.setAttribute('aria-pressed', b.dataset.k === k); requestAnimationFrame(() => mieng(e, nuts.find(b => b.dataset.k === k))) }; e.append(...nuts); dat(nay); return { e, dat }
}

/* ---------- phòng ghế ---------- */
const PHONG = 50          // một phòng năm chục ghế, mười ghế một hàng nên nhìn cột là ra số
/** bam(n): chọn tập. dat({ so, nay, chieu, xem(n) -> {t, d, xong}, khac(n) -> chữ, vip(n), moi(n) }) */
export function phongGhe(bam) {
  const gd = 'g' + Math.random().toString(36).slice(2, 7), manh = net('svg', { class: 'manh', viewBox: '0 0 600 340', preserveAspectRatio: 'none', 'aria-hidden': 'true' },
    net('defs', {}, net('linearGradient', { id: gd + 'c', x1: 0, y1: 0, x2: 0, y2: 1 }, ...[[0, .36], [.34, .13], [.92, 0]].map(([o, a]) => net('stop', { offset: o, 'stop-color': 'var(--den)', 'stop-opacity': a }))), net('linearGradient', { id: gd + 'v', x1: 0, x2: 1 }, ...[[0, .35], [.5, 1], [1, .35]].map(([o, a]) => net('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }))), net('filter', { id: gd + 'm', x: '-20%', y: '-20%', width: '140%', height: '150%' }, net('feGaussianBlur', { stdDeviation: 14 })), net('filter', { id: gd + 'n', x: '-10%', y: '-400%', width: '120%', height: '900%' }, net('feGaussianBlur', { stdDeviation: 5 }))),
    net('path', { d: 'M60 20Q300 2 540 20L624 340H-24z', fill: `url(#${gd}c)`, filter: `url(#${gd}m)` }), net('path', { d: 'M60 20Q300 2 540 20', fill: 'none', stroke: 'var(--den)', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .9, filter: `url(#${gd}n)` }), net('path', { d: 'M60 20Q300 2 540 20', fill: 'none', stroke: `url(#${gd}v)`, 'stroke-width': 2.6, 'stroke-linecap': 'round' }))
  const hop = tao('div', 'ghe-hop'), so = tao('div', 'so-do'), noi = tao('div', 'noi'), goc = tao('div', 'phong-ghe', manh, hop, so); hop.setAttribute('role', 'group'); hop.setAttribute('aria-label', 'Chọn tập'); let d = null, phong = -1, rong = 0
  const dau = () => d.so[0] === 0 ? 0 : 1, laPhong = n => Math.floor((n - dau()) / PHONG)
  const hienNoi = (g, n) => { const x = d.xem?.(n), phu = d.nay === n && d.chieu ? 'đang chiếu' : x?.xong ? 'đã xem' : x?.t > 20 && x.d ? conLai(x.d - x.t) : d.vip?.(n) ? 'cần VIP' : d.khac?.(n) || ''; noi.replaceChildren('Tập ' + n, phu ? tao('small', '', phu) : ''); noi.style.setProperty('--nx', g.offsetLeft + g.offsetWidth / 2 + 'px'); noi.style.setProperty('--ny', g.offsetTop + 'px'); noi.classList.add('hien') }
  function ve(huong) {
    if (!d || !goc.clientWidth) return; rong = Math.min(goc.clientWidth, 640); const tong = d.so.at(-1) - dau() + 1, cot = Math.min(10, Math.max(1, tong)), nhieu = tong > PHONG, hang = nhieu ? 5 : Math.ceil(tong / cot), co = new Set(d.so)
    const ho = cot > 8 ? rong > 520 ? 7 : 4 : 10, loi = cot > 8 ? rong > 520 ? 24 : 14 : 0, w = Math.min(54, (rong - ho * (cot - 1) - loi) / cot), h = w > 40 ? w : 38, buoc = h + 10, vong = cot > 6 ? 13 : 5, day = w * cot + ho * (cot - 1) + loi, tu = dau() + phong * PHONG, r = goc.clientWidth
    hop.style.height = vong + buoc * hang + 'px'; manh.style.height = vong + buoc * hang + 70 + 'px'
    hop.replaceChildren(...Array.from({ length: hang * cot }, (_, i) => {
      const n = tu + i, c = i % cot, y = Math.floor(i / cot), x = (r - day) / 2 + (w + ho) * c + (cot > 8 && c >= cot / 2 ? loi : 0) + w / 2, u = (x - r / 2) / (rong / 2), s = vong - y * 1.1, that = !d.trong && co.has(n), k = that && d.xem?.(n), nay = n === d.nay
      if (!that) { if (n > d.so.at(-1) && !nhieu) return null; const g = tao('span', 'ghe chua'); g.setAttribute('aria-hidden', 'true'); return cho(g) }
      const phan = nay && k?.t > 20 && k.d ? k.t / k.d : k?.xong || !k?.d ? 0 : k.t / k.d, g = nut('ghe ' + (nay ? 'nay' : k?.xong || k?.t > 20 ? 'xem' : d.khac?.(n) ? 'khac' : 'trong'), '', () => bam(n), tao('b', '', nay && d.chieu ? hinh('loa') : d.vip?.(n) ? hinh('vuong') : null, String(n), phan > .01 ? tao('u', '', Object.assign(tao('i'), { style: `width:${Math.min(100, phan * 100)}%` })) : null), d.moi?.(n) ? tao('s') : null)
      g.setAttribute('aria-label', 'Tập ' + n + (nay ? ', đang xem' : k?.xong ? ', đã xem' : '')); if (nay) g.setAttribute('aria-current', 'true'); g.onpointerenter = e => { if (e.pointerType === 'mouse') hienNoi(g, n) }; g.onpointerleave = () => noi.classList.remove('hien'); g.onfocus = () => { if (g.matches(':focus-visible')) hienNoi(g, n) }; g.onblur = () => noi.classList.remove('hien'); return cho(g)
      function cho(g) { g.style.cssText = `--x:${(x - w / 2).toFixed(1)}px;--y:${(vong + y * buoc - s * u * u).toFixed(1)}px;--w:${w.toFixed(1)}px;--h:${h.toFixed(1)}px;--g:${(-2 * s * u / (rong / 2) * .85).toFixed(4)}rad;--hang:${y};--tre:${Math.round(y * 45 + Math.abs(c - (cot - 1) / 2) * 12)}`; return g }
    }).filter(Boolean), noi)
    if (huong) { hop.classList.remove('qua'); void hop.offsetWidth; hop.classList.add('qua') }
    so.hidden = !nhieu; if (!nhieu) return; const sp = Math.ceil(tong / PHONG)
    if (so.childElementCount - (so.querySelector('.mieng') ? 1 : 0) !== sp) so.replaceChildren(...Array.from({ length: sp }, (_, p) => nut('', '', () => { phong = p; ve(1); so.children[p + 1]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }) })))
    const nuts = [...so.querySelectorAll('button')]; nuts.forEach((b, p) => {
      const a = dau() + p * PHONG, z = Math.min(d.so.at(-1), a + PHONG - 1), q = 3.4, g = 1.3; b.setAttribute('aria-label', `Tập ${a} tới ${z}`); b.setAttribute('aria-pressed', p === phong)
      b.replaceChildren(net('svg', { viewBox: '0 0 48 22', 'aria-hidden': 'true' }, ...Array.from({ length: PHONG }, (_, i) => { const n = a + i, c = i % 10, k = co.has(n) && d.xem?.(n), nay = n === d.nay; return net('circle', { cx: c * (q + g) + (c > 4 ? 2 : 0) + q / 2, cy: Math.floor(i / 10) * (q + g) + q / 2, r: nay ? q / 2 + .6 : q / 2, fill: nay ? '#fff' : k?.xong || k?.t > 20 ? 'var(--den)' : '#fff', 'fill-opacity': nay || k?.xong || k?.t > 20 ? 1 : co.has(n) ? .26 : .06 }) })), tao('span', '', a + '–' + z))
    }); requestAnimationFrame(() => mieng(so, nuts[phong]))
  }
  new ResizeObserver(() => { if (d && goc.clientWidth && Math.min(goc.clientWidth, 640) !== rong) ve() }).observe(goc)
  return { e: goc, dat(o, moi) { const doi = !d || moi; d = o; if (doi || phong < 0) phong = Math.max(0, o.so.length ? laPhong(o.so.includes(o.nay) ? o.nay : o.so[0]) : 0); ve(doi) }, toiNay() { if (d) { phong = Math.max(0, laPhong(d.nay)); ve(1); so.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }) } } }
}

/* ---------- bảng chọn nhỏ mở từ một nút ---------- */
/** ds: [[hình, chữ, việc, lớp]] */
export function bangChon(tu, ds) {
  const b = tao('div', 'bang-chon kinh', ...ds.filter(Boolean).map(([k, t, lam, lop]) => nut(lop || '', '', () => { b.hidePopover(); lam() }, hinh(k), t))), r = tu.getBoundingClientRect(); b.popover = 'auto'; tu.after(b)
  b.addEventListener('toggle', e => { if (e.newState === 'closed') setTimeout(() => b.remove(), 260) }); b.showPopover()
  const w = b.offsetWidth, h = b.offsetHeight, duoi = r.bottom + 10 + h < innerHeight; b.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 > innerWidth / 2 ? r.right - w : r.left)) + 'px'; b.style.top = (duoi ? r.bottom + 10 : Math.max(12, r.top - 10 - h)) + 'px'; b.style.transformOrigin = `${r.left + r.width / 2 > innerWidth / 2 ? 100 : 0}% ${duoi ? 0 : 100}%`
}

/* ---------- trang của một phim ---------- */
let dungPhim = false; addEventListener('keydown', () => { dungPhim = true }, true); addEventListener('pointerdown', () => { dungPhim = false }, true)
/** lam: { dong, xem(n), ban(k), thich, them(nút) }. dat({ ten, bia, phu, loi, so, nay, xem, khac, vip, moi, ban: [[k, chữ]], banNay, thich, chinh, chinhPhu, phan }) */
export function trangPhim(lam) {
  let d = null, chonBan = null; const sk = sanKhau('trai'), ten = tao('h1'), phu = tao('p', 'phu so-tap'), loi = tao('p', 'loi'), dau = tao('h2', '', 'Chọn tập'), hangTap = tao('div', 'dau-tap', dau), ghe = phongGhe(n => lam.xem(n)), thich = nutTron('thich', 'Thích', () => lam.thich(), 'be'), them = nutTron('bacham', 'Thêm', () => lam.them(them), 'be'), to = nut('chinh day', '', () => lam.xem(d.nay || d.so[0] || 0))
  const e = tao('section', 'trang-phim', sk.e, tao('div', 'thanh-tren', nutTron('lui', 'Quay lại', () => lam.dong(), 'be'), tao('span', 'gian'), thich, them), tao('div', 'cot', ten, phu, loi, to, hangTap, ghe.e)); them.hidden = !lam.them; thich.hidden = !lam.thich
  return { e, dat(o, moi) {
    d = o; ten.textContent = o.ten; ten.classList.toggle('dai', o.ten.length > 26); phu.textContent = o.phu || ''; phu.hidden = !o.phu; loi.textContent = o.loi || ''; loi.hidden = !o.loi; sk.dat(o); thich.setAttribute('aria-pressed', !!o.thich); thich.title = o.thich ? 'Bỏ thích' : 'Thích'
    const co = o.so.length > 1; hangTap.hidden = ghe.e.hidden = !co; if (co) ghe.dat(o, moi)
    if (moi) { chonBan?.e.remove(); chonBan = null; e.scrollTop = 0 } if (o.ban?.length > 1) { if (!chonBan) { chonBan = chonMot(o.ban, o.banNay, k => lam.ban(k)); hangTap.append(chonBan.e) } else chonBan.dat(o.banNay) }
    const v = tao('i'); v.style.width = Math.min(100, (o.phan || 0) * 100) + '%'; to.replaceChildren(hinh('phat'), o.chinh, o.chinhPhu ? tao('small', '', o.chinhPhu) : '', o.phan > .01 ? v : '')
  }, tieu() { if (dungPhim) to.focus({ preventScroll: true }) } }          // chỉ người đang đi bằng bàn phím mới cần viền chọn
}

/* ---------- máy chiếu ---------- */
const thanh = (lop, nhan) => { const r = tao('input', lop); r.type = 'range'; r.min = 0; r.step = 'any'; r.setAttribute('aria-label', nhan); return r }
/** lam: { phatDung, tua(giây), toi(giây), to(0…1), dong, ke, truoc, moTap, thich }. Trả về mặt máy, khung để đặt phim, với mấy hàm cập nhật */
export function mayChieu(lam) {
  let dai = 0, giay = 0, dung = true, keoTay = false, hen = 0, henBam = 0, henDoi = 0, am = 1, ban = 0
  const khung = tao('div', 'khung'), lop = tao('div', 'lop'), ten = tao('strong'), phu = tao('span'), qua = tao('span'), con = tao('span'), keo = thanh('keo', 'Tua phim'), keoAm = thanh('', 'Âm lượng'); keoAm.max = 1
  const phat = nut('phat', 'Phát', () => lam.phatDung(), hinh('phat')), nutAm = nut('tron be', 'Tắt tiếng', () => datAm(am ? 0 : 1), hinh('to')), rong = nutTron('rong', 'Toàn màn hình', () => toan(), 'be'), thich = nutTron('thich', 'Thích', () => lam.thich?.(), 'be'), nutTap = nut('phu-nut kinh', '', () => lam.moTap?.(), hinh('ghe'), 'Chọn tập'), nutKe = nut('phu-nut kinh', '', () => lam.ke?.(), 'Tập kế', hinh('ke')), nho = nutTron('nho', 'Cửa sổ nhỏ', () => lam.nho?.(), 'be'), hangBan = tao('div'), nutQua = nut('phu-nut kinh qua-dau', '', () => lam.quaDau?.(), 'Qua đoạn mở đầu', hinh('ke')); let henQua = 0; nutQua.hidden = true
  nho.hidden = !lam.nho; thich.hidden = !lam.thich
  const e = tao('div', 'may', khung, lop, tao('div', 'bong'), tao('i', 'quay'),
    tao('div', 'tren', nutTron('dong', 'Đóng phim', () => lam.dong(), 'be'), tao('span', 'gian'), nho, rong),
    tao('div', 'giua', nut('muoi', 'Lùi 10 giây', () => lam.tua(-10), hinh('muoi')), phat, nut('muoi toi', 'Tới 10 giây', () => lam.tua(10), hinh('muoi'))),
    tao('div', 'duoi', tao('div', 'hang-ten', tao('div', '', ten, phu), thich), tao('div', 'hang-keo', qua, keo, con), tao('div', 'hang-nut', nutTap, hangBan, tao('span', 'gian'), tao('div', 'am kinh', nutAm, keoAm), nutKe)), nutQua)
  const thuc = () => { e.classList.remove('nghi'); clearTimeout(hen); hen = setTimeout(() => { if (!dung && !keoTay && !ban) e.classList.add('nghi') }, 2600) }
  const veKeo = () => { if (!keoTay) { keo.max = dai || 1; keo.value = giay; keo.style.setProperty('--p', (dai ? giay / dai * 100 : 0) + '%') } const g = keoTay ? +keo.value : giay; qua.textContent = dai ? gio(g) : ''; con.textContent = dai ? '−' + gio(dai - g) : '' }
  const toan = () => { const h = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (h.requestFullscreen) h.requestFullscreen().catch(() => { }); else lam.toan?.() }
  const datAm = v => { am = Math.max(0, Math.min(1, v)); keoAm.value = am; keoAm.style.setProperty('--p', am * 100 + '%'); nutAm.replaceChildren(hinh(am ? 'to' : 'im')); nutAm.title = am ? 'Tắt tiếng' : 'Bật tiếng'; lam.to(am); thuc() }
  lop.onclick = () => { if (lam.tha?.()) return; clearTimeout(henBam); henBam = setTimeout(() => lam.phatDung(), 210) }; lop.ondblclick = () => { clearTimeout(henBam); toan() }
  e.addEventListener('pointermove', thuc); e.addEventListener('pointerdown', thuc); document.addEventListener('fullscreenchange', () => rong.replaceChildren(hinh(document.fullscreenElement ? 'hep' : 'rong')))
  keo.oninput = () => { keoTay = true; keo.style.setProperty('--p', keo.value / keo.max * 100 + '%'); veKeo(); thuc() }; keo.onchange = () => { keoTay = false; giay = +keo.value; lam.toi(giay); veKeo(); keo.blur(); thuc() }; keoAm.oninput = () => datAm(+keoAm.value)
  const PHIM = { ' ': () => lam.phatDung(), k: () => lam.phatDung(), ArrowLeft: () => lam.tua(-10), ArrowRight: () => lam.tua(10), ArrowUp: () => datAm(am + .1), ArrowDown: () => datAm(am - .1), f: toan, m: () => datAm(am ? 0 : 1), n: () => lam.ke?.(), p: () => lam.truoc?.(), Escape: () => { if (!lam.tha?.()) lam.dong() } }
  return {
    e, khung, thuc, datAm, get am() { return am }, phim(k) { const v = PHIM[k]; if (v) { v(); thuc() } return !!v }, ban(b) { ban = b ? 1 : 0; thuc() }, hangBan,
    quaDau(b) { if (nutQua.hidden === !b) return; nutQua.hidden = !b; nutQua.classList.toggle('vua', !!b); clearTimeout(henQua); if (b) henQua = setTimeout(() => nutQua.classList.remove('vua'), 12000) },          // nút nằm đó mười hai giây, sau đó chỉ hiện chung với mấy nút khác
    doi(b) { if (!!henDoi === b) return; if (b) henDoi = setTimeout(() => e.classList.add('doi'), 600); else { clearTimeout(henDoi); henDoi = 0; e.classList.remove('doi') } },          // mạng chậm, phim đang khựng
    nhip(t, d, p) { giay = t; dai = d; if (p !== dung) { dung = p; phat.replaceChildren(hinh(p ? 'phat' : 'dung')); phat.title = p ? 'Phát' : 'Dừng'; phat.setAttribute('aria-label', phat.title); thuc() } veKeo() },
    ten(a, b, o = {}) { ten.textContent = a; phu.textContent = b || ''; nutTap.hidden = !o.tap; nutKe.hidden = !o.ke; if (o.ke) nutKe.firstChild.data = 'Tập ' + o.ke; thich.setAttribute('aria-pressed', !!o.thich) }
  }
}
/** tấm các tập trượt vào cạnh phim đang chiếu. lam: { xem(n), ban(k) } */
export function tamTap(lam) {
  let mo = false, chonBan = null; const ghe = phongGhe(n => lam.xem(n)), hang = tao('div', 'dau-tap', tao('h2', '', 'Chọn tập')), e = tao('div', 'tam-tap kinh', hang, ghe.e)
  return { e, get mo() { return mo }, bat(b) { mo = b; e.classList.toggle('hien', b); lam.doi?.(b); if (b) requestAnimationFrame(() => ghe.toiNay()) }, dat(o) { ghe.dat(o); if (o.ban?.length > 1) { if (!chonBan) { chonBan = chonMot(o.ban, o.banNay, k => lam.ban(k)); hang.append(chonBan.e) } else chonBan.dat(o.banNay) } else { chonBan?.e.remove(); chonBan = null } } }
}
/** màn chờ: bìa phim đứng giữa phòng tối */
export function manCho() {
  const mo = tao('div', 'mo'), cho = tao('div'), ten = tao('strong'), chu = tao('p'), chay = tao('i', 'chay'), hang = tao('div', 'hang-nut'), e = tao('div', 'cho tan', mo, cho, ten, chu, chay, hang); let cu = ''
  return { e, get an() { return e.classList.contains('tan') }, an_() { e.classList.add('tan') }, chu(t) { chu.textContent = t }, hien(o, t, nuts = []) { const k = (o?.bia || '') + '|' + (o?.ten || ''); if (k !== cu) { cu = k; mo.style.backgroundImage = o?.bia ? `url("${o.bia.replace(/["\\\n]/g, '')}")` : ''; cho.replaceChildren(o?.ten ? bia(o) : '') } ten.textContent = o?.ten || ''; chu.textContent = t || ''; hang.replaceChildren(...nuts); chay.hidden = !!nuts.length; e.classList.remove('tan') } }
}

/* ---------- tìm theo tên ---------- */
export const deSo = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ').trim()
const DAU = [['ngh', 'N'], ['ng', 'N'], ['nh', 'nh'], ['tr', 'C'], ['ch', 'C'], ['gi', 'z'], ['gh', 'g'], ['ph', 'f'], ['qu', 'kw'], ['d', 'z'], ['r', 'z'], ['v', 'z'], ['s', 'x'], ['c', 'k'], ['q', 'k']], CUOI = [['ng', 'n'], ['nh', 'n'], ['ch', 't'], ['c', 't']]
const am = s => { let d = '', c = ''; const m = DAU.find(x => s.startsWith(x[0])); if (m) { d = m[1]; s = s.slice(m[0].length) } const k = CUOI.find(x => s.length > x[0].length && s.endsWith(x[0])); if (k) { c = k[1]; s = s.slice(0, -k[0].length) } return d + s + c }
const lech1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0; const n = Math.min(a.length, b.length); while (i < n && a[i] === b[i]) i++; while (j < n - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return Math.max(a.length, b.length) - i - j <= 1 }
/** trúng câu tìm tới đâu, 0 là không dính. Trúng đầu tên đứng trước, kế là đủ chữ. c: tên phim đã qua deSo */
function trung(c, q, qt) { if (!q || !c) return 0; const dai = Math.min(99, c.length); if (c === q) return 1000; if (c.startsWith(q)) return 900 - dai; const t = c.split(' '); if (qt.every(x => t.some(y => y.startsWith(x)))) return (' ' + c).includes(' ' + q) ? 700 - dai : 500 - dai; return qt.every(x => x.length > 1 && c.includes(x)) ? 300 - dai : 0 }
/** không tên nào trúng thì xét gần giống: thiếu một hai chữ, nghe nhầm ch với tr, s với x, gõ lệch một nét */
function gan(c, qt, qa) { let d = 0, thieu = 0; const cho = qt.length > 5 ? 2 : qt.length > 2 ? 1 : 0, t = c.split(' '), ta = t.map(am); for (let i = 0; i < qt.length; i++) { const x = qt[i]; if (t.includes(x)) d += 3; else if (ta.includes(qa[i])) d += 2; else if (x.length > 3 && t.some(y => y.length > 3 && y[0] === x[0] && lech1(y, x))) d++; else if (++thieu > cho) return 0 } return qt.length === 1 && d < 2 ? 0 : d }
/** ds: [{ ten }]. Trả { ds, gan }: gan là chỉ có mấy tên gần giống */
export function timTen(ds, chu, nhieu = 60) {
  const q = deSo(chu), qt = q.split(' ').filter(Boolean); if (!qt.length) return { ds: [], gan: false }; const cham = h => { const r = []; for (const x of ds) { const k = h(x.so_ ??= deSo(x.ten)); if (k > 0) r.push([k, x]) } return r.sort((a, b) => b[0] - a[0] || a[1].ten.localeCompare(b[1].ten, 'vi', { numeric: true })) }
  let r = cham(c => trung(c, q, qt)); if (r.length) return { ds: r.slice(0, nhieu).map(x => x[1]), gan: false }; if (q.length < 4) return { ds: [], gan: false }
  const qa = qt.map(am); r = cham(c => gan(c, qt, qa)); const m = r[0]?.[0] || 0; return { ds: r.filter(x => x[0] >= m - 1).slice(0, 12).map(x => x[1]), gan: true }
}
/** ô chữ cái thay cho logo */
export function logo(o) { const e = tao('span', 'logo', (o.ten || '?').trim()[0].toUpperCase()); e.style.background = MAU[bam(o.ten || '') % MAU.length][0]; if (o.logo) { const i = tao('img'); i.alt = ''; i.onerror = () => i.remove(); i.onload = () => { if (i.naturalWidth < 12) i.remove() }; i.src = o.logo; e.append(i) } return e }
