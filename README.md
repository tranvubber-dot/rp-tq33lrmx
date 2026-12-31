# Rạp

Trang web xem phim. Mở ra là một phòng chiếu trống, người xem tự dán link của mình vào.

- Trên máy tính, cài thêm tiện ích trong `tien-ich/` thì link trang phim nào cũng chiếu ngay trong Rạp. Dán trang chủ thì ra đủ phim của trang để tìm và bấm, dán một phim thì ra trang phim với mỗi ghế một tập, dán một tập thì chiếu luôn.
- Lúc chiếu chỉ còn phim: chọn thuyết minh hay vietsub nếu trang có, hết tập tự qua tập kế, nhớ chỗ xem dở, thích phim nào thì phim đó nằm sẵn ngoài Rạp.
- Phim nhiều tập có đoạn mở đầu riêng thì xem hai tập là Rạp nhớ mặt đoạn đó, từ tập sau tự qua. Rạp chỉ cất dấu vân sáng tối của hình, nằm trong trình duyệt của người xem, không cất hình nào.
- Tiện ích mở chính trang phim trong trình duyệt của người xem rồi che mọi thứ trừ phim. Nó không tải phim về, không gỡ chặn của trang nào, gặp trang đòi xác minh thì để người xem tự làm. Nó chỉ chạy trong thẻ mở từ Rạp hoặc khi bấm nút Rạp.
- Chưa có tiện ích thì Rạp chỉ ba bước cài: tải, bật chế độ nhà phát triển, thả tệp vào trang tiện ích. Cài xong là phim đang đợi tự chiếu. Rạp không bao giờ đưa người xem sang trang phim.
- Điện thoại không cài được tiện ích, nên chỉ chiếu được link YouTube, Vimeo, Dailymotion, Drive và tệp phim.
- YouTube, Vimeo, Dailymotion, tệp trên Google Drive và tệp mp4 thì phát ngay trên màn, không cần tiện ích.
- Phim đang xem nằm trong trình duyệt của từng người. Không có máy chủ, không tài khoản, không theo dõi, không kèm phim hay link nào.

## Bên trong

- `index.html`, `rap.js`, `rap.css`: trang Rạp. `chung.js`, `chung.css`, `mau.js`: mặt mũi dùng chung với tiện ích (thẻ phim, hàng ghế, trang phim, máy chiếu, màu lấy từ bìa). `link.js`: đọc một link ra tên phim và số tập.
- `cong_cu/phong.goc.js`: phòng chiếu của tiện ích. `cong_cu/doc.goc.js`: đọc trang phim trong khung kín. `cong_cu/chu.js`: đọc tên. `cong_cu/bai.js`: nhận ra đoạn mở đầu. `tien-ich/nen.js`: phần chạy nền.
- `python3 cong_cu/dong_goi.py` ghép các phần trên thành tiện ích và tệp tải `rap-tien-ich.zip`.

## Thử

- `node thu/thu_link.mjs` và `node thu/thu_chu.mjs`: phần đọc link, đọc tên.
- `PHIM_GIA=<thư mục có phim.mp4, qc.mp4> python thu/thu_het.py`: chạy thử mọi nút với mấy trang phim giả dựng ngay trên máy (`thu/trang_gia.py`), có trang bình thường, trang dựng bằng mã, trang chặn khung, trang đòi xác minh, trang chèn quảng cáo.

Phông chữ Archivo theo giấy phép SIL Open Font License 1.1, xem `chu/GIAY_PHEP.txt`.
