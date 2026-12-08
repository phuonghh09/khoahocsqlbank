import type { Lesson } from '@/types'
import { C, CODE, DIAGRAM, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch14'

const lesson: Lesson = {
  id,
  objectives: [
    'Kết hợp dữ liệu từ nhiều bảng bằng `INNER JOIN` theo khóa chính – khóa ngoại.',
    'Dùng `LEFT JOIN` để giữ lại toàn bộ dòng bảng bên trái, tìm dữ liệu "không khớp".',
    'Hiểu `CROSS JOIN` và hiện tượng **nhân bản dữ liệu** (fan-out) khi JOIN quan hệ 1-n.',
    'JOIN nhiều bảng và tổng hợp kết quả chính xác.',
  ],
  scenario: [
    'Báo cáo "Top tài khoản số dư lớn" ở Chương 8 chỉ có số tài khoản – lãnh đạo hỏi: "Tài khoản này của khách hàng nào, ở chi nhánh nào?". Thông tin khách hàng nằm ở bảng CUSTOMERS, chi nhánh ở bảng BRANCHES.',
    'Database quan hệ tách dữ liệu ra nhiều bảng để tránh lặp lại (Chương 2). **JOIN** là cách ghép chúng lại khi truy vấn. Đây là kỹ năng quan trọng nhất – và cũng dễ sai nhất – của người làm báo cáo.',
  ],
  concepts: [
    H('INNER JOIN – chỉ giữ các dòng khớp'),
    P('`A JOIN B ON A.khoa = B.khoa` ghép mỗi dòng của A với các dòng của B thỏa điều kiện ON. Dòng nào **không tìm thấy cặp** sẽ bị loại khỏi kết quả. `JOIN` viết tắt cho `INNER JOIN`.'),
    CODE('SELECT a.account_no, a.balance, c.full_name, b.branch_name\nFROM ACCOUNTS a\nJOIN CUSTOMERS c ON c.customer_id = a.customer_id\nJOIN BRANCHES  b ON b.branch_id   = a.branch_id\nLIMIT 10;', 'Ghép tài khoản với khách hàng và chi nhánh'),
    H('LEFT JOIN – giữ mọi dòng bên trái'),
    P('`A LEFT JOIN B ON ...` giữ **tất cả** dòng của A. Dòng không có cặp trong B vẫn xuất hiện, các cột của B mang giá trị **NULL**. Kết hợp với `WHERE B.khoa IS NULL` để tìm các dòng của A **không có** dữ liệu tương ứng trong B (anti-join).'),
    DIAGRAM(`INNER JOIN               LEFT JOIN                LEFT JOIN … WHERE B.key IS NULL
  ┌───┬───┬───┐           ┌───┬───┬───┐            ┌───┬───┬───┐
  │ A │▓▓▓│ B │           │▓▓▓│▓▓▓│ B │            │▓▓▓│   │ B │
  └───┴───┴───┘           └───┴───┴───┘            └───┴───┴───┘
  chỉ phần giao           toàn bộ A                 A không có trong B`, 'Phần tô đậm là dữ liệu được giữ lại'),
    T(
      ['Loại JOIN', 'Giữ lại', 'Ví dụ câu hỏi'],
      [
        ['INNER JOIN', 'Dòng khớp ở cả hai bảng', 'Tài khoản kèm tên khách hàng'],
        ['LEFT JOIN', 'Mọi dòng bên trái (+ dữ liệu khớp bên phải nếu có)', 'Mọi khách hàng kèm số tài khoản, kể cả người chưa có'],
        ['RIGHT / FULL OUTER JOIN', 'Mọi dòng bên phải / cả hai bên', 'SQLite hỗ trợ từ 3.39; thường viết lại bằng LEFT JOIN'],
        ['CROSS JOIN', 'Mọi tổ hợp (tích Descartes)', 'Tạo khung báo cáo chi nhánh × tháng'],
      ],
    ),
    H('Nhân bản dữ liệu khi JOIN 1-n'),
    P('Một khách hàng có 3 tài khoản → JOIN CUSTOMERS với ACCOUNTS cho 3 dòng của khách hàng đó. Nếu tiếp tục JOIN với LOANS (khách có 2 khoản vay) → 3 × 2 = **6 dòng**, và `SUM(balance)` sẽ bị **nhân đôi**!'),
    C('warning', 'Khi JOIN một bảng với **hai bảng con khác nhau** (ACCOUNTS và LOANS cùng thuộc CUSTOMERS) rồi SUM, kết quả gần như chắc chắn sai. Cách đúng: tổng hợp từng bảng con riêng (subquery/CTE – Chương 16, 17) rồi mới JOIN.', 'Bẫy fan-out'),
    L([
      'Luôn tự hỏi: *quan hệ giữa hai bảng là 1-1 hay 1-n?* Kết quả có bao nhiêu dòng là hợp lý?',
      'Kiểm tra bằng `COUNT(*)` trước và sau khi JOIN.',
      'Đặt bí danh bảng ngắn gọn (`a`, `c`, `b`) và luôn ghi rõ `bang.cot` khi cột trùng tên ở nhiều bảng (`status`, `branch_id`).',
    ]),
  ],
  syntax: {
    code: `SELECT a.cot1, b.cot2
FROM bang_a AS a
[INNER | LEFT] JOIN bang_b AS b
     ON b.khoa = a.khoa
[JOIN bang_c AS c ON c.khoa = b.khoa]
WHERE ...;`,
    parts: [
      { token: 'JOIN / INNER JOIN', explain: 'Chỉ giữ dòng khớp ở cả hai bảng.' },
      { token: 'LEFT JOIN', explain: 'Giữ mọi dòng bảng bên trái.' },
      { token: 'ON', explain: 'Điều kiện ghép – thường là khóa ngoại = khóa chính.' },
      { token: 'a, b, c', explain: 'Bí danh bảng giúp câu lệnh ngắn và rõ cột thuộc bảng nào.' },
      { token: 'USING (cot)', explain: 'Viết tắt của `ON a.cot = b.cot` khi hai cột cùng tên.' },
    ],
    note: 'Với LEFT JOIN, điều kiện lọc bảng bên phải nên đặt trong ON; đặt ở WHERE sẽ biến LEFT JOIN thành INNER JOIN.',
  },
  dialect: {
    sqlite: 'Hỗ trợ INNER, LEFT, CROSS, NATURAL; RIGHT và FULL OUTER JOIN từ phiên bản 3.39.',
    others: [
      { dbms: 'SQL Server', note: 'Đủ INNER/LEFT/RIGHT/FULL/CROSS; thêm `CROSS APPLY`/`OUTER APPLY`.' },
      { dbms: 'Oracle', note: 'Đủ các loại JOIN chuẩn; mã cũ dùng cú pháp `(+)` cho outer join – nên tránh.' },
      { dbms: 'PostgreSQL', note: 'Đủ các loại JOIN chuẩn; thêm `LATERAL`.' },
    ],
  },
  examples: [
    {
      title: 'Top 10 số dư kèm khách hàng và chi nhánh',
      description: 'Bổ sung thông tin cho báo cáo ở Chương 8.',
      sql: "SELECT a.account_no, a.balance, c.cif_no, c.full_name, b.branch_name\nFROM ACCOUNTS a\nJOIN CUSTOMERS c ON c.customer_id = a.customer_id\nJOIN BRANCHES  b ON b.branch_id   = a.branch_id\nWHERE a.currency = 'VND'\nORDER BY a.balance DESC, a.account_id\nLIMIT 10;",
      explanation: 'Mỗi tài khoản thuộc đúng 1 khách hàng và 1 chi nhánh (quan hệ n-1) nên JOIN không làm tăng số dòng.',
    },
    {
      title: 'Khách hàng chưa có tài khoản nào',
      description: 'LEFT JOIN + IS NULL để tìm dòng không khớp.',
      sql: 'SELECT c.customer_id, c.cif_no, c.full_name, c.joined_date\nFROM CUSTOMERS c\nLEFT JOIN ACCOUNTS a ON a.customer_id = c.customer_id\nWHERE a.account_id IS NULL\nORDER BY c.customer_id;',
      explanation: 'Có 55 khách hàng chưa mở tài khoản – có thể là khách hàng chỉ vay, hoặc hồ sơ cần rà soát.',
    },
    {
      title: 'Minh họa nhân bản dữ liệu',
      description: 'So sánh tổng số dư của khách hàng 13 khi JOIN thêm bảng LOANS.',
      sql: "SELECT 'Chỉ ACCOUNTS' AS cach_tinh, COUNT(*) AS so_dong, SUM(a.balance) AS tong_so_du\nFROM ACCOUNTS a WHERE a.customer_id = 13\nUNION ALL\nSELECT 'ACCOUNTS JOIN LOANS', COUNT(*), SUM(a.balance)\nFROM ACCOUNTS a JOIN LOANS l ON l.customer_id = a.customer_id\nWHERE a.customer_id = 13;",
      explanation: 'Khách hàng 13 có 5 tài khoản và nhiều khoản vay: sau khi JOIN, mỗi tài khoản bị lặp theo số khoản vay → tổng số dư bị nhân lên. Đây là lỗi rất hay gặp trong báo cáo.',
    },
  ],
  guided: {
    intro: 'Lập báo cáo dư nợ quá hạn theo vùng (minh họa).',
    steps: [
      { instruction: 'Ghép khoản vay với chi nhánh để lấy vùng.', sql: "SELECT l.loan_no, l.outstanding_balance, b.branch_name, b.region\nFROM LOANS l\nJOIN BRANCHES b ON b.branch_id = l.branch_id\nWHERE l.status = 'OVERDUE'\nLIMIT 10;", explain: 'Mỗi khoản vay thuộc 1 chi nhánh nên không bị nhân bản.' },
      { instruction: 'Tổng hợp theo vùng.', sql: "SELECT b.region,\n       COUNT(*) AS so_kv_qua_han,\n       SUM(l.outstanding_balance) AS du_no_qua_han\nFROM LOANS l\nJOIN BRANCHES b ON b.branch_id = l.branch_id\nWHERE l.status = 'OVERDUE'\nGROUP BY b.region\nORDER BY du_no_qua_han DESC;", explain: 'JOIN rồi GROUP BY theo cột của bảng được ghép.' },
      { instruction: 'Liệt kê mọi chi nhánh, kể cả chi nhánh không có khoản vay quá hạn.', sql: "SELECT b.branch_name,\n       COUNT(l.loan_id) AS so_kv_qua_han\nFROM BRANCHES b\nLEFT JOIN LOANS l ON l.branch_id = b.branch_id AND l.status = 'OVERDUE'\nGROUP BY b.branch_id, b.branch_name\nORDER BY so_kv_qua_han DESC, b.branch_name;", explain: "Điều kiện `l.status = 'OVERDUE'` nằm trong ON để giữ chi nhánh không có khoản quá hạn (đếm = 0). `COUNT(l.loan_id)` không đếm dòng NULL." },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Tài khoản của chi nhánh Hoàn Kiếm',
      prompt: "Lấy `account_no`, `full_name` (tên khách hàng) của các tài khoản thuộc chi nhánh `branch_id = 1`.",
      tables: ['ACCOUNTS', 'CUSTOMERS'],
      hint: 'JOIN CUSTOMERS ON customer_id, lọc `a.branch_id = 1`.',
      solution: 'SELECT a.account_no, c.full_name\nFROM ACCOUNTS a\nJOIN CUSTOMERS c ON c.customer_id = a.customer_id\nWHERE a.branch_id = 1;',
      explanation: 'Ghi rõ `a.branch_id` vì cả ACCOUNTS và CUSTOMERS đều có cột branch_id (chi nhánh mở tài khoản có thể khác chi nhánh quản lý khách hàng).',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Số tài khoản của mọi khách hàng doanh nghiệp',
      prompt: "Với **mọi** khách hàng `customer_type = 'CORPORATE'`, hiển thị `customer_id`, `full_name`, `so_tk` (số tài khoản, bằng 0 nếu chưa có).",
      tables: ['CUSTOMERS', 'ACCOUNTS'],
      hint: 'LEFT JOIN ACCOUNTS, `COUNT(a.account_id)`, GROUP BY customer_id, full_name.',
      solution: "SELECT c.customer_id, c.full_name, COUNT(a.account_id) AS so_tk\nFROM CUSTOMERS c\nLEFT JOIN ACCOUNTS a ON a.customer_id = c.customer_id\nWHERE c.customer_type = 'CORPORATE'\nGROUP BY c.customer_id, c.full_name;",
      explanation: '`COUNT(*)` sẽ cho 1 với khách hàng không có tài khoản (vì LEFT JOIN vẫn tạo 1 dòng). `COUNT(a.account_id)` bỏ qua NULL nên cho đúng 0.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Dư nợ theo chi nhánh và sản phẩm',
      prompt: "Với khoản vay có trạng thái `ACTIVE` hoặc `OVERDUE`, tính theo `region` (vùng) và `product_type`: `so_kv`, `tong_du_no` (tổng outstanding_balance). Sắp xếp theo `region`, rồi `tong_du_no` giảm dần.",
      tables: ['LOANS', 'BRANCHES'],
      hint: "JOIN BRANCHES để lấy region; `WHERE l.status IN ('ACTIVE','OVERDUE')`; GROUP BY 2 cột.",
      solution: "SELECT b.region, l.product_type,\n       COUNT(*) AS so_kv,\n       SUM(l.outstanding_balance) AS tong_du_no\nFROM LOANS l\nJOIN BRANCHES b ON b.branch_id = l.branch_id\nWHERE l.status IN ('ACTIVE', 'OVERDUE')\nGROUP BY b.region, l.product_type\nORDER BY b.region, tong_du_no DESC;",
      explanation: 'LOANS → BRANCHES là quan hệ n-1 nên tổng dư nợ không bị nhân bản. Phải ghi `l.status` vì BRANCHES cũng có cột status.',
      check: { mode: 'resultset', ordered: true },
    },
  ]),
  mistakes: [
    { title: 'Cột mơ hồ (ambiguous column)', wrong: 'SELECT status FROM ACCOUNTS a JOIN CUSTOMERS c ON c.customer_id = a.customer_id;', right: 'SELECT a.status AS tt_tai_khoan, c.status AS tt_khach_hang\nFROM ACCOUNTS a JOIN CUSTOMERS c ON c.customer_id = a.customer_id LIMIT 5;', explain: 'Lỗi `ambiguous column name: status` vì cả hai bảng đều có cột status.' },
    { title: 'Lọc bảng phải của LEFT JOIN ở WHERE', wrong: "SELECT b.branch_name, COUNT(l.loan_id)\nFROM BRANCHES b LEFT JOIN LOANS l ON l.branch_id = b.branch_id\nWHERE l.status = 'OVERDUE'\nGROUP BY b.branch_name;", right: "SELECT b.branch_name, COUNT(l.loan_id) AS so_kv\nFROM BRANCHES b LEFT JOIN LOANS l ON l.branch_id = b.branch_id AND l.status = 'OVERDUE'\nGROUP BY b.branch_id, b.branch_name;", explain: 'WHERE loại các dòng NULL của bảng phải → chi nhánh không có khoản quá hạn biến mất, LEFT JOIN trở thành INNER JOIN.' },
    { title: 'Quên điều kiện ON', wrong: 'SELECT * FROM CUSTOMERS, ACCOUNTS;', right: 'SELECT c.cif_no, a.account_no FROM CUSTOMERS c JOIN ACCOUNTS a ON a.customer_id = c.customer_id LIMIT 5;', explain: 'Thiếu điều kiện ghép tạo tích Descartes: 1.000 × 1.500 = 1,5 triệu dòng vô nghĩa.' },
  ],
  quiz: quizzes(id, [
    { question: 'Muốn liệt kê **mọi** khách hàng kèm số tài khoản (kể cả khách chưa có tài khoản), dùng:', options: ['INNER JOIN', 'LEFT JOIN từ CUSTOMERS', 'CROSS JOIN', 'LEFT JOIN từ ACCOUNTS'], answer: 1, explanation: 'CUSTOMERS là bảng bên trái để giữ đủ khách hàng.' },
    { question: 'Khách hàng có 3 tài khoản và 2 khoản vay. JOIN CUSTOMERS–ACCOUNTS–LOANS cho bao nhiêu dòng của khách hàng này?', options: ['3', '2', '5', '6'], answer: 3, explanation: '3 × 2 = 6 dòng – hiện tượng nhân bản.' },
    { question: 'Sau LEFT JOIN, cột của bảng phải mang giá trị gì khi không có dòng khớp?', options: ['0', "''", 'NULL', 'Dòng bị loại'], answer: 2, explanation: 'Các cột bảng phải là NULL.' },
    { question: 'CROSS JOIN giữa 20 chi nhánh và 12 tháng cho bao nhiêu dòng?', options: ['32', '20', '240', '12'], answer: 2, explanation: 'Mọi tổ hợp: 20 × 12.' },
  ]),
  summary: [
    'INNER JOIN giữ dòng khớp; LEFT JOIN giữ mọi dòng bên trái.',
    'LEFT JOIN + IS NULL tìm dữ liệu không có cặp tương ứng.',
    'JOIN quan hệ 1-n làm tăng số dòng; JOIN hai bảng con rồi SUM dễ bị nhân bản.',
    'Luôn ghi rõ bí danh bảng và kiểm tra số dòng sau JOIN.',
  ],
  terms: [
    { term: 'JOIN', meaning: 'Phép kết hợp dữ liệu nhiều bảng.' },
    { term: 'INNER / LEFT JOIN', meaning: 'Kết hợp chỉ dòng khớp / giữ mọi dòng bên trái.' },
    { term: 'Fan-out', meaning: 'Hiện tượng nhân bản dòng khi JOIN quan hệ 1-n.' },
    { term: 'Anti-join', meaning: 'Tìm dòng không có cặp ở bảng khác.' },
    { term: 'Cartesian product', meaning: 'Tích Descartes – mọi tổ hợp dòng của hai bảng.' },
  ],
}

export default lesson
