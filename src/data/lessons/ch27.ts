import type { Lesson } from '@/types'
import { C, CODE, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch27'

const lesson: Lesson = {
  id,
  objectives: [
    'Làm rõ một yêu cầu báo cáo bằng **năm câu hỏi**: đếm cái gì, lọc ai, loại trừ gì, theo ngày nào, chia theo chiều nào.',
    'Viết **định nghĩa chỉ tiêu** ra thành lời trước khi viết SQL, và ghi các giả định vào đầu câu lệnh.',
    'Tìm đúng bảng, cột và giá trị cần dùng bằng mô tả dữ liệu và vài câu truy vấn khám phá.',
    'Tách yêu cầu thành các bước bằng CTE để dễ đọc, dễ kiểm tra.',
  ],
  scenario: [
    'Trưởng phòng nhắn lúc 16 giờ: *"Em gửi chị số khách hàng ưu tiên mở mới trong quý 4, theo chi nhánh nhé."*',
    'Câu này có ít nhất ba cách hiểu. "Mở mới" là khách hàng mới tham gia ngân hàng, hay khách hàng đã có từ trước nhưng mở thêm tài khoản? Đếm khách hàng hay đếm tài khoản? "Theo chi nhánh" là chi nhánh quản lý khách hàng hay chi nhánh mở tài khoản? Trên BANK_DEMO, cách hiểu thứ nhất cho ra **0**, cách hiểu thứ hai cho ra **8**. Viết SQL ngay khi chưa hỏi rõ là cách nhanh nhất để gửi đi một con số sai.',
  ],
  concepts: [
    H('Năm câu hỏi trước khi viết SQL'),
    T(
      ['Câu hỏi', 'Ví dụ với yêu cầu trên', 'Ảnh hưởng tới SQL'],
      [
        ['1. Đếm / cộng **cái gì**?', 'Khách hàng hay tài khoản?', '`COUNT(DISTINCT customer_id)` hay `COUNT(*)`'],
        ['2. Lọc **ai**?', 'Phân khúc PRIORITY; "mở mới" theo ngày nào?', '`WHERE segment = ...`, chọn `joined_date` hay `open_date`'],
        ['3. **Loại trừ** gì?', 'Tài khoản đang chờ kích hoạt (PENDING) có tính không?', "`AND status <> 'PENDING'`"],
        ['4. Theo **ngày nào**?', 'Quý 4 là 01/10–31/12/2025; số liệu chốt tới ngày nào?', 'Điều kiện khoảng ngày'],
        ['5. Chia theo **chiều nào**?', 'Chi nhánh quản lý khách hàng hay chi nhánh mở tài khoản?', '`GROUP BY c.branch_id` hay `a.branch_id`'],
      ],
      'Mỗi câu hỏi tương ứng với một phần của câu SQL',
    ),
    C('tip', 'Hỏi lại người yêu cầu bằng **câu hỏi có lựa chọn** thay vì câu hỏi mở. Ví dụ: *"Chị muốn đếm khách hàng mới tham gia ngân hàng trong quý 4, hay khách hàng ưu tiên có mở thêm tài khoản trong quý 4 ạ?"*. Người bận rộn trả lời câu hỏi có lựa chọn nhanh hơn nhiều.', 'Hỏi sao cho dễ trả lời'),
    H('Viết định nghĩa chỉ tiêu thành lời'),
    P('Sau khi hỏi rõ, viết định nghĩa thành **một đoạn văn ngắn** và gửi lại để người yêu cầu xác nhận. Đoạn văn này về sau trở thành phần chú thích ở đầu câu SQL:'),
    C('info', '**Số khách hàng ưu tiên mới quý 4/2025** = số khách hàng **khác nhau** thuộc phân khúc PRIORITY có **ít nhất một tài khoản mở** trong khoảng 01/10–31/12/2025, **không tính** tài khoản đang ở trạng thái PENDING; chia theo **chi nhánh quản lý khách hàng**.', 'Ví dụ định nghĩa đã được xác nhận'),
    H('Tìm bảng, cột và giá trị'),
    L([
      'Đọc **mô tả dữ liệu** (data dictionary): ở BANK_DEMO là tab *Cấu trúc* trong SQL Playground. Ở đơn vị, hãy xin tài liệu này từ bộ phận quản lý dữ liệu.',
      'Xem cột có những **giá trị nào** trước khi lọc: `SELECT status, COUNT(*) FROM ACCOUNTS GROUP BY status`. Nhờ vậy bạn biết có trạng thái PENDING cần quyết định tính hay không.',
      'Kiểm tra **khoảng ngày** có dữ liệu: `SELECT MIN(open_date), MAX(open_date) FROM ACCOUNTS`.',
      'Một khái niệm nghiệp vụ có thể nằm ở **nhiều bảng**: "chi nhánh" có ở cả CUSTOMERS lẫn ACCOUNTS, và hai cột này không phải lúc nào cũng giống nhau.',
    ]),
    CODE(
      `SELECT name AS ten_cot, type AS kieu
FROM pragma_table_info('ACCOUNTS');`,
      'Xem danh sách cột của một bảng ngay bằng SQL',
    ),
    H('Tách thành các bước bằng CTE'),
    P('Mỗi bước trong định nghĩa trở thành một CTE có tên dễ hiểu: *đối tượng* → *tính toán* → *trình bày*. Khi số liệu bị hỏi lại, bạn chạy riêng từng bước để kiểm tra, thay vì phải gỡ cả một câu lệnh dài.'),
  ],
  syntax: {
    code: `-- YÊU CẦU  : Số khách hàng ưu tiên mới quý 4/2025 theo chi nhánh (chị Lan, phòng KHCN)
-- ĐỊNH NGHĨA: KH PRIORITY có ít nhất 1 tài khoản mở 01/10–31/12/2025, trừ TK PENDING
-- GIẢ ĐỊNH : chi nhánh = chi nhánh quản lý KH (CUSTOMERS.branch_id); đếm mỗi KH 1 lần
-- NGÀY CHỐT: 31/12/2025
WITH doi_tuong AS (          -- Bước 1: ai được tính
  SELECT DISTINCT c.customer_id, c.branch_id
  FROM CUSTOMERS c
  JOIN ACCOUNTS a ON a.customer_id = c.customer_id
  WHERE c.segment = 'PRIORITY'
    AND a.open_date >= '2025-10-01' AND a.open_date <= '2025-12-31'
    AND a.status <> 'PENDING'
)
SELECT b.branch_code, COUNT(*) AS so_kh   -- Bước 2: tính và trình bày
FROM doi_tuong d
JOIN BRANCHES b ON b.branch_id = d.branch_id
GROUP BY b.branch_code;`,
    parts: [
      { token: '-- YÊU CẦU / ĐỊNH NGHĨA / GIẢ ĐỊNH', explain: 'Phần chú thích đầu câu lệnh: ai yêu cầu, định nghĩa đã xác nhận, các giả định tự đặt. Người khác (hoặc chính bạn ba tháng sau) đọc là hiểu câu lệnh tính gì.' },
      { token: 'WITH doi_tuong AS (…)', explain: 'Bước 1: xác định đối tượng được tính. Chạy riêng bước này để xem danh sách cụ thể, kiểm tra từng trường hợp.' },
      { token: 'SELECT DISTINCT', explain: 'Một khách hàng có thể mở nhiều tài khoản. DISTINCT giữ mỗi khách hàng một dòng, đúng với "đếm khách hàng".' },
      { token: 'SELECT … GROUP BY (truy vấn cuối)', explain: 'Bước 2: tổng hợp theo chiều phân tích đã thống nhất và đặt tên cột dễ hiểu cho người nhận.' },
    ],
    note: 'Chương này không có cú pháp mới. Điều mới là thói quen: hỏi rõ, viết định nghĩa, ghi giả định, rồi mới viết SQL.',
  },
  dialect: {
    sqlite: "Xem danh sách cột bằng `pragma_table_info('TEN_BANG')` hoặc tab Cấu trúc của Playground. Chú thích `--` giống nhau trên mọi hệ quản trị.",
    others: [
      { dbms: 'Oracle', note: "Xem cột: `DESC ten_bang` (trong SQL Developer) hoặc `SELECT column_name, data_type FROM all_tab_columns WHERE table_name = 'ACCOUNTS'`. Tên bảng trong từ điển dữ liệu viết **in hoa**." },
      { dbms: 'SQL Server', note: "Xem cột: `EXEC sp_help 'dbo.accounts'` hoặc `SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'accounts'`." },
    ],
  },
  examples: [
    {
      title: 'Cách hiểu 1: khách hàng ưu tiên **mới tham gia** ngân hàng trong quý 4',
      description: 'Lọc theo ngày mở quan hệ `joined_date` của khách hàng.',
      sql: `SELECT COUNT(*) AS so_kh_uu_tien_moi
FROM CUSTOMERS
WHERE segment = 'PRIORITY'
  AND joined_date >= '2025-10-01' AND joined_date <= '2025-12-31';`,
      explanation: 'Kết quả là 0: trong quý 4 không có khách hàng ưu tiên nào mới tham gia. Câu lệnh đúng cú pháp và chạy không lỗi, nhưng nếu người yêu cầu muốn hỏi theo nghĩa khác thì con số 0 này sẽ gây hiểu lầm lớn.',
    },
    {
      title: 'Cách hiểu 2: khách hàng ưu tiên **mở thêm tài khoản** trong quý 4',
      description: 'Đếm cả theo khách hàng lẫn theo tài khoản để thấy hai con số khác nhau.',
      sql: `SELECT COUNT(DISTINCT c.customer_id) AS so_khach_hang,
       COUNT(*)                      AS so_tai_khoan
FROM CUSTOMERS c
JOIN ACCOUNTS a ON a.customer_id = c.customer_id
WHERE c.segment = 'PRIORITY'
  AND a.open_date >= '2025-10-01' AND a.open_date <= '2025-12-31'
  AND a.status <> 'PENDING';`,
      explanation: '8 khách hàng nhưng 10 tài khoản, vì có khách hàng mở hai tài khoản. Cùng một yêu cầu mà có ba con số: 0, 8 và 10. Chỉ người yêu cầu mới biết con số nào đúng ý họ.',
    },
    {
      title: 'Chi nhánh quản lý khách hàng hay chi nhánh mở tài khoản?',
      description: 'So sánh hai cột chi nhánh của cùng các tài khoản ở ví dụ trên.',
      sql: `SELECT c.cif_no,
       a.account_no,
       c.branch_id AS chi_nhanh_quan_ly_kh,
       a.branch_id AS chi_nhanh_mo_tk
FROM CUSTOMERS c
JOIN ACCOUNTS a ON a.customer_id = c.customer_id
WHERE c.segment = 'PRIORITY'
  AND a.open_date >= '2025-10-01' AND a.open_date <= '2025-12-31'
  AND a.status <> 'PENDING'
ORDER BY c.cif_no;`,
      explanation: 'Có 2 khách hàng mở tài khoản ở chi nhánh khác với chi nhánh đang quản lý họ. Chia theo cột nào sẽ cho ra bảng theo chi nhánh khác nhau, dù tổng vẫn vậy. Đây là câu hỏi số 5 trong năm câu hỏi.',
    },
    {
      title: 'Khám phá giá trị của một cột trước khi lọc',
      description: 'Biết có những trạng thái nào thì mới quyết định được tính hay loại.',
      sql: `SELECT status, COUNT(*) AS so_tai_khoan
FROM ACCOUNTS
GROUP BY status
ORDER BY so_tai_khoan DESC;`,
      explanation: 'Có bốn trạng thái: ACTIVE, DORMANT, CLOSED, PENDING. Nếu chỉ viết `status = \'ACTIVE\'` theo thói quen, bạn đã ngầm loại tài khoản ngủ đông (DORMANT) mà không hỏi ai. Mỗi lần loại trừ là một giả định cần ghi lại.',
    },
  ],
  guided: {
    intro: 'Yêu cầu: *"Cho anh danh sách 10 khách hàng doanh nghiệp gửi tiền nhiều nhất để mời dự hội nghị khách hàng."* Ta đi qua từng bước.',
    steps: [
      {
        instruction: 'Bước 1: Làm rõ. "Doanh nghiệp" gồm cả SME lẫn CORPORATE (dùng `customer_type = \'CORPORATE\'`)? "Gửi tiền nhiều nhất" là tổng số dư tiền gửi VND hiện tại? Có tính tài khoản đã đóng không? Giả sử anh trả lời: *có cả SME và CORPORATE; tổng số dư VND hiện tại; chỉ tài khoản ACTIVE và DORMANT*.',
        explain: 'Chưa viết dòng SQL nào nhưng đã chốt được ba quyết định quan trọng. Ghi lại ba quyết định này.',
      },
      {
        instruction: 'Bước 2: Khám phá. Xem `customer_type` có những giá trị nào.',
        sql: `SELECT customer_type, segment, COUNT(*) AS so_kh
FROM CUSTOMERS
GROUP BY customer_type, segment
ORDER BY customer_type, segment;`,
        explain: 'Khách hàng doanh nghiệp (CORPORATE) gồm hai phân khúc SME và CORPORATE. Lọc theo `customer_type` là đủ cho cả hai.',
      },
      {
        instruction: 'Bước 3: Viết câu lệnh theo các bước, có chú thích ở đầu.',
        sql: `-- YÊU CẦU  : Top 10 KH doanh nghiệp gửi tiền nhiều nhất (mời hội nghị)
-- ĐỊNH NGHĨA: tổng số dư VND hiện tại của TK ACTIVE + DORMANT
WITH so_du AS (
  SELECT a.customer_id, SUM(a.balance) AS tong_so_du
  FROM ACCOUNTS a
  WHERE a.currency = 'VND' AND a.status IN ('ACTIVE', 'DORMANT')
  GROUP BY a.customer_id
)
SELECT c.cif_no, TRIM(c.full_name) AS ten_kh, c.segment, s.tong_so_du
FROM so_du s
JOIN CUSTOMERS c ON c.customer_id = s.customer_id
WHERE c.customer_type = 'CORPORATE'
ORDER BY s.tong_so_du DESC, c.cif_no
LIMIT 10;`,
        explain: 'Bước tính số dư tách riêng trong CTE `so_du`. Muốn kiểm tra một khách hàng cụ thể, chỉ cần chạy riêng phần CTE đó.',
      },
      {
        instruction: 'Bước 4: Tự kiểm tra một dòng. Lấy khách hàng đứng đầu và cộng tay số dư từng tài khoản của họ.',
        sql: `SELECT a.account_no, a.status, a.balance
FROM ACCOUNTS a
WHERE a.customer_id = (
  SELECT a2.customer_id FROM ACCOUNTS a2
  JOIN CUSTOMERS c ON c.customer_id = a2.customer_id
  WHERE c.customer_type = 'CORPORATE' AND a2.currency = 'VND' AND a2.status IN ('ACTIVE', 'DORMANT')
  GROUP BY a2.customer_id
  ORDER BY SUM(a2.balance) DESC, MIN(c.cif_no)
  LIMIT 1
)
ORDER BY a.balance DESC;`,
        explain: 'Cộng các tài khoản VND đang ACTIVE hoặc DORMANT phải ra đúng con số ở bước 3. Nếu khách hàng có tài khoản USD hoặc tài khoản đã đóng, chúng phải không được tính.',
      },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Viết định nghĩa chỉ tiêu',
      prompt: 'Phó giám đốc chi nhánh yêu cầu: *"Báo cáo anh số tài khoản tiết kiệm mở mới tháng 12 theo chi nhánh."* Hãy viết: (a) ít nhất **3 câu hỏi làm rõ** bạn sẽ hỏi lại; (b) một **định nghĩa chỉ tiêu** hoàn chỉnh dựa trên câu trả lời bạn giả định; (c) các **giả định** bạn sẽ ghi vào đầu câu SQL. (Bài tự luận)',
      tables: ['ACCOUNTS', 'BRANCHES'],
      hint: 'Dùng năm câu hỏi: đếm cái gì (tài khoản), lọc ai (loại tài khoản nào là "tiết kiệm"), loại trừ gì (PENDING, CLOSED?), theo ngày nào, chia theo chiều nào.',
      solution: `(a) Câu hỏi làm rõ (ví dụ):
1. "Tiết kiệm" chỉ gồm SAVINGS hay gồm cả tiền gửi có kỳ hạn TERM_DEPOSIT ạ?
2. Tài khoản mở trong tháng 12 nhưng đang chờ kích hoạt (PENDING) hoặc đã đóng ngay trong tháng có tính không ạ?
3. Chia theo chi nhánh mở tài khoản hay chi nhánh quản lý khách hàng ạ?
4. Có tính tài khoản ngoại tệ (USD) không ạ?

(b) Định nghĩa (giả định anh trả lời: gồm cả SAVINGS và TERM_DEPOSIT; không tính PENDING; tính cả tài khoản đã đóng;
theo chi nhánh mở tài khoản; mọi loại tiền):
Số tài khoản tiết kiệm mở mới tháng 12/2025 = số tài khoản có account_type IN ('SAVINGS', 'TERM_DEPOSIT'),
open_date từ 01/12/2025 đến 31/12/2025, status khác 'PENDING', đếm theo ACCOUNTS.branch_id.

(c) Giả định ghi đầu câu SQL:
-- Đếm tài khoản (không phải khách hàng); tính cả VND và USD
-- Tài khoản mở rồi đóng ngay trong tháng 12 vẫn được tính là mở mới
-- Chi nhánh = chi nhánh mở tài khoản (ACCOUNTS.branch_id)`,
      explanation: 'Đối chiếu với đáp án: định nghĩa tốt trả lời đủ năm câu hỏi (cái gì, ai, loại trừ gì, ngày nào, chiều nào) và đủ cụ thể để hai người khác nhau viết SQL ra cùng một con số. Câu trả lời giả định của bạn có thể khác đáp án, miễn là được viết rõ ràng.',
      check: { mode: 'self' },
      banking: true,
    },
    {
      difficulty: 'medium',
      title: 'Từ yêu cầu bằng lời đến truy vấn',
      prompt: 'Trưởng phòng bán lẻ nhắn: *"Chị cần biết mỗi chi nhánh có bao nhiêu khách hàng **cá nhân** đang **hoạt động**, **thu nhập khai báo từ 30 triệu/tháng** trở lên mà **chưa từng có khoản vay nào** (kể cả hồ sơ vay đang chờ duyệt), để giao chỉ tiêu bán chéo. Chia theo chi nhánh đang quản lý khách hàng."* Trả về `branch_code`, `so_kh`.',
      tables: ['CUSTOMERS', 'LOANS', 'BRANCHES'],
      hint: "Dịch từng cụm: cá nhân → `customer_type = 'INDIVIDUAL'`; đang hoạt động → `status = 'ACTIVE'`; thu nhập → `monthly_income >= 30000000`; chưa từng vay → `NOT EXISTS` trên LOANS (mọi trạng thái); chi nhánh quản lý → `CUSTOMERS.branch_id`.",
      solution: `-- YÊU CẦU  : KH cá nhân ACTIVE, thu nhập >= 30 triệu, chưa từng có khoản vay, theo chi nhánh quản lý
-- GIẢ ĐỊNH : "chưa từng có khoản vay" = không có dòng nào trong LOANS, ở bất kỳ trạng thái nào
SELECT b.branch_code, COUNT(*) AS so_kh
FROM CUSTOMERS c
JOIN BRANCHES b ON b.branch_id = c.branch_id
WHERE c.customer_type = 'INDIVIDUAL'
  AND c.status = 'ACTIVE'
  AND c.monthly_income >= 30000000
  AND NOT EXISTS (SELECT 1 FROM LOANS l WHERE l.customer_id = c.customer_id)
GROUP BY b.branch_code;`,
      explanation: '118 khách hàng ở 19 chi nhánh. Khách hàng không khai báo thu nhập (`monthly_income` NULL) tự động bị loại vì `NULL >= 30000000` không đúng. Đây cũng là một giả định nên ghi lại và báo cho người yêu cầu biết.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'challenge',
      title: 'Yêu cầu mơ hồ đã được làm rõ',
      prompt: 'Quay lại yêu cầu đầu chương: *"số khách hàng ưu tiên mở mới trong quý 4, theo chi nhánh"*. Bạn hỏi lại và trưởng phòng trả lời: *"Ý chị là khách hàng ưu tiên đã có từ trước nhưng **mở thêm tài khoản** trong quý 4 (01/10–31/12/2025). Tài khoản đang chờ kích hoạt (PENDING) thì không tính. Một khách mở nhiều tài khoản thì **chỉ đếm một lần**. Chia theo **chi nhánh đang quản lý khách hàng**."* Trả về `branch_code`, `so_kh_uu_tien_moi`.',
      tables: ['CUSTOMERS', 'ACCOUNTS', 'BRANCHES'],
      hint: "JOIN CUSTOMERS – ACCOUNTS – BRANCHES. Nối BRANCHES qua `c.branch_id`, không qua `a.branch_id`. Đếm bằng `COUNT(DISTINCT c.customer_id)`. Lọc `segment = 'PRIORITY'`, khoảng `open_date` và `status <> 'PENDING'`.",
      solution: `-- YÊU CẦU  : Số KH ưu tiên mới quý 4/2025 theo chi nhánh
-- ĐỊNH NGHĨA: KH PRIORITY có >= 1 tài khoản mở 01/10–31/12/2025, trừ TK PENDING; mỗi KH đếm 1 lần
-- GIẢ ĐỊNH : chi nhánh = chi nhánh quản lý KH (CUSTOMERS.branch_id)
SELECT b.branch_code, COUNT(DISTINCT c.customer_id) AS so_kh_uu_tien_moi
FROM CUSTOMERS c
JOIN ACCOUNTS a ON a.customer_id = c.customer_id
JOIN BRANCHES b ON b.branch_id = c.branch_id
WHERE c.segment = 'PRIORITY'
  AND a.open_date >= '2025-10-01' AND a.open_date <= '2025-12-31'
  AND a.status <> 'PENDING'
GROUP BY b.branch_code;`,
      explanation: '7 chi nhánh, tổng 8 khách hàng. Ba bẫy trong bài: (1) dùng `COUNT(*)` sẽ ra 10 vì đếm tài khoản; (2) nối BRANCHES qua `a.branch_id` sẽ chia sai 2 khách hàng mở tài khoản ở chi nhánh khác; (3) lọc theo `joined_date` sẽ ra 0. Chi nhánh không có khách hàng nào thì không xuất hiện; nếu người yêu cầu muốn thấy cả chi nhánh 0 thì phải LEFT JOIN từ BRANCHES.',
      check: { mode: 'resultset' },
      banking: true,
    },
  ]),
  mistakes: [
    {
      title: 'Viết SQL trước khi hỏi rõ yêu cầu',
      explain: 'Với cùng một câu "khách hàng ưu tiên mở mới quý 4", ba cách hiểu cho ra 0, 8 và 10. Mất năm phút hỏi lại rẻ hơn rất nhiều so với một báo cáo sai đã được trình lên cấp trên.',
    },
    {
      title: 'Đếm tài khoản khi yêu cầu là đếm khách hàng',
      wrong: `SELECT COUNT(*)
FROM CUSTOMERS c
JOIN ACCOUNTS a ON a.customer_id = c.customer_id
WHERE c.segment = 'PRIORITY'
  AND a.open_date >= '2025-10-01' AND a.status <> 'PENDING';`,
      right: `SELECT COUNT(DISTINCT c.customer_id)
FROM CUSTOMERS c
JOIN ACCOUNTS a ON a.customer_id = c.customer_id
WHERE c.segment = 'PRIORITY'
  AND a.open_date >= '2025-10-01' AND a.status <> 'PENDING';`,
      explain: 'Sau JOIN, mỗi dòng là một **tài khoản**. Khách hàng mở hai tài khoản bị đếm hai lần: 10 thay vì 8. Câu hỏi "đếm cái gì?" quyết định dùng `COUNT(*)` hay `COUNT(DISTINCT …)`.',
    },
    {
      title: 'Lấy nhầm cột chi nhánh',
      wrong: `SELECT a.branch_id, COUNT(DISTINCT c.customer_id) AS so_kh
FROM CUSTOMERS c
JOIN ACCOUNTS a ON a.customer_id = c.customer_id
WHERE c.segment = 'PRIORITY' AND a.open_date >= '2025-10-01' AND a.status <> 'PENDING'
GROUP BY a.branch_id;`,
      right: `SELECT c.branch_id, COUNT(DISTINCT c.customer_id) AS so_kh
FROM CUSTOMERS c
JOIN ACCOUNTS a ON a.customer_id = c.customer_id
WHERE c.segment = 'PRIORITY' AND a.open_date >= '2025-10-01' AND a.status <> 'PENDING'
GROUP BY c.branch_id;`,
      explain: 'Cả CUSTOMERS và ACCOUNTS đều có `branch_id` nhưng ý nghĩa khác nhau: chi nhánh quản lý khách hàng và chi nhánh mở tài khoản. Chọn cột nào phải theo định nghĩa đã thống nhất, không theo cột nào gõ ra trước.',
    },
    {
      title: 'Không ghi lại giả định',
      explain: 'Ba tháng sau có người hỏi "sao tháng trước báo 8 mà giờ chạy lại ra 10?". Nếu đầu câu lệnh có dòng `-- đếm khách hàng, không tính TK PENDING`, bạn trả lời được ngay. Nếu không, bạn phải đoán lại chính suy nghĩ của mình.',
    },
  ],
  quiz: quizzes(id, [
    { question: 'Nhận yêu cầu "số khách hàng mở mới tháng này", việc nên làm **đầu tiên** là:', options: ['Viết SQL đếm CUSTOMERS theo joined_date', 'Hỏi lại: khách hàng mới tham gia hay khách hàng mở thêm tài khoản, có tính tài khoản PENDING không', 'Lấy số tháng trước cộng thêm 10%', 'Đếm ACCOUNTS theo open_date'], answer: 1, explanation: 'Yêu cầu có nhiều cách hiểu; phải làm rõ định nghĩa trước khi viết SQL.' },
    { question: 'Sau khi JOIN CUSTOMERS với ACCOUNTS, muốn đếm **số khách hàng** thì dùng:', options: ['COUNT(*)', 'COUNT(DISTINCT c.customer_id)', 'SUM(1)', 'COUNT(a.account_id)'], answer: 1, explanation: 'Mỗi dòng sau JOIN là một tài khoản; cần DISTINCT để mỗi khách hàng chỉ được đếm một lần.' },
    { question: 'Vì sao nên chạy `SELECT status, COUNT(*) FROM ACCOUNTS GROUP BY status` trước khi viết điều kiện lọc?', options: ['Để câu lệnh chạy nhanh hơn', 'Để biết cột có những giá trị nào, từ đó quyết định rõ tính hay loại từng giá trị', 'Vì SQLite bắt buộc', 'Để tạo chỉ mục'], answer: 1, explanation: 'Khám phá dữ liệu giúp phát hiện các giá trị như PENDING, DORMANT mà bạn cần hỏi lại có tính hay không.' },
    { question: 'Phần chú thích đầu câu SQL nên ghi:', options: ['Tên phần mềm đang dùng', 'Yêu cầu, định nghĩa chỉ tiêu, các giả định và ngày chốt', 'Mật khẩu kết nối database', 'Không cần ghi gì'], answer: 1, explanation: 'Giúp người khác và chính bạn về sau hiểu câu lệnh tính gì, theo giả định nào.' },
    { question: 'Câu hỏi làm rõ nào **dễ trả lời nhất** với người bận rộn?', options: ['"Chị muốn số liệu như thế nào ạ?"', '"Chị muốn đếm khách hàng mới tham gia, hay khách hàng có mở thêm tài khoản trong quý ạ?"', '"Chị giải thích lại yêu cầu được không ạ?"', '"Em làm sao cũng được ạ?"'], answer: 1, explanation: 'Câu hỏi có lựa chọn cụ thể giúp người yêu cầu chỉ cần chọn, không phải diễn đạt lại.' },
  ]),
  summary: [
    'Trước khi viết SQL, trả lời năm câu hỏi: đếm cái gì, lọc ai, loại trừ gì, theo ngày nào, chia theo chiều nào.',
    'Viết định nghĩa chỉ tiêu thành lời, gửi người yêu cầu xác nhận, rồi đưa vào phần chú thích đầu câu lệnh cùng các giả định.',
    'Khám phá dữ liệu trước khi lọc: xem cột có giá trị nào, khoảng ngày nào, khái niệm nằm ở những bảng nào.',
    'Tách câu lệnh thành các bước bằng CTE: đối tượng → tính toán → trình bày, để dễ kiểm tra từng bước.',
  ],
  terms: [
    { term: 'Định nghĩa chỉ tiêu', meaning: 'Mô tả bằng lời chính xác một con số được tính thế nào: tính gì, cho ai, loại trừ gì, theo kỳ nào.' },
    { term: 'Giả định (assumption)', meaning: 'Quyết định bạn tự đặt khi yêu cầu chưa nói rõ; cần ghi lại và báo cho người yêu cầu.' },
    { term: 'Data dictionary (mô tả dữ liệu)', meaning: 'Tài liệu mô tả các bảng, cột, ý nghĩa và giá trị hợp lệ trong cơ sở dữ liệu.' },
    { term: 'Khám phá dữ liệu (data profiling)', meaning: 'Chạy các truy vấn đơn giản để xem cột có giá trị nào, bao nhiêu NULL, khoảng ngày nào trước khi phân tích.' },
    { term: 'Chiều phân tích (dimension)', meaning: 'Tiêu chí để chia nhỏ số liệu: chi nhánh, phân khúc, loại sản phẩm, tháng…' },
  ],
}

export default lesson
