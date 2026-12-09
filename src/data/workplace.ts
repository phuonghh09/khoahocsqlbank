/**
 * Nội dung trang "Áp dụng vào công việc": đối chiếu cú pháp SQLite (dùng trong khóa học)
 * với Oracle và SQL Server (thường gặp ở ngân hàng).
 *
 * Chỉ cột SQLite chạy được trong app. Cú pháp Oracle / SQL Server là tài liệu tham khảo:
 * hãy chạy thử trên hệ thống của đơn vị trước khi dùng cho báo cáo thật.
 * Các ví dụ trọn vẹn (WORK_EXAMPLES) có bản SQLite được kiểm tra trong workplace.test.ts.
 */

export type Dbms = 'oracle' | 'sqlserver'
export type DbmsFilter = 'both' | Dbms

export const DBMS_LABEL: Record<Dbms, string> = { oracle: 'Oracle', sqlserver: 'SQL Server' }

export interface SyntaxRow {
  task: string
  sqlite: string
  oracle: string
  sqlserver: string
  /** Ghi chú ngắn, hỗ trợ **đậm** và `mã`. */
  note?: string
}

export interface SyntaxGroup {
  id: string
  title: string
  rows: SyntaxRow[]
}

export const SYNTAX_GROUPS: SyntaxGroup[] = [
  {
    id: 'ngay-gio',
    title: 'Ngày giờ: DPD, kỳ báo cáo, sao kê',
    rows: [
      {
        task: 'Ngày hôm nay',
        sqlite: "date('now')",
        oracle: 'TRUNC(SYSDATE)',
        sqlserver: 'CAST(GETDATE() AS DATE)',
        note: "Khóa học dùng ngày cố định `'2025-12-31'` để kết quả không đổi. `SYSDATE` / `GETDATE()` có cả giờ, nên cắt về ngày trước khi so sánh.",
      },
      {
        task: 'Viết một ngày cố định',
        sqlite: "'2025-12-31'",
        oracle: "DATE '2025-12-31'",
        sqlserver: "'20251231'",
        note: "SQL Server: dạng `'YYYYMMDD'` an toàn với mọi cài đặt ngôn ngữ; `'2025-12-31'` có thể bị đọc sai với kiểu `datetime`.",
      },
      {
        task: 'Chuyển chuỗi dd/mm/yyyy thành ngày',
        sqlite: "substr(s,7,4)||'-'||substr(s,4,2)||'-'||substr(s,1,2)",
        oracle: "TO_DATE('31/12/2025', 'DD/MM/YYYY')",
        sqlserver: "CONVERT(date, '31/12/2025', 103)",
        note: 'Hay gặp khi đối chiếu với file Excel do chi nhánh gửi lên.',
      },
      {
        task: 'Lùi / cộng số ngày',
        sqlite: "date(d, '-30 day')",
        oracle: 'd - 30',
        sqlserver: 'DATEADD(day, -30, d)',
      },
      {
        task: 'Cộng số tháng',
        sqlite: "date(d, '+1 month')",
        oracle: 'ADD_MONTHS(d, 1)',
        sqlserver: 'DATEADD(month, 1, d)',
        note: "Kết quả khác nhau ở ngày cuối tháng: 31/01 + 1 tháng ra **03/03** trong SQLite nhưng ra **28/02** trong Oracle và SQL Server. Cẩn thận khi tính kỳ trả nợ.",
      },
      {
        task: 'Số ngày giữa hai ngày (DPD)',
        sqlite: 'julianday(a) - julianday(b)',
        oracle: 'a - b',
        sqlserver: 'DATEDIFF(day, b, a)',
        note: 'SQL Server: thứ tự tham số là (ngày đầu, ngày cuối), **ngược** với cách viết phép trừ.',
      },
      {
        task: 'Ngày đầu tháng',
        sqlite: "date(d, 'start of month')",
        oracle: "TRUNC(d, 'MM')",
        sqlserver: 'DATEFROMPARTS(YEAR(d), MONTH(d), 1)',
      },
      {
        task: 'Ngày cuối tháng (chốt số liệu)',
        sqlite: "date(d, 'start of month', '+1 month', '-1 day')",
        oracle: 'LAST_DAY(d)',
        sqlserver: 'EOMONTH(d)',
      },
      {
        task: 'Nhóm theo tháng (YYYY-MM)',
        sqlite: "strftime('%Y-%m', d)",
        oracle: "TO_CHAR(d, 'YYYY-MM')",
        sqlserver: 'CONVERT(char(7), d, 120)',
        note: 'SQL Server có `FORMAT(d, \'yyyy-MM\')` nhưng chạy chậm trên bảng lớn.',
      },
      {
        task: 'Lấy năm',
        sqlite: "strftime('%Y', d)",
        oracle: 'EXTRACT(YEAR FROM d)',
        sqlserver: 'YEAR(d)',
        note: 'SQLite trả về chuỗi `\'2025\'`, hai hệ còn lại trả về số.',
      },
    ],
  },
  {
    id: 'so-dong',
    title: 'Lấy N dòng đầu, phân trang',
    rows: [
      {
        task: '10 dòng đầu',
        sqlite: 'ORDER BY … LIMIT 10',
        oracle: 'ORDER BY … FETCH FIRST 10 ROWS ONLY',
        sqlserver: 'SELECT TOP 10 … ORDER BY …',
        note: 'Oracle 11g trở về trước không có `FETCH FIRST`, phải dùng `ROWNUM` (xem mục Bẫy).',
      },
      {
        task: 'Bỏ 20 dòng, lấy 10 dòng tiếp',
        sqlite: 'LIMIT 10 OFFSET 20',
        oracle: 'OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY',
        sqlserver: 'ORDER BY … OFFSET 20 ROWS FETCH NEXT 10 ROWS ONLY',
        note: 'SQL Server bắt buộc có `ORDER BY` khi dùng `OFFSET`.',
      },
    ],
  },
  {
    id: 'null-chuoi',
    title: 'NULL và chuỗi: tên, CIF, số tài khoản',
    rows: [
      {
        task: 'Thay NULL bằng giá trị khác',
        sqlite: 'COALESCE(x, 0)',
        oracle: 'NVL(x, 0)  -- hoặc COALESCE',
        sqlserver: 'ISNULL(x, 0)  -- hoặc COALESCE',
        note: '`COALESCE` chạy được trên cả ba hệ, nên ưu tiên dùng.',
      },
      {
        task: 'Nối chuỗi',
        sqlite: "a || ' - ' || b",
        oracle: "a || ' - ' || b",
        sqlserver: "CONCAT(a, ' - ', b)",
        note: 'Cách xử lý NULL khác nhau, xem mục Bẫy.',
      },
      {
        task: 'Cắt chuỗi',
        sqlite: 'substr(s, 1, 3)',
        oracle: 'SUBSTR(s, 1, 3)',
        sqlserver: 'SUBSTRING(s, 1, 3)',
      },
      {
        task: 'Độ dài chuỗi',
        sqlite: 'length(s)',
        oracle: 'LENGTH(s)',
        sqlserver: 'LEN(s)',
        note: '`LEN` của SQL Server **không đếm** khoảng trắng cuối chuỗi.',
      },
      {
        task: 'Bỏ khoảng trắng hai đầu',
        sqlite: 'trim(s)',
        oracle: 'TRIM(s)',
        sqlserver: 'TRIM(s)  -- bản cũ: LTRIM(RTRIM(s))',
        note: '`TRIM` có từ SQL Server 2017.',
      },
      {
        task: 'Tìm vị trí ký tự',
        sqlite: "instr(s, '-')",
        oracle: "INSTR(s, '-')",
        sqlserver: "CHARINDEX('-', s)",
        note: 'SQL Server: tham số **ngược** thứ tự.',
      },
      {
        task: 'Đổi chuỗi sang số',
        sqlite: 'CAST(s AS INTEGER)',
        oracle: 'TO_NUMBER(s)',
        sqlserver: 'TRY_CAST(s AS INT)',
        note: 'SQLite trả về 0 khi chuỗi không phải số; Oracle báo lỗi; `TRY_CAST` của SQL Server trả về NULL.',
      },
    ],
  },
  {
    id: 'so-tien',
    title: 'Số tiền, tỷ lệ, điều kiện',
    rows: [
      {
        task: 'Tính tỷ lệ phần trăm',
        sqlite: '100.0 * a / b',
        oracle: '100 * a / b',
        sqlserver: '100.0 * a / b',
        note: 'SQLite và SQL Server chia hai số nguyên sẽ **mất phần thập phân** (5/2 = 2). Oracle thì không.',
      },
      {
        task: 'Tránh lỗi chia cho 0',
        sqlite: 'a / NULLIF(b, 0)',
        oracle: 'a / NULLIF(b, 0)',
        sqlserver: 'a / NULLIF(b, 0)',
        note: 'Giống nhau trên cả ba hệ. Oracle và SQL Server **báo lỗi** khi chia cho 0, SQLite thì trả NULL.',
      },
      {
        task: 'Làm tròn',
        sqlite: 'ROUND(x, 2)',
        oracle: 'ROUND(x, 2)',
        sqlserver: 'ROUND(x, 2)',
      },
      {
        task: 'Kiểu dữ liệu cho số tiền',
        sqlite: 'NUMERIC',
        oracle: 'NUMBER(18,2)',
        sqlserver: 'DECIMAL(18,2)',
        note: 'Không dùng `FLOAT` / `REAL` cho tiền vì sai số làm tròn.',
      },
      {
        task: 'Rẽ nhánh theo điều kiện',
        sqlite: "CASE WHEN … THEN … ELSE … END",
        oracle: "CASE WHEN … THEN … ELSE … END",
        sqlserver: "CASE WHEN … THEN … ELSE … END",
        note: 'Giống nhau. Script cũ của Oracle hay dùng `DECODE(x, giá_trị, kết_quả, mặc_định)`, nên biết để đọc hiểu.',
      },
    ],
  },
  {
    id: 'cau-truc',
    title: 'Cấu trúc câu lệnh',
    rows: [
      {
        task: 'SELECT không cần bảng',
        sqlite: 'SELECT 1 + 1',
        oracle: 'SELECT 1 + 1 FROM DUAL',
        sqlserver: 'SELECT 1 + 1',
      },
      {
        task: 'Bí danh bảng',
        sqlite: 'FROM LOANS AS l',
        oracle: 'FROM loans l',
        sqlserver: 'FROM loans AS l',
        note: 'Oracle **không** cho viết `AS` trước bí danh bảng.',
      },
      {
        task: 'Dùng bí danh cột trong GROUP BY',
        sqlite: 'GROUP BY thang',
        oracle: "GROUP BY TO_CHAR(d, 'YYYY-MM')",
        sqlserver: 'GROUP BY CONVERT(char(7), d, 120)',
        note: 'SQLite cho phép, nhưng Oracle (trước bản 23ai) và SQL Server bắt buộc **lặp lại biểu thức**.',
      },
      {
        task: 'Tên cột có dấu cách',
        sqlite: 'AS "Số dư"',
        oracle: 'AS "Số dư"',
        sqlserver: 'AS [Số dư]',
      },
      {
        task: 'Bảng nằm trong schema khác',
        sqlite: 'LOANS',
        oracle: 'DWH.FACT_LOAN',
        sqlserver: 'dwh.fact_loan',
        note: 'Tên minh họa. Tên bảng thật xem trong tài liệu mô tả dữ liệu (data dictionary) của đơn vị.',
      },
      {
        task: 'CTE (WITH)',
        sqlite: 'WITH x AS (…) SELECT …',
        oracle: 'WITH x AS (…) SELECT …',
        sqlserver: ';WITH x AS (…) SELECT …',
        note: 'SQL Server: nếu câu lệnh trước chưa kết thúc bằng `;` thì phải thêm `;` trước `WITH`.',
      },
      {
        task: 'Window function',
        sqlite: 'ROW_NUMBER() OVER (PARTITION BY … ORDER BY …)',
        oracle: 'ROW_NUMBER() OVER (PARTITION BY … ORDER BY …)',
        sqlserver: 'ROW_NUMBER() OVER (PARTITION BY … ORDER BY …)',
        note: 'Giống nhau: phần học ở Level 05 dùng được ngay.',
      },
    ],
  },
]

