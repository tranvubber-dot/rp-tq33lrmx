// Tự nhận ra đoạn mở đầu của từng phim. Lúc phim chạy, khung phim gửi qua mỗi phần tư giây một dấu vân của hình: 64 ô sáng tối, đã cắt mép trên với mép dưới nên chữ của đài với phụ đề không dính vào.
// Hai tập của một phim có đoạn nào giống nhau từ 20 giây trở lên thì đó là đoạn mở đầu. Từ tập sau, vừa gặp là qua tới gần cuối đoạn, rồi soi lại hình ở đó: đúng thì xem tiếp, tập nào mở đầu kiểu khác thì về lại chỗ cũ.
// Chỉ cất dấu vân, không cất hình nào, tất cả nằm trong trình duyệt của người xem
export const HET = 480          // chỉ nhìn tám phút đầu tập
const O = 4, SO = HET * O, KHAC = 16, LECH = 150 * O          // O: mấy ô một giây · KHAC: khác chừng này bit là đã đổi cảnh
/** hai dấu vân lệch nhau mấy bit thì được mấy điểm. Đo trên sáu tập phim thật: cùng một hình thì chín phần mười lệch dưới 16 bit, hai hình khác nhau thì chín phần mười lệch từ 20 bit trở lên */
const DIEM = Float32Array.from({ length: 65 }, (_, d) => d < 11 ? 1 : d < 13 ? .8 : d < 15 ? .45 : d < 17 ? .1 : d < 19 ? -.15 : d < 21 ? -.35 : d < 23 ? -.7 : -1)

const bit = x => { x -= x >>> 1 & 0x55555555; x = (x & 0x33333333) + (x >>> 2 & 0x33333333); return Math.imul(x + (x >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24 }
const ma = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s) }
const giai = s => Uint8Array.from(atob(s), c => c.charCodeAt(0))

/** một dãy dấu vân, mỗi ô là một phần tư giây. c: 0 chưa xem tới, 1 có hình, 2 màn đen hay màn trơn */
export class Van {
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
export function timBai(x, y, toi = SO, cho = 0) {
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
export class NhinBai {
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
