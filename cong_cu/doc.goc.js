// Đọc một trang phim ngay trong trình duyệt của người xem: nhìn trang như người nhìn rồi chép lại tên phim, bìa, từng tập. Chỉ chạy khi phòng chiếu nhờ.
(() => {
  if (window.__rapDocJs || window === window.top || window.parent !== window.top) return
  window.__rapDocJs = 1
  const { laNha } = /*CHU*/0
  const SOI = () => (/*SOI*/0), THEM = () => (/*THEM*/0), OTIM = () => (/*OTIM*/0)
  const KHUC = co => { /*KHUC*/ }
  const DU = async i => { /*DU*/ }
  const { HOC, NHANH, MUCBAY } = (() => {
    /*DONGHE*/
    return { HOC: async co => { /*HOC*/ }, NHANH: async ds => { /*NHANH*/ }, MUCBAY: async co => { /*MUCBAY*/ } }
  })()

  const ngu = g => new Promise(r => setTimeout(r, g * 1000))
  /** phim đang chiếu trong chính trang này thì mọi thứ khác của trang đang giấu: mở ra một nhịp để đọc rồi giấu lại, mắt không kịp thấy */
  function soi(k, tr) {
    window.__dtDs = /^(ds|tim|muc)$/.test(k) ? 1 : 0; window.__dtTim = k === 'tim' ? 1 : 0; window.__dtTr = tr || 1; const c = window.__rapCss && window.__rapCss.sheet, bat = c && !c.disabled; if (bat) c.disabled = true
    try { return JSON.parse(SOI()) } catch { return null } finally { if (bat) c.disabled = false }
  }
  async function gomKhuc(x) {          // danh sách tập chia khúc 1-30, 31-60: mở từng khúc, gom cho đủ
    const co = () => [...new Set([...x.tap.map(t => t[0]), ...x.ban.map(t => t[1])])]; if (co().length < 2) return x
    for (let i = 0; i < 40; i++) {
      if (KHUC(co()) !== 1) break; await ngu(.6); const y = soi('phim', 1); if (!y) continue
      x.vip = [...new Set([...x.vip, ...y.vip])]; for (const t of y.tap) if (!x.tap.some(a => a[0] === t[0])) x.tap.push(t); for (const t of y.ban) if (!x.ban.some(a => a[0] === t[0] && a[1] === t[1])) x.ban.push(t)
    }
    return x
  }
  /** chờ trang bày xong. k: phim, ds (nhiều phim), link (chưa biết là gì), tim (kết quả ô tìm), muc (một mục của web) */
  async function cho(k, tr = 1) {
    let yen = 0, so = -1, xm = 0, x = null; const mat = [404, 410].includes(performance.getEntriesByType('navigation')[0]?.responseStatus)
    for (let n = 1; n <= 115; n++) {
      await ngu(.35); x = soi(k, tr); if (!x) continue; if (x.xm) { if (++xm > 10) return { xm: 1 }; continue } xm = 0
      const giay = n * .35, dem = x.tap.length + (k === 'phim' ? x.ban.length : x.the.length), du = x.dau === 'complete' || giay > 6, co = x.the.length; if (x.dau === 'loading' && giay < 9) continue
      const tim = k === 'link' && co < 4 && x.tap.length < 2 && (laNha(location.href) || !x.choi && !x.nut)          // web dựng bằng mã phải kéo xuống mới bày ra
      if (k !== 'phim') scrollTo(0, k !== 'link' || tim || giay < 2.4 ? document.documentElement.scrollHeight * Math.min(1, n % 8 / 6 + .15) : 0)
      if (dem === so) yen++; else { so = dem; yen = 0 } if (mat && giay > 3 && dem < 2) return x          // trang báo không còn thì khỏi chờ
      if (k === 'phim' && yen > 1 && (x.tap.length > 1 && giay > 1 || du && giay > 1.4)) return gomKhuc(x)
      if (k === 'ds' && yen > 4 && du && giay > 2.4 && (co > 3 || giay > 12)) return x
      if (k === 'link' && yen > 2 && du && giay > 1.4 && (!tim || giay > 14)) return x.tap.length > 1 ? gomKhuc(x) : x
      if (k === 'muc' && yen > 3 && du && giay > 2 && (co > 3 || giay > 6)) return x
      if (k === 'tim' && yen > 3 && giay > (co ? 1.6 : 5)) return x
    }
    return x && (x.the.length || x.tap.length) ? x : { lau: 1 }
  }
  const logo = () => {          // biểu tượng to nhất trang có
    const d = [...document.querySelectorAll('link[rel~="icon"][href],link[rel*="apple-touch-icon"][href]')].map(l => [/apple/.test(l.rel) ? 180 : parseInt(l.getAttribute('sizes')) || (/\.svg/.test(l.href) ? 170 : 20), l.href]).filter(x => /^https?:/.test(x[1])).sort((a, b) => b[0] - a[0]); return d[0] ? d[0][1] : location.origin + '/favicon.ico'
  }
  const VIEC = {
    async doc(o) { const x = await cho(o.k, o.tr); if (x.the) x.logo = logo(); return x },
    async them(o) { for (let i = 0; i < 5; i++) { THEM(); await ngu(1.4); const y = soi('ds', o.tr); if (y && y.the.length > o.so) return y } return null },
    async muc(o) {
      let x = await cho('muc', o.tr), im = 0; if (!x.the || location.pathname === '/' && new URL(o.u).pathname !== '/') return { ma: x.xm ? 403 : 0 }          // mục nào trang đá về trang nhà thì coi như chưa vào được, đừng đọc lại trang nhà
      if (!x.ke && x.the.length > 3) for (let i = 0; i < 60 && im < 3 && x.the.length < 1400; i++) { THEM(); await ngu(1.1); const y = soi('muc', o.tr); if (y && y.the.length > x.the.length) { x = y; im = 0 } else im++ }
      return { ma: 200, the: x.the, ke: x.ke, muc: x.the.length > 2 ? JSON.parse(await MUCBAY(x.the.map(t => t[2]))).muc : [] }
    },
    async du(o) { return JSON.parse(await DU(o.i) || 'null') }, oTim() { return OTIM() }, async hoc(o) { return JSON.parse(await HOC(o.co)) }, async nhanh(o) { return JSON.parse(await NHANH(o.ds)) }
  }
  addEventListener('message', async e => {
    const m = e.data && e.data.__rapXin; if (!m || e.source !== window.top || !Object.hasOwn(VIEC, m.v)) return; let x = null, loi = ''
    try { x = await VIEC[m.v](m) } catch (l) { loi = String(l && l.message || l) } window.top.postMessage({ __rapTra: { id: m.id, x, loi } }, '*')
  })
  window.top.postMessage({ __rapChao: { u: location.href, ma: performance.getEntriesByType('navigation')[0]?.responseStatus || 0 } }, '*')
})()
