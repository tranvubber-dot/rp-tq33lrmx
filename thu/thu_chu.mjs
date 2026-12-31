// chạy: node thu/thu_chu.mjs
import * as C from '../cong_cu/chu.js'
let hong = 0; const la = (ten, co, mong) => { const a = JSON.stringify(co), b = JSON.stringify(mong); if (a !== b) { hong++; console.log('SAI', ten, a, 'mong', b) } }
la('gonTen', C.gonTen('Xem phim Hẻm Số Bảy - Tập 5 [Vietsub HD] | Trang Phim', 'Trang Phim'), 'Hẻm Số Bảy - Tập 5')
la('gonTen ngoặc', C.gonTen('Hẻm Số Bảy [Vietsub] Full HD'), 'Hẻm Số Bảy')
la('tenPhim', C.tenPhim('Xem phim Hẻm Số Bảy - Tập 5 [Vietsub HD] | Trang Phim', 'Trang Phim'), 'Hẻm Số Bảy')
la('gioiThieu', C.gioiThieu('Xem phim Hẻm Số Bảy Vietsub, Thuyết Minh. Lâm là một thiếu niên', 'Hẻm Số Bảy'), 'Lâm là một thiếu niên')
la('tenNgan', C.tenNgan('https://phimdem.example/', 'PhimDem - Xem phim lúc nửa đêm'), 'PhimDem')
la('laNha', ['https://a.vn', 'https://a.vn/', 'https://a.vn/vi', 'https://a.vn/index.html', 'https://a.vn/phim', 'https://a.vn/?p=12', 'https://a.vn/hem-so-bay'].map(C.laNha), [true, true, true, true, false, false, false])
la('gon', [C.gon('https://a.vn/x/#y'), C.gon('https://a.vn/x')], ['https://a.vn/x', 'https://a.vn/x'])
// [link, số thẻ, có khung phát, có nút xem] -> có phải trang bày nhiều phim
for (const [u, so, choi, nut, mong] of [
  ['https://a.vn/', 30, 0, 0, true], ['https://a.vn/the-loai/hanh-dong/', 30, 0, 0, true], ['https://a.vn/the-loai/hanh-dong/', 30, 0, 'x', true], ['https://a.vn/danh-sach/phim-le/', 30, 0, 0, true], ['https://a.vn/phim', 30, 0, 'x', true], ['https://a.vn/phim/', 30, 0, 'x', true], ['https://a.vn/movies/page/2', 30, 0, 'x', true], ['https://a.vn/movie?page=3', 30, 0, 'x', true],
  ['https://a.vn/phim/hem-so-bay/', 24, 0, 'x', false], ['https://a.vn/phim/hem-so-bay/', 24, 1, 0, false], ['https://a.vn/movies/dune', 24, 0, 'x', false], ['https://a.vn/phim/hanh-dong/', 24, 0, 0, true], ['https://a.vn/hem-so-bay', 24, 0, 'x', false], ['https://a.vn/hem-so-bay', 24, 0, 0, true], ['https://a.vn/hem-so-bay', 3, 0, 0, false], ['https://a.vn/phim-moi-cap-nhat', 24, 0, 'x', true], ['https://a.vn/quoc-gia/trung-quoc.html', 24, 0, 'x', true], ['https://a.vn/phim-bo/', 24, 0, 'x', true], ['https://a.vn/video/nau-an-ngon-moi-ngay-122', 24, 1, 0, false], ['https://a.vn/tim-kiem?q=ab', 24, 0, 0, true]
]) la('laDs ' + u + ' ' + [so, choi, nut], C.laDs(u, so, choi, nut), mong)
const t = C.tuTrang({ ten: 'Xem phim Ab Vietsub', web: 'B', anh: 'h', mo: '', ban: [['vs', 1, 'v1'], ['vs', 2, 'v2'], ['tm', 1, 't1']], tap: [[1, 'v1', 0], [2, 'v2', 1]], vip: [2, 2, 9] }); la('tuTrang', [[...t.tap], [...t.tm], t.vip, t.dang, t.ten], [[[1, 'v1'], [2, 'v2']], [[1, 't1']], [2], 2, 'Ab'])
console.log(hong ? hong + ' chỗ sai' : 'đúng hết')
