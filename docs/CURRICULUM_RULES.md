# Quy ước soạn giáo trình

Áp dụng cho mọi file `src/data/lessons/chXX.ts`. Bộ kiểm tra `src/data/lessons/content.test.ts` tự kiểm tra phần lớn các quy tắc dưới đây (`npm test`).

## Đối tượng

Nhân viên ngân hàng **chưa từng học CSDL/SQL**. Do đó:

- Viết bằng tiếng Việt, câu ngắn, ví dụ lấy từ nghiệp vụ ngân hàng.
- Thuật ngữ tiếng Anh được giải thích ngay lần đầu xuất hiện, ví dụ: **KYC (Know Your Customer – Định danh khách hàng)**.
- Mỗi chương chỉ dùng kiến thức của các chương trước. Level 04 (thực hành ngân hàng) không giới thiệu cú pháp mới. Level 05 (nâng cao và làm việc an toàn) giới thiệu truy vấn con, CTE, hàm cửa sổ, VIEW, DML/transaction theo thứ tự ch21 → ch25; ch26 (dùng AI) là chương tổng kết, chỉ dùng kiến thức đã học. Level 06 (làm báo cáo thực tế) không giới thiệu cú pháp mới, trừ `EXPLAIN QUERY PLAN` và `CREATE INDEX` ở ch30, chỉ dạy ở mức đọc hiểu.
- Không đưa quản trị database (phân quyền, sao lưu, tối ưu hóa chuyên sâu) vào khóa học.
- Bài tập sửa script cũ dùng trường `starterSql`: script phải chạy được nhưng cho kết quả sai (có test kiểm tra). Không đặt khối mã trong đề bài vì RichText không hỗ trợ.

## Cấu trúc bắt buộc của một chương (12 phần)

| Phần | Tối thiểu |
|---|---|
| objectives – mục tiêu | 3 |
| scenario – tình huống | 1 đoạn |
| concepts – khái niệm | 4 khối nội dung |
| syntax – cú pháp | 2 phần giải thích |
| dialect – khác biệt SQLite và hệ quản trị khác | bắt buộc |
| examples – ví dụ chạy được | 2 |
| guided – thực hành có hướng dẫn | 2 bước |
| exercises – bài tập | **đúng 3**: basic → medium → challenge |
| mistakes – lỗi thường gặp | 2 |
| quiz | 4 câu |
| summary – tóm tắt | 3 ý |
| terms – thuật ngữ | 3 |

Không để nội dung tạm như "sẽ cập nhật", "TODO".

## SQL trong bài

- Mọi ví dụ, bước thực hành, khối mã `runnable` và câu "đúng" trong phần lỗi thường gặp phải **chạy được trên SQLite/BANK_DEMO**.
- Câu không chạy được thì phải bắt đầu bằng `-- KHÔNG CHẠY`.
- Mọi con số nêu trong bài (ví dụ "55 khách hàng chưa có tài khoản") phải được đối chiếu với dữ liệu thật trước khi viết.
- Dùng ngày tham chiếu `'2025-12-31'`, không dùng `DATE('now')`, để kết quả luôn cố định.

## Bài tập và chấm bài

- `check.mode`:
  - `resultset`: so tập kết quả với lời giải. Thêm `ordered: true` khi đề bài yêu cầu sắp xếp.
  - `state`: dành cho lệnh tạo/sửa bảng. Sau khi chạy, `verifySql` đọc trạng thái để so sánh.
  - `self`: bài tự luận.
- Lời giải `resultset` phải trả về ít nhất 1 dòng.
- Đề bài phải nêu rõ **tên và thứ tự cột** cần hiển thị.
- Bài tập Level 04 và Level 06 gắn `banking: true`. Điểm bài tập hai cấp độ này tính vào nhóm "Thực hành nghiệp vụ ngân hàng" (40%).

## Dữ liệu và nghiệp vụ

- Chỉ dùng dữ liệu giả lập BANK_DEMO; không đưa dữ liệu khách hàng thật vào bài.
- Mọi chỉ số, ngưỡng, nhóm nợ và mẫu bất thường (DPD, AML, ngưỡng giao dịch lớn…) phải kèm lưu ý: **chỉ là ví dụ đào tạo**, tiêu chí thực tế theo quy định và chính sách được phê duyệt của từng tổ chức.
