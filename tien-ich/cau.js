// Nối trang Rạp với tiện ích: Rạp nhờ mở phim, tiện ích trả lại phim đang coi dở. Chỉ chạy trên trang Rạp.
document.documentElement.dataset.tienIch = chrome.runtime.getManifest().version
addEventListener('message', async e => {
  if (e.source !== window || e.origin !== location.origin || !e.data) return
  if (e.data.rapMo) chrome.runtime.sendMessage({ mo: String(e.data.rapMo) }).catch(() => { })
  if (e.data.rapHoi) { const { xem = {}, trang = {} } = await chrome.storage.local.get(['xem', 'trang']); window.postMessage({ rapXem: xem, rapTrang: trang }, location.origin) }
})
