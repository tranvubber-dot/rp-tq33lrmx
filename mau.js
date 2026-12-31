// Màu đèn của một phim, y như app iPhone (AnhSang.swift): màu tươi chiếm nhiều chỗ nhất trên bìa, chỉnh về cùng một độ sáng nên bìa nào chữ cũng đọc được
export const SAN = '#c7dbff'          // bìa đen trắng, hay chưa có phim: ánh trăng
export const MAU = ['b23a24e2603cfff1e2', 'e2a62bf6cb5c211603', '1d4b392f7a5be8f6ec', '17386a2b63aeeaf2ff', '47204d7b387ffcebff', 'c7622ce98f502a1105', 'bf4a64e57f95fff2f4', '0e646b1c959de4fafb', 'e8ddc4cbb992201b10', '262a33434a58f3f4f7', '5c161696243effe8eb', '7e9f3ba8c95f161d05'].map(s => s.match(/.{6}/g).map(m => '#' + m))
export const bam = s => { let h = 14695981039346656037n; for (const b of new TextEncoder().encode(s)) h = ((h ^ BigInt(b)) * 1099511628211n) & 0xffffffffffffffffn; return Number((h >> 8n) & 0xffffffn) }
export const RONG = 32, CAO = 44          // thu bìa về cỡ này rồi mới đếm màu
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
export function denTuHinh(d) {
  const can = Array(24).fill(0), va = can.slice(), vb = can.slice()
  for (let i = 0; i < RONG * CAO; i++) {
    const [L, a, b] = lab(d[i * 4] / 255, d[i * 4 + 1] / 255, d[i * 4 + 2] / 255), c = Math.hypot(a, b); if (c <= .03 || L <= .22 || L >= .95) continue
    const n = Math.floor((Math.atan2(b, a) / (2 * Math.PI) + 1) % 1 * 24) % 24, p = c * c * (L > .4 ? 1 : .5); can[n] += p; va[n] += a * p; vb[n] += b * p
  }
  const tong = can.map((x, i) => x + .6 * (can[(i + 1) % 24] + can[(i + 23) % 24])), n = tong.indexOf(Math.max(...tong)); if (can.reduce((a, b) => a + b, 0) <= RONG * CAO * .0006) return SAN
  const g = [n, (n + 1) % 24, (n + 23) % 24], t = Math.max(1e-9, g.reduce((x, i) => x + can[i], 0)), A = g.reduce((x, i) => x + va[i], 0) / t, B = g.reduce((x, i) => x + vb[i], 0) / t; return den(Math.atan2(B, A), Math.hypot(A, B))
}
/** phim không có bìa: lấy màu của tấm bìa vẽ từ tên phim */
export function denTuTen(ten) { const c = MAU[bam(ten) % MAU.length][1], k = lab(...c.slice(1).match(/../g).map(x => parseInt(x, 16) / 255)); return den(Math.atan2(k[2], k[1]), Math.hypot(k[1], k[2])) }
