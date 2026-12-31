// Vừa lên bản mới mà trình duyệt còn đưa ra vài tệp của bản cũ thì trang ghép nửa nọ nửa kia. Gặp vậy thì tải lại đúng một lần là đủ bộ.
(() => {
  const ban = document.currentScript.dataset.ban
  const lai = () => { try { if (sessionStorage.rapLai === ban) return; sessionStorage.rapLai = ban } catch { return } setTimeout(() => location.reload(), 900) }
  addEventListener('error', e => { if (/^(SCRIPT|LINK)$/.test(e.target.tagName || '')) lai() }, true)
  addEventListener('load', () => setTimeout(() => { if (document.documentElement.dataset.ban !== ban) lai() }, 1200))
})()
