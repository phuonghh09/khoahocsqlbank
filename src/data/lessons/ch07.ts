import type { Lesson } from '@/types'
import { C, CODE, H, P, T, exercises, quizzes } from './_helpers'

const id = 'ch07'

const lesson: Lesson = {
  id,
  objectives: [
    'Lọc dòng dữ liệu bằng `WHERE` với các toán tử so sánh `=, <>, >, <, >=, <=`.',
    'Kết hợp điều kiện bằng `AND`, `OR`, `NOT` và dùng dấu ngoặc đúng cách.',
    'Dùng `IN`, `BETWEEN`, `LIKE` để viết điều kiện gọn gàng.',
    'Xử lý giá trị thiếu bằng `IS NULL` / `IS NOT NULL` và tránh bẫy NULL.',
  ],
  scenario: [
    'Bộ phận Tuân thủ cần danh sách khách hàng **ưu tiên (PRIORITY)** hoặc **khá giả (AFFLUENT)** có hồ sơ KYC chưa ở trạng thái "đã xác minh" để liên hệ cập nhật giấy tờ.',
    'Yêu cầu này có nhiều điều kiện đan xen: phân khúc nào, trạng thái nào, và cả những khách hàng **chưa có** thông tin KYC (giá trị NULL). Viết sai một dấu ngoặc hay quên NULL là danh sách sẽ thiếu hoặc thừa người.',
  ],
  concepts: [
    H('WHERE và toán tử so sánh'),
    P('`WHERE dieu_kien` chỉ giữ lại các dòng mà điều kiện **đúng**. Chuỗi và ngày đặt trong nháy đơn: `status = \'ACTIVE\'`, `open_date >= \'2025-01-01\'`.'),
    T(
      ['Toán tử', 'Ý nghĩa', 'Ví dụ'],
      [
        ['=  /  <> (hoặc !=)', 'Bằng / khác', "`currency <> 'VND'`"],
        ['>  <  >=  <=', 'So sánh lớn nhỏ', '`balance >= 100000000`'],
        ['AND / OR / NOT', 'Và / hoặc / phủ định', "`status = 'ACTIVE' AND balance > 0`"],
        ['IN (…)', 'Thuộc danh sách', "`segment IN ('PRIORITY','AFFLUENT')`"],
        ['BETWEEN a AND b', 'Trong khoảng, **gồm cả 2 đầu**', '`amount BETWEEN 1000000 AND 5000000`'],
        ['LIKE', 'Khớp mẫu chuỗi: `%` = nhiều ký tự bất kỳ, `_` = đúng 1 ký tự', "`description LIKE 'Thanh toán%'`"],
        ['IS NULL / IS NOT NULL', 'Thiếu / có giá trị', '`email IS NULL`'],
      ],
    ),
    H('Thứ tự ưu tiên AND – OR'),
    P('`AND` được tính **trước** `OR`, giống phép nhân trước phép cộng. Điều kiện `a OR b AND c` được hiểu là `a OR (b AND c)`. Luôn dùng **dấu ngoặc** khi trộn AND và OR để thể hiện đúng ý.'),
    CODE("SELECT customer_id, segment, kyc_status\nFROM CUSTOMERS\nWHERE (segment = 'PRIORITY' OR segment = 'AFFLUENT')\n  AND kyc_status = 'EXPIRED'\nLIMIT 10;", 'Ngoặc giúp OR được xét trước AND'),
    H('NULL – giá trị "không biết"'),
    P('**NULL** nghĩa là *không có dữ liệu / chưa biết*, khác với số 0 hay chuỗi rỗng. Mọi so sánh với NULL (`=`, `<>`, `>`…) đều cho kết quả **không xác định** – dòng đó bị loại khỏi WHERE. Vì vậy phải dùng `IS NULL` hoặc `IS NOT NULL`.'),
    C('warning', "`WHERE kyc_status <> 'VERIFIED'` **không** trả về khách hàng có `kyc_status` là NULL. Nếu muốn lấy cả họ: `WHERE kyc_status <> 'VERIFIED' OR kyc_status IS NULL`.", 'Bẫy NULL phổ biến nhất'),
    C('tip', "Trong SQLite, `LIKE` **không phân biệt hoa thường** với chữ cái Latin không dấu, nhưng **có phân biệt** với chữ có dấu tiếng Việt (`'Đ'` khác `'đ'`). Khi tìm theo tên, nên chuẩn hóa dữ liệu (Chương 9).", 'LIKE và tiếng Việt'),
  ],
  syntax: {
    code: `SELECT cot1, cot2
FROM ten_bang
WHERE dieu_kien_1
  AND (dieu_kien_2 OR dieu_kien_3)
  AND cot IN (gia_tri_1, gia_tri_2)
  AND cot BETWEEN a AND b
  AND cot LIKE 'mau%'
  AND cot IS NOT NULL;`,
    parts: [
      { token: 'WHERE', explain: 'Lọc dòng; đặt sau FROM.' },
      { token: 'AND / OR / NOT', explain: 'Kết hợp điều kiện; AND ưu tiên hơn OR.' },
      { token: 'IN (...)', explain: 'Viết gọn cho nhiều điều kiện `=` nối bằng OR.' },
      { token: 'BETWEEN a AND b', explain: 'Tương đương `>= a AND <= b`.' },
      { token: 'LIKE', explain: '`%` thay cho 0..n ký tự, `_` thay cho đúng 1 ký tự.' },
      { token: 'IS [NOT] NULL', explain: 'Cách duy nhất để kiểm tra giá trị thiếu.' },
    ],
    note: 'WHERE được xử lý trước SELECT, nên không dùng được bí danh cột đặt ở SELECT trong WHERE (Chương 3).',
  },
  dialect: {
    sqlite: '`LIKE` không phân biệt hoa thường với chữ ASCII. Có thêm `GLOB` phân biệt hoa thường, dùng `*` và `?`. Chuỗi so sánh bằng `=` có phân biệt hoa thường.',
    others: [
      { dbms: 'SQL Server', note: 'Phân biệt hoa thường tùy theo collation (thường là không phân biệt). LIKE hỗ trợ `[abc]`.' },
      { dbms: 'Oracle', note: 'So sánh chuỗi phân biệt hoa thường. Lưu ý: Oracle coi chuỗi rỗng `\'\'` là NULL.' },
      { dbms: 'PostgreSQL', note: '`LIKE` phân biệt hoa thường; dùng `ILIKE` để không phân biệt.' },
    ],
  },
  examples: [
    {
      title: 'Tài khoản tiết kiệm số dư lớn',
      description: 'Tài khoản SAVINGS đang hoạt động, số dư VND từ 200 triệu trở lên.',
      sql: "SELECT account_no, account_type, balance, status\nFROM ACCOUNTS\nWHERE account_type = 'SAVINGS'\n  AND status = 'ACTIVE'\n  AND currency = 'VND'\n  AND balance >= 200000000;",
      explanation: 'Cả 4 điều kiện nối bằng AND – một dòng phải thỏa **tất cả** mới xuất hiện.',
    },
    {
      title: 'Giao dịch thanh toán qua kênh số trong tháng 12',
      description: 'Kết hợp IN, LIKE và BETWEEN.',
      sql: "SELECT txn_id, txn_time, channel, amount, description\nFROM TRANSACTIONS\nWHERE channel IN ('MOBILE', 'INTERNET')\n  AND description LIKE 'Thanh toán%'\n  AND txn_time BETWEEN '2025-12-01 00:00:00' AND '2025-12-31 23:59:59'\nLIMIT 20;",
      explanation: "So sánh khoảng thời gian dạng chuỗi chạy đúng vì `txn_time` lưu theo định dạng ISO. Lưu ý nếu viết `BETWEEN '2025-12-01' AND '2025-12-31'` sẽ **bỏ sót** giao dịch trong ngày 31/12 sau 00:00:00.",
    },
    {
      title: 'Khách hàng thiếu thông tin liên lạc',
      description: 'Tìm khách hàng đang hoạt động nhưng không có email.',
      sql: "SELECT customer_id, cif_no, full_name, email, phone_masked\nFROM CUSTOMERS\nWHERE status = 'ACTIVE'\n  AND email IS NULL\nLIMIT 15;",
      explanation: 'Danh sách này dùng để chiến dịch cập nhật thông tin liên lạc. Viết `email = NULL` sẽ trả về 0 dòng.',
    },
  ],
  guided: {
    intro: 'Xây dựng danh sách cho bộ phận Tuân thủ theo từng bước.',
    steps: [
      { instruction: 'Lọc khách hàng thuộc phân khúc PRIORITY hoặc AFFLUENT.', sql: "SELECT customer_id, full_name, segment, kyc_status\nFROM CUSTOMERS\nWHERE segment IN ('PRIORITY', 'AFFLUENT');", explain: '`IN` gọn hơn `segment = \'PRIORITY\' OR segment = \'AFFLUENT\'`.' },
      { instruction: 'Thêm điều kiện KYC chưa VERIFIED (chưa tính NULL).', sql: "SELECT customer_id, full_name, segment, kyc_status\nFROM CUSTOMERS\nWHERE segment IN ('PRIORITY', 'AFFLUENT')\n  AND kyc_status <> 'VERIFIED';", explain: 'Kết quả chỉ có PENDING và EXPIRED. Những khách hàng chưa có KYC (NULL) bị loại!' },
      { instruction: 'Bổ sung khách hàng có KYC là NULL – nhớ dùng ngoặc.', sql: "SELECT customer_id, full_name, segment, kyc_status\nFROM CUSTOMERS\nWHERE segment IN ('PRIORITY', 'AFFLUENT')\n  AND (kyc_status <> 'VERIFIED' OR kyc_status IS NULL);", explain: 'Nếu bỏ ngoặc, `OR kyc_status IS NULL` sẽ lấy cả khách hàng MASS có KYC NULL – sai yêu cầu.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Khoản vay quá hạn',
      prompt: "Lấy `loan_no`, `product_type`, `outstanding_balance` của các khoản vay có `status = 'OVERDUE'`.",
      tables: ['LOANS'],
      hint: "Chuỗi đặt trong nháy đơn: `'OVERDUE'`.",
      solution: "SELECT loan_no, product_type, outstanding_balance\nFROM LOANS\nWHERE status = 'OVERDUE';",
      explanation: 'Điều kiện so sánh bằng đơn giản trên cột trạng thái.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Giao dịch ATM giá trị trung bình',
      prompt: "Lấy `txn_id`, `txn_time`, `amount` của các giao dịch kênh `ATM`, trạng thái `SUCCESS`, số tiền **từ 2 triệu đến 5 triệu** (gồm cả 2 đầu).",
      tables: ['TRANSACTIONS'],
      hint: '`amount BETWEEN 2000000 AND 5000000`.',
      solution: "SELECT txn_id, txn_time, amount\nFROM TRANSACTIONS\nWHERE channel = 'ATM'\n  AND status = 'SUCCESS'\n  AND amount BETWEEN 2000000 AND 5000000;",
      explanation: 'BETWEEN bao gồm cả 2 giá trị biên, tương đương `amount >= 2000000 AND amount <= 5000000`.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Danh sách cập nhật KYC',
      prompt: "Lấy `customer_id`, `full_name`, `segment`, `kyc_status` của khách hàng **đang hoạt động** (`status = 'ACTIVE'`), thuộc phân khúc `PRIORITY` hoặc `AFFLUENT`, có `kyc_status` **khác** `'VERIFIED'` **hoặc chưa có** (NULL).",
      tables: ['CUSTOMERS'],
      hint: 'Nhóm điều kiện về KYC trong ngoặc: `(kyc_status <> ... OR kyc_status IS NULL)`.',
      solution: "SELECT customer_id, full_name, segment, kyc_status\nFROM CUSTOMERS\nWHERE status = 'ACTIVE'\n  AND segment IN ('PRIORITY', 'AFFLUENT')\n  AND (kyc_status <> 'VERIFIED' OR kyc_status IS NULL);",
      explanation: 'Hai bẫy cần tránh: quên trường hợp NULL, và quên ngoặc khiến OR "phá" các điều kiện AND phía trước.',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    { title: 'So sánh với NULL bằng dấu =', wrong: 'SELECT * FROM CUSTOMERS WHERE email = NULL;', right: 'SELECT customer_id, email FROM CUSTOMERS WHERE email IS NULL;', explain: '`= NULL` luôn không xác định → 0 dòng, không báo lỗi nên rất khó phát hiện.' },
    { title: 'Trộn AND/OR không có ngoặc', wrong: "SELECT * FROM ACCOUNTS\nWHERE account_type = 'SAVINGS' OR account_type = 'TERM_DEPOSIT' AND status = 'ACTIVE';", right: "SELECT account_no, account_type, status FROM ACCOUNTS\nWHERE (account_type = 'SAVINGS' OR account_type = 'TERM_DEPOSIT') AND status = 'ACTIVE';", explain: 'Câu sai trả về **mọi** tài khoản SAVINGS kể cả đã đóng, vì AND được tính trước OR.' },
    { title: 'Dùng nháy kép cho chuỗi', wrong: 'SELECT * FROM ACCOUNTS WHERE status = "ACTIVE";', right: "SELECT account_no FROM ACCOUNTS WHERE status = 'ACTIVE';", explain: 'Theo chuẩn SQL, nháy kép dùng cho **tên cột/bảng**, nháy đơn cho **giá trị chuỗi**. SQLite đôi khi "tha thứ" nhưng hệ quản trị khác sẽ báo lỗi.' },
  ],
  quiz: quizzes(id, [
    { question: '`amount BETWEEN 100 AND 200` có lấy dòng amount = 200 không?', options: ['Có', 'Không', 'Tùy hệ quản trị', 'Chỉ khi amount là số nguyên'], answer: 0, explanation: 'BETWEEN bao gồm cả hai đầu.' },
    { question: "Điều kiện nào tìm mô tả **bắt đầu** bằng 'Chuyển khoản'?", options: ["LIKE '%Chuyển khoản'", "LIKE 'Chuyển khoản%'", "= 'Chuyển khoản%'", "LIKE '_Chuyển khoản'"], answer: 1, explanation: '`%` đứng sau nghĩa là phần còn lại tùy ý.' },
    { question: "`WHERE kyc_status <> 'VERIFIED'` có trả về dòng có kyc_status NULL không?", options: ['Có', 'Không'], answer: 1, explanation: 'So sánh với NULL cho kết quả không xác định → dòng bị loại.' },
    { question: '`a OR b AND c` được hiểu là:', options: ['(a OR b) AND c', 'a OR (b AND c)', 'Lỗi cú pháp', 'a AND b AND c'], answer: 1, explanation: 'AND ưu tiên hơn OR.' },
    { question: "`channel IN ('ATM','POS')` tương đương với:", options: ["channel = 'ATM' AND channel = 'POS'", "channel = 'ATM' OR channel = 'POS'", "channel LIKE 'ATM,POS'", "channel BETWEEN 'ATM' AND 'POS'"], answer: 1, explanation: 'IN là cách viết gọn của nhiều điều kiện OR.' },
  ]),
  summary: [
    'WHERE lọc dòng theo điều kiện; chuỗi và ngày đặt trong nháy đơn.',
    'AND ưu tiên hơn OR – luôn dùng ngoặc khi trộn.',
    'IN, BETWEEN, LIKE giúp điều kiện gọn và dễ đọc.',
    'NULL chỉ kiểm tra được bằng IS NULL / IS NOT NULL.',
  ],
  terms: [
    { term: 'WHERE', meaning: 'Mệnh đề lọc dòng.' },
    { term: 'Predicate', meaning: 'Biểu thức điều kiện trả về đúng/sai/không xác định.' },
    { term: 'NULL', meaning: 'Giá trị thiếu, không biết.' },
    { term: 'Wildcard', meaning: 'Ký tự đại diện trong LIKE: `%` và `_`.' },
    { term: 'Operator precedence', meaning: 'Thứ tự ưu tiên toán tử.' },
  ],
}

export default lesson
