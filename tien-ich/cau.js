// Nối trang Rạp với tiện ích: Rạp nhờ mở phim, hỏi phim đang xem dở, hỏi phim của từng trang. Chỉ chạy trên trang Rạp.
(() => {
  const BAN = chrome.runtime.getManifest().version, H = document.documentElement, kho = chrome.storage.local, dangTai = document.readyState === 'loading'
  // một bản Rạp khác cũng đang bật thì báo cho trang biết, hai bản cùng mở một phim là rối
  const nhan = () => { const cu = H.dataset.tienIch; if (cu === BAN) return; if (cu && dangTai) H.dataset.tienIchHai = cu; H.dataset.tienIch = BAN }
  nhan(); if (dangTai) new MutationObserver(nhan).observe(H, { attributeFilter: ['data-tien-ich'] })
  const la = l => typeof l === 'string' && /^https?:\/\//.test(l), gon = u => { const s = u.split('#')[0]; return s.endsWith('/') ? s.slice(0, -1) : s }, tra = o => window.postMessage(o, location.origin)
  let xep = Promise.resolve()          // ghi lần lượt, đừng chép đè nhau
  const ghi = lam => { xep = xep.then(lam).catch(() => { }) }
  const ghiPhim = o => ghi(async () => {
    const { xem = {}, xemBo = {} } = await kho.get(['xem', 'xemBo']), k = String(o.khoa || ''); if (!k) return
    if (o.xoa) { if (xem[k]) xemBo[k] = xem[k]; delete xem[k] }
    else if (o.lai) { if (xemBo[k]) xem[k] = xemBo[k]; delete xemBo[k] }
    else {
      const x = xem[k] ||= { vt: {}, luc: 0 }; if ('thich' in o) { x.thich = !!o.thich; x.ltich = o.ltich || Date.now(); for (const t of ['ten', 'bia', 'link', 'goc']) if (!x[t] && o[t]) x[t] = String(o[t]) } else if (o.ten) { x.ten = String(o.ten).slice(0, 120); x.tenTay = 1 }
      if (!la(x.link)) delete xem[k]
    }
    const cu = Object.keys(xemBo); if (cu.length > 30) delete xemBo[cu[0]]; await kho.set({ xem, xemBo })
  })
  addEventListener('message', async e => {
    const m = e.data; if (e.source !== window || e.origin !== location.origin || !m || typeof m !== 'object') return
    if (la(m.rapMo)) { const { rapMo, ...vao } = m; chrome.runtime.sendMessage({ mo: rapMo, vao }).catch(() => { }) }
    if (m.rapHoi) { await xep; const { xem = {}, trang = {} } = await kho.get(['xem', 'trang']); tra({ rapXem: xem, rapTrang: trang }) }
    if (la(m.rapDs)) {
      const o = m.rapDs, k = 'ds:' + o, r = await kho.get([k, 'xem']), tap = new Map(Object.values(r.xem || {}).filter(x => x.goc && x.tap).map(x => [gon(x.goc), x.tap]))
      tra({ rapDsCua: o, ds: (r[k]?.ds || []).map(([l, ten, bia]) => { const link = l[0] === '/' ? o + l : l, t = tap.get(gon(link)); return [link, ten, bia || '', t ? 'Tập ' + t : '', t || 0] }) })
    }
    if (la(m.rapHoiMau)) chrome.runtime.sendMessage({ mau: m.rapHoiMau }).then(mau => tra({ rapMau: m.rapHoiMau, mau: typeof mau === 'string' ? mau : '' }), () => tra({ rapMau: m.rapHoiMau, mau: '' }))
    if (m.rapGhi) ghiPhim(m.rapGhi)
    // bỏ một trang: danh sách phim của nó còn giữ tới lần bỏ sau, để bấm Hoàn tác là có lại
    if (la(m.rapBoTrang)) ghi(async () => { const { trang = {}, trangBo = {} } = await kho.get(['trang', 'trangBo']), o = m.rapBoTrang; for (const x in trangBo) if (x !== o && !trang[x]) { await kho.remove('ds:' + x); delete trangBo[x] } if (trang[o]) trangBo[o] = trang[o]; delete trang[o]; await kho.set({ trang, trangBo }) })
    if (la(m.rapGiuTrang)) ghi(async () => { const { trang = {}, trangBo = {} } = await kho.get(['trang', 'trangBo']), o = m.rapGiuTrang; if (trangBo[o]) trang[o] = trangBo[o]; delete trangBo[o]; await kho.set({ trang, trangBo }) })
  })
})()
