// Tạo bằng cong_cu/dong_goi.py, đừng sửa tay
(() => {
const M_mau = (() => {
// Màu đèn của một phim, y như app iPhone (AnhSang.swift): màu tươi chiếm nhiều chỗ nhất trên bìa, chỉnh về cùng một độ sáng nên bìa nào chữ cũng đọc được
const SAN = '#c7dbff'          // bìa đen trắng, hay chưa có phim: ánh trăng
const MAU = ['b23a24e2603cfff1e2', 'e2a62bf6cb5c211603', '1d4b392f7a5be8f6ec', '17386a2b63aeeaf2ff', '47204d7b387ffcebff', 'c7622ce98f502a1105', 'bf4a64e57f95fff2f4', '0e646b1c959de4fafb', 'e8ddc4cbb992201b10', '262a33434a58f3f4f7', '5c161696243effe8eb', '7e9f3ba8c95f161d05'].map(s => s.match(/.{6}/g).map(m => '#' + m))
const bam = s => { let h = 14695981039346656037n; for (const b of new TextEncoder().encode(s)) h = ((h ^ BigInt(b)) * 1099511628211n) & 0xffffffffffffffffn; return Number((h >> 8n) & 0xffffffn) }
const RONG = 32, CAO = 44          // thu bìa về cỡ này rồi mới đếm màu
/** đổi qua OKLab: sáng, đỏ lục, vàng lam. Trong hệ này cùng một số sáng thì mắt thấy sáng như nhau */
function lab(r, g, b) {
  const t = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; r = t(r); g = t(g); b = t(b)
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b)
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]
}
function den(goc, tuoi) {
  const c = Math.max(.055, Math.min(.125, tuoi * 1.15)), L = .83, a = Math.cos(goc) * c, b = Math.sin(goc) * c
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3
  const t = x => { x = Math.max(0, Math.min(1, x)); return Math.round((x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055) * 255).toString(16).padStart(2, '0') }
  return '#' + t(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s) + t(-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s) + t(-.0041960863 * l - .7034186147 * m + 1.707614701 * s)
}
/** d: điểm màu của tấm bìa đã thu về RONG x CAO */
function denTuHinh(d) {
  const can = Array(24).fill(0), va = can.slice(), vb = can.slice()
  for (let i = 0; i < RONG * CAO; i++) {
    const [L, a, b] = lab(d[i * 4] / 255, d[i * 4 + 1] / 255, d[i * 4 + 2] / 255), c = Math.hypot(a, b); if (c <= .03 || L <= .22 || L >= .95) continue
    const n = Math.floor((Math.atan2(b, a) / (2 * Math.PI) + 1) % 1 * 24) % 24, p = c * c * (L > .4 ? 1 : .5); can[n] += p; va[n] += a * p; vb[n] += b * p
  }
  const tong = can.map((x, i) => x + .6 * (can[(i + 1) % 24] + can[(i + 23) % 24])), n = tong.indexOf(Math.max(...tong)); if (can.reduce((a, b) => a + b, 0) <= RONG * CAO * .0006) return SAN
  const g = [n, (n + 1) % 24, (n + 23) % 24], t = Math.max(1e-9, g.reduce((x, i) => x + can[i], 0)), A = g.reduce((x, i) => x + va[i], 0) / t, B = g.reduce((x, i) => x + vb[i], 0) / t; return den(Math.atan2(B, A), Math.hypot(A, B))
}
/** phim không có bìa: lấy màu của tấm bìa vẽ từ tên phim */
function denTuTen(ten) { const c = MAU[bam(ten) % MAU.length][1], k = lab(...c.slice(1).match(/../g).map(x => parseInt(x, 16) / 255)); return den(Math.atan2(k[2], k[1]), Math.hypot(k[1], k[2])) }

return { denTuHinh, denTuTen, SAN, MAU, bam, RONG, CAO }
})()
const M_link = (() => {
// Đọc một link phim: tên, số tập, cách ra link của tập khác.
// Chỉ nhìn chữ trong link, không gọi mạng, không biết trước trang nào.

const TEP = /\.(mp4|m4v|mov|webm|m3u8)$/i
const DAU = /^(xem phim|xem|coi phim|coi|phim bo|phim le|phim|watch|movie|film|video)\s+/i
const DUOI = /\s+(vietsub|thuyet minh|long tieng|full hd|full|fhd|hd|4k|online|moi nhat|vietsub thuyet minh)$/i
const CHUNG = /^(xem|xem phim|phim|watch|video|videos|player|index|play|embed|view|tap|tập|ep|episode|v|movie|film)$/i

const giai = s => { try { return decodeURIComponent(s) } catch { return s } }
const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()

/** 'xem-phim-hem-so-bay-12345.html' thành 'Hem So Bay' */
function sach(s) {
  s = giai(s).replace(/\.(html?|php|aspx?|mp4|m4v|mov|webm|m3u8)$/i, '').replace(/[-_+.\s]+/g, ' ').trim()
  for (let i = 0; i < 3; i++) s = s.replace(DAU, '').replace(DUOI, '').replace(/\s+(?!(?:19|20)\d\d$)[a-z]{0,2}\d{4,}$/i, '').trim()
  return s.split(' ').map(t => t && t[0].toUpperCase() + t.slice(1)).join(' ').slice(0, 90)
}

/** chữ đi kèm link khi chia sẻ từ trang phim: 'Xem phim Chuyến Tàu Đêm Tập 12 Vietsub | Tên trang' thành 'Chuyến Tàu Đêm' */
function tenTuChu(s) {
  s = String(s || '').replace(/https?:\/\/\S+/gi, ' ').split(/[|•»]/)[0].replace(/\s+/g, ' ').trim()
  const i = s.search(/[\s([-]*(?:tập|tap|ep\.?|episode)\s*\d+/i)
  if (i >= 0) s = s.slice(0, i)
  s = s.replace(/^(xem phim|xem|coi phim|phim)\s+/i, '').replace(/[\s:,.\-–(]+$/, '')
  for (let i = 0; i < 3; i++) s = s.replace(/\s+(vietsub|thuyết minh|lồng tiếng|full hd|full|fhd|hd|4k|online|mới nhất|\+)$/i, '')
  return s.length > 1 && !/^(link|url|xem)$/i.test(s) ? s.slice(0, 90) : ''
}

/** chỗ đứng của số tập trong phần đường dẫn: [vị trí, độ dài] */
function choTap(x, tep) {
  let kq = null, m
  const kieu = [/(?:^|[^a-z\u00c0-\u1ef9])(?:tap|tập|t%e1%ba%adp|episode|epi|eps|ep)[-_.=\/ ]{0,2}(\d{1,4})(?!\d)/gi, /[^a-z]s\d{1,2}[-_. ]?e(\d{1,4})(?!\d)/gi, /[?&]e=(\d{1,4})(?!\d)/gi]
  for (const k of kieu) { while ((m = k.exec(x))) kq = [m.index + m[0].length - m[1].length, m[1].length]; if (kq) return kq }
  // '/ten-phim/12' hay '/ten-phim/12.html', không nhầm với năm
  m = /^(.*\/[^\/?]*[a-z][^\/?]*-[^\/?]*\/)(\d{1,4})(?:\.[a-z]{2,5})?\/?(?:\?.*)?$/i.exec(x)
  if (m && !/^(19|20)\d\d$/.test(m[2])) return [m[1].length, m[2].length]
  // 'phim-01.mp4', không nhầm với cỡ hình
  if (tep) { m = /(?:^|\D)(\d{1,3})\.[a-z0-9]{2,5}(?:\?.*)?$/i.exec(x); if (m && !/^(240|360|480|540|720)$/.test(m[1])) { const i = m.index + m[0].indexOf(m[1]); return [i, m[1].length] } }
  return null
}

function tenTuLink(u, x, cho) {
  const doan = u.pathname.split('/').filter(Boolean), thu = []
  if (cho && cho[0] < u.pathname.length) {
    const truoc = x.slice(0, cho[0]).split('/'); let cuoi = truoc.pop()
    cuoi = cuoi.replace(/[-_. ]*(?:tap|tập|t%e1%ba%adp|episode|epi|eps|ep|s\d{1,2}e?)[-_.= ]*$/i, '')
    thu.push(cuoi, ...truoc.reverse())
  } else thu.push(...doan.reverse())
  for (const [k, v] of u.searchParams) if (/^(title|name|ten|phim|slug)$/i.test(k)) thu.unshift(v)
  for (const s of thu) { const t = sach(s); if (/[a-zà-ỹ]{2}/i.test(t) && !CHUNG.test(t) && !/^[a-z0-9]{1,3}$/i.test(t)) return t }
  return u.hostname.replace(/^(www|m)\./, '')
}

function trangNhung(u) {
  const h = u.hostname.replace(/^(www|m|music)\./, ''), p = u.pathname; let m
  if (h === 'youtu.be' || h === 'youtube.com' || h === 'youtube-nocookie.com') {
    const ds = u.searchParams.get('list'), v = h === 'youtu.be' ? p.slice(1).split('/')[0] : u.searchParams.get('v') || (/^\/(?:shorts|live|embed|v)\/([\w-]{6,})/.exec(p) || [])[1]
    const sachDs = /^[\w-]{10,}$/.test(ds || '') && !/^(RD|WL|LL)/.test(ds) ? ds : '', sachV = /^[\w-]{6,20}$/.test(v || '') ? v : ''
    if (sachDs || sachV) return { loai: 'yt', v: sachV, ds: sachDs, khoa: 'yt|' + (sachDs || sachV), tap: sachDs ? Math.max(1, parseInt(u.searchParams.get('index')) || 1) : 0, ten: sachDs ? 'Danh sách YouTube' : 'Video YouTube' }
  }
  if (/(^|\.)vimeo\.com$/.test(h) && (m = /\/(\d{5,})(?:\/(\w{6,}))?/.exec(p))) return { loai: 'khung', ma: 'https://player.vimeo.com/video/' + m[1] + (m[2] ? '?h=' + m[2] : ''), khoa: 'vimeo|' + m[1], ten: 'Video Vimeo' }
  if ((h === 'dailymotion.com' && (m = /\/video\/([a-z0-9]+)/i.exec(p))) || (h === 'dai.ly' && (m = /^\/([a-z0-9]+)/i.exec(p)))) return { loai: 'khung', ma: 'https://geo.dailymotion.com/player.html?video=' + m[1], khoa: 'dm|' + m[1], ten: 'Video Dailymotion' }
  if (h === 'drive.google.com') { const ma = (/\/file\/d\/([\w-]{10,})/.exec(p) || [])[1] || (p === '/open' && u.searchParams.get('id')) || ''; if (/^[\w-]{10,}$/.test(ma)) return { loai: 'khung', ma: 'https://drive.google.com/file/d/' + ma + '/preview', khoa: 'drive|' + ma, ten: 'Video Google Drive' } }
  return null
}

/** nhận chữ người ta dán vào, trả về phim hoặc { loi } */
function doc(chu, ten) {
  chu = String(chu || '').trim()
  let l = (/https?:\/\/[^\s<>"']+/i.exec(chu) || [])[0]
  if (!l) { const m = /(?:^|\s)((?:[a-z0-9-]+\.)+[a-zà-ỹ]{2,}(?:\/[^\s<>"']*)?)/i.exec(chu); if (m) l = 'https://' + m[1] }
  if (!l) return { loi: chu ? 'Chữ này chưa phải link phim. Link bắt đầu bằng https://' : 'Chưa có link nào để dán' }
  l = l.replace(/^(https?:\/\/)([^\/?#]+)/i, (_, a, b) => a + boDau(b))          // bàn phím tiếng Việt gõ '.ee' thành '.eê'
  let u; try { u = new URL(l.replace(/[)\].,;!”’]+$/, '')) } catch { return { loi: 'Link này bị thiếu, chép lại giúp nhé' } }
  if (!/^https?:$/.test(u.protocol) || !u.hostname) return { loi: 'Link này không mở được' }
  u.username = u.password = ''
  const tenChu = String(ten || '').trim().slice(0, 90) || tenTuChu(chu)
  const n = trangNhung(u)
  if (n) return { ...n, link: u.href, ...(tenChu ? { ten: tenChu, coDau: true } : {}) }

  const tep = TEP.test(u.pathname); let x = u.pathname + u.search, cho = choTap(x, tep)
  const nha = u.origin, chuSo = cho ? x.slice(cho[0], cho[0] + cho[1]) : ''
  const tu = tenTuLink(u, x, cho)
  return {
    loai: tep && u.protocol === 'https:' || tep && u.origin === globalThis.location?.origin ? 'tep' : 'trang', link: u.href,
    ...(cho ? { truoc: nha + x.slice(0, cho[0]), sau: x.slice(cho[0] + cho[1]) + u.hash, dem: chuSo[0] === '0' ? chuSo.length : 0, tap: +chuSo } : { tap: 0 }),
    khoa: u.hostname.replace(/^(www|m)\./, '') + '|' + boDau(tu), ten: tenChu || tu, ...(tenChu ? { coDau: true } : {})
  }
}

/** link của tập n */
function linkTap(f, n) {
  if (f.loai === 'yt') return 'https://www.youtube.com/' + (f.ds ? 'watch?' + (f.v ? 'v=' + f.v + '&' : '') + 'list=' + f.ds + (f.v ? '' : '&index=' + (n || 1)) : 'watch?v=' + f.v)
  return f.truoc != null && n > 0 ? f.truoc + String(n).padStart(f.dem || 0, '0') + f.sau : f.link
}
const tenMien = f => { try { return new URL(f.link).hostname.replace(/^(www|m)\./, '') } catch { return '' } }

return { tenTuChu, doc, linkTap, tenMien }
})()
const M_chung = (() => {
// Đồ dùng chung của trang Rạp với phòng chiếu trong tiện ích: bìa, sân khấu, phòng ghế, máy chiếu, lưới phim. Dáng theo đúng app iPhone
const { MAU, bam } = M_mau

const tao = (the, lop, ...con) => { const e = document.createElement(the); if (lop) e.className = lop; e.append(...con.filter(c => c != null && c !== false)); return e }
const NS = 'http://www.w3.org/2000/svg'
const net = (the, thuoc, ...con) => { const e = document.createElementNS(NS, the); for (const k in thuoc) e.setAttribute(k, thuoc[k]); e.append(...con); return e }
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
const hinh = k => net('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', ...(NET[k] ? { class: 'net' } : {}) }, net('path', { d: DAY[k] || NET[k] }))
const nut = (lop, nhan, lam, ...con) => { const b = tao('button', lop, ...con); b.type = 'button'; if (nhan) { b.setAttribute('aria-label', nhan); b.title = nhan } b.onclick = lam; return b }
const nutTron = (k, nhan, lam, lop = '') => nut('tron kinh ' + lop, nhan, lam, hinh(k))

const gio = s => { s = Math.max(0, Math.floor(s || 0)); const g = Math.floor(s / 3600), p = Math.floor(s / 60) % 60; return (g ? g + ':' + String(p).padStart(2, '0') : p) + ':' + String(s % 60).padStart(2, '0') }
const conLai = s => { const p = Math.max(1, Math.round(s / 60)); return 'còn ' + (p >= 60 ? Math.floor(p / 60) + ' tiếng' + (p % 60 > 4 ? ' ' + p % 60 : '') : p + ' phút') }
const soViet = n => n.toLocaleString('vi')
/** danh sách tập gọn thành chữ: '1-173' hay '1-50,52-60' */
const moDai = s => { const r = []; for (const k of String(s || '').split(',')) { if (!k) continue; const [a, b = a] = k.split('-').map(Number); if (a >= 0 && b >= a && b - a < 6000) for (let i = a; i <= b; i++) r.push(i) } return r }
const gonDai = ds => { const r = []; for (const n of [...new Set(ds)].sort((a, b) => a - b)) { const c = r.at(-1); if (c && c[1] === n - 1) c[1] = n; else r.push([n, n]) } return r.map(([a, b]) => a === b ? a : a + '-' + b).join() }
const trongDai = (s, n) => String(s || '').split(',').some(k => { const [a, b = a] = k.split('-').map(Number); return k && n >= a && n <= b })
const themDai = (s, n) => trongDai(s, n) ? s : gonDai([...moDai(s), n])
const itDong = matchMedia('(prefers-reduced-motion: reduce)'), coChuot = matchMedia('(hover: hover)')

/* ---------- bìa ---------- */
/** sáu kiểu hình khối vẽ từ tên phim: mặt trời, dải chéo, vòng đồng tâm, cột sọc, chân trời, luồng đèn chiếu. Bìa đứng, y như BiaChu.swift */
function veHinh(ten, w = 100, c = 150) {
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
function bia(o, phan) {
  const e = tao('span', 'bia'), ve = () => { const b = tao('b', '', o.ten), mo = net('svg', { viewBox: '0 0 1 1', preserveAspectRatio: 'none', 'aria-hidden': 'true' }), c = MAU[bam(o.ten) % MAU.length], id = 'm' + bam(o.ten); mo.append(net('linearGradient', { id, x1: 0, y1: .2, x2: 0, y2: .75 }, net('stop', { 'stop-color': c[0], 'stop-opacity': 0 }), net('stop', { offset: 1, 'stop-color': c[0], 'stop-opacity': .72 })), net('rect', { width: 1, height: 1, fill: `url(#${id})` })); b.style.color = c[2]; b.style.setProperty('--co', o.ten.length > 46 ? '10cqw' : o.ten.length > 22 ? '12.5cqw' : '16cqw'); e.prepend(veHinh(o.ten), mo, b) }
  if (o.bia) { const i = tao('img'); i.loading = 'lazy'; i.decoding = 'async'; i.alt = ''; if (o.rieng) i.referrerPolicy = 'no-referrer'; i.onerror = () => { i.remove(); ve() }; i.onload = () => { if (i.naturalWidth > i.naturalHeight * 1.12) { const m = tao('i', 'lot'); m.style.backgroundImage = `url("${i.src}")`; i.before(m); i.classList.add('ngang') } }; i.src = o.bia; e.append(i) } else ve()
  if (phan > 0) { const v = tao('i'); v.style.width = Math.min(100, phan * 100) + '%'; e.append(tao('u', '', v)) }
  return e
}
/** thẻ phim trong lưới */
function the(o, lam) { const e = nut('the', '', lam, bia(o, o.phan), tao('span', 'ten', o.ten), o.phu ? tao('span', 'phu', o.phu) : null); return e }
/** đưa chuột lên tấm bìa thì bìa nghiêng theo tay, mặt bìa bắt sáng chỗ con trỏ */
function nghieng(hop) {
  if (!coChuot.matches || itDong.matches) return; let nay = null
  const tha = () => { if (nay) { nay.classList.remove('cam'); nay.style.cssText = ''; nay = null } }
  hop.addEventListener('pointermove', e => { const t = e.target.closest?.('.the'); if (t !== nay) { tha(); nay = t; if (t) t.classList.add('cam') } if (!t) return; const r = t.querySelector('.bia').getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); t.style.setProperty('--ry', ((x - .5) * 15).toFixed(1) + 'deg'); t.style.setProperty('--rx', ((.5 - y) * 12).toFixed(1) + 'deg'); t.style.setProperty('--mx', (x * 100).toFixed(0) + '%'); t.style.setProperty('--my', (y * 100).toFixed(0) + '%') })
  hop.addEventListener('pointerleave', tha); hop.addEventListener('pointerdown', () => nay?.classList.add('cam'))
}
/** lưới phim dài mấy chục ngàn cũng nhẹ: kéo tới đâu bày tới đó */
function luoi(lam, cuon) {          // cuon: khung cuộn riêng, không có thì cuộn cả trang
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
function sanKhau(lop = '') {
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
function mieng(hop, chon) {          // đặt miếng kính dưới nút đang chọn
  let m = hop.querySelector(':scope > .mieng'); if (!chon) { m?.remove(); return } const moi = !m; if (moi) { m = tao('i', 'mieng'); hop.prepend(m) }
  const dat = () => { m.style.width = chon.offsetWidth + 'px'; m.style.translate = chon.offsetLeft + 'px 0' }; if (moi) { m.style.transition = 'none'; dat(); requestAnimationFrame(() => requestAnimationFrame(() => { m.style.transition = '' })) } else dat()
}
function chonMot(ds, nay, doi) {
  const e = tao('div', 'chon-mot'); const nuts = ds.map(([k, t]) => { const b = nut('', '', () => { if (b.getAttribute('aria-pressed') === 'true') return; dat(k); doi(k) }, t); b.dataset.k = k; return b })
  const dat = k => { for (const b of nuts) b.setAttribute('aria-pressed', b.dataset.k === k); requestAnimationFrame(() => mieng(e, nuts.find(b => b.dataset.k === k))) }; e.append(...nuts); dat(nay); return { e, dat }
}

/* ---------- phòng ghế ---------- */
const PHONG = 50          // một phòng năm chục ghế, mười ghế một hàng nên nhìn cột là ra số
/** bam(n): chọn tập. dat({ so, nay, chieu, xem(n) -> {t, d, xong}, khac(n) -> chữ, vip(n), moi(n) }) */
function phongGhe(bam) {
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
function bangChon(tu, ds) {
  const b = tao('div', 'bang-chon kinh', ...ds.filter(Boolean).map(([k, t, lam, lop]) => nut(lop || '', '', () => { b.hidePopover(); lam() }, hinh(k), t))), r = tu.getBoundingClientRect(); b.popover = 'auto'; tu.after(b)
  b.addEventListener('toggle', e => { if (e.newState === 'closed') setTimeout(() => b.remove(), 260) }); b.showPopover()
  const w = b.offsetWidth, h = b.offsetHeight, duoi = r.bottom + 10 + h < innerHeight; b.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 > innerWidth / 2 ? r.right - w : r.left)) + 'px'; b.style.top = (duoi ? r.bottom + 10 : Math.max(12, r.top - 10 - h)) + 'px'; b.style.transformOrigin = `${r.left + r.width / 2 > innerWidth / 2 ? 100 : 0}% ${duoi ? 0 : 100}%`
}

/* ---------- trang của một phim ---------- */
let dungPhim = false; addEventListener('keydown', () => { dungPhim = true }, true); addEventListener('pointerdown', () => { dungPhim = false }, true)
/** lam: { dong, xem(n), ban(k), thich, them(nút) }. dat({ ten, bia, phu, loi, so, nay, xem, khac, vip, moi, ban: [[k, chữ]], banNay, thich, chinh, chinhPhu, phan }) */
function trangPhim(lam) {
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
function mayChieu(lam) {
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
function tamTap(lam) {
  let mo = false, chonBan = null; const ghe = phongGhe(n => lam.xem(n)), hang = tao('div', 'dau-tap', tao('h2', '', 'Chọn tập')), e = tao('div', 'tam-tap kinh', hang, ghe.e)
  return { e, get mo() { return mo }, bat(b) { mo = b; e.classList.toggle('hien', b); lam.doi?.(b); if (b) requestAnimationFrame(() => ghe.toiNay()) }, dat(o) { ghe.dat(o); if (o.ban?.length > 1) { if (!chonBan) { chonBan = chonMot(o.ban, o.banNay, k => lam.ban(k)); hang.append(chonBan.e) } else chonBan.dat(o.banNay) } else { chonBan?.e.remove(); chonBan = null } } }
}
/** màn chờ: bìa phim đứng giữa phòng tối */
function manCho() {
  const mo = tao('div', 'mo'), cho = tao('div'), ten = tao('strong'), chu = tao('p'), chay = tao('i', 'chay'), hang = tao('div', 'hang-nut'), e = tao('div', 'cho tan', mo, cho, ten, chu, chay, hang); let cu = ''
  return { e, get an() { return e.classList.contains('tan') }, an_() { e.classList.add('tan') }, chu(t) { chu.textContent = t }, hien(o, t, nuts = []) { const k = (o?.bia || '') + '|' + (o?.ten || ''); if (k !== cu) { cu = k; mo.style.backgroundImage = o?.bia ? `url("${o.bia.replace(/["\\\n]/g, '')}")` : ''; cho.replaceChildren(o?.ten ? bia(o) : '') } ten.textContent = o?.ten || ''; chu.textContent = t || ''; hang.replaceChildren(...nuts); chay.hidden = !!nuts.length; e.classList.remove('tan') } }
}

/* ---------- tìm theo tên ---------- */
const deSo = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ').trim()
const DAU = [['ngh', 'N'], ['ng', 'N'], ['nh', 'nh'], ['tr', 'C'], ['ch', 'C'], ['gi', 'z'], ['gh', 'g'], ['ph', 'f'], ['qu', 'kw'], ['d', 'z'], ['r', 'z'], ['v', 'z'], ['s', 'x'], ['c', 'k'], ['q', 'k']], CUOI = [['ng', 'n'], ['nh', 'n'], ['ch', 't'], ['c', 't']]
const am = s => { let d = '', c = ''; const m = DAU.find(x => s.startsWith(x[0])); if (m) { d = m[1]; s = s.slice(m[0].length) } const k = CUOI.find(x => s.length > x[0].length && s.endsWith(x[0])); if (k) { c = k[1]; s = s.slice(0, -k[0].length) } return d + s + c }
const lech1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0; const n = Math.min(a.length, b.length); while (i < n && a[i] === b[i]) i++; while (j < n - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return Math.max(a.length, b.length) - i - j <= 1 }
/** trúng câu tìm tới đâu, 0 là không dính. Trúng đầu tên đứng trước, kế là đủ chữ. c: tên phim đã qua deSo */
function trung(c, q, qt) { if (!q || !c) return 0; const dai = Math.min(99, c.length); if (c === q) return 1000; if (c.startsWith(q)) return 900 - dai; const t = c.split(' '); if (qt.every(x => t.some(y => y.startsWith(x)))) return (' ' + c).includes(' ' + q) ? 700 - dai : 500 - dai; return qt.every(x => x.length > 1 && c.includes(x)) ? 300 - dai : 0 }
/** không tên nào trúng thì xét gần giống: thiếu một hai chữ, nghe nhầm ch với tr, s với x, gõ lệch một nét */
function gan(c, qt, qa) { let d = 0, thieu = 0; const cho = qt.length > 5 ? 2 : qt.length > 2 ? 1 : 0, t = c.split(' '), ta = t.map(am); for (let i = 0; i < qt.length; i++) { const x = qt[i]; if (t.includes(x)) d += 3; else if (ta.includes(qa[i])) d += 2; else if (x.length > 3 && t.some(y => y.length > 3 && y[0] === x[0] && lech1(y, x))) d++; else if (++thieu > cho) return 0 } return qt.length === 1 && d < 2 ? 0 : d }
/** ds: [{ ten }]. Trả { ds, gan }: gan là chỉ có mấy tên gần giống */
function timTen(ds, chu, nhieu = 60) {
  const q = deSo(chu), qt = q.split(' ').filter(Boolean); if (!qt.length) return { ds: [], gan: false }; const cham = h => { const r = []; for (const x of ds) { const k = h(x.so_ ??= deSo(x.ten)); if (k > 0) r.push([k, x]) } return r.sort((a, b) => b[0] - a[0] || a[1].ten.localeCompare(b[1].ten, 'vi', { numeric: true })) }
  let r = cham(c => trung(c, q, qt)); if (r.length) return { ds: r.slice(0, nhieu).map(x => x[1]), gan: false }; if (q.length < 4) return { ds: [], gan: false }
  const qa = qt.map(am); r = cham(c => gan(c, qt, qa)); const m = r[0]?.[0] || 0; return { ds: r.filter(x => x[0] >= m - 1).slice(0, 12).map(x => x[1]), gan: true }
}
/** ô chữ cái thay cho logo */
function logo(o) { const e = tao('span', 'logo', (o.ten || '?').trim()[0].toUpperCase()); e.style.background = MAU[bam(o.ten || '') % MAU.length][0]; if (o.logo) { const i = tao('img'); i.alt = ''; i.onerror = () => i.remove(); i.onload = () => { if (i.naturalWidth < 12) i.remove() }; i.src = o.logo; e.append(i) } return e }

return { veHinh, bia, the, nghieng, luoi, sanKhau, mieng, chonMot, phongGhe, bangChon, trangPhim, mayChieu, tamTap, manCho, timTen, logo, tao, net, hinh, nut, nutTron, gio, conLai, soViet, moDai, gonDai, trongDai, themDai, deSo }
})()
const M_chu = (() => {
// Đọc chữ trên trang phim: gọt tên, nhận ra trang nhà với trang bày nhiều phim. Y như Chu.swift của app iPhone, sửa bên này thì xem lại bên kia
const gopChu = s => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim()
const boDauChu = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
/** hai link chỉ khác khúc sau dấu # với dấu / cuối là một */
const gon = u => { const s = String(u || '').split('#')[0]; return s.endsWith('/') ? s.slice(0, -1) : s }
const RAO = /[\[(]?(?<![\p{L}\d])(?:việt ?sub|vietsub|thuyết minh|lồng tiếng|phụ đề|full ?hd|fhd|hd|1080p|720p|xem online|online|trọn bộ|miễn phí|chất lượng cao|xem phim|xem video)(?![\p{L}\d])[\])]?/giu
/** bỏ tên trang với mấy chữ rao: 'Xem phim X - Tập 5 [Vietsub HD] | Trang Y' còn 'X - Tập 5' */
function gonTen(ten, web = '') {
  const c = gopChu(ten), k = s => boDauChu(s).replace(/[^\p{L}\d]+/gu, ''), w = k(web), r = []
  c.replace(/\s+[|»–—-]\s+|\s*\|\s*/g, '\u0001').split('\u0001').forEach((y, i) => {
    const x = y.trim(), m = k(x); if (i > 0 && (w && m && (w.includes(m) || m.includes(w)) || /\.(?:com|net|vn|tv|org|xyz)(?![\p{L}\d])|^#?shorts?(?: video)?$/iu.test(x))) return
    const z = gopChu(x.replace(RAO, ' ')).replace(/^[\s–|+,/&:-]+|[\s–|+,/&:-]+$/g, ''); if (z.length > 1) r.push(z)
  })
  let s = r.length ? r.join(' - ') : c; s = /^xem /i.test(c) ? s.replace(/^(?:xem\s+)?(?:phim|video|clip)\s+(?=\S+\s)/i, '') : s.replace(/^\[?(?:video|clip)\]?\s*[:|]\s*/i, '')
  return s.trim().slice(0, 120) || c.slice(0, 120)
}
/** tên phim, bỏ luôn khúc 'Tập 5' */
function tenPhim(ten, web) { const c = gonTen(ten, web), s = c.replace(/[\s,–-]*(?<![\p{L}\d])(?:tập|ep(?:isode)?)\s*\d+.*$/iu, '').replace(/^xem\s+(?:phim\s+)?/i, '').trim(); return s || c }
/** lời giới thiệu trang nào cũng mở đầu bằng 'Xem phim X Vietsub, ...': bỏ khúc đó */
function gioiThieu(c, ten) {
  const s = gopChu(c), m = ten ? new RegExp('^\\s*(?:xem\\s+(?:phim\\s+)?)?(?:' + ten.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')?(?:\\s*(?:vietsub|việt sub|thuyết minh|lồng tiếng|full hd|hd|mới nhất|tập\\s*\\d+(?!\\d)|,|\\||-|–))*\\s*', 'iu') : null
  const r = (m ? s.replace(m, '') : s).replace(/^[\s.,;:!|–-]+/, '').trim(); return r && r[0].toUpperCase() + r.slice(1)
}
/** tên trang để vừa một nút: lấy khúc giống tên miền, không có thì khúc đầu */
function tenNgan(u, ten) {
  const g = s => boDauChu(s).replace(/[^a-z0-9]/g, ''), h = new URL(u).hostname.replace(/^www\./, '').split('.')[0], gh = g(h), ds = gopChu(ten).split(/\s+[-–|:·]\s+|\s*\|\s*/).map(s => s.trim()).filter(Boolean)
  const x = ds.find(s => g(s) === gh) || ds.find(s => g(s).length > 2 && (gh.includes(g(s)) || g(s).includes(gh))) || ds[0] || h, y = x.length <= 22 ? x : h
  return y.length > 6 && y === y.toUpperCase() && y !== y.toLowerCase() ? (y[0] + y.slice(1).toLowerCase()).replace(/3d$/, '3D') : y
}
const DS = /\/(?:the-loai|danh-sach|danh-muc|chuyen-muc|quoc-gia|category|categories|genres?|list|search|tim-kiem|tags?|browse|phim-(?:bo|le|moi|chieu-rap|hay|hoat-hinh)|moi-cap-nhat|xem-nhieu|top|trending|page|trang)(?:\/|$|\?|-?\d*\.html?|\.\w+$)/i
// '/phim' hay '/movies/page/2' là trang bày phim, còn '/phim/ten-phim' là trang của một phim (trước nhầm chỗ này: phim tên ngắn mở ra lại thấy cả trang)
const DS2 = /\/(?:tv-?)?(?:videos?|phim|movies?|films?|series|shows?|clips?)(?:-page)?(?:\/?(?:$|\?)|\/(?:page|trang)(?:\/|-|\?|$)|-?\d*\.html?(?:$|\?)|\.\w+$)/i
/** trang nhà của một web */
function laNha(u) { try { const c = new URL(u); return /^\/?(?:(?:index|home|trang-chu|vi|en)(?:\.\w+)?\/?)?$/.test(c.pathname) && !/(?:^|[?&])(?:v|id|m|p|watch|movie|film|video)=/.test(c.search) } catch { return false } }
/** trang bày nhiều phim hay trang của một phim. so: có mấy thẻ phim, choi: có khung phát, nut: có nút 'Xem phim' */
function laDs(u, so, choi, nut) { if (so <= 3) return false; const c = new URL(u), d = c.pathname; return laNha(u) || /\/(?:phim-)?(?:moi-cap-nhat|xem-nhieu)(?:[/.]|$)/i.test(d) || (DS.test(d + c.search) || DS2.test(d + c.search)) && !/\/[^/]*\w+-\w+-\w+-\w+[^/]*\/?$/.test(d) || !choi && !nut && so > 8 }
/** nhiều phim chung một tấm hình thì đó là hình tạm của trang, không phải bìa: bỏ đi để mình tự vẽ */
function boBia(ds) {
  const n = new Map(); for (const x of ds) if (x.bia) n.set(x.bia, (n.get(x.bia) || 0) + 1)
  const tam = new Set([...n].filter(([h, c]) => c > 7 || c > 3 && c * 5 >= ds.length || c > 1 && /(?:placeholder|default|no[-_]?(?:image|img|photo|poster)|blank|loading|lazy|spinner|fallback)[^/]*$/i.test(h)).map(x => x[0])); if (tam.size) for (const x of ds) if (tam.has(x.bia)) x.bia = ''; return ds
}
/** [chữ, hình, link] thành phim */
const thanhPhim = d => boBia((d || []).filter(x => x && x[0] && x[2]).map(([ten, bia, link]) => ({ ten, bia: bia || '', link })))
/** chữ nhìn thấy trong trang thành phim với từng tập. Trang có hai danh sách thì vietsub là chính, thuyết minh ghi riêng */
function tuTrang(x) {
  const r = { ten: tenPhim(x.ten, x.web), bia: x.anh || '', tap: new Map(), tm: new Map(), vip: [], dang: 0 }, vs = new Map(); r.loi = gioiThieu(x.mo, r.ten)
  for (const [k, n, u] of x.ban || []) { const m = k === 'tm' ? r.tm : vs; if (!m.has(n)) m.set(n, u) }
  if (r.tm.size && vs.size) r.tap = vs; else for (const [n, u] of x.tap || []) if (!r.tap.has(n)) r.tap.set(n, u)
  for (const [n, u] of r.tm) if (!r.tap.has(n)) r.tap.set(n, u)
  if (r.tap.size < 2) { r.tap = new Map(); r.tm = new Map() } r.dang = (x.tap || []).find(t => t[2])?.[0] || 0; r.vip = [...new Set(x.vip || [])].filter(n => r.tap.has(n)).sort((a, b) => a - b); return r
}

return { gonTen, tenPhim, gioiThieu, tenNgan, laNha, laDs, boBia, tuTrang, gon, thanhPhim }
})()
const M_bai = (() => {
// Tự nhận ra đoạn mở đầu của từng phim. Lúc phim chạy, khung phim gửi qua mỗi phần tư giây một dấu vân của hình: 64 ô sáng tối, đã cắt mép trên với mép dưới nên chữ của đài với phụ đề không dính vào.
// Hai tập của một phim có đoạn nào giống nhau từ 20 giây trở lên thì đó là đoạn mở đầu. Từ tập sau, vừa gặp là qua tới gần cuối đoạn, rồi soi lại hình ở đó: đúng thì xem tiếp, tập nào mở đầu kiểu khác thì về lại chỗ cũ.
// Chỉ cất dấu vân, không cất hình nào, tất cả nằm trong trình duyệt của người xem
const HET = 480          // chỉ nhìn tám phút đầu tập
const O = 4, SO = HET * O, KHAC = 16, LECH = 150 * O          // O: mấy ô một giây · KHAC: khác chừng này bit là đã đổi cảnh
/** hai dấu vân lệch nhau mấy bit thì được mấy điểm. Đo trên sáu tập phim thật: cùng một hình thì chín phần mười lệch dưới 16 bit, hai hình khác nhau thì chín phần mười lệch từ 20 bit trở lên */
const DIEM = Float32Array.from({ length: 65 }, (_, d) => d < 11 ? 1 : d < 13 ? .8 : d < 15 ? .45 : d < 17 ? .1 : d < 19 ? -.15 : d < 21 ? -.35 : d < 23 ? -.7 : -1)

const bit = x => { x -= x >>> 1 & 0x55555555; x = (x & 0x33333333) + (x >>> 2 & 0x33333333); return Math.imul(x + (x >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24 }
const ma = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s) }
const giai = s => Uint8Array.from(atob(s), c => c.charCodeAt(0))

/** một dãy dấu vân, mỗi ô là một phần tư giây. c: 0 chưa xem tới, 1 có hình, 2 màn đen hay màn trơn */
class Van {
  constructor(n = SO) { this.n = n; this.h = new Uint32Array(n); this.l = new Uint32Array(n); this.c = new Uint8Array(n) }
  dat(o, h, l) { if (o < 0 || o >= this.n) return; if (h == null) { if (!this.c[o]) this.c[o] = 2 } else { this.h[o] = h; this.l[o] = l; this.c[o] = 1 } }
  cat(a, b) { const v = new Van(b - a); v.h.set(this.h.subarray(a, b)); v.l.set(this.l.subarray(a, b)); v.c.set(this.c.subarray(a, b)); return v }
  xa(i, v, j) { return bit(this.h[i] ^ v.h[j]) + bit(this.l[i] ^ v.l[j]) }
  /** hình ở ô i có giống hình của v quanh ô j không: 1 là giống hẳn, 0 là không biết, dưới 0 là khác. Nhìn cả hai ô bên cạnh vì hai lần xem ít khi nhìn trúng cùng một khung hình */
  khop(i, v, j) {
    const a = this.c[i]; if (!a) return 0; let xa = 99, sang = false, toi = false
    for (let k = j, b = 0; b < 3; k = b++ ? j + 1 : j - 1) { const c = k >= 0 && k < v.n ? v.c[k] : 0; if (c === 2) toi = true; else if (c) { sang = true; if (a === 1) { const x = this.xa(i, v, k); if (x < xa) xa = x; if (xa < 11) return 1 } } }
    return a === 2 ? (sang && !toi ? -.4 : 0) : sang ? DIEM[xa] : toi ? -.4 : 0
  }
  ra() { return { h: ma(new Uint8Array(this.h.buffer)), l: ma(new Uint8Array(this.l.buffer)), c: ma(this.c) } }
  static tu(o) { const c = giai(o.c), v = new Van(c.length); v.h = new Uint32Array(giai(o.h).buffer); v.l = new Uint32Array(giai(o.l).buffer); v.c = c; if (v.h.length !== v.n || v.l.length !== v.n) throw 0; return v }
}

/** đoạn dài nhất giống nhau giữa hai dãy: { a, b, lech } tính bằng ô của x. toi: x mới xem tới ô này. cho: phải thấy thêm chừng này ô khác nhau rồi mới tin là đoạn đã dứt */
function timBai(x, y, toi = SO, cho = 0) {
  let hay = null
  for (let d = -LECH; d <= LECH; d++) {
    let s = 0, tu = 0, giong = 0, so = 0, doi = 0, truoc = -1
    for (let i = Math.max(0, -d), het = Math.min(x.n, y.n - d, toi); i < het; i++) {
      const k = x.khop(i, y, i + d); if (!k) continue; s += k; so++
      if (s <= 0) { s = 0; tu = i + 1; giong = so = doi = 0; truoc = -1; continue }
      if (k > .4) { giong++; if (truoc >= 0 && x.xa(i, x, truoc) >= KHAC) doi++; truoc = i; if (s > (hay?.s || 0) && giong >= .6 * so && doi > 4 && i - tu >= 20 * O && i - tu <= 240 * O) hay = { s, a: tu, b: i + 1, lech: d } }
    }
  }
  if (!hay) return null
  // khúc giữa có lúc hai tập chỉ giống lưa thưa: chừng nào tám giây kế còn giống được bốn phần mười thì vẫn là đoạn đó
  const noi = (tu, den) => { let g = 0, so = 0, xa = -1; for (let i = tu; i !== den; i += den > tu ? 1 : -1) { if (i < 0 || i >= Math.min(x.n, toi)) break; const k = x.khop(i, y, i + hay.lech); if (k) so++; if (k > .4) { g += k > .9 ? 1 : .5; xa = i } } return g > 6 && g >= .4 * so ? xa : -1 }
  for (let i; (i = noi(hay.b, hay.b + 8 * O)) >= 0;) hay.b = i + 1; for (let i; (i = noi(hay.a - 1, hay.a - 1 - 8 * O)) >= 0;) hay.a = i
  // hai đầu phải là chỗ giống thật: hai giây rưỡi ngoài cùng giống được bảy phần mười, và ô ngoài cùng cũng giống
  const chac = (tu, d) => { let g = 0, so = 0; for (let i = tu, n = 0; n < 10; n++, i += d) { const k = x.khop(i, y, i + hay.lech); if (k) so++; if (k > .4) g += k > .9 ? 1 : .5 } return so > 5 && g >= .7 * so && x.khop(tu, y, tu + hay.lech) > .4 }
  while (hay.b - hay.a > 40 && !chac(hay.b - 1, -1)) hay.b--; while (hay.b - hay.a > 40 && !chac(hay.a, 1)) hay.a++
  let khac = 0; for (let i = hay.b; i < toi && i < x.n; i++) if (x.khop(i, y, i + hay.lech)) khac++          // tập kia mới xem tới đây thôi thì chưa biết đoạn đã dứt chưa
  return hay.b <= toi - cho && khac >= .6 * cho && hay.b - hay.a >= 20 * O && hay.b - hay.a <= 240 * O ? hay : null
}

/** nhớ mặt đoạn mở đầu của một phim. so: những gì ra() đã cất lần trước. n: số tập
    xem() trả về việc phải làm: 'nhay' qua tới giây `toi` · 'xong' đã qua đúng đoạn · 've' nhầm đoạn, về lại giây `toi` · 'nut' đang ở trong đoạn, bày nút cho người xem tự bấm · 'hoc' vừa nhớ được.
    thoi: tập này khỏi nhìn nữa. truot: đoạn đó đã nhận nhầm mấy lần */
class NhinBai {
  constructor(n, so) {
    this.n = n; this.tat = !!so?.tat; this.nay = new Van(); this.dem = 0; this.cuoi = -1; this.toi = 0; this.vuaTua = -1e9; this.kiem = null; this.qua = new Set(); this.lanHoc = 0; this.nho = null; this.cu = []; this.bai = []; this.thoi = false
    try { this.cu = (so?.tap || []).map(t => ({ n: t.n, v: Van.tu(t.v) })); this.bai = (so?.bai || []).map(b => ({ v: Van.tu(b.v), truot: b.truot || 0 })) } catch { this.cu = []; this.bai = [] }
    const i = this.cu.findIndex(t => t.n === n); if (i >= 0) this.nay = this.cu.splice(i, 1)[0].v; this.truoc = this.cu.at(-1)?.v
  }
  get co() { return this.bai.length > 0 }
  ra() { return { bai: this.bai.map(b => ({ v: b.v.ra(), truot: b.truot })), tap: [...this.cu, ...this.dem > 80 ? [{ n: this.n, v: this.nay }] : []].slice(-2).map(t => ({ n: t.n, v: t.v.ra() })), tat: this.tat || undefined } }
  /** chỗ đáp xuống: ba giây cuối đoạn còn hình rõ để soi lại */
  dap(v) { return v.dap_ ??= (() => { for (let i = v.n - 11; i > v.n - 16 * O && i > 0; i--) { let k = 0; for (let j = i; j < i + 11; j++) k += v.c[j] === 1; if (k > 7) return i } return Math.max(0, v.n - 3 * O) })() }
  xem(t, h, l, dai = 1e9) {
    if (!(t < HET) || this.thoi) return null; const o = Math.floor(t * O + .5); if (this.cuoi < 0 ? t > 5 : t < this.cuoi - .6 || t > this.cuoi + 3.5) { this.vuaTua = o; if (this.kiem && Math.abs(t - this.kiem.g) > 9) this.kiem = null }
    if (this.nay.c[o] !== 1 && h != null) this.dem++; this.cuoi = t; this.toi = Math.max(this.toi, o); this.nay.dat(o, h, l); if (this.kiem) return this.soi(t, o)
    if (h != null) for (let i = this.bai.length - 1; i >= 0; i--) {
      const b = this.bai[i], v = b.v, p = this.qua.has(i) ? -1 : this.viTri(o, v, b.truot); if (p < 0) continue; const den = t + (this.dap(v) - p) / O, het = t + (v.n - p) / O; if (het > dai - 60 || den < t + 12 || den > HET - 8) continue; this.qua.add(i)
      if (this.tat || p > 14 * O && this.vuaTua > o - p - 2 * O) { this.thoi = true; return { viec: 'nut', toi: het - .5 } }          // tự kéo vào giữa đoạn, hay đã bảo đừng tự qua: chỉ bày nút
      this.kiem = { i, tu: t, mong: this.dap(v), g: den, so: [], het: 0 }; return { viec: 'nhay', toi: den, tu: Math.max(0, t - p / O) }
    }
    if (this.truoc && !this.nho && o - this.lanHoc >= 10 * O) { this.lanHoc = o; return this.hoc(dai) } return null
  }
  /** tìm đoạn chung với tập trước, phải thấy thêm hai mươi giây khác nhau mới tin là đoạn đã dứt */
  hoc(dai) {
    const y = this.truoc, r = timBai(this.nay, y, this.toi + 1, 20 * O); if (!r || r.b / O > dai - 60) return null; const a = r.a + r.lech, b = r.b + r.lech, v = y.cat(a, b); this.nho = r; this.thoi = true
    this.bai = [...this.bai.filter(x => !timBai(x.v, v)), { v, truot: 0 }].slice(-4); return { viec: 'hoc', dai: (b - a) / O }
  }
  /** mấy giây vừa rồi có nằm trong đoạn không, nằm ở ô nào. Nhạc cắt cảnh nhanh thì ba giây là đủ, cảnh chậm thì chờ tới tám giây: phải thấy hai lần đổi cảnh trùng nhau.
      Đoạn nằm ngay đầu tập thì hơn một giây là tin. Đoạn từng nhầm thì phải thấy sáu giây */
  viTri(o, v, truot) {
    let hay = -1, diem = 0; const it = truot ? 24 : 12
    for (let p = 3; p < v.n; p++) {
      const gan = !truot && o < 12 * O && Math.abs(o - p) <= 1.5 * O, k = Math.min(33, p + 1, o + 1); let g = 0, so = 0, doi = 0, truoc = -1
      for (let q = 0; q < k; q++) {          // so: mấy ô có hình ở cả hai bên. Xem nhanh gấp đôi thì phân nửa số ô để trống
        const m = this.nay.khop(o - q, v, p - q); if (m) so++; g += m; if (m > .4) { if (truoc >= 0 && this.nay.xa(o - q, this.nay, truoc) >= KHAC) doi++; truoc = o - q }
        if (so > 3 && g < .35 * so) break; if (gan && q > 3 && q < 9 && so === 5 && g >= 3.6 && g > diem) { diem = g; hay = p } if (q >= it && so > (truot ? 13 : 9) && doi > 1 && g >= .75 * so && g > diem) { diem = g; hay = p }
      }
    }
    return hay
  }
  /** vừa qua tới gần cuối đoạn: hình ở đây có đúng là cuối đoạn không */
  soi(t, o) {
    const k = this.kiem, b = this.bai[k.i], v = b.v, moc = Math.round(k.g * O); if (t < k.g - 1.6) return null; k.dau ??= t; if (this.nay.c[o] === 1 && k.so.at(-1) !== o) k.so.push(o); let hay = 0, le = 0; const trong = k.so.filter(x => k.mong + x - moc < v.n), so = trong.length          // hình sau khi đoạn đã hết thì không nói lên được gì
    for (let d = -7 * O; d <= 7 * O; d++) { let g = 0; for (const x of trong) g += this.nay.khop(x, v, k.mong + d + x - moc); if (g > hay || g === hay && Math.abs(d) < Math.abs(le)) { hay = g; le = d } }
    if (so > 4 && hay >= .65 * so) { this.kiem = null; b.truot = 0; const con = (v.n - k.mong - le - o + moc) / O; this.thoi = true; return { viec: 'xong', toi: t + Math.max(0, con - .5), con } }
    if (so > 6 && hay < .2 * so || t > k.dau + 4.2) {
      this.kiem = null; if (so < 3 || hay >= .45 * so) { this.thoi = true; return { viec: 'xong', toi: t, con: 0 } }          // máy bận nên nhìn được có mấy hình: không có gì chống lại thì tin chỗ đã nhận ra lúc đầu
      if (++b.truot > 2) this.bai.splice(k.i, 1); this.qua = new Set(this.bai.keys()); return { viec: 've', toi: k.tu }          // nhầm ba lần thì bỏ, nhìn lại từ đầu
    }
    return null
  }
}

return { Van, timBai, NhinBai, HET }
})()
/* Rạp: phòng chiếu. Chạy trên chính trang phim, trong trình duyệt của người xem.
   Trang phim nằm trong khung ở dưới và không nhận cú bấm nào: quảng cáo không hiện, không bật cửa sổ. Mặt mũi dùng chung với trang Rạp (chung.js, chung.css) */
const { doc: docLink, linkTap } = M_link
const { denTuTen, SAN, bam } = M_mau
const { tao, nut, nutTron, hinh, the, nghieng, luoi, sanKhau, trangPhim, tamTap, mayChieu, manCho, bangChon, timTen, logo, conLai, soViet, gonDai, trongDai, themDai, deSo } = M_chung
const { gon, tenNgan, laNha, laDs, thanhPhim, tuTrang } = M_chu
const { NhinBai } = M_bai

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
  for (const [ten, weight, b] of [["Archivo Hep", "900", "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"]]) { try { document.fonts.add(new FontFace(ten, Uint8Array.from(atob(b), c => c.charCodeAt(0)), { weight })) } catch { } }
  try { CSS.registerProperty({ name: '--den', syntax: '<color>', inherits: true, initialValue: SAN }) } catch { }
  const S = nha.attachShadow({ mode: 'open' }), kieu = new CSSStyleSheet(); kieu.replaceSync(".rap {\n--nen: #07090c; --tam: #14171f; --vien: rgb(255 255 255 / .1); --phu: #99a3b5; --nut: #f5f7fb; --tren: #080a0e; --den: #c7dbff; --tim: #ff4d64;\n--sat: 4px; --nho: 8px; --vua: 12px; --kho: 18px; --to: 28px; --xa: 44px; --le: clamp(18px, 4vw, 60px);\n--bo-nho: 8px; --bo: 14px; --bo-to: 28px;\n--cong: cubic-bezier(.2, .72, .25, 1); --lo: linear(0, .11 6%, .44 15%, .79 26%, .98 37%, 1.05 48%, 1.045 58%, 1.01 76%, 1);\ncolor-scheme: dark; color: #fff; background: var(--nen); transition: --den .7s ease-in-out;\nfont: 400 16px/1.45 system-ui, -apple-system, \"SF Pro Text\", \"Segoe UI Variable\", \"Segoe UI\", Roboto, sans-serif; -webkit-font-smoothing: antialiased; -webkit-tap-highlight-color: transparent;\n}\n.rap *, .rap *::before, .rap *::after { box-sizing: border-box }\n.rap :where(h1, h2, h3, p, ol, ul, button, input) { margin: 0; padding: 0 }\n.rap :where(button, input) { font: inherit; color: inherit; background: none; border: 0; border-radius: 0 }\n.rap button { cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none }\n.rap [hidden] { display: none !important }\n.rap svg { display: block; flex: none; width: 22px; height: 22px; fill: currentColor }\n.rap svg.net { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round }\n.rap :focus-visible { outline: 2.5px solid #fff; outline-offset: 3px }\n.rap .an { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }\n.rap h2 { font-size: 22px; line-height: 1.2; font-weight: 700; letter-spacing: -.018em }\n.rap h2 small { margin-left: 8px; font-size: 16px; font-weight: 500; letter-spacing: 0; color: var(--phu); font-variant-numeric: tabular-nums }\n.phu { color: var(--phu) }\n.kinh { position: relative; background: rgb(22 26 34 / .5); -webkit-backdrop-filter: blur(22px) saturate(1.7); backdrop-filter: blur(22px) saturate(1.7); box-shadow: 0 8px 30px rgb(0 0 0 / .28) }\n.kinh::after { content: \"\"; position: absolute; inset: 0; border-radius: inherit; padding: 1px; background: linear-gradient(170deg, rgb(255 255 255 / .36), rgb(255 255 255 / .07) 38%, rgb(255 255 255 / .05) 70%, rgb(255 255 255 / .18)); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); pointer-events: none }\n.chinh, .phu-nut { display: inline-flex; align-items: center; justify-content: center; gap: 9px; height: 52px; padding: 0 24px; border-radius: 26px; font-weight: 600; white-space: nowrap; text-decoration: none; transition: scale .32s var(--cong), background .2s, filter .2s }\n.chinh { position: relative; overflow: hidden; background: var(--nut); color: var(--tren) }\n.chinh svg { width: 19px; height: 19px }\n.chinh small { font-size: 14px; font-weight: 500; opacity: .62; margin-left: 6px }\n.chinh i { position: absolute; left: 0; bottom: 0; height: 4px; background: color-mix(in oklab, var(--den), #000 42%) }\n.chinh.day { width: 100%; height: 60px; border-radius: 30px; justify-content: flex-start }\n.chinh.day small { margin-left: auto }\n.tron { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; transition: scale .32s var(--cong), background .2s }\n.tron.be { width: 46px; height: 46px }\n.tron[aria-pressed=true] svg { color: var(--tim); fill: var(--tim); stroke: var(--tim) }\n.rap a.phu-nut { color: inherit }\n.rap :is(.chinh, .phu-nut, .tron):active { scale: .955 }\n@media (hover: hover) { .rap .chinh:hover { background: #fff } .rap .kinh:is(.tron, .phu-nut):hover { background: rgb(66 74 92 / .62) } }\n.rap :is(.tron, .chinh, .phu-nut):disabled { opacity: .35; cursor: default }\n.chon-mot { display: inline-flex; position: relative; padding: 4px; border-radius: 22px; background: rgb(255 255 255 / .07) }\n.chon-mot button { position: relative; z-index: 1; height: 36px; padding: 0 16px; border-radius: 18px; font-size: 15px; font-weight: 600; color: var(--phu); transition: color .3s }\n.chon-mot button[aria-pressed=true] { color: #fff }\n.chon-mot .mieng { position: absolute; z-index: 0; top: 4px; bottom: 4px; left: 0; border-radius: 18px; background: rgb(255 255 255 / .15); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .2); transition: translate .46s var(--lo), width .46s var(--lo) }\n.bia { position: relative; display: block; aspect-ratio: 2 / 3; border-radius: var(--bo); overflow: hidden; background: var(--tam); container-type: size }\n.bia > :is(img, svg) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover }\n.bia > b { position: absolute; inset: auto 7cqw 7cqw; font: 900 var(--co, 15cqw)/1.12 \"Archivo Hep\", \"Arial Narrow\", system-ui, sans-serif; text-transform: uppercase; word-spacing: .05em; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 6; overflow: hidden; overflow-wrap: anywhere; padding-top: .22em }          \n.bia > u { position: absolute; left: 8px; right: 8px; bottom: 8px; height: 4px; border-radius: 2px; background: rgb(0 0 0 / .5); overflow: hidden }\n.bia > u i { display: block; height: 100%; border-radius: 2px; background: #fff }\n.bia::after { content: \"\"; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgb(255 255 255 / .09) }\n.luoi { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(168px, 29vw), 1fr)); gap: 26px 18px }\n.the { display: block; min-width: 0; text-align: left; align-self: start }\n.the .bia { transform: perspective(760px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) scale(var(--rs, 1)); transition: transform .42s var(--cong), box-shadow .42s var(--cong) }\n.the .bia::before { content: \"\"; position: absolute; z-index: 1; inset: 0; background: radial-gradient(circle at var(--mx, 50%) var(--my, 0%), rgb(255 255 255 / .34), transparent 52%); opacity: 0; transition: opacity .42s; pointer-events: none }\n.the.cam { z-index: 2; position: relative }\n.the.cam .bia { --rs: 1.06; box-shadow: 0 24px 44px -12px rgb(0 0 0 / .8); transition: transform .12s linear, box-shadow .42s var(--cong) }\n.the.cam .bia::before { opacity: 1 }\n.the:active .bia { --rs: .97 }\n.the .ten { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; margin-top: 10px; font-size: 15px; line-height: 1.32; font-weight: 600 }\n.the .phu { display: block; margin-top: 2px; font-size: 13px }\n.bia > .lot { position: absolute; inset: -14%; background: center / cover; filter: blur(16px) brightness(.62) saturate(1.3) }\n.bia > img.ngang { object-fit: contain }\n.bang-chon { position: fixed; inset: auto; margin: 0; border: 0; padding: 7px; min-width: 210px; width: max-content; height: auto; overflow: visible; color: #fff; border-radius: 22px; background: rgb(24 28 37 / .72); transition: opacity .2s, scale .38s var(--lo), display .25s allow-discrete, overlay .25s allow-discrete; opacity: 0; scale: .82 }\n.bang-chon:popover-open { opacity: 1; scale: 1 }\n@starting-style { .bang-chon:popover-open { opacity: 0; scale: .82 } }\n.bang-chon button { position: relative; z-index: 1; display: flex; align-items: center; gap: 13px; width: 100%; height: 48px; padding: 0 18px 0 13px; border-radius: 15px; font-weight: 500; white-space: nowrap; text-align: left }\n.bang-chon button:is(:hover, :focus-visible) { background: rgb(255 255 255 / .12); outline: 0 }\n.bang-chon .bo { color: #ff8b98 }\n.san-khau { position: absolute; inset: 0 0 auto; height: min(94svh, 900px); overflow: hidden; pointer-events: none; mask: linear-gradient(#000 46%, rgb(0 0 0 / .92) 56%, rgb(0 0 0 / .72) 66%, rgb(0 0 0 / .42) 77%, rgb(0 0 0 / .14) 89%, transparent) }\n.san-khau > div { position: absolute; inset: 0; opacity: 0; transition: opacity .8s var(--cong) }\n.san-khau > div.hien { opacity: 1 }\n.san-khau .mo { position: absolute; inset: -90px; background: center 24% / cover; filter: blur(58px) saturate(1.45) brightness(.62) }\n.san-khau .tranh { position: absolute; top: 0; bottom: 0; right: 0; width: 74%; mask: linear-gradient(90deg, transparent, rgb(0 0 0 / .1) 12%, rgb(0 0 0 / .5) 28%, #000 46%) }\n.san-khau .doc .tranh { right: 2%; width: min(54%, 780px); mask: linear-gradient(90deg, transparent, rgb(0 0 0 / .05) 8%, rgb(0 0 0 / .22) 18%, rgb(0 0 0 / .54) 29%, rgb(0 0 0 / .84) 40%, #000 50%, #000 80%, rgb(0 0 0 / .6) 90%, transparent) }\n.san-khau.trai .doc .tranh { right: auto; left: 0; mask: linear-gradient(90deg, #000 58%, rgb(0 0 0 / .62) 76%, rgb(0 0 0 / .16) 90%, transparent) }\n.san-khau.trai .tranh { right: auto; left: 0; mask: linear-gradient(270deg, transparent, rgb(0 0 0 / .1) 12%, rgb(0 0 0 / .5) 28%, #000 46%) }\n.san-khau .tranh :is(img, svg) { width: 100%; height: 100%; object-fit: cover; object-position: 50% 16% }\n.san-khau::after { content: \"\"; position: absolute; inset: 0; background: linear-gradient(78deg, rgb(7 9 12 / .84), rgb(7 9 12 / .46) 34%, transparent 60%), linear-gradient(rgb(7 9 12 / .5), transparent 20%), linear-gradient(transparent 48%, rgb(7 9 12 / .55)) }\n.san-khau.trai::after { background: linear-gradient(rgb(7 9 12 / .55), transparent 18%), linear-gradient(transparent 44%, rgb(7 9 12 / .82) 86%), linear-gradient(90deg, transparent 34%, rgb(7 9 12 / .55)) }\n.phong-ghe { position: relative }\n.phong-ghe .manh { position: absolute; left: -4%; top: -14px; width: 108%; height: calc(100% + 30px); overflow: visible; pointer-events: none }\n.ghe-hop { position: relative; margin-top: 40px }\n.ghe-hop.qua .ghe { animation: ghe-vao .42s var(--cong) calc(var(--tre) * 1ms) backwards }\n@keyframes ghe-vao { from { opacity: 0; scale: .7 } }\n.ghe { position: absolute; left: var(--x); top: var(--y); width: var(--w); height: var(--h); rotate: var(--g); --mat: linear-gradient(rgb(255 255 255 / .18), rgb(255 255 255 / .075)); --nem: linear-gradient(#4d4d4d, #2b2b2b); color: rgb(255 255 255 / .86); transition: translate .3s var(--lo), scale .3s var(--lo) }\n.ghe::before { content: \"\"; position: absolute; inset: 0 1.5px 5px; border-radius: 10px 10px 5px 5px; background: var(--mat); box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), inset 0 0 0 .8px rgb(255 255 255 / .06) }\n.ghe::after { content: \"\"; position: absolute; left: 0; right: 0; bottom: 0; height: 9px; border-radius: 5px; background: var(--nem) }\n.ghe b { position: absolute; inset: 0 0 7px; display: grid; place-content: center; justify-items: center; gap: 4px; font-size: 14px; font-weight: 600; line-height: 1; font-variant-numeric: tabular-nums }\n.ghe b svg { width: 9px; height: 9px; opacity: .8 }\n.ghe b u { width: 22px; height: 2.5px; border-radius: 2px; background: color-mix(in srgb, currentColor 25%, transparent); overflow: hidden }\n.ghe b u i { display: block; height: 100%; background: currentColor }\n.ghe.xem { --mat: linear-gradient(color-mix(in oklab, var(--den), #07090c 46%), color-mix(in oklab, var(--den), #07090c 68%)); --nem: linear-gradient(color-mix(in oklab, var(--den), #07090c 30%), color-mix(in oklab, var(--den), #07090c 56%)); color: #fff }\n.ghe.nay { --mat: var(--nut); --nem: #ccc; color: var(--tren); z-index: 1; filter: drop-shadow(0 0 11px color-mix(in srgb, var(--den) 75%, transparent)) }\n.ghe.nay b { font-weight: 800 }\n.ghe.khac { --mat: transparent; --nem: transparent; color: rgb(255 255 255 / .5) }\n.ghe.khac::before, .ghe.khac::after { box-shadow: inset 0 0 0 1px rgb(255 255 255 / .3) }\n.ghe.chua { --mat: rgb(255 255 255 / .03); --nem: rgb(255 255 255 / .045) }\n.trong-ghe .ghe.chua { --mat: linear-gradient(rgb(199 219 255 / calc(.15 - var(--hang) * .024)), rgb(199 219 255 / calc(.06 - var(--hang) * .009))); --nem: rgb(199 219 255 / calc(.13 - var(--hang) * .02)) }\n.trong-ghe .ghe.chua::before { box-shadow: inset 0 1px 0 rgb(199 219 255 / calc(.34 - var(--hang) * .06)) }\n.ghe.chua::before { box-shadow: none }\n.ghe s { position: absolute; z-index: 2; right: -2px; top: -3px; width: 10px; height: 10px; border-radius: 50%; background: var(--den); box-shadow: 0 0 0 2px var(--nen) }\n@media (hover: hover) { button.ghe:hover { translate: 0 -5px; z-index: 3 } }\nbutton.ghe:active { scale: .93 }\n.noi { position: absolute; z-index: 9; left: var(--nx); top: var(--ny); translate: -50% calc(-100% - 12px); padding: 8px 14px; border-radius: var(--bo); background: var(--nut); color: var(--tren); text-align: center; white-space: nowrap; font-weight: 600; line-height: 1.25; pointer-events: none; opacity: 0; scale: .7; transform-origin: 50% 120%; transition: opacity .16s, scale .34s var(--lo) }\n.noi.hien { opacity: 1; scale: 1 }\n.noi small { display: block; font-size: 12px; font-weight: 500; opacity: .66 }\n.so-do { display: flex; gap: 2px; margin: 16px -8px 0; overflow-x: auto; scrollbar-width: none; position: relative }\n.so-do button { position: relative; z-index: 1; flex: none; display: grid; justify-items: center; gap: 7px; padding: 10px 9px 8px; border-radius: var(--bo); font-size: 11.5px; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--phu) }\n.so-do button[aria-pressed=true] { color: #fff }\n.so-do svg { width: 48px; height: 22px }\n.so-do .mieng { position: absolute; top: 0; bottom: 0; left: 0; border-radius: var(--bo); background: rgb(255 255 255 / .09); box-shadow: inset 0 1px 0 rgb(255 255 255 / .28), inset 0 0 0 .8px rgb(255 255 255 / .1); transition: translate .46s var(--lo), width .46s var(--lo) }\n.trang-phim { position: absolute; isolation: isolate; inset: 0; overflow: hidden auto; background: var(--nen); scrollbar-width: none }\n.trang-phim .san-khau { position: fixed; height: 100% }\n.thanh-tren { position: sticky; z-index: 4; top: 0; display: flex; align-items: center; gap: 12px; height: 94px; padding: 0 var(--le); pointer-events: none }\n.thanh-tren > * { pointer-events: auto }\n.gian { flex: 1; pointer-events: none !important }\n.trang-phim .cot { position: relative; display: flex; flex-direction: column; justify-content: safe center; width: min(660px, 56%); min-height: calc(100% - 94px); margin-left: auto; padding: 0 var(--le) 40px 0 }\n.trang-phim h1 { font-size: clamp(34px, 4.1vw, 60px); line-height: 1.04; font-weight: 800; letter-spacing: -.035em; text-wrap: balance; overflow-wrap: anywhere }\n.trang-phim h1.dai { font-size: clamp(28px, 2.9vw, 42px); line-height: 1.08 }\n.trang-phim .so-tap { margin-top: 10px }\n.trang-phim .loi { margin-top: 12px; max-width: 58ch; color: rgb(255 255 255 / .74); display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden }\n.trang-phim .dau-tap { margin: 24px 0 18px }\n.trang-phim .chinh { margin-top: 22px; flex: none }\n.may { position: absolute; isolation: isolate; inset: 0; background: #000; color: #fff; overflow: hidden }\n.may .khung, .may .lop { position: absolute; inset: 0 }\n.may .khung { isolation: isolate }\n.may .khung > * { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; background: #000 }\n.may .khung > .an-khung { opacity: 0; z-index: -1 }\n.may.nghi { cursor: none }\n.may :is(.tren, .giua, .duoi, .bong) { transition: opacity .32s var(--cong) }\n.may.nghi :is(.tren, .giua, .duoi, .bong) { opacity: 0; pointer-events: none }\n.may.nghi :is(.tren, .giua, .duoi) * { pointer-events: none }\n.may .bong { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(rgb(0 0 0 / .62), transparent 22%), linear-gradient(transparent 58%, rgb(0 0 0 / .84)) }\n.may .tren { position: absolute; left: var(--le); right: var(--le); top: 24px; display: flex; align-items: center; gap: 12px; pointer-events: none }\n.may .tren > * { pointer-events: auto }\n.may .gian { flex: 1; pointer-events: none }\n.may .giua { position: absolute; left: 50%; top: 50%; translate: -50% -50%; display: flex; align-items: center; gap: clamp(28px, 7vw, 96px) }\n.may .giua button { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; filter: drop-shadow(0 2px 14px rgb(0 0 0 / .5)); transition: scale .32s var(--cong) }\n.may .giua button:active { scale: .88 }\n.may .giua svg { width: 38px; height: 38px }\n.may .giua .phat { width: 92px; height: 92px }\n.may .giua .phat svg { width: 62px; height: 62px }\n.may .muoi { position: relative }\n.may .muoi::after { content: \"10\"; position: absolute; inset: 0; display: grid; place-items: center; padding-top: 4px; font-size: 11.5px; font-weight: 700 }\n.may .toi svg { scale: -1 1 }\n.may .duoi { position: absolute; left: var(--le); right: var(--le); bottom: 26px }\n.may .hang-ten { display: flex; align-items: flex-end; gap: 12px }\n.may .hang-ten div { flex: 1; min-width: 0 }\n.may .hang-ten strong { display: block; font-size: 26px; line-height: 1.2; font-weight: 750; letter-spacing: -.02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis }\n.may .hang-ten span { display: block; margin-top: 2px; font-size: 15px; color: rgb(255 255 255 / .74); white-space: nowrap; overflow: hidden; text-overflow: ellipsis }\n.may .hang-keo { display: flex; align-items: center; gap: 16px; margin: 12px 0 14px; font-size: 14px; font-weight: 500; font-variant-numeric: tabular-nums }\n.may .hang-nut { display: flex; align-items: center; gap: 10px }\n.may .hang-nut .phu-nut { height: 46px; padding: 0 20px }\n.may .qua-dau { position: absolute; right: var(--le); bottom: 196px; height: 48px; padding: 0 20px; transition: opacity .32s var(--cong), translate .42s var(--cong), scale .32s var(--cong), background .2s }\n.may.nghi .qua-dau { translate: 0 152px }\n.may.nghi .qua-dau:not(.vua), .may.nhuong .qua-dau { opacity: 0; pointer-events: none }\n@starting-style { .may .qua-dau { opacity: 0 } }\n.may .am { display: flex; align-items: center; border-radius: 23px }\n.may .am input { width: 0; opacity: 0; transition: width .32s var(--cong), opacity .2s, margin .32s var(--cong) }\n.may .am:is(:hover, :focus-within) input { width: 96px; opacity: 1; margin-right: 18px }\n.may .quay { position: absolute; left: 50%; top: 50%; width: 92px; height: 92px; margin: -46px; border-radius: 50%; border: 4px solid rgb(255 255 255 / .2); border-top-color: #fff; opacity: 0; transition: opacity .3s; pointer-events: none }\n.may.doi .quay { opacity: 1; animation: quay 1s linear infinite }\n.may.doi .giua .phat svg { opacity: 0 }\n@keyframes quay { to { rotate: 360deg } }\n.may.nhuong .lop { display: none }\n.may.nhuong :is(.giua, .duoi, .bong) { opacity: 0; pointer-events: none }\n.may.nhuong :is(.giua, .duoi) * { pointer-events: none }\ninput[type=range] { appearance: none; -webkit-appearance: none; display: block; flex: 1; min-width: 0; height: 26px; cursor: pointer; --p: 0% }\ninput[type=range]::-webkit-slider-runnable-track { height: 5px; border-radius: 3px; background: linear-gradient(90deg, #fff var(--p), rgb(255 255 255 / .27) var(--p)); transition: height .2s var(--cong) }\ninput[type=range]::-moz-range-track { height: 5px; border-radius: 3px; background: linear-gradient(90deg, #fff var(--p), rgb(255 255 255 / .27) var(--p)) }\ninput[type=range]:is(:hover, :active)::-webkit-slider-runnable-track { height: 9px; border-radius: 5px }\ninput[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; margin-top: -6.5px; border-radius: 50%; background: #fff; box-shadow: 0 1px 8px rgb(0 0 0 / .5); scale: 0; transition: scale .24s var(--lo) }\ninput[type=range]:is(:hover, :active)::-webkit-slider-thumb { scale: 1; margin-top: -4.5px }\ninput[type=range]::-moz-range-thumb { width: 16px; height: 16px; border: 0; border-radius: 50%; background: #fff }\n.tam-tap { position: absolute; z-index: 5; top: 18px; right: 18px; bottom: 18px; width: min(580px, calc(100% - 36px)); padding: 26px 30px 24px; border-radius: var(--bo-to); display: flex; flex-direction: column; gap: 18px; overflow: auto; scrollbar-width: none; background: rgb(14 17 23 / .66); transition: translate .46s var(--cong), opacity .3s, visibility 0s .46s; translate: calc(100% + 40px) 0; visibility: hidden }\n.tam-tap.hien { translate: 0 0; visibility: visible; transition: translate .46s var(--cong), opacity .3s, visibility 0s }\n.dau-tap { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px }\n.cho { position: absolute; z-index: 3; inset: 0; display: grid; place-content: center; justify-items: center; gap: 14px; padding: 28px; text-align: center; background: var(--nen); overflow: hidden; transition: opacity .5s var(--cong), visibility 0s .5s }\n.cho.tan { opacity: 0; visibility: hidden }\n.cho:not(.tan) { transition-duration: .2s, 0s; transition-delay: 0s }\n.cho > * { position: relative }\n.cho .mo { position: absolute; inset: -90px; background: center / cover; filter: blur(60px) saturate(1.4) brightness(.4) }\n.cho .bia { width: min(210px, 32vh); box-shadow: 0 34px 80px -16px rgb(0 0 0 / .8), 0 0 90px -20px var(--den); margin-bottom: 12px }\n.cho strong { font-size: clamp(26px, 3vw, 40px); line-height: 1.12; font-weight: 800; letter-spacing: -.028em; max-width: 20ch; text-wrap: balance }\n.cho p { max-width: 46ch; color: rgb(255 255 255 / .74) }\n.cho .hang-nut { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 12px }\n.chay { display: block; width: 170px; height: 3px; margin-top: 8px; border-radius: 2px; overflow: hidden; background: rgb(255 255 255 / .16) }\n.chay::before { content: \"\"; display: block; width: 40%; height: 100%; border-radius: 2px; background: var(--den); animation: chay 1.3s cubic-bezier(.45, 0, .55, 1) infinite alternate }\n@keyframes chay { from { transform: translateX(-20%) } to { transform: translateX(170%) } }\n.dai { position: relative; display: flex; align-items: center; gap: 4px; overflow-x: auto; scrollbar-width: none; margin: 0 -10px }\n.dai button { position: relative; z-index: 1; flex: none; display: flex; align-items: center; gap: 11px; height: 50px; padding: 0 16px 0 12px; border-radius: 25px; font-weight: 600; color: rgb(255 255 255 / .72); transition: color .3s }\n.dai button[aria-pressed=true] { color: #fff }\n.dai button.cong { padding: 0 14px }\n.dai .mieng { position: absolute; top: 0; bottom: 0; left: 0; border-radius: 25px; background: rgb(255 255 255 / .11); box-shadow: inset 0 1px 0 rgb(255 255 255 / .28), inset 0 0 0 1px rgb(255 255 255 / .1); transition: translate .46s var(--lo), width .46s var(--lo) }\n.logo { position: relative; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; overflow: hidden; font-size: 14px; font-weight: 800; background: var(--tam); color: #fff }\n.logo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: #0b0d12 }\n.dau-luoi { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; margin: 18px 0 14px; color: var(--phu); font-variant-numeric: tabular-nums }\n.dau-luoi button { display: inline-flex; align-items: center; gap: 6px; height: 44px; font-weight: 500 }\n.dau-luoi button svg { width: 17px; height: 17px }\n@media (hover: hover) { .dau-luoi button:hover, .dai button:hover { color: #fff } }\n.o-tim { display: flex; align-items: center; width: min(430px, 100%); height: 52px; border-radius: 26px }\n.o-tim input { flex: 1; min-width: 0; height: 100%; padding: 0 6px 0 22px; outline: 0; font-size: 16px }\n.o-tim input::placeholder { color: #b6bfcc; opacity: 1 }\n.o-tim button { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 26px }\n.o-tim:focus-within { box-shadow: 0 0 0 2px rgb(255 255 255 / .8), 0 8px 30px rgb(0 0 0 / .4) }\n.hang-phim { position: relative; margin-top: 30px }\n.hang-phim h2 { padding: 0 var(--le) }\n.hang-ngang { display: flex; gap: 18px; overflow-x: auto; scrollbar-width: none; padding: 16px var(--le) 18px }\n.hang-ngang .the { flex: none; width: min(168px, 31vw) }\n.goi { display: flex; flex-direction: column; align-items: flex-start; gap: 18px; padding: 30px 0 60px; color: rgb(255 255 255 / .8) }\n.bao { position: fixed; inset: 26px auto auto 50%; margin: 0; border: 0; padding: 14px 20px; width: max-content; max-width: min(440px, calc(100% - 32px)); translate: -50% 0; border-radius: 20px; background: var(--nut); color: var(--tren); font-weight: 600; font-size: 15px; line-height: 1.35; opacity: 0; scale: .9; transition: opacity .25s, scale .42s var(--lo), display .3s allow-discrete, overlay .3s allow-discrete }\n.bao:popover-open { display: flex; align-items: center; gap: 16px; opacity: 1; scale: 1 }\n@starting-style { .bao:popover-open { opacity: 0; scale: .9 } }\n.bao button { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; white-space: nowrap }\n.rap .o-tim input:focus-visible { outline: 0 }\n@media (min-width: 761px) and (max-height: 900px) { .trang-phim .loi { -webkit-line-clamp: 2 } .trang-phim .cot { padding-bottom: 24px } }\n@media (max-width: 760px) {\n.hang-ngang { gap: 12px }\n.luoi { gap: 20px 12px }\n.san-khau { height: min(74svh, 640px) }\n.san-khau .doc .tranh, .san-khau .tranh, .san-khau.trai .doc .tranh, .san-khau.trai .tranh { left: 0; right: 0; width: 100%; mask: none }\n.san-khau::after, .san-khau.trai::after { background: linear-gradient(rgb(7 9 12 / .6), transparent 22%), linear-gradient(transparent 42%, rgb(7 9 12 / .82) 84%) }\n.thanh-tren { height: 76px }\n.trang-phim .san-khau { position: absolute; height: min(66svh, 560px) }\n.trang-phim .cot { width: 100%; padding: min(27svh, 230px) var(--le) calc(30px + env(safe-area-inset-bottom)); justify-content: flex-start }\n.trang-phim .chinh { order: 9; position: sticky; z-index: 3; bottom: calc(14px + env(safe-area-inset-bottom)); margin-top: 26px }\n.trang-phim .cot::after { content: ''; order: 10; flex: none; position: sticky; z-index: 2; bottom: 0; height: calc(112px + env(safe-area-inset-bottom)); margin: -96px calc(-1 * var(--le)) 0; background: linear-gradient(transparent, rgb(7 9 12 / .94) 48%); pointer-events: none }          \n.may .giua svg { width: 34px; height: 34px } .may .giua .phat svg { width: 52px; height: 52px }\n.tam-tap { top: auto; left: 0; right: 0; bottom: 0; width: 100%; max-height: 78%; padding: 22px 18px calc(18px + env(safe-area-inset-bottom)); border-radius: var(--bo-to) var(--bo-to) 0 0; translate: 0 calc(100% + 20px) }\n.may .am { display: none }\n}\n@media (prefers-reduced-motion: reduce) { .rap *, .rap *::before, .rap *::after { transition-duration: .01s !important; animation-duration: .01s !important; animation-delay: 0s !important } .chay::before { animation-duration: 3s !important } .the .bia { transform: none !important } }\n.nha { position: absolute; inset: 0; overflow: hidden }\n.kho-doc { position: absolute; inset: 0; z-index: -1; overflow: hidden; opacity: 0; pointer-events: none }\n.kho-doc iframe { position: absolute; left: 0; top: 0; width: 1280px; height: 800px; border: 0 }\n.thoat-cho { position: absolute; left: var(--le); top: 24px }\n.sanh { position: absolute; inset: 0; isolation: isolate; overflow: hidden auto; background: var(--nen); scrollbar-width: thin; scrollbar-color: #2b313c transparent }\n.sanh .san-khau { height: min(78vh, 640px); opacity: .62; transition: opacity .6s var(--cong) }\n.sanh.dang-tim .san-khau { opacity: .18 }\n.ten-trang { position: relative; display: flex; align-items: center; gap: 18px; padding: clamp(10px, 9vh, 96px) var(--le) 6px }\n.ten-trang h1 { font-size: clamp(36px, 5vw, 72px); line-height: 1.05; font-weight: 800; letter-spacing: -.04em; overflow-wrap: anywhere }\n.ten-trang .logo { width: clamp(44px, 4.6vw, 64px); height: clamp(44px, 4.6vw, 64px); border-radius: 16px; font-size: 30px }\n.sanh.dang-tim .ten-trang { padding-top: 0 }\n.kho-luoi { position: relative; padding: 22px var(--le) 80px; min-height: 60vh }\n.kho-luoi .goi { padding: 26px 0 }\n.dau-luoi .dang::after { content: \"\"; display: inline-block; width: 7px; height: 7px; margin-left: 10px; border-radius: 50%; background: var(--den); animation: tho 1.4s ease-in-out infinite alternate }\n@keyframes tho { from { opacity: .25 } }"); S.adoptedStyleSheets = [kieu]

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

})()
