import type { Lesson } from '@/types'
import { C, DIAGRAM, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch25'

const lesson: Lesson = {
  id,
  objectives: [
    'Thêm dữ liệu bằng `INSERT`, sửa bằng `UPDATE`, xóa bằng `DELETE` với điều kiện `WHERE` chính xác.',
    'Áp dụng thói quen an toàn: **SELECT trước, sửa sau** – xem đúng các dòng sẽ bị ảnh hưởng trước khi chạy lệnh.',
    'Gom nhiều lệnh thành một transaction bằng `BEGIN`, `COMMIT`, `ROLLBACK`.',
    'Giải thích bốn tính chất ACID qua ví dụ chuyển khoản.',
  ],
  scenario: [
    'Một lệnh chuyển khoản 5 triệu đồng từ tài khoản A sang tài khoản B gồm ít nhất hai việc: **trừ tiền A** và **cộng tiền B**. Nếu hệ thống trừ tiền A xong thì mất điện, tiền của khách "biến mất". Database ngân hàng phải đảm bảo: hoặc **cả hai** việc cùng thành công, hoặc **không việc nào** được ghi nhận.',
    'Chương này học các lệnh làm thay đổi dữ liệu (INSERT, UPDATE, DELETE) và cơ chế transaction giúp thay đổi luôn an toàn. Ở hệ thống thật, nhân viên nghiệp vụ hiếm khi được quyền chạy các lệnh này – nhưng hiểu chúng giúp bạn đọc được quy trình, kịch bản điều chỉnh dữ liệu và nhận ra rủi ro.',
  ],
  concepts: [
    H('Ba lệnh thay đổi dữ liệu (DML)'),
    T(
      ['Lệnh', 'Tác dụng', 'Ví dụ nghiệp vụ'],
      [
        ['`INSERT INTO … VALUES …`', 'Thêm dòng mới', 'Mở chi nhánh mới, ghi nhận một giao dịch'],
        ['`UPDATE … SET … WHERE …`', 'Sửa giá trị của các dòng thỏa điều kiện', 'Duyệt hồ sơ mở tài khoản, cập nhật số dư'],
        ['`DELETE FROM … WHERE …`', 'Xóa các dòng thỏa điều kiện', 'Xóa bản ghi nhập nhầm'],
      ],
    ),
    C('warning', '`UPDATE` và `DELETE` **không có WHERE** sẽ tác động lên **toàn bộ bảng**. `DELETE FROM ACCOUNTS;` xóa sạch 1.500 tài khoản mà không hỏi lại. Trong Playground bạn có thể bấm "Khôi phục dữ liệu"; trên hệ thống thật thì không.', 'Luôn có WHERE'),
    H('Thói quen an toàn: SELECT trước, sửa sau'),
    L([
      '**Bước 1:** viết câu `SELECT` với đúng điều kiện `WHERE` sẽ dùng, xem danh sách và **số dòng**.',
      '**Bước 2:** đối chiếu số dòng với kỳ vọng (ví dụ phiếu yêu cầu ghi "14 hồ sơ").',
      '**Bước 3:** giữ nguyên WHERE, đổi `SELECT …` thành `UPDATE … SET …` hoặc `DELETE`.',
      '**Bước 4:** chạy trong transaction, kiểm tra lại, rồi mới `COMMIT`.',
    ]),
    H('Transaction: tất cả hoặc không gì cả'),
    P('Transaction (giao tác) là một nhóm lệnh được database coi như **một đơn vị công việc**. Mở đầu bằng `BEGIN`; kết thúc bằng `COMMIT` (ghi nhận vĩnh viễn) hoặc `ROLLBACK` (hủy mọi thay đổi từ lúc BEGIN).'),
    DIAGRAM(
      `BEGIN;
  UPDATE ACCOUNTS SET balance = balance - 5000000 WHERE account_id = 19;   ← trừ A
  UPDATE ACCOUNTS SET balance = balance + 5000000 WHERE account_id = 17;   ← cộng B
  INSERT INTO TRANSACTIONS … ;                                             ← ghi sổ
      │
      ├── mọi bước đúng  → COMMIT;    (ghi nhận cả 3 thay đổi)
      └── có bước sai    → ROLLBACK;  (hủy cả 3, như chưa từng xảy ra)`,
      'Một lệnh chuyển khoản là một transaction',
    ),
    H('ACID – bốn tính chất của transaction'),
    T(
      ['Tính chất', 'Ý nghĩa', 'Trong ví dụ chuyển khoản'],
      [
        ['**A**tomicity – nguyên tử', 'Tất cả lệnh cùng thành công hoặc cùng bị hủy', 'Không có chuyện trừ A mà chưa cộng B'],
        ['**C**onsistency – nhất quán', 'Dữ liệu luôn thỏa các ràng buộc (khóa ngoại, CHECK…)', 'Không ghi giao dịch số tiền âm, không tạo tài khoản không có chủ'],
        ['**I**solation – cô lập', 'Các transaction chạy đồng thời không thấy dữ liệu "dở dang" của nhau', 'Báo cáo số dư không đọc được trạng thái A đã trừ, B chưa cộng'],
        ['**D**urability – bền vững', 'Đã COMMIT thì không mất, kể cả khi mất điện', 'Khách đã nhận thông báo thành công thì giao dịch còn đó'],
      ],
    ),
    C('info', 'Khi hai transaction cùng chờ khóa của nhau (A khóa tài khoản 1 chờ tài khoản 2, B khóa tài khoản 2 chờ tài khoản 1), database phát hiện **deadlock** và hủy một bên. Đây là việc của hệ thống lõi; người viết báo cáo chỉ cần biết thuật ngữ khi đọc nhật ký lỗi.', 'Deadlock'),
    C('bank', 'Ở hệ thống ngân hàng thật, việc sửa dữ liệu trực tiếp bằng SQL (data fix) thường phải có phiếu yêu cầu, người phê duyệt, sao lưu trước, chạy trong khung giờ cho phép và lưu nhật ký. Quy trình cụ thể theo chính sách được phê duyệt của từng tổ chức.', 'Điều chỉnh dữ liệu trên hệ thống thật'),
  ],
  syntax: {
    code: `INSERT INTO bang (cot1, cot2, …) VALUES (gia_tri1, gia_tri2, …);

UPDATE bang
SET cot1 = gia_tri_moi, cot2 = cot2 + 1
WHERE dieu_kien;

DELETE FROM bang
WHERE dieu_kien;

BEGIN;          -- mở transaction
  … các lệnh …
COMMIT;         -- ghi nhận   (hoặc ROLLBACK; để hủy)`,
    parts: [
      { token: 'INSERT INTO bang (cột…)', explain: 'Luôn liệt kê tên cột – không phụ thuộc thứ tự cột trong bảng. Cột không liệt kê nhận giá trị DEFAULT hoặc NULL.' },
      { token: 'SET cot = …', explain: 'Giá trị mới có thể tính từ giá trị cũ, ví dụ `balance = balance - 5000000`.' },
      { token: 'WHERE', explain: 'Quyết định dòng nào bị sửa/xóa. Thiếu WHERE = toàn bộ bảng.' },
      { token: 'BEGIN', explain: 'Bắt đầu transaction; các thay đổi sau đó chưa được ghi nhận vĩnh viễn.' },
      { token: 'COMMIT / ROLLBACK', explain: 'Ghi nhận hoặc hủy toàn bộ thay đổi từ lúc BEGIN.' },
    ],
    note: 'Nếu không viết BEGIN, SQLite tự coi **mỗi lệnh** là một transaction riêng và ghi nhận ngay (autocommit).',
  },
  dialect: {
    sqlite: 'Dùng `BEGIN` (hoặc `BEGIN TRANSACTION`), `COMMIT`, `ROLLBACK`. Mặc định autocommit: mỗi lệnh tự ghi nhận nếu không có BEGIN. Từ SQLite 3.35 có `RETURNING` để xem ngay các dòng vừa thêm/sửa/xóa.',
    others: [
      { dbms: 'SQL Server', note: '`BEGIN TRAN` … `COMMIT TRAN` / `ROLLBACK TRAN`. Dùng `OUTPUT` thay cho RETURNING.' },
      { dbms: 'Oracle', note: 'Không có lệnh BEGIN cho transaction: transaction tự bắt đầu ở lệnh DML đầu tiên và kéo dài tới COMMIT/ROLLBACK. Nhiều công cụ Oracle **không** autocommit – quên COMMIT thì thay đổi chưa được ghi nhận.' },
      { dbms: 'MySQL / PostgreSQL', note: 'MySQL dùng `START TRANSACTION` (hoặc BEGIN), mặc định autocommit. PostgreSQL dùng `BEGIN` và hỗ trợ `RETURNING`.' },
    ],
  },
  examples: [
    {
      title: 'Thêm một chi nhánh mới',
      description: 'INSERT có liệt kê tên cột; cột `status` không nhập nên nhận giá trị mặc định.',
      sql: `INSERT INTO BRANCHES (branch_id, branch_code, branch_name, city, region, opened_date)
VALUES (21, 'VT001', 'Chi nhánh Vũng Tàu', 'Bà Rịa - Vũng Tàu', 'Miền Nam', '2026-01-02');

SELECT * FROM BRANCHES WHERE branch_id >= 19;`,
      explanation: 'Dòng mới có `status = ACTIVE` nhờ DEFAULT trong định nghĩa bảng. Nếu nhập `region = \'Tây Nguyên\'`, lệnh bị từ chối vì ràng buộc CHECK chỉ cho phép ba miền.',
      mutates: true,
    },
    {
      title: 'SELECT trước, UPDATE sau: duyệt hồ sơ mở tài khoản',
      description: 'Xem đúng các tài khoản sẽ bị sửa, sửa với cùng điều kiện WHERE, rồi kiểm tra lại.',
      sql: `-- 1. Xem trước: 14 tài khoản chờ duyệt mở đến hết ngày 20/12/2025
SELECT COUNT(*) AS se_duyet
FROM ACCOUNTS
WHERE status = 'PENDING' AND open_date <= '2025-12-20';

-- 2. Sửa với đúng điều kiện đó
UPDATE ACCOUNTS
SET status = 'ACTIVE'
WHERE status = 'PENDING' AND open_date <= '2025-12-20';

-- 3. Kiểm tra lại
SELECT status, COUNT(*) AS so_tk
FROM ACCOUNTS
GROUP BY status;`,
      explanation: 'Số tài khoản ACTIVE tăng từ 1.177 lên 1.191, PENDING giảm từ 42 xuống 28 – khớp với 14 dòng đã xem trước. Nếu hai con số không khớp, phải dừng lại tìm nguyên nhân.',
      mutates: true,
    },
    {
      title: 'ROLLBACK hủy thay đổi',
      description: 'Trừ tiền tài khoản 19 trong một transaction, xem số dư, rồi hủy.',
      sql: `BEGIN;

UPDATE ACCOUNTS SET balance = balance - 5000000 WHERE account_id = 19;
SELECT 'Trong transaction' AS thoi_diem, balance FROM ACCOUNTS WHERE account_id = 19;

ROLLBACK;

SELECT 'Sau ROLLBACK' AS thoi_diem, balance FROM ACCOUNTS WHERE account_id = 19;`,
      explanation: 'Trong transaction số dư là 287.870.000 đ; sau ROLLBACK quay về 292.870.000 đ như chưa từng có lệnh UPDATE. Kết quả cuối cùng hiển thị là số dư sau ROLLBACK.',
      mutates: true,
    },
    {
      title: 'Xóa an toàn: khách hàng đã đóng và không còn sản phẩm',
      description: 'DELETE với điều kiện chặt, có kiểm tra không còn tài khoản và khoản vay.',
      sql: `DELETE FROM CUSTOMERS
WHERE status = 'CLOSED'
  AND NOT EXISTS (SELECT 1 FROM ACCOUNTS a WHERE a.customer_id = CUSTOMERS.customer_id)
  AND NOT EXISTS (SELECT 1 FROM LOANS l WHERE l.customer_id = CUSTOMERS.customer_id);

SELECT COUNT(*) AS so_kh_con_lai FROM CUSTOMERS;`,
      explanation: 'Có 3 hồ sơ thỏa điều kiện nên còn lại 997 khách hàng. Nếu thử `DELETE FROM CUSTOMERS WHERE customer_id = 13` (khách hàng còn 5 tài khoản), database báo lỗi **FOREIGN KEY constraint failed** – khóa ngoại bảo vệ dữ liệu khỏi tài khoản "mồ côi".',
      mutates: true,
    },
  ],
  guided: {
    intro: 'Thực hiện một lệnh chuyển khoản trong Playground, từng bước. Mở Playground để các bước chạy nối tiếp trên cùng database; bấm "Khôi phục dữ liệu" để làm lại từ đầu.',
    steps: [
      { instruction: 'Bước 1 – Xem số dư hai tài khoản trước khi chuyển.', sql: `SELECT account_id, account_no, balance
FROM ACCOUNTS
WHERE account_id IN (17, 19);`, explain: 'Tài khoản 19 có 292.870.000 đ, tài khoản 17 có 4.630.000 đ.' },
      { instruction: 'Bước 2 – Chuyển 5.000.000 đ từ 19 sang 17 trong một transaction và kiểm tra trước khi COMMIT.', sql: `BEGIN;
UPDATE ACCOUNTS SET balance = balance - 5000000 WHERE account_id = 19;
UPDATE ACCOUNTS SET balance = balance + 5000000 WHERE account_id = 17;
SELECT account_id, balance FROM ACCOUNTS WHERE account_id IN (17, 19);`, explain: 'Transaction đang mở. Tổng số dư hai tài khoản trước và sau vẫn bằng nhau (297.500.000 đ) – dấu hiệu chuyển khoản đúng.' },
      { instruction: 'Bước 3 – Số liệu đúng thì ghi nhận bằng COMMIT. Toàn bộ kịch bản hoàn chỉnh như sau.', sql: `BEGIN;
UPDATE ACCOUNTS SET balance = balance - 5000000 WHERE account_id = 19;
UPDATE ACCOUNTS SET balance = balance + 5000000 WHERE account_id = 17;
COMMIT;

SELECT account_id, balance FROM ACCOUNTS WHERE account_id IN (17, 19);`, explain: 'Nếu bạn đã chạy bước 2 trong Playground (transaction đang mở), chỉ cần chạy thêm `COMMIT;`. Chạy COMMIT khi chưa BEGIN, SQLite báo "cannot commit - no transaction is active".' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Thêm chi nhánh Vũng Tàu',
      prompt: "Thêm vào BRANCHES một chi nhánh: `branch_id = 21`, `branch_code = 'VT001'`, `branch_name = 'Chi nhánh Vũng Tàu'`, `city = 'Bà Rịa - Vũng Tàu'`, `region = 'Miền Nam'`, `opened_date = '2026-01-02'`. Không nhập `status` (để nhận giá trị mặc định).",
      tables: ['BRANCHES'],
      hint: '`INSERT INTO BRANCHES (branch_id, branch_code, branch_name, city, region, opened_date) VALUES (…);`',
      solution: `INSERT INTO BRANCHES (branch_id, branch_code, branch_name, city, region, opened_date)
VALUES (21, 'VT001', 'Chi nhánh Vũng Tàu', 'Bà Rịa - Vũng Tàu', 'Miền Nam', '2026-01-02');`,
      explanation: 'Hệ thống kiểm tra dòng mới trong BRANCHES, gồm cả `status = ACTIVE` lấy từ DEFAULT. Chú ý viết đúng chính tả và dấu vì so sánh từng giá trị.',
      check: { mode: 'state', verifySql: "SELECT branch_id, branch_code, branch_name, city, region, opened_date, status FROM BRANCHES WHERE branch_id = 21 OR branch_code = 'VT001'" },
    },
    {
      difficulty: 'medium',
      title: 'Duyệt hồ sơ mở tài khoản',
      prompt: "Chuyển `status` từ `'PENDING'` sang `'ACTIVE'` cho các tài khoản đang chờ duyệt có `open_date` **từ ngày 2025-12-20 trở về trước**. Các tài khoản PENDING mở sau ngày đó giữ nguyên.",
      tables: ['ACCOUNTS'],
      hint: "Chạy SELECT với điều kiện `status = 'PENDING' AND open_date <= '2025-12-20'` để xem trước, rồi `UPDATE ACCOUNTS SET status = 'ACTIVE' WHERE …` với cùng điều kiện.",
      solution: `UPDATE ACCOUNTS
SET status = 'ACTIVE'
WHERE status = 'PENDING'
  AND open_date <= '2025-12-20';`,
      explanation: '14 tài khoản được duyệt; còn 28 tài khoản PENDING. Hệ thống đếm số tài khoản theo từng trạng thái sau khi chạy. Quên điều kiện `status = \'PENDING\'` sẽ kích hoạt lại cả tài khoản ĐÃ ĐÓNG hoặc ngủ đông mở trước ngày đó – một lỗi nghiêm trọng.',
      check: { mode: 'state', verifySql: 'SELECT status, COUNT(*) AS so_tk FROM ACCOUNTS GROUP BY status' },
    },
    {
      difficulty: 'challenge',
      title: 'Chuyển khoản trong một transaction',
      prompt: "Viết một transaction chuyển **5.000.000 đ** từ tài khoản `account_id = 19` sang `account_id = 17`, gồm: (1) trừ số dư tài khoản 19, (2) cộng số dư tài khoản 17, (3) ghi **hai** dòng vào TRANSACTIONS với `txn_time = '2025-12-31 15:00:00'`, `channel = 'INTERNET'`, `status = 'SUCCESS'`, `amount = 5000000`: một dòng `DEBIT` cho tài khoản 19 và một dòng `CREDIT` cho tài khoản 17 (`description` tùy ý). Mở bằng `BEGIN` và kết thúc bằng `COMMIT`.",
      tables: ['ACCOUNTS', 'TRANSACTIONS'],
      hint: 'BEGIN; hai lệnh `UPDATE ACCOUNTS SET balance = balance ± 5000000 WHERE account_id = …`; một lệnh `INSERT INTO TRANSACTIONS (account_id, txn_time, txn_type, amount, channel, status, description) VALUES (…), (…);`; COMMIT;',
      solution: `BEGIN;

UPDATE ACCOUNTS SET balance = balance - 5000000 WHERE account_id = 19;
UPDATE ACCOUNTS SET balance = balance + 5000000 WHERE account_id = 17;

INSERT INTO TRANSACTIONS (account_id, txn_time, txn_type, amount, channel, status, description)
VALUES (19, '2025-12-31 15:00:00', 'DEBIT',  5000000, 'INTERNET', 'SUCCESS', 'Chuyển khoản sang TK00000017'),
       (17, '2025-12-31 15:00:00', 'CREDIT', 5000000, 'INTERNET', 'SUCCESS', 'Nhận chuyển khoản từ TK00000019');

COMMIT;`,
      explanation: 'Hệ thống kiểm tra số dư mới của hai tài khoản (287.870.000 đ và 9.630.000 đ), cùng hai dòng giao dịch đúng loại, đúng tài khoản, đúng thời điểm. Tổng tiền của hai tài khoản không đổi – nguyên tắc ghi sổ kép: tiền ra ở đâu thì vào ở đó.',
      check: { mode: 'state', verifySql: "SELECT (SELECT balance FROM ACCOUNTS WHERE account_id = 19) AS so_du_19, (SELECT balance FROM ACCOUNTS WHERE account_id = 17) AS so_du_17, (SELECT COUNT(*) FROM TRANSACTIONS WHERE txn_time = '2025-12-31 15:00:00' AND amount = 5000000 AND status = 'SUCCESS' AND channel = 'INTERNET' AND txn_type = 'DEBIT' AND account_id = 19) AS gd_no, (SELECT COUNT(*) FROM TRANSACTIONS WHERE txn_time = '2025-12-31 15:00:00' AND amount = 5000000 AND status = 'SUCCESS' AND channel = 'INTERNET' AND txn_type = 'CREDIT' AND account_id = 17) AS gd_co, (SELECT COUNT(*) FROM TRANSACTIONS) AS tong_gd" },
    },
  ]),
  mistakes: [
    {
      title: 'UPDATE quên WHERE',
      wrong: "UPDATE ACCOUNTS SET status = 'ACTIVE';",
      right: "SELECT COUNT(*) FROM ACCOUNTS WHERE status = 'PENDING' AND open_date <= '2025-12-20';",
      explain: 'Bản sai kích hoạt cả 1.500 tài khoản, kể cả tài khoản đã đóng. Luôn chạy SELECT với đúng WHERE trước (bản đúng) để biết sẽ sửa bao nhiêu dòng.',
    },
    {
      title: 'INSERT không liệt kê tên cột',
      wrong: "INSERT INTO BRANCHES VALUES (21, 'VT001', 'Chi nhánh Vũng Tàu', 'Bà Rịa - Vũng Tàu', 'Miền Nam', '2026-01-02');",
      right: "SELECT name FROM pragma_table_info('BRANCHES');",
      explain: 'Bảng có 7 cột nhưng chỉ đưa 6 giá trị → lỗi "table BRANCHES has 7 columns but 6 values were supplied". Kể cả khi đủ số lượng, thứ tự cột có thể khác bạn nghĩ. Hãy xem danh sách cột (bản đúng) và luôn ghi rõ tên cột trong INSERT.',
    },
    {
      title: 'Chạy từng lệnh chuyển khoản riêng lẻ, không có transaction',
      explain: 'Nếu lệnh trừ tiền chạy xong mà lệnh cộng tiền bị lỗi (sai account_id, mất kết nối…), ở chế độ autocommit tiền đã bị trừ mà không được cộng. Gom các bước vào BEGIN … COMMIT để có thể ROLLBACK khi có bước sai.',
    },
  ],
  quiz: quizzes(id, [
    { question: '`DELETE FROM ACCOUNTS;` (không có WHERE) sẽ:', options: ['Báo lỗi vì thiếu WHERE', 'Xóa toàn bộ dòng trong bảng ACCOUNTS', 'Xóa bảng ACCOUNTS khỏi database', 'Không làm gì'], answer: 1, explanation: 'DELETE không WHERE xóa mọi dòng (bảng vẫn còn, rỗng). Xóa cả bảng là DROP TABLE.' },
    { question: 'Tính chất nào của ACID đảm bảo "trừ tiền A và cộng tiền B cùng thành công hoặc cùng bị hủy"?', options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'], answer: 0, explanation: 'Atomicity – transaction là một khối không thể chia nhỏ.' },
    { question: 'Sau `BEGIN; UPDATE …; ROLLBACK;`, dữ liệu:', options: ['Giữ thay đổi của UPDATE', 'Quay về như trước BEGIN', 'Bị xóa hết', 'Bị khóa vĩnh viễn'], answer: 1, explanation: 'ROLLBACK hủy mọi thay đổi từ lúc BEGIN.' },
    { question: 'Thói quen an toàn trước khi chạy UPDATE/DELETE là:', options: ['Chạy ngay cho nhanh', 'Chạy SELECT với đúng điều kiện WHERE để xem và đếm các dòng sẽ bị ảnh hưởng', 'Xóa index trước', 'Tắt khóa ngoại'], answer: 1, explanation: 'SELECT trước, sửa sau – đối chiếu số dòng với kỳ vọng.' },
    { question: 'Xóa khách hàng còn tài khoản bị lỗi FOREIGN KEY constraint failed. Đây là:', options: ['Lỗi của SQLite cần tắt đi', 'Cơ chế bảo vệ toàn vẹn dữ liệu (Consistency), ngăn tài khoản không có chủ', 'Lỗi mạng', 'Do thiếu COMMIT'], answer: 1, explanation: 'Ràng buộc khóa ngoại giữ dữ liệu nhất quán.' },
  ]),
  summary: [
    'INSERT thêm (luôn liệt kê cột), UPDATE sửa, DELETE xóa – UPDATE/DELETE luôn có WHERE.',
    'SELECT trước, sửa sau: xem và đếm đúng các dòng sẽ bị ảnh hưởng.',
    'BEGIN … COMMIT gom nhiều lệnh thành một đơn vị; ROLLBACK hủy toàn bộ khi có sai sót.',
    'ACID: nguyên tử, nhất quán, cô lập, bền vững – nền tảng để giao dịch ngân hàng an toàn.',
  ],
  terms: [
    { term: 'DML', meaning: 'Data Manipulation Language – nhóm lệnh INSERT, UPDATE, DELETE.' },
    { term: 'Transaction', meaning: 'Giao tác – nhóm lệnh được thực hiện như một đơn vị.' },
    { term: 'COMMIT / ROLLBACK', meaning: 'Ghi nhận / hủy các thay đổi của transaction.' },
    { term: 'Autocommit', meaning: 'Chế độ mỗi lệnh tự ghi nhận ngay khi không mở transaction.' },
    { term: 'ACID', meaning: 'Atomicity, Consistency, Isolation, Durability – bốn tính chất của transaction.' },
    { term: 'Deadlock', meaning: 'Hai transaction chờ khóa của nhau; database hủy một bên.' },
  ],
}

export default lesson
