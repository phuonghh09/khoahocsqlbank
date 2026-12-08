import type { Lesson } from '@/types'
import { C, CODE, H, L, P, exercises, quizzes } from './_helpers'

const id = 'ch11'

const lesson: Lesson = {
  id,
  objectives: [
    'Phân loại dữ liệu theo điều kiện bằng biểu thức `CASE WHEN ... THEN ... ELSE ... END`.',
    'Thay giá trị NULL bằng giá trị mặc định với `COALESCE` (và `IFNULL`).',
    'Dùng `NULLIF` để tránh lỗi/sai khi chia cho 0.',
    'Hiểu ảnh hưởng của NULL trong phép tính và so sánh.',
  ],
  scenario: [
    'Phòng Khách hàng muốn phân nhóm tài khoản theo số dư thành "Dưới 10 triệu", "10–100 triệu", "Trên 100 triệu" để thiết kế chương trình ưu đãi. Đồng thời, báo cáo gửi lãnh đạo không được hiển thị ô trống: khách hàng chưa có email phải ghi rõ "Chưa cập nhật".',
    '`CASE WHEN` giúp bạn biến các quy tắc nghiệp vụ "nếu… thì…" thành cột dữ liệu; `COALESCE` và `NULLIF` giúp xử lý dữ liệu thiếu một cách chủ động.',
  ],
  concepts: [
    H('CASE WHEN – "nếu… thì…" trong SQL'),
    P('Biểu thức CASE kiểm tra các điều kiện **lần lượt từ trên xuống**, trả về giá trị của nhánh `WHEN` **đầu tiên** đúng. Nếu không nhánh nào đúng, trả về giá trị `ELSE` (hoặc NULL nếu không có ELSE).'),
    CODE("SELECT account_no, balance,\n       CASE\n         WHEN balance < 10000000  THEN 'Dưới 10 triệu'\n         WHEN balance <= 100000000 THEN '10–100 triệu'\n         ELSE 'Trên 100 triệu'\n       END AS nhom_so_du\nFROM ACCOUNTS\nWHERE currency = 'VND'\nLIMIT 10;", 'Phân nhóm số dư'),
    P('Có 2 dạng: **CASE tìm kiếm** (`CASE WHEN dieu_kien THEN …`, như trên) và **CASE đơn giản** so sánh một biểu thức với từng giá trị: `CASE status WHEN \'ACTIVE\' THEN \'Hoạt động\' WHEN \'CLOSED\' THEN \'Đã đóng\' END`.'),
    C('tip', 'Vì CASE dừng ở nhánh đúng đầu tiên, thứ tự các WHEN rất quan trọng. Với khoảng giá trị, hãy viết từ nhỏ đến lớn (hoặc ngược lại) một cách nhất quán để không có khoảng nào bị chồng lấn hoặc bỏ sót.', 'Thứ tự các nhánh'),
    H('NULL trong phép tính'),
    L([
      'Mọi phép tính với NULL cho kết quả NULL: `100 + NULL = NULL`.',
      'Mọi so sánh với NULL là "không xác định" – nhánh WHEN đó không được chọn.',
      'NULL khác 0 và khác chuỗi rỗng `\'\'`.',
    ]),
    H('COALESCE, IFNULL và NULLIF'),
    L([
      '`COALESCE(a, b, c, ...)` – trả về giá trị **khác NULL đầu tiên**. Ví dụ `COALESCE(email, \'Chưa cập nhật\')`.',
      '`IFNULL(a, b)` – phiên bản 2 tham số của SQLite (SQL Server dùng `ISNULL`, Oracle dùng `NVL`). COALESCE là chuẩn, nên ưu tiên.',
      '`NULLIF(a, b)` – trả về NULL nếu `a = b`, ngược lại trả về a. Dùng để tránh chia cho 0: `x / NULLIF(y, 0)`.',
    ]),
    C('bank', 'Khi tính tỷ lệ trả nợ `amount_paid / amount_due`, nếu một kỳ có `amount_due = 0` (dữ liệu bất thường), phép chia sẽ cho NULL trong SQLite nhưng **báo lỗi** trong SQL Server/Oracle/PostgreSQL. `NULLIF(amount_due, 0)` giúp câu lệnh an toàn trên mọi hệ quản trị.', 'Chia cho 0 trong báo cáo'),
  ],
  syntax: {
    code: `CASE
  WHEN dieu_kien_1 THEN gia_tri_1
  WHEN dieu_kien_2 THEN gia_tri_2
  ELSE gia_tri_mac_dinh
END

COALESCE(bieu_thuc_1, bieu_thuc_2, ..., gia_tri_cuoi)
NULLIF(a, b)`,
    parts: [
      { token: 'CASE ... END', explain: 'Biểu thức điều kiện, trả về một giá trị – dùng được trong SELECT, WHERE, ORDER BY, GROUP BY.' },
      { token: 'WHEN ... THEN', explain: 'Điều kiện và giá trị tương ứng; xét lần lượt.' },
      { token: 'ELSE', explain: 'Giá trị khi không điều kiện nào đúng (mặc định NULL).' },
      { token: 'COALESCE', explain: 'Lấy giá trị khác NULL đầu tiên.' },
      { token: 'NULLIF(a, b)', explain: 'NULL nếu a = b, ngược lại là a.' },
    ],
    note: 'Các nhánh THEN nên trả về cùng kiểu dữ liệu (cùng là chuỗi hoặc cùng là số).',
  },
  dialect: {
    sqlite: 'Hỗ trợ CASE, COALESCE, NULLIF, IFNULL và `IIF(dieu_kien, a, b)` (3.32+). Chia cho 0 trả về NULL, không báo lỗi.',
    others: [
      { dbms: 'SQL Server', note: '`ISNULL(a, b)`, `IIF(...)`. Chia cho 0 báo lỗi "Divide by zero".' },
      { dbms: 'Oracle', note: '`NVL(a, b)`, `NVL2`, `DECODE(...)` (cũ). Chuỗi rỗng được coi là NULL.' },
      { dbms: 'PostgreSQL', note: 'Chuẩn SQL: COALESCE, NULLIF, CASE. Chia cho 0 báo lỗi.' },
    ],
  },
  examples: [
    {
      title: 'Đổi mã trạng thái sang tiếng Việt',
      description: 'CASE đơn giản ánh xạ từng mã.',
      sql: "SELECT loan_no, status,\n       CASE status\n         WHEN 'PENDING' THEN 'Chờ giải ngân'\n         WHEN 'ACTIVE'  THEN 'Đang hoạt động'\n         WHEN 'OVERDUE' THEN 'Quá hạn'\n         WHEN 'CLOSED'  THEN 'Đã tất toán'\n       END AS trang_thai\nFROM LOANS\nLIMIT 10;",
      explanation: 'Báo cáo dễ đọc hơn cho người không quen mã kỹ thuật.',
    },
    {
      title: 'Thông tin liên hệ không để trống',
      description: 'Dùng COALESCE thay NULL bằng chữ "Chưa cập nhật".',
      sql: "SELECT cif_no,\n       COALESCE(email, 'Chưa cập nhật')        AS email,\n       COALESCE(phone_masked, 'Chưa cập nhật') AS dien_thoai,\n       COALESCE(monthly_income, 0)             AS thu_nhap\nFROM CUSTOMERS\nWHERE email IS NULL OR phone_masked IS NULL\nLIMIT 10;",
      explanation: 'Thay NULL bằng 0 cho thu nhập chỉ nên làm khi hiển thị; khi tính trung bình, thay NULL bằng 0 sẽ làm sai kết quả (Chương 12).',
    },
    {
      title: 'Tỷ lệ trả nợ an toàn',
      description: 'Tính tỷ lệ số tiền đã trả trên số phải trả của từng kỳ và phân loại.',
      sql: "SELECT repayment_id, amount_due, amount_paid,\n       ROUND(amount_paid * 100.0 / NULLIF(amount_due, 0), 1) AS ty_le_tra,\n       CASE\n         WHEN amount_paid >= amount_due THEN 'Đủ'\n         WHEN amount_paid > 0          THEN 'Một phần'\n         ELSE 'Chưa trả'\n       END AS muc_do\nFROM REPAYMENTS\nLIMIT 12;",
      explanation: 'NULLIF đảm bảo không lỗi nếu `amount_due` bằng 0. CASE phân loại theo đúng thứ tự: đủ → một phần → chưa trả.',
    },
  ],
  guided: {
    intro: 'Xây dựng cột "nhóm tuổi" cho báo cáo phân khúc khách hàng cá nhân.',
    steps: [
      { instruction: 'Tính tuổi tại ngày tham chiếu.', sql: "SELECT customer_id, date_of_birth,\n       CAST((JULIANDAY('2025-12-31') - JULIANDAY(date_of_birth)) / 365.25 AS INTEGER) AS tuoi\nFROM CUSTOMERS\nWHERE customer_type = 'INDIVIDUAL'\nLIMIT 10;", explain: 'Khách hàng thiếu ngày sinh có tuổi NULL.' },
      { instruction: 'Phân nhóm tuổi bằng CASE, xử lý riêng trường hợp NULL.', sql: "SELECT customer_id,\n       CASE\n         WHEN date_of_birth IS NULL THEN 'Chưa rõ'\n         WHEN (JULIANDAY('2025-12-31') - JULIANDAY(date_of_birth)) / 365.25 < 30 THEN 'Dưới 30'\n         WHEN (JULIANDAY('2025-12-31') - JULIANDAY(date_of_birth)) / 365.25 < 50 THEN '30–49'\n         ELSE 'Từ 50'\n       END AS nhom_tuoi\nFROM CUSTOMERS\nWHERE customer_type = 'INDIVIDUAL'\nLIMIT 15;", explain: 'Đặt nhánh NULL lên đầu; nếu không, khách hàng thiếu ngày sinh sẽ rơi vào ELSE "Từ 50" – sai.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Loại khách hàng tiếng Việt',
      prompt: "Lấy `cif_no` và cột `loai_kh`: `'Cá nhân'` nếu `customer_type = 'INDIVIDUAL'`, ngược lại `'Doanh nghiệp'`. Chỉ lấy khách hàng có `customer_id <= 30`.",
      tables: ['CUSTOMERS'],
      hint: "`CASE WHEN customer_type = 'INDIVIDUAL' THEN 'Cá nhân' ELSE 'Doanh nghiệp' END`.",
      solution: "SELECT cif_no,\n       CASE WHEN customer_type = 'INDIVIDUAL' THEN 'Cá nhân' ELSE 'Doanh nghiệp' END AS loai_kh\nFROM CUSTOMERS\nWHERE customer_id <= 30;",
      explanation: 'CASE với 1 điều kiện và ELSE tương đương câu "nếu… thì… ngược lại…".',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Thu nhập hiển thị',
      prompt: "Với khách hàng cá nhân (`customer_type = 'INDIVIDUAL'`) thuộc phân khúc `PRIORITY`, hiển thị `customer_id`, `full_name`, và `thu_nhap` = `monthly_income`, nếu NULL thì hiển thị chuỗi `'Chưa khai báo'`.",
      tables: ['CUSTOMERS'],
      hint: "`COALESCE(CAST(monthly_income AS TEXT), 'Chưa khai báo')` – các giá trị trong COALESCE nên cùng kiểu.",
      solution: "SELECT customer_id, full_name,\n       COALESCE(CAST(monthly_income AS TEXT), 'Chưa khai báo') AS thu_nhap\nFROM CUSTOMERS\nWHERE customer_type = 'INDIVIDUAL' AND segment = 'PRIORITY';",
      explanation: 'COALESCE trả về giá trị khác NULL đầu tiên. Chuyển thu nhập sang TEXT để cột có một kiểu thống nhất (bắt buộc ở các hệ quản trị khác).',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Phân loại kỳ trả nợ',
      prompt: "Với các kỳ trả nợ của khoản vay `loan_id = 1`, hiển thị `installment_no`, `amount_due`, `amount_paid`, `ty_le` = `amount_paid * 100.0 / NULLIF(amount_due, 0)` làm tròn 1 chữ số, và `danh_gia`:\n- `'Đủ'` nếu amount_paid >= amount_due\n- `'Thiếu'` nếu 0 < amount_paid < amount_due\n- `'Chưa trả'` nếu amount_paid = 0\n\nSắp xếp theo `installment_no`.",
      tables: ['REPAYMENTS'],
      hint: 'Viết các nhánh WHEN theo đúng thứ tự: đủ → thiếu → chưa trả (ELSE).',
      solution: "SELECT installment_no, amount_due, amount_paid,\n       ROUND(amount_paid * 100.0 / NULLIF(amount_due, 0), 1) AS ty_le,\n       CASE\n         WHEN amount_paid >= amount_due THEN 'Đủ'\n         WHEN amount_paid > 0 THEN 'Thiếu'\n         ELSE 'Chưa trả'\n       END AS danh_gia\nFROM REPAYMENTS\nWHERE loan_id = 1\nORDER BY installment_no;",
      explanation: 'Nhánh thứ hai chỉ được xét khi nhánh đầu sai, nên điều kiện `amount_paid > 0` đã ngầm hiểu là "nhỏ hơn amount_due".',
      check: { mode: 'resultset', ordered: true },
    },
  ]),
  mistakes: [
    { title: 'Quên END', wrong: "SELECT CASE WHEN balance > 0 THEN 'Có' ELSE 'Không' AS co_so_du FROM ACCOUNTS;", right: "SELECT CASE WHEN balance > 0 THEN 'Có' ELSE 'Không' END AS co_so_du FROM ACCOUNTS LIMIT 5;", explain: 'Mỗi CASE phải kết thúc bằng END trước bí danh.' },
    { title: 'Kiểm tra NULL bằng CASE x WHEN NULL', wrong: "SELECT CASE email WHEN NULL THEN 'Thiếu' ELSE 'Có' END FROM CUSTOMERS;", right: "SELECT CASE WHEN email IS NULL THEN 'Thiếu' ELSE 'Có' END AS tinh_trang FROM CUSTOMERS LIMIT 5;", explain: 'CASE đơn giản so sánh bằng `=`, mà `= NULL` không bao giờ đúng → mọi dòng thành "Có".' },
    { title: 'Các nhánh chồng lấn sai thứ tự', wrong: "CASE WHEN balance > 0 THEN 'Thấp' WHEN balance > 100000000 THEN 'Cao' END", right: "SELECT CASE WHEN balance > 100000000 THEN 'Cao' WHEN balance > 0 THEN 'Thấp' END AS muc FROM ACCOUNTS LIMIT 5;", explain: 'Ở câu sai, nhánh "Cao" không bao giờ được chọn vì mọi số dư > 100 triệu đã khớp nhánh đầu.' },
  ],
  quiz: quizzes(id, [
    { question: "`COALESCE(NULL, NULL, 'A', 'B')` trả về:", options: ['NULL', "'A'", "'B'", 'Lỗi'], answer: 1, explanation: 'Giá trị khác NULL đầu tiên.' },
    { question: '`NULLIF(5, 5)` trả về:', options: ['5', '0', 'NULL', '1'], answer: 2, explanation: 'Hai giá trị bằng nhau → NULL.' },
    { question: 'CASE không có ELSE và không nhánh nào đúng thì trả về:', options: ['0', "''", 'NULL', 'Lỗi'], answer: 2, explanation: 'ELSE mặc định là NULL.' },
    { question: '`100 + NULL` bằng:', options: ['100', 'NULL', '0', 'Lỗi'], answer: 1, explanation: 'Phép tính với NULL ra NULL.' },
    { question: 'Hàm tương đương `COALESCE(a, b)` trong Oracle là:', options: ['ISNULL', 'NVL', 'IFNULL', 'NULLIF'], answer: 1, explanation: 'Oracle dùng NVL.' },
  ]),
  summary: [
    'CASE WHEN biến quy tắc "nếu… thì…" thành cột; nhánh đúng đầu tiên được chọn.',
    'NULL lan truyền qua phép tính và làm so sánh không xác định.',
    'COALESCE thay NULL bằng giá trị mặc định; IFNULL/ISNULL/NVL là biến thể riêng.',
    'NULLIF(y, 0) giúp phép chia an toàn.',
  ],
  terms: [
    { term: 'CASE expression', meaning: 'Biểu thức điều kiện trả về một giá trị.' },
    { term: 'COALESCE', meaning: 'Trả về giá trị khác NULL đầu tiên.' },
    { term: 'NULLIF', meaning: 'Trả về NULL nếu hai giá trị bằng nhau.' },
    { term: 'Business rule', meaning: 'Quy tắc nghiệp vụ.' },
    { term: 'Divide by zero', meaning: 'Lỗi chia cho 0.' },
  ],
}

export default lesson