export interface WorkExample {
  id: string
  title: string
  context: string
  sqlite: string
  oracle: string
  sqlserver: string
  /** Những chỗ đã đổi khi chuyển sang Oracle / SQL Server. */
  changes: string[]
}

export const WORK_EXAMPLES: WorkExample[] = [
  {
    id: 'dpd',
    title: 'Khoản vay quá hạn trên 30 ngày',
    context: 'Danh sách 10 khoản vay có số ngày quá hạn (DPD) lớn nhất tại ngày báo cáo, phục vụ nhắc nợ.',
    sqlite: `SELECT loan_no, next_due_date,
       CAST(julianday('2025-12-31') - julianday(next_due_date) AS INTEGER) AS dpd,
       outstanding_balance
FROM LOANS
WHERE status IN ('ACTIVE', 'OVERDUE')
  AND julianday('2025-12-31') - julianday(next_due_date) > 30
ORDER BY dpd DESC
LIMIT 10;`,
    oracle: `SELECT loan_no, next_due_date,
       TRUNC(SYSDATE) - TRUNC(next_due_date) AS dpd,
       outstanding_balance
FROM loans
WHERE status IN ('ACTIVE', 'OVERDUE')
  AND TRUNC(SYSDATE) - TRUNC(next_due_date) > 30
ORDER BY dpd DESC
FETCH FIRST 10 ROWS ONLY;`,
    sqlserver: `SELECT TOP 10 loan_no, next_due_date,
       DATEDIFF(day, next_due_date, CAST(GETDATE() AS DATE)) AS dpd,
       outstanding_balance
FROM loans
WHERE status IN ('ACTIVE', 'OVERDUE')
  AND DATEDIFF(day, next_due_date, CAST(GETDATE() AS DATE)) > 30
ORDER BY dpd DESC;`,
    changes: [
      "Ngày báo cáo: `'2025-12-31'` → `TRUNC(SYSDATE)` / `CAST(GETDATE() AS DATE)`. Muốn chạy lại theo ngày chốt cũ thì dùng `DATE '2025-12-31'` / `'20251231'`.",
      'Tính DPD: `julianday(a) - julianday(b)` → `a - b` / `DATEDIFF(day, b, a)`.',
      '`LIMIT 10` → `FETCH FIRST 10 ROWS ONLY` / `TOP 10`.',
    ],
  },
  {
    id: 'ty-le-loi',
    title: 'Tỷ lệ giao dịch lỗi theo kênh trong tháng',
    context: 'Báo cáo kiểm soát: kênh nào có tỷ lệ giao dịch thất bại cao nhất trong tháng 12/2025.',
    sqlite: `SELECT channel,
       COUNT(*) AS so_gd,
       SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) AS so_gd_loi,
       ROUND(100.0 * SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) / COUNT(*), 2) AS ty_le_loi_pct
FROM TRANSACTIONS
WHERE txn_time >= '2025-12-01' AND txn_time < '2026-01-01'
GROUP BY channel
ORDER BY ty_le_loi_pct DESC;`,
    oracle: `SELECT channel,
       COUNT(*) AS so_gd,
       SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) AS so_gd_loi,
       ROUND(100 * SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) / COUNT(*), 2) AS ty_le_loi_pct
FROM transactions
WHERE txn_time >= DATE '2025-12-01' AND txn_time < DATE '2026-01-01'
GROUP BY channel
ORDER BY ty_le_loi_pct DESC;`,
    sqlserver: `SELECT channel,
       COUNT(*) AS so_gd,
       SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) AS so_gd_loi,
       ROUND(100.0 * SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) / COUNT(*), 2) AS ty_le_loi_pct
FROM transactions
WHERE txn_time >= '20251201' AND txn_time < '20260101'
GROUP BY channel
ORDER BY ty_le_loi_pct DESC;`,
    changes: [
      'Lọc tháng bằng khoảng `>= ngày đầu` và `< ngày đầu tháng sau`: đúng cả khi cột có giờ phút giây.',
      "Ngày cố định: `DATE '2025-12-01'` (Oracle), `'20251201'` (SQL Server).",
      'SQL Server giữ `100.0` để không bị chia số nguyên; Oracle viết `100` cũng được.',
    ],
  },
  {
    id: 'theo-thang',
    title: 'Doanh số giao dịch thành công theo tháng',
    context: 'Số lượng và tổng giá trị giao dịch thành công từng tháng trong nửa cuối năm 2025.',
    sqlite: `SELECT strftime('%Y-%m', txn_time) AS thang,
       COUNT(*) AS so_gd,
       SUM(amount) AS tong_tien
FROM TRANSACTIONS
WHERE status = 'SUCCESS'
  AND txn_time >= '2025-07-01' AND txn_time < '2026-01-01'
GROUP BY strftime('%Y-%m', txn_time)
ORDER BY thang;`,
    oracle: `SELECT TO_CHAR(txn_time, 'YYYY-MM') AS thang,
       COUNT(*) AS so_gd,
       SUM(amount) AS tong_tien
FROM transactions
WHERE status = 'SUCCESS'
  AND txn_time >= DATE '2025-07-01' AND txn_time < DATE '2026-01-01'
GROUP BY TO_CHAR(txn_time, 'YYYY-MM')
ORDER BY thang;`,
    sqlserver: `SELECT CONVERT(char(7), txn_time, 120) AS thang,
       COUNT(*) AS so_gd,
       SUM(amount) AS tong_tien
FROM transactions
WHERE status = 'SUCCESS'
  AND txn_time >= '20250701' AND txn_time < '20260101'
GROUP BY CONVERT(char(7), txn_time, 120)
ORDER BY thang;`,
    changes: [
      "Định dạng tháng: `strftime('%Y-%m', …)` → `TO_CHAR(…, 'YYYY-MM')` / `CONVERT(char(7), …, 120)`.",
      '`GROUP BY` lặp lại nguyên biểu thức thay vì dùng bí danh `thang`: bắt buộc với Oracle và SQL Server.',
    ],
  },
  {
    id: 'thieu-email',
    title: 'Khách hàng thiếu email',
    context: 'Rà soát chất lượng dữ liệu KYC: khách hàng chưa có email (NULL) hoặc email để trống.',
    sqlite: `SELECT cif_no, full_name, phone_masked
FROM CUSTOMERS
WHERE email IS NULL OR TRIM(email) = ''
ORDER BY cif_no
LIMIT 20;`,
    oracle: `SELECT cif_no, full_name, phone_masked
FROM customers
WHERE TRIM(email) IS NULL
ORDER BY cif_no
FETCH FIRST 20 ROWS ONLY;`,
    sqlserver: `SELECT TOP 20 cif_no, full_name, phone_masked
FROM customers
WHERE email IS NULL OR LTRIM(RTRIM(email)) = ''
ORDER BY cif_no;`,
    changes: [
      "Oracle coi chuỗi rỗng là NULL, nên `TRIM(email) IS NULL` bắt được cả hai trường hợp. Viết `= ''` trong Oracle sẽ **không ra dòng nào**.",
      '`LTRIM(RTRIM(…))` chạy được cả trên SQL Server bản cũ (trước 2017).',
    ],
  },
]

