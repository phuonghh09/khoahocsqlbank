import type { Lesson } from '@/types'
import { C, CODE, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch30'

const lesson: Lesson = {
  id,
  objectives: [
    'Đọc hiểu một script dài theo thứ tự máy thực hiện: `FROM`/`JOIN` → `WHERE` → `GROUP BY` → `SELECT`.',
    'Tìm các **giá trị viết cứng** (ngày, số ngày, mã chi nhánh) cần đổi khi chạy script cho kỳ mới.',
    'Nhận ra và sửa **năm lỗi hay gặp** trong script cũ.',
    'Hiểu ý tưởng **index (chỉ mục)**, đọc kết quả `EXPLAIN QUERY PLAN` và viết điều kiện lọc để dùng được index.',
  ],
  scenario: [
    'Anh Minh chuyển công tác và bàn giao cho bạn thư mục script báo cáo tháng. Hôm nay cần chạy báo cáo tháng 12. Bạn mở file, thấy ba mươi dòng SQL không có chú thích nào.',
    'Chạy thử thì có ba vấn đề: số dư bình quân trông cao bất thường, một số chi nhánh "biến mất" khỏi bảng, và câu lệnh trên bảng số dư theo ngày chạy rất lâu. Chương này giúp bạn đọc, sửa và tăng tốc script mà không phải viết lại từ đầu.',
  ],
  concepts: [
    H('Đọc script theo thứ tự máy thực hiện'),
    L(
      [
        '`FROM` / `JOIN`: dữ liệu lấy từ những bảng nào, ghép theo khóa nào? Ghép có thể nhân bản dòng không?',
        '`WHERE`: lọc những ai? Có ngày cố định, mã cố định nào không?',
        '`GROUP BY` / `HAVING`: tổng hợp theo chiều nào?',
        '`SELECT`: cuối cùng mới xem tính những cột gì, công thức ra sao.',
        'Nếu có CTE: đọc từng CTE từ trên xuống, **chạy riêng** từng CTE để xem nó trả về gì.',
      ],
      true,
    ),
    H('Tìm giá trị viết cứng'),
    P('Script báo cáo tháng thường viết cứng ngày tháng ngay trong câu lệnh. Khi đổi kỳ, phải đổi **tất cả** những chỗ đó, kể cả những chỗ không trông giống ngày tháng:'),
    L([
      "Ngày chốt: `'2025-11-30'` → `'2025-12-31'`.",
      "Khoảng ngày: `>= '2025-11-01' AND < '2025-12-01'` → `>= '2025-12-01' AND < '2026-01-01'`.",
      'Số ngày của tháng trong phép chia bình quân: `/ 30.0` → `/ 31.0`. Đây là chỗ hay bị quên nhất.',
      'Tên cột chứa kỳ báo cáo: `AS so_du_t11` → `AS so_du_t12`, để người nhận không hiểu nhầm.',
    ]),
    H('Năm lỗi hay gặp trong script cũ'),
    T(
      ['Lỗi', 'Dấu hiệu', 'Cách sửa'],
      [
        ['JOIN hai bảng "nhiều" với nhau', 'Tổng tiền to bất thường, gấp nhiều lần', 'Tổng hợp từng bảng riêng trong CTE rồi mới ghép'],
        ['Lọc bảng bên phải của LEFT JOIN trong `WHERE`', 'Dòng "biến mất", mất các nhóm có giá trị 0', 'Chuyển điều kiện vào `ON`'],
        ['`NOT IN` với danh sách có NULL', 'Kết quả rỗng dù chắc chắn phải có dòng', 'Dùng `NOT EXISTS`'],
        ['`BETWEEN` với cột có cả giờ', 'Thiếu giao dịch của ngày cuối', "Dùng `>= ngày đầu AND < ngày hôm sau`"],
        ['Chia hai số nguyên', 'Tỷ lệ ra 0 hoặc số tròn', 'Nhân `100.0` hoặc `1.0` trước khi chia'],
      ],
      'Câu lệnh vẫn chạy không lỗi; chỉ có số liệu là sai',
    ),
    CODE(
      `SELECT
  (SELECT COUNT(*) FROM TRANSACTIONS
   WHERE txn_time BETWEEN '2025-12-01' AND '2025-12-31') AS dung_between,
  (SELECT COUNT(*) FROM TRANSACTIONS
   WHERE txn_time >= '2025-12-01' AND txn_time < '2026-01-01') AS dung_khoang;`,
      'BETWEEN bỏ sót 3 giao dịch phát sinh trong ngày 31/12 (sau 00:00:00)',
    ),
    H('Index: mục lục của bảng'),
    P('Tìm một chủ đề trong cuốn sách 500 trang, bạn tra **mục lục** thay vì lật từng trang. Index trong database cũng vậy: một cấu trúc sắp xếp sẵn theo một hoặc vài cột, giúp tìm dòng cần thiết mà không phải đọc cả bảng. Bảng `DAILY_BALANCES` có sẵn index của khóa chính `(account_id, balance_date)`.'),
    L([
      '`EXPLAIN QUERY PLAN` đặt trước câu SELECT cho biết database **định làm thế nào**, không chạy câu lệnh thật.',
      '`SCAN ten_bang`: đọc **toàn bộ** bảng, giống lật từng trang sách.',
      '`SEARCH ten_bang USING INDEX …` hoặc `USING PRIMARY KEY`: tra mục lục, chỉ đọc phần cần thiết.',
      'Index chỉ dùng được khi điều kiện lọc **so sánh trực tiếp** với cột. Bọc cột trong hàm, như `substr(balance_date, 1, 7) = \'2025-12\'`, thì database phải tính hàm cho từng dòng nên quay về SCAN.',
    ]),
    C('info', 'Ở đơn vị, **tạo index là việc của DBA**, vì index tốn dung lượng và làm chậm việc ghi dữ liệu. Việc của bạn là: viết điều kiện lọc so sánh trực tiếp với cột, luôn lọc theo ngày trên bảng lớn, và báo IT kèm kết quả EXPLAIN khi một câu lệnh quan trọng chạy quá chậm.', 'Ai tạo index?'),
  ],
  syntax: {
    code: `-- Xem kế hoạch thực hiện (không chạy câu lệnh thật)
EXPLAIN QUERY PLAN
SELECT SUM(balance)
FROM DAILY_BALANCES
WHERE balance_date = '2025-12-31';

-- Tạo index trên một cột (minh họa – ở đơn vị do DBA thực hiện)
CREATE INDEX idx_db_ngay ON DAILY_BALANCES(balance_date);`,
    parts: [
      { token: 'EXPLAIN QUERY PLAN', explain: 'Đặt trước SELECT để xem database sẽ đọc bảng thế nào. Cột `detail` trong kết quả là phần cần đọc.' },
      { token: 'SCAN', explain: 'Đọc toàn bộ bảng. Chấp nhận được với bảng nhỏ, nhưng chậm với bảng hàng trăm triệu dòng.' },
      { token: 'SEARCH … USING INDEX / PRIMARY KEY', explain: 'Dùng index để chỉ đọc các dòng thỏa điều kiện.' },
      { token: 'CREATE INDEX ten ON bang(cot)', explain: 'Tạo index trên cột `cot`. Trong khóa học chỉ chạy trên bản sao để minh họa.' },
    ],
    note: 'Kết quả EXPLAIN mỗi hệ quản trị trình bày một kiểu, nhưng ý tưởng giống nhau: đọc toàn bảng hay tra index.',
  },
  dialect: {
    sqlite: '`EXPLAIN QUERY PLAN` trả về bảng có cột `detail` với chữ SCAN hoặc SEARCH. Bảng DAILY_BALANCES khai báo `WITHOUT ROWID`, nên dữ liệu được sắp xếp sẵn theo khóa chính (account_id, balance_date).',
    others: [
      { dbms: 'Oracle', note: '`EXPLAIN PLAN FOR SELECT …;` rồi `SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);`. Tìm chữ `TABLE ACCESS FULL` (đọc toàn bảng) hoặc `INDEX RANGE SCAN` / `INDEX UNIQUE SCAN` (dùng index). Trong SQL Developer có nút Explain Plan (phím F10).' },
      { dbms: 'SQL Server', note: 'Trong SSMS bấm *Display Estimated Execution Plan* (Ctrl+L) hoặc bật *Include Actual Execution Plan* (Ctrl+M). Tìm `Table Scan` / `Clustered Index Scan` (đọc toàn bảng) hoặc `Index Seek` (dùng index).' },
    ],
  },
  examples: [
    {
      title: 'Lọc theo ngày khi chưa có index trên cột ngày',
      description: 'Index sẵn có bắt đầu bằng `account_id`, nên không dùng được khi chỉ lọc theo ngày.',
      sql: `EXPLAIN QUERY PLAN
SELECT SUM(balance)
FROM DAILY_BALANCES
WHERE balance_date = '2025-12-31';`,
      explanation: '`SCAN DAILY_BALANCES`: đọc toàn bộ khoảng 120.000 dòng để lấy khoảng 1.400 dòng của một ngày. Giống mục lục sắp theo tên tác giả trước, rồi mới tới năm xuất bản: muốn tìm theo năm thì vẫn phải lật hết.',
    },
    {
      title: 'Lọc theo tài khoản và ngày: dùng được khóa chính',
      description: 'Điều kiện khớp với thứ tự các cột của index khóa chính.',
      sql: `EXPLAIN QUERY PLAN
SELECT balance
FROM DAILY_BALANCES
WHERE account_id = 1248 AND balance_date = '2025-11-30';`,
      explanation: '`SEARCH DAILY_BALANCES USING PRIMARY KEY (account_id=? AND balance_date=?)`: tra thẳng tới đúng một dòng, không đọc cả bảng.',
    },
    {
      title: 'Thêm index trên cột ngày (chạy trên bản sao)',
      description: 'Sau khi có index, cả điều kiện bằng lẫn khoảng ngày đều dùng được index.',
      sql: `CREATE INDEX idx_db_ngay ON DAILY_BALANCES(balance_date);

EXPLAIN QUERY PLAN
SELECT SUM(balance)
FROM DAILY_BALANCES
WHERE balance_date >= '2025-12-01' AND balance_date < '2026-01-01';`,
      mutates: true,
      explanation: '`SEARCH DAILY_BALANCES USING INDEX idx_db_ngay (balance_date>? AND balance_date<?)`: chỉ đọc phần tháng 12. Câu lệnh chạy trên bản sao, database gốc của bạn không bị thêm index.',
    },
    {
      title: 'Bọc cột trong hàm: có index cũng không dùng được',
      description: 'Cùng ý nghĩa "tháng 12" nhưng viết bằng substr.',
      sql: `CREATE INDEX idx_db_ngay ON DAILY_BALANCES(balance_date);

EXPLAIN QUERY PLAN
SELECT SUM(balance)
FROM DAILY_BALANCES
WHERE substr(balance_date, 1, 7) = '2025-12';`,
      mutates: true,
      explanation: 'Quay lại `SCAN DAILY_BALANCES` dù đã có index: database phải tính `substr` cho từng dòng rồi mới so sánh. Hai cách viết cho cùng kết quả, nhưng trên bảng hàng trăm triệu dòng, một cách chạy vài giây và một cách chạy vài chục phút.',
    },
  ],
  guided: {
    intro: 'Sửa một câu lệnh chậm cho nhanh hơn, rồi chứng minh câu lệnh mới cho **đúng cùng kết quả** với câu cũ.',
    steps: [
      {
        instruction: 'Bước 1: Câu lệnh cũ lọc tháng 12 bằng `strftime`. Xem kế hoạch thực hiện.',
        sql: `EXPLAIN QUERY PLAN
SELECT account_id, SUM(balance) AS tong
FROM DAILY_BALANCES
WHERE strftime('%Y-%m', balance_date) = '2025-12'
GROUP BY account_id;`,
        explain: 'Có SCAN: đọc toàn bộ bảng. Dù có index trên ngày thì hàm `strftime` cũng làm index vô dụng.',
      },
      {
        instruction: 'Bước 2: Viết lại điều kiện thành khoảng ngày, so sánh trực tiếp với cột (thêm index trên bản sao để thấy khác biệt).',
        sql: `CREATE INDEX idx_db_ngay ON DAILY_BALANCES(balance_date);

EXPLAIN QUERY PLAN
SELECT account_id, SUM(balance) AS tong
FROM DAILY_BALANCES
WHERE balance_date >= '2025-12-01' AND balance_date < '2026-01-01'
GROUP BY account_id;`,
        explain: 'Lần này database có thể chọn cách đọc theo index ngày (SEARCH … USING INDEX), hoặc đọc theo thứ tự khóa chính để GROUP BY nhanh hơn. Quan trọng là điều kiện đã được viết sao cho **có thể** dùng index.',
      },
      {
        instruction: 'Bước 3: Chứng minh hai cách viết cho cùng kết quả bằng `EXCEPT` theo cả hai chiều.',
        sql: `SELECT COUNT(*) AS so_dong_khac_nhau FROM (
  SELECT account_id, SUM(balance) FROM DAILY_BALANCES
  WHERE strftime('%Y-%m', balance_date) = '2025-12' GROUP BY account_id
  EXCEPT
  SELECT account_id, SUM(balance) FROM DAILY_BALANCES
  WHERE balance_date >= '2025-12-01' AND balance_date < '2026-01-01' GROUP BY account_id
) x
UNION ALL
SELECT COUNT(*) FROM (
  SELECT account_id, SUM(balance) FROM DAILY_BALANCES
  WHERE balance_date >= '2025-12-01' AND balance_date < '2026-01-01' GROUP BY account_id
  EXCEPT
  SELECT account_id, SUM(balance) FROM DAILY_BALANCES
  WHERE strftime('%Y-%m', balance_date) = '2025-12' GROUP BY account_id
) y;`,
        explain: 'Hai dòng đều bằng 0: không có dòng nào chỉ có ở một bên. Sửa script xong, luôn so kết quả mới với kết quả cũ trước khi thay thế, nhất là khi script đã dùng cho báo cáo chính thức.',
      },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Đổi kỳ báo cáo từ tháng 11 sang tháng 12',
      prompt: "Script cũ của anh Minh (đã nạp sẵn trong ô soạn thảo) tính số dư cuối kỳ và bình quân **tháng 11** theo chi nhánh. Sửa script để tính cho **tháng 12/2025**. Giữ nguyên ba cột `branch_id`, `so_du_cuoi_ky`, `so_du_binh_quan`.",
      starterSql: `SELECT a.branch_id,
  SUM(CASE WHEN d.balance_date = '2025-11-30' THEN d.balance END) AS so_du_cuoi_ky,
  ROUND(SUM(d.balance) / 30.0, 0) AS so_du_binh_quan
FROM DAILY_BALANCES d JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND'
  AND d.balance_date >= '2025-11-01' AND d.balance_date < '2025-12-01'
GROUP BY a.branch_id;`,
      tables: ['DAILY_BALANCES', 'ACCOUNTS'],
      hint: 'Có bốn giá trị viết cứng phải đổi: ngày chốt, ngày đầu khoảng, ngày cuối khoảng, và **số ngày** trong phép chia.',
      solution: `SELECT a.branch_id,
  SUM(CASE WHEN d.balance_date = '2025-12-31' THEN d.balance END) AS so_du_cuoi_ky,
  ROUND(SUM(d.balance) / 31.0, 0) AS so_du_binh_quan
FROM DAILY_BALANCES d JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND'
  AND d.balance_date >= '2025-12-01' AND d.balance_date < '2026-01-01'
GROUP BY a.branch_id;`,
      explanation: 'Quên đổi `30.0` thành `31.0` thì số dư bình quân cao hơn thực tế khoảng 3,3%: đúng lỗi chi nhánh 12 đã mắc ở Chương 29. Khi nhận script cũ, hãy liệt kê mọi giá trị viết cứng trước khi sửa.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'medium',
      title: 'Sửa lỗi số liệu bị nhân lên nhiều lần',
      prompt: "Script cũ (đã nạp sẵn trong ô soạn thảo) tính tổng số dư và tổng dư nợ theo chi nhánh, nhưng cả hai cột đều to gấp hàng chục lần thực tế. Hãy sửa lại. Kết quả gồm mọi chi nhánh có tài khoản VND đang ACTIVE (tổng số dư các tài khoản đó); dư nợ là tổng `outstanding_balance` của khoản vay ACTIVE/OVERDUE, chi nhánh không có khoản vay nào như vậy thì `tong_du_no = 0`. Trả về `branch_id`, `tong_so_du`, `tong_du_no`.",
      starterSql: `SELECT a.branch_id, SUM(a.balance) AS tong_so_du, SUM(l.outstanding_balance) AS tong_du_no
FROM ACCOUNTS a
JOIN LOANS l ON l.branch_id = a.branch_id
WHERE a.currency = 'VND' AND a.status = 'ACTIVE'
  AND l.status IN ('ACTIVE', 'OVERDUE')
GROUP BY a.branch_id;`,
      tables: ['ACCOUNTS', 'LOANS'],
      hint: 'Tổng hợp ACCOUNTS theo chi nhánh trong một CTE, LOANS theo chi nhánh trong CTE thứ hai, rồi `LEFT JOIN` hai CTE theo `branch_id`, dùng `COALESCE(…, 0)` cho dư nợ.',
      solution: `WITH tien_gui AS (
  SELECT branch_id, SUM(balance) AS tong_so_du
  FROM ACCOUNTS
  WHERE currency = 'VND' AND status = 'ACTIVE'
  GROUP BY branch_id
),
cho_vay AS (
  SELECT branch_id, SUM(outstanding_balance) AS tong_du_no
  FROM LOANS
  WHERE status IN ('ACTIVE', 'OVERDUE')
  GROUP BY branch_id
)
SELECT g.branch_id, g.tong_so_du, COALESCE(v.tong_du_no, 0) AS tong_du_no
FROM tien_gui g
LEFT JOIN cho_vay v ON v.branch_id = g.branch_id;`,
      explanation: 'Script cũ ghép mỗi tài khoản với **mọi** khoản vay cùng chi nhánh: một chi nhánh có 60 tài khoản và 20 khoản vay tạo ra 1.200 dòng, nên số dư bị nhân 20 lần, dư nợ bị nhân 60 lần. Tổng hợp riêng từng bảng trước, mỗi chi nhánh còn đúng một dòng, rồi mới ghép.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'challenge',
      title: 'Chi nhánh "biến mất" khỏi báo cáo',
      prompt: "Script cũ (đã nạp sẵn trong ô soạn thảo) đếm số hồ sơ vay đang chờ duyệt (`status = 'PENDING'`) của **từng chi nhánh**. Giám đốc muốn thấy **đủ 20 chi nhánh**, kể cả chi nhánh không có hồ sơ nào (hiện 0), nhưng script chỉ trả về 13 dòng. Hãy sửa lại. Trả về `branch_code`, `so_ho_so_cho_duyet`.",
      starterSql: `SELECT b.branch_code, COUNT(l.loan_id) AS so_ho_so_cho_duyet
FROM BRANCHES b
LEFT JOIN LOANS l ON l.branch_id = b.branch_id
WHERE l.status = 'PENDING'
GROUP BY b.branch_code;`,
      tables: ['BRANCHES', 'LOANS'],
      hint: 'Điều kiện trên bảng bên phải của LEFT JOIN đặt trong `WHERE` sẽ loại các dòng NULL, biến LEFT JOIN thành INNER JOIN. Chuyển điều kiện `status` vào `ON`.',
      solution: `SELECT b.branch_code, COUNT(l.loan_id) AS so_ho_so_cho_duyet
FROM BRANCHES b
LEFT JOIN LOANS l
  ON l.branch_id = b.branch_id AND l.status = 'PENDING'
GROUP BY b.branch_code;`,
      explanation: '20 chi nhánh, trong đó 7 chi nhánh có 0 hồ sơ, tổng 22 hồ sơ. Với các chi nhánh không có hồ sơ chờ duyệt, LEFT JOIN tạo ra dòng có `l.status` NULL; điều kiện `WHERE l.status = \'PENDING\'` loại luôn các dòng đó. Đặt điều kiện trong ON thì việc lọc xảy ra **trước khi** ghép, chi nhánh vẫn được giữ lại. `COUNT(l.loan_id)` không đếm NULL nên ra 0.',
      check: { mode: 'resultset' },
      banking: true,
    },
  ]),
  mistakes: [
    {
      title: 'Bọc cột trong hàm khi lọc trên bảng lớn',
      wrong: `SELECT SUM(balance)
FROM DAILY_BALANCES
WHERE substr(balance_date, 1, 7) = '2025-12';`,
      right: `SELECT SUM(balance)
FROM DAILY_BALANCES
WHERE balance_date >= '2025-12-01' AND balance_date < '2026-01-01';`,
      explain: 'Cùng kết quả, nhưng cách viết thứ nhất buộc database đọc toàn bộ bảng. Trên dữ liệu thật hàng trăm triệu dòng, đó là khác biệt giữa vài giây và vài chục phút.',
    },
    {
      title: 'NOT IN với danh sách có NULL',
      wrong: `SELECT COUNT(*)
FROM CUSTOMERS
WHERE email NOT IN (SELECT email FROM CUSTOMERS WHERE customer_id < 50);`,
      right: `SELECT COUNT(*)
FROM CUSTOMERS c
WHERE NOT EXISTS (SELECT 1 FROM CUSTOMERS x
                  WHERE x.customer_id < 50 AND x.email = c.email);`,
      explain: 'Bản sai ra 0 vì danh sách con có email NULL, và `x NOT IN (…, NULL)` không bao giờ đúng. Bản đúng ra 958. Script cũ dùng NOT IN thì phải kiểm tra cột đó có NULL không.',
    },
    {
      title: 'Sửa script mà không so kết quả cũ và mới',
      explain: 'Viết lại cho nhanh hơn hay gọn hơn đều có thể vô tình đổi ý nghĩa. Trước khi thay script chính thức, chạy cả hai bản cho cùng một kỳ và so bằng `EXCEPT` theo hai chiều, hoặc so tổng và số dòng.',
    },
    {
      title: 'Chạy lại nhiều lần một câu lệnh đang chậm',
      explain: 'Mỗi lần chạy lại là thêm một lượt đọc toàn bảng trên hệ thống dùng chung, làm chậm cả đồng nghiệp. Hủy câu lệnh, xem EXPLAIN, thu hẹp điều kiện lọc (một ngày, một chi nhánh) để thử, và báo IT nếu vẫn chậm.',
    },
  ],
  quiz: quizzes(id, [
    { question: 'Đọc một câu SELECT dài, nên bắt đầu từ đâu để hiểu nhanh nhất?', options: ['Danh sách cột trong SELECT', 'FROM và JOIN: dữ liệu lấy từ đâu, ghép thế nào', 'ORDER BY', 'Dòng cuối cùng'], answer: 1, explanation: 'Database thực hiện FROM/JOIN trước; hiểu nguồn dữ liệu và cách ghép thì mới hiểu được các bước sau.' },
    { question: 'Đổi script báo cáo tháng 11 sang tháng 12, chỗ nào **dễ bị quên** nhất?', options: ['Tên bảng', 'Số ngày trong phép chia bình quân (30 → 31)', 'Từ khóa SELECT', 'Dấu chấm phẩy'], answer: 1, explanation: 'Số 30 không trông giống ngày tháng nên rất dễ bị bỏ sót.' },
    { question: '`EXPLAIN QUERY PLAN` cho kết quả `SCAN DAILY_BALANCES` nghĩa là:', options: ['Câu lệnh bị lỗi', 'Database đọc toàn bộ bảng', 'Database dùng index', 'Bảng rỗng'], answer: 1, explanation: 'SCAN = đọc hết bảng; SEARCH … USING INDEX = tra index.' },
    { question: "Vì sao `WHERE substr(balance_date, 1, 7) = '2025-12'` không dùng được index trên `balance_date`?", options: ['Vì substr bị lỗi', 'Vì database phải tính hàm cho từng dòng rồi mới so sánh, không tra index được', 'Vì index chỉ dùng cho số', 'Vì thiếu ORDER BY'], answer: 1, explanation: 'Index sắp xếp theo giá trị gốc của cột; điều kiện phải so sánh trực tiếp với cột.' },
    { question: 'LEFT JOIN từ BRANCHES sang LOANS nhưng chi nhánh không có khoản vay bị mất khỏi kết quả. Nguyên nhân thường gặp nhất:', options: ['Thiếu GROUP BY', 'Điều kiện lọc trên LOANS đặt trong WHERE thay vì trong ON', 'Dùng COUNT(*)', 'Bảng BRANCHES thiếu khóa chính'], answer: 1, explanation: 'Điều kiện trên bảng bên phải trong WHERE loại các dòng NULL, biến LEFT JOIN thành INNER JOIN.' },
  ]),
  summary: [
    'Đọc script theo thứ tự FROM/JOIN → WHERE → GROUP BY → SELECT; chạy riêng từng CTE để hiểu từng bước.',
    'Khi đổi kỳ, liệt kê và đổi mọi giá trị viết cứng, kể cả số ngày trong phép chia và tên cột.',
    'Năm lỗi hay gặp: JOIN nhân bản, lọc bảng phải của LEFT JOIN trong WHERE, NOT IN gặp NULL, BETWEEN với cột có giờ, chia số nguyên.',
    'Index giúp tra nhanh; điều kiện phải so sánh trực tiếp với cột. Sửa script xong, luôn so kết quả mới với kết quả cũ.',
  ],
  terms: [
    { term: 'Index (chỉ mục)', meaning: 'Cấu trúc sắp xếp sẵn theo một hoặc vài cột giúp tìm dòng nhanh mà không đọc cả bảng.' },
    { term: 'Query plan (kế hoạch thực hiện)', meaning: 'Cách database dự định đọc dữ liệu để trả lời câu lệnh; xem bằng EXPLAIN.' },
    { term: 'SCAN / SEARCH', meaning: 'SCAN: đọc toàn bộ bảng. SEARCH: dùng index hoặc khóa chính để chỉ đọc phần cần thiết.' },
    { term: 'Giá trị viết cứng (hard-code)', meaning: 'Giá trị cố định gõ thẳng vào câu lệnh như ngày, số ngày, mã chi nhánh; phải đổi khi đổi kỳ.' },
    { term: 'DBA (Database Administrator)', meaning: 'Người quản trị cơ sở dữ liệu: tạo index, cấp quyền, theo dõi hiệu năng.' },
  ],
}

export default lesson
