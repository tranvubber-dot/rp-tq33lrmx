// Tạo bằng cong_cu/dong_goi.py, đừng sửa tay
(() => {
  if (window.__rap || window === window.top) return; window.__rap = 1;
  const goc = window.parent === window.top, t0 = Date.now(), gui = o => { if (o.k === 'bam') return bam(); try { window.top.postMessage({ __rapTin: o }, '*') } catch (_) {} };
  if (/(^|\.)(challenges\.cloudflare\.com|hcaptcha\.com|recaptcha\.net|google\.com|gstatic\.com|doubleclick\.net|googlesyndication\.com)$/.test(location.hostname)) return;
  let v = null, lan = 0, lucBam = 0, chay = false, tay = false, loiPhat = '';
  const o = e => { const r = e.getBoundingClientRect(); return Math.max(0, r.width) * Math.max(0, r.height) }, dang = x => !x.paused && !x.ended && x.readyState > 2;
  const css = document.createElement('style');
  css.textContent = 'html,body{background:#000!important;overflow:hidden!important}html>:not(head):not([data-rap]),html>:not(head) :not([data-rap]){visibility:hidden!important}[data-rap]{visibility:visible!important;transform:none!important;filter:none!important;perspective:none!important;contain:none!important;overflow:visible!important;clip-path:none!important;opacity:1!important;will-change:auto!important;animation:none!important;backdrop-filter:none!important}[data-rap=phim]{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;z-index:2147483647!important;background:#000!important;object-fit:contain!important;object-position:center!important;zoom:1!important}[data-rap-day] [data-rap=phim],[data-rap-day][data-rap=phim]{object-fit:cover!important}';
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
    if (!e.data || !/^(phong|khong)$/.test(e.data.__rap)) return; const f = [...document.querySelectorAll('iframe')].find(x => x.contentWindow === e.source);
    if (e.data.__rap === 'khong') { if (f && goc) hongBan = true; else if (f) window.parent.postMessage({__rap: 'khong'}, '*'); return }
    if (f) { chay = true; phong(f); if (!goc) window.parent.postMessage({__rap: 'phong'}, '*') }
  });
  const tim = () => {
    const moi = [...document.querySelectorAll('video')], phim = x => x.duration > 90 && isFinite(x.duration);
    // chọn trúng phim rồi thì giữ luôn. Lúc tua phim khựng một nhịp để nạp, đừng nhảy qua clip quảng cáo đang chạy cạnh đó (31/12)
    if (v && v.isConnected && phim(v)) { const k = moi.find(x => x !== v && dang(x) && phim(x) && x.duration > Math.max(600, v.duration * 2)); if (!k) { for (const x of moi) if (x !== v && !x.muted) x.muted = true; return v } return k }
    const ds = moi.filter(x => x.dataset.rap === 'phim' || o(x) > 24000 && !(x.loop && x.muted && !phim(x)));
    return ds.sort((a, b) => phim(b) - phim(a) || dang(b) - dang(a) || o(b) - o(a))[0] || null;
  };
  const NUT = '.vjs-big-play-button,.plyr__control--overlaid,.jw-display-icon-display,.jw-icon-display,.fp-play,.art-state,.art-control-play,.dplayer-play-icon,.mejs__overlay-play,.ytp-large-play-button,[class*="big-play"],[class*="bigplay"],[class*="btn-play"],[class*="play-btn"],[class*="play-button"],[class*="playbutton"],[class*="play_button"],[id*="play-btn"],[id*="btn-play"],button[aria-label*="Play" i],button[title*="Play" i],[aria-label="Phát"]';
  const xacMinh = () => /just a moment|attention required|verify you are human|xác minh/i.test(document.title) || document.querySelector('#challenge-form,#challenge-running,.cf-turnstile,.g-recaptcha,.h-captcha,iframe[src*="challenges.cloudflare"],iframe[src*="hcaptcha"],iframe[src*="recaptcha/api2/bframe"]');
  const bam = () => {          // như ngón tay chạm nút phát
    if (v && (v.currentSrc || v.src || v.querySelector('source'))) { v.play().catch(e => { loiPhat = e && e.name || '?'; if (loiPhat === 'NotAllowedError') gui({ k: 'xin' }) }); if (lan % 3 < 2) return }
    const di = x => { const a = x.closest('a[href]'); if (!a) return false; try { const u = new URL(a.href, location.href); return /^http/.test(u.protocol) && u.pathname + u.search !== location.pathname + location.search } catch (_) { return false } };          // nút phát nằm trong link qua trang khác là bìa của phim khác, đừng đụng
    const n = [...document.querySelectorAll(NUT)].filter(x => o(x) > 300 && getComputedStyle(x).visibility !== 'hidden' && !di(x)).sort((a, b) => o(b) - o(a))[0];
    if (n) return n.click();
    const k = [...document.querySelectorAll('[id*="player" i],[class*="player" i],video')].filter(x => o(x) > 30000 && x.getBoundingClientRect().top < innerHeight).sort((a, b) => o(b) - o(a))[0]; if (!k) return;
    const r = k.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (e && e.tagName !== 'IFRAME' && k.contains(e) && !e.closest('a[href^="http"]')) e.click();
  };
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
  if (goc && BAN) xepBan();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !chay) { lan = 0; lucBam = 0; lucBan = Date.now() } });          // quay lại app: thử phát lại từ đầu
  // khung phim chỉ có mỗi dòng "video chưa có": báo trang mẹ biết để thử bản khác
  const trongKhong = () => { const s = document.body ? (document.body.innerText || '').trim() : ''; return s.length < 400 && /chưa có (?:ở|tại|trên)? ?nguồn|(?:video|phim|tập này)[^.\n]{0,24}(?:chưa có|không tồn tại|không tìm thấy|không khả dụng|đã bị xo[áa])|(?:video|file)[^.\n]{0,16}(?:not found|not available|unavailable|was deleted|has been removed)/i.test(s) };
  window.__rapV = () => v; window.__rapBam = () => { if (!chay && !tay) bam() };
  window.__rapDo = () => { const e = v || document.querySelector('[data-rap=phim]'), r = e ? e.getBoundingClientRect() : {}, s = v && v.seekable, b = v && v.buffered, q = x => Math.round((x || 0) * 10) / 10, z = window.visualViewport;
    return [goc ? 'goc' : 'con', loiPhat && 'phat_' + loiPhat, 'lan' + lan, hang ? 'ban_' + chuNut(hang.find(sangNut) || thuBan[0]).replace(/ /g, '_') + '_' + [...document.querySelectorAll('iframe')].filter(x => x.dataset.rap === 'phim').map(x => [...x.src].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1000000007, 0)) : '', 't' + q(v && v.currentTime), 'd' + (v ? q(isFinite(v.duration) ? v.duration : -1) : 'x'), 'sk' + (s && s.length ? q(s.start(0)) + '-' + q(s.end(s.length - 1)) : 0), 'bf' + (b && b.length ? q(b.start(0)) + '-' + q(b.end(b.length - 1)) : 0), 'rs' + (v ? v.readyState : ''), 'ns' + (v ? v.networkState : ''), v && v.seeking ? 'dangtua' : '', v && v.paused ? 'dung' : 'chay', v ? 'kieu_' + v.webkitPresentationMode + (v.webkitSupportsPresentationMode && v.webkitSupportsPresentationMode('picture-in-picture') ? '' : '_khongpip') : '', v && v.error ? 'loi' + v.error.code : '', v ? (/^blob/.test(v.currentSrc) ? 'blob' : (v.currentSrc.match(/\.(m3u8|mp4|webm)/) || ['', 'khac'])[1]) : '', v ? v.videoWidth + 'x' + v.videoHeight : '', 'o' + [r.left, r.top, r.width, r.height].map(q).join(','), 'man' + innerWidth + 'x' + innerHeight, 'phong' + q(z ? z.scale : 0), e ? getComputedStyle(e).objectFit : ''].filter(Boolean).join(' ') };
  window.__rapDay = c => { document.documentElement.toggleAttribute('data-rap-day', c) };
  window.__rapTay = () => { tay = true; tra() };
  // ---- nối với phòng chiếu của tiện ích
  document.addEventListener('play', e => { if ((window.__rapCho || window.__rapIm) && e.target.tagName === 'VIDEO') e.target.muted = true }, true);
  document.addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea,select')) return; gui({ k: 'phim', phim: e.key }); if (/^( |Arrow.+|[kfnp])$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation() } }, true);
  window.addEventListener('message', e => {
    const m = e.data && e.data.__rapLenh; if (!m || e.source !== window.parent && e.source !== window.top) return;
    if ('cho' in m) window.__rapCho = m.cho; if ('im' in m) window.__rapIm = m.im;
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
  setInterval(() => {
    if (goc && !chay && !tay && xacMinh()) { tay = true; gui({k: 'tay', v: 'xacminh'}); return }
    if (goc && BAN && !tay) canhBan();
    if (!goc && !daBao && !chay && document.readyState !== 'loading' && !document.querySelector('video') && Date.now() - t0 < 9000 && trongKhong()) { daBao = true; window.parent.postMessage({__rap: 'khong'}, '*') }
    const x = tim(); if (x !== v) { v = x; if (v) { v.playsInline = true; v.setAttribute('playsinline', ''); if (!v.__rapNghe) { v.__rapNghe = 1; v.addEventListener('webkitpresentationmodechanged', () => gui({k: 'kieu', v: v.webkitPresentationMode})) } } }
    if (v && (dang(v) || chay && v.dataset.rap)) {
      if (window.__rapIm || window.__rapCho) v.muted = true;
      if (!chay) { chay = true; if (v.muted && !window.__rapIm && !window.__rapCho) v.muted = false; if (!v.volume) v.volume = 1 }
      v.controls = false; phong(v); if (!goc) window.parent.postMessage({__rap: 'phong'}, '*');
      if (window.__rapCho) { if (v.duration > 90 && v.currentTime > 0) { if (!v.paused) v.pause(); gui({k: 'san', d: v.duration}) } return }
      gui({k: 'nhip', t: v.currentTime || 0, d: isFinite(v.duration) ? v.duration || 0 : 0, p: v.paused, w: v.readyState < 3 && !v.paused, e: v.ended});
    } else if (!chay && !tay && document.readyState !== 'loading' && lan < 14 && Date.now() - lucBam > 900 && Date.now() - t0 > 500 && !(goc && xacMinh())) { lucBam = Date.now(); lan++; if (lan % 5 === 4) bam(); else gui({k: 'bam'}) }
  }, 250);
})();