export interface Pitfall {
  title: string
  body: string
  /** Hệ quản trị liên quan; để trống nghĩa là áp dụng chung. */
  dbms?: Dbms[]
}

export const PITFALLS: Pitfall[] = [
  {
    title: 'Chuỗi rỗng trong Oracle là NULL',
    body: "`WHERE email = ''` không bao giờ trả về dòng nào. Dùng `WHERE email IS NULL`, hoặc `TRIM(email) IS NULL` để bắt cả chuỗi chỉ có dấu cách.",
    dbms: ['oracle'],
  },
  {
    title: 'Nối chuỗi với NULL cho kết quả khác nhau',
    body: "`'TK' || NULL` ra `'TK'` trong Oracle, nhưng ra NULL trong SQLite. Trong SQL Server, `'TK' + NULL` ra NULL còn `CONCAT('TK', NULL)` ra `'TK'`. Khi ghép họ tên, địa chỉ, nên bọc từng phần bằng `COALESCE(x, '')`.",
    dbms: ['oracle', 'sqlserver'],
  },
  {
    title: 'Chia hai số nguyên bị mất phần thập phân',
    body: 'Trong SQL Server (và SQLite), `5 / 2 = 2`. Tỷ lệ nợ xấu, tỷ lệ giao dịch lỗi tính ra 0% là dấu hiệu điển hình. Nhân với `100.0` hoặc `1.0` trước khi chia.',
    dbms: ['sqlserver'],
  },
  {
    title: 'Cột ngày có cả giờ phút giây',
    body: "Cột `DATE` của Oracle và `datetime` của SQL Server lưu cả giờ. `WHERE txn_date = DATE '2025-12-31'` chỉ bắt giao dịch lúc 00:00:00. Luôn lọc bằng khoảng: `>= ngày` và `< ngày hôm sau`. Tránh bọc cột trong `TRUNC()` / `CAST()` ở `WHERE` vì trên bảng lớn sẽ không dùng được index.",
    dbms: ['oracle', 'sqlserver'],
  },
  {
    title: 'So sánh ngày với chuỗi tùy cài đặt của phiên làm việc',
    body: "Oracle: `WHERE d >= '01-DEC-25'` phụ thuộc `NLS_DATE_FORMAT`, máy này chạy được máy khác báo lỗi. Dùng `DATE '2025-12-01'` hoặc `TO_DATE(…)`. SQL Server: với kiểu `datetime`, `'2025-12-01'` có thể bị hiểu thành ngày 12 tháng 1 tùy ngôn ngữ đăng nhập. Dùng `'20251201'`.",
    dbms: ['oracle', 'sqlserver'],
  },
  {
    title: 'ROWNUM được gán trước ORDER BY',
    body: '`SELECT … WHERE ROWNUM <= 10 ORDER BY amount DESC` lấy 10 dòng **bất kỳ** rồi mới sắp xếp, không phải 10 giao dịch lớn nhất. Dùng `FETCH FIRST 10 ROWS ONLY` (Oracle 12c+), hoặc sắp xếp trong truy vấn con rồi mới lọc `ROWNUM` ở ngoài.',
    dbms: ['oracle'],
  },
  {
    title: 'Chữ hoa, chữ thường',
    body: "Oracle phân biệt hoa thường cả với `=` và `LIKE`: `'nguyen van a'` khác `'NGUYEN VAN A'`. SQL Server thường **không** phân biệt (tùy collation). Khi tra cứu tên khách hàng, dùng `UPPER(TRIM(full_name)) = UPPER(TRIM(:ten))`. Lưu ý: `UPPER` của SQLite không đổi được chữ có dấu tiếng Việt, Oracle và SQL Server thì đổi được.",
    dbms: ['oracle', 'sqlserver'],
  },
  {
    title: 'Mã số có số 0 ở đầu',
    body: "Số tài khoản, CIF, số giấy tờ là **chuỗi**, không phải số. `WHERE cif_no = 123` khiến hệ thống tự đổi kiểu: có thể sai kết quả, báo lỗi, hoặc bỏ qua index và chạy rất chậm. Luôn viết `WHERE cif_no = '00123'`.",
  },
  {
    title: 'Cộng tháng vào ngày cuối tháng',
    body: "31/01 + 1 tháng: SQLite ra 03/03, Oracle `ADD_MONTHS` và SQL Server `DATEADD` ra 28/02. Khi đối chiếu lịch trả nợ giữa các hệ thống, kiểm tra kỹ các kỳ rơi vào cuối tháng.",
  },
  {
    title: 'Bí danh cột trong GROUP BY',
    body: 'SQLite chấp nhận `GROUP BY thang`, Oracle (trước 23ai) và SQL Server báo lỗi "invalid identifier" / "Invalid column name". Lặp lại nguyên biểu thức trong `GROUP BY`. `ORDER BY` thì dùng bí danh được.',
    dbms: ['oracle', 'sqlserver'],
  },
  {
    title: 'Chia cho 0 làm hỏng cả báo cáo',
    body: 'SQLite trả NULL khi chia cho 0, nhưng Oracle và SQL Server **báo lỗi và dừng cả câu lệnh**. Chi nhánh mới chưa có giao dịch là đủ để báo cáo không chạy. Dùng `a / NULLIF(b, 0)`.',
    dbms: ['oracle', 'sqlserver'],
  },
]

