import type { Lesson } from '@/types'
import { C, CODE, DIAGRAM, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch22'

const lesson: Lesson = {
  id,
  objectives: [
    'Viết CTE bằng mệnh đề `WITH` để đặt tên cho một bước trung gian của truy vấn.',
    'Dùng nhiều CTE nối tiếp nhau để chia một báo cáo phức tạp thành các bước dễ đọc, dễ kiểm tra.',
    'Biết khi nào nên dùng CTE thay cho truy vấn con lồng nhiều tầng.',
    'Dùng CTE đệ quy (`WITH RECURSIVE`) để tạo dãy tháng, giúp báo cáo không bị "mất" các tháng không có số liệu.',
  ],
  scenario: [
    'Ban Giám đốc khối Bán lẻ cần một bảng tổng hợp theo chi nhánh: **số khách hàng**, **tổng số dư tiền gửi** và **tổng dư nợ**. Ở Chương 21, bạn đã viết được báo cáo kiểu này bằng truy vấn con trong FROM, nhưng câu SQL dài và lồng nhiều ngoặc, người kiểm tra lại rất khó đọc.',
    'CTE cho phép viết lại thành từng bước có tên, đọc từ trên xuống như một quy trình: "bước 1 – đếm khách hàng; bước 2 – cộng số dư; bước 3 – cộng dư nợ; bước cuối – ghép lại". Khi số liệu có vấn đề, bạn kiểm tra từng bước một.',
  ],
  concepts: [
    H('CTE là gì?'),
    P('CTE (Common Table Expression – biểu thức bảng dùng chung) là một truy vấn được **đặt tên** ở đầu câu SQL bằng từ khóa `WITH`. Phần còn lại của câu SQL dùng tên đó như một bảng bình thường. CTE chỉ tồn tại trong **một câu lệnh**, không lưu lại trong database.'),
    CODE(
      `WITH so_du_kh AS (
  SELECT customer_id, SUM(balance) AS tong_so_du
  FROM ACCOUNTS
  WHERE currency = 'VND' AND status = 'ACTIVE'
  GROUP BY customer_id
)
SELECT c.cif_no, c.full_name, s.tong_so_du
FROM so_du_kh s
JOIN CUSTOMERS c ON c.customer_id = s.customer_id
ORDER BY s.tong_so_du DESC
LIMIT 10;`,
      'CTE so_du_kh: tổng số dư mỗi khách hàng, rồi ghép tên khách hàng',
    ),
    H('Nhiều CTE trong một câu'),
    P('Viết nhiều CTE cách nhau bằng **dấu phẩy**, chỉ một từ `WITH` ở đầu. CTE sau được dùng lại CTE trước.'),
    DIAGRAM(
      `WITH buoc_1 AS ( … ),          ← đếm khách hàng theo chi nhánh
     buoc_2 AS ( … ),          ← cộng số dư theo chi nhánh
     buoc_3 AS ( … )           ← cộng dư nợ theo chi nhánh
SELECT …                       ← ghép 3 bước với BRANCHES
FROM BRANCHES b
LEFT JOIN buoc_1 … LEFT JOIN buoc_2 … LEFT JOIN buoc_3 …;`,
      'Một báo cáo nhiều bước viết bằng CTE',
    ),
    H('CTE hay truy vấn con?'),
    T(
      ['Tiêu chí', 'Truy vấn con', 'CTE'],
      [
        ['Dễ đọc', 'Kém khi lồng nhiều tầng', 'Tốt – đọc từ trên xuống'],
        ['Dùng lại một bước nhiều lần', 'Phải viết lặp lại', 'Gọi tên nhiều lần'],
        ['Kiểm tra từng bước', 'Phải tách ra bằng tay', 'Chạy riêng phần SELECT của từng CTE'],
        ['Phù hợp', 'Điều kiện ngắn: `IN (…)`, `> (SELECT AVG…)`', 'Báo cáo nhiều bước, logic phức tạp'],
      ],
    ),
    H('CTE đệ quy: tạo dãy tháng'),
    P('`WITH RECURSIVE` cho phép một CTE **tự gọi chính nó** để sinh ra dãy giá trị. Ứng dụng phổ biến nhất trong báo cáo là tạo **lịch** (dãy ngày/tháng), rồi LEFT JOIN số liệu vào. Nhờ vậy những tháng không có giao dịch vẫn hiện ra với giá trị 0, thay vì biến mất khỏi báo cáo.'),
    L([
      '**Phần neo** (anchor): giá trị khởi đầu, ví dụ `SELECT \'2025-01\'`.',
      '**Phần đệ quy**: lấy dòng trước để sinh dòng tiếp theo, kèm **điều kiện dừng** trong WHERE.',
      'Hai phần nối với nhau bằng `UNION ALL`.',
    ]),
    C('warning', 'CTE đệ quy **thiếu điều kiện dừng** sẽ chạy mãi. Trong Playground, câu lệnh sẽ bị dừng sau 8 giây; trên hệ thống thật, nó có thể làm chậm cả máy chủ. Luôn kiểm tra điều kiện `WHERE` của phần đệ quy trước khi chạy.', 'Luôn có điều kiện dừng'),
    C('bank', 'Báo cáo quản trị theo tháng (giải ngân, mở tài khoản, giao dịch lớn) nên luôn đủ 12 tháng. Một tháng "biến mất" khỏi báo cáo dễ bị hiểu nhầm là lỗi dữ liệu hoặc bị bỏ sót khi vẽ biểu đồ.', 'Báo cáo đủ kỳ'),
  ],
  syntax: {
    code: `WITH ten_cte_1 AS (
  SELECT …
),
ten_cte_2 AS (
  SELECT … FROM ten_cte_1 …     -- CTE sau dùng lại CTE trước
)
SELECT …
FROM ten_cte_2 …;

-- CTE đệ quy
WITH RECURSIVE day_so(n) AS (
  SELECT 1                        -- phần neo
  UNION ALL
  SELECT n + 1 FROM day_so        -- phần đệ quy
  WHERE n < 12                    -- điều kiện dừng
)
SELECT n FROM day_so;`,
    parts: [
      { token: 'WITH', explain: 'Mở đầu khối CTE – chỉ viết một lần.' },
      { token: 'ten_cte AS ( … )', explain: 'Đặt tên cho một truy vấn trung gian. Tên nên mô tả nội dung, ví dụ `so_du_kh`, `du_no_cn`.' },
      { token: ',', explain: 'Ngăn cách các CTE. CTE cuối cùng **không** có dấu phẩy phía sau.' },
      { token: 'RECURSIVE', explain: 'Cho phép CTE tự tham chiếu chính nó.' },
      { token: 'UNION ALL', explain: 'Nối phần neo và phần đệ quy.' },
    ],
    note: 'Câu SELECT cuối cùng sau các CTE là phần duy nhất trả kết quả ra ngoài.',
  },
  dialect: {
    sqlite: 'Hỗ trợ `WITH` và `WITH RECURSIVE` (từ SQLite 3.8.3). Từ khóa RECURSIVE có thể bỏ, nhưng nên viết để người đọc biết đây là CTE đệ quy.',
    others: [
      { dbms: 'PostgreSQL / MySQL 8+', note: 'Bắt buộc viết `WITH RECURSIVE` cho CTE đệ quy. MySQL 5.7 trở về trước **không** có CTE.' },
      { dbms: 'SQL Server', note: 'Viết `WITH` (không có RECURSIVE) cho cả CTE đệ quy. Giới hạn mặc định 100 lần đệ quy, chỉnh bằng `OPTION (MAXRECURSION n)`.' },
      { dbms: 'Oracle', note: 'Hỗ trợ CTE (gọi là subquery factoring); CTE đệ quy cần khai báo danh sách cột: `WITH t(n) AS (…)`.' },
    ],
  },
  examples: [
    {
      title: 'Doanh số giao dịch thành công theo kênh',
      description: 'Một CTE lọc giao dịch thành công, truy vấn chính chỉ việc tổng hợp.',
      sql: `WITH gd_thanh_cong AS (
  SELECT channel, amount
  FROM TRANSACTIONS
  WHERE status = 'SUCCESS'
)
SELECT channel,
       COUNT(*)    AS so_gd,
       SUM(amount) AS tong_tien
FROM gd_thanh_cong
GROUP BY channel
ORDER BY tong_tien DESC;`,
      explanation: 'Quầy giao dịch (COUNTER) có số giao dịch ít hơn Mobile nhưng tổng tiền lớn nhất, vì các giao dịch giá trị lớn thường thực hiện tại quầy.',
    },
    {
      title: 'Tổng hợp theo chi nhánh: khách hàng, số dư, dư nợ',
      description: 'Ba CTE, mỗi CTE một chỉ tiêu, ghép lại với BRANCHES bằng LEFT JOIN.',
      sql: `WITH kh AS (
  SELECT branch_id, COUNT(*) AS so_kh
  FROM CUSTOMERS
  GROUP BY branch_id
),
so_du AS (
  SELECT branch_id, SUM(balance) AS tong_so_du
  FROM ACCOUNTS
  WHERE currency = 'VND' AND status = 'ACTIVE'
  GROUP BY branch_id
),
du_no AS (
  SELECT branch_id, SUM(outstanding_balance) AS tong_du_no
  FROM LOANS
  WHERE status IN ('ACTIVE', 'OVERDUE')
  GROUP BY branch_id
)
SELECT b.branch_code, b.branch_name,
       COALESCE(kh.so_kh, 0)         AS so_kh,
       COALESCE(so_du.tong_so_du, 0) AS tong_so_du,
       COALESCE(du_no.tong_du_no, 0) AS tong_du_no
FROM BRANCHES b
LEFT JOIN kh    ON kh.branch_id    = b.branch_id
LEFT JOIN so_du ON so_du.branch_id = b.branch_id
LEFT JOIN du_no ON du_no.branch_id = b.branch_id
ORDER BY tong_du_no DESC;`,
      explanation: 'Mỗi CTE có đúng một dòng cho mỗi chi nhánh nên không bị fan-out. Chi nhánh Phú Quốc (PQ001) đã đóng, không còn khách hàng, tài khoản hay khoản vay; nhờ LEFT JOIN từ BRANCHES và COALESCE, chi nhánh này vẫn hiện trong báo cáo với các số 0 thay vì biến mất.',
    },
    {
      title: 'Số khoản vay giải ngân mỗi tháng năm 2025 – đủ 12 tháng',
      description: 'CTE đệ quy tạo dãy 12 tháng, rồi LEFT JOIN số liệu giải ngân.',
      sql: `WITH RECURSIVE thang(ky) AS (
  SELECT '2025-01'
  UNION ALL
  SELECT STRFTIME('%Y-%m', ky || '-01', '+1 month')
  FROM thang
  WHERE ky < '2025-12'
)
SELECT t.ky AS thang,
       COUNT(l.loan_id) AS so_khoan_giai_ngan
FROM thang t
LEFT JOIN LOANS l
  ON STRFTIME('%Y-%m', l.disbursement_date) = t.ky
GROUP BY t.ky
ORDER BY t.ky;`,
      explanation: 'Tháng 11 và 12/2025 không có khoản vay nào được giải ngân. Nếu chỉ GROUP BY trên LOANS, hai tháng này biến mất; nhờ lịch tháng, chúng hiện với số 0. Dùng `COUNT(l.loan_id)` (không phải `COUNT(*)`) để tháng trống được đếm là 0.',
    },
  ],
  guided: {
    intro: 'Viết lại báo cáo "khách hàng gửi tiền lớn" từng bước bằng CTE, chạy kiểm tra sau mỗi bước.',
    steps: [
      { instruction: 'Bước 1 – Viết và chạy riêng phần sẽ trở thành CTE: tổng số dư VND đang hoạt động mỗi khách hàng.', sql: `SELECT customer_id, SUM(balance) AS tong_so_du
FROM ACCOUNTS
WHERE currency = 'VND' AND status = 'ACTIVE'
GROUP BY customer_id
ORDER BY tong_so_du DESC
LIMIT 10;`, explain: 'Kiểm tra bước trung gian trước khi bọc vào CTE – đây là lợi ích lớn nhất của cách viết từng bước.' },
      { instruction: 'Bước 2 – Bọc lại thành CTE `so_du_kh` và lọc khách hàng có từ 1 tỷ đồng trở lên.', sql: `WITH so_du_kh AS (
  SELECT customer_id, SUM(balance) AS tong_so_du
  FROM ACCOUNTS
  WHERE currency = 'VND' AND status = 'ACTIVE'
  GROUP BY customer_id
)
SELECT COUNT(*) AS so_kh_tu_1_ty
FROM so_du_kh
WHERE tong_so_du >= 1000000000;`, explain: 'Truy vấn chính dùng `so_du_kh` như một bảng.' },
      { instruction: 'Bước 3 – Thêm CTE thứ hai lấy danh sách khách hàng đang có khoản vay, rồi ghép tất cả lại.', sql: `WITH so_du_kh AS (
  SELECT customer_id, SUM(balance) AS tong_so_du
  FROM ACCOUNTS
  WHERE currency = 'VND' AND status = 'ACTIVE'
  GROUP BY customer_id
),
co_vay AS (
  SELECT DISTINCT customer_id FROM LOANS
)
SELECT c.cif_no, c.full_name, s.tong_so_du,
       CASE WHEN v.customer_id IS NULL THEN 'Chưa vay' ELSE 'Đã vay' END AS tinh_trang_vay
FROM so_du_kh s
JOIN CUSTOMERS c ON c.customer_id = s.customer_id
LEFT JOIN co_vay v ON v.customer_id = s.customer_id
WHERE s.tong_so_du >= 1000000000
ORDER BY s.tong_so_du DESC;`, explain: 'Báo cáo cuối đọc như một quy trình ba bước, ai kiểm tra lại cũng hiểu.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Số giao dịch thất bại theo kênh',
      prompt: "Dùng một CTE tên `gd_that_bai` lấy các giao dịch `status = 'FAILED'`. Từ CTE đó, trả về `channel` và `so_gd` (số giao dịch thất bại) của từng kênh.",
      tables: ['TRANSACTIONS'],
      hint: "`WITH gd_that_bai AS (SELECT … FROM TRANSACTIONS WHERE status = 'FAILED') SELECT channel, COUNT(*) AS so_gd FROM gd_that_bai GROUP BY channel;`",
      solution: `WITH gd_that_bai AS (
  SELECT channel
  FROM TRANSACTIONS
  WHERE status = 'FAILED'
)
SELECT channel, COUNT(*) AS so_gd
FROM gd_that_bai
GROUP BY channel;`,
      explanation: 'CTE tách bước "lọc" khỏi bước "tổng hợp". Hệ thống chấm theo tập kết quả nên viết không dùng CTE vẫn được tính đúng, nhưng hãy tập viết bằng CTE.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Khách hàng và dư nợ theo chi nhánh',
      prompt: "Với **mọi chi nhánh** trong BRANCHES (kể cả chi nhánh đã đóng), trả về `branch_code`, `so_kh` (số khách hàng) và `tong_du_no` (tổng `outstanding_balance` của khoản vay `ACTIVE` hoặc `OVERDUE`). Chi nhánh không có khách hàng hoặc khoản vay thì hiện số 0. Dùng hai CTE.",
      tables: ['BRANCHES', 'CUSTOMERS', 'LOANS'],
      hint: 'CTE 1 đếm khách hàng theo `branch_id`, CTE 2 cộng dư nợ theo `branch_id`. Truy vấn chính: `FROM BRANCHES b LEFT JOIN … LEFT JOIN …`, dùng `COALESCE(…, 0)`.',
      solution: `WITH kh AS (
  SELECT branch_id, COUNT(*) AS so_kh
  FROM CUSTOMERS
  GROUP BY branch_id
),
du_no AS (
  SELECT branch_id, SUM(outstanding_balance) AS tong_du_no
  FROM LOANS
  WHERE status IN ('ACTIVE', 'OVERDUE')
  GROUP BY branch_id
)
SELECT b.branch_code,
       COALESCE(kh.so_kh, 0)         AS so_kh,
       COALESCE(du_no.tong_du_no, 0) AS tong_du_no
FROM BRANCHES b
LEFT JOIN kh    ON kh.branch_id    = b.branch_id
LEFT JOIN du_no ON du_no.branch_id = b.branch_id;`,
      explanation: 'Kết quả có đủ 20 chi nhánh. Chi nhánh PQ001 đã đóng, không có khách hàng hay khoản vay, nên cần LEFT JOIN và COALESCE để hiện `so_kh = 0`, `tong_du_no = 0`; nếu dùng JOIN thường, chi nhánh này biến mất khỏi báo cáo.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Khách hàng gửi tiền lớn chưa từng vay',
      prompt: "Bộ phận bán chéo cần danh sách khách hàng có **tổng số dư** các tài khoản `currency = 'VND'` và `status = 'ACTIVE'` **từ 1.000.000.000 đồng trở lên**, và **chưa có khoản vay nào** trong bảng LOANS (bất kể trạng thái). Trả về `customer_id`, `full_name`, `tong_so_du`.",
      tables: ['ACCOUNTS', 'CUSTOMERS', 'LOANS'],
      hint: 'CTE `so_du_kh` tính tổng số dư mỗi khách hàng. Truy vấn chính JOIN CUSTOMERS, lọc `tong_so_du >= 1000000000` và `NOT EXISTS (SELECT 1 FROM LOANS l WHERE l.customer_id = …)`.',
      solution: `WITH so_du_kh AS (
  SELECT customer_id, SUM(balance) AS tong_so_du
  FROM ACCOUNTS
  WHERE currency = 'VND' AND status = 'ACTIVE'
  GROUP BY customer_id
)
SELECT c.customer_id, c.full_name, s.tong_so_du
FROM so_du_kh s
JOIN CUSTOMERS c ON c.customer_id = s.customer_id
WHERE s.tong_so_du >= 1000000000
  AND NOT EXISTS (SELECT 1 FROM LOANS l WHERE l.customer_id = c.customer_id);`,
      explanation: 'Kết hợp CTE (Chương 22) với NOT EXISTS (Chương 21). Có 44 khách hàng, nhiều nhất là các khách hàng doanh nghiệp. Danh sách chỉ mang tính minh họa đào tạo; việc mời vay thực tế phải theo chính sách tín dụng của tổ chức.',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    {
      title: 'Lặp lại từ WITH cho CTE thứ hai',
      wrong: 'WITH a AS (SELECT 1 AS x)\nWITH b AS (SELECT 2 AS y)\nSELECT * FROM a, b;',
      right: 'WITH a AS (SELECT 1 AS x),\n     b AS (SELECT 2 AS y)\nSELECT * FROM a, b;',
      explain: 'Chỉ viết `WITH` một lần; các CTE ngăn cách bằng dấu phẩy.',
    },
    {
      title: 'Thừa dấu phẩy sau CTE cuối cùng',
      wrong: 'WITH a AS (SELECT 1 AS x),\nSELECT * FROM a;',
      right: 'WITH a AS (SELECT 1 AS x)\nSELECT * FROM a;',
      explain: 'Dấu phẩy chỉ dùng **giữa** các CTE. Thừa dấu phẩy sẽ gây lỗi cú pháp gần chữ SELECT.',
    },
    {
      title: 'Đếm tháng trống bằng COUNT(*)',
      wrong: "WITH RECURSIVE thang(ky) AS (SELECT '2025-11' UNION ALL SELECT STRFTIME('%Y-%m', ky || '-01', '+1 month') FROM thang WHERE ky < '2025-12')\nSELECT t.ky, COUNT(*) AS so_khoan\nFROM thang t LEFT JOIN LOANS l ON STRFTIME('%Y-%m', l.disbursement_date) = t.ky\nGROUP BY t.ky;",
      right: "WITH RECURSIVE thang(ky) AS (SELECT '2025-11' UNION ALL SELECT STRFTIME('%Y-%m', ky || '-01', '+1 month') FROM thang WHERE ky < '2025-12')\nSELECT t.ky, COUNT(l.loan_id) AS so_khoan\nFROM thang t LEFT JOIN LOANS l ON STRFTIME('%Y-%m', l.disbursement_date) = t.ky\nGROUP BY t.ky;",
      explain: '`COUNT(*)` đếm cả dòng do LEFT JOIN sinh ra cho tháng trống nên ra 1 thay vì 0. `COUNT(cot)` bỏ qua NULL nên đếm đúng 0.',
    },
  ],
  quiz: quizzes(id, [
    { question: 'CTE tồn tại trong bao lâu?', options: ['Mãi mãi, như một bảng', 'Chỉ trong câu lệnh chứa nó', 'Đến khi tắt trình duyệt', 'Đến khi chạy DROP'], answer: 1, explanation: 'CTE là truy vấn có tên tạm thời, chỉ dùng được trong đúng một câu lệnh.' },
    { question: 'Cách viết đúng khi có hai CTE:', options: ['WITH a AS (…) WITH b AS (…)', 'WITH a AS (…), b AS (…)', 'WITH a, b AS (…)', 'WITH (a, b) AS (…)'], answer: 1, explanation: 'Một từ WITH, các CTE ngăn cách bằng dấu phẩy.' },
    { question: 'CTE đệ quy cần có những phần nào?', options: ['Chỉ phần neo', 'Phần neo, phần đệ quy nối bằng UNION ALL và điều kiện dừng', 'Chỉ GROUP BY', 'ORDER BY bắt buộc'], answer: 1, explanation: 'Thiếu điều kiện dừng, CTE đệ quy sẽ chạy mãi.' },
    { question: 'Vì sao báo cáo theo tháng nên LEFT JOIN từ một lịch tháng?', options: ['Để chạy nhanh hơn', 'Để tháng không có số liệu vẫn hiện ra với giá trị 0', 'Vì SQLite bắt buộc', 'Để loại trùng'], answer: 1, explanation: 'GROUP BY trên bảng số liệu chỉ ra những tháng có dữ liệu.' },
    { question: 'Ưu điểm chính của CTE so với truy vấn con lồng nhiều tầng là:', options: ['Luôn chạy nhanh hơn', 'Dễ đọc, dễ kiểm tra từng bước và dùng lại một bước nhiều lần', 'Lưu kết quả vào ổ đĩa', 'Không cần JOIN'], answer: 1, explanation: 'Hiệu năng thường tương đương; lợi ích lớn nhất là tính rõ ràng.' },
  ]),
  summary: [
    '`WITH ten AS (SELECT …)` đặt tên cho một bước trung gian, dùng như bảng trong câu lệnh.',
    'Nhiều CTE: một WITH, ngăn cách bằng dấu phẩy; CTE sau dùng được CTE trước.',
    'Viết và chạy thử từng CTE trước, rồi mới ghép lại – dễ tìm lỗi số liệu.',
    'CTE đệ quy tạo dãy tháng/ngày; luôn có điều kiện dừng và dùng COUNT(cot) để đếm kỳ trống.',
  ],
  terms: [
    { term: 'CTE (Common Table Expression)', meaning: 'Truy vấn có tên đặt trong mệnh đề WITH.' },
    { term: 'WITH', meaning: 'Từ khóa mở đầu khối CTE.' },
    { term: 'Recursive CTE', meaning: 'CTE đệ quy – tự tham chiếu để sinh dãy giá trị.' },
    { term: 'Anchor member', meaning: 'Phần neo – giá trị khởi đầu của CTE đệ quy.' },
    { term: 'Calendar table', meaning: 'Bảng lịch (dãy ngày/tháng) dùng để báo cáo đủ kỳ.' },
  ],
}

export default lesson
