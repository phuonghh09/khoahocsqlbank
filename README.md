# QUERYLAB ACADEMY

Khóa học SQL tương tác bằng tiếng Việt dành cho **nhân viên ngân hàng mới bắt đầu** – chưa biết gì về cơ sở dữ liệu (CSDL) và SQL. Học viên đọc bài, chạy SQL thật ngay trong trình duyệt trên database giả lập **BANK_DEMO**, làm bài tập được chấm tự động và các bài kiểm tra.

- **6 cấp độ · 31 chương · khoảng 56 giờ học**, kèm bài kiểm tra từng cấp độ và bài đánh giá cuối khóa
  1. Nền tảng CSDL (ch01–05)
  2. SQL căn bản (ch06–11)
  3. Tổng hợp và kết hợp bảng (ch12–15)
  4. Thực hành dữ liệu ngân hàng (ch16–20)
  5. SQL nâng cao và làm việc an toàn với dữ liệu (ch21–26): truy vấn con, CTE, hàm cửa sổ, bảo mật dữ liệu, thêm/sửa/xóa và transaction, dùng AI hỗ trợ viết SQL an toàn
  6. Làm báo cáo thực tế (ch27–31): từ yêu cầu nghiệp vụ đến truy vấn, số dư cuối kỳ và bình quân, tự kiểm tra và đối chiếu số liệu, đọc hiểu và sửa script có sẵn, case study báo cáo tháng 12
- Trang **Áp dụng vào công việc**: đối chiếu cú pháp SQLite với Oracle và SQL Server, ví dụ viết lại cho từng hệ quản trị và checklist trước khi chạy trên hệ thống thật.
- Mỗi chương gồm: mục tiêu, tình huống, khái niệm, cú pháp, ví dụ chạy được, thực hành có hướng dẫn, 3 bài tập (cơ bản → thử thách), lỗi thường gặp, quiz, tóm tắt và thuật ngữ.
- Toàn bộ ứng dụng là **1 file HTML**: không có máy chủ, không cần API key, không cần tài khoản.

## Tính năng thật và giới hạn

| Hạng mục | Trạng thái |
|---|---|
| SQL Playground (SQLite chạy trong trình duyệt bằng sql.js) | Thật – chạy SQL thật trên dữ liệu giả lập |
| Chấm bài tập tự động (so sánh tập kết quả với lời giải) | Thật |
| Quiz chương, kiểm tra cấp độ, bài đánh giá cuối khóa | Thật |
| Lưu tiến độ học | Thật, nhưng chỉ lưu trong trình duyệt (localStorage), không đồng bộ giữa các máy |
| Dữ liệu BANK_DEMO | **Giả lập** – sinh bằng thuật toán với seed cố định, không có dữ liệu khách hàng thật |
| Đăng nhập, quản lý học viên, máy chủ | **Không có** |
| AI Tutor, dự án cuối khóa | **Đã bỏ** để giữ ứng dụng đơn giản |

Các chỉ số nghiệp vụ trong bài, như DPD, nhóm quá hạn, ngưỡng giao dịch lớn và các mẫu bất thường, **chỉ là ví dụ đào tạo**, không phải quy định pháp lý hay ngưỡng chính thức.

## Yêu cầu

- Node.js 20 trở lên (đã kiểm tra với Node 26) và npm.
- Trên máy Mac chip Apple, nếu gặp lỗi `Bad CPU type` khi chạy `npm`, hãy dùng Node cài qua Homebrew: `export PATH=/opt/homebrew/bin:$PATH`.

## Chạy trên máy

```bash
npm install
npm run dev        # mở http://localhost:5173
```

## Kiểm tra

```bash
npm test           # kiểm tra nội dung: mọi ví dụ/lời giải SQL chạy được, tự chấm đạt, đủ cấu trúc
npm run build      # kiểm tra kiểu TypeScript + build bản production vào dist/
npm run smoke      # kiểm thử nhanh (~10 giây): mở bản build bằng Chrome, duyệt các trang chính
npm run e2e        # kiểm thử đầy đủ (~2,5 phút): làm hết 78 bài tập, mọi quiz/kiểm tra, 26 bài học, Playground, Cài đặt…
```

`npm run smoke` và `npm run e2e` mở trực tiếp file `dist/index.html` (file://) bằng Google Chrome trên máy, nên cần chạy `npm run build` trước. Nếu Chrome không nằm ở vị trí mặc định của macOS, đặt biến `CHROME_PATH`.

## Bản dùng: 1 file HTML duy nhất

`npm run build` tạo ra **một file duy nhất `dist/index.html`** (khoảng 2,2 MB). File này đã nhúng sẵn toàn bộ giao diện, nội dung bài học, SQLite và dữ liệu BANK_DEMO.

- **Dùng ngay:** nhấp đúp để mở bằng Chrome, Edge, Firefox hoặc Safari bản mới. Không cần cài đặt, không cần mạng.
- **Chia sẻ:** gửi file qua email, ổ chung hoặc LMS nội bộ. Mỗi người học tự mở file trên máy mình.
- **GitHub Pages (đang dùng):** workflow `.github/workflows/deploy.yml` tự kiểm tra (`npm test`), build rồi deploy mỗi khi push lên `main`. Thiết lập một lần: trên GitHub vào **Settings → Pages → Build and deployment → Source** và chọn **GitHub Actions**. Trang có địa chỉ `https://<tên-tài-khoản>.github.io/<tên-repo>/`. Nếu `npm test` lỗi, workflow dừng lại và bản đang chạy được giữ nguyên.
- **Cloudflare Pages (tùy chọn):** **Workers & Pages → Create → Pages → Connect to Git**, chọn repo; Build command `npm test && npm run build`, Build output directory `dist`, Framework preset `None`.
- **Deploy tay lên Cloudflare (tùy chọn):** `npx wrangler login` một lần, sau đó `npm run deploy:cf`.
- **Kiểm thử trang đã deploy:** `E2E_URL=https://<địa-chỉ>.pages.dev npm run e2e`.

Lưu ý: tiến độ học được lưu trong trình duyệt, gắn với **đúng file và đúng vị trí đã mở**. Nếu di chuyển hoặc đổi tên file, trình duyệt coi đó là file mới và tiến độ bắt đầu lại từ đầu.

## Cấu trúc thư mục

```
src/
  app/            định tuyến
  pages/          các trang (Dashboard, Giáo trình, Bài học, Playground, Bài tập, Kiểm tra, Tiến độ, Thuật ngữ, Cài đặt)
  features/       playground (SQLite worker, chấm bài), quiz, progress, lessons
  data/
    bank-demo/    schema + bộ sinh dữ liệu BANK_DEMO
    lessons/      ch01.ts … ch26.ts – nội dung từng chương
    outline.ts    danh sách cấp độ, chương
docs/             ARCHITECTURE.md, CURRICULUM_RULES.md
scripts/          smoke.mjs (kiểm thử nhanh), e2e.mjs (kiểm thử đầy đủ)
```

Muốn thêm hoặc sửa bài học, xem [docs/CURRICULUM_RULES.md](docs/CURRICULUM_RULES.md).
