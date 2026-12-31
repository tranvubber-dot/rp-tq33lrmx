// Đọc chữ trên trang phim: gọt tên, nhận ra trang nhà với trang bày nhiều phim. Y như Chu.swift của app iPhone, sửa bên này thì xem lại bên kia
const gopChu = s => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim()
const boDauChu = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
/** hai link chỉ khác khúc sau dấu # với dấu / cuối là một */
export const gon = u => { const s = String(u || '').split('#')[0]; return s.endsWith('/') ? s.slice(0, -1) : s }
const RAO = /[\[(]?(?<![\p{L}\d])(?:việt ?sub|vietsub|thuyết minh|lồng tiếng|phụ đề|full ?hd|fhd|hd|1080p|720p|xem online|online|trọn bộ|miễn phí|chất lượng cao|xem phim|xem video)(?![\p{L}\d])[\])]?/giu
/** bỏ tên trang với mấy chữ rao: 'Xem phim X - Tập 5 [Vietsub HD] | Trang Y' còn 'X - Tập 5' */
export function gonTen(ten, web = '') {
  const c = gopChu(ten), k = s => boDauChu(s).replace(/[^\p{L}\d]+/gu, ''), w = k(web), r = []
  c.replace(/\s+[|»–—-]\s+|\s*\|\s*/g, '\u0001').split('\u0001').forEach((y, i) => {
    const x = y.trim(), m = k(x); if (i > 0 && (w && m && (w.includes(m) || m.includes(w)) || /\.(?:com|net|vn|tv|org|xyz)(?![\p{L}\d])|^#?shorts?(?: video)?$/iu.test(x))) return
    const z = gopChu(x.replace(RAO, ' ')).replace(/^[\s–|+,/&:-]+|[\s–|+,/&:-]+$/g, ''); if (z.length > 1) r.push(z)
  })
  let s = r.length ? r.join(' - ') : c; s = /^xem /i.test(c) ? s.replace(/^(?:xem\s+)?(?:phim|video|clip)\s+(?=\S+\s)/i, '') : s.replace(/^\[?(?:video|clip)\]?\s*[:|]\s*/i, '')
  return s.trim().slice(0, 120) || c.slice(0, 120)
}
/** tên phim, bỏ luôn khúc 'Tập 5' */
export function tenPhim(ten, web) { const c = gonTen(ten, web), s = c.replace(/[\s,–-]*(?<![\p{L}\d])(?:tập|ep(?:isode)?)\s*\d+.*$/iu, '').replace(/^xem\s+(?:phim\s+)?/i, '').trim(); return s || c }
/** lời giới thiệu trang nào cũng mở đầu bằng 'Xem phim X Vietsub, ...': bỏ khúc đó */
export function gioiThieu(c, ten) {
  const s = gopChu(c), m = ten ? new RegExp('^\\s*(?:xem\\s+(?:phim\\s+)?)?(?:' + ten.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')?(?:\\s*(?:vietsub|việt sub|thuyết minh|lồng tiếng|full hd|hd|mới nhất|tập\\s*\\d+(?!\\d)|,|\\||-|–))*\\s*', 'iu') : null
  const r = (m ? s.replace(m, '') : s).replace(/^[\s.,;:!|–-]+/, '').trim(); return r && r[0].toUpperCase() + r.slice(1)
}
/** tên trang để vừa một nút: lấy khúc giống tên miền, không có thì khúc đầu */
export function tenNgan(u, ten) {
  const g = s => boDauChu(s).replace(/[^a-z0-9]/g, ''), h = new URL(u).hostname.replace(/^www\./, '').split('.')[0], gh = g(h), ds = gopChu(ten).split(/\s+[-–|:·]\s+|\s*\|\s*/).map(s => s.trim()).filter(Boolean)
  const x = ds.find(s => g(s) === gh) || ds.find(s => g(s).length > 2 && (gh.includes(g(s)) || g(s).includes(gh))) || ds[0] || h, y = x.length <= 22 ? x : h
  return y.length > 6 && y === y.toUpperCase() && y !== y.toLowerCase() ? (y[0] + y.slice(1).toLowerCase()).replace(/3d$/, '3D') : y
}
const DS = /\/(?:the-loai|danh-sach|danh-muc|chuyen-muc|quoc-gia|category|categories|genres?|list|search|tim-kiem|tags?|browse|phim-(?:bo|le|moi|chieu-rap|hay|hoat-hinh)|moi-cap-nhat|xem-nhieu|top|trending|page|trang)(?:\/|$|\?|-?\d*\.html?|\.\w+$)/i
// '/phim' hay '/movies/page/2' là trang bày phim, còn '/phim/ten-phim' là trang của một phim (trước nhầm chỗ này: phim tên ngắn mở ra lại thấy cả trang)
const DS2 = /\/(?:tv-?)?(?:videos?|phim|movies?|films?|series|shows?|clips?)(?:-page)?(?:\/?(?:$|\?)|\/(?:page|trang)(?:\/|-|\?|$)|-?\d*\.html?(?:$|\?)|\.\w+$)/i
/** trang nhà của một web */
export function laNha(u) { try { const c = new URL(u); return /^\/?(?:(?:index|home|trang-chu|vi|en)(?:\.\w+)?\/?)?$/.test(c.pathname) && !/(?:^|[?&])(?:v|id|m|p|watch|movie|film|video)=/.test(c.search) } catch { return false } }
/** trang bày nhiều phim hay trang của một phim. so: có mấy thẻ phim, choi: có khung phát, nut: có nút 'Xem phim' */
export function laDs(u, so, choi, nut) { if (so <= 3) return false; const c = new URL(u), d = c.pathname; return laNha(u) || /\/(?:phim-)?(?:moi-cap-nhat|xem-nhieu)(?:[/.]|$)/i.test(d) || (DS.test(d + c.search) || DS2.test(d + c.search)) && !/\/[^/]*\w+-\w+-\w+-\w+[^/]*\/?$/.test(d) || !choi && !nut && so > 8 }
/** nhiều phim chung một tấm hình thì đó là hình tạm của trang, không phải bìa: bỏ đi để mình tự vẽ */
export function boBia(ds) {
  const n = new Map(); for (const x of ds) if (x.bia) n.set(x.bia, (n.get(x.bia) || 0) + 1)
  const tam = new Set([...n].filter(([h, c]) => c > 7 || c > 3 && c * 5 >= ds.length || c > 1 && /(?:placeholder|default|no[-_]?(?:image|img|photo|poster)|blank|loading|lazy|spinner|fallback)[^/]*$/i.test(h)).map(x => x[0])); if (tam.size) for (const x of ds) if (tam.has(x.bia)) x.bia = ''; return ds
}
/** [chữ, hình, link] thành phim */
export const thanhPhim = d => boBia((d || []).filter(x => x && x[0] && x[2]).map(([ten, bia, link]) => ({ ten, bia: bia || '', link })))
/** chữ nhìn thấy trong trang thành phim với từng tập. Trang có hai danh sách thì vietsub là chính, thuyết minh ghi riêng */
export function tuTrang(x) {
  const r = { ten: tenPhim(x.ten, x.web), bia: x.anh || '', tap: new Map(), tm: new Map(), vip: [], dang: 0 }, vs = new Map(); r.loi = gioiThieu(x.mo, r.ten)
  for (const [k, n, u] of x.ban || []) { const m = k === 'tm' ? r.tm : vs; if (!m.has(n)) m.set(n, u) }
  if (r.tm.size && vs.size) r.tap = vs; else for (const [n, u] of x.tap || []) if (!r.tap.has(n)) r.tap.set(n, u)
  for (const [n, u] of r.tm) if (!r.tap.has(n)) r.tap.set(n, u)
  if (r.tap.size < 2) { r.tap = new Map(); r.tm = new Map() } r.dang = (x.tap || []).find(t => t[2])?.[0] || 0; r.vip = [...new Set(x.vip || [])].filter(n => r.tap.has(n)).sort((a, b) => a - b); return r
}
