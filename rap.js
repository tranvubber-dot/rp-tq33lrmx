// Rạp, bản web. Phim nằm trong máy người xem, không có máy chủ nào đứng sau.
import { doc, linkTap, tenMien, tenTuChu } from './link.js'
import { denTuHinh, denTuTen, SAN, RONG, CAO } from './mau.js'
import { tao, nut, nutTron, hinh, bia, the, nghieng, luoi, sanKhau, phongGhe, trangPhim, tamTap, mayChieu, manCho, bangChon, mieng, timTen, logo, conLai, soViet, moDai, trongDai, themDai, deSo } from './chung.js'

const BAN = '3.1', TIEN_ICH = '2.1'          // TIEN_ICH: số bản tiện ích đang để tải, khớp tien-ich/manifest.json
const $ = s => document.querySelector(s), oLink = $('#o-link'), than = document.body

/* ---------- tiện ích trình duyệt ----------
   Trang phim hay khoá không cho web khác chiếu phim của họ. Có tiện ích thì phim chiếu ngay trong Rạp, chưa có thì chỉ cách cài.
   KHÔNG BAO GIỜ đưa người xem sang trang phim. */
const tienIch = () => document.documentElement.dataset.tienIch || '', tuBan = b => parseFloat(tienIch() || 0) >= b
const UA = navigator.userAgent
const LOAI = /Android|iPhone|iPad|iPod|Mobile/.test(UA) || matchMedia('(hover: none) and (pointer: coarse)').matches ? 'dt' : /Chrome\//.test(UA) ? 'cai' : 'khac'          // điện thoại, cài được, trình duyệt khác
const TRANG_CAI = (navigator.brave ? 'brave' : /Edg\//.test(UA) ? 'edge' : 'chrome') + '://extensions'
const noi = o => window.postMessage(o, location.origin)
const nhoDoi = l => { try { l ? sessionStorage.setItem('rapDoi', l) : sessionStorage.removeItem('rapDoi') } catch { } }
const cho = manCho(); $('#tang-cho').append(cho.e); let henCho = 0
/** đi chiếu phim ở trang của nó. Bìa phim hiện ngay, trang kia lên là nối vào đúng màn chờ này */
function moRap(link, o = {}, chu = 'Đang mở phim') {
  cho.hien({ ten: o.ten || '', bia: o.bia || '', rieng: true }, chu); $('#tang-cho').style.setProperty('--den', o.mau || denTuTen(o.ten || '')); noi({ rapMo: link, ...o })
  clearTimeout(henCho); henCho = setTimeout(() => { cho.an_(); bao('Tiện ích chưa trả lời. Tải lại trang này rồi thử lại') }, 9000)
}
let doi = ''          // phim đang đợi cài xong tiện ích
/** chiếu phim của một trang khác */
function chieu(link, o, chu) { if (tienIch()) return moRap(link, o, chu); doi = link; nhoDoi(link); moCai() }
function moCai() {
  const h = $('#cai'), cu = tienIch() && tienIch() !== TIEN_ICH; h.dataset.loai = LOAI
  $('#cai-ten').textContent = cu ? 'Thay tiện ích bản mới' : { cai: doi ? 'Cài một lần là phim chiếu ngay' : 'Cài tiện ích Rạp', khac: 'Mở Rạp bằng Brave, Chrome hoặc Edge', dt: doi ? 'Điện thoại chưa chiếu được trang này' : 'Xem trang phim trên máy tính' }[LOAI]
  $('#cai-chu').textContent = cu ? (parseFloat(tienIch()) < 2 ? 'Ở trang tiện ích, bấm Xoá ở bản Rạp cũ trước, rồi làm ba bước này.' : 'Tải tệp mới rồi thả vào trang tiện ích như lần trước là xong, không cần xoá bản cũ.') + ' Phim đang xem vẫn còn nguyên ở đây.' : {
    cai: 'Trang phim khoá không cho web khác chiếu phim của họ. Có tiện ích này thì phim chiếu ngay trong Rạp, không quảng cáo.',
    khac: 'Trình duyệt này không cài được tiện ích chiếu phim. Chép link Rạp rồi dán vào Brave, Chrome hoặc Edge, phim đang chọn vẫn còn.',
    dt: 'Trang phim khoá không cho web khác chiếu phim của họ, mà trình duyệt điện thoại không cài được tiện ích Rạp. Gửi sang máy tính là xem được.' + (/iPhone/.test(UA) ? ' Máy nào có app Rạp thì dán link vào app.' : '')
  }[LOAI]
  if (!h.open) h.showModal()
}
/** tiện ích vừa có mặt: phim đang đợi thì chiếu luôn */
function coTienIch() { const l = doi; doi = ''; nhoDoi(''); if ($('#cai').open) $('#cai').close(); if (!may) ve(); veChan(); hoiVe(); if (l) { bao('Cài xong rồi, đang mở phim'); moRap(l) } else bao('Cài xong rồi, dán link là chiếu') }

/* ---------- phim trong máy ---------- */
const KHO = 'rap1'
const doKho = () => { try { const o = JSON.parse(localStorage.getItem(KHO)); if (o && Array.isArray(o.phim)) return { phim: o.phim.filter(f => f && f.id && /^https?:/.test(f.link)), chon: o.chon, bo: o.bo || {} } } catch { } return { phim: [], chon: '', bo: {} } }
let { phim, chon, bo } = doKho(), khongLuu = false          // bo: phim người xem đã xoá, để tiện ích có trả lại thì cũng thôi
const ma = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
function luu() { try { localStorage.setItem(KHO, JSON.stringify({ phim, chon, bo })) } catch { if (!khongLuu) { khongLuu = true; bao('Trình duyệt này không cho lưu, tắt trang là mất phim đang xem') } } }
const coTap = f => !!f && (f.truoc != null || !!f.ds || !!f.co)
const dsTap = f => !coTap(f) ? [] : f.co ? moDai(f.co) : Array.from({ length: f.so || Math.ceil((f.tap + 1) / 50) * 50 }, (_, i) => i + 1)
const daXem = f => f.da ?? (f.xa ? '1-' + f.xa : '')
const choDo = (f, n = f.tap || 0) => { const p = f.vt?.[n]; return p && p[0] > 20 && p[0] < p[1] - 20 ? p : null }
const xemCua = f => n => { const p = f.vt?.[n]; return { t: p?.[0] || 0, d: p?.[1] || 0, xong: trongDai(daXem(f), n) } }
/** tập nên mở: tập đang dở, xong tập đó rồi thì tập kế */
const tapNay = f => { if (!coTap(f)) return 0; if (choDo(f) || !trongDai(daXem(f), f.tap)) return f.tap; return dsTap(f).find(n => n > f.tap) || f.tap }
const dangXem = f => !!f.luc && (f.loai !== 'trang' || !!f.tap || !!Object.keys(f.vt || {}).length)
const doMoi = () => phim.filter(dangXem).sort((a, b) => b.luc - a.luc)
const nay = () => phim.find(f => f.id === chon) || doMoi()[0] || phim[0]
const mat = f => ({ ten: f.ten, bia: f.anh || '', rieng: true })          // tên với bìa để bày
const phanCua = f => { const p = choDo(f, tapNay(f)); return p ? p[0] / p[1] : 0 }

/** đèn của phim: tiện ích đọc sẵn từ bìa, ảnh YouTube thì tự đọc được, còn lại lấy từ tên */
const dangHoi = new Map()
async function denCua(f) {
  if (f.mau) return f.mau; if (!f.anh) return denTuTen(f.ten); let m = ''
  if (/^https:\/\/i\.(ytimg|vimeocdn)\.com\//.test(f.anh)) try { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = f.anh; await i.decode(); const c = Object.assign(tao('canvas'), { width: RONG, height: CAO }).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0, RONG, CAO); m = denTuHinh(c.getImageData(0, 0, RONG, CAO).data) } catch { }
  if (!m && tuBan(2)) m = await new Promise(ok => { dangHoi.set(f.anh, ok); noi({ rapHoiMau: f.anh }); setTimeout(ok, 5000, '') }); if (m) { f.mau = m; luu() } return m || SAN
}
async function datDen(e, f) { const m = f ? await denCua(f) : SAN; if (!f || e.dataset.f === f.id) e.style.setProperty('--den', m) }

/* ---------- trang chính ---------- */
const sk = sanKhau(); $('#nen').append(sk.e)
let thuDong = false          // người xem đang ở tầng khác thì trang chính khỏi đổi cảnh
function veBang() {
  const f = nay(), b = $('#bang'); document.title = f ? f.ten + (coTap(f) ? ', tập ' + tapNay(f) : '') + ' | Rạp' : 'Rạp'; b.className = f ? '' : 'trong'; than.dataset.f = f?.id || ''; if (!thuDong) sk.dat(f ? mat(f) : null); datDen(than, f)
  if (!f) return veTrong(b)
  const co = coTap(f), n = tapNay(f), p = choDo(f, n), chuyen = p ? conLai(p[1] - p[0]) : '', h = tao('h1', f.ten.length > 24 ? 'dai' : '', f.ten), vach = tao('i'); vach.style.width = (p ? p[0] / p[1] * 100 : 0) + '%'
  const them = nutTron('bacham', 'Thêm', () => thucDon(them, f))
  b.replaceChildren(h, tao('p', '', co ? 'Tập ' + n + (chuyen ? ', ' + chuyen : '') : chuyen ? chuyen[0].toUpperCase() + chuyen.slice(1) : tenMien(f)), p ? tao('span', 'vach', vach) : '',
    tao('div', 'hang-nut', nut('chinh', '', () => xem(f, n), hinh('phat'), p ? 'Xem tiếp' : co ? 'Xem tập ' + n : 'Xem phim'), co ? nut('phu-nut kinh', '', () => moPhim(f), 'Chọn tập') : null, them))
}
let phongTrong
function veTrong(b) {
  if (!phongTrong) { const g = phongGhe(() => { }); g.e.classList.add('phong-trong', 'trong-ghe'); g.e.setAttribute('aria-hidden', 'true'); phongTrong = g; g.dat({ so: [1, 50], trong: true }, true); g.e.inert = true }
  const [dau, loi, viec] = tienIch() ? ['Dán link phim, xem ngay tại đây', 'Link trang chủ, link phim hay link một tập đều được. Không quảng cáo, hết tập tự qua tập kế.', null]
    : LOAI === 'cai' ? ['Dán link phim, xem ngay tại đây', 'Cài tiện ích Rạp một lần là trang phim nào cũng chiếu ngay trong này: chỉ có phim, không quảng cáo, hết tập tự qua tập kế.', nut('phu-nut kinh', '', moCai, 'Cài tiện ích')]
      : ['Dán một link là có suất chiếu', LOAI === 'dt' ? 'Trên điện thoại, Rạp chiếu được link YouTube, Drive và tệp mp4. Trang phim thì mở Rạp trên máy tính, vì điện thoại không cài được tiện ích chiếu phim.' : 'Mở trang này bằng Brave, Chrome hoặc Edge là trang phim nào cũng chiếu ngay trong Rạp, không quảng cáo.', null]
  b.replaceChildren(phongTrong.e, tao('h1', '', dau), tao('p', '', loi), tao('div', 'hang-nut', nut('chinh', '', danTuMay, hinh('dan'), 'Dán link phim'), viec))
}
const theCua = f => the({ ...mat(f), phan: phanCua(f), phu: coTap(f) ? 'Tập ' + tapNay(f) : '' }, () => moPhim(f))
function veHang() {
  const f = nay(), dang = doMoi().filter(x => x !== f).slice(0, 24), thich = phim.filter(x => x.thich).sort((a, b) => (b.ltich || b.luc || 0) - (a.ltich || a.luc || 0))
  for (const [id, ds] of [['do', dang], ['thich', thich]]) { const o = $('#' + id); o.hidden = !ds.length; o.querySelector('.hang-ngang').replaceChildren(...ds.map(theCua)) }
}
for (const e of document.querySelectorAll('.hang-ngang')) nghieng(e)
const ve = () => { veBang(); veHang(); veKho() }
function thucDon(tu, f) {
  bangChon(tu, [['thich', f.thich ? 'Bỏ thích' : 'Thích', () => thichPhim(f)], ['gui', 'Gửi cho bạn', () => gui(f)], ['sua', f.truoc != null && !f.co ? 'Sửa tên, số tập' : 'Sửa tên', () => moSua(f)], ['xoa', 'Xoá khỏi Rạp', () => xoaPhim(f), 'bo']])
}
function thichPhim(f) { f.thich = !f.thich; f.ltich = Date.now(); luu(); noi({ rapGhi: { khoa: f.khoa, thich: f.thich, ltich: f.ltich, ten: f.ten, bia: f.anh || '', link: f.link, goc: f.goc } }); ve(); vePhim(); return f.thich }

/* ---------- các tầng: nút lùi của trình duyệt đóng đúng tầng trên cùng ---------- */
const tang = []
function moTang(dong) { tang.push(dong); history.pushState({ rap: tang.length }, '') }
const lui = () => { if (tang.length) history.back() }
addEventListener('popstate', () => tang.pop()?.())

/* ---------- trang của một phim ---------- */
let pMo = null
const tp = trangPhim({ dong: lui, xem: n => xem(pMo, n), thich: () => thichPhim(pMo), them: n => thucDon(n, pMo), ban: k => { pMo.banNay = k; luu(); vePhim() } }); $('#tang-phim').append(tp.e)
function vePhim(moi) {
  const f = pMo; if (!f) return; const n = tapNay(f), p = choDo(f, n), so = f.co ? moDai(f.co).length : f.so
  tp.dat({ ...mat(f), phu: so ? soViet(so) + ' tập' : tenMien(f), loi: f.loi, so: dsTap(f), nay: n, xem: xemCua(f), thich: f.thich, ban: f.haiBan ? [['tm', 'Thuyết minh'], ['vs', 'Vietsub']] : null, banNay: f.banNay || 'tm', chinh: (p ? 'Xem tiếp tập ' : 'Xem tập ') + n, chinhPhu: p ? conLai(p[1] - p[0]) : '', phan: p ? p[0] / p[1] : 0 }, moi)
}
function moPhim(f) { if (!coTap(f)) return xem(f, 0); pMo = f; const t = $('#tang-phim'); t.dataset.f = f.id; t.hidden = false; datDen(t, f); vePhim(true); than.style.overflow = 'hidden'; moTang(() => { t.hidden = true; pMo = null; than.style.overflow = '' }) }

/* ---------- chiếu ---------- */
function denTap(f, n) { f.tap = n; f.luc = Date.now(); chon = f.id; luu() }
function xem(f, n) {
  if (f.loai === 'trang') {
    if (tienIch()) { chon = f.id; if (n) f.tap = n; f.luc = Date.now(); luu() }          // chưa chiếu được thì chưa tính là đang xem
    return chieu(linkTap(f, n), { ten: f.ten, bia: f.anh || '', mau: f.mau, tap: n, ban: f.haiBan ? f.banNay || 'tm' : undefined, khoa: f.khoa, goc: f.goc }, n ? 'Đang mở tập ' + n : 'Đang mở phim')
  }
  denTap(f, n || f.tap || 0); if (may) return may.tap(n); (f.loai === 'tep' ? mayTep : f.loai === 'yt' ? mayYt : mayKhung)(f)
}
let may = null          // máy đang phát: { dong(), tap(n), ghi() }
function batMay(e, m) { const t = $('#tang-may'); t.replaceChildren(e); t.hidden = false; than.style.overflow = 'hidden'; may = m; moTang(() => { may = null; m.dong(); t.hidden = true; t.replaceChildren(); if (!pMo) than.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen(); ve(); vePhim() }) }
const ghiCho = (f, t, d) => { if (d > 0) { f.vt = f.vt || {}; f.vt[f.tap || 0] = [Math.floor(t), Math.floor(d)]; if (t > d - Math.max(20, Math.min(90, d * .05))) f.da = themDai(daXem(f), f.tap || 0) } }
const xongTap = f => { if (f.vt) delete f.vt[f.tap || 0]; f.da = themDai(daXem(f), f.tap || 0) }
const tuGiay = f => { const p = f.vt?.[f.tap || 0]; return p && p[0] > 5 && p[0] < p[1] - 20 ? p[0] : 0 }
const tapGan = (f, d) => { const ds = dsTap(f), i = ds.indexOf(f.tap); return i < 0 ? 0 : ds[i + d] || 0 }

/** tệp phim: hết tập tự qua tập kế bằng chính thẻ đang phát để iPhone không chặn tiếng */
function mayTep(f) {
  const v = tao('video'); let tuQua = false, luc = 0; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'
  const nap = () => { v.src = linkTap(f, f.tap); v.play().catch(() => { }); veTen(); if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: f.ten, artist: coTap(f) ? 'Tập ' + f.tap : '' }) }
  const veTen = () => { m.ten(coTap(f) ? 'Tập ' + f.tap : f.ten, coTap(f) ? f.ten : tenMien(f), { tap: coTap(f), ke: tapGan(f, 1), thich: f.thich }); if (coTap(f)) tap.dat({ so: dsTap(f), nay: f.tap, chieu: true, xem: xemCua(f) }) }
  const ghi = () => { ghiCho(f, v.currentTime, v.duration); luu() }, toi = t => { v.currentTime = Math.max(0, Math.min((v.duration || 1e9) - .3, t)); nhip() }, nhip = () => m.nhip(v.currentTime, v.duration || 0, v.paused)
  const qua = (d, tu) => { const n = tapGan(f, d); if (!n) return false; ghiTruoc(); tuQua = !!tu; denTap(f, n); nap(); return true }, ghiTruoc = () => { v.onpause = nhip; v.pause(); v.onpause = dung }, dung = () => { nhip(); ghi() }
  const tap = tamTap({ xem: n => { tap.bat(false); ghi(); ghiTruoc(); denTap(f, n); nap() }, doi: b => m.ban(b) })
  const m = mayChieu({ phatDung: () => v.paused ? v.play().catch(() => { }) : v.pause(), tua: s => toi(v.currentTime + s), toi, to: x => { v.volume = x; v.muted = !x }, dong: lui, ke: () => qua(1), truoc: () => qua(-1), moTap: () => tap.bat(!tap.mo), tha: () => tap.mo && (tap.bat(false), true), thich: () => { thichPhim(f); veTen() }, toan: () => v.webkitEnterFullscreen?.(), nho: document.pictureInPictureEnabled ? () => (document.pictureInPictureElement ? document.exitPictureInPicture() : v.requestPictureInPicture()).catch(() => { }) : null })
  v.onloadedmetadata = () => { const t = tuGiay(f); if (t) v.currentTime = t; tuQua = false; nhip() }; v.onplay = nhip; v.onpause = dung
  v.ontimeupdate = () => { nhip(); if (Date.now() - luc > 5000 && !v.paused) { luc = Date.now(); ghi() } }
  v.onended = () => { xongTap(f); luu(); if (!qua(1, true)) lui() }
  v.onerror = () => { if (!may) return; if (tuQua) { const cu = tapGan(f, -1) || f.tap; f.tap = cu; if (!f.co) f.so = cu; luu(); lui(); return bao('Phim mới có tới tập ' + cu) } lui(); bao('Link này không phát thẳng ở đây được') }
  m.khung.append(v); m.e.append(tap.e); batMay(m.e, { dong: () => { ghi(); v.onpause = v.onerror = v.onended = v.ontimeupdate = null; v.pause(); v.removeAttribute('src'); v.load(); removeEventListener('keydown', phim_) }, tap: n => { ghi(); ghiTruoc(); if (n) denTap(f, n); nap() }, ghi }); nap()
  const phim_ = e => { if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches?.('input:not([type=range])') || e.key === ' ' && e.target.matches?.('button')) return; if (m.phim(e.key)) e.preventDefault() }; addEventListener('keydown', phim_)
}
/** phim nhúng của YouTube, Vimeo, Dailymotion, Drive: máy phát của họ, mình chỉ giữ một thanh ở trên */
function mayNhung(f, dong, tapN) {
  const ten = tao('strong'), hop = tao('div', 'khung'), ke = nut('phu-nut kinh', '', () => tapN(tapGan(f, 1)), '', hinh('ke')), nt = nut('phu-nut kinh', '', () => tap.bat(!tap.mo), hinh('ghe'), 'Chọn tập'), tap = tamTap({ xem: n => { tap.bat(false); tapN(n) } })
  const ve = () => { const co = coTap(f), k = co && tapGan(f, 1); ten.textContent = f.ten + (co ? ', tập ' + f.tap : ''); nt.hidden = !co; ke.hidden = !k; ke.firstChild.data = 'Tập ' + k; if (co) tap.dat({ so: dsTap(f), nay: f.tap, chieu: true, xem: xemCua(f) }) }
  const thoat = e => { if (e.key !== 'Escape' || document.fullscreenElement) return; e.preventDefault(); if (tap.mo) tap.bat(false); else lui() }; addEventListener('keydown', thoat)
  batMay(tao('div', 'may-nhung', tao('div', 'thanh-tren', nutTron('dong', 'Đóng phim', lui, 'be'), ten, tao('span', 'gian'), nt, ke), hop, tap.e), { dong: () => { removeEventListener('keydown', thoat); dong() }, tap: tapN, ghi() { } }); ve()
  return { hop, ve, loi: chu => { const a = tao('a', 'phu-nut kinh', 'Mở ở ' + (f.loai === 'yt' ? 'YouTube' : tenMien(f))); a.href = linkTap(f, f.tap); a.target = '_blank'; a.rel = 'noopener noreferrer'; hop.replaceChildren(tao('div', 'loi-may', tao('p', '', chu), a)) } }
}
function mayKhung(f) { const n = mayNhung(f, () => { }, () => { }), k = tao('iframe'); k.src = f.ma; k.title = f.ten; k.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; k.allowFullscreen = true; n.hop.append(k) }
let ytSan
const napYt = () => ytSan ??= new Promise((ok, hong) => { window.onYouTubeIframeAPIReady = () => ok(window.YT); const s = tao('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytSan = null; s.remove(); hong(new Error('mạng')) }; document.head.append(s) })
async function mayYt(f) {
  let p = null, nhip = 0, dem = 0, tat = false; const o = tao('div'), n = mayNhung(f, () => { tat = true; clearInterval(nhip); try { p?.destroy() } catch { } }, i => i ? p?.playVideoAt?.(i - 1) : p?.playVideo?.()); n.hop.append(o)
  let YT; try { YT = await napYt() } catch { return tat || n.loi('Không tới được YouTube.') } if (tat) return
  const demTap = () => { const x = f.ds && p.getPlaylist?.()?.length; if (x && f.so !== x) { f.so = x; luu(); n.ve() } return !!x }, hoiDs = () => { if (!tat && f.ds && !demTap() && dem++ < 24) setTimeout(hoiDs, 500) }          // danh sách có bao nhiêu tập
  p = new YT.Player(o, {
    width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com', ...(f.ds ? {} : { videoId: f.v }), playerVars: { playsinline: 1, rel: 0, autoplay: 1, origin: location.origin, ...(f.ds ? {} : { start: tuGiay(f) }) },
    events: {
      onReady: () => { hoiDs(); if (!tat && f.ds) p.loadPlaylist({ listType: 'playlist', list: f.ds, index: Math.max(0, f.tap - 1), startSeconds: tuGiay(f) }) },
      onStateChange: e => {
        if (tat) return; demTap(); const i = f.ds ? p.getPlaylistIndex?.() : -1; if (e.data === 1 && i >= 0 && i + 1 !== f.tap) { denTap(f, i + 1); n.ve() }
        clearInterval(nhip); if (e.data === 1) nhip = setInterval(() => { ghiCho(f, p.getCurrentTime(), p.getDuration()); luu() }, 5000); if (e.data === 0) { xongTap(f); luu() }
      },
      onError: () => { if (!tat) n.loi('Video này không cho phát ngoài YouTube.') }
    }
  })
}

/* ---------- phim của từng trang ---------- */
let trang = {}, oNay = '', xepTen = false; const khoDs = new Map(), doiDs = new Map()          // địa chỉ trang -> phim của trang
try { oNay = localStorage.getItem('rapTrang') || '' } catch { }
const kin = u => (u || '').replace(/^http:/, 'https:')          // trang Rạp chỉ nhận hình đi đường kín
const dsTrang = () => Object.entries(trang).map(([o, x]) => typeof x === 'number' ? { o, luc: x } : { o, ...x }).sort((a, b) => (b.luc || 0) - (a.luc || 0)).map(x => ({ ...x, logo: kin(x.logo), ten: x.ten || new URL(x.o).hostname.replace(/^(www|m)\./, '') }))
function layDs(o) {
  const t = trang[o], v = t?.luc + '|' + t?.so, c = khoDs.get(o); if (c && c.v === v) return c.ds; if (!tuBan(2)) return Promise.resolve([])
  const ds = new Promise(ok => { doiDs.set(o, ok); noi({ rapDs: o }); setTimeout(ok, 6000, []) }).then(x => x.map(([link, ten, b, phu, tap]) => ({ link, ten, bia: kin(b), phu, tap, rieng: true, o }))); khoDs.set(o, { v, ds }); return ds
}
const lk = luoi(c => moThe(c)); $('#luoi').append(lk.e)
async function veKho() {
  const ds = dsTrang(); $('#kho').hidden = !ds.length || !!oTim; if (!ds.length) return; if (!trang[oNay]) oNay = ds[0].o; const x = ds.find(t => t.o === oNay), dai = $('#dai')
  const nuts = ds.map(t => { const b = nut('', '', () => { oNay = t.o; try { localStorage.setItem('rapTrang', oNay) } catch { } veKho() }, logo(t), t.ten); b.setAttribute('aria-pressed', t.o === oNay); return b }), m = dai.querySelector('.mieng'); dai.replaceChildren(...(m ? [m] : []), ...nuts, nut('cong', 'Thêm trang phim', () => { oLink.focus(); bao('Dán link trang phim vào ô tìm') }, hinh('them'))); requestAnimationFrame(() => mieng(dai, nuts.find(b => b.getAttribute('aria-pressed') === 'true')))
  const cu = oNay, phimDs = await layDs(cu); if (cu !== oNay) return; const co = phimDs.length > 0; $('#so-phim').textContent = co ? soViet(phimDs.length) + ' phim' : ''; $('#xep').hidden = !co
  $('#xep').replaceChildren(xepTen ? 'Tên A tới Z' : 'Mới cập nhật', hinh('xep')); $('#xep').onclick = () => { xepTen = !xepTen; veKho() }; const tm = $('#them-trang'); tm.replaceChildren(hinh('bacham')); tm.onclick = () => bangChon(tm, [['lai', 'Lấy phim mới', () => vaoTrang(x)], ['xoa', 'Bỏ trang này', () => boTrang(x), 'bo']])
  const k = cu + '|' + xepTen + '|' + phimDs.length; if (lk.k === k) return; lk.k = k; lk.dat(xepTen ? phimDs.slice().sort((a, b) => a.ten.localeCompare(b.ten, 'vi', { numeric: true })) : phimDs)
  $('#luoi').querySelector('.goi')?.remove(); if (!co) $('#luoi').prepend(tao('div', 'goi', 'Chưa lấy phim của trang này.', nut('phu-nut kinh', '', () => vaoTrang(x), hinh('lai'), 'Lấy phim')))
}
const vaoTrang = (x, them) => moRap(x.o + '/', { ten: x.ten, trang: 1, ...them }, them?.tim ? 'Đang tìm trong trang' : 'Đang vào trang')
function boTrang(x) { const cu = trang[x.o]; delete trang[x.o]; khoDs.delete(x.o); noi({ rapBoTrang: x.o }); lk.k = ''; veKho(); bao('Đã bỏ ' + x.ten, 'Hoàn tác', () => { trang[x.o] = cu; noi({ rapGiuTrang: x.o }); oNay = x.o; veKho() }) }
/** bấm một tấm bìa: phim đang xem dở thì mở trang phim ngay, phim mới thì sang đọc các tập của nó */
function moThe(c) { const k = doc(c.link).khoa, f = phim.find(f => f.goc === c.link || f.khoa === k); if (f && coTap(f) && dangXem(f)) return moPhim(f); chieu(c.link, { ten: c.ten, bia: c.bia, tap: c.tap, goc: c.link }) }

/* ---------- tìm ---------- */
let oTim = '', henTim = 0; const lt = luoi(c => c.f ? moPhim(c.f) : moThe(c)), tTim = tao('h2'), hTim = tao('div', 'hoi'); $('#tim').append(tTim, lt.e, hTim)
const laLink = s => /^\s*(https?:\/\/|www\.)/i.test(s) || /^\s*[^\s/]+\.[a-zà-ỹ]{2,}(\/\S*)?\s*$/i.test(s) && !doc(s).loi
async function tim(q) {
  q = q.trim(); if (laLink(q)) q = ''; const vao = !!q !== !!oTim; oTim = q; for (const id of ['bang', 'do', 'thich']) $('#' + id).classList.toggle('an-tam', !!q); $('#tim').hidden = !q; if (vao) { scrollTo(0, 0); sk.dat(q ? null : nay() ? mat(nay()) : null); veKho() } if (!q) return
  const ds = dsTrang(), nhom = await Promise.all(ds.map(t => layDs(t.o))); if (oTim !== q) return
  const ten = new Map(ds.map(t => [t.o, t.ten])), cua = phim.filter(f => dangXem(f) || f.thich).map(f => ({ ...mat(f), f, phan: phanCua(f), phu: coTap(f) ? 'Tập ' + tapNay(f) : '' })), co = new Set(cua.flatMap(c => [c.f.goc, c.f.link.split('/', 3).join('/') + deSo(c.ten)])), het = cua.concat(...nhom.map(n => n.filter(c => !co.has(c.link) && !co.has(c.o + deSo(c.ten))))), r = timTen(het, q, 240)
  tTim.textContent = !het.length ? 'Chưa có phim nào trong máy' : !r.ds.length ? 'Không có phim nào tên vậy' : r.gan ? 'Tên gần giống' : 'Tìm thấy ' + soViet(r.ds.length) + ' phim'; lt.dat(r.ds.map(c => c.o ? { ...c, phu: ten.get(c.o) } : c))
  hTim.replaceChildren(...(tuBan(2) && ds.length ? [tao('h2', '', 'Tìm thẳng trong trang'), ...ds.slice(0, 8).map(t => nut('phu-nut kinh', '', () => vaoTrang(t, { tim: q }), logo(t), t.ten))] : [])); hTim.firstChild?.style.setProperty('width', '100%')
}

/* ---------- thêm phim ---------- */
function them(chu, ten) {
  const p = doc(chu, ten); if (p.loi) { bao(p.loi); return false }
  if (p.loai === 'trang' && tienIch()) { const f = phim.find(x => x.khoa === p.khoa); moRap(p.link, { ten: p.tap || f ? f?.ten || p.ten : '', doan: f ? undefined : 1, bia: f?.anh || '', mau: f?.mau, tap: p.tap || undefined }, p.tap ? 'Đang mở tập ' + p.tap : 'Đang vào ' + tenMien(p)); return true }
  let f = phim.find(x => x.khoa === p.khoa); const moi = !f; delete bo[p.khoa]
  if (f) { const { ten: t, coDau, tap, khoa, ...con } = p; if (coTap(p) || !coTap(f)) { Object.assign(f, con); if (tap) f.tap = tap } if (coDau && !f.suaTay) f.ten = t; f.luc = Date.now() }
  else { f = { id: ma(), da: '', luc: Date.now(), ...p }; phim.push(f) }
  if (f.loai !== 'trang') bao((moi ? 'Đã thêm ' : 'Đang ở ') + f.ten + (coTap(f) ? ', tập ' + f.tap : ''))
  navigator.storage?.persist?.().catch(() => { }); chon = f.id; luu(); ve(); scrollTo({ top: 0, behavior: 'smooth' }); tenThat(f); if (f.loai === 'trang') chieu(p.link); return true
}
/** YouTube, Vimeo cho hỏi tên và ảnh bìa thật */
async function tenThat(f) {
  const hoi = f.loai === 'yt' ? 'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(f.ds ? 'https://www.youtube.com/playlist?list=' + f.ds : 'https://www.youtube.com/watch?v=' + f.v) : /^vimeo\|/.test(f.khoa) ? 'https://vimeo.com/api/oembed.json?url=' + encodeURIComponent(f.link) : ''
  if (!hoi || f.anh) return
  try { const o = await (await fetch(hoi, { referrerPolicy: 'strict-origin-when-cross-origin' })).json(); if (o.title && !f.suaTay && !f.coDau) f.ten = String(o.title).slice(0, 90); if (/^https:\/\/i\.(ytimg|vimeocdn)\.com\//.test(o.thumbnail_url)) { f.anh = o.thumbnail_url; delete f.mau } luu(); ve() } catch { }
}
async function danTuMay() {
  let chu = ''; try { chu = await navigator.clipboard.readText() } catch { oLink.focus(); return bao(LOAI === 'dt' ? 'Bấm giữ vào ô bên dưới rồi chọn Dán' : 'Bấm vào ô tìm rồi dán link vào') }
  if (them(chu)) xoaO()
}
const doiNut = () => { const s = oLink.value, n = $('#nut-dan'), k = !s ? 'dan' : laLink(s) ? 'phat' : 'dong'; if (n.dataset.k === k) return; n.dataset.k = k; n.replaceChildren(hinh(k)); n.setAttribute('aria-label', { dan: 'Dán link vừa chép', phat: 'Mở link này', dong: 'Thôi tìm' }[k]) }
const xoaO = () => { oLink.value = ''; oLink.blur(); doiNut(); tim('') }
$('#dan').addEventListener('submit', e => { e.preventDefault(); const s = oLink.value.trim(); if (!s) return danTuMay(); if (laLink(s)) { if (them(s)) xoaO() } else if (e.submitter && e.submitter.id === 'nut-dan' && document.activeElement !== oLink) xoaO(); else oLink.blur() })
$('#nut-dan').onclick = e => { if (e.currentTarget.dataset.k === 'dong') { e.preventDefault(); xoaO() } }
oLink.addEventListener('input', () => { doiNut(); clearTimeout(henTim); henTim = setTimeout(() => tim(oLink.value), 110) })
oLink.addEventListener('keydown', e => { if (e.key === 'Escape') xoaO() })
oLink.addEventListener('paste', () => setTimeout(() => { if (laLink(oLink.value) && them(oLink.value)) xoaO() }))
addEventListener('scroll', () => than.classList.toggle('cuon', scrollY > 240), { passive: true })

/* ---------- gửi bạn, nhận từ bạn ---------- */
const linkGui = f => { const u = new URL('./', location.href); if (f) u.hash = new URLSearchParams({ link: linkTap(f, f.tap), ten: f.ten }); return u.href }
async function gui(f) { try { if (navigator.share && LOAI === 'dt') await navigator.share({ title: f.ten, text: f.ten + (coTap(f) ? ', tập ' + f.tap : ''), url: linkGui(f) }); else { await navigator.clipboard.writeText(linkGui(f)); bao('Đã chép link, dán gửi bạn là mở được') } } catch (e) { if (e.name !== 'AbortError') bao('Máy này chưa cho gửi') } }
function nhanLink() {
  if (!/[#&]link=/.test(location.hash)) return
  const p = new URLSearchParams(location.hash.slice(1)); history.replaceState(null, '', location.pathname)
  const chu = p.get('link') || '', ten = p.get('ten') || tenTuChu(p.get('trang') || ''), f = doc(chu, ten); if (f.loi) return bao(f.loi)
  const h = $('#nhan'); $('#nhan-bia').replaceChildren(bia({ ten: f.ten })); $('#nhan-chu').textContent = (coTap(f) ? 'Tập ' + f.tap + ' ở ' : 'Ở ') + tenMien(f); h.returnValue = ''; h.showModal()
  h.onclose = () => { if (h.returnValue === 'them') them(chu, ten) }
}
addEventListener('hashchange', nhanLink)

/* ---------- sửa, xoá ---------- */
function moSua(f) {
  const h = $('#sua'), t = $('#s-ten'), s = $('#s-so'); t.value = f.ten; s.value = f.so || ''; s.closest('form').querySelectorAll('[for=s-so], #s-so').forEach(e => e.hidden = f.truoc == null || !!f.co); h.returnValue = ''; h.showModal()
  h.onclose = () => { if (h.returnValue !== 'luu') return; const ten = t.value.trim(); if (ten && ten !== f.ten) { f.ten = ten; f.suaTay = true; noi({ rapGhi: { khoa: f.khoa, ten } }) } if (f.truoc != null && !f.co) f.so = Math.max(0, parseInt(s.value) || 0) && Math.max(f.tap, parseInt(s.value)); luu(); ve(); vePhim() }
  $('#s-xoa').onclick = () => { h.close(''); xoaPhim(f) }
}
function xoaPhim(f) {
  const i = phim.indexOf(f), cu = chon; if (i < 0) return; const lam = () => { phim.splice(i, 1); bo[f.khoa] = Date.now(); if (chon === f.id) chon = ''; luu(); noi({ rapGhi: { khoa: f.khoa, xoa: 1 } }); ve(); bao('Đã xoá ' + f.ten, 'Hoàn tác', () => { phim.splice(i, 0, f); delete bo[f.khoa]; chon = cu; luu(); noi({ rapGhi: { khoa: f.khoa, lai: 1 } }); ve() }) }
  if (pMo === f) { lui(); setTimeout(lam, 60) } else lam()
}
$('#sua').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close('') })
let henBao
function bao(chu, nhan, lam) { const b = $('#bao'); b.replaceChildren(tao('span', '', chu)); if (nhan) b.append(nut('', '', () => { b.hidePopover(); lam() }, nhan)); if (b.matches(':popover-open')) b.hidePopover(); b.showPopover(); clearTimeout(henBao); henBao = setTimeout(() => b.matches(':popover-open') && b.hidePopover(), nhan ? 6500 : 3800) }

/* ---------- tiện ích trả lại phim đang xem dở và các trang phim đã vào ---------- */
function nhanVe(xem, tr) {
  let moi = null, doiGi = false
  for (const [khoa, x] of Object.entries(xem)) {
    if (!x || !/^https?:/.test(x.link)) continue; const luc = x.luc || 0, p = doc(x.link, x.ten); if (p.loi || (bo[khoa] || 0) >= Math.max(luc, x.ltich || 0)) continue
    let f = phim.find(y => y.khoa === khoa); if (f && (f.luc || 0) >= luc && (f.ltich || 0) >= (x.ltich || 0) && !(x.mau && !f.mau) && !(x.co && x.co !== f.co)) continue
    if (!f) { f = { id: ma() }; phim.push(f) } doiGi = true
    if ((x.ltich || 0) > (f.ltich || 0)) { f.thich = !!x.thich; f.ltich = x.ltich }
    if (luc >= (f.luc || 0)) { const ten = f.suaTay ? f.ten : x.ten || p.ten; Object.assign(f, p, { khoa, ten, tap: x.tap || 0, vt: x.vt || {}, luc }); if (x.da != null) f.da = x.da; else f.xa = x.xa || 0; if (luc && (!moi || luc > moi.luc)) moi = f }
    if (/^https?:/.test(x.bia)) f.anh = kin(x.bia); for (const k of ['co', 'mau', 'haiBan', 'banNay', 'goc', 'loi']) if (x[k] != null) f[k] = x[k]
  }
  if (moi) chon = moi.id; trang = Object.fromEntries(Object.entries(tr).filter(([o]) => /^https?:\/\/[^/]+$/.test(o))); if (doiGi) luu(); veKho(); if (doiGi) { veBang(); veHang(); vePhim() }
}
addEventListener('message', e => {
  const m = e.data; if (e.source !== window || !m) return
  if (m.rapXem && !may) nhanVe(m.rapXem, m.rapTrang || {})
  if (m.rapDsCua) { doiDs.get(m.rapDsCua)?.(m.ds || []); doiDs.delete(m.rapDsCua) }
  if (m.rapMau) { dangHoi.get(m.rapMau)?.(m.mau || ''); dangHoi.delete(m.rapMau) }
})
const hoiVe = () => { if (tienIch()) noi({ rapHoi: 1 }) }
addEventListener('pageshow', () => { clearTimeout(henCho); cho.an_(); hoiVe() }); addEventListener('focus', hoiVe)

/* ---------- cuối trang, hộp cài ---------- */
let moiCai = null
function veChan() {
  const la = /iPhone|iPad/.test(UA), daCai = matchMedia('(display-mode: standalone)').matches || navigator.standalone, con = []
  if (tienIch() && tienIch() !== TIEN_ICH) con.push(nut('phu-nut kinh', '', moCai, 'Tiện ích có bản mới'))
  if (moiCai) con.push(nut('phu-nut kinh', '', async () => { const m = moiCai; moiCai = null; m.prompt(); await m.userChoice; veChan() }, 'Cài Rạp vào máy'))
  if (la && !daCai) con.push(tao('p', '', 'Muốn có Rạp ngoài màn hình chính thì bấm Chia sẻ, Xem thêm, rồi Thêm vào Màn hình chính. Nên làm trước khi dán phim, vì Rạp ngoài đó giữ phim riêng.'))
  con.push(tao('p', '', 'Phim đang xem chỉ nằm trong máy này. Bản ' + BAN + (tienIch() ? ', tiện ích ' + tienIch() : ''))); $('#chan').replaceChildren(...con)
}
$('#cai-xong').onclick = () => location.reload()
$('#cai').addEventListener('close', () => { if (!tienIch()) { doi = ''; nhoDoi('') } })
$('#cai-gui').onclick = () => { const f = nay(); f ? gui(f) : navigator.share?.({ title: 'Rạp', url: linkGui() }).catch(() => { }) }
$('#cai-chep').onclick = async e => { try { await navigator.clipboard.writeText(linkGui(nay())); e.target.textContent = 'Đã chép' } catch { } }
$('#chep-dc').textContent = TRANG_CAI; $('#chep-dc').setAttribute('aria-label', 'Chép địa chỉ ' + TRANG_CAI)
$('#chep-dc').onclick = async e => { try { await navigator.clipboard.writeText(TRANG_CAI); e.target.classList.add('da-chep'); setTimeout(() => e.target.classList.remove('da-chep'), 2500) } catch { } }
new MutationObserver(coTienIch).observe(document.documentElement, { attributeFilter: ['data-tien-ich'] })

/* ---------- chạy ---------- */
addEventListener('pagehide', () => may?.ghi?.())
addEventListener('storage', e => { if (e.key === KHO && !may) { ({ phim, chon, bo } = doKho()); pMo = pMo && phim.find(f => f.id === pMo.id) || null; ve(); vePhim() } })
addEventListener('beforeinstallprompt', e => { e.preventDefault(); moiCai = e; veChan() })
addEventListener('appinstalled', () => { moiCai = null; veChan() })
doiNut(); ve(); veChan(); nhanLink(); hoiVe()
try { doi = sessionStorage.getItem('rapDoi') || '' } catch { }
if (doi && tienIch()) coTienIch(); else if (doi) { moCai(); $('#cai-chua').hidden = false }          // bấm "Đã cài xong" mà chưa thấy tiện ích
document.documentElement.dataset.ban = BAN          // canh.js nhìn chỗ này để biết đã đủ bộ
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { })
