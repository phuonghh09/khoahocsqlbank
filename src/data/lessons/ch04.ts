import type { Lesson } from '@/types'
import { C, CODE, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch04'

const lesson: Lesson = {
  id,
  objectives: [
    'Nhận biết các kiểu dữ liệu chính: **INTEGER, REAL, TEXT, DATE/TIME, DECIMAL/NUMERIC, BOOLEAN**.',
    'Chọn kiểu dữ liệu phù hợp cho số tiền, lãi suất, mã số, ngày tháng, trạng thái.',
    'Hiểu cách SQLite lưu kiểu dữ liệu (type affinity) và dùng `TYPEOF`, `CAST`.',
    'Tránh lỗi chia số nguyên và sai số làm tròn khi tính toán tiền.',
  ],
  scenario: [
    'Một báo cáo lãi tiền gửi bị lệch vài đồng so với hệ thống core banking. Sau nhiều giờ dò tìm, nguyên nhân là cột số tiền trong file trung gian được lưu bằng kiểu **số thực dấu phẩy động (FLOAT)** – kiểu dữ liệu có thể gây sai số nhỏ khi cộng dồn hàng triệu dòng.',
    'Kiểu dữ liệu quyết định dữ liệu được lưu, so sánh và tính toán ra sao. Chọn sai kiểu có thể dẫn đến sai số tiền, sắp xếp ngày sai thứ tự hoặc mất số 0 ở đầu mã số.',
  ],
  concepts: [
    H('Các kiểu dữ liệu phổ biến'),
    T(
      ['Kiểu', 'Lưu gì', 'Ví dụ trong BANK_DEMO'],
      [
        ['INTEGER', 'Số nguyên', '`customer_id`, `term_months`, `installment_no`'],
        ['REAL / FLOAT', 'Số thực dấu phẩy động (gần đúng)', '`interest_rate` (lãi suất %/năm, chỉ minh họa)'],
        ['DECIMAL / NUMERIC(p,s)', 'Số thập phân chính xác, p chữ số, s chữ số sau dấu phẩy', '`balance`, `amount`, `principal_amount`'],
        ['TEXT / VARCHAR(n)', 'Chuỗi ký tự', '`full_name`, `cif_no`, `status`'],
        ['DATE / DATETIME / TIMESTAMP', 'Ngày, ngày giờ', '`open_date` (YYYY-MM-DD), `txn_time` (YYYY-MM-DD HH:MM:SS)'],
        ['BOOLEAN', 'Đúng/sai', 'SQLite lưu dạng 1/0, ví dụ kết quả của `balance > 0`'],
      ],
    ),
    H('Chọn kiểu dữ liệu cho nghiệp vụ ngân hàng'),
    L([
      '**Số tiền**: dùng `DECIMAL/NUMERIC` (ví dụ `NUMERIC(18,2)`) ở các hệ quản trị lớn. Không dùng FLOAT vì sai số làm tròn. Với VND, nhiều hệ thống lưu số nguyên đồng.',
      '**Lãi suất**: `DECIMAL(5,2)` hoặc `DECIMAL(7,4)` – cần chính xác vì nhân với số tiền lớn.',
      '**Mã số có số 0 ở đầu** (số tài khoản, CIF, số điện thoại): dùng `TEXT`. Nếu lưu INTEGER, `0011` sẽ thành `11`.',
      '**Ngày tháng**: dùng kiểu DATE/DATETIME. Trong SQLite, lưu TEXT theo định dạng **ISO `YYYY-MM-DD`** để so sánh và sắp xếp đúng.',
      '**Trạng thái**: TEXT với danh sách giá trị cố định (kiểm soát bằng ràng buộc CHECK – Chương 5).',
    ]),
    C('warning', 'Số thực dấu phẩy động không biểu diễn chính xác mọi số thập phân. Ví dụ `0.1 + 0.2` cho ra `0.30000000000000004`. Với tiền tệ, sai số nhỏ cộng dồn trên hàng triệu giao dịch có thể gây chênh lệch đối soát.', 'Vì sao không dùng FLOAT cho tiền'),
    CODE('SELECT 0.1 + 0.2 AS ket_qua_float,\n       ROUND(0.1 + 0.2, 2) AS da_lam_tron;', 'Thử ngay: sai số của số thực'),
    H('Kiểu dữ liệu trong SQLite: "type affinity"'),
    P('SQLite linh hoạt hơn các hệ quản trị khác: mỗi **giá trị** có một trong 5 lớp lưu trữ: `NULL`, `INTEGER`, `REAL`, `TEXT`, `BLOB`. Kiểu khai báo của cột (ví dụ `NUMERIC`) chỉ là **"xu hướng" (affinity)** – SQLite sẽ cố chuyển giá trị về kiểu đó nếu được.'),
    P('Hàm `TYPEOF(x)` cho biết lớp lưu trữ thực tế của một giá trị. Trong BANK_DEMO, cột `balance` khai báo NUMERIC: số dư VND được lưu là `integer`, còn số dư USD có phần lẻ được lưu là `real`.'),
    CODE("SELECT TYPEOF(balance) AS kieu_luu, currency, COUNT(*) AS so_tai_khoan\nFROM ACCOUNTS\nGROUP BY kieu_luu, currency;", 'Lớp lưu trữ thực tế của cột balance'),
    H('Chuyển đổi kiểu với CAST'),
    P('`CAST(bieu_thuc AS kieu)` chuyển giá trị sang kiểu khác, ví dụ `CAST(\'2025\' AS INTEGER)` hay `CAST(balance AS TEXT)`.'),
    H('Bẫy chia số nguyên'),
    P('Khi cả hai vế là số nguyên, phép chia trong SQLite (và SQL Server, PostgreSQL) là **chia lấy phần nguyên**: `7 / 2 = 3`. Muốn ra `3.5`, cần ít nhất một vế là số thực: `7 / 2.0` hoặc `CAST(7 AS REAL) / 2`.'),
  ],
  syntax: {
    code: `CAST(bieu_thuc AS kieu_dich)
TYPEOF(bieu_thuc)
ROUND(so, so_chu_so_thap_phan)`,
    parts: [
      { token: 'CAST(... AS ...)', explain: 'Chuyển kiểu dữ liệu, ví dụ `CAST(\'15\' AS INTEGER)` → 15.' },
      { token: 'kieu_dich', explain: '`INTEGER`, `REAL`, `TEXT`, `NUMERIC`…' },
      { token: 'TYPEOF(x)', explain: 'Hàm riêng của SQLite: trả về `integer`, `real`, `text`, `blob` hoặc `null`.' },
      { token: 'ROUND(x, n)', explain: 'Làm tròn x tới n chữ số thập phân.' },
    ],
    note: 'CAST là chuẩn SQL, dùng được trên mọi hệ quản trị; TYPEOF chỉ có trong SQLite.',
  },
  dialect: {
    sqlite: 'SQLite không có kiểu DATE, BOOLEAN hay DECIMAL "thật": ngày lưu TEXT/REAL/INTEGER, boolean là 0/1, NUMERIC lưu integer hoặc real. Khai báo `VARCHAR(50)` được chấp nhận nhưng không giới hạn độ dài.',
    others: [
      { dbms: 'SQL Server', note: 'Có `DECIMAL(p,s)`, `MONEY`, `DATE`, `DATETIME2`, `BIT` (0/1), `NVARCHAR` cho Unicode tiếng Việt.' },
      { dbms: 'Oracle', note: 'Dùng `NUMBER(p,s)` cho số, `VARCHAR2`, `DATE` (có cả giờ), `TIMESTAMP`; không có kiểu BOOLEAN trong bảng ở các bản cũ.' },
      { dbms: 'PostgreSQL', note: 'Có `NUMERIC(p,s)`, `DATE`, `TIMESTAMP`, `BOOLEAN` thật (true/false).' },
    ],
  },
  examples: [
    {
      title: 'Xem kiểu lưu trữ của các cột',
      description: 'Dùng `TYPEOF` để kiểm tra các giá trị trong một dòng của LOANS.',
      sql: 'SELECT loan_no,\n       TYPEOF(loan_id)          AS kieu_loan_id,\n       TYPEOF(principal_amount) AS kieu_goc,\n       TYPEOF(interest_rate)    AS kieu_lai_suat,\n       TYPEOF(disbursement_date) AS kieu_ngay\nFROM LOANS\nLIMIT 3;',
      explanation: 'Mã số là `integer`, số tiền gốc là `integer` (VND tròn đồng), lãi suất là `real`, ngày là `text`. Ngày lưu dạng chuỗi ISO nên vẫn sắp xếp đúng thứ tự thời gian.',
    },
    {
      title: 'Bẫy chia số nguyên khi tính tỷ lệ',
      description: 'Tính tỷ lệ dư nợ còn lại so với gốc vay cho vài khoản vay đang hoạt động.',
      sql: "SELECT loan_no,\n       outstanding_balance / principal_amount       AS chia_nguyen,\n       outstanding_balance * 1.0 / principal_amount AS ty_le_dung\nFROM LOANS\nWHERE status = 'ACTIVE'\nLIMIT 5;",
      explanation: 'Cột `chia_nguyen` toàn bằng **0** vì cả hai vế là số nguyên và dư nợ nhỏ hơn gốc. Nhân thêm `1.0` biến phép tính thành số thực, cho tỷ lệ đúng (ví dụ 0.92 nghĩa là còn 92% dư nợ).',
    },
    {
      title: 'Giá trị boolean trong SQLite',
      description: 'Biểu thức so sánh trả về 1 (đúng) hoặc 0 (sai).',
      sql: "SELECT account_no, balance,\n       balance > 0          AS co_so_du,\n       status = 'ACTIVE'    AS dang_hoat_dong\nFROM ACCOUNTS\nLIMIT 6;",
      explanation: 'SQLite không có kiểu BOOLEAN riêng: `1` nghĩa là đúng, `0` là sai. Tài khoản đã đóng có `co_so_du = 0` và `dang_hoat_dong = 0`.',
    },
  ],
  guided: {
    intro: 'Thực hành chuyển đổi kiểu dữ liệu và làm tròn với dữ liệu tài khoản.',
    steps: [
      { instruction: 'Chuyển số dư VND sang đơn vị triệu đồng, giữ 2 chữ số thập phân.', sql: "SELECT account_no, balance,\n       ROUND(balance / 1000000.0, 2) AS trieu_dong\nFROM ACCOUNTS\nWHERE currency = 'VND' AND status = 'ACTIVE'\nLIMIT 5;", explain: 'Chia cho `1000000.0` để ra số thực, sau đó `ROUND(..., 2)` làm tròn 2 chữ số.' },
      { instruction: 'Ghép số tài khoản với số dư thành một chuỗi mô tả.', sql: "SELECT account_no || ': ' || CAST(balance AS TEXT) || ' ' || currency AS mo_ta\nFROM ACCOUNTS\nLIMIT 5;", explain: '`||` là toán tử nối chuỗi trong SQLite (Chương 9). `CAST(... AS TEXT)` biến số thành chuỗi.' },
      { instruction: 'Chuyển chuỗi năm trong ngày mở tài khoản thành số để so sánh.', sql: "SELECT account_no, open_date,\n       CAST(SUBSTR(open_date, 1, 4) AS INTEGER) AS nam_mo\nFROM ACCOUNTS\nLIMIT 5;", explain: '`SUBSTR(open_date, 1, 4)` lấy 4 ký tự đầu (năm) dạng chuỗi; `CAST` chuyển sang số nguyên.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Lãi suất dạng tỷ lệ',
      prompt: "Với các tài khoản tiết kiệm (`account_type = 'SAVINGS'`), hiển thị `account_no`, `interest_rate` và cột `ty_le` = lãi suất chia 100 (ví dụ 2.5 → 0.025).",
      tables: ['ACCOUNTS'],
      hint: '`interest_rate` là REAL nên chia cho 100 vẫn ra số thực.',
      solution: "SELECT account_no, interest_rate, interest_rate / 100 AS ty_le\nFROM ACCOUNTS\nWHERE account_type = 'SAVINGS';",
      explanation: 'Vì `interest_rate` có kiểu real, phép chia giữ phần thập phân. Nếu cột là số nguyên, ta phải viết `/ 100.0`.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Gốc vay tính theo triệu đồng (số nguyên)',
      prompt: 'Hiển thị `loan_no`, `principal_amount` và cột `goc_trieu` là số tiền gốc tính theo **triệu đồng, dạng số nguyên** (bỏ phần lẻ) cho tất cả khoản vay.',
      tables: ['LOANS'],
      hint: 'Dùng `CAST(principal_amount / 1000000 AS INTEGER)`.',
      solution: 'SELECT loan_no, principal_amount,\n       CAST(principal_amount / 1000000 AS INTEGER) AS goc_trieu\nFROM LOANS;',
      explanation: 'Gốc vay trong BANK_DEMO là bội số của 1 triệu, nên kết quả là số nguyên tròn. CAST đảm bảo kiểu INTEGER kể cả khi có phần lẻ.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Kiểm tra kiểu dữ liệu số dư USD',
      prompt: "Với tài khoản `currency = 'USD'`, hiển thị `account_no`, `balance`, `kieu` = `TYPEOF(balance)` và `lam_tron` = số dư làm tròn **0 chữ số thập phân**.",
      tables: ['ACCOUNTS'],
      hint: '`ROUND(balance, 0)` hoặc `ROUND(balance)`.',
      solution: "SELECT account_no, balance, TYPEOF(balance) AS kieu, ROUND(balance, 0) AS lam_tron\nFROM ACCOUNTS\nWHERE currency = 'USD';",
      explanation: 'Số dư USD có phần cent nên lớp lưu trữ là `real` (trừ tài khoản số dư 0 là `integer`). ROUND trả về số thực đã làm tròn.',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    { title: 'Lưu số tài khoản/số điện thoại bằng INTEGER', explain: 'Số 0 ở đầu sẽ bị mất (`0912…` → `912…`) và không thể chứa ký tự che `*`. Mã số dùng để định danh, không dùng để tính toán → lưu TEXT.' },
    { title: 'Chia hai số nguyên', wrong: 'SELECT 1 / 3 AS ty_le;', right: 'SELECT 1.0 / 3 AS ty_le;', explain: 'Kết quả câu sai là 0. Thêm `.0` hoặc nhân `1.0` để có phép chia số thực.' },
    { title: 'Lưu ngày theo định dạng dd/mm/yyyy', wrong: "-- '05/12/2025' < '20/01/2025' là ĐÚNG khi so sánh chuỗi!", right: "SELECT '2025-12-05' > '2025-01-20' AS so_sanh_dung;", explain: 'Chuỗi được so sánh từ trái sang phải. Chỉ định dạng ISO `YYYY-MM-DD` mới cho thứ tự đúng theo thời gian.' },
  ],
  quiz: quizzes(id, [
    { question: 'Kiểu dữ liệu phù hợp nhất cho số tiền trong SQL Server/Oracle/PostgreSQL:', options: ['FLOAT', 'DECIMAL/NUMERIC', 'VARCHAR', 'BIT'], answer: 1, explanation: 'DECIMAL lưu chính xác, không sai số làm tròn.' },
    { question: '`SELECT 7 / 2` trong SQLite trả về:', options: ['3.5', '3', '4', 'Lỗi'], answer: 1, explanation: 'Hai số nguyên → chia lấy phần nguyên.' },
    { question: 'Vì sao lưu số CIF/số tài khoản dạng TEXT?', options: ['Vì TEXT nhanh hơn', 'Để giữ số 0 ở đầu và các ký tự đặc biệt; mã số không dùng để tính toán', 'Vì SQLite không có INTEGER', 'Không có lý do'], answer: 1, explanation: 'Mã định danh không tham gia phép tính.' },
    { question: 'Trong SQLite, `balance > 0` trả về giá trị gì khi đúng?', options: ['TRUE', "'yes'", '1', 'NULL'], answer: 2, explanation: 'SQLite biểu diễn boolean bằng 1/0.' },
  ]),
  summary: [
    'Kiểu dữ liệu quyết định cách lưu, so sánh và tính toán.',
    'Tiền tệ dùng DECIMAL/NUMERIC (hoặc số nguyên đồng); không dùng FLOAT.',
    'Mã số dùng TEXT; ngày dùng DATE hoặc chuỗi ISO YYYY-MM-DD.',
    'SQLite dùng type affinity; TYPEOF cho biết kiểu thực, CAST để chuyển kiểu; cẩn thận phép chia số nguyên.',
  ],
  terms: [
    { term: 'INTEGER / REAL / TEXT', meaning: 'Số nguyên / số thực / chuỗi.' },
    { term: 'DECIMAL(p,s)', meaning: 'Số thập phân chính xác với p chữ số, s chữ số lẻ.' },
    { term: 'Type affinity', meaning: 'Xu hướng kiểu của cột trong SQLite.' },
    { term: 'CAST', meaning: 'Chuyển đổi kiểu dữ liệu.' },
    { term: 'ISO 8601', meaning: 'Chuẩn định dạng ngày YYYY-MM-DD.' },
  ],
}

export default lesson
