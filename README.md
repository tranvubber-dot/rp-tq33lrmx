# Rạp

Trang web coi phim. Mở ra là một phòng chiếu trống, người xem tự dán link của mình vào.

- Trên máy tính, cài thêm tiện ích trong `tien-ich/` thì link trang phim nào cũng chiếu ngay trong Rạp: chỉ còn phim, mỗi ghế một tập, chọn thuyết minh hay vietsub nếu trang có, hết tập tự qua tập kế, nhớ chỗ coi dở.
- Tiện ích mở chính trang phim trong trình duyệt của người xem rồi che mọi thứ trừ phim. Nó không tải phim về, không gỡ chặn của trang nào, gặp trang đòi xác minh thì để người xem tự làm. Nó chỉ chạy trong thẻ mở từ Rạp hoặc khi bấm nút Rạp.
- Chưa có tiện ích thì Rạp chỉ ba bước cài: tải, bật chế độ nhà phát triển, thả tệp vào trang tiện ích. Cài xong là phim đang đợi tự chiếu. Rạp không bao giờ đưa người xem sang trang phim.
- Điện thoại không cài được tiện ích, nên chỉ chiếu được link YouTube, Vimeo, Dailymotion, Drive và tệp phim.
- YouTube, Vimeo, Dailymotion, tệp trên Google Drive và tệp mp4 thì phát ngay trên màn.
- Kệ phim nằm trong trình duyệt của từng người. Không có máy chủ, không tài khoản, không theo dõi, không kèm phim hay link nào.

Đóng gói tiện ích: `python3 cong_cu/dong_goi.py`. Thử phần đọc link: `node thu/thu_link.mjs`. Thử tiện ích: `python thu/thu_tien_ich.py <link một tập>`. Thử người mới chưa cài gì: `python thu/thu_cai.py <link một tập>`.

Phông chữ Archivo theo giấy phép SIL Open Font License 1.1, xem `chu/GIAY_PHEP.txt`.