export interface PracticeTopic {
  title: string
  points: string[]
}

export const PRACTICES: PracticeTopic[] = [
  {
    title: 'Quyền truy cập',
    points: [
      'Nhân viên nghiệp vụ thường chỉ có quyền **SELECT**, trên kho dữ liệu (DWH), view báo cáo hoặc bản sao, không truy cập thẳng core banking.',
      'Các bài INSERT / UPDATE / DELETE trong khóa học giúp hiểu nguyên lý và **đọc được script** do IT gửi, không phải để tự chạy trên hệ thống thật.',
      '`GRANT` / `REVOKE` do DBA thực hiện. Cần thêm quyền thì làm theo quy trình xin cấp quyền của đơn vị.',
    ],
  },
  {
    title: 'COMMIT và chế độ tự lưu (auto-commit)',
    points: [
      '**SQL Developer (Oracle)** mặc định không tự lưu: lệnh sửa dữ liệu chưa có hiệu lực cho tới khi `COMMIT`. Quên `COMMIT` hoặc `ROLLBACK` thì dòng dữ liệu bị khóa, người khác không sửa được.',
      '**SSMS (SQL Server)** mặc định tự lưu ngay sau mỗi câu lệnh: `UPDATE` thiếu `WHERE` là không hoàn tác được. Nếu bắt buộc phải sửa dữ liệu, mở đầu bằng `BEGIN TRAN`, kiểm tra rồi mới `COMMIT`.',
      'DBeaver và nhiều công cụ khác cũng mặc định tự lưu. Kiểm tra biểu tượng auto-commit trên thanh công cụ trước khi chạy.',
      'Oracle: lệnh `CREATE`, `ALTER`, `DROP`, `TRUNCATE` tự động `COMMIT` mọi thay đổi đang chờ trước đó.',
    ],
  },
  {
    title: 'Dữ liệu lớn',
    points: [
      'Bảng giao dịch thật có thể tới hàng trăm triệu dòng, BANK_DEMO chỉ có 10.000.',
      'Luôn lọc theo **khoảng ngày** và **đơn vị / chi nhánh**. Chạy thử với một kỳ ngắn (1 ngày, 1 tuần) trước khi chạy cả năm.',
      'Không dùng `SELECT *` trên bảng lớn; chỉ lấy cột cần thiết.',
      'Tránh chạy câu nặng vào giờ cao điểm hoặc giờ chạy batch cuối ngày. Câu chạy quá lâu thì hủy và nhờ IT xem lại, đừng chạy lặp lại nhiều lần.',
    ],
  },
  {
    title: 'Tên bảng và cột',
    points: [
      'Dữ liệu thật có tiền tố schema (vd. `DWH.FACT_TXN`), tên cột thường viết tắt, có bảng lịch sử theo ngày (snapshot).',
      'Xin **tài liệu mô tả dữ liệu** (data dictionary) và hỏi rõ: bảng nào là số liệu chốt cuối ngày, bảng nào là số liệu trong ngày.',
      'BANK_DEMO chỉ mô phỏng cấu trúc tiêu biểu, tên bảng và cột không giống hệ thống của đơn vị.',
    ],
  },
  {
    title: 'Stored procedure, PL/SQL, T-SQL',
    points: [
      'Khóa học không dạy viết thủ tục. Mục tiêu là **đọc hiểu** logic lọc, nhóm, tính toán khi nhận script báo cáo từ IT.',
      'Khi đọc script: tìm `WHERE` (lọc đối tượng nào), `JOIN` (lấy thêm thông tin gì), `GROUP BY` (tổng hợp theo gì), và các ngày cố định được viết sẵn.',
    ],
  },
  {
    title: 'Bảo mật dữ liệu khách hàng',
    points: [
      'Dữ liệu thật chứa thông tin cá nhân. Chỉ truy vấn trong phạm vi công việc được giao.',
      'Không xuất file ra ngoài hệ thống được phép, không gửi kết quả qua kênh chat cá nhân.',
      'Khi chia sẻ kết quả trong nhóm học, **che** số điện thoại, số giấy tờ, số tài khoản như cách BANK_DEMO đã làm.',
    ],
  },
]

export const CHECKLIST: string[] = [
  'Đã biết mình đang kết nối vào môi trường nào: báo cáo, kiểm thử hay hệ thống thật?',
  'Đã đổi `LIMIT`, hàm ngày giờ, `NVL` / `ISNULL` sang đúng hệ quản trị đang dùng?',
  'Câu lệnh có lọc theo khoảng ngày và chi nhánh / đơn vị chưa?',
  'Lọc ngày bằng khoảng `>=` và `<`, không so sánh bằng `=` với cột có giờ?',
  'Phép chia đã dùng `100.0` và `NULLIF(…, 0)` chưa?',
  'Nếu là lệnh sửa dữ liệu: đã chạy `SELECT` với cùng điều kiện `WHERE` để xem trước, và có được phép chạy không?',
  'Kết quả có thông tin cá nhân của khách hàng không? Đã che trước khi gửi đi chưa?',
]
