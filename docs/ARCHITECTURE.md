# QUERYLAB ACADEMY — Kiến trúc & quyết định kỹ thuật

## 1. Mục tiêu kỹ thuật

- Chạy hoàn toàn trên trình duyệt. Bản build là **một file `dist/index.html` duy nhất** (JS, CSS, worker và SQLite wasm đều nhúng sẵn), mở được bằng cách nhấp đúp (file://) hoặc đặt lên bất kỳ web tĩnh nào.
- Học viên thực hành SQL thật trên SQLite (sql.js / WebAssembly) với database giả lập **BANK_DEMO**.
- Tiến độ lưu trên thiết bị (localStorage), không cần tài khoản/backend.
- Không có backend: không API key, không máy chủ. (Đã bỏ AI Tutor để giữ ứng dụng đơn giản.)

## 2. Stack

| Thành phần | Lựa chọn | Lý do |
|---|---|---|
| Build | Vite + `vite-plugin-singlefile` | Gom toàn bộ app vào 1 file HTML. Plugin nhỏ `sqlWasmInline` (trong `vite.config.ts`) nhúng sql-wasm.wasm dạng base64 |
| UI | React 19 + TypeScript | Phổ biến, type-safe cho nội dung giáo trình |
| Style | Tailwind CSS v4 | Hệ thống token thống nhất, dark mode bằng class |
| Router | React Router v7 – **HashRouter** (`#/lessons/ch01`) | Hoạt động khi mở file trực tiếp, không cần cấu hình máy chủ |
| State | zustand + persist | Gọn, lưu localStorage tự động |
| SQL engine | sql.js (SQLite WASM) trong **Web Worker** | Câu lệnh nặng/lỗi không làm treo giao diện; có thể hủy bằng timeout |
| Editor | CodeMirror 6 (`@uiw/react-codemirror`, `@codemirror/lang-sql`) | Syntax highlight + gợi ý tên bảng |
| Icon | lucide-react | Tree-shaking |
| Test | Vitest (Node) | Chạy toàn bộ SQL trong giáo trình trên SQLite thật |

## 3. Cấu trúc thư mục

```
src/
├── app/            # App shell, router
├── components/     # UI dùng chung (ui/) và layout (layout/)
├── pages/          # Mỗi route một trang, lazy-load
├── features/
│   ├── curriculum/ # Hiển thị cây giáo trình, trạng thái chương
│   ├── lessons/    # Render 12 phần của bài học
│   ├── playground/ # Worker SQLite, client, editor, bảng kết quả, schema browser
│   ├── exercises/  # Chấm bài bằng so sánh tập kết quả
│   ├── quiz/       # Quiz runner dùng chung (chương, cấp độ, cuối khóa)
│   └── progress/   # Store tiến độ + tính điểm theo trọng số
├── data/
│   ├── bank-demo/  # Schema + bộ sinh dữ liệu tất định (seed cố định)
│   ├── lessons/    # ch01.ts … ch26.ts — nội dung từng chương
│   ├── outline.ts  # 5 cấp độ, 26 chương cho người mới bắt đầu (metadata nhẹ)
│   ├── glossary.ts, sampleQueries.ts, levelTests.ts
│   ├── workplace.ts # Trang "Áp dụng vào công việc": đối chiếu SQLite ↔ Oracle / SQL Server (chỉ tra cứu)
├── types/          # Kiểu dữ liệu Lesson, Exercise, Quiz, Progress, Schema
└── styles/
docs/               # Tài liệu
```

## 4. Data model

Xem `src/types/index.ts`. Tóm tắt:

- `Level` → nhiều `ChapterMeta` (metadata nhẹ, luôn tải).
- `Lesson` (nội dung đầy đủ, lazy-load theo chương) gồm đúng 12 phần của mục 4 trong đặc tả:
  `objectives, scenario, concepts, syntax, examples, guided, exercises, mistakes, quiz, summary, terms` + `dialect` (ghi chú SQLite vs hệ quản trị khác).
- `Exercise.check`:
  - `resultset` — so sánh tập kết quả (không phân biệt thứ tự trừ khi `ordered: true`, không phân biệt tên cột).
  - `state` — dành cho bài DML: chạy SQL người học trên bản sao sạch rồi chạy `verifySql`, so với kết quả khi chạy lời giải.
  - `self` — bài tự luận/khái niệm (vd. GRANT không có trên SQLite): người học tự đối chiếu đáp án mẫu.
- Tiến độ (`features/progress/store.ts`): trạng thái chương, điểm quiz tốt nhất, kết quả bài tập, bài kiểm tra cấp độ, đánh giá cuối khóa, lịch sử hoạt động.

## 5. BANK_DEMO

- 6 bảng chính: BRANCHES (20), CUSTOMERS (1.000), ACCOUNTS (1.500), TRANSACTIONS (10.000), LOANS (500), REPAYMENTS (2.000).
- 2 bảng cho Level 06: DAILY_BALANCES (~120.000 dòng số dư cuối ngày 01/10–31/12/2025, `WITHOUT ROWID`) và BRANCH_REPORT_SUBMITTED (số liệu chi nhánh đã báo cáo, có 4 sai sót cố ý – xem `REPORT_ERRORS` trong generator). Hai bảng này sinh sau và không dùng PRNG nên 6 bảng chính không đổi.
- Sinh bằng PRNG `mulberry32` với **seed cố định** → mọi máy đều có cùng dữ liệu, nên kết quả kỳ vọng của bài tập luôn ổn định.
- **Ngày tham chiếu** của khóa học: `2025-12-31` (dùng thay `CURRENT_DATE` khi tính DPD, tuổi tài khoản… để kết quả không đổi theo thời gian).
- Dữ liệu có chủ đích chứa NULL, khoảng trắng thừa, chữ hoa/thường lẫn lộn, hồ sơ trùng lặp, giao dịch thất bại/đảo, khoản vay quá hạn — phục vụ bài học về chất lượng dữ liệu.
- Mọi định danh đều giả và đã che (số điện thoại `09******12`, giấy tờ `*********345`, email `@example.com`, số tài khoản dạng `TK…`).

## 6. Worker SQLite

`features/playground/db.worker.ts` giữ 2 thứ:
1. `working` — database người học thao tác trong Playground (có thể INSERT/UPDATE/DELETE, reset về trạng thái gốc).
2. `pristine bytes` — ảnh chụp database gốc; mọi lần chấm bài / chạy ví dụ bài học đều mở bản sao sạch từ đây (`isolated`), nên thao tác của người học không làm sai kết quả chấm.

Worker được nhúng inline (`?worker&inline`, định dạng classic/iife – Chrome chặn module worker tạo từ blob khi mở file://). Client (`dbClient.ts`) gửi message có id, có **timeout** (mặc định 8 giây): nếu quá hạn, worker bị hủy và khởi tạo lại, giao diện vẫn phản hồi.

## 7. Điểm số

Tỷ trọng: Quiz 20% · Bài tập Level 01–03 và Level 05 40% · Thực hành nghiệp vụ ngân hàng (bài tập Level 04 và Level 06) 40%. Khóa học không có dự án cuối khóa.

Level 05 (SQL nâng cao và làm việc an toàn với dữ liệu) đặt **sau** Level 04 để không phải đánh số lại chương 16–20 (tiến độ học lưu theo mã chương `chXX`). Các chương Level 04 chỉ dùng kiến thức ch01–15.

## 8. Quy ước nội dung

Xem `docs/CURRICULUM_RULES.md`.
