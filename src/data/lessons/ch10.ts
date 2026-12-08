import type { Lesson } from '@/types'
import { C, CODE, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch10'

const lesson: Lesson = {
  id,
  objectives: [
    'Hiểu cách lưu ngày giờ dạng chuỗi ISO trong SQLite.',
    'Dùng `DATE`, `DATETIME`, `STRFTIME` để trích xuất năm, tháng, ngày, giờ.',
    'Cộng trừ ngày với bổ ngữ (modifier) như `\'+30 days\'`, `\'start of month\'`.',
    'Tính khoảng cách ngày bằng `JULIANDAY` và lọc dữ liệu theo khoảng thời gian chính xác.',
  ],
  scenario: [
    'Cuối năm, phòng Tín dụng cần: (1) danh sách khoản vay **đến hạn trả trong 15 ngày tới**, (2) số ngày còn lại đến hạn để nhắc khách hàng, và (3) thống kê giao dịch theo **giờ trong ngày** để bố trí nhân sự tổng đài.',
    'Tất cả các yêu cầu này đều xoay quanh việc **tính toán với ngày giờ**. Trong khóa học, ta dùng **ngày tham chiếu 31/12/2025** (thay cho "hôm nay") để kết quả luôn cố định, dễ đối chiếu.',
  ],
  concepts: [
    H('Ngày giờ trong SQLite'),
    P('SQLite không có kiểu DATE riêng. BANK_DEMO lưu ngày dạng chuỗi **`YYYY-MM-DD`** (ví dụ `open_date`) và ngày giờ dạng **`YYYY-MM-DD HH:MM:SS`** (ví dụ `txn_time`). Định dạng ISO này giúp so sánh và sắp xếp chuỗi đúng thứ tự thời gian.'),
    T(
      ['Hàm', 'Tác dụng', 'Ví dụ → kết quả'],
      [
        ['DATE(x, ...)', 'Lấy phần ngày `YYYY-MM-DD`', "`DATE('2025-12-24 08:30:00')` → `2025-12-24`"],
        ['DATETIME(x, ...)', 'Ngày giờ đầy đủ', "`DATETIME('2025-12-31', '+1 day')` → `2026-01-01 00:00:00`"],
        ['STRFTIME(fmt, x)', 'Định dạng/trích xuất theo mẫu', "`STRFTIME('%m', '2025-12-24')` → `12`"],
        ['JULIANDAY(x)', 'Số ngày (thực) kể từ mốc cố định – dùng để trừ hai ngày', "`JULIANDAY('2026-01-10') - JULIANDAY('2025-12-31')` → 10"],
      ],
    ),
    H('Mẫu định dạng STRFTIME hay dùng'),
    L([
      '`%Y` năm 4 chữ số, `%m` tháng 01–12, `%d` ngày 01–31.',
      '`%H` giờ 00–23, `%M` phút, `%S` giây.',
      '`%w` thứ trong tuần (0 = Chủ nhật … 6 = Thứ bảy).',
      '`%Y-%m` – kỳ báo cáo theo tháng, ví dụ `2025-12`.',
    ]),
    P('Kết quả STRFTIME là **chuỗi**: so sánh `STRFTIME(\'%m\', txn_time) = \'12\'` (có số 0 đứng đầu với tháng 1–9: `\'09\'`).'),
    H('Bổ ngữ cộng trừ thời gian'),
    CODE("SELECT DATE('2025-12-31', '+30 days')          AS sau_30_ngay,\n       DATE('2025-12-31', '-1 month')           AS truoc_1_thang,\n       DATE('2025-12-31', 'start of month')     AS dau_thang,\n       DATE('2025-12-31', 'start of year')      AS dau_nam,\n       DATE('2025-12-15', 'start of month', '+1 month', '-1 day') AS cuoi_thang;", 'Các bổ ngữ thông dụng'),
    C('warning', "Lọc theo ngày trên cột ngày giờ: `txn_time BETWEEN '2025-12-01' AND '2025-12-31'` **bỏ sót** các giao dịch trong ngày 31/12 (vì `'2025-12-31 10:00:00' > '2025-12-31'`). Cách an toàn: `txn_time >= '2025-12-01' AND txn_time < '2026-01-01'`.", 'Bẫy ngày cuối kỳ'),
    C('bank', 'Ngày tham chiếu 31/12/2025 trong khóa học đóng vai trò "ngày báo cáo". Trong công việc thật, bạn sẽ dùng `DATE(\'now\')` (SQLite), `GETDATE()` (SQL Server), `SYSDATE` (Oracle) hoặc `CURRENT_DATE`.', 'Ngày báo cáo'),
  ],
  syntax: {
    code: `DATE(gia_tri_thoi_gian, bo_ngu1, bo_ngu2, ...)
DATETIME(gia_tri_thoi_gian, bo_ngu...)
STRFTIME('mau_dinh_dang', gia_tri_thoi_gian, bo_ngu...)
JULIANDAY(ngay_2) - JULIANDAY(ngay_1)   -- số ngày chênh lệch`,
    parts: [
      { token: 'gia_tri_thoi_gian', explain: "Chuỗi ISO, hoặc `'now'` (thời điểm hiện tại, giờ UTC)." },
      { token: 'bo_ngu', explain: "`'+N days'`, `'-N months'`, `'start of month'`, `'start of year'`, `'weekday N'`…" },
      { token: 'STRFTIME', explain: 'Trích xuất/định dạng theo mẫu `%Y %m %d %H %M %S %w`.' },
      { token: 'JULIANDAY', explain: 'Đổi ngày thành số ngày để làm phép trừ.' },
    ],
    note: 'Mọi hàm ngày giờ của SQLite trả về NULL nếu chuỗi đầu vào sai định dạng.',
  },
  dialect: {
    sqlite: "Dùng `DATE`, `DATETIME`, `STRFTIME`, `JULIANDAY` với chuỗi ISO. `'now'` tính theo giờ UTC; thêm `'localtime'` để đổi sang giờ máy.",
    others: [
      { dbms: 'SQL Server', note: '`GETDATE()`, `DATEADD(day, 30, d)`, `DATEDIFF(day, d1, d2)`, `YEAR(d)`, `MONTH(d)`, `FORMAT(d, \'yyyy-MM\')`.' },
      { dbms: 'Oracle', note: '`SYSDATE`, `d + 30`, `ADD_MONTHS(d, 1)`, `d2 - d1` (số ngày), `TO_CHAR(d, \'YYYY-MM\')`, `TRUNC(d, \'MM\')`.' },
      { dbms: 'PostgreSQL', note: "`CURRENT_DATE`, `d + INTERVAL '30 days'`, `d2 - d1`, `EXTRACT(YEAR FROM d)`, `DATE_TRUNC('month', d)`." },
    ],
  },
  examples: [
    {
      title: 'Số ngày còn lại đến kỳ trả nợ',
      description: 'Khoản vay đang hoạt động đến hạn trong 15 ngày sau ngày tham chiếu.',
      sql: "SELECT loan_no, next_due_date,\n       CAST(JULIANDAY(next_due_date) - JULIANDAY('2025-12-31') AS INTEGER) AS so_ngay_con_lai\nFROM LOANS\nWHERE status = 'ACTIVE'\n  AND next_due_date <= DATE('2025-12-31', '+15 days')\nORDER BY next_due_date, loan_id;",
      explanation: "`DATE('2025-12-31', '+15 days')` = `2026-01-15`. JULIANDAY cho số ngày chênh lệch, CAST bỏ phần thập phân.",
    },
    {
      title: 'Giao dịch theo giờ trong ngày',
      description: 'Trích xuất giờ giao dịch để biết khung giờ hoạt động.',
      sql: "SELECT txn_id, txn_time,\n       STRFTIME('%H', txn_time) AS gio,\n       STRFTIME('%w', txn_time) AS thu_trong_tuan\nFROM TRANSACTIONS\nWHERE txn_time >= '2025-12-24' AND txn_time < '2025-12-25'\nORDER BY txn_time;",
      explanation: "Các giao dịch ngày 24/12/2025. Cột `gio` dùng để thống kê theo khung giờ (Chương 13). `thu_trong_tuan = 3` nghĩa là Thứ Tư.",
    },
    {
      title: 'Thâm niên khách hàng',
      description: 'Tính số năm gắn bó tính đến ngày tham chiếu.',
      sql: "SELECT customer_id, joined_date,\n       ROUND((JULIANDAY('2025-12-31') - JULIANDAY(joined_date)) / 365.25, 1) AS so_nam\nFROM CUSTOMERS\nORDER BY joined_date\nLIMIT 10;",
      explanation: 'Chia số ngày cho 365.25 (tính cả năm nhuận) để ra số năm xấp xỉ.',
    },
  ],
  guided: {
    intro: 'Lọc giao dịch theo các khoảng thời gian thường gặp trong báo cáo.',
    steps: [
      { instruction: 'Giao dịch của một ngày cụ thể bằng hàm DATE.', sql: "SELECT txn_id, txn_time, amount\nFROM TRANSACTIONS\nWHERE DATE(txn_time) = '2025-12-24';", explain: 'Dễ đọc, nhưng hàm bọc quanh cột có thể làm chậm truy vấn trên bảng lớn vì DBMS khó dùng index của cột đó.' },
      { instruction: 'Cách viết tương đương dùng khoảng nửa mở.', sql: "SELECT txn_id, txn_time, amount\nFROM TRANSACTIONS\nWHERE txn_time >= '2025-12-24' AND txn_time < '2025-12-25';", explain: 'Cùng kết quả, và có thể tận dụng index trên `txn_time`.' },
      { instruction: 'Giao dịch của quý 4/2025, theo kỳ tháng.', sql: "SELECT txn_id, STRFTIME('%Y-%m', txn_time) AS ky, amount\nFROM TRANSACTIONS\nWHERE txn_time >= '2025-10-01' AND txn_time < '2026-01-01'\nLIMIT 20;", explain: 'Cột `ky` là chuỗi `2025-10`, `2025-11`, `2025-12` – dùng để nhóm theo tháng.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Tài khoản mở trong năm 2025',
      prompt: "Lấy `account_no`, `open_date` của các tài khoản mở trong **năm 2025**.",
      tables: ['ACCOUNTS'],
      hint: "`STRFTIME('%Y', open_date) = '2025'` hoặc `open_date >= '2025-01-01' AND open_date < '2026-01-01'`.",
      solution: "SELECT account_no, open_date\nFROM ACCOUNTS\nWHERE open_date >= '2025-01-01' AND open_date < '2026-01-01';",
      explanation: 'Hai cách viết cho cùng kết quả; khoảng nửa mở thân thiện với index hơn.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Khách hàng từ 60 tuổi',
      prompt: "Tính tuổi tại ngày tham chiếu `2025-12-31` theo công thức `CAST((JULIANDAY('2025-12-31') - JULIANDAY(date_of_birth)) / 365.25 AS INTEGER)` và đặt tên `tuoi`. Lấy `customer_id`, `date_of_birth`, `tuoi` của khách hàng có tuổi **từ 60 trở lên**.",
      tables: ['CUSTOMERS'],
      hint: 'Không dùng được bí danh `tuoi` trong WHERE – lặp lại biểu thức trong WHERE.',
      solution: "SELECT customer_id, date_of_birth,\n       CAST((JULIANDAY('2025-12-31') - JULIANDAY(date_of_birth)) / 365.25 AS INTEGER) AS tuoi\nFROM CUSTOMERS\nWHERE CAST((JULIANDAY('2025-12-31') - JULIANDAY(date_of_birth)) / 365.25 AS INTEGER) >= 60;",
      explanation: 'Khách hàng không có ngày sinh (NULL) bị loại tự động vì JULIANDAY(NULL) là NULL. Công thức 365.25 là xấp xỉ, đủ dùng cho phân nhóm độ tuổi.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Lịch nhắc nợ nửa đầu tháng 1/2026',
      prompt: "Với khoản vay `ACTIVE` có `next_due_date` từ `2026-01-01` đến `2026-01-15`, hiển thị `loan_no`, `next_due_date`, `so_ngay` = số ngày từ `2025-12-31` đến `next_due_date` (số nguyên). Sắp xếp theo `next_due_date`, rồi `loan_id`.",
      tables: ['LOANS'],
      hint: "`CAST(JULIANDAY(next_due_date) - JULIANDAY('2025-12-31') AS INTEGER)`.",
      solution: "SELECT loan_no, next_due_date,\n       CAST(JULIANDAY(next_due_date) - JULIANDAY('2025-12-31') AS INTEGER) AS so_ngay\nFROM LOANS\nWHERE status = 'ACTIVE'\n  AND next_due_date BETWEEN '2026-01-01' AND '2026-01-15'\nORDER BY next_due_date, loan_id;",
      explanation: '`next_due_date` chỉ có phần ngày nên BETWEEN an toàn ở đây. Kết quả dùng để lên lịch gọi nhắc khách hàng.',
      check: { mode: 'resultset', ordered: true },
    },
  ]),
  mistakes: [
    { title: 'So sánh STRFTIME với số', wrong: "SELECT COUNT(*) FROM TRANSACTIONS WHERE STRFTIME('%m', txn_time) = 9;", right: "SELECT COUNT(*) AS so_gd FROM TRANSACTIONS WHERE STRFTIME('%m', txn_time) = '09';", explain: "STRFTIME trả về chuỗi `'09'`; so sánh với số 9 cho 0 dòng." },
    { title: 'BETWEEN bỏ sót ngày cuối', wrong: "SELECT COUNT(*) FROM TRANSACTIONS\nWHERE txn_time BETWEEN '2025-12-01' AND '2025-12-31';", right: "SELECT COUNT(*) AS so_gd FROM TRANSACTIONS\nWHERE txn_time >= '2025-12-01' AND txn_time < '2026-01-01';", explain: 'Giao dịch ngày 31/12 có giờ > 00:00:00 nên lớn hơn chuỗi `2025-12-31`.' },
    { title: "Dùng DATE('now') trong bài tập", explain: "Kết quả sẽ thay đổi theo ngày bạn chạy. Trong khóa học hãy dùng ngày tham chiếu `'2025-12-31'` để có kết quả cố định." },
  ],
  quiz: quizzes(id, [
    { question: "`DATE('2025-12-31', '+1 day')` trả về:", options: ["'2025-12-32'", "'2026-01-01'", 'NULL', "'2025-12-30'"], answer: 1, explanation: 'SQLite tự chuyển sang tháng/năm mới.' },
    { question: 'Hàm nào dùng để tính số ngày giữa hai ngày trong SQLite?', options: ['DATEDIFF', 'JULIANDAY (trừ nhau)', 'DAYS', 'STRFTIME(%d)'], answer: 1, explanation: 'JULIANDAY(d2) − JULIANDAY(d1).' },
    { question: "`STRFTIME('%Y-%m', '2025-03-15')` trả về:", options: ["'2025-3'", "'2025-03'", "'03-2025'", '202503'], answer: 1, explanation: '%m luôn có 2 chữ số.' },
    { question: 'Cách lọc toàn bộ giao dịch tháng 12/2025 an toàn nhất:', options: ["txn_time BETWEEN '2025-12-01' AND '2025-12-31'", "txn_time >= '2025-12-01' AND txn_time < '2026-01-01'", "txn_time = '2025-12'", "txn_time LIKE '12%'"], answer: 1, explanation: 'Khoảng nửa mở không bỏ sót giờ của ngày cuối.' },
  ]),
  summary: [
    'SQLite lưu ngày dạng chuỗi ISO; so sánh chuỗi đúng thứ tự thời gian.',
    'DATE/DATETIME với bổ ngữ để cộng trừ; STRFTIME để trích xuất năm, tháng, giờ.',
    'JULIANDAY dùng để tính số ngày chênh lệch.',
    'Lọc theo kỳ bằng khoảng nửa mở `>= đầu kỳ AND < đầu kỳ sau`.',
  ],
  terms: [
    { term: 'ISO 8601', meaning: 'Chuẩn định dạng ngày giờ YYYY-MM-DD HH:MM:SS.' },
    { term: 'Modifier', meaning: "Bổ ngữ thời gian như '+30 days', 'start of month'." },
    { term: 'Julian day', meaning: 'Số ngày tính từ một mốc cố định, dùng để trừ ngày.' },
    { term: 'Reference date', meaning: 'Ngày tham chiếu dùng làm "hôm nay" trong báo cáo.' },
    { term: 'Half-open interval', meaning: 'Khoảng nửa mở [đầu, cuối) – gồm đầu, không gồm cuối.' },
  ],
}

export default lesson
