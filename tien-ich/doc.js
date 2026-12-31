// Tạo bằng cong_cu/dong_goi.py, đừng sửa tay
// Đọc một trang phim ngay trong trình duyệt của người xem: nhìn trang như người nhìn rồi chép lại tên phim, bìa, từng tập. Chỉ chạy khi phòng chiếu nhờ.
(() => {
  if (window.__rapDocJs || window === window.top || window.parent !== window.top) return
  window.__rapDocJs = 1
  const { laNha } = (() => {
// Đọc chữ trên trang phim: gọt tên, nhận ra trang nhà với trang bày nhiều phim. Y như Chu.swift của app iPhone, sửa bên này thì xem lại bên kia
const gopChu = s => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim()
const boDauChu = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
/** hai link chỉ khác khúc sau dấu # với dấu / cuối là một */
const gon = u => { const s = String(u || '').split('#')[0]; return s.endsWith('/') ? s.slice(0, -1) : s }
const RAO = /[\[(]?(?<![\p{L}\d])(?:việt ?sub|vietsub|thuyết minh|lồng tiếng|phụ đề|full ?hd|fhd|hd|1080p|720p|xem online|online|trọn bộ|miễn phí|chất lượng cao|xem phim|xem video)(?![\p{L}\d])[\])]?/giu
/** bỏ tên trang với mấy chữ rao: 'Xem phim X - Tập 5 [Vietsub HD] | Trang Y' còn 'X - Tập 5' */
function gonTen(ten, web = '') {
  const c = gopChu(ten), k = s => boDauChu(s).replace(/[^\p{L}\d]+/gu, ''), w = k(web), r = []
  c.replace(/\s+[|»–—-]\s+|\s*\|\s*/g, '\u0001').split('\u0001').forEach((y, i) => {
    const x = y.trim(), m = k(x); if (i > 0 && (w && m && (w.includes(m) || m.includes(w)) || /\.(?:com|net|vn|tv|org|xyz)(?![\p{L}\d])|^#?shorts?(?: video)?$/iu.test(x))) return
    const z = gopChu(x.replace(RAO, ' ')).replace(/^[\s–|+,/&:-]+|[\s–|+,/&:-]+$/g, ''); if (z.length > 1) r.push(z)
  })
  let s = r.length ? r.join(' - ') : c; s = /^xem /i.test(c) ? s.replace(/^(?:xem\s+)?(?:phim|video|clip)\s+(?=\S+\s)/i, '') : s.replace(/^\[?(?:video|clip)\]?\s*[:|]\s*/i, '')
  return s.trim().slice(0, 120) || c.slice(0, 120)
}
/** tên phim, bỏ luôn khúc 'Tập 5' */
function tenPhim(ten, web) { const c = gonTen(ten, web), s = c.replace(/[\s,–-]*(?<![\p{L}\d])(?:tập|ep(?:isode)?)\s*\d+.*$/iu, '').replace(/^xem\s+(?:phim\s+)?/i, '').trim(); return s || c }
/** lời giới thiệu trang nào cũng mở đầu bằng 'Xem phim X Vietsub, ...': bỏ khúc đó */
function gioiThieu(c, ten) {
  const s = gopChu(c), m = ten ? new RegExp('^\\s*(?:xem\\s+(?:phim\\s+)?)?(?:' + ten.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')?(?:\\s*(?:vietsub|việt sub|thuyết minh|lồng tiếng|full hd|hd|mới nhất|tập\\s*\\d+(?!\\d)|,|\\||-|–))*\\s*', 'iu') : null
  const r = (m ? s.replace(m, '') : s).replace(/^[\s.,;:!|–-]+/, '').trim(); return r && r[0].toUpperCase() + r.slice(1)
}
/** tên trang để vừa một nút: lấy khúc giống tên miền, không có thì khúc đầu */
function tenNgan(u, ten) {
  const g = s => boDauChu(s).replace(/[^a-z0-9]/g, ''), h = new URL(u).hostname.replace(/^www\./, '').split('.')[0], gh = g(h), ds = gopChu(ten).split(/\s+[-–|:·]\s+|\s*\|\s*/).map(s => s.trim()).filter(Boolean)
  const x = ds.find(s => g(s) === gh) || ds.find(s => g(s).length > 2 && (gh.includes(g(s)) || g(s).includes(gh))) || ds[0] || h, y = x.length <= 22 ? x : h
  return y.length > 6 && y === y.toUpperCase() && y !== y.toLowerCase() ? (y[0] + y.slice(1).toLowerCase()).replace(/3d$/, '3D') : y
}
const DS = /\/(?:the-loai|danh-sach|danh-muc|chuyen-muc|quoc-gia|category|categories|genres?|list|search|tim-kiem|tags?|browse|phim-(?:bo|le|moi|chieu-rap|hay|hoat-hinh)|moi-cap-nhat|xem-nhieu|top|trending|page|trang)(?:\/|$|\?|-?\d*\.html?|\.\w+$)/i
// '/phim' hay '/movies/page/2' là trang bày phim, còn '/phim/ten-phim' là trang của một phim (trước nhầm chỗ này: phim tên ngắn mở ra lại thấy cả trang)
const DS2 = /\/(?:tv-?)?(?:videos?|phim|movies?|films?|series|shows?|clips?)(?:-page)?(?:\/?(?:$|\?)|\/(?:page|trang)(?:\/|-|\?|$)|-?\d*\.html?(?:$|\?)|\.\w+$)/i
/** trang nhà của một web */
function laNha(u) { try { const c = new URL(u); return /^\/?(?:(?:index|home|trang-chu|vi|en)(?:\.\w+)?\/?)?$/.test(c.pathname) && !/(?:^|[?&])(?:v|id|m|p|watch|movie|film|video)=/.test(c.search) } catch { return false } }
/** trang bày nhiều phim hay trang của một phim. so: có mấy thẻ phim, choi: có khung phát, nut: có nút 'Xem phim' */
function laDs(u, so, choi, nut) { if (so <= 3) return false; const c = new URL(u), d = c.pathname; return laNha(u) || /\/(?:phim-)?(?:moi-cap-nhat|xem-nhieu)(?:[/.]|$)/i.test(d) || (DS.test(d + c.search) || DS2.test(d + c.search)) && !/\/[^/]*\w+-\w+-\w+-\w+[^/]*\/?$/.test(d) || !choi && !nut && so > 8 }
/** nhiều phim chung một tấm hình thì đó là hình tạm của trang, không phải bìa: bỏ đi để mình tự vẽ */
function boBia(ds) {
  const n = new Map(); for (const x of ds) if (x.bia) n.set(x.bia, (n.get(x.bia) || 0) + 1)
  const tam = new Set([...n].filter(([h, c]) => c > 7 || c > 3 && c * 5 >= ds.length || c > 1 && /(?:placeholder|default|no[-_]?(?:image|img|photo|poster)|blank|loading|lazy|spinner|fallback)[^/]*$/i.test(h)).map(x => x[0])); if (tam.size) for (const x of ds) if (tam.has(x.bia)) x.bia = ''; return ds
}
/** [chữ, hình, link] thành phim */
const thanhPhim = d => boBia((d || []).filter(x => x && x[0] && x[2]).map(([ten, bia, link]) => ({ ten, bia: bia || '', link })))
/** chữ nhìn thấy trong trang thành phim với từng tập. Trang có hai danh sách thì vietsub là chính, thuyết minh ghi riêng */
function tuTrang(x) {
  const r = { ten: tenPhim(x.ten, x.web), bia: x.anh || '', tap: new Map(), tm: new Map(), vip: [], dang: 0 }, vs = new Map(); r.loi = gioiThieu(x.mo, r.ten)
  for (const [k, n, u] of x.ban || []) { const m = k === 'tm' ? r.tm : vs; if (!m.has(n)) m.set(n, u) }
  if (r.tm.size && vs.size) r.tap = vs; else for (const [n, u] of x.tap || []) if (!r.tap.has(n)) r.tap.set(n, u)
  for (const [n, u] of r.tm) if (!r.tap.has(n)) r.tap.set(n, u)
  if (r.tap.size < 2) { r.tap = new Map(); r.tm = new Map() } r.dang = (x.tap || []).find(t => t[2])?.[0] || 0; r.vip = [...new Set(x.vip || [])].filter(n => r.tap.has(n)).sort((a, b) => a - b); return r
}

return { gonTen, tenPhim, gioiThieu, tenNgan, laNha, laDs, boBia, tuTrang, gon, thanhPhim }
})()
  const SOI = () => ((()=>{const sach=s=>(s||'').replace(/\s+/g,' ').trim(),mien=h=>{const p=h.split('.');return p.slice(/^(com|net|org|edu|gov|co)$/.test(p[p.length-2])&&p.length>2?-3:-2).join('.')},nha=mien(location.hostname),day=location.href.split('#')[0];
 const vo=/^(xem( phim| ngay| thêm| tất cả| video)?|play|watch( now| online)?|trailer|chi tiết|thông tin|đọc tiếp|xem chi tiết|f?hd|full ?hd|4k|vietsub|thuyết minh|lồng tiếng|(tập|ep\S*|full)\s*\S*|[\d\s:./|·•+-]+|mới|hot|video|ảnh|more|see all|bình luận|chia sẻ|(trọn bộ|full|đủ|hoàn (thành|tất))?\s*\(?\d+(\s*\/\s*\d+)?\s*(tập|eps?|episodes?)\)?|((cập nhật )?(đến|tới)|cập nhật) tập \d+|.{0,2})$/iu,
  bo=/\/(the-loai|quoc-gia|dien-vien|dao-dien|tags?|categor(y|ies)|genres?|countr(y|ies)|actors?|cast|person|author|users?|login|register|dang-nhap|dang-ky|lien-he|contact|about|gioi-thieu|policy|privacy|terms|dmca|faq|tac-gia|topic|chu-de)(\/|$|\?|-)/i;
 const link=a=>{try{const u=new URL(a.href,location.href);if(!/^https?:$/.test(u.protocol)||mien(u.hostname)!=nha||u.pathname=='/'||bo.test(u.pathname))return '';u.hash='';return u.href==day?'':u.href}catch(e){return ''}};
 const hinh=i=>{const t=['data-src','data-original','data-lazy-src','data-lazy','data-srcset','data-image'].map(k=>i.getAttribute(k)).find(x=>x&&!x.startsWith('data:')),s=(t||i.currentSrc||i.src||(i.srcset||'')).split(/,\s+/)[0].split(' ')[0];try{return s&&!s.startsWith('data:')?new URL(s,location.href).href:''}catch(e){return ''}};
 const nen=e=>{const m=/url\(["']?(.*?)["']?\)/.exec(getComputedStyle(e).backgroundImage||'');return m&&!m[1].startsWith('data:')?m[1]:''};
 const the=new Map(),them=(e,src)=>{let r=e.getBoundingClientRect(),p=e;for(let k=0;k<3&&(r.width<90||r.height<56)&&p.parentElement;k++){p=p.parentElement;r=p.getBoundingClientRect()}
   if(r.width<90||r.height<56||r.width>1000)return;const tl=r.width/r.height;if(tl<.45||tl>2.6)return;
   let a=e.closest('a[href]'),u=a?link(a):'',h=a||e;if(!u){let q=e;for(let k=0;k<4&&!u&&q.parentElement;k++){q=q.parentElement;const x=[...new Set([...q.querySelectorAll('a[href]')].map(link).filter(Boolean))];if(x.length>1)break;if(x.length)u=x[0],h=q}}
   if(!u)return;for(let k=0;k<5&&h.parentElement;k++){const q=h.parentElement;if([...q.querySelectorAll('a[href]')].some(x=>{const l=link(x);return l&&l!=u}))break;if(window.__dtTim&&[...q.querySelectorAll('h1,h2,h3')].some(x=>!h.contains(x)&&(x.tagName=='H1'||/^(kết quả|tìm|search|result)/iu.test(sach(x.innerText)))))break;h=q}
   const ten=[...h.querySelectorAll('h1,h2,h3,h4,h5,[class*="title" i],[class*="name" i]')].map(x=>(x.innerText||'').split('\n').map(sach).filter(x=>!vo.test(x)).sort((a,b)=>b.length-a.length)[0]).concat([...h.querySelectorAll('a[title]')].map(x=>x.title),a&&a.title,e.alt,[...h.querySelectorAll('a,p,span')].map(x=>x.innerText)).map(sach).filter(x=>x.length>2&&x.length<160&&!vo.test(x));
   const c=the.get(u);if(c){if(!c[0]&&ten[0])c[0]=ten[0];return}the.set(u,[ten[0]||'',src,u,Math.round(r.width),Math.round(r.height)])};
 for(const i of document.images){const s=hinh(i);if(s)them(i,s)}
 if(the.size<4)for(const e of document.querySelectorAll('a [style*="background"],a[style*="background"],[class*="thumb" i],[class*="poster" i]')){const s=nen(e);if(s)them(e,s)}
 const nhom={};for(const x of the.values()){if(!x[0])continue;const u=new URL(x[2]),k=(x[3]/x[4]<1?'doc':'ngang')+(u.pathname.split('/').length>2?u.pathname.split('/')[1].replace(/\d+/g,'0').slice(0,24):'');(nhom[k]=nhom[k]||[]).push(x)}
 const tot=new Set(Object.values(nhom).filter(n=>n.length>(window.__dtTim?0:2)).flat()),ds=[...the.values()].filter(x=>tot.has(x));
 const as=[...document.querySelectorAll('a[href]')],nut=as.find(a=>/^\W*(xem phim|xem ngay|xem online|xem full|xem từ đầu|xem tập (mới nhất|đầu|0?1\b)|bắt đầu xem|watch( now| online| full| movie)?|play( now| movie)?|phát|tập 0?1|full)(\s|$)/iu.test(sach(a.innerText))&&sach(a.innerText).length<34&&link(a))||as.find(a=>/btn-(see|watch|play)|watch-?(btn|now)|play-?now|btn-xem/i.test(a.className)&&link(a));
 /* bản thuyết minh hay vietsub: chữ đứng ngay trước danh sách, chữ trên thẻ mở danh sách đó, hay chữ trong chính link của tập. Dòng có cả hai chữ (tên web) thì không tính */
 const loaiBan=s=>{s=(s||'').normalize('NFC');const t=/thuyết\s?minh|lồng\s?tiếng/iu.test(s),v=/vi[eệ]t\s?sub|phụ\s?đề/iu.test(s);return t==v?'':t?'tm':'vs'};
 const nhanBan=c=>{for(let e=c,k=0;e&&e!==document.body&&k<4;k++,e=e.parentElement){if(e.id){const q=CSS.escape(e.id),t=document.querySelector('[href="#'+q+'"],[data-target="#'+q+'"],[data-bs-target="#'+q+'"],[aria-controls="'+q+'"]'),b=t?loaiBan(sach(t.textContent)):'';if(b)return b}for(let p=e.previousElementSibling,i=0;p&&i<3;i++,p=p.previousElementSibling){const s=sach(p.textContent);if(s.length>60)break;const b=loaiBan(s);if(b)return b}}return ''};
 /* có trang để link rỗng chữ, số tập viết ngay bên cạnh trong cùng một ô (WeTV): coi title của link, rồi chữ trong ô đó */
 const soChu=s=>(/^(?:tập|ep\.?|eps\.?|episode)?\s*0*(\d{1,4})(?:\s*[-–(]?\s*(?:end|cuối|hết|vietsub|thuyết minh|full|raw|tm|vs|vip)?\)?)?$/iu.exec(sach(s))||[])[1],so=a=>{const t=sach(a.innerText);if(t||a.querySelector('img'))return soChu(t);const o=a.parentElement;return soChu(a.title)||(o&&o.querySelectorAll('a[href]').length==1?soChu(o.innerText):undefined)},khung=new Map();
 const laVip=a=>{const o=a.parentElement;return /(^|\W)vip(\W|$)/i.test(sach(a.innerText)||(o&&o.querySelectorAll('a[href]').length==1?sach(o.innerText):''))};
 for(const a of as){const n=so(a);if(!n)continue;let u='';try{const x=new URL(a.href);x.hash='';if(mien(x.hostname)==nha&&x.pathname!='/'&&!bo.test(x.pathname))u=x.href}catch(e){}if(!u)continue;let c=a.parentElement;while(c&&[...c.querySelectorAll('a[href]')].filter(so).length<2&&c.parentElement)c=c.parentElement;if(!khung.has(c))khung.set(c,[]);const h=[+n,u,u==day||/\b(active|current|playing|selected)\b/i.test(a.className+' '+(a.parentElement?a.parentElement.className:''))?1:0,loaiBan(sach(a.innerText))||(/thuyet-?minh|long-?tieng/i.test(u)?'tm':/viet-?sub/i.test(u)?'vs':'')];h.a=a;khung.get(c).push(h)}
 const kt=[...khung.values()].filter(k=>k.length>1&&!k.every(x=>/[?&\/]page|\/trang[-\/]/i.test(x[1]))).sort((a,b)=>b.some(x=>x[2])-a.some(x=>x[2])||b.length-a.length)[0]||[],meta=k=>sach((document.querySelector('meta[property="'+k+'"],meta[name="'+k+'"]')||{}).content);
 const hb=[...khung].filter(([c,k])=>!k.every(x=>/[?&\/]page|\/trang[-\/]/i.test(x[1]))).flatMap(([c,k])=>{const b=nhanBan(k.length>1?c:k[0].a);return k.map(x=>[x[3]||b||(k===kt?'vs':''),x[0],x[1]])}).filter(x=>x[0]),ban=hb.some(x=>x[0]=='tm')?hb.slice(0,6000):[];
 const choi=!!([...document.querySelectorAll('video')].some(v=>v.getBoundingClientRect().width>200)||[...document.querySelectorAll('iframe')].some(f=>{const r=f.getBoundingClientRect();return r.width>400&&r.height>200&&(f.allowFullscreen||/player|embed|video|play|stream/i.test(f.src+f.id+f.className))})||[...document.querySelectorAll('.jwplayer,.video-js,.plyr,[id*="player" i],[class*="player" i]')].some(e=>{const r=e.getBoundingClientRect();return r.width>400&&r.height>200}));
 /* trang kế: rel=next, rồi số trang + 1, rồi nút chữ "sau, next, ›". Thể loại: để lấy hết phim của web */
 const cung=u=>{try{const x=new URL(u,location.href);x.hash='';return mien(x.hostname)==nha&&/^https?:$/.test(x.protocol)&&x.href!=day?x.href:''}catch(e){return ''}},rn=document.querySelector('link[rel~="next"][href],a[rel~="next"][href]');
 const nayTr=window.__dtTr||+((/(?:[?&](?:page|paged|p|pg|trang)=|\/(?:page|trang|p)[\/-]?)(\d{1,4})/i.exec(location.href)||[])[1]||1);
 let ke=rn?cung(rn.getAttribute('href')):'';if(!ke){const s=as.find(a=>{const m=/^\s*(\d{1,4})\s*$/.exec(a.innerText||'');if(!m||+m[1]!=nayTr+1)return false;const u=cung(a.href);return u&&new RegExp('(?:[=/_-]|page|trang|p)0*'+m[1]+'(?:\\D|$)','i').test(u)});if(s)ke=cung(s.href)}
 if(!ke){const s=as.find(a=>cung(a.href)&&/\d/.test(a.getAttribute('href')||'')&&/^(?:next(?: page)?|trang (?:sau|kế|tiếp)|(?:trang )?tiếp(?: theo)?|sau|older(?: posts)?|›|»|>|>>|→)\s*[›»>→]*$/iu.test(sach(a.innerText)||sach(a.getAttribute('aria-label'))||sach(a.title)));if(s)ke=cung(s.href)}
 if(!ke){const s=as.find(a=>/(^|[\s_-])next([\s_-]|$)/i.test(a.className)&&/\d/.test(a.getAttribute('href')||'')&&cung(a.href));if(s)ke=cung(s.href)}
 const mucBo=/\/(?:the-loai|chuyen-muc|danh-muc|danh-sach|quoc-gia|categor(?:y|ies)|genres?|countr(?:y|ies)|channels?|studios?|list|type|nam|year|cat|c)\/[^/?#]+\/?$/i,muc=[],dm=new Set();for(const a of as){const u=cung(a.href),t=sach(a.innerText||a.title);if(!u||dm.has(u)||t.length<2||t.length>34)continue;if(mucBo.test(new URL(u).pathname)){dm.add(u);muc.push([t,u]);if(muc.length>119)break}}
 const themNut=[...document.querySelectorAll('button,a,div[role=button]')].some(e=>/^(?:xem|tải|hiện) thêm|^(?:load|show|view) more/iu.test(sach(e.innerText))&&sach(e.innerText).length<30);
 return JSON.stringify({ke:ke,muc:muc,themNut:themNut,dau:document.readyState,ten:meta('og:title')||sach((document.querySelector('h1')||{}).innerText)||sach(document.title),web:meta('og:site_name')||sach(document.title).split(/\s[|–-]\s/).pop(),anh:meta('og:image'),mo:(meta('og:description')||meta('description')).slice(0,700),nut:nut?link(nut):'',choi:choi,tap:kt.slice(0,3000).map(x=>x.slice(0,3)),vip:kt.filter(x=>laVip(x.a)).map(x=>x[0]),ban:ban,the:ds.slice(0,window.__dtDs?1500:72),cao:document.documentElement.scrollHeight,url:location.href,xm:/just a moment|verify you are human|xác minh bảo mật|checking your browser|attention required/i.test(document.title+' '+(document.body?document.body.innerText.slice(0,600):''))||!!document.querySelector('#challenge-form,#challenge-running,.cf-turnstile')&&(document.body.innerText||'').length<900})})()), THEM = () => ((()=>{const s=t=>(t||'').replace(/\s+/g,' ').trim(),n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>/^(?:xem|tải|hiện) thêm|^(?:load|show|view) more/iu.test(s(e.innerText))&&s(e.innerText).length<30&&e.getBoundingClientRect().width>0&&(e.tagName!='A'||!e.getAttribute('href')||/^(#|javascript)/.test(e.getAttribute('href'))));if(n&&!n.disabled)n.click();window.scrollTo(0,document.documentElement.scrollHeight);return 1})()), OTIM = () => ((()=>{const mien=h=>{const p=h.split('.');return p.slice(/^(com|net|org|edu|gov|co)$/.test(p[p.length-2])&&p.length>2?-3:-2).join('.')},nha=mien(location.hostname),ok=u=>{try{const x=new URL(u,location.href);return /^https?:$/.test(x.protocol)&&mien(x.hostname)==nha?x:null}catch(e){return null}};
 for(const f of document.forms){if((f.getAttribute('method')||'get').toLowerCase()!='get'||!f.hasAttribute('action'))continue;const i=[...f.querySelectorAll('input')].find(i=>/^(text|search)$/.test(i.type)&&i.name&&(i.type=='search'||/^(s|q|k|kw|wd|key\w*|search\w*|query|tim\w*|tu-?khoa|name|title|term|text|phim)$/i.test(i.name)||/tìm|search/i.test(i.placeholder)));if(!i)continue;const x=ok(f.getAttribute('action'));if(!x)continue;x.search='';x.hash='';for(const h of f.querySelectorAll('input[type=hidden][name]'))x.searchParams.set(h.name,h.value);x.searchParams.set(i.name,'RAPTIM');return x.href.replace('RAPTIM','@@')}
 for(const s of document.querySelectorAll('script[type="application/ld+json"]')){const m=/"(?:urlTemplate|target)"\s*:\s*"([^"]*\{search_term[^"]*)"/.exec(s.textContent||'');if(m){const x=ok(m[1].replace(/\\\//g,'/').replace(/\{search_term[^}]*\}/,'RAPTIM'));if(x)return x.href.replace('RAPTIM','@@')}}
 return ''})())
  const KHUC = co => { const r = /^\s*(?:tập\s*)?0*(\d{1,4})\s*[-–~]\s*0*(\d{1,4})\s*$/iu, da = window.__dtKhuc || (window.__dtKhuc = new Set()), c = new Set(co);
const n = [...document.querySelectorAll('button,li,span,div,a')].filter(e => { if (e.childElementCount) return false; const m = r.exec(e.textContent || ''); if (!m || m[1] === m[2]) return false; const a = e.closest('a[href]'); return !a || /^(#|javascript)/i.test(a.getAttribute('href')) });
if (n.length < 2) return 0;
for (const e of n) { const m = r.exec(e.textContent), k = m[1] + '-' + m[2]; if (da.has(k) || c.has(+m[1]) && c.has(+m[2])) continue; da.add(k); e.click(); return 1 }
return 0; }
  const DU = async i => { const r = await fetch(location.origin + '/wp-json/wp/v2/posts?per_page=100&orderby=modified&_embed=wp:featuredmedia&_fields=link,title,_links,_embedded&page=' + i);
if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) return null;
const chu = s => new DOMParser().parseFromString(s, 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
const ds = (await r.json()).map(x => { const m = x._embedded?.['wp:featuredmedia']?.[0], c = Object.values(m?.media_details?.sizes || {}).filter(s => s.width >= 280 && s.height > s.width).sort((a, b) => a.width - b.width)[0]; return [chu(x.title.rendered), c?.source_url || m?.source_url || '', x.link] }).filter(x => x[0] && x[1] && x[2]);
return JSON.stringify({ n: +r.headers.get('x-wp-totalpages') || 1, ds }); }
  const { HOC, NHANH, MUCBAY } = (() => {
    const S = s => (s || '').replace(/\s+/g, ' ').trim(), mien = h => { const p = h.split('.'); return p.slice(/^(com|net|org|edu|gov|co)$/.test(p[p.length - 2]) && p.length > 2 ? -3 : -2).join('.') }, nha = mien(location.hostname);
const vo = /^(xem( phim| ngay| thêm| tất cả| video)?|play|watch( now| online)?|trailer|chi tiết|thông tin|đọc tiếp|xem chi tiết|f?hd|full ?hd|4k|vietsub|thuyết minh|lồng tiếng|(tập|ep\S*|full)\s*\S*|[\d\s:./|·•+-]+|mới|hot|video|ảnh|more|see all|bình luận|chia sẻ|(trọn bộ|full|đủ|hoàn (thành|tất))?\s*\(?\d+(\s*\/\s*\d+)?\s*(tập|eps?|episodes?)\)?|((cập nhật )?(đến|tới)|cập nhật) tập \d+|.{0,2})$/iu;
const bo = /\/(the-loai|quoc-gia|dien-vien|dao-dien|tags?|categor(y|ies)|genres?|countr(y|ies)|actors?|cast|person|author|users?|login|register|dang-nhap|dang-ky|lien-he|contact|about|gioi-thieu|policy|privacy|terms|dmca|faq|tac-gia|topic|chu-de)(\/|$|\?|-)/i;
const gon = u => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
const khuc = u => new URL(u).pathname.split('/').filter(Boolean);
const dang = u => { const k = khuc(u), d = k[k.length - 1] || '', m = /\.(\w{2,5})$/.exec(d); return [k.length, k.length > 1 ? k[0].replace(/\d+/g, '0') : '', m ? m[1] : '', /^\d+$/.test(d) ? 'so' : ''] };
const hoc = co => { const n = {}, dau = {}; for (const u of co) { const [a, b, c, e] = dang(u), k = a + '|' + c + '|' + e; n[k] = (n[k] || 0) + 1; (dau[k] = dau[k] || {})[b] = ((dau[k] || {})[b] || 0) + 1 } const r = {}; for (const k in n) if (n[k] > 2) { const d = Object.keys(dau[k]); r[k] = d.length > 3 ? null : new Set(d) } return r };
const khoa = u => { const [a, b, c, e] = dang(u); return a + '|' + c + '|' + e }, hop = (m, u) => { const k = khoa(u); return k in m && (!m[k] || m[k].has(dang(u)[1])) };
const vet = e => { const r = []; for (let k = 0; e && k < 5 && e.tagName != 'BODY'; k++, e = e.parentElement) r.push(e.tagName + '.' + ((e.getAttribute('class') || '').trim().split(/\s+/)[0] || '').replace(/\d+/g, '')); return r.join('<') };
const doc = (chu, url) => { const d = new DOMParser().parseFromString(chu, 'text/html'); let b = d.querySelector('base[href]'); if (!b) { b = d.createElement('base'); b.setAttribute('href', url); d.head.prepend(b) } return d };
const hinh = (i, url) => { const t = ['data-src', 'data-original', 'data-lazy-src', 'data-lazy', 'data-srcset', 'data-image'].map(k => i.getAttribute(k)).find(x => x && !x.startsWith('data:')), s = (t || i.getAttribute('src') || i.getAttribute('srcset') || '').split(/,\s+/)[0].split(' ')[0]; try { return s && !s.startsWith('data:') ? new URL(s, url).href : '' } catch (e) { return '' } };
const xem = (d, url, m, nayTr, V, hocV) => {
  const day = url.split('#')[0], link = a => { try { const u = new URL(a.getAttribute('href'), d.baseURI); if (!/^https?:$/.test(u.protocol) || mien(u.hostname) != nha || u.pathname == '/' || bo.test(u.pathname)) return ''; u.hash = ''; return u.href == day ? '' : u.href } catch (e) { return '' } };
  const the = new Map(), them = (e, src) => {
    let a = e.closest('a[href]'), u = a ? link(a) : '', h = a || e; if (!u) { let q = e; for (let k = 0; k < 4 && !u && q.parentElement; k++) { q = q.parentElement; const x = [...new Set([...q.querySelectorAll('a[href]')].map(link).filter(Boolean))]; if (x.length > 1) break; if (x.length) u = x[0], h = q } }
    if (!u || e.closest('nav,header,footer')) return; const biet = hop(m, u), v = V ? vet(e) : ''; if (!biet) { if (!V || !(khoa(u) in m) || (V[v] || 0) < 2) return; m[khoa(u)].add(dang(u)[1]) } else if (hocV) V[v] = (V[v] || 0) + 1; for (let k = 0; k < 5 && h.parentElement; k++) { const q = h.parentElement; if ([...q.querySelectorAll('a[href]')].some(x => { const l = link(x); return l && l != u })) break; h = q }
    const chu = x => (x.textContent || ''), ten = [...h.querySelectorAll('h1,h2,h3,h4,h5,[class*="title" i],[class*="name" i]')].map(x => chu(x).split('\n').map(S).filter(x => !vo.test(x)).sort((a, b) => b.length - a.length)[0]).concat([...h.querySelectorAll('a[title]')].map(x => x.getAttribute('title')), a && a.getAttribute('title'), e.getAttribute('alt'), [...h.querySelectorAll('a,p,span')].map(chu)).map(S).filter(x => x.length > 2 && x.length < 160 && !vo.test(x));
    const c = the.get(u); if (c) { if (!c[0] && ten[0]) c[0] = ten[0]; if (!c[1] && src) c[1] = src; return } the.set(u, [ten[0] || '', src, u]) };
  for (const i of d.images) them(i, hinh(i, d.baseURI)); if (the.size < 4) for (const e of d.querySelectorAll('[style*="background"]')) { const x = /url\(["']?(.*?)["']?\)/.exec(e.getAttribute('style') || ''); if (x && !x[1].startsWith('data:')) { let s = ''; try { s = new URL(x[1], d.baseURI).href } catch (_) { } them(e, s) } }
  const as = [...d.querySelectorAll('a[href]')], cung = h => { try { const x = new URL(h, d.baseURI); x.hash = ''; return mien(x.hostname) == nha && /^https?:$/.test(x.protocol) && x.href != day ? x.href : '' } catch (e) { return '' } }, rn = d.querySelector('link[rel~="next"][href],a[rel~="next"][href]');
  let ke = rn ? cung(rn.getAttribute('href')) : ''; if (!ke) { const s = as.find(a => { const m = /^\s*(\d{1,4})\s*$/.exec(a.textContent || ''); if (!m || +m[1] != nayTr + 1) return false; const u = cung(a.getAttribute('href')); return u && new RegExp('(?:[=/_-]|page|trang|p)0*' + m[1] + '(?:\\D|$)', 'i').test(u) }); if (s) ke = cung(s.getAttribute('href')) }
  if (!ke) { const s = as.find(a => cung(a.getAttribute('href')) && /\d/.test(a.getAttribute('href') || '') && /^(?:next(?: page)?|trang (?:sau|kế|tiếp)|(?:trang )?tiếp(?: theo)?|sau|older(?: posts)?|›|»|>|>>|→)\s*[›»>→]*$/iu.test(S(a.textContent) || S(a.getAttribute('aria-label')) || S(a.getAttribute('title')))); if (s) ke = cung(s.getAttribute('href')) }
  if (!ke) { const s = as.find(a => /(^|[\s_-])next([\s_-]|$)/i.test(a.className) && /\d/.test(a.getAttribute('href') || '') && cung(a.getAttribute('href'))); if (s) ke = cung(s.getAttribute('href')) }
  return { the: [...the.values()].filter(x => x[0]), ke };
};
// mục của web: trang thể loại, năm, quốc gia, chữ trên thanh thực đơn, với link "xem tất cả" của từng hàng phim. Bỏ chỗ đăng nhập, liên hệ, tin tức, trò chơi
const MUC = /\/(?:the-loai|chuyen-muc|danh-muc|danh-sach|quoc-gia|categor(?:y|ies)|genres?|countr(?:y|ies)|channels?|studios?|list|type|nam|year|cat|c)\/[^/?#]+\/?$/i, KHONG = /(?:log-?(?:in|out)|sign-?(?:in|up|out)|dang-(?:nhap|ky|xuat)|register|account|tai-khoan|ca-nhan|users?(?:\/|$)|profile|member|(?:^|[\/-])vip|premium|payment|thanh-toan|\/nap-|\/mua-goi|\/goi-|gia-han|dich-vu|hop-dong|thong-(?:bao|tin)|cart|checkout|contact|lien-he|about|gioi-thieu|policy|privacy|terms|legal|dieu-khoan|chinh-sach|dmca|copyright|faq|help|ho-tro|support|download|tai-app|tai-ve|cai-dat|\/apps?(?:\/|$)|blog|tin-tuc|\/news|lich-chieu|cdkey|schedule|history|lich-su|bookmark|tu-phim|yeu-thich|favou?rite|random|ngau-nhien|vong-quay|diem-danh|donate|quang-cao|\/ads|rss|sitemap|\/api|feed|wp-|tags?\/|author|dien-vien|dao-dien|actors?(?:\/|$)|person|people|search|tim-kiem|forum|cong-dong|community|discuss|\/docs|packages|bao-hanh|playback|\.(?:apk|zip|pdf|xml|jpg|png|js|css))/i;
const muc = (d, url, m) => {
  const r = [], co = new Set(), goc = d.baseURI || url; for (const a of d.querySelectorAll('a[href]')) {
    let u; try { u = new URL(a.getAttribute('href'), goc) } catch (e) { continue } u.hash = ''; if (mien(u.hostname) != nha || !/^https?:$/.test(u.protocol) || u.pathname == '/' || co.has(u.href) || u.href == url) continue;
    const loai = MUC.test(u.pathname), k = khuc(u.href).length; if (!loai && (KHONG.test(u.pathname) || u.search.length > 24 || k > 6 || a.closest('footer') || khoa(u.href) in m && !a.closest('nav,header,[role=navigation],[class*="menu" i],[class*="nav" i],[id*="menu" i],[id*="nav" i]') || a.querySelector('img') && !a.closest('nav,header'))) continue;
    const t = S(a.textContent || a.getAttribute('title')); if (loai && (t.length < 2 || t.length > 40)) continue; if (/^\d+$/.test(t) || t.length > 90) continue;
    co.add(u.href); r.push([u.href, loai ? 1 : 0]); if (r.length > 300) break }
  return r.sort((a, b) => b[1] - a[1]).map(x => x[0]) };
const lay = async u => { try { const r = await fetch(u, { credentials: 'include', signal: AbortSignal.timeout(12000) }); if (!r.ok || !/html/.test(r.headers.get('content-type') || '')) return { u, ma: r.status }; const c = await r.text(); if (/just a moment|cf-chl-|challenge-platform.{0,80}orchestrate/i.test(c.slice(0, 6000))) return { u, ma: 403 }; return { u, ma: 200, url: r.url || u, d: doc(c, r.url || u), dai: c.length } } catch (e) { return { u, ma: 0 } } };
    return { HOC: async co => { 
const m = hoc(co), V = {}; window.__rapM = m; window.__rapV = V; window.__rapT = -1; window.__rapTL = 0; window.__rapTD = null;
const r = { khop: 0, muc: muc(document, location.href, m), the: [], ke: '' };
if (Object.keys(m).length) { const x = await lay(location.href.split('#')[0]); r.ma = x.ma; if (x.d) { const y = xem(x.d, x.url, m, 1, V, true), t = new Set(y.the.map(a => gon(a[2]))); r.khop = co.filter(u => t.has(gon(u))).length / Math.max(1, co.length); r.the = y.the; r.ke = y.ke; r.muc = [...new Set([...r.muc, ...muc(x.d, x.url, m)])] } }
return JSON.stringify(r); }, NHANH: async ds => { 
if (!window.__rapM) return '{"mat":1}'; const m = window.__rapM, V = window.__rapV;
const goc = u => u.replace(/([?&])(?:page|trang)=\d+&?/i, '$1').replace(/[?&]$/, '').replace(/\/(?:page|trang)[\/-]?\d+\/?$/i, '/'), so = (u, k, n) => { const x = new URL(u); x.searchParams.set(k, n); return x.href };
const MAU = [(u, n) => so(u, 'page', n), (u, n) => u.replace(/\/*$/, '/') + 'page/' + n + '/', (u, n) => u.replace(/\/*$/, '') + '/trang-' + n, (u, n) => so(u, 'trang', n)];
const thuMau = async (u, the) => { if (window.__rapTD) await window.__rapTD; if (window.__rapT >= 0 || window.__rapTL > 2) return; window.__rapTL++; window.__rapTD = (async () => { const c = new Set(the.map(a => gon(a[2]))); for (let i = 0; i < MAU.length; i++) { const y = await lay(MAU[i](goc(u), 2)); if (!y.d) continue; const w = xem(y.d, y.url, m, 2, V).the, n = w.filter(a => !c.has(gon(a[2]))).length; if (w.length > 5 && n > w.length * .6) { window.__rapT = i; return } } })(); await window.__rapTD; window.__rapTD = null };
const r = await Promise.all(ds.map(async ([u, tr]) => { const z = await lay(u); if (!z.d) return { u, ma: z.ma }; const v = xem(z.d, z.url, m, tr, V); let ke = v.ke; if (!ke && v.the.length > 9 && new URL(z.url).pathname != '/') { if (tr == 1) await thuMau(z.url, v.the); if (window.__rapT >= 0) ke = MAU[window.__rapT](goc(z.url), tr + 1) } return { u, ma: 200, the: v.the, ke, muc: v.the.length > 2 ? muc(z.d, z.url, m) : [] } }));
return JSON.stringify({ ds: r }); }, MUCBAY: async co => { 
return JSON.stringify({ muc: muc(document, location.href, hoc(co)) }); } }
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
