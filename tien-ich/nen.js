// Chỉ đụng vào thẻ mở từ Rạp, hoặc thẻ người xem tự bấm nút Rạp. Mọi thẻ khác để yên.
import { denTuHinh, RONG, CAO } from './mau.js'
const RAP = 'https://tranvubber-dot.github.io/rp-tq33lrmx/', KHO = chrome.storage.session
const nha = l => { try { const h = new URL(l).hostname.split('.'); return h.slice(/^(com|net|org|edu|gov|co|info)$/.test(h.at(-2)) ? -3 : -2).join('.') } catch { return '' } }
const doc = async id => (await KHO.get('t' + id))['t' + id]
const ghi = (id, o) => { if (!o) chanQc(id, false); return o ? KHO.set({ ['t' + id]: o }) : KHO.remove('t' + id) }
async function mo(id, link, vao, tuRap) { if (vao?.ban) await chrome.storage.local.set({ ban: vao.ban }); await ghi(id, { nha: nha(link), luc: Date.now(), vao: { ...vao, link }, tuRap }); await chrome.tabs.update(id, { url: link, active: true }) }
/** về Rạp bằng đúng nút lùi: trang Rạp còn nguyên chỗ đang cuộn. Lùi không tới Rạp thì mở thẳng */
async function ve(id, c) {
  if (c.tuRap) try { await chrome.tabs.goBack(id); for (let i = 0; i < 8; i++) { await new Promise(r => setTimeout(r, 110)); const t = await chrome.tabs.get(id); if ((t.pendingUrl || t.url || '').startsWith(RAP)) return } } catch { }
  await ghi(id); await chrome.tabs.update(id, { url: RAP })
}

/** WeTV cho phim đứng giữa chừng để chạy bộ quảng cáo của Google. Không tải bộ đó thì phim chạy một mạch, y như trình duyệt có chặn quảng cáo. Chỉ trong thẻ đang mở bằng Rạp */
function chanQc(id, bat) {
  return chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: [id], addRules: bat ? [{ id, action: { type: 'block' }, condition: { tabIds: [id], initiatorDomains: ['wetv.vip'], requestDomains: ['imasdk.googleapis.com', 'doubleclick.net', 'googlesyndication.com', 'googletagservices.com'] } }] : [] }).catch(() => { })
}
/** màu đèn của một phim, đọc từ bìa */
const nhoMau = new Map()
function mauCua(u) {
  if (!nhoMau.has(u)) nhoMau.set(u, (async () => {
    const r = await fetch(u, { credentials: 'omit', signal: AbortSignal.timeout(9000) }); if (!r.ok) return ''
    const i = await createImageBitmap(await r.blob()), v = new OffscreenCanvas(RONG, CAO).getContext('2d', { willReadFrequently: true }); v.drawImage(i, 0, 0, RONG, CAO); return denTuHinh(v.getImageData(0, 0, RONG, CAO).data)
  })().catch(() => '')); if (nhoMau.size > 300) nhoMau.delete(nhoMau.keys().next().value); return nhoMau.get(u)
}

const LINK = /^https?:\/\//
async function nghe(m, s) {
  const id = s.tab?.id, laRap = s.url.startsWith(RAP); if (id == null || s.frameId) return 0
  if (m.mau) return LINK.test(m.mau) && (laRap || await doc(id)) ? mauCua(m.mau) : ''
  if (m.mo) { if (laRap && LINK.test(m.mo)) await mo(id, m.mo, m.vao, 1); return 1 }
  const c = await doc(id); if (!c) return 0
  if (m.ban) await chrome.storage.local.set({ ban: m.ban })
  if (m.cho) { const { xem = {} } = await chrome.storage.local.get('xem'), x = xem[m.cho.khoa]; if (x) { (x.vt ||= {})[m.cho.n] = [m.cho.t, m.cho.d]; x.luc = Date.now(); await chrome.storage.local.set({ xem }) } }
  if (m.ve) await ve(id, c)
  if (m.tay) { await ghi(id); await chrome.tabs.reload(id) }
  return 1
}
chrome.runtime.onMessage.addListener((m, s, tra) => { nghe(m, s).then(tra, () => tra(0)); return true })

// vừa cài xong thì báo ngay cho trang Rạp đang mở: phim đang đợi tự chiếu, khỏi tải lại trang
chrome.runtime.onInstalled.addListener(async () => { for (const t of await chrome.tabs.query({ url: RAP + '*' })) chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['cau.js'] }).catch(() => { }) })

chrome.webNavigation.onCommitted.addListener(async d => {
  const c = await doc(d.tabId); if (!c || d.documentLifecycle === 'prerender') return; let vao = null
  if (!d.frameId) {
    if (d.url.startsWith(RAP)) return ghi(d.tabId, { ...c, o: 1 })          // đang đứng ở Rạp
    if (nha(d.url) !== c.nha) {
      if (c.o || !/^https?:/.test(d.url) || d.transitionQualifiers.some(q => q === 'from_address_bar' || q === 'forward_back') || /^(typed|generated|keyword|auto_bookmark|start_page)$/.test(d.transitionType)) return ghi(d.tabId)          // người xem tự đi chỗ khác
      if (Date.now() - c.luc > 5000) {          // quảng cáo lôi đi: về lại tập đang xem. Lôi hoài thì thôi, trả thẻ lại cho người xem
        c.lui = (c.lui || 0) + 1; await ghi(d.tabId, c.lui > 3 ? null : c)
        if (c.lui <= 3) await chrome.tabs.update(d.tabId, { url: c.link }); return
      }
      c.nha = nha(d.url)          // trang phim vừa đổi tên miền
    }
    vao = c.vao && (Date.now() - c.luc < 15000 || d.url === c.vao.link) ? c.vao : null; delete c.o          // trang nhảy qua nhảy lại lúc mới mở, hay người xem vừa xác minh xong: vẫn biết đang mở phim gì
    c.link = d.url; await ghi(d.tabId, c); if (c.nha === 'wetv.vip') await chanQc(d.tabId, true)
  }
  const { ban = 'tm' } = await chrome.storage.local.get('ban'), target = { tabId: d.tabId, documentIds: [d.documentId] }
  chrome.scripting.executeScript({ target, injectImmediately: true, func: (b, v, q) => { window.__rapBan = b; if (v) window.__rapVao = v; if (q) window.__rapQc = 1 }, args: [ban, vao, nha(d.url) === 'wetv.vip'] }).catch(() => { })
  chrome.scripting.executeScript({ target, injectImmediately: true, files: d.frameId ? ['khung.js', 'doc.js'] : ['phong.js'] }).catch(() => { })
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
