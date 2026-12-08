import type { Lesson } from '@/types'
import { C, DIAGRAM, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch03'

const lesson: Lesson = {
  id,
  objectives: [
    'Hiểu **SQL** là gì và vì sao gần như mọi ngân hàng đều dùng SQL.',
    'Mô tả ở mức nhập môn cách **DBMS xử lý một câu truy vấn**.',
    'Phân biệt 5 nhóm lệnh **DDL, DML, DQL, DCL, TCL**.',
    'Đọc hiểu cấu trúc một câu SELECT hoàn chỉnh và **thứ tự thực hiện logic** của nó.',
  ],
  scenario: [
    'Phòng Kế toán cần danh sách các khách hàng ưu tiên đang hoạt động, sắp xếp theo ngày mở quan hệ. Trước đây, chị Hoa phải gửi yêu cầu cho IT và chờ 2 ngày.',
    'Thực ra yêu cầu ấy chỉ là **một câu SQL** gồm 4 dòng. SQL được thiết kế để gần với ngôn ngữ tự nhiên: bạn mô tả *muốn lấy gì*, còn *lấy như thế nào* là việc của DBMS.',
  ],
  concepts: [
    H('SQL là gì?'),
    P('**SQL (Structured Query Language – ngôn ngữ truy vấn có cấu trúc)** là ngôn ngữ chuẩn để làm việc với cơ sở dữ liệu quan hệ: truy vấn, thêm, sửa, xóa dữ liệu, tạo bảng và phân quyền.'),
    P('SQL là ngôn ngữ **khai báo (declarative)**: bạn nói *kết quả mong muốn* ("cho tôi khách hàng ưu tiên đang hoạt động"), không cần viết từng bước vòng lặp như lập trình thông thường. Đây là lý do người không chuyên IT vẫn có thể học SQL hiệu quả.'),
    C('bank', 'SQL được dùng ở hầu hết hệ thống ngân hàng: core banking, kho dữ liệu (data warehouse), hệ thống báo cáo, chấm điểm tín dụng, đối soát. Biết SQL giúp bạn tự khai thác dữ liệu trong phạm vi được phân quyền.'),
    H('DBMS xử lý một câu truy vấn thế nào?'),
    DIAGRAM(`Câu SQL bạn viết
      │
      ▼
 ① Phân tích cú pháp (Parser) ── sai cú pháp? → báo lỗi "syntax error"
      │
      ▼
 ② Kiểm tra ngữ nghĩa ── bảng/cột có tồn tại? có quyền truy cập?
      │
      ▼
 ③ Tối ưu hóa (Optimizer) ── chọn cách đọc nhanh nhất: quét bảng hay dùng index?
      │
      ▼
 ④ Thực thi (Executor) ── đọc dữ liệu, lọc, gom nhóm, sắp xếp
      │
      ▼
 Bảng kết quả trả về cho bạn`, 'Vòng đời đơn giản hóa của một câu truy vấn'),
    P('Bạn không cần can thiệp vào bước ③, nhưng hiểu nó giúp giải thích vì sao cùng một kết quả có thể chạy nhanh hoặc chậm – đây là nền tảng của việc tối ưu truy vấn bằng index.'),
    H('Các nhóm lệnh SQL'),
    T(
      ['Nhóm', 'Tên đầy đủ', 'Lệnh tiêu biểu', 'Dùng để'],
      [
        ['DQL', 'Data Query Language', '`SELECT`', 'Truy vấn, đọc dữ liệu'],
        ['DML', 'Data Manipulation Language', '`INSERT`, `UPDATE`, `DELETE`', 'Thêm, sửa, xóa dữ liệu'],
        ['DDL', 'Data Definition Language', '`CREATE`, `ALTER`, `DROP`', 'Tạo, sửa, xóa cấu trúc (bảng, index)'],
        ['DCL', 'Data Control Language', '`GRANT`, `REVOKE`', 'Cấp, thu hồi quyền'],
        ['TCL', 'Transaction Control Language', '`BEGIN`, `COMMIT`, `ROLLBACK`', 'Điều khiển giao tác'],
      ],
    ),
    C('info', 'Một số tài liệu gộp SELECT vào nhóm DML. Điều quan trọng không phải tên nhóm mà là **mức độ rủi ro**: SELECT chỉ đọc; INSERT/UPDATE/DELETE/DROP làm thay đổi dữ liệu và cần được kiểm soát chặt.'),
    H('Cấu trúc một câu SELECT'),
    P('Một câu truy vấn đầy đủ có thể gồm các mệnh đề sau, **viết theo đúng thứ tự này**:'),
    L(['`SELECT` – chọn cột', '`FROM` – từ bảng nào', '`WHERE` – lọc dòng', '`GROUP BY` – gom nhóm', '`HAVING` – lọc nhóm', '`ORDER BY` – sắp xếp', '`LIMIT` – giới hạn số dòng'], true),
    P('Tuy viết SELECT đầu tiên, DBMS lại **thực hiện logic** theo thứ tự khác: `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`. Ghi nhớ điều này giúp hiểu nhiều lỗi về sau (ví dụ vì sao không dùng được bí danh cột trong WHERE).'),
    H('Quy tắc viết SQL dễ đọc'),
    L([
      'Từ khóa SQL không phân biệt hoa/thường, nhưng nên viết **HOA** cho từ khóa (`SELECT`, `FROM`) để dễ đọc.',
      'Mỗi mệnh đề một dòng; thụt lề các điều kiện.',
      'Chuỗi ký tự đặt trong **dấu nháy đơn**: `\'ACTIVE\'`. Giá trị trong chuỗi **có** phân biệt hoa/thường.',
      'Chú thích một dòng bắt đầu bằng `--`; chú thích nhiều dòng đặt trong `/* ... */`.',
      'Kết thúc câu lệnh bằng dấu `;`.',
    ]),
  ],
  syntax: {
    code: `SELECT cot_1, cot_2          -- 5. chọn cột hiển thị
FROM ten_bang                 -- 1. lấy dữ liệu từ bảng
WHERE dieu_kien               -- 2. lọc dòng
GROUP BY cot_nhom             -- 3. gom nhóm
HAVING dieu_kien_nhom         -- 4. lọc nhóm
ORDER BY cot_sap_xep          -- 6. sắp xếp
LIMIT so_dong;                -- 7. giới hạn`,
    parts: [
      { token: 'SELECT', explain: 'Bắt buộc. Danh sách cột hoặc biểu thức cần hiển thị.' },
      { token: 'FROM', explain: 'Bảng nguồn. Hầu như luôn có.' },
      { token: 'WHERE', explain: 'Tùy chọn. Điều kiện để giữ lại dòng.' },
      { token: 'GROUP BY / HAVING', explain: 'Tùy chọn. Tổng hợp theo nhóm (Level 03).' },
      { token: 'ORDER BY / LIMIT', explain: 'Tùy chọn. Sắp xếp và giới hạn kết quả (Chương 8).' },
      { token: '-- ...', explain: 'Chú thích – DBMS bỏ qua phần này.' },
    ],
    note: 'Số thứ tự ở chú thích là thứ tự DBMS xử lý logic, không phải thứ tự viết.',
  },
  dialect: {
    sqlite: 'SQLite tuân theo phần lớn chuẩn SQL. Từ khóa không phân biệt hoa/thường; tên bảng/cột cũng không phân biệt hoa/thường.',
    others: [
      { dbms: 'PostgreSQL', note: 'Tên không đặt trong nháy kép sẽ bị chuyển thành chữ thường; `"Customers"` (có nháy kép) phân biệt hoa/thường.' },
      { dbms: 'SQL Server', note: 'Giới hạn dòng dùng `TOP` thay vì `LIMIT`. Chuỗi so sánh mặc định thường không phân biệt hoa/thường (tùy collation).' },
      { dbms: 'Oracle', note: 'Dùng `FETCH FIRST n ROWS ONLY` (bản 12c+) thay cho LIMIT; chuỗi rỗng `\'\'` được coi là NULL.' },
    ],
  },
  examples: [
    {
      title: 'Câu truy vấn đầy đủ đầu tiên',
      description: 'Khách hàng phân khúc PRIORITY đang hoạt động, sắp xếp theo ngày mở quan hệ mới nhất, lấy 10 người.',
      sql: "SELECT cif_no, full_name, joined_date\nFROM CUSTOMERS\nWHERE segment = 'PRIORITY'\n  AND status = 'ACTIVE'\nORDER BY joined_date DESC\nLIMIT 10;",
      explanation: 'Kết quả có 10 dòng, cột `joined_date` giảm dần (khách hàng mới nhất ở trên). DBMS đã: lấy bảng CUSTOMERS → lọc theo hai điều kiện → chọn 3 cột → sắp xếp → giữ 10 dòng đầu.',
    },
    {
      title: 'SQL cũng tính toán được',
      description: 'SELECT không chỉ lấy cột mà còn tính biểu thức. Ví dụ quy đổi số dư sang đơn vị triệu đồng.',
      sql: "SELECT account_no,\n       balance,\n       balance / 1000000.0 AS so_du_trieu\nFROM ACCOUNTS\nWHERE currency = 'VND'\nLIMIT 5;",
      explanation: 'Cột `so_du_trieu` không có trong bảng – nó được **tính** từ `balance`. Chia cho `1000000.0` (có phần thập phân) để giữ số lẻ; nếu chia cho số nguyên, SQLite sẽ làm tròn xuống thành số nguyên.',
    },
    {
      title: 'Xem DBMS định thực hiện truy vấn thế nào',
      description: '`EXPLAIN QUERY PLAN` (riêng SQLite) cho biết bước tối ưu hóa đã chọn cách đọc dữ liệu nào.',
      sql: "EXPLAIN QUERY PLAN\nSELECT * FROM CUSTOMERS WHERE customer_id = 13;",
      explanation: 'Dòng kết quả chứa `SEARCH CUSTOMERS USING INTEGER PRIMARY KEY` – DBMS tìm thẳng tới dòng theo khóa chính thay vì đọc cả 1.000 dòng. Đây là cách index giúp truy vấn nhanh hơn trên bảng lớn.',
    },
  ],
  guided: {
    intro: 'Bạn sẽ xây dựng dần một câu truy vấn, mỗi bước thêm một mệnh đề và quan sát kết quả thay đổi.',
    steps: [
      { instruction: 'Bắt đầu với SELECT + FROM: lấy mã và tên chi nhánh.', sql: 'SELECT branch_code, branch_name, region\nFROM BRANCHES;', explain: '20 dòng – toàn bộ chi nhánh.' },
      { instruction: 'Thêm WHERE: chỉ giữ chi nhánh Miền Nam.', sql: "SELECT branch_code, branch_name, region\nFROM BRANCHES\nWHERE region = 'Miền Nam';", explain: 'Số dòng giảm vì chỉ những dòng thỏa điều kiện được giữ lại. Lưu ý giá trị `\'Miền Nam\'` phải gõ đúng dấu tiếng Việt.' },
      { instruction: 'Thêm ORDER BY: sắp xếp theo tên chi nhánh.', sql: "SELECT branch_code, branch_name, region\nFROM BRANCHES\nWHERE region = 'Miền Nam'\nORDER BY branch_name;", explain: 'Dữ liệu không đổi, chỉ đổi thứ tự hiển thị.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Chọn vài cột',
      prompt: 'Lấy 3 cột `cif_no`, `full_name`, `segment` của **tất cả** khách hàng.',
      tables: ['CUSTOMERS'],
      hint: 'Liệt kê tên cột sau SELECT, cách nhau bởi dấu phẩy.',
      solution: 'SELECT cif_no, full_name, segment\nFROM CUSTOMERS;',
      explanation: 'Chỉ chọn những cột cần dùng giúp kết quả gọn và truy vấn nhẹ hơn so với `SELECT *`. Kết quả có 1.000 dòng.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Chi nhánh Miền Bắc theo ngày khai trương',
      prompt: "Lấy `branch_code`, `branch_name`, `opened_date` của các chi nhánh thuộc vùng `'Miền Bắc'`, sắp xếp theo `opened_date` tăng dần (chi nhánh lâu đời nhất ở trên).",
      tables: ['BRANCHES'],
      hint: 'Thứ tự mệnh đề: SELECT → FROM → WHERE → ORDER BY.',
      solution: "SELECT branch_code, branch_name, opened_date\nFROM BRANCHES\nWHERE region = 'Miền Bắc'\nORDER BY opened_date;",
      explanation: 'WHERE lọc vùng, ORDER BY sắp xếp tăng dần (mặc định ASC). Bài này chấm cả thứ tự dòng.',
      check: { mode: 'resultset', ordered: true },
    },
    {
      difficulty: 'challenge',
      title: 'Phân loại câu lệnh SQL',
      prompt: 'Xếp các lệnh sau vào nhóm DQL/DML/DDL/DCL/TCL và cho biết lệnh nào **có rủi ro làm thay đổi/mất dữ liệu**: (a) `SELECT * FROM LOANS`, (b) `DELETE FROM REPAYMENTS WHERE loan_id = 5`, (c) `DROP TABLE BRANCHES`, (d) `GRANT SELECT ON ACCOUNTS TO teller_role`, (e) `ROLLBACK`, (f) `ALTER TABLE CUSTOMERS ADD COLUMN note TEXT`. (Bài tự luận)',
      tables: ['LOANS', 'REPAYMENTS', 'BRANCHES'],
      hint: 'Đối chiếu bảng "Các nhóm lệnh SQL" trong phần khái niệm.',
      solution: `(a) DQL – chỉ đọc, không rủi ro thay đổi dữ liệu.
(b) DML – xóa dữ liệu: RỦI RO (mất các kỳ trả nợ của khoản vay 5).
(c) DDL – xóa cả bảng và dữ liệu: RỦI RO RẤT CAO.
(d) DCL – cấp quyền đọc cho role giao dịch viên; không đổi dữ liệu nhưng ảnh hưởng bảo mật.
(e) TCL – hủy các thay đổi chưa COMMIT; dùng để hoàn tác.
(f) DDL – thay đổi cấu trúc bảng: rủi ro trung bình, cần kiểm soát thay đổi.`,
      explanation: 'Nhận diện nhóm lệnh giúp bạn biết lệnh nào cần quy trình phê duyệt, sao lưu trước khi chạy và lệnh nào chỉ đọc an toàn.',
      check: { mode: 'self' },
    },
  ]),
  mistakes: [
    { title: 'Viết sai thứ tự mệnh đề', wrong: "SELECT full_name FROM CUSTOMERS\nORDER BY full_name\nWHERE status = 'ACTIVE';", right: "SELECT full_name FROM CUSTOMERS\nWHERE status = 'ACTIVE'\nORDER BY full_name;", explain: 'WHERE luôn đứng trước ORDER BY. Viết sai thứ tự sẽ gặp lỗi "syntax error".' },
    { title: 'Dùng nháy kép cho chuỗi', wrong: 'SELECT * FROM BRANCHES WHERE status = "ACTIVE";', right: "SELECT * FROM BRANCHES WHERE status = 'ACTIVE';", explain: 'Theo chuẩn SQL, nháy kép dành cho **tên** (bảng/cột), nháy đơn dành cho **giá trị chuỗi**. SQLite đôi khi "dễ dãi" chấp nhận, nhưng PostgreSQL/Oracle sẽ báo lỗi.' },
    { title: 'Quên rằng giá trị chuỗi phân biệt hoa/thường', wrong: "SELECT * FROM CUSTOMERS WHERE segment = 'priority';", right: "SELECT * FROM CUSTOMERS WHERE segment = 'PRIORITY';", explain: 'Từ khóa không phân biệt hoa/thường, nhưng dữ liệu thì có. Câu sai không báo lỗi mà trả về 0 dòng – loại lỗi khó phát hiện hơn.' },
  ],
  quiz: quizzes(id, [
    { question: 'SQL là ngôn ngữ "khai báo" nghĩa là:', options: ['Phải viết từng bước vòng lặp', 'Mô tả kết quả mong muốn, DBMS tự quyết định cách lấy', 'Chỉ dùng để khai báo biến', 'Chỉ chạy trên SQLite'], answer: 1, explanation: 'Bạn nói "lấy gì", DBMS lo "lấy thế nào".' },
    { question: '`CREATE TABLE` thuộc nhóm lệnh nào?', options: ['DQL', 'DML', 'DDL', 'TCL'], answer: 2, explanation: 'DDL định nghĩa cấu trúc.' },
    { question: 'Thứ tự xử lý logic đúng là:', options: ['SELECT → FROM → WHERE', 'FROM → WHERE → SELECT → ORDER BY', 'WHERE → FROM → SELECT', 'ORDER BY → SELECT → FROM'], answer: 1, explanation: 'FROM trước, rồi lọc, rồi mới chọn cột, cuối cùng sắp xếp.' },
    { question: "Câu `WHERE segment = 'priority'` trên BANK_DEMO trả về:", options: ['Mọi khách hàng ưu tiên', '0 dòng vì dữ liệu lưu là PRIORITY (chữ hoa)', 'Lỗi cú pháp', 'Toàn bộ bảng'], answer: 1, explanation: 'So sánh chuỗi bằng `=` phân biệt hoa/thường.' },
  ]),
  summary: [
    'SQL là ngôn ngữ chuẩn, khai báo, để làm việc với cơ sở dữ liệu quan hệ.',
    'DBMS xử lý truy vấn qua các bước: phân tích cú pháp → kiểm tra → tối ưu → thực thi.',
    'Năm nhóm lệnh: DQL (đọc), DML (thay đổi dữ liệu), DDL (cấu trúc), DCL (quyền), TCL (giao tác).',
    'Viết theo thứ tự SELECT…FROM…WHERE…GROUP BY…HAVING…ORDER BY…LIMIT; DBMS xử lý bắt đầu từ FROM.',
  ],
  terms: [
    { term: 'SQL', meaning: 'Structured Query Language – ngôn ngữ truy vấn có cấu trúc.' },
    { term: 'Declarative', meaning: 'Khai báo – mô tả kết quả, không mô tả cách làm.' },
    { term: 'DQL / DML / DDL / DCL / TCL', meaning: 'Năm nhóm lệnh SQL.' },
    { term: 'Optimizer', meaning: 'Bộ tối ưu – chọn cách thực thi nhanh nhất.' },
    { term: 'EXPLAIN QUERY PLAN', meaning: 'Lệnh xem kế hoạch thực thi (SQLite).' },
  ],
}

export default lesson
