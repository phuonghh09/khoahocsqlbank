import type { Lesson } from '@/types'
import { C, CODE, DIAGRAM, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch21'

const lesson: Lesson = {
  id,
  objectives: [
    'Hiểu truy vấn con (subquery) là gì và đặt được nó trong `WHERE`, `FROM`, `SELECT`.',
    'Dùng `IN` / `NOT IN` và `EXISTS` / `NOT EXISTS` để lọc theo một danh sách lấy từ bảng khác.',
    'Viết truy vấn con tương quan (correlated subquery) để so sánh mỗi dòng với nhóm của chính nó.',
    'Tránh bẫy `NOT IN` khi danh sách có giá trị `NULL`, và bẫy fan-out khi tổng hợp nhiều bảng con.',
  ],
  scenario: [
    'Phòng Quản lý khách hàng cần ba báo cáo: (1) các tài khoản có **số dư cao hơn mức trung bình** của toàn hệ thống, (2) các khách hàng **chưa mở tài khoản nào** để chăm sóc, và (3) bảng tổng hợp **tổng số dư và tổng dư nợ** của từng khách hàng.',
    'Cả ba đều cần "một câu trả lời trung gian" trước: mức trung bình là bao nhiêu, ai đã có tài khoản, mỗi khách hàng có tổng bao nhiêu. Truy vấn con cho phép tính câu trả lời trung gian đó **ngay bên trong** câu SQL chính, không phải chạy hai lần rồi chép số bằng tay.',
  ],
  concepts: [
    H('Truy vấn con là gì?'),
    P('Truy vấn con (subquery) là một câu `SELECT` được đặt **trong ngoặc đơn** bên trong một câu SQL khác. DBMS chạy truy vấn con để lấy kết quả, rồi dùng kết quả đó cho truy vấn bên ngoài (outer query).'),
    DIAGRAM(
      `SELECT account_no, balance
FROM ACCOUNTS
WHERE balance > ( SELECT AVG(balance) FROM ACCOUNTS )   ← truy vấn con
                  └──────────── trả về 1 con số ───────┘
        ↑
  truy vấn ngoài dùng con số đó để lọc`,
      'Truy vấn con trả về một giá trị cho WHERE',
    ),
    H('Ba vị trí thường gặp'),
    T(
      ['Vị trí', 'Truy vấn con trả về', 'Ví dụ dùng khi'],
      [
        ['Trong `WHERE` với `=`, `>`, `<`', 'Đúng **một giá trị** (scalar)', 'So với mức trung bình, giá trị lớn nhất'],
        ['Trong `WHERE` với `IN` / `EXISTS`', '**Một cột, nhiều dòng** (danh sách)', 'Khách hàng có/không có khoản vay'],
        ['Trong `FROM`', '**Một bảng** (bảng tạm, derived table)', 'Tổng hợp trước rồi mới JOIN'],
        ['Trong `SELECT`', 'Một giá trị **cho mỗi dòng**', 'Thêm cột "số tài khoản của khách hàng"'],
      ],
    ),
    H('IN và EXISTS'),
    L([
      '`WHERE customer_id IN (SELECT customer_id FROM LOANS)`: giữ dòng nếu giá trị **nằm trong danh sách** truy vấn con trả về.',
      '`WHERE EXISTS (SELECT 1 FROM LOANS l WHERE l.customer_id = c.customer_id)`: giữ dòng nếu truy vấn con **có ít nhất một dòng**. Truy vấn con này nhắc tới `c` của truy vấn ngoài nên gọi là **truy vấn con tương quan** (correlated subquery): nó được tính lại cho từng khách hàng.',
      '`NOT IN` / `NOT EXISTS`: ngược lại – tìm những thứ **không có** ở bảng kia.',
    ]),
    CODE(
      `SELECT c.cif_no, c.full_name, c.segment
FROM CUSTOMERS c
WHERE NOT EXISTS (
  SELECT 1 FROM ACCOUNTS a WHERE a.customer_id = c.customer_id
)
ORDER BY c.cif_no;`,
      'Khách hàng chưa có tài khoản nào',
    ),
    C(
      'warning',
      '`NOT IN` cho kết quả **rỗng** nếu danh sách trong truy vấn con có dù chỉ một giá trị `NULL`, vì `x NOT IN (1, NULL)` nghĩa là "x khác 1 **và** x khác NULL", mà so sánh với NULL luôn là "không biết". Trên BANK_DEMO: `WHERE txn_id NOT IN (SELECT reversal_of FROM TRANSACTIONS)` trả về **0 dòng** vì cột `reversal_of` hầu hết là NULL; thêm `WHERE reversal_of IS NOT NULL` vào truy vấn con thì ra **9.880 dòng**. Với danh sách có thể chứa NULL, hãy dùng `NOT EXISTS`.',
      'Bẫy NOT IN với NULL',
    ),
    C('bank', 'Ở Chương 14 bạn đã gặp bẫy fan-out: JOIN khách hàng với cả ACCOUNTS và LOANS rồi SUM làm số liệu bị nhân lên. Cách chữa là **tổng hợp từng bảng con riêng trong truy vấn con ở FROM**, mỗi khách hàng còn một dòng, rồi mới JOIN.', 'Chữa bẫy fan-out'),
  ],
  syntax: {
    code: `-- 1. Truy vấn con trả về một giá trị
SELECT ... FROM bang WHERE cot > (SELECT AVG(cot) FROM bang);

-- 2. Truy vấn con trả về danh sách
SELECT ... FROM bang_a WHERE khoa IN (SELECT khoa FROM bang_b WHERE ...);
SELECT ... FROM bang_a a WHERE EXISTS (SELECT 1 FROM bang_b b WHERE b.khoa = a.khoa);

-- 3. Truy vấn con làm bảng tạm trong FROM (bắt buộc đặt bí danh)
SELECT ... FROM (SELECT khoa, SUM(x) AS tong FROM bang_b GROUP BY khoa) AS t
JOIN bang_a a ON a.khoa = t.khoa;`,
    parts: [
      { token: '( SELECT … )', explain: 'Truy vấn con luôn nằm trong ngoặc đơn.' },
      { token: 'IN / NOT IN', explain: 'So một giá trị với danh sách một cột. Cẩn thận NULL khi dùng NOT IN.' },
      { token: 'EXISTS / NOT EXISTS', explain: 'Chỉ hỏi "có dòng nào không". Thường viết `SELECT 1` vì nội dung cột không quan trọng.' },
      { token: 'AS t', explain: 'Bảng tạm trong FROM phải có bí danh để truy vấn ngoài gọi tới.' },
      { token: 'a.khoa', explain: 'Truy vấn con nhắc tới cột của truy vấn ngoài → truy vấn con tương quan, tính lại cho từng dòng.' },
    ],
    note: 'Truy vấn con có thể lồng nhiều tầng, nhưng quá hai tầng thì khó đọc. Chương 22 giới thiệu CTE (`WITH`) để viết lại cho gọn.',
  },
  dialect: {
    sqlite: 'Hỗ trợ đầy đủ truy vấn con ở WHERE, FROM, SELECT, IN, EXISTS. Lưu ý: nếu truy vấn con dùng với `=` trả về **nhiều dòng**, SQLite lặng lẽ lấy dòng đầu tiên thay vì báo lỗi.',
    others: [
      { dbms: 'PostgreSQL / SQL Server / Oracle', note: 'Báo lỗi khi truy vấn con dùng với `=` trả về nhiều hơn một dòng (ví dụ SQL Server: "Subquery returned more than 1 value"). Đây là hành vi an toàn hơn SQLite.' },
      { dbms: 'Oracle', note: 'Bảng tạm trong FROM đặt bí danh **không có** từ khóa AS: `FROM (SELECT …) t`.' },
      { dbms: 'MySQL', note: 'Không cho phép `LIMIT` bên trong truy vấn con dùng với `IN` (lỗi "This version of MySQL doesn\'t yet support LIMIT & IN/ALL/ANY/SOME subquery").' },
    ],
  },
  examples: [
    {
      title: 'Tài khoản VND có số dư trên mức trung bình',
      description: 'Truy vấn con trả về một con số: số dư trung bình của mọi tài khoản VND.',
      sql: `SELECT account_no, account_type, balance
FROM ACCOUNTS
WHERE currency = 'VND'
  AND balance > (SELECT AVG(balance) FROM ACCOUNTS WHERE currency = 'VND')
ORDER BY balance DESC;`,
      explanation: 'Số dư trung bình khoảng 222 triệu đồng; có 215 tài khoản cao hơn mức này. Khi dữ liệu thay đổi, câu SQL vẫn đúng vì mức trung bình được tính lại mỗi lần chạy – không cần gõ cố định con số.',
    },
    {
      title: 'Khách hàng có khoản vay quá hạn',
      description: 'EXISTS tương quan: với mỗi khách hàng, hỏi "có khoản vay OVERDUE nào không?".',
      sql: `SELECT c.cif_no, c.full_name, c.segment
FROM CUSTOMERS c
WHERE EXISTS (
  SELECT 1
  FROM LOANS l
  WHERE l.customer_id = c.customer_id
    AND l.status = 'OVERDUE'
)
ORDER BY c.cif_no;`,
      explanation: 'Mỗi khách hàng chỉ xuất hiện một lần dù có nhiều khoản vay quá hạn – khác với JOIN, vốn trả về một dòng cho mỗi khoản vay.',
    },
    {
      title: 'Tổng số dư và tổng dư nợ mỗi khách hàng (không bị fan-out)',
      description: 'Tổng hợp ACCOUNTS và LOANS riêng trong hai bảng tạm, rồi mới JOIN vào CUSTOMERS.',
      sql: `SELECT c.cif_no, c.full_name,
       COALESCE(tk.tong_so_du, 0) AS tong_so_du,
       COALESCE(vay.tong_du_no, 0) AS tong_du_no
FROM CUSTOMERS c
LEFT JOIN (
  SELECT customer_id, SUM(balance) AS tong_so_du
  FROM ACCOUNTS
  WHERE currency = 'VND' AND status = 'ACTIVE'
  GROUP BY customer_id
) AS tk ON tk.customer_id = c.customer_id
LEFT JOIN (
  SELECT customer_id, SUM(outstanding_balance) AS tong_du_no
  FROM LOANS
  WHERE status IN ('ACTIVE', 'OVERDUE')
  GROUP BY customer_id
) AS vay ON vay.customer_id = c.customer_id
ORDER BY tong_du_no DESC
LIMIT 20;`,
      explanation: 'Mỗi bảng tạm có đúng một dòng cho mỗi khách hàng, nên JOIN không nhân bản số liệu. COALESCE đổi NULL thành 0 cho khách hàng không có tài khoản hoặc khoản vay.',
    },
  ],
  guided: {
    intro: 'Đi từ hai câu SQL rời rạc đến một câu có truy vấn con, sau đó tự kiểm chứng bẫy NOT IN.',
    steps: [
      { instruction: 'Bước 1 – Tính riêng mức dư nợ trung bình của khoản vay đang hoạt động hoặc quá hạn.', sql: `SELECT AVG(outstanding_balance) AS du_no_tb
FROM LOANS
WHERE status IN ('ACTIVE', 'OVERDUE');`, explain: 'Đây là "câu trả lời trung gian". Nếu chép tay con số này vào câu sau, báo cáo sẽ sai ngay khi dữ liệu đổi.' },
      { instruction: 'Bước 2 – Đặt câu ở bước 1 vào trong ngoặc, làm điều kiện lọc.', sql: `SELECT loan_no, product_type, outstanding_balance
FROM LOANS
WHERE status IN ('ACTIVE', 'OVERDUE')
  AND outstanding_balance > (
    SELECT AVG(outstanding_balance) FROM LOANS WHERE status IN ('ACTIVE', 'OVERDUE')
  )
ORDER BY outstanding_balance DESC;`, explain: 'Một câu SQL duy nhất, luôn đúng theo dữ liệu hiện tại.' },
      { instruction: 'Bước 3 – Thử bẫy NOT IN: đếm giao dịch không bị đảo bằng NOT IN.', sql: `SELECT COUNT(*) AS so_gd
FROM TRANSACTIONS
WHERE txn_id NOT IN (SELECT reversal_of FROM TRANSACTIONS);`, explain: 'Kết quả 0 dù rõ ràng có hàng nghìn giao dịch không bị đảo – vì danh sách `reversal_of` chứa NULL.' },
      { instruction: 'Bước 4 – Viết lại bằng NOT EXISTS.', sql: `SELECT COUNT(*) AS so_gd
FROM TRANSACTIONS t
WHERE NOT EXISTS (
  SELECT 1 FROM TRANSACTIONS r WHERE r.reversal_of = t.txn_id
);`, explain: 'Ra 9.880 giao dịch (10.000 trừ 120 giao dịch gốc đã bị đảo). NOT EXISTS không bị ảnh hưởng bởi NULL.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Chi nhánh có khách hàng ưu tiên',
      prompt: "Lấy `branch_code`, `branch_name` của các chi nhánh có **ít nhất một** khách hàng phân khúc `'PRIORITY'`. Dùng truy vấn con với `IN`.",
      tables: ['BRANCHES', 'CUSTOMERS'],
      hint: "Truy vấn con lấy danh sách `branch_id` từ CUSTOMERS với `segment = 'PRIORITY'`, rồi `WHERE branch_id IN (…)`.",
      solution: `SELECT branch_code, branch_name
FROM BRANCHES
WHERE branch_id IN (
  SELECT branch_id FROM CUSTOMERS WHERE segment = 'PRIORITY'
);`,
      explanation: 'IN chỉ hỏi "có nằm trong danh sách không", nên mỗi chi nhánh xuất hiện một lần dù có nhiều khách hàng ưu tiên. Nếu dùng JOIN thì phải thêm DISTINCT.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Khách hàng đang có khoản vay quá hạn',
      prompt: "Lấy `customer_id`, `cif_no`, `full_name` của các khách hàng có **ít nhất một** khoản vay `status = 'OVERDUE'`. Mỗi khách hàng chỉ một dòng.",
      tables: ['CUSTOMERS', 'LOANS'],
      hint: 'Dùng `WHERE EXISTS (SELECT 1 FROM LOANS l WHERE l.customer_id = c.customer_id AND …)`.',
      solution: `SELECT c.customer_id, c.cif_no, c.full_name
FROM CUSTOMERS c
WHERE EXISTS (
  SELECT 1
  FROM LOANS l
  WHERE l.customer_id = c.customer_id
    AND l.status = 'OVERDUE'
);`,
      explanation: 'Có 98 khách hàng. Truy vấn con tương quan được kiểm tra cho từng khách hàng; khách hàng có 2 khoản quá hạn vẫn chỉ ra một dòng.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Khoản vay lớn hơn trung bình của cùng sản phẩm',
      prompt: "Trong các khoản vay `status` là `'ACTIVE'` hoặc `'OVERDUE'`, lấy `loan_no`, `product_type`, `outstanding_balance` của khoản vay có dư nợ **lớn hơn dư nợ trung bình của các khoản vay cùng `product_type`** (cũng chỉ tính khoản ACTIVE/OVERDUE).",
      tables: ['LOANS'],
      hint: 'Truy vấn con tương quan: `outstanding_balance > (SELECT AVG(l2.outstanding_balance) FROM LOANS l2 WHERE l2.product_type = l.product_type AND …)`.',
      solution: `SELECT l.loan_no, l.product_type, l.outstanding_balance
FROM LOANS l
WHERE l.status IN ('ACTIVE', 'OVERDUE')
  AND l.outstanding_balance > (
    SELECT AVG(l2.outstanding_balance)
    FROM LOANS l2
    WHERE l2.product_type = l.product_type
      AND l2.status IN ('ACTIVE', 'OVERDUE')
  );`,
      explanation: 'Mỗi khoản vay được so với trung bình của **nhóm sản phẩm của chính nó** (vay mua nhà so với vay mua nhà, vay tiêu dùng so với vay tiêu dùng). So với trung bình chung sẽ thiên lệch vì vay mua nhà luôn lớn hơn vay tiêu dùng. Kết quả có 135 khoản vay.',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    {
      title: 'Dùng NOT IN với danh sách có NULL',
      wrong: 'SELECT COUNT(*) FROM TRANSACTIONS\nWHERE txn_id NOT IN (SELECT reversal_of FROM TRANSACTIONS);',
      right: 'SELECT COUNT(*) FROM TRANSACTIONS t\nWHERE NOT EXISTS (SELECT 1 FROM TRANSACTIONS r WHERE r.reversal_of = t.txn_id);',
      explain: 'Bản sai trả về 0 mà **không báo lỗi** – rất khó phát hiện. Dùng NOT EXISTS, hoặc thêm `WHERE … IS NOT NULL` trong truy vấn con.',
    },
    {
      title: 'Dùng = với truy vấn con trả về nhiều dòng',
      wrong: "SELECT * FROM ACCOUNTS\nWHERE customer_id = (SELECT customer_id FROM CUSTOMERS WHERE segment = 'PRIORITY');",
      right: "SELECT * FROM ACCOUNTS\nWHERE customer_id IN (SELECT customer_id FROM CUSTOMERS WHERE segment = 'PRIORITY')\nLIMIT 20;",
      explain: 'Có 98 khách hàng ưu tiên. SQLite lặng lẽ chỉ lấy khách hàng **đầu tiên** nên báo cáo thiếu; hệ quản trị khác báo lỗi. Khi truy vấn con có thể trả nhiều dòng, dùng IN.',
    },
    {
      title: 'Quên bí danh cho bảng tạm trong FROM',
      wrong: 'SELECT * FROM (SELECT customer_id, COUNT(*) AS so_tk FROM ACCOUNTS GROUP BY customer_id)\nWHERE so_tk >= 5;',
      right: 'SELECT * FROM (SELECT customer_id, COUNT(*) AS so_tk FROM ACCOUNTS GROUP BY customer_id) AS t\nWHERE t.so_tk >= 5;',
      explain: 'SQLite chấp nhận bản thiếu bí danh, nhưng PostgreSQL, SQL Server, MySQL báo lỗi. Luôn đặt bí danh để câu SQL chạy được ở mọi nơi.',
    },
  ],
  quiz: quizzes(id, [
    { question: 'Truy vấn con dùng sau dấu `>` trong WHERE cần trả về:', options: ['Nhiều cột', 'Đúng một giá trị', 'Một bảng', 'Không trả về gì'], answer: 1, explanation: 'So sánh `>` chỉ có nghĩa với một giá trị duy nhất (scalar subquery).' },
    { question: '`WHERE customer_id NOT IN (SELECT customer_id FROM X)` trả về 0 dòng dù chắc chắn có kết quả. Nguyên nhân thường gặp nhất là:', options: ['Bảng X quá lớn', 'Danh sách từ X có giá trị NULL', 'Thiếu ORDER BY', 'SQLite không hỗ trợ NOT IN'], answer: 1, explanation: 'Một NULL trong danh sách làm mọi phép so sánh NOT IN thành "không biết", nên không dòng nào thỏa. Dùng NOT EXISTS.' },
    { question: 'Truy vấn con tương quan (correlated subquery) là truy vấn con:', options: ['Chạy một lần duy nhất', 'Nhắc tới cột của truy vấn ngoài nên được tính lại cho từng dòng', 'Luôn đặt trong FROM', 'Không có WHERE'], answer: 1, explanation: 'Ví dụ `WHERE l2.product_type = l.product_type` – phụ thuộc dòng `l` đang xét.' },
    { question: 'Vì sao tổng hợp ACCOUNTS và LOANS trong hai truy vấn con riêng rồi mới JOIN?', options: ['Để chạy nhanh hơn', 'Để mỗi khách hàng còn một dòng ở mỗi phía, tránh nhân bản số liệu (fan-out)', 'Vì SQLite bắt buộc', 'Để sắp xếp kết quả'], answer: 1, explanation: 'JOIN trực tiếp hai bảng con rồi SUM sẽ nhân số dòng → tổng bị phóng đại.' },
    { question: 'Trong `EXISTS (SELECT 1 FROM …)`, số `1` có ý nghĩa gì?', options: ['Lấy dòng đầu tiên', 'Không quan trọng – EXISTS chỉ kiểm tra có dòng nào hay không', 'Giới hạn 1 kết quả', 'Là mã lỗi'], answer: 1, explanation: 'EXISTS trả về đúng/sai theo việc truy vấn con có dòng hay không; cột chọn ra không được dùng.' },
  ]),
  summary: [
    'Truy vấn con là câu SELECT trong ngoặc, dùng kết quả trung gian ngay trong câu SQL chính.',
    'Trả về một giá trị → dùng với =, >, <; trả về danh sách → IN / EXISTS; trả về bảng → đặt trong FROM với bí danh.',
    'NOT IN gặp NULL sẽ ra kết quả rỗng: ưu tiên NOT EXISTS.',
    'Tổng hợp từng bảng con trong truy vấn con ở FROM rồi mới JOIN để tránh fan-out.',
  ],
  terms: [
    { term: 'Subquery', meaning: 'Truy vấn con – câu SELECT nằm trong câu SQL khác.' },
    { term: 'Outer query', meaning: 'Truy vấn ngoài – câu SQL chứa truy vấn con.' },
    { term: 'Scalar subquery', meaning: 'Truy vấn con trả về đúng một giá trị.' },
    { term: 'Correlated subquery', meaning: 'Truy vấn con tương quan – nhắc tới cột của truy vấn ngoài, tính lại cho từng dòng.' },
    { term: 'Derived table', meaning: 'Bảng tạm sinh ra từ truy vấn con trong FROM.' },
    { term: 'EXISTS', meaning: 'Điều kiện đúng khi truy vấn con có ít nhất một dòng.' },
  ],
}

export default lesson
