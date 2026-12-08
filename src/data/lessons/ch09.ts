import type { Lesson } from '@/types'
import { C, CODE, H, P, T, exercises, quizzes } from './_helpers'

const id = 'ch09'

const lesson: Lesson = {
  id,
  objectives: [
    'Nối chuỗi bằng toán tử `||`.',
    'Chuẩn hóa dữ liệu văn bản với `UPPER`, `LOWER`, `TRIM`.',
    'Đo và cắt chuỗi với `LENGTH`, `SUBSTR`, `INSTR`; thay thế bằng `REPLACE`.',
    'Ứng dụng hàm chuỗi để làm sạch tên khách hàng và **che (mask)** số tài khoản.',
  ],
  scenario: [
    'Khi đối chiếu danh sách khách hàng giữa hai hệ thống, bạn phát hiện cùng một người nhưng tên được nhập khác nhau: `"  Vũ Gia Bình "` (thừa khoảng trắng) và `"bùi hữu hùng"` (viết thường toàn bộ). So sánh `=` trực tiếp sẽ coi đây là các chuỗi khác nhau.',
    'Ngoài ra, khi gửi báo cáo cho đơn vị khác, số tài khoản cần được che bớt chỉ để lộ 4 số cuối. Cả hai việc đều giải quyết được bằng **hàm xử lý chuỗi**.',
  ],
  concepts: [
    H('Các hàm chuỗi thông dụng'),
    T(
      ['Hàm', 'Tác dụng', 'Ví dụ → kết quả'],
      [
        ["a || b", 'Nối chuỗi', "`'TK' || '001'` → `TK001`"],
        ['UPPER(s) / LOWER(s)', 'Chuyển chữ hoa / thường', "`UPPER('abc')` → `ABC`"],
        ['TRIM(s), LTRIM, RTRIM', 'Bỏ khoảng trắng hai đầu / bên trái / bên phải', "`TRIM('  An ')` → `An`"],
        ['LENGTH(s)', 'Số ký tự', "`LENGTH('TK00000001')` → 10"],
        ['SUBSTR(s, vi_tri, do_dai)', 'Cắt chuỗi con (vị trí bắt đầu từ 1; vị trí âm tính từ cuối)', "`SUBSTR('CIF000123', 4)` → `000123`"],
        ['INSTR(s, t)', 'Vị trí xuất hiện đầu tiên của t trong s (0 nếu không có)', "`INSTR('a@b.com', '@')` → 2"],
        ['REPLACE(s, cu, moi)', 'Thay thế mọi lần xuất hiện', "`REPLACE('0909-123', '-', '')` → `0909123`"],
      ],
    ),
    H('Làm sạch dữ liệu văn bản'),
    P('Dữ liệu nhập tay thường có khoảng trắng thừa và viết hoa/thường lẫn lộn. Trước khi so sánh hay tìm trùng, hãy chuẩn hóa: `UPPER(TRIM(full_name))`. Hàm có thể lồng nhau – hàm trong cùng chạy trước.'),
    CODE("SELECT customer_id,\n       '[' || full_name || ']'       AS ten_goc,\n       '[' || TRIM(full_name) || ']' AS ten_da_trim\nFROM CUSTOMERS\nWHERE full_name <> TRIM(full_name)\nLIMIT 5;", 'Tìm tên có khoảng trắng thừa'),
    C('warning', 'Trong SQLite, `UPPER/LOWER` mặc định **chỉ chuyển chữ Latin không dấu**. `UPPER(\'bùi hữu hùng\')` cho `BùI HữU HùNG` – các chữ có dấu không đổi. Hệ quản trị khác (SQL Server, Oracle, PostgreSQL) xử lý tiếng Việt tốt hơn. Vì vậy trong bài này, ta dùng UPPER chủ yếu để so sánh nhất quán.', 'Giới hạn với tiếng Việt có dấu'),
    H('Che dữ liệu (masking)'),
    P('**Masking** là thay một phần dữ liệu nhạy cảm bằng ký tự che như `*`, chỉ để lại phần đủ để nhận diện. Ví dụ số tài khoản `TK00000123` → `TK****0123`. Đây là kỹ thuật bảo vệ dữ liệu cơ bản khi chia sẻ báo cáo (Chương 24).'),
    C('bank', 'Trong BANK_DEMO, số giấy tờ (`id_number_masked`) và số điện thoại (`phone_masked`) đã được che sẵn để mô phỏng việc tối thiểu dữ liệu nhạy cảm.', 'Dữ liệu đã che'),
  ],
  syntax: {
    code: `SELECT chuoi1 || ' ' || chuoi2           AS noi_chuoi,
       UPPER(TRIM(cot))                  AS chuan_hoa,
       SUBSTR(cot, vi_tri_bat_dau, do_dai) AS cat_chuoi,
       REPLACE(cot, 'cu', 'moi')         AS thay_the,
       LENGTH(cot)                       AS do_dai
FROM ten_bang;`,
    parts: [
      { token: '||', explain: 'Toán tử nối chuỗi theo chuẩn SQL. Nối với NULL cho kết quả NULL.' },
      { token: 'TRIM / UPPER / LOWER', explain: 'Chuẩn hóa khoảng trắng và chữ hoa/thường.' },
      { token: 'SUBSTR(s, i, n)', explain: 'Lấy n ký tự từ vị trí i; bỏ n để lấy đến hết chuỗi.' },
      { token: 'REPLACE(s, a, b)', explain: 'Thay mọi chuỗi a trong s bằng b.' },
      { token: 'LENGTH(s)', explain: 'Đếm số ký tự.' },
    ],
    note: 'Hàm chuỗi có thể dùng trong SELECT, WHERE và ORDER BY.',
  },
  dialect: {
    sqlite: 'Nối chuỗi bằng `||`; có `SUBSTR`, `INSTR`, `TRIM`, `REPLACE`, `PRINTF`/`FORMAT`. UPPER/LOWER chỉ với ký tự ASCII.',
    others: [
      { dbms: 'SQL Server', note: 'Nối bằng `+` hoặc `CONCAT()`; `SUBSTRING()`, `LEN()` (bỏ khoảng trắng cuối), `CHARINDEX()` thay INSTR.' },
      { dbms: 'Oracle', note: 'Dùng `||` hoặc `CONCAT` (2 tham số); `SUBSTR`, `LENGTH`, `INSTR`. Nối với NULL **không** ra NULL vì Oracle coi NULL như chuỗi rỗng.' },
      { dbms: 'PostgreSQL', note: '`||` hoặc `CONCAT()` (bỏ qua NULL); `SUBSTRING`, `LENGTH`, `POSITION(t IN s)`.' },
    ],
  },
  examples: [
    {
      title: 'Ghép thông tin hiển thị cho tài khoản',
      description: 'Tạo dòng mô tả "TK00000001 - CURRENT (VND)".',
      sql: "SELECT account_no || ' - ' || account_type || ' (' || currency || ')' AS mo_ta\nFROM ACCOUNTS\nLIMIT 5;",
      explanation: '`||` ghép nhiều cột và chuỗi cố định thành một cột duy nhất.',
    },
    {
      title: 'Che số tài khoản trước khi chia sẻ',
      description: 'Giữ 2 ký tự đầu và 4 ký tự cuối, phần giữa thay bằng `****`.',
      sql: "SELECT account_no,\n       SUBSTR(account_no, 1, 2) || '****' || SUBSTR(account_no, -4) AS so_tk_che\nFROM ACCOUNTS\nLIMIT 5;",
      explanation: '`SUBSTR(account_no, -4)` lấy 4 ký tự cuối nhờ vị trí âm. Báo cáo vẫn đủ để đối chiếu nhưng hạn chế lộ thông tin.',
    },
    {
      title: 'Tách tên miền email',
      description: 'Lấy phần sau ký tự @ của email.',
      sql: "SELECT email,\n       SUBSTR(email, INSTR(email, '@') + 1) AS ten_mien\nFROM CUSTOMERS\nWHERE email IS NOT NULL\nLIMIT 5;",
      explanation: '`INSTR` tìm vị trí `@`, `SUBSTR` cắt từ ký tự kế tiếp đến hết. Mọi email trong BANK_DEMO là địa chỉ giả `example.com`.',
    },
  ],
  guided: {
    intro: 'Làm sạch tên khách hàng từng bước.',
    steps: [
      { instruction: 'Tìm các tên viết thường toàn bộ hoặc có khoảng trắng thừa.', sql: "SELECT customer_id, '[' || full_name || ']' AS ten\nFROM CUSTOMERS\nWHERE full_name = LOWER(full_name)\n   OR full_name <> TRIM(full_name);", explain: 'Đặt tên trong `[ ]` để nhìn rõ khoảng trắng hai đầu.' },
      { instruction: 'Bỏ khoảng trắng thừa và đo độ dài trước/sau.', sql: "SELECT customer_id,\n       LENGTH(full_name)       AS do_dai_goc,\n       LENGTH(TRIM(full_name)) AS do_dai_moi\nFROM CUSTOMERS\nWHERE full_name <> TRIM(full_name);", explain: 'Mỗi tên dư 3 ký tự khoảng trắng.' },
      { instruction: 'Tạo khóa so sánh chuẩn hóa.', sql: "SELECT customer_id, full_name,\n       UPPER(TRIM(full_name)) AS khoa_so_sanh\nFROM CUSTOMERS\nLIMIT 10;", explain: 'Khóa chuẩn hóa này sẽ được dùng để tìm hồ sơ trùng ở Chương 16.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Mã chi nhánh và tên',
      prompt: "Với mỗi chi nhánh, tạo một cột `nhan` theo dạng `HN001 - Chi nhánh Hoàn Kiếm` (branch_code, dấu cách, gạch ngang, dấu cách, branch_name).",
      tables: ['BRANCHES'],
      hint: "`branch_code || ' - ' || branch_name`.",
      solution: "SELECT branch_code || ' - ' || branch_name AS nhan\nFROM BRANCHES;",
      explanation: 'Phép nối chuỗi cơ bản với `||`.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Phần số của mã CIF',
      prompt: 'Hiển thị `cif_no` và cột `so_cif` là **phần số** của mã CIF (bỏ 3 ký tự `CIF` ở đầu), chuyển sang số nguyên. Chỉ lấy khách hàng có `customer_id <= 20`.',
      tables: ['CUSTOMERS'],
      hint: "`CAST(SUBSTR(cif_no, 4) AS INTEGER)`.",
      solution: 'SELECT cif_no, CAST(SUBSTR(cif_no, 4) AS INTEGER) AS so_cif\nFROM CUSTOMERS\nWHERE customer_id <= 20;',
      explanation: '`SUBSTR(cif_no, 4)` lấy từ ký tự thứ 4 đến hết (`000001`); `CAST` bỏ các số 0 đầu.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Danh sách tên cần chuẩn hóa',
      prompt: 'Lấy `customer_id`, `full_name` gốc và `ten_chuan` = tên đã bỏ khoảng trắng hai đầu, cho các khách hàng có tên **có khoảng trắng thừa ở hai đầu** hoặc **viết thường toàn bộ**.',
      tables: ['CUSTOMERS'],
      hint: "Điều kiện: `full_name <> TRIM(full_name) OR full_name = LOWER(full_name)`.",
      solution: 'SELECT customer_id, full_name, TRIM(full_name) AS ten_chuan\nFROM CUSTOMERS\nWHERE full_name <> TRIM(full_name)\n   OR full_name = LOWER(full_name);',
      explanation: 'So sánh chuỗi gốc với phiên bản đã chuẩn hóa là cách nhanh để phát hiện dữ liệu "bẩn".',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    { title: 'Dùng dấu + để nối chuỗi trong SQLite', wrong: "SELECT 'TK' + account_no FROM ACCOUNTS;", right: "SELECT 'TK-' || account_no AS ma FROM ACCOUNTS LIMIT 3;", explain: 'Trong SQLite, `+` là phép cộng số: chuỗi được chuyển thành số 0, cho kết quả sai mà không báo lỗi.' },
    { title: 'Nối với giá trị NULL', wrong: "SELECT full_name || ' - ' || email FROM CUSTOMERS; -- khách không có email ra NULL cả dòng", right: "SELECT full_name || ' - ' || COALESCE(email, '(chưa có email)') AS lien_he FROM CUSTOMERS LIMIT 5;", explain: 'Bất kỳ phép nối nào với NULL đều ra NULL. Dùng `COALESCE` (Chương 11) để thay NULL bằng giá trị mặc định.' },
    { title: 'Quên SUBSTR bắt đầu từ vị trí 1', wrong: "SELECT SUBSTR('CIF000001', 0, 3);", right: "SELECT SUBSTR('CIF000001', 1, 3) AS tien_to;", explain: 'Vị trí 0 khiến SQLite trả về ít hơn mong đợi (`CI`). Vị trí ký tự đầu tiên là 1.' },
  ],
  quiz: quizzes(id, [
    { question: "`TRIM('  Lan  ')` trả về:", options: ["'  Lan'", "'Lan'", "'Lan  '", "'LAN'"], answer: 1, explanation: 'TRIM bỏ khoảng trắng hai đầu.' },
    { question: "`SUBSTR('TK00000123', -4)` trả về:", options: ["'TK00'", "'0123'", "'00000123'", 'Lỗi'], answer: 1, explanation: 'Vị trí âm tính từ cuối chuỗi.' },
    { question: "`'A' || NULL` trong SQLite cho kết quả:", options: ["'A'", 'NULL', "'ANULL'", 'Lỗi'], answer: 1, explanation: 'Nối với NULL ra NULL.' },
    { question: 'Mục đích của masking số tài khoản là:', options: ['Tăng tốc truy vấn', 'Hạn chế lộ thông tin nhạy cảm khi chia sẻ', 'Sắp xếp dữ liệu', 'Nén dữ liệu'], answer: 1, explanation: 'Chỉ để lộ phần đủ nhận diện.' },
  ]),
  summary: [
    '`||` nối chuỗi; nối với NULL ra NULL.',
    'UPPER/LOWER/TRIM chuẩn hóa dữ liệu trước khi so sánh.',
    'SUBSTR, INSTR, LENGTH, REPLACE để cắt, tìm và thay thế.',
    'Masking che phần nhạy cảm của dữ liệu khi chia sẻ.',
  ],
  terms: [
    { term: 'String function', meaning: 'Hàm xử lý chuỗi.' },
    { term: 'Concatenation', meaning: 'Phép nối chuỗi.' },
    { term: 'Data cleansing', meaning: 'Làm sạch dữ liệu.' },
    { term: 'Masking', meaning: 'Che một phần dữ liệu nhạy cảm.' },
    { term: 'Whitespace', meaning: 'Ký tự khoảng trắng.' },
  ],
}

export default lesson
