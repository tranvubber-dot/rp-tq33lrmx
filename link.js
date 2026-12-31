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
export function tenTuChu(s) {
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
export function doc(chu, ten) {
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
export function linkTap(f, n) {
  if (f.loai === 'yt') return 'https://www.youtube.com/' + (f.ds ? 'watch?' + (f.v ? 'v=' + f.v + '&' : '') + 'list=' + f.ds + (f.v ? '' : '&index=' + (n || 1)) : 'watch?v=' + f.v)
  return f.truoc != null && n > 0 ? f.truoc + String(n).padStart(f.dem || 0, '0') + f.sau : f.link
}
export const tenMien = f => { try { return new URL(f.link).hostname.replace(/^(www|m)\./, '') } catch { return '' } }
