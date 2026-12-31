// Chỉ đụng vào thẻ mở từ Rạp, hoặc thẻ người xem tự bấm nút Rạp. Mọi thẻ khác để yên.
const RAP = 'https://tranvubber-dot.github.io/rp-tq33lrmx/', KHO = chrome.storage.session
const nha = l => { try { const h = new URL(l).hostname.split('.'); return h.slice(/^(com|net|org|edu|gov|co|info)$/.test(h.at(-2)) ? -3 : -2).join('.') } catch { return '' } }
const doc = async id => (await KHO.get('t' + id))['t' + id]
const ghi = (id, o) => o ? KHO.set({ ['t' + id]: o }) : KHO.remove('t' + id)
async function mo(id, link) { await ghi(id, { nha: nha(link), luc: Date.now() }); await chrome.tabs.update(id, { url: link, active: true }) }

async function nghe(m, s) {
  const id = s.tab?.id; if (id == null || s.frameId) return
  if (m.mo) { if (s.url.startsWith(RAP) && /^https?:\/\//.test(m.mo)) await mo(id, m.mo); return }
  if (!await doc(id)) return
  if (m.ban) await chrome.storage.local.set({ ban: m.ban })
  if (m.ve) { await ghi(id); await chrome.tabs.update(id, { url: RAP }) }
  if (m.tay) { await ghi(id); await chrome.tabs.reload(id) }
}
chrome.runtime.onMessage.addListener((m, s, tra) => { nghe(m, s).then(() => tra(1), () => tra(0)); return true })

// vừa cài xong thì báo ngay cho trang Rạp đang mở: phim đang đợi tự chiếu, khỏi tải lại trang
chrome.runtime.onInstalled.addListener(async () => { for (const t of await chrome.tabs.query({ url: RAP + '*' })) chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['cau.js'] }).catch(() => { }) })

chrome.webNavigation.onCommitted.addListener(async d => {
  const c = await doc(d.tabId); if (!c || d.documentLifecycle === 'prerender') return
  if (!d.frameId) {
    if (d.url.startsWith(RAP)) return ghi(d.tabId, { ...c, o: 1 })          // đang đứng ở Rạp
    if (nha(d.url) !== c.nha) {
      if (c.o || !/^https?:/.test(d.url) || d.transitionQualifiers.some(q => q === 'from_address_bar' || q === 'forward_back') || /^(typed|generated|keyword|auto_bookmark|start_page)$/.test(d.transitionType)) return ghi(d.tabId)          // người xem tự đi chỗ khác
      if (Date.now() - c.luc > 5000) {          // quảng cáo lôi đi: về lại tập đang coi. Lôi hoài thì thôi, trả thẻ lại cho người xem
        c.lui = (c.lui || 0) + 1; await ghi(d.tabId, c.lui > 3 ? null : c)
        if (c.lui <= 3) await chrome.tabs.update(d.tabId, { url: c.link }); return
      }
      c.nha = nha(d.url)          // trang phim vừa đổi tên miền
    }
    delete c.o; c.link = d.url; await ghi(d.tabId, c)
  }
  const { ban = 'tm' } = await chrome.storage.local.get('ban'), target = { tabId: d.tabId, documentIds: [d.documentId] }
  chrome.scripting.executeScript({ target, injectImmediately: true, func: b => { window.__rapBan = b }, args: [ban] }).catch(() => { })
  chrome.scripting.executeScript({ target, injectImmediately: true, files: [d.frameId ? 'khung.js' : 'phong.js'] }).catch(() => { })
})
// qua tập mà không nạp lại trang: nhớ tập mới
chrome.webNavigation.onHistoryStateUpdated.addListener(async d => { const c = d.frameId ? null : await doc(d.tabId); if (c && !c.o && nha(d.url) === c.nha) { c.link = d.url; await ghi(d.tabId, c) } })
// cửa sổ do trang phim tự bật ra thì đóng
chrome.webNavigation.onCreatedNavigationTarget.addListener(async d => { const c = await doc(d.sourceTabId); if (c && !c.o && d.sourceFrameId) chrome.tabs.remove(d.tabId).catch(() => { }) })
chrome.tabs.onRemoved.addListener(id => ghi(id))
chrome.action.onClicked.addListener(async t => {
  if (!/^https?:/.test(t.url || '') || t.url.startsWith(RAP)) return chrome.tabs.update(t.id, { url: RAP })
  const c = await doc(t.id); await ghi(t.id, c && !c.o ? null : { nha: nha(t.url), luc: Date.now() }); chrome.tabs.reload(t.id)
})
