import type { Lesson } from '@/types'
import { C, CODE, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch05'

const lesson: Lesson = {
  id,
  objectives: [
    'Tạo bảng mới bằng `CREATE TABLE` với kiểu dữ liệu và ràng buộc phù hợp.',
    'Hiểu và áp dụng các ràng buộc (constraint): **PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, DEFAULT, CHECK**.',
    'Sửa cấu trúc bảng bằng `ALTER TABLE` và xóa bảng bằng `DROP TABLE` một cách an toàn.',
    'Đọc cấu trúc bảng có sẵn bằng `pragma_table_info` của SQLite.',
  ],
  scenario: [
    'Phòng Thẻ chuẩn bị ra mắt sản phẩm thẻ ghi nợ mới và cần một bảng `CARDS` để lưu thông tin thẻ gắn với tài khoản. Yêu cầu: mỗi thẻ có số thẻ duy nhất, bắt buộc gắn với một tài khoản có thật, trạng thái chỉ được là một trong vài giá trị cho phép.',
    'Những quy tắc như vậy nên được đặt ngay trong **cấu trúc bảng** bằng các ràng buộc. Khi đó database tự từ chối dữ liệu sai, thay vì trông chờ mọi người nhập liệu đều cẩn thận.',
  ],
  concepts: [
    H('DDL – nhóm lệnh định nghĩa cấu trúc'),
    P('**DDL (Data Definition Language)** là nhóm lệnh tạo và thay đổi *cấu trúc* database: `CREATE` (tạo), `ALTER` (sửa), `DROP` (xóa). DDL tác động lên bảng, không tác động lên từng dòng dữ liệu như `INSERT/UPDATE/DELETE`.'),
    H('Ràng buộc (constraint)'),
    T(
      ['Ràng buộc', 'Ý nghĩa', 'Ví dụ trong BANK_DEMO'],
      [
        ['PRIMARY KEY', 'Định danh duy nhất mỗi dòng, không trùng, không NULL', '`ACCOUNTS.account_id`'],
        ['FOREIGN KEY … REFERENCES', 'Giá trị phải tồn tại ở bảng cha', '`ACCOUNTS.customer_id` → `CUSTOMERS.customer_id`'],
        ['NOT NULL', 'Bắt buộc có giá trị', '`CUSTOMERS.full_name`'],
        ['UNIQUE', 'Không được trùng (nhưng có thể NULL)', '`ACCOUNTS.account_no`, `CUSTOMERS.cif_no`'],
        ['DEFAULT', 'Giá trị mặc định khi không nhập', "`ACCOUNTS.currency DEFAULT 'VND'`"],
        ['CHECK (điều kiện)', 'Giá trị phải thỏa điều kiện', "`TRANSACTIONS.amount > 0`, `status IN (...)`"],
      ],
    ),
    C('bank', 'Ràng buộc là "hàng rào" chất lượng dữ liệu đầu tiên: số tiền giao dịch không thể âm, tài khoản không thể gắn với khách hàng không tồn tại, số CIF không thể trùng. Quy tắc nghiệp vụ phức tạp hơn vẫn cần kiểm soát ở ứng dụng và quy trình.', 'Vì sao ngân hàng cần ràng buộc'),
    H('Xem cấu trúc một bảng có sẵn'),
    P('SQLite cung cấp hàm bảng `pragma_table_info(\'TÊN_BẢNG\')` liệt kê các cột: tên, kiểu, có NOT NULL không, giá trị mặc định, có thuộc khóa chính không.'),
    CODE("SELECT cid, name, type, \"notnull\", dflt_value, pk\nFROM pragma_table_info('ACCOUNTS');", 'Cấu trúc bảng ACCOUNTS'),
    H('Thay đổi và xóa bảng'),
    L([
      '`ALTER TABLE t ADD COLUMN c kieu ...` – thêm cột mới (dòng cũ nhận giá trị DEFAULT hoặc NULL).',
      '`ALTER TABLE t RENAME COLUMN cu TO moi` – đổi tên cột; `ALTER TABLE t RENAME TO ten_moi` – đổi tên bảng.',
      '`ALTER TABLE t DROP COLUMN c` – xóa cột (SQLite từ phiên bản 3.35).',
      '`DROP TABLE t` – xóa **cả cấu trúc lẫn toàn bộ dữ liệu**. `DROP TABLE IF EXISTS t` không báo lỗi nếu bảng không tồn tại.',
    ]),
    C('warning', 'Trong môi trường thật, DDL trên bảng đang chạy (đặc biệt là `DROP`) thường phải qua phê duyệt thay đổi, sao lưu trước và chạy ngoài giờ giao dịch. Trong Playground này bạn có thể thử thoải mái: nút **Khôi phục dữ liệu** sẽ đưa BANK_DEMO về dữ liệu gốc.', 'Cẩn thận với DROP'),
  ],
  syntax: {
    code: `CREATE TABLE ten_bang (
  ten_cot  KIEU  [PRIMARY KEY] [NOT NULL] [UNIQUE] [DEFAULT gia_tri] [CHECK (dieu_kien)],
  ...
  FOREIGN KEY (cot) REFERENCES bang_cha(cot_cha)
);

ALTER TABLE ten_bang ADD COLUMN ten_cot KIEU [DEFAULT gia_tri];
DROP TABLE [IF EXISTS] ten_bang;`,
    parts: [
      { token: 'CREATE TABLE', explain: 'Tạo bảng mới với danh sách cột.' },
      { token: 'KIEU', explain: 'Kiểu dữ liệu của cột (Chương 4).' },
      { token: 'PRIMARY KEY / UNIQUE / NOT NULL', explain: 'Ràng buộc mức cột.' },
      { token: 'DEFAULT', explain: 'Giá trị tự điền khi INSERT không cung cấp cột này.' },
      { token: 'CHECK (...)', explain: 'Điều kiện mỗi dòng phải thỏa.' },
      { token: 'FOREIGN KEY ... REFERENCES', explain: 'Khóa ngoại trỏ tới khóa chính của bảng cha.' },
      { token: 'ALTER TABLE / DROP TABLE', explain: 'Sửa cấu trúc / xóa bảng.' },
    ],
    note: 'Trong SQLite, ràng buộc khóa ngoại chỉ được kiểm tra khi bật `PRAGMA foreign_keys = ON` (Playground đã bật sẵn).',
  },
  dialect: {
    sqlite: '`INTEGER PRIMARY KEY` tự tăng (là bí danh của rowid). Khóa ngoại cần `PRAGMA foreign_keys = ON`. `ALTER TABLE` hạn chế: không sửa kiểu dữ liệu hay thêm ràng buộc vào cột có sẵn – phải tạo bảng mới rồi chép dữ liệu.',
    others: [
      { dbms: 'SQL Server', note: 'Tự tăng dùng `IDENTITY(1,1)`; sửa kiểu cột bằng `ALTER TABLE t ALTER COLUMN c kieu`.' },
      { dbms: 'Oracle', note: 'Tự tăng dùng `GENERATED AS IDENTITY` hoặc SEQUENCE; sửa cột bằng `ALTER TABLE t MODIFY (c kieu)`.' },
      { dbms: 'PostgreSQL', note: 'Tự tăng dùng `GENERATED ALWAYS AS IDENTITY` hoặc `SERIAL`; `ALTER TABLE t ALTER COLUMN c TYPE kieu`.' },
    ],
  },
  examples: [
    {
      title: 'Tạo bảng sản phẩm tiền gửi',
      description: 'Tạo bảng `DEPOSIT_PRODUCTS` với khóa chính, NOT NULL, DEFAULT và CHECK, sau đó thêm 2 dòng và xem kết quả.',
      sql: "CREATE TABLE DEPOSIT_PRODUCTS (\n  product_code  TEXT PRIMARY KEY,\n  product_name  TEXT NOT NULL,\n  term_months   INTEGER NOT NULL CHECK (term_months BETWEEN 0 AND 60),\n  min_amount    NUMERIC NOT NULL DEFAULT 0,\n  status        TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','STOPPED'))\n);\n\nINSERT INTO DEPOSIT_PRODUCTS (product_code, product_name, term_months, min_amount)\nVALUES ('TK06', 'Tiết kiệm 6 tháng', 6, 1000000),\n       ('TK12', 'Tiết kiệm 12 tháng', 12, 1000000);\n\nSELECT * FROM DEPOSIT_PRODUCTS;",
      explanation: 'Cột `status` không được nhập nên nhận giá trị mặc định `ACTIVE`. Nếu nhập `term_months = 99`, database sẽ báo lỗi `CHECK constraint failed`.',
      mutates: true,
    },
    {
      title: 'Ràng buộc chặn dữ liệu sai',
      description: 'Thử thêm một giao dịch có số tiền âm vào TRANSACTIONS.',
      sql: "INSERT INTO TRANSACTIONS (account_id, txn_time, txn_type, amount, channel, status)\nVALUES (1, '2025-12-31 10:00:00', 'DEBIT', -500000, 'ATM', 'SUCCESS');",
      explanation: 'Lệnh bị từ chối với lỗi **CHECK constraint failed** vì cột `amount` có ràng buộc `CHECK (amount > 0)`. Đây chính là cách database tự bảo vệ chất lượng dữ liệu. (Ví dụ này chạy trên bản sao, không ảnh hưởng dữ liệu của bạn.)',
      mutates: true,
      staticResult: { headers: ['Kết quả'], rows: [['Lỗi: CHECK constraint failed: amount > 0']] },
    },
    {
      title: 'Thêm cột rồi kiểm tra cấu trúc',
      description: 'Thêm cột `risk_note` vào bảng CUSTOMERS và xem lại cấu trúc.',
      sql: "ALTER TABLE CUSTOMERS ADD COLUMN risk_note TEXT;\n\nSELECT name, type, \"notnull\", dflt_value\nFROM pragma_table_info('CUSTOMERS')\nWHERE name IN ('full_name', 'risk_note');",
      explanation: 'Cột mới xuất hiện cuối bảng, tất cả khách hàng hiện có nhận giá trị NULL ở cột này vì không có DEFAULT.',
      mutates: true,
    },
  ],
  guided: {
    intro: 'Tạo bảng ghi chú chăm sóc khách hàng từng bước. Mỗi bước chạy trên bản sao; hãy mở Playground nếu muốn chạy nối tiếp.',
    steps: [
      { instruction: 'Xem các khóa ngoại hiện có của bảng ACCOUNTS.', sql: "SELECT \"from\" AS cot, \"table\" AS bang_cha, \"to\" AS cot_cha\nFROM pragma_foreign_key_list('ACCOUNTS');", explain: 'ACCOUNTS tham chiếu tới CUSTOMERS và BRANCHES – đây là những quan hệ bạn đã thấy trong ERD ở Chương 2.' },
      { instruction: 'Tạo bảng `CUSTOMER_NOTES` có khóa ngoại tới CUSTOMERS.', sql: "CREATE TABLE CUSTOMER_NOTES (\n  note_id     INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL REFERENCES CUSTOMERS(customer_id),\n  note_text   TEXT NOT NULL,\n  created_at  TEXT NOT NULL DEFAULT (DATETIME('now'))\n);\nSELECT name, type, pk FROM pragma_table_info('CUSTOMER_NOTES');", explain: '`DEFAULT (DATETIME(\'now\'))` tự điền thời điểm tạo ghi chú. `note_id INTEGER PRIMARY KEY` tự tăng.' },
      { instruction: 'Thử thêm ghi chú cho khách hàng không tồn tại (mã 99999).', sql: "CREATE TABLE CUSTOMER_NOTES (\n  note_id INTEGER PRIMARY KEY,\n  customer_id INTEGER NOT NULL REFERENCES CUSTOMERS(customer_id),\n  note_text TEXT NOT NULL\n);\nINSERT INTO CUSTOMER_NOTES (customer_id, note_text) VALUES (1, 'Khách hỏi về lãi suất tiết kiệm');\nSELECT * FROM CUSTOMER_NOTES;", explain: 'Ghi chú cho khách hàng 1 được thêm thành công. Nếu đổi `1` thành `99999` trong Playground, bạn sẽ thấy lỗi **FOREIGN KEY constraint failed**.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Tạo bảng loại phí',
      prompt: 'Tạo bảng `FEE_TYPES` gồm 3 cột theo đúng thứ tự:\n- `fee_code` kiểu `TEXT`, là khóa chính\n- `fee_name` kiểu `TEXT`, bắt buộc nhập (NOT NULL)\n- `fee_amount` kiểu `NUMERIC`, bắt buộc nhập, mặc định 0',
      tables: [],
      hint: 'Cú pháp: `CREATE TABLE FEE_TYPES ( cot1 KIEU RANG_BUOC, ... );`',
      solution: 'CREATE TABLE FEE_TYPES (\n  fee_code   TEXT PRIMARY KEY,\n  fee_name   TEXT NOT NULL,\n  fee_amount NUMERIC NOT NULL DEFAULT 0\n);',
      explanation: 'Hệ thống chấm bằng cách đọc cấu trúc bảng (tên cột, kiểu, NOT NULL, mặc định, khóa chính) qua `pragma_table_info` rồi so với đáp án.',
      check: { mode: 'state', verifySql: "SELECT name, UPPER(type) AS type, \"notnull\", dflt_value, pk FROM pragma_table_info('FEE_TYPES') ORDER BY cid" },
    },
    {
      difficulty: 'medium',
      title: 'Thêm cột kênh liên hệ ưa thích',
      prompt: "Thêm vào bảng `CUSTOMERS` cột `preferred_channel` kiểu `TEXT` với giá trị mặc định `'MOBILE'`.",
      tables: ['CUSTOMERS'],
      hint: "`ALTER TABLE ... ADD COLUMN ... DEFAULT 'MOBILE';`",
      solution: "ALTER TABLE CUSTOMERS ADD COLUMN preferred_channel TEXT DEFAULT 'MOBILE';",
      explanation: "Khi thêm cột có DEFAULT, mọi khách hàng hiện có đều nhận giá trị `'MOBILE'`. Hệ thống kiểm tra kiểu cột và số khách hàng có giá trị này.",
      check: { mode: 'state', verifySql: "SELECT (SELECT UPPER(type) FROM pragma_table_info('CUSTOMERS') WHERE name = 'preferred_channel') AS kieu, COUNT(*) AS so_kh_mobile FROM CUSTOMERS WHERE preferred_channel = 'MOBILE'" },
    },
    {
      difficulty: 'challenge',
      title: 'Bảng thẻ ghi nợ có đủ ràng buộc',
      prompt: "Tạo bảng `CARDS` với 4 cột:\n- `card_id` INTEGER khóa chính\n- `card_no` TEXT, NOT NULL, UNIQUE\n- `account_id` INTEGER, NOT NULL, khóa ngoại tới `ACCOUNTS(account_id)`\n- `status` TEXT, NOT NULL, chỉ nhận `'ACTIVE'`, `'BLOCKED'` hoặc `'EXPIRED'` (dùng CHECK)",
      tables: ['ACCOUNTS'],
      hint: "Khóa ngoại có thể viết ngay trên cột: `account_id INTEGER NOT NULL REFERENCES ACCOUNTS(account_id)`; CHECK: `CHECK (status IN ('ACTIVE','BLOCKED','EXPIRED'))`.",
      solution: "CREATE TABLE CARDS (\n  card_id    INTEGER PRIMARY KEY,\n  card_no    TEXT NOT NULL UNIQUE,\n  account_id INTEGER NOT NULL REFERENCES ACCOUNTS(account_id),\n  status     TEXT NOT NULL CHECK (status IN ('ACTIVE','BLOCKED','EXPIRED'))\n);",
      explanation: 'Hệ thống kiểm tra: số cột, bảng/cột mà khóa ngoại trỏ tới, có 1 chỉ mục UNIQUE và câu lệnh tạo bảng có CHECK. Các ràng buộc này đảm bảo không có hai thẻ trùng số và không có thẻ "mồ côi" không gắn với tài khoản.',
      check: { mode: 'state', verifySql: "SELECT (SELECT COUNT(*) FROM pragma_table_info('CARDS')) AS so_cot, (SELECT SUM(\"notnull\") FROM pragma_table_info('CARDS')) AS so_not_null, (SELECT UPPER(\"table\") || '.' || \"to\" FROM pragma_foreign_key_list('CARDS')) AS khoa_ngoai, (SELECT COUNT(*) FROM pragma_index_list('CARDS') WHERE \"unique\" = 1) AS so_unique, (SELECT UPPER(sql) LIKE '%CHECK%' FROM sqlite_master WHERE name = 'CARDS') AS co_check" },
    },
  ]),
  mistakes: [
    { title: 'Quên dấu phẩy giữa các cột hoặc thừa dấu phẩy ở cột cuối', wrong: 'CREATE TABLE T (\n  a INTEGER,\n  b TEXT,\n);', right: 'CREATE TABLE T (\n  a INTEGER,\n  b TEXT\n);', explain: 'Cột cuối cùng không có dấu phẩy phía sau. Lỗi thường gặp: `near ")": syntax error`.' },
    { title: 'Tạo bảng đã tồn tại', wrong: 'CREATE TABLE BRANCHES (id INTEGER);', right: 'CREATE TABLE IF NOT EXISTS BRANCHES_BACKUP (id INTEGER);', explain: 'Báo lỗi `table BRANCHES already exists`. Dùng `IF NOT EXISTS` hoặc đặt tên khác.' },
    { title: 'DROP nhầm bảng thật', wrong: 'DROP TABLE CUSTOMERS;', right: '-- KHÔNG CHẠY: luôn kiểm tra tên bảng, sao lưu và xin phê duyệt trước khi DROP\nDROP TABLE IF EXISTS TMP_REPORT_2025;', explain: 'DROP xóa vĩnh viễn cả dữ liệu. Thói quen tốt: đặt tiền tố `TMP_` cho bảng tạm và chỉ DROP bảng tạm.' },
  ],
  quiz: quizzes(id, [
    { question: 'Ràng buộc nào đảm bảo `account_no` không bị trùng nhưng không phải khóa chính?', options: ['NOT NULL', 'UNIQUE', 'DEFAULT', 'CHECK'], answer: 1, explanation: 'UNIQUE chặn giá trị trùng lặp.' },
    { question: 'Thêm một giao dịch có `account_id` không tồn tại sẽ bị chặn bởi:', options: ['CHECK', 'DEFAULT', 'FOREIGN KEY', 'UNIQUE'], answer: 2, explanation: 'Khóa ngoại yêu cầu giá trị tồn tại trong bảng cha.' },
    { question: '`DROP TABLE` khác `DELETE FROM` thế nào?', options: ['Giống nhau', 'DROP xóa cả cấu trúc và dữ liệu; DELETE chỉ xóa dòng dữ liệu', 'DELETE xóa cấu trúc', 'DROP chỉ xóa dữ liệu'], answer: 1, explanation: 'DROP là DDL, DELETE là DML.' },
    { question: "Cột `currency TEXT DEFAULT 'VND'`: khi INSERT không nhập currency thì giá trị là:", options: ['NULL', "'VND'", 'Lỗi', "''"], answer: 1, explanation: 'DEFAULT tự điền giá trị mặc định.' },
    { question: 'Lệnh nào thêm cột mới vào bảng có sẵn?', options: ['UPDATE TABLE', 'ALTER TABLE ... ADD COLUMN', 'INSERT COLUMN', 'CREATE COLUMN'], answer: 1, explanation: 'ALTER TABLE thay đổi cấu trúc.' },
  ]),
  summary: [
    'DDL gồm CREATE, ALTER, DROP – thao tác trên cấu trúc.',
    'Ràng buộc PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, DEFAULT, CHECK giúp database tự chặn dữ liệu sai.',
    'DROP TABLE xóa vĩnh viễn – luôn sao lưu và kiểm tra kỹ.',
    'Trong SQLite, xem cấu trúc bằng `pragma_table_info`; khóa ngoại cần `PRAGMA foreign_keys = ON`.',
  ],
  terms: [
    { term: 'DDL', meaning: 'Data Definition Language – nhóm lệnh định nghĩa cấu trúc.' },
    { term: 'Constraint', meaning: 'Ràng buộc dữ liệu.' },
    { term: 'CHECK', meaning: 'Ràng buộc điều kiện giá trị.' },
    { term: 'DEFAULT', meaning: 'Giá trị mặc định.' },
    { term: 'Schema', meaning: 'Cấu trúc của database: bảng, cột, ràng buộc.' },
  ],
}

export default lesson
