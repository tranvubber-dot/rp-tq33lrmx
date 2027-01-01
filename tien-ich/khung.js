// Tạo bằng cong_cu/dong_goi.py, đừng sửa tay
(() => {
  if (window.__rap || window === window.top) return; window.__rap = 1;
  const goc = window.parent === window.top, t0 = Date.now(), gui = o => { if (o.k === 'bam') return bam(); try { window.top.postMessage({ __rapTin: o }, '*') } catch (_) {} };
  if (/(^|\.)(challenges\.cloudflare\.com|hcaptcha\.com|recaptcha\.net|google\.com|gstatic\.com|doubleclick\.net|googlesyndication\.com)$/.test(location.hostname)) return;
  const moc = (s, t) => { if (window.__rapVet) gui({k: 'vet', v: s + ' ' + Math.round(performance.now()) + 'ms ' + (goc ? 'goc' : 'con'), t: t || 0}) }; moc('ket');          // bản thử: từng việc xảy ra lúc nào kể từ khi khung bắt đầu tải
  let v = null, lan = 0, lucBam = 0, chay = false, tay = false, loiPhat = '';
  const o = e => { const r = e.getBoundingClientRect(); return Math.max(0, r.width) * Math.max(0, r.height) }, dang = x => !x.paused && !x.ended && x.readyState > 2;
  const css = document.createElement('style'); window.__rapCss = css;
  css.textContent = 'html,body{background:#000!important;overflow:hidden!important}html>:not(head):not([data-rap]),html>:not(head) :not([data-rap]){visibility:hidden!important}[data-rap]{visibility:visible!important;transform:none!important;filter:none!important;perspective:none!important;contain:none!important;overflow:visible!important;clip-path:none!important;opacity:1!important;will-change:auto!important;animation:none!important;backdrop-filter:none!important}[data-rap=phim]{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;z-index:2147483647!important;background:#000!important;object-fit:contain!important;object-position:center!important;zoom:1!important}[data-rap-day] [data-rap=phim],[data-rap-day][data-rap=phim]{object-fit:cover!important}[data-rap-mau] video[data-rap=phim]{opacity:0!important}[data-rap-yt] *{pointer-events:none!important}[data-rap-yt] [data-rap-tren]{z-index:2147483647!important}[data-rap-bo][data-rap-bo]{position:fixed!important;left:auto!important;top:auto!important;right:calc(18px + env(safe-area-inset-right))!important;bottom:calc(96px + env(safe-area-inset-bottom))!important;width:max-content!important;height:auto!important;margin:0!important;padding:0!important;z-index:2147483647!important;zoom:1.35!important}[data-rap-bo] [class*=container],[data-rap-bo] button{position:static!important;margin:0!important}[data-rap-bo],[data-rap-bo] *{pointer-events:auto!important}[data-rap-qc][data-rap-qc]{position:fixed!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;width:var(--rw)!important;height:var(--rh)!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;margin:0!important;transform:translate(-50%,-50%) scale(var(--rk))!important;transform-origin:50% 50%!important;z-index:2147483647!important;background:#000!important;zoom:1!important}[data-rap-qc][data-rap-qc],[data-rap-qc][data-rap-qc] *{visibility:visible!important}';
  const phong = e => {
    if (e.dataset.rap === 'phim' && e.parentElement && e.parentElement.dataset.rap && css.isConnected) return;
    document.querySelectorAll('[data-rap]').forEach(x => x.removeAttribute('data-rap'));
    for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) p.dataset.rap = 'duong';
    e.dataset.rap = 'phim'; (document.head || document.documentElement).append(css); window.scrollTo(0, 0); if (goc) khoaCo();
  };
  // khoá cỡ trang: xoay máy hay trang tự đặt cỡ thì iOS hay phóng khung lên, phim bị cắt mép
  const CO = 'width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
  const khoaCo = () => { const m = [...document.querySelectorAll('meta[name=viewport]')]; if (m.length === 1 && m[0].content === CO) return; m.forEach(x => x.remove()); const x = document.createElement('meta'); x.name = 'viewport'; x.content = CO; (document.head || document.documentElement).append(x) };
  const tra = () => { document.querySelectorAll('[data-rap]').forEach(x => x.removeAttribute('data-rap')); css.remove() };
  window.addEventListener('message', e => {
    if (!goc && e.data && e.data.__rap === 'tha' && e.source === window.parent) return window.__rapTha();
    if (!e.data || !/^(phong|khong)$/.test(e.data.__rap)) return; const f = [...document.querySelectorAll('iframe')].find(x => x.contentWindow === e.source);
    if (e.data.__rap === 'khong') { if (f && goc) hongBan = true; else if (f) window.parent.postMessage({__rap: 'khong'}, '*'); return }
    if (f) { chay = true; phong(f); if (!goc) window.parent.postMessage({__rap: 'phong'}, '*') }
  });
  // ---- quảng cáo của trang có bản quyền (WeTV): họ dừng phim, chạy mấy clip rồi mở phim lại. Bày nguyên ô quảng cáo ra giữa màn cho chạy hết, không chặn, không bỏ qua
  let qc = null, qBao = false, qLuc = 0;
  const laQc = x => window.__rapQc && x.title === 'Advertisement', thaQc = () => { if (!qc) return; qc.removeAttribute('data-rap-qc'); ['--rw', '--rh', '--rk'].forEach(k => qc.style.removeProperty(k)); qc = null };
  const bayQc = x => {
    let e = x; while (e.parentElement && e.parentElement !== document.body && !e.querySelector('iframe[src*="imasdk"]')) e = e.parentElement; if (!e.querySelector('iframe[src*="imasdk"]')) e = x.parentElement || x;
    if (qc !== e) { thaQc(); qc = e; const w = Math.max(e.offsetWidth, x.offsetWidth) || innerWidth, h = Math.max(e.offsetHeight, x.offsetHeight) || w * 9 / 16; e.__co = [w, h]; e.style.setProperty('--rw', w + 'px'); e.style.setProperty('--rh', h + 'px'); e.setAttribute('data-rap-qc', '') }
    e.style.setProperty('--rk', Math.min(innerWidth / e.__co[0], innerHeight / e.__co[1])); if (window.__rapIm) x.muted = true;
    for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) if (!p.dataset.rap) p.dataset.rap = 'duong'; if (!css.isConnected) { (document.head || document.documentElement).append(css); if (goc) khoaCo() }
  };
  // nút "Bỏ qua" của chính YouTube: đưa lên trên hình cho anh tự bấm được
  let bo = null; const thaBo = () => { if (bo) { bo.removeAttribute('data-rap-bo'); bo = null } document.querySelectorAll('[data-rap-tren]').forEach(x => x.removeAttribute('data-rap-tren')); document.documentElement.removeAttribute('data-rap-yt') };
  const nutBo = p => {
    const n = p.querySelector('.ytp-ad-skip-button-slot,.ytp-ad-skip-button-container,.ytp-skip-ad'); if (bo && bo !== n) thaBo(); document.documentElement.setAttribute('data-rap-yt', ''); if (!n) return; bo = n; n.setAttribute('data-rap-bo', '');          // tay chỉ chạm được đúng nút đó, khỏi lỡ mở trang của nhà quảng cáo
    for (let e = n; e && e !== document.documentElement; e = e.parentElement) { if (!e.dataset.rap) e.dataset.rap = 'duong'; if (e !== n && e !== p && p.contains(e)) e.setAttribute('data-rap-tren', '') } for (const e of n.querySelectorAll('*')) if (e.dataset && !e.dataset.rap) e.dataset.rap = 'duong';
  };
  const tim = () => {
    const moi = [...document.querySelectorAll('video')].filter(x => !laQc(x)), phim = x => x.duration > 90 && isFinite(x.duration);
    // chọn trúng phim rồi thì giữ luôn. Lúc tua phim khựng một nhịp để nạp, đừng nhảy qua clip quảng cáo đang chạy cạnh đó (31/12)
    if (v && v.isConnected && phim(v)) { const k = moi.find(x => x !== v && dang(x) && phim(x) && x.duration > Math.max(600, v.duration * 2)); if (!k) { for (const x of moi) if (x !== v && !x.muted) x.muted = true; return v } return k }
    const ds = moi.filter(x => x.dataset.rap === 'phim' || o(x) > 24000 && !(x.loop && x.muted && !phim(x)));
    return ds.sort((a, b) => phim(b) - phim(a) || dang(b) - dang(a) || o(b) - o(a))[0] || null;
  };
  const NUT = '.vjs-big-play-button,.plyr__control--overlaid,.jw-display-icon-display,.jw-icon-display,.fp-play,.art-state,.art-control-play,.dplayer-play-icon,.mejs__overlay-play,.ytp-large-play-button,[class*="big-play"],[class*="bigplay"],[class*="btn-play"],[class*="play-btn"],[class*="play-button"],[class*="playbutton"],[class*="play_button"],[id*="play-btn"],[id*="btn-play"],button[aria-label*="Play" i],button[title*="Play" i],[aria-label="Phát"]';
  // trang bắt xác minh thì đưa ra cho anh tự bấm. Ô xác minh của khung bình luận, khung đăng nhập nằm dưới cuối trang hay đang giấu thì không phải: tính nhầm là phim không mở (31/12)
  const XM = '.cf-turnstile,.g-recaptcha,.h-captcha,iframe[src*="challenges.cloudflare"],iframe[src*="hcaptcha"],iframe[src*="recaptcha/api2/bframe"]';
  const xacMinh = () => /just a moment|attention required|verify you are human|xác minh/i.test(document.title) || !!document.querySelector('#challenge-form,#challenge-running') || [...document.querySelectorAll(XM)].some(x => { const r = x.getBoundingClientRect(); return r.width > 90 && r.height > 36 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && getComputedStyle(x).visibility !== 'hidden' && !x.closest('[class*="comment" i],[id*="comment" i]') });
  const di = x => { const a = x.closest('a[href]'); if (!a) return false; try { const u = new URL(a.href, location.href); return /^http/.test(u.protocol) && u.pathname + u.search !== location.pathname + location.search } catch (_) { return false } };          // nút phát nằm trong link qua trang khác là bìa của phim khác, đừng đụng
  let lucDung = 0;
  const bam = kia => {          // như ngón tay chạm nút phát. kia: mẩu quảng cáo hết rồi mà phim chưa vô, chỉ bấm nút chứ đừng phát lại mẩu đó
    if (!kia && v && !v.paused && v.readyState < 3 && Date.now() - lucDung < 8000) return;
    if (!kia && v && (v.currentSrc || v.src || v.querySelector('source'))) { v.play().catch(e => { loiPhat = e && e.name || '?'; if (loiPhat === 'NotAllowedError') gui({ k: 'xin' }) }); if (lan % 3 < 2) return }
    const n = [...document.querySelectorAll(NUT)].filter(x => o(x) > 300 && getComputedStyle(x).visibility !== 'hidden' && !di(x)).sort((a, b) => o(b) - o(a))[0];
    if (n) return n.click();
    const k = [...document.querySelectorAll('[id*="player" i],[class*="player" i],video')].filter(x => o(x) > 30000 && x.getBoundingClientRect().top < innerHeight).sort((a, b) => o(b) - o(a))[0]; if (!k) return;
    const r = k.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (e && e.tagName !== 'IFRAME' && k.contains(e) && !e.closest('a[href^="http"]') && !e.closest(XM)) e.click();
  };
  // ---- nhiều trang cho chạy mẩu quảng cáo ngay trong ô phim trước khi vô phim, hết mẩu thì đứng đợi bấm "Bỏ qua". App giấu hết nút của trang nên phải bấm giùm, không thôi phim đứng chết ở đó (31/12)
  const laYt = /(^|\.)youtube(-nocookie)?\.com$/.test(location.hostname), mau = x => !laYt && !window.__rapQc && !x.__rapPhim && x.duration > 0 && x.duration <= 90;
  const BO = /^\s*(?:skip(?:\s+(?:this\s+)?ads?|\s+in\s+\d+\s*s?)?|(?:bỏ qua|tắt|đóng)(?:\s+(?:quảng cáo|qc))?|close(?:\s+ads?)?|vào xem phim)\s*[»›>✕×]*\s*$/iu; let mauTu = 0, mauHet = 0, mauCuoi = 0, mauBao = false, mauCam = false;
  const boQua = () => { const n = [...document.querySelectorAll('[class*="skip" i],[id*="skip" i],button,[role=button]')].find(x => x.offsetWidth > 8 && x.offsetHeight > 8 && !x.disabled && x.getAttribute('aria-disabled') !== 'true' && BO.test((x.textContent || '').normalize('NFC')) && !di(x)); if (n) n.click(); return !!n };
  const choMau = () => {          // true: đang là mẩu quảng cáo, đừng bày ra như phim
    const nay = Date.now(); if (!mauTu) mauTu = nay; mauCuoi = nay; if (!mauBao) { mauBao = true; mauCam = v.muted; document.documentElement.setAttribute('data-rap-mau', ''); gui({k: 'mau', v: true}) }; if (!v.muted) v.muted = true; if (boQua()) return true;
    if (v.ended) { if (!mauHet) mauHet = nay; if (nay - mauHet > 4500) { v.__rapPhim = 1; mauHet = 0; xongMau(); v.currentTime = 0; v.play().catch(() => {}); return false } if (nay - lucBam > 1200) { lucBam = nay; bam(true) } return true }          // hết mẩu mà chẳng có gì vô thay: thì ra nó là phim ngắn, chiếu lại từ đầu
    mauHet = 0; if (nay - mauTu > 75000) { v.__rapPhim = 1; xongMau(); return false }
    if (v.__rapMau !== v.currentSrc) { v.__rapMau = v.currentSrc; v.__rapNhay = 0; v.__rapGap = nay; setTimeout(nhip, 210) }          // mẩu vừa vô là nhảy tới cuối liền. Trước 0.25 đứng chờ hơn hai giây, lần nào mở phim cũng mất ba giây ở đây (01/01/2027). Trang không chịu nhảy thì lát sau nhảy lại
    if (v.readyState > 0 && v.duration - v.currentTime > 1 && v.__rapNhay < 4 && nay - v.__rapGap >= [200, 1500, 3000, 6000][v.__rapNhay]) { v.__rapNhay++; v.__rapGap = nay; try { v.currentTime = v.duration - 0.3 } catch (_) {} } if (v.paused) v.play().catch(() => {}); return true
  };
  const xongMau = () => { if (!mauBao) return; mauBao = false; mauTu = 0; document.documentElement.removeAttribute('data-rap-mau'); if (chay && v && !window.__rapIm && !window.__rapCho) v.muted = mauCam; gui({k: 'mau', v: false}) };
  // ---- thuyết minh hay vietsub: có trang để nút chọn ngay trong tập, chung một hàng đủ hai loại
  const BAN = window.__rapBan || '', loaiBan = s => { s = (s || '').normalize('NFC'); const t = /thuyết\s?minh|lồng\s?tiếng/i.test(s), v = /vi[eệ]t\s?sub|phụ\s?đề/i.test(s); return t === v ? '' : t ? 'tm' : 'vs' }, chuNut = x => (x.textContent || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  const chuCon = x => chuNut(x).toLowerCase().replace(/thuyết\s?minh|lồng\s?tiếng|vi[eệ]t\s?sub|phụ\s?đề/g, '').trim(), sangNut = x => /(^|[\s_-])(active|current|selected)([\s_-]|$)/i.test(x.className);
  let hang = null, thuBan = [], lucBan = 0, hongBan = false, choLau = 0, daBao = false;
  const xepBan = () => {
    for (const x of document.querySelectorAll('button,span,a,li,div')) {
      if (x.childElementCount > 2 || !x.parentElement || chuNut(x).length > 30 || loaiBan(chuNut(x)) !== 'tm') continue;
      const ds = [...x.parentElement.children].filter(y => chuNut(y).length < 31 && loaiBan(chuNut(y)) && !y.matches('[data-toggle],[data-bs-toggle],[role=tab],a[href*="/"]') && !y.querySelector('a[href*="/"]'));
      if (ds.includes(x) && ds.some(y => loaiBan(chuNut(y)) === 'vs')) { hang = ds; break }
    }
    if (!hang) return; lucBan = Date.now(); const dau = hang[0], c = chuCon(hang.find(sangNut) || dau), cua = k => hang.filter(x => loaiBan(chuNut(x)) === k).sort((a, b) => (chuCon(b) === c) - (chuCon(a) === c));
    thuBan = [...cua(BAN).slice(0, 4), ...cua(BAN === 'tm' ? 'vs' : 'tm').slice(0, 4)];
    if (thuBan[0] !== dau) dau.parentElement.insertBefore(thuBan[0], dau);          // trang hay tự mở nút đứng đầu hàng: đưa nút đúng bản lên đầu là khỏi mở hai lần
    gui({k: 'ban', co: 'vs,tm', nay: BAN});
  };
  // hàng chỉ có một loại bản: máy này mất phim thì bấm máy kế
  const xepMay = () => {
    for (const x of document.querySelectorAll('button,span,a,li,div')) {
      if (x.childElementCount > 2 || !x.parentElement || chuNut(x).length > 30 || !loaiBan(chuNut(x))) continue;
      const ds = [...x.parentElement.children].filter(y => chuNut(y).length < 31 && loaiBan(chuNut(y)) && !y.matches('a[href*="/"]') && !y.querySelector('a[href*="/"]'));
      if (ds.length > 1 && ds.includes(x)) { const n = ds.find(sangNut) || ds[0]; hang = ds; thuBan = [n, ...ds.filter(y => y !== n)]; lucBan = Date.now(); return }
    }
  };
  const canhBan = () => {
    if (!hang) { if (Date.now() - t0 < 4000) xepBan(); if (!hang && hongBan) xepMay(); return } const n = thuBan[0], lau = Date.now() - lucBan;
    if (!hongBan && !sangNut(n) && lau > 900 && (n.__rapBam || 0) < 2) { n.__rapBam = (n.__rapBam || 0) + 1; lucBan = Date.now(); n.click() }
    else if (!chay && (lau > 6500 || hongBan && lau > 200) && thuBan.length > 1) { if (!hongBan && ++choLau > 1 && loaiBan(chuNut(n)) === BAN) thuBan = [n, ...thuBan.filter(x => loaiBan(chuNut(x)) !== BAN)]; hongBan = false; thuBan.shift(); lucBan = Date.now(); thuBan[0].__rapBam = 1; thuBan[0].click(); const k = loaiBan(chuNut(thuBan[0])); if (k !== BAN && !daBao) { daBao = true; gui({k: 'ban', co: 'vs,tm', nay: k, thieu: 1}) } }          // bản này không ra hình: thử máy khác, rồi mới qua bản kia
  };
  if (goc && BAN && window.__rapMo) xepBan();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !chay) { lan = 0; lucBam = 0; lucBan = Date.now() } });          // quay lại app: thử phát lại từ đầu
  // khung phim chỉ có mỗi dòng "video chưa có": báo trang mẹ biết để thử bản khác
  const trongKhong = () => { const s = document.body ? (document.body.innerText || '').trim() : ''; return s.length < 400 && /chưa có (?:ở|tại|trên)? ?nguồn|(?:video|phim|tập này)[^.\n]{0,24}(?:chưa có|không tồn tại|không tìm thấy|không khả dụng|đã bị xo[áa])|(?:video|file)[^.\n]{0,16}(?:not found|not available|unavailable|was deleted|has been removed)/i.test(s) };
  window.__rapV = () => v; window.__rapBam = () => { if (!chay && !tay) bam() };
  window.__rapDo = () => { const e = v || document.querySelector('[data-rap=phim]'), r = e ? e.getBoundingClientRect() : {}, s = v && v.seekable, b = v && v.buffered, q = x => Math.round((x || 0) * 10) / 10, z = window.visualViewport;
    return [goc ? 'goc' : 'con', loiPhat && 'phat_' + loiPhat, 'lan' + lan, hang ? 'ban_' + chuNut(hang.find(sangNut) || thuBan[0]).replace(/ /g, '_') + '_' + [...document.querySelectorAll('iframe')].filter(x => x.dataset.rap === 'phim').map(x => [...x.src].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1000000007, 0)) : '', 't' + q(v && v.currentTime), 'd' + (v ? q(isFinite(v.duration) ? v.duration : -1) : 'x'), 'sk' + (s && s.length ? q(s.start(0)) + '-' + q(s.end(s.length - 1)) : 0), 'bf' + (b && b.length ? q(b.start(0)) + '-' + q(b.end(b.length - 1)) : 0), 'rs' + (v ? v.readyState : ''), 'ns' + (v ? v.networkState : ''), v && v.seeking ? 'dangtua' : '', v && v.paused ? 'dung' : 'chay', v && v.muted ? 'cam' : '', v ? 'kieu_' + v.webkitPresentationMode + (v.webkitSupportsPresentationMode && v.webkitSupportsPresentationMode('picture-in-picture') ? '' : '_khongpip') : '', v && v.error ? 'loi' + v.error.code : '', v ? (/^blob/.test(v.currentSrc) ? 'blob' : (v.currentSrc.match(/\.(m3u8|mp4|webm)/) || ['', 'khac'])[1]) : '', v ? v.videoWidth + 'x' + v.videoHeight : '', 'o' + [r.left, r.top, r.width, r.height].map(q).join(','), 'man' + innerWidth + 'x' + innerHeight, 'phong' + q(z ? z.scale : 0), e ? getComputedStyle(e).objectFit : ''].filter(Boolean).join(' ') };
  window.__rapDay = c => { document.documentElement.toggleAttribute('data-rap-day', c) };
  window.__rapTay = () => { tay = true; tra() };
  // trang mở sẵn tới lượt chiếu: mở tiếng, chạy, báo luôn mấy khung bên trong
  window.__rapTha = () => { window.__rapCho = 0; document.documentElement.setAttribute('data-rap-tha', ''); for (const f of document.querySelectorAll('iframe')) try { f.contentWindow.postMessage({__rap: 'tha'}, '*') } catch (_) {} if (v && !mauBao) { if (!window.__rapIm) v.muted = false; if (v.paused && v.dataset.rap) v.play().catch(() => {}) } for (const t of [40, 120, 200]) setTimeout(nhip, t) };
  // ---- dấu vân của hình: thu về 9x8 ô, ô này sáng hơn ô bên cạnh thì ghi 1. Cắt bỏ mép trên với mép dưới cho khỏi vướng chữ của đài, phụ đề
  let vc = null, vt = -9, vHong = 0, vLau = 0, vSo = 0;
  const van = () => {
    try {
      const t = performance.now(); if (!vc) { const c = document.createElement('canvas'); c.width = 36; c.height = 32; vc = c.getContext('2d', {willReadFrequently: true}) }
      const W = v.videoWidth, H = v.videoHeight; vc.drawImage(v, W * .04, H * .13, W * .92, H * .68, 0, 0, 36, 32);
      const d = vc.getImageData(0, 0, 36, 32).data, g = new Float32Array(72); let nho = 999, lon = 0, a = 0, b = 0;
      for (let y = 0; y < 32; y++) for (let x = 0; x < 36; x++) { const i = (y * 36 + x) * 4; g[(y >> 2) * 9 + (x >> 2)] += (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 160 }
      for (const x of g) { if (x < nho) nho = x; if (x > lon) lon = x }
      vLau += performance.now() - t; vSo++; if (lon - nho < 14) return {toi: 1};          // màn đen, màn trắng: không nói lên được gì
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const s = g[y * 9 + x] > g[y * 9 + x + 1] + 1.5 ? 1 : 0; if (y < 4) a = a * 2 + s; else b = b * 2 + s }
      return {h: a, l: b};
    } catch (_) { if (++vHong === 2) hoiDoc(); return null }
  };
  // phim phát thẳng bằng máy của iPhone thì trình duyệt giấu hình, trừ khi xin phép trước lúc mở và máy chủ của phim cho. Hỏi thử một lần: danh sách khúc phim với một khúc đều cho thì từ phim sau app xin trước
  const hoiDoc = async () => {
    if (!(window.webkit && webkit.messageHandlers && webkit.messageHandlers.rap)) return; let u = v.currentSrc || ''; gui({k: 'mu', v: u.slice(0, 4) + (v.hasAttribute('crossorigin') ? ' xin' : '')}); if (!/^https?:/.test(u) || v.hasAttribute('crossorigin')) return;
    const nha = new URL(u).host; try {
      for (let i = 0; i < 4; i++) {
        const a = new AbortController(), r = await fetch(u, {credentials: 'omit', signal: a.signal}); if (!r.ok) return a.abort();
        if (!/mpegurl/i.test(r.headers.get('content-type') || '') && !/\.m3u8(\?|$)/i.test(u)) { a.abort(); return gui({k: 'doc', v: location.host + '>' + nha}) }
        const d = (await r.text()).split('\n').map(x => x.trim()).filter(x => x && x[0] !== '#'); if (!d.length) return; u = new URL(d[0], r.url).href;
      }
    } catch (_) {}
  };
  // WeTV hết tập là tự mở tập kế ngay trong khung của họ, app không hay nên vẫn ghi tên tập cũ. Chặn tiếng báo hết lại, để app tự qua tập
  // Chỉ nghe YouTube cũng vậy: hết video là app chọn video sau, đừng để YouTube tự nhảy
  const so = () => window.__rapNghe ? document.documentElement.dataset.rapId || '' : null;
  if (/(^|\.)wetv\.vip$/.test(location.hostname) || window.__rapNghe && laYt) window.addEventListener('ended', e => { if (e.target !== v || !(v.duration > (window.__rapNghe ? 3 : 90)) || window.__rapNghe && document.querySelector('#movie_player.ad-showing')) return; e.stopImmediatePropagation(); gui({k: 'nhip', t: v.currentTime, d: v.duration, p: true, w: false, e: true, i: so()}) }, true);
  // chỉ nghe mà tiếng bị dừng không phải do anh: chạy lại liền. __rapMuon 2 là vừa tắt màn hình, 1 là lúc thường, chờ một nhịp kẻo vừa tháo tai nghe đã kêu ra loa
  const lai = u => { if (!window.__rapMuon || u.ended) return; const n = Date.now(); u.__rapLai = (u.__rapLai || []).filter(x => n - x < 3000); if (u.__rapLai.length > 5) return; u.__rapLai.push(n); const c = () => { if (window.__rapMuon && u.paused && !u.ended) u.play().catch(() => {}) }; window.__rapMuon > 1 ? c() : setTimeout(c, 160) };
  window.__rapVan = () => [vSo, vSo ? Math.round(vLau / vSo * 100) / 100 : 0, vHong].join(' ');
  // quá 5 giây chưa có hình: báo mấy nhà chứa khung phim cho app coi có nhà nào bị nhà mạng chặn không
  let daNha = false; const nhaNgoai = () => { daNha = true; const d = new Set(); for (const x of [...[...document.querySelectorAll('iframe[src],video[src],source[src],script[src]')].map(x => x.src), ...[...document.scripts].filter(x => !x.src && x.textContent.length < 400000).flatMap(x => (x.textContent.replace(/\\\//g, '/').match(/https?:\/\/[^\s\"'<>\\`]+\.(?:m3u8|mpd|mp4)/g) || []).slice(0, 6))]) { try { const u = new URL(x, location.href); if (/^http/.test(u.protocol) && u.hostname && u.hostname !== location.hostname) d.add(u.hostname) } catch (_) {} } if (d.size) gui({k: 'nha', v: [...d].slice(0, 24)}) };
  // ---- nối với phòng chiếu của tiện ích. Phòng chưa cho phép thì nằm im: khung chỉ để đọc trang không bao giờ tự phát
  document.addEventListener('DOMContentLoaded', () => { if (window.__rapMo && goc && BAN && !hang) xepBan(); nhip() });
  document.addEventListener('play', e => { if ((!window.__rapMo || window.__rapCho || window.__rapIm) && /^(VIDEO|AUDIO)$/.test(e.target.tagName)) { e.target.muted = true; if (!window.__rapMo) e.target.pause() } }, true);
  document.addEventListener('keydown', e => { if (!window.__rapMo || e.target.closest && e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return; gui({ k: 'phim', phim: e.key }); if (/^( |Arrow.+|[kfnmp])$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation() } }, true);
  window.addEventListener('message', e => {
    const m = e.data && e.data.__rapLenh; if (!m || e.source !== window.parent && e.source !== window.top) return; const cho = window.__rapCho;
    if (m.ban) window.__rapBan = m.ban; if ('cho' in m) window.__rapCho = m.cho; if ('im' in m) window.__rapIm = m.im; if ('nhin' in m) window.__rapNhin = m.nhin;
    if (m.mo && !window.__rapMo) { window.__rapMo = 1; if (goc && document.readyState !== 'loading' && window.__rapBan && !hang) xepBan(); nhip() }
    if (cho && !window.__rapCho && window.__rapTha) window.__rapTha();
    if (v) {
      if (m.to != null) v.volume = m.to;
      if (('cho' in m || 'im' in m) && !window.__rapCho && !window.__rapIm && chay) v.muted = false;
      if (m.k === 'phat') v.play().catch(x => { if (x && x.name === 'NotAllowedError') gui({ k: 'xin' }) });
      if (m.k === 'dung') v.pause();
      if (m.k === 'tua') v.currentTime = Math.max(0, Math.min((v.duration || 1e9) - .3, m.t));
    } else if (m.k === 'phat') { lan = 0; lucBam = 0; bam() }
    document.querySelectorAll('iframe').forEach(f => { if (f.contentWindow) f.contentWindow.postMessage({ __rapLenh: m }, '*') });
  });
  gui({ k: 'chao' });
  let cu = '', daSan = false, docHong = '';
  const nhip = () => { if (!window.__rapMo) return;
    const x0 = document.documentElement.dataset.rapDoc; if (x0 && x0 !== docHong) { docHong = x0; gui({k: 'dochong', v: x0}) }
    if (goc && !chay && !tay && xacMinh()) { tay = true; gui({k: 'tay', v: 'xacminh'}); return }
    if (window.__rapQc) {
      const q = [...document.querySelectorAll('video')].filter(laQc), x = q.find(x => !x.paused && !x.ended && x.readyState > 1);
      if (x) { qLuc = Date.now(); bayQc(x); if (!qBao) { qBao = true; gui({k: 'qc', v: true}) } return }
      if (qBao) {          // giữa hai clip có một nhịp hở. Hết hẳn thì trang tự mở phim lại, không mở thì mình mở
        const p = tim(), xong = p && dang(p), lau = Date.now() - qLuc; if (!xong && lau < 4500) { const d = q.find(x => x.paused && !x.ended && x.currentTime > 0 && x.duration > 0); if (d && !document.hidden && lau > 900) d.play().catch(() => {}); return }
        qBao = false; thaQc(); gui({k: 'qc', v: false}); if (p && !xong) p.play().catch(() => {})
      }
    }
    if (goc && BAN && !tay) canhBan();
    if (!goc && !daBao && !chay && document.readyState !== 'loading' && !document.querySelector('video') && Date.now() - t0 < 9000 && trongKhong()) { daBao = true; window.parent.postMessage({__rap: 'khong'}, '*') }
    if (!daNha && !chay && !tay && Date.now() - t0 > 5000) nhaNgoai();
    const x = tim(); if (x !== v) { v = x; if (v) { moc('thay_o ' + v.readyState); v.playsInline = true; v.setAttribute('playsinline', ''); if (!v.__rapNghe) { v.__rapNghe = 1; const u = v; u.addEventListener('pause', () => { u.__rapNg = Date.now(); if (window.__rapNghe) lai(u) }); u.addEventListener('webkitpresentationmodechanged', () => gui({k: 'kieu', v: u.webkitPresentationMode, n: u.__rapNg ? Date.now() - u.__rapNg : -1})); if (window.__rapVet) for (const s of ['pause', 'play', 'playing', 'waiting', 'stalled', 'emptied', 'ended', 'webkitpresentationmodechanged', 'enterpictureinpicture', 'leavepictureinpicture']) u.addEventListener(s, () => moc(s, u.currentTime)) } } }
    if (laYt && goc) {          // YouTube đang chạy quảng cáo của họ: báo cho app biết, giây của quảng cáo không tính là giây của video. Không chặn, không tua
      const p = document.getElementById('movie_player'), q = !!p && p.classList.contains('ad-showing');
      if (q && v && (dang(v) || chay)) { if (!qBao) { qBao = true; gui({k: 'qc', v: true}) } if (window.__rapIm || window.__rapCho || window.__rapNghe) v.muted = true; if (window.__rapNghe) { if (v.duration > 0 && v.duration - v.currentTime > .4) try { v.currentTime = v.duration - .1 } catch (_) {} if (v.paused) v.play().catch(() => {}); return } phong(v); nutBo(p); return }
      if (qBao && !q) { qBao = false; thaBo(); gui({k: 'qc', v: false}) }
    }
    if (v && v.paused && !v.ended && !chay && !tay && !mauBao && !document.hidden) { const s = v.currentSrc || v.src; if (s && v.__rapPhat !== s) { v.__rapPhat = s; moc('phat'); v.play().catch(e => { loiPhat = e && e.name || '?'; if (loiPhat === 'NotAllowedError') gui({ k: 'xin' }) }) } }          // ô phim có nguồn là phát liền, đừng đợi tới lượt bấm nút (01/01/2027)
    if (!v || v.paused || v.readyState > 2) lucDung = Date.now(); if (!chay && !tay && v && !(v.duration > 90) && !window.__rapQc && !laYt) boQua();
    if (v && mau(v) && (dang(v) || v.ended || mauTu)) { if (choMau()) return } else if (mauBao && (v && v.duration > 90 || Date.now() - mauCuoi > 9000)) xongMau();
    if (v && (dang(v) || chay && v.dataset.rap)) {
      if (window.__rapIm || window.__rapCho) v.muted = true; else if (window.__rapNghe && v.muted !== !!window.__rapCam) v.muted = !!window.__rapCam;
      if (!chay) { chay = true; if (v.muted && !window.__rapIm && !window.__rapCho) v.muted = false; if (!v.volume) v.volume = 1 }
      if (window.__rapToc && Math.abs(v.playbackRate - window.__rapToc) > 0.01) v.playbackRate = window.__rapToc;
      v.controls = false; phong(v); if (!goc) window.parent.postMessage({__rap: 'phong'}, '*');
      if (window.__rapCho) { if (v.duration > 90 && v.currentTime > 0 && (!v.paused || !daSan)) { daSan = true; v.pause(); gui({k: 'san', d: v.duration}) } return }
      const g = v.currentTime || 0; let h = null; if (window.__rapNhin && vHong < 2 && g < 480 && !document.hidden && !v.seeking && !v.paused && v.readyState > 1 && v.videoWidth && (g < vt || g - vt > (window.__rapNhin > 1 ? .45 : .2))) { vt = g; h = van() }          // __rapNhin 1 là nhìn mỗi giây bốn lần, 2 là hai lần
      gui({k: 'nhip', ...h, t: g, d: isFinite(v.duration) ? v.duration || 0 : 0, p: v.paused, w: v.readyState < 3 && !v.paused, e: v.ended, i: so()});
    } else if (!chay && !tay && document.readyState !== 'loading' && lan < 14 && Date.now() - lucBam > 900 && Date.now() - t0 > 500 && !(goc && xacMinh())) { lucBam = Date.now(); lan++; moc('bam' + lan); if (lan % 5 === 4) bam(); else gui({k: 'bam'}) }
  };
  setInterval(nhip, 250); setTimeout(nhip, 505); for (const k of ['loadstart', 'loadedmetadata', 'canplay', 'playing', 'ended']) document.addEventListener(k, e => { if (e.target instanceof HTMLVideoElement && (!chay || mauBao)) setTimeout(nhip, 0) }, true);          // phim vừa có hình là biết liền, khỏi đợi nhịp sau
})();
