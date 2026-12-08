import type { Lesson } from '@/types'
import { C, CODE, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch08'

const lesson: Lesson = {
  id,
  objectives: [
    'Sắp xếp kết quả bằng `ORDER BY` tăng dần (`ASC`) hoặc giảm dần (`DESC`).',
    'Sắp xếp theo nhiều cột và theo biểu thức/bí danh.',
    'Giới hạn số dòng bằng `LIMIT` và phân trang với `OFFSET`.',
    'Hiểu vị trí của NULL khi sắp xếp và khác biệt cú pháp TOP/FETCH giữa các hệ quản trị.',
  ],
  scenario: [
    'Ban Giám đốc chi nhánh muốn xem **10 tài khoản có số dư lớn nhất** để có kế hoạch chăm sóc khách hàng trọng điểm, và bộ phận Thu hồi nợ cần danh sách khoản vay quá hạn **xếp theo dư nợ giảm dần**.',
    'Cả hai yêu cầu đều là bài toán "xếp hạng rồi lấy phần đầu" – thao tác bạn sẽ dùng hằng ngày trong báo cáo.',
  ],
  concepts: [
    H('ORDER BY'),
    P('`ORDER BY cot [ASC|DESC]` sắp xếp kết quả. `ASC` (ascending – tăng dần) là mặc định; `DESC` (descending) là giảm dần. Nếu không có ORDER BY, **thứ tự kết quả không được đảm bảo** – có thể thay đổi giữa các lần chạy.'),
    H('Sắp xếp nhiều cột'),
    P('`ORDER BY region, balance DESC`: sắp theo vùng trước (A→Z), các dòng cùng vùng mới sắp theo số dư giảm dần. Mỗi cột có ASC/DESC riêng.'),
    P('Có thể sắp xếp theo **bí danh** hoặc **biểu thức**: `ORDER BY so_du_trieu DESC` hay `ORDER BY balance / 1000000.0`. Điều này được phép vì ORDER BY được xử lý **sau** SELECT.'),
    H('LIMIT và OFFSET'),
    L([
      '`LIMIT n` – chỉ lấy n dòng đầu tiên (sau khi đã sắp xếp).',
      '`LIMIT n OFFSET m` – bỏ qua m dòng đầu, rồi lấy n dòng. Dùng để **phân trang**: trang k (mỗi trang n dòng) có `OFFSET (k-1)*n`.',
    ]),
    CODE('SELECT account_no, balance\nFROM ACCOUNTS\nWHERE currency = \'VND\'\nORDER BY balance DESC, account_id\nLIMIT 10 OFFSET 10;', 'Trang 2 của danh sách số dư lớn nhất'),
    C('tip', 'Khi nhiều dòng có cùng giá trị sắp xếp (ví dụ cùng số dư), thứ tự giữa chúng là ngẫu nhiên. Thêm một cột duy nhất như khóa chính vào cuối ORDER BY (`ORDER BY balance DESC, account_id`) để kết quả **ổn định**, đặc biệt khi phân trang.', 'Làm cho thứ tự ổn định'),
    H('NULL khi sắp xếp'),
    P('Trong SQLite, NULL được coi là **nhỏ nhất**: đứng đầu khi ASC, cuối khi DESC. Có thể chỉ định rõ: `ORDER BY monthly_income DESC NULLS LAST`.'),
    H('Cú pháp giới hạn dòng ở các hệ quản trị'),
    T(
      ['Hệ quản trị', 'Lấy 10 dòng đầu'],
      [
        ['SQLite, PostgreSQL, MySQL', '`... ORDER BY x LIMIT 10`'],
        ['SQL Server', '`SELECT TOP 10 ... ORDER BY x` hoặc `OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY`'],
        ['Oracle 12c+', '`... ORDER BY x FETCH FIRST 10 ROWS ONLY`'],
      ],
    ),
  ],
  syntax: {
    code: `SELECT cot1, cot2
FROM ten_bang
WHERE dieu_kien
ORDER BY cot1 [ASC|DESC], cot2 [ASC|DESC] [NULLS FIRST|NULLS LAST]
LIMIT so_dong [OFFSET so_dong_bo_qua];`,
    parts: [
      { token: 'ORDER BY', explain: 'Danh sách cột/biểu thức/bí danh để sắp xếp, ưu tiên từ trái sang phải.' },
      { token: 'ASC / DESC', explain: 'Tăng dần (mặc định) / giảm dần.' },
      { token: 'NULLS FIRST / LAST', explain: 'Vị trí của NULL (SQLite 3.30+).' },
      { token: 'LIMIT n', explain: 'Số dòng tối đa trả về.' },
      { token: 'OFFSET m', explain: 'Số dòng bỏ qua trước khi lấy.' },
    ],
    note: 'Thứ tự viết: SELECT → FROM → WHERE → ORDER BY → LIMIT.',
  },
  dialect: {
    sqlite: 'Hỗ trợ `LIMIT ... OFFSET ...` và cách viết tắt `LIMIT m, n` (bỏ m lấy n – dễ nhầm, không nên dùng). NULL nhỏ nhất.',
    others: [
      { dbms: 'SQL Server', note: '`TOP n` hoặc `OFFSET m ROWS FETCH NEXT n ROWS ONLY` (bắt buộc có ORDER BY). NULL nhỏ nhất.' },
      { dbms: 'Oracle', note: '`FETCH FIRST n ROWS ONLY`; bản cũ dùng `ROWNUM`. NULL được coi là **lớn nhất** (đứng cuối khi ASC).' },
      { dbms: 'PostgreSQL', note: '`LIMIT/OFFSET` hoặc `FETCH FIRST`. NULL lớn nhất.' },
    ],
  },
  examples: [
    {
      title: 'Top 10 tài khoản VND có số dư lớn nhất',
      description: 'Sắp xếp giảm dần rồi lấy 10 dòng đầu.',
      sql: "SELECT account_no, account_type, balance\nFROM ACCOUNTS\nWHERE currency = 'VND'\nORDER BY balance DESC, account_id\nLIMIT 10;",
      explanation: 'Phải lọc `currency = \'VND\'` để không so sánh lẫn số dư USD với VND. `account_id` giúp thứ tự ổn định nếu trùng số dư.',
    },
    {
      title: 'Chi nhánh theo vùng và năm mở cửa',
      description: 'Sắp xếp theo 2 cột với chiều khác nhau.',
      sql: 'SELECT region, branch_name, opened_date\nFROM BRANCHES\nORDER BY region ASC, opened_date DESC;',
      explanation: 'Trong mỗi vùng, chi nhánh mở gần đây nhất đứng đầu.',
    },
    {
      title: 'Khách hàng có thu nhập cao nhất – xử lý NULL',
      description: 'Một số khách hàng (gồm toàn bộ khách hàng doanh nghiệp) không có thu nhập tháng (NULL). Đẩy NULL xuống cuối.',
      sql: 'SELECT customer_id, full_name, monthly_income\nFROM CUSTOMERS\nORDER BY monthly_income DESC NULLS LAST, customer_id\nLIMIT 10;',
      explanation: 'Với DESC, SQLite vốn đã để NULL ở cuối; viết rõ `NULLS LAST` giúp câu lệnh dễ hiểu và đúng trên mọi hệ quản trị có hỗ trợ.',
    },
  ],
  guided: {
    intro: 'Xây dựng danh sách khoản vay quá hạn cho bộ phận Thu hồi nợ.',
    steps: [
      { instruction: 'Lọc khoản vay quá hạn.', sql: "SELECT loan_no, outstanding_balance, next_due_date\nFROM LOANS\nWHERE status = 'OVERDUE';", explain: 'Chưa sắp xếp nên thứ tự là bất kỳ.' },
      { instruction: 'Sắp xếp theo dư nợ giảm dần.', sql: "SELECT loan_no, outstanding_balance, next_due_date\nFROM LOANS\nWHERE status = 'OVERDUE'\nORDER BY outstanding_balance DESC, loan_id;", explain: 'Khoản dư nợ lớn nhất đứng đầu – cần ưu tiên xử lý.' },
      { instruction: 'Chỉ lấy 5 khoản đầu tiên, rồi thử trang thứ 2.', sql: "SELECT loan_no, outstanding_balance, next_due_date\nFROM LOANS\nWHERE status = 'OVERDUE'\nORDER BY outstanding_balance DESC, loan_id\nLIMIT 5 OFFSET 5;", explain: '`OFFSET 5` bỏ 5 khoản lớn nhất, lấy khoản thứ 6 đến 10.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Chi nhánh theo thứ tự tên',
      prompt: 'Lấy `branch_code`, `branch_name` của tất cả chi nhánh, sắp xếp theo `branch_code` **tăng dần**.',
      tables: ['BRANCHES'],
      hint: 'ORDER BY đặt cuối câu.',
      solution: 'SELECT branch_code, branch_name\nFROM BRANCHES\nORDER BY branch_code;',
      explanation: 'ASC là mặc định nên có thể không viết. Bài này chấm cả thứ tự dòng.',
      check: { mode: 'resultset', ordered: true },
    },
    {
      difficulty: 'medium',
      title: '5 giao dịch lớn nhất tháng 11/2025',
      prompt: "Lấy `txn_id`, `txn_time`, `amount` của **5** giao dịch có số tiền lớn nhất trong **tháng 11/2025** (txn_time từ '2025-11-01' đến trước '2025-12-01'). Nếu trùng số tiền, ưu tiên `txn_id` nhỏ hơn.",
      tables: ['TRANSACTIONS'],
      hint: "`WHERE txn_time >= '2025-11-01' AND txn_time < '2025-12-01'`, `ORDER BY amount DESC, txn_id`, `LIMIT 5`.",
      solution: "SELECT txn_id, txn_time, amount\nFROM TRANSACTIONS\nWHERE txn_time >= '2025-11-01' AND txn_time < '2025-12-01'\nORDER BY amount DESC, txn_id\nLIMIT 5;",
      explanation: 'Dùng cặp `>= ngày đầu` và `< ngày đầu tháng sau` là cách lọc theo tháng an toàn, không bỏ sót giờ phút của ngày cuối.',
      check: { mode: 'resultset', ordered: true },
    },
    {
      difficulty: 'challenge',
      title: 'Phân trang khách hàng mới',
      prompt: 'Danh sách khách hàng sắp theo `joined_date` **mới nhất trước**, nếu trùng ngày thì `customer_id` tăng dần. Mỗi trang 10 dòng. Lấy **trang 3** gồm `customer_id`, `full_name`, `joined_date`.',
      tables: ['CUSTOMERS'],
      hint: 'Trang 3 → bỏ qua 20 dòng: `LIMIT 10 OFFSET 20`.',
      solution: 'SELECT customer_id, full_name, joined_date\nFROM CUSTOMERS\nORDER BY joined_date DESC, customer_id\nLIMIT 10 OFFSET 20;',
      explanation: 'OFFSET = (số trang − 1) × kích thước trang = 20. Cột `customer_id` trong ORDER BY bảo đảm không có khách hàng bị lặp hoặc bị sót giữa các trang.',
      check: { mode: 'resultset', ordered: true },
    },
  ]),
  mistakes: [
    { title: 'Đặt LIMIT trước ORDER BY', wrong: 'SELECT * FROM ACCOUNTS LIMIT 10 ORDER BY balance DESC;', right: 'SELECT account_no, balance FROM ACCOUNTS ORDER BY balance DESC LIMIT 10;', explain: 'Thứ tự mệnh đề bắt buộc: ORDER BY rồi mới LIMIT.' },
    { title: 'Lấy "top N" mà quên ORDER BY', wrong: 'SELECT account_no, balance FROM ACCOUNTS LIMIT 10; -- tưởng là top 10', right: 'SELECT account_no, balance FROM ACCOUNTS ORDER BY balance DESC LIMIT 10;', explain: 'Không có ORDER BY, LIMIT chỉ lấy 10 dòng bất kỳ.' },
    { title: 'Sắp xếp số dư lẫn các loại tiền tệ', explain: 'So sánh 50.000 USD với 50.000 VND là vô nghĩa. Luôn lọc hoặc quy đổi về cùng một loại tiền trước khi xếp hạng.' },
  ],
  quiz: quizzes(id, [
    { question: 'Chiều sắp xếp mặc định của ORDER BY là:', options: ['DESC', 'ASC', 'Ngẫu nhiên', 'Theo khóa chính'], answer: 1, explanation: 'ASC – tăng dần.' },
    { question: 'Lấy trang 4, mỗi trang 25 dòng, cần OFFSET bao nhiêu?', options: ['100', '75', '25', '4'], answer: 1, explanation: '(4 − 1) × 25 = 75.' },
    { question: 'Lệnh tương đương `LIMIT 10` trong SQL Server là:', options: ['FIRST 10', 'TOP 10', 'ROWNUM 10', 'MAX 10'], answer: 1, explanation: '`SELECT TOP 10 ...`.' },
    { question: 'Có thể dùng bí danh cột trong ORDER BY không?', options: ['Có, vì ORDER BY xử lý sau SELECT', 'Không bao giờ', 'Chỉ trong Oracle', 'Chỉ khi có GROUP BY'], answer: 0, explanation: 'ORDER BY là bước gần cuối trong thứ tự xử lý logic.' },
  ]),
  summary: [
    'ORDER BY sắp xếp kết quả; ASC mặc định, DESC giảm dần.',
    'Sắp nhiều cột theo thứ tự ưu tiên; thêm khóa chính để thứ tự ổn định.',
    'LIMIT/OFFSET để lấy top N và phân trang.',
    'SQL Server dùng TOP, Oracle dùng FETCH FIRST; vị trí NULL khác nhau giữa các hệ quản trị.',
  ],
  terms: [
    { term: 'ORDER BY', meaning: 'Mệnh đề sắp xếp.' },
    { term: 'ASC / DESC', meaning: 'Tăng dần / giảm dần.' },
    { term: 'LIMIT / OFFSET', meaning: 'Giới hạn số dòng / bỏ qua số dòng.' },
    { term: 'Pagination', meaning: 'Phân trang kết quả.' },
    { term: 'Top-N query', meaning: 'Truy vấn lấy N dòng đứng đầu.' },
  ],
}

export default lesson
