import type { Lesson } from '@/types'
import { C, CODE, DIAGRAM, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch24'

const lesson: Lesson = {
  id,
  objectives: [
    'Nhận biết dữ liệu nhạy cảm trong database ngân hàng và vì sao phải bảo vệ.',
    'Hiểu nguyên tắc quyền tối thiểu (least privilege), user, role và các lệnh `GRANT` / `REVOKE`.',
    'Dùng `VIEW` và các hàm chuỗi để chỉ chia sẻ những cột cần thiết, đã che dữ liệu (data masking).',
    'Hiểu SQL injection là gì và vì sao ứng dụng phải dùng truy vấn có tham số (parameterized query).',
  ],
  scenario: [
    'Phòng Quản trị rủi ro đề nghị cấp cho cán bộ chi nhánh quyền xem báo cáo số dư tài khoản. Nếu cấp quyền đọc thẳng bảng ACCOUNTS và CUSTOMERS, cán bộ sẽ thấy cả số tài khoản đầy đủ, số giấy tờ, email, thu nhập của mọi khách hàng – nhiều hơn rất nhiều so với nhu cầu công việc.',
    'Chương này giúp bạn trả lời: nên cấp quyền gì, chia sẻ dữ liệu qua đâu, và che những cột nào – để người dùng làm được việc của mình nhưng không thấy dữ liệu không cần thiết.',
  ],
  concepts: [
    H('Dữ liệu nào là nhạy cảm?'),
    T(
      ['Nhóm', 'Ví dụ trong BANK_DEMO', 'Rủi ro nếu lộ'],
      [
        ['Định danh cá nhân', '`full_name`, `id_number_masked`, `phone_masked`, `email`, `date_of_birth`', 'Mạo danh, lừa đảo, vi phạm quy định bảo vệ dữ liệu cá nhân'],
        ['Tài chính', '`balance`, `monthly_income`, `outstanding_balance`', 'Lộ thông tin tài chính khách hàng, mất uy tín'],
        ['Định danh tài khoản', '`account_no`, `cif_no`', 'Bị dùng để giả mạo giao dịch, tấn công phi kỹ thuật'],
      ],
    ),
    C('info', 'Trong BANK_DEMO, số điện thoại và số giấy tờ **đã được che sẵn** (ví dụ `09******27`), email dùng tên miền `@example.com`. Ở hệ thống thật, các cột này thường lưu đầy đủ – vì vậy càng phải kiểm soát ai được xem.', 'Dữ liệu giả lập đã che sẵn'),
    H('Quyền tối thiểu: user, role, privilege'),
    L([
      '**User** (người dùng database): một tài khoản đăng nhập, ví dụ của một cán bộ hoặc một ứng dụng.',
      '**Privilege** (quyền): được làm gì trên đối tượng nào – `SELECT` trên một bảng/view, `INSERT`, `UPDATE`, `DELETE`…',
      '**Role** (vai trò): nhóm quyền đặt tên theo chức danh, ví dụ `bao_cao_chi_nhanh`. Cấp quyền cho role, rồi gán role cho user – dễ quản lý hơn cấp từng người.',
      '**Least privilege** (quyền tối thiểu): chỉ cấp **đúng quyền cần cho công việc**, không hơn. Cán bộ làm báo cáo chỉ cần đọc; không cần sửa, xóa.',
    ]),
    CODE(
      `-- Cú pháp chung (PostgreSQL / SQL Server / Oracle) – SQLite KHÔNG hỗ trợ
CREATE ROLE bao_cao_chi_nhanh;
GRANT SELECT ON V_ACCOUNT_SUMMARY TO bao_cao_chi_nhanh;   -- chỉ đọc view đã che
REVOKE ALL ON ACCOUNTS FROM bao_cao_chi_nhanh;          -- không đọc thẳng bảng gốc
GRANT bao_cao_chi_nhanh TO user_nguyen_van_a;`,
      'Cấp quyền theo vai trò (minh họa, không chạy được trên SQLite)',
      false,
    ),
    H('VIEW và che dữ liệu'),
    P('**VIEW** là một câu SELECT được lưu lại với một cái tên, dùng như một bảng "ảo". Thay vì cấp quyền trên bảng gốc, ta tạo VIEW chỉ gồm các cột cần thiết – đã che phần nhạy cảm – rồi cấp quyền trên VIEW.'),
    DIAGRAM(
      `Bảng ACCOUNTS (đầy đủ)                 VIEW V_ACCOUNT_SUMMARY (đã che)
account_no  customer_id  balance  …     so_tk_che    account_type  balance
TK00000017  13           4630000        TK****0017   CURRENT       4630000
     │                                        ▲
     └──── chỉ DBA / hệ thống lõi ────        └── cán bộ báo cáo được GRANT SELECT`,
      'Chia sẻ qua VIEW thay vì bảng gốc',
    ),
    L([
      'Che số tài khoản, giữ 4 số cuối: `\'TK****\' || SUBSTR(account_no, -4)`.',
      'Che email, giữ 2 ký tự đầu và tên miền: `SUBSTR(email, 1, 2) || \'***\' || SUBSTR(email, INSTR(email, \'@\'))`.',
      'Bỏ hẳn cột không cần: báo cáo số dư không cần `customer_id`, `monthly_income`.',
    ]),
    H('SQL injection'),
    P('SQL injection xảy ra khi ứng dụng **ghép chuỗi** dữ liệu người dùng nhập vào câu SQL. Kẻ xấu nhập một đoạn có dấu nháy và điều kiện luôn đúng, làm câu SQL đổi ý nghĩa.'),
    DIAGRAM(
      `Ứng dụng ghép chuỗi:  "SELECT … WHERE cif_no = '" + o_nhap + "'"
Người dùng nhập:       ' OR '1'='1
Câu SQL thực tế:       SELECT … WHERE cif_no = '' OR '1'='1'
                                                  └── luôn đúng → lộ toàn bộ khách hàng`,
      'Cơ chế của SQL injection',
    ),
    P('Cách phòng chống chuẩn là **truy vấn có tham số** (parameterized query / prepared statement): câu SQL viết sẵn với chỗ trống `?`, dữ liệu người dùng được gửi **riêng**, database luôn coi nó là giá trị, không bao giờ là một phần câu lệnh.'),
    CODE(
      `-- Ứng dụng gửi câu lệnh có tham số
SELECT cif_no, full_name, segment
FROM CUSTOMERS
WHERE cif_no = ?;          -- tham số được gửi riêng: "' OR '1'='1"
-- Database tìm khách hàng có cif_no đúng bằng chuỗi đó → 0 dòng, không lộ dữ liệu`,
      'Truy vấn có tham số (minh họa)',
      false,
    ),
    C('bank', 'Các nguyên tắc trong chương là kiến thức nền tảng, **không** phải quy trình chính thức của ngân hàng nào. Việc phân loại dữ liệu, cấp quyền, che dữ liệu và lưu nhật ký truy cập trên thực tế phải tuân thủ quy định pháp luật về bảo vệ dữ liệu cá nhân và chính sách an toàn thông tin được phê duyệt của tổ chức.', 'Lưu ý'),
    C('warning', 'Không bao giờ đưa dữ liệu khách hàng thật hoặc dữ liệu nội bộ vào công cụ bên ngoài (chatbot, trang chuyển đổi định dạng, file chia sẻ công khai) – kể cả khi chỉ để "thử nhanh một câu SQL".', 'Thói quen an toàn'),
  ],
  syntax: {
    code: `-- Tạo VIEW chỉ gồm cột cần thiết, đã che dữ liệu
CREATE VIEW ten_view AS
SELECT 'TK****' || SUBSTR(account_no, -4) AS so_tk_che,
       cot_can_thiet
FROM bang_goc
WHERE dieu_kien;

-- Cấp / thu hồi quyền (không có trên SQLite)
GRANT SELECT ON ten_view TO ten_role;
REVOKE SELECT ON bang_goc FROM ten_role;`,
    parts: [
      { token: 'CREATE VIEW … AS SELECT …', explain: 'Lưu một câu SELECT thành bảng ảo. Dữ liệu không bị sao chép – mỗi lần đọc VIEW, câu SELECT chạy lại trên bảng gốc.' },
      { token: "SUBSTR(cot, -4)", explain: 'Lấy 4 ký tự cuối (số âm = đếm từ cuối chuỗi).' },
      { token: '||', explain: 'Nối chuỗi trong SQLite, PostgreSQL, Oracle (SQL Server dùng `+` hoặc CONCAT).' },
      { token: 'GRANT … TO', explain: 'Cấp quyền trên một đối tượng cho user/role.' },
      { token: 'REVOKE … FROM', explain: 'Thu hồi quyền đã cấp.' },
    ],
    note: 'DROP VIEW chỉ xóa VIEW, không ảnh hưởng dữ liệu trong bảng gốc.',
  },
  dialect: {
    sqlite: 'SQLite là database nhúng trong một file, **không có** user, role, GRANT, REVOKE – quyền truy cập do quyền đọc/ghi file và ứng dụng kiểm soát. SQLite hỗ trợ `CREATE VIEW` (chỉ đọc) và tham số `?` khi gọi từ ứng dụng.',
    others: [
      { dbms: 'PostgreSQL', note: 'Có ROLE, GRANT/REVOKE và Row-Level Security (lọc dòng theo người dùng).' },
      { dbms: 'SQL Server', note: 'Có Dynamic Data Masking: khai báo cách che ngay trên cột, người không có quyền UNMASK chỉ thấy dữ liệu đã che.' },
      { dbms: 'Oracle', note: 'Có Data Redaction và Virtual Private Database để che và lọc dữ liệu theo người dùng.' },
    ],
  },
  examples: [
    {
      title: 'Che số tài khoản và email khi xuất báo cáo',
      description: 'Giữ 4 số cuối của tài khoản và tên miền của email – đủ để đối chiếu, không lộ toàn bộ.',
      sql: `SELECT c.cif_no,
       SUBSTR(c.email, 1, 2) || '***' || SUBSTR(c.email, INSTR(c.email, '@')) AS email_che,
       'TK****' || SUBSTR(a.account_no, -4) AS so_tk_che,
       a.account_type,
       a.balance
FROM ACCOUNTS a
JOIN CUSTOMERS c ON c.customer_id = a.customer_id
WHERE a.status = 'ACTIVE'
ORDER BY a.balance DESC
LIMIT 10;`,
      explanation: '`kh000001@example.com` trở thành `kh***@example.com`, `TK00000017` trở thành `TK****0017`. Khách hàng không có email sẽ có `email_che` là NULL.',
    },
    {
      title: 'Tạo VIEW đã che để chia sẻ',
      description: 'VIEW chỉ gồm 4 cột cần cho báo cáo số dư, số tài khoản đã che, chỉ tài khoản đang hoạt động.',
      sql: `CREATE VIEW V_ACCOUNT_SUMMARY AS
SELECT 'TK****' || SUBSTR(account_no, -4) AS so_tk_che,
       account_type,
       currency,
       balance
FROM ACCOUNTS
WHERE status = 'ACTIVE';

SELECT account_type, COUNT(*) AS so_tk, SUM(balance) AS tong_so_du
FROM V_ACCOUNT_SUMMARY
WHERE currency = 'VND'
GROUP BY account_type;`,
      explanation: 'Người dùng VIEW làm được báo cáo tổng hợp nhưng không thấy số tài khoản đầy đủ, mã khách hàng hay thu nhập. Ví dụ chạy trên bản sao nên không tạo VIEW thật trong database của bạn.',
      mutates: true,
    },
    {
      title: 'Minh họa SQL injection: điều kiện luôn đúng',
      description: "Câu SQL mà ứng dụng ghép chuỗi tạo ra khi người dùng nhập `' OR '1'='1` vào ô tìm theo mã CIF.",
      sql: `SELECT COUNT(*) AS so_khach_hang_bi_lo
FROM CUSTOMERS
WHERE cif_no = '' OR '1'='1';`,
      explanation: "Lẽ ra không khách hàng nào có mã CIF rỗng, nhưng `OR '1'='1'` luôn đúng nên câu lệnh trả về cả **1.000** khách hàng. Với truy vấn có tham số, chuỗi `' OR '1'='1` chỉ là một giá trị cần tìm và kết quả là 0 dòng.",
    },
    {
      title: 'Cấp quyền theo vai trò (không chạy trên SQLite)',
      description: 'Kịch bản cấp quyền chỉ đọc VIEW đã che cho vai trò báo cáo chi nhánh, trên hệ quản trị có phân quyền như PostgreSQL.',
      sql: `CREATE ROLE bao_cao_chi_nhanh;
GRANT SELECT ON V_ACCOUNT_SUMMARY TO bao_cao_chi_nhanh;
REVOKE ALL ON ACCOUNTS FROM bao_cao_chi_nhanh;
GRANT bao_cao_chi_nhanh TO user_nguyen_van_a;`,
      explanation: 'Trên SQLite các lệnh này báo lỗi cú pháp vì SQLite không có hệ thống phân quyền. Bảng bên dưới là kết quả mong đợi trên PostgreSQL.',
      mutates: true,
      staticResult: { headers: ['Lệnh', 'Kết quả trên PostgreSQL'], rows: [['CREATE ROLE', 'CREATE ROLE'], ['GRANT SELECT …', 'GRANT'], ['REVOKE ALL …', 'REVOKE'], ['GRANT role TO user', 'GRANT ROLE']] },
    },
  ],
  guided: {
    intro: 'Xây dựng VIEW chia sẻ dữ liệu theo nguyên tắc quyền tối thiểu. Mở Playground để chạy nối tiếp các bước trên cùng database.',
    steps: [
      { instruction: 'Bước 1 – Liệt kê các cột của ACCOUNTS và đánh dấu cột nào báo cáo số dư thật sự cần.', sql: `SELECT name, type
FROM pragma_table_info('ACCOUNTS');`, explain: 'Báo cáo số dư cần loại tài khoản, loại tiền, số dư; số tài khoản chỉ cần dạng đã che để đối chiếu. `customer_id` và `interest_rate` không cần.' },
      { instruction: 'Bước 2 – Viết câu SELECT đã che và chạy thử trước khi tạo VIEW.', sql: `SELECT 'TK****' || SUBSTR(account_no, -4) AS so_tk_che,
       account_type, currency, balance
FROM ACCOUNTS
WHERE status = 'ACTIVE'
LIMIT 10;`, explain: 'Kiểm tra kết quả che đúng định dạng trước – VIEW chỉ là câu SELECT này được đặt tên.' },
      { instruction: 'Bước 3 – Tạo VIEW và dùng nó như một bảng.', sql: `CREATE VIEW V_ACCOUNT_SUMMARY AS
SELECT 'TK****' || SUBSTR(account_no, -4) AS so_tk_che,
       account_type, currency, balance
FROM ACCOUNTS
WHERE status = 'ACTIVE';

SELECT * FROM V_ACCOUNT_SUMMARY LIMIT 5;`, explain: 'Trong Playground, nếu chạy lại sẽ báo VIEW đã tồn tại – bấm "Khôi phục dữ liệu" hoặc chạy `DROP VIEW V_ACCOUNT_SUMMARY;` trước.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Che số tài khoản của khách hàng 13',
      prompt: "Lấy các tài khoản của khách hàng `customer_id = 13`, trả về `so_tk_che`, `account_type`, `balance`. Cột `so_tk_che` có dạng `'TK****'` nối với **4 ký tự cuối** của `account_no` (ví dụ `TK00000017` → `TK****0017`).",
      tables: ['ACCOUNTS'],
      hint: "`'TK****' || SUBSTR(account_no, -4) AS so_tk_che`",
      solution: `SELECT 'TK****' || SUBSTR(account_no, -4) AS so_tk_che,
       account_type,
       balance
FROM ACCOUNTS
WHERE customer_id = 13;`,
      explanation: 'Khách hàng 13 có 5 tài khoản. `SUBSTR(account_no, -4)` lấy 4 ký tự tính từ cuối chuỗi; `||` nối với tiền tố cố định. Hệ thống so sánh từng giá trị nên định dạng phải đúng chính xác.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Tạo VIEW chia sẻ số dư đã che',
      prompt: "Tạo VIEW tên `V_ACCOUNT_SUMMARY` gồm **đúng 4 cột theo thứ tự**: `so_tk_che` (dạng `TK****` + 4 số cuối của `account_no`), `account_type`, `currency`, `balance`, và **chỉ gồm tài khoản** `status = 'ACTIVE'`.",
      tables: ['ACCOUNTS'],
      hint: "`CREATE VIEW V_ACCOUNT_SUMMARY AS SELECT 'TK****' || SUBSTR(account_no, -4) AS so_tk_che, … FROM ACCOUNTS WHERE status = 'ACTIVE';`",
      solution: `CREATE VIEW V_ACCOUNT_SUMMARY AS
SELECT 'TK****' || SUBSTR(account_no, -4) AS so_tk_che,
       account_type,
       currency,
       balance
FROM ACCOUNTS
WHERE status = 'ACTIVE';`,
      explanation: 'Hệ thống kiểm tra VIEW: danh sách cột và thứ tự, số dòng (1.177 tài khoản đang hoạt động), tổng số dư và mọi số tài khoản đều đã che. VIEW không chứa `account_no` đầy đủ hay `customer_id` – đúng nguyên tắc chỉ chia sẻ dữ liệu cần thiết.',
      check: { mode: 'state', verifySql: "SELECT (SELECT GROUP_CONCAT(name, ',') FROM pragma_table_info('V_ACCOUNT_SUMMARY')) AS cot, COUNT(*) AS so_dong, SUM(balance) AS tong_so_du, SUM(so_tk_che LIKE 'TK****____') AS so_dong_da_che FROM V_ACCOUNT_SUMMARY" },
    },
    {
      difficulty: 'challenge',
      title: 'Thiết kế phân quyền cho vai trò báo cáo chi nhánh',
      prompt: "Viết kịch bản (cú pháp PostgreSQL) để: (1) tạo role `bao_cao_chi_nhanh`; (2) cho role này **chỉ đọc** VIEW `V_ACCOUNT_SUMMARY`; (3) đảm bảo role **không** có quyền nào trên bảng gốc `ACCOUNTS` và `CUSTOMERS`; (4) gán role cho user `user_tran_thi_b`. Sau đó giải thích ngắn gọn vì sao **không** cấp `SELECT` trên `ACCOUNTS`. (Bài tự luận – SQLite không chạy được GRANT/REVOKE.)",
      tables: ['ACCOUNTS', 'CUSTOMERS'],
      hint: 'Dùng `CREATE ROLE`, `GRANT SELECT ON … TO …`, `REVOKE ALL ON … FROM …`, `GRANT ten_role TO ten_user`. Nghĩ về nguyên tắc quyền tối thiểu.',
      solution: `CREATE ROLE bao_cao_chi_nhanh;

-- Chỉ đọc VIEW đã che
GRANT SELECT ON V_ACCOUNT_SUMMARY TO bao_cao_chi_nhanh;

-- Không có quyền trên bảng gốc
REVOKE ALL ON ACCOUNTS  FROM bao_cao_chi_nhanh;
REVOKE ALL ON CUSTOMERS FROM bao_cao_chi_nhanh;

-- Gán role cho người dùng
GRANT bao_cao_chi_nhanh TO user_tran_thi_b;

-- Giải thích: báo cáo số dư chỉ cần loại tài khoản, loại tiền, số dư và số tài khoản đã che.
-- Cấp SELECT trên ACCOUNTS sẽ để lộ số tài khoản đầy đủ và customer_id (từ đó liên kết tới
-- thông tin cá nhân) – vượt quá nhu cầu công việc, trái nguyên tắc quyền tối thiểu.`,
      explanation: 'Đối chiếu với đáp án: đủ 4 bước, quyền chỉ là SELECT (không INSERT/UPDATE/DELETE), cấp trên VIEW chứ không trên bảng, và cấp qua role thay vì cấp trực tiếp cho user – khi cán bộ chuyển công tác chỉ cần thu hồi role.',
      check: { mode: 'self' },
    },
  ]),
  mistakes: [
    {
      title: 'Chia sẻ bằng SELECT * trên bảng gốc',
      wrong: 'SELECT * FROM CUSTOMERS;',
      right: "SELECT cif_no, segment, status, city\nFROM CUSTOMERS\nLIMIT 20;",
      explain: '`SELECT *` kéo theo mọi cột, kể cả email, ngày sinh, thu nhập. Chỉ chọn các cột người nhận thực sự cần.',
    },
    {
      title: 'Ghép chuỗi dữ liệu người dùng vào câu SQL',
      explain: 'Trong ứng dụng, viết `"… WHERE cif_no = \'" + o_nhap + "\'"` là mở cửa cho SQL injection. Luôn dùng truy vấn có tham số (`WHERE cif_no = ?`) mà thư viện kết nối database cung cấp; không tự "lọc dấu nháy" bằng tay.',
    },
    {
      title: 'Che bằng cách cắt sai vị trí',
      wrong: "SELECT SUBSTR(account_no, 1, 4) || '****' AS so_tk_che FROM ACCOUNTS LIMIT 5;",
      right: "SELECT 'TK****' || SUBSTR(account_no, -4) AS so_tk_che FROM ACCOUNTS LIMIT 5;",
      explain: 'Bản sai giữ lại `TK00` – phần giống nhau ở mọi tài khoản – và che mất 4 số cuối dùng để đối chiếu. Phải giữ phần có ý nghĩa nhận diện (thường là 4 số cuối) và che phần còn lại.',
    },
  ],
  quiz: quizzes(id, [
    { question: 'Nguyên tắc quyền tối thiểu (least privilege) nghĩa là:', options: ['Cấp mọi quyền để tiện làm việc', 'Chỉ cấp đúng quyền cần cho công việc, không hơn', 'Không cấp quyền cho ai', 'Chỉ quản trị viên được đọc dữ liệu'], answer: 1, explanation: 'Giảm thiểu thiệt hại nếu tài khoản bị lạm dụng hoặc bị lộ.' },
    { question: 'Vì sao nên cấp quyền qua ROLE thay vì cho từng user?', options: ['Vì SQL bắt buộc', 'Dễ quản lý: thay đổi quyền một chỗ, gán/thu hồi role khi nhân sự thay đổi', 'Để chạy nhanh hơn', 'Để che dữ liệu'], answer: 1, explanation: 'Role gom quyền theo chức danh, tránh cấp quyền rời rạc.' },
    { question: 'Người dùng nhập `\' OR \'1\'=\'1` vào ô tìm kiếm và thấy toàn bộ khách hàng. Đây là:', options: ['Lỗi dữ liệu', 'SQL injection do ứng dụng ghép chuỗi vào câu SQL', 'Tính năng tìm kiếm nâng cao', 'Lỗi của SQLite'], answer: 1, explanation: 'Phòng chống bằng truy vấn có tham số.' },
    { question: 'VIEW giúp bảo mật dữ liệu vì:', options: ['VIEW mã hóa dữ liệu', 'Có thể cấp quyền trên VIEW chỉ gồm cột cần thiết, đã che, thay vì trên bảng gốc', 'VIEW sao lưu dữ liệu', 'VIEW chạy nhanh hơn bảng'], answer: 1, explanation: 'VIEW giới hạn những gì người dùng nhìn thấy.' },
    { question: 'Trên SQLite, lệnh `GRANT SELECT ON ACCOUNTS TO bao_cao;` sẽ:', options: ['Chạy bình thường', 'Báo lỗi vì SQLite không có hệ thống phân quyền user/role', 'Tạo user mới', 'Xóa bảng'], answer: 1, explanation: 'SQLite là database nhúng; quyền truy cập do file và ứng dụng kiểm soát.' },
  ]),
  summary: [
    'Nhận diện dữ liệu nhạy cảm: định danh cá nhân, tài chính, định danh tài khoản.',
    'Quyền tối thiểu: cấp đúng quyền cần, qua role, ưu tiên quyền đọc trên VIEW thay vì bảng gốc.',
    'VIEW + hàm chuỗi (SUBSTR, ||) để chỉ chia sẻ cột cần thiết đã che.',
    'Chống SQL injection bằng truy vấn có tham số; không đưa dữ liệu thật ra công cụ bên ngoài.',
  ],
  terms: [
    { term: 'Least privilege', meaning: 'Nguyên tắc quyền tối thiểu.' },
    { term: 'Role', meaning: 'Vai trò – nhóm quyền gán cho người dùng.' },
    { term: 'GRANT / REVOKE', meaning: 'Cấp / thu hồi quyền.' },
    { term: 'View', meaning: 'Bảng ảo – câu SELECT được lưu với một tên.' },
    { term: 'Data masking', meaning: 'Che dữ liệu – thay một phần bằng ký tự che.' },
    { term: 'SQL injection', meaning: 'Tấn công chèn mã SQL qua dữ liệu người dùng nhập.' },
    { term: 'Parameterized query', meaning: 'Truy vấn có tham số – dữ liệu gửi riêng, không ghép vào câu SQL.' },
  ],
}

export default lesson
