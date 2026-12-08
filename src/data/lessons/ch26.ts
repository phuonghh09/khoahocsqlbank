import type { Lesson } from '@/types'
import { C, DIAGRAM, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch26'

const lesson: Lesson = {
  id,
  objectives: [
    'Mô tả yêu cầu cho công cụ AI đủ rõ để nhận được câu SQL đúng ý: bảng, cột, điều kiện nghiệp vụ, hệ quản trị.',
    'Biết thông tin nào **được** và **không được** đưa vào công cụ AI.',
    'Đọc và kiểm tra câu SQL do AI viết bằng một danh sách kiểm tra cụ thể, phát hiện các lỗi "chạy được nhưng sai số".',
    'Đối chiếu kết quả bằng các phép kiểm tra chéo trước khi dùng số liệu cho báo cáo.',
  ],
  scenario: [
    'Chị Lan ở phòng Kế hoạch nhờ một công cụ AI viết câu SQL "tổng giao dịch thành công tháng 12". Câu SQL chạy ngay, không báo lỗi, ra một con số đẹp. Chị gửi báo cáo lên Ban Giám đốc. Một tuần sau, kiểm toán nội bộ phát hiện số liệu thiếu 3 giao dịch phát sinh ngày 31/12.',
    'AI giúp viết SQL rất nhanh, nhưng **người ký báo cáo vẫn là nhân viên**. Chương này là chương tổng kết: dùng mọi kiến thức đã học để làm việc với AI một cách an toàn – hỏi đúng, kiểm tra đúng, và không làm lộ dữ liệu.',
  ],
  concepts: [
    H('Quy trình 4 bước khi dùng AI viết SQL'),
    T(
      ['Bước', 'Việc cần làm', 'Kiến thức dùng tới'],
      [
        ['1. Mô tả', 'Nêu rõ bảng, cột, điều kiện nghiệp vụ, hệ quản trị, kết quả mong muốn', 'Mô hình dữ liệu (Ch.2), cấu trúc BANK_DEMO'],
        ['2. Đọc', 'Đọc từng mệnh đề: FROM/JOIN lấy gì, WHERE lọc gì, GROUP BY gộp theo gì', 'Toàn bộ Level 02–03'],
        ['3. Đối chiếu', 'Kiểm tra chéo số liệu: tổng các nhóm = tổng chung, số dòng hợp lý, so với báo cáo cũ', 'Tổng hợp, đối soát (Ch.12–13, 20)'],
        ['4. Chịu trách nhiệm', 'Hiểu và giải thích được câu SQL trước khi dùng số liệu', '—'],
      ],
    ),
    H('Mô tả yêu cầu như thế nào?'),
    P('AI không biết quy ước nội bộ của bạn. "Doanh số tháng 12" có tính giao dịch thất bại không? Có tính tài khoản USD không? Một yêu cầu tốt trả lời trước những câu hỏi đó.'),
    DIAGRAM(
      `Hệ quản trị: SQLite.
Bảng: TRANSACTIONS(txn_id, account_id, txn_time TEXT 'YYYY-MM-DD HH:MM:SS',
                   txn_type 'DEBIT'/'CREDIT', amount, channel, status, reversal_of)
Yêu cầu: số giao dịch và tổng amount của tháng 12/2025.
Quy ước: chỉ tính status = 'SUCCESS'; tính đủ mọi giờ của ngày 31/12.
Kết quả: 1 dòng, 2 cột: so_gd, tong_tien.
Hãy giải thích từng mệnh đề của câu SQL.`,
      'Mẫu yêu cầu gửi AI – chỉ mô tả cấu trúc, không có dữ liệu thật',
    ),
    H('Được và không được đưa vào AI'),
    T(
      ['Được đưa (thường là an toàn)', 'Không được đưa'],
      [
        ['Tên bảng, tên cột, kiểu dữ liệu của database **giả lập** hoặc đã được phép chia sẻ', 'Dữ liệu khách hàng thật: họ tên, số giấy tờ, số tài khoản, số dư, giao dịch'],
        ['Mô tả nghiệp vụ chung: "chỉ tính giao dịch thành công"', 'Kết quả truy vấn từ hệ thống thật, file xuất báo cáo nội bộ'],
        ['Câu SQL không chứa giá trị nhạy cảm', 'Mật khẩu, chuỗi kết nối, địa chỉ máy chủ, cấu trúc hệ thống lõi khi chưa được phép'],
      ],
    ),
    C('warning', 'Việc được dùng công cụ AI nào, với loại dữ liệu nào, do **chính sách của tổ chức** quyết định. Nhiều ngân hàng chỉ cho dùng công cụ AI nội bộ đã được phê duyệt. Bảng trên chỉ là nguyên tắc chung để tham khảo; khi chưa chắc, hãy hỏi bộ phận An toàn thông tin trước.', 'Theo chính sách của tổ chức'),
    H('Danh sách kiểm tra câu SQL do AI viết'),
    L([
      '**Đúng hệ quản trị?** AI hay trộn cú pháp: `TOP 10`, `GETDATE()`, `DATEADD` (SQL Server) không chạy trên SQLite.',
      '**Lọc ngày** có bỏ sót giờ cuối ngày không? `BETWEEN \'2025-12-01\' AND \'2025-12-31\'` bỏ sót giao dịch sau 00:00:00 ngày 31.',
      '**Trạng thái** có đúng quy ước không? Có loại giao dịch FAILED, REVERSED; tài khoản CLOSED không?',
      '**JOIN** có làm nhân bản số liệu không? JOIN hai bảng con (ACCOUNTS, LOANS) rồi SUM là dấu hiệu fan-out.',
      '**LEFT JOIN + COUNT(*)** có đếm nhóm rỗng thành 1 không? Phải dùng `COUNT(cot)`.',
      '**NULL**: có `NOT IN` với cột có thể NULL, có `= NULL` không?',
      '**Có lọc mất nhóm** cần hiển thị không (chi nhánh đã đóng, tháng không có số liệu)?',
    ]),
    H('Kiểm tra chéo kết quả'),
    L([
      '**Tổng các nhóm = tổng chung:** cộng kết quả GROUP BY phải bằng SUM trên toàn bộ dữ liệu cùng điều kiện.',
      '**Số dòng hợp lý:** báo cáo theo chi nhánh phải có 20 dòng (hoặc 19 nếu chỉ tính chi nhánh hoạt động), không phải 2.000.',
      '**Kiểm tra mẫu:** chọn 1–2 đối tượng, tự tính bằng câu SQL đơn giản rồi so với kết quả AI.',
      '**So với kỳ trước:** con số chênh lệch bất thường so với tháng trước là tín hiệu cần kiểm tra lại.',
    ]),
  ],
  syntax: {
    code: `-- Kiểm tra chéo 1: tổng các nhóm phải bằng tổng chung
SELECT (SELECT SUM(amount) FROM bang WHERE dieu_kien)                 AS tong_chung,
       (SELECT SUM(t) FROM (SELECT SUM(amount) AS t FROM bang
                            WHERE dieu_kien GROUP BY nhom))           AS tong_cac_nhom;

-- Kiểm tra chéo 2: tự tính một đối tượng mẫu bằng câu đơn giản
SELECT SUM(balance) FROM ACCOUNTS WHERE branch_id = 1 AND …;`,
    parts: [
      { token: 'tong_chung', explain: 'Tính trực tiếp trên toàn bộ dữ liệu với cùng điều kiện lọc.' },
      { token: 'tong_cac_nhom', explain: 'Cộng lại kết quả theo nhóm. Hai con số phải bằng nhau; lệch là có dòng bị nhân bản hoặc bị bỏ sót.' },
      { token: 'đối tượng mẫu', explain: 'Một chi nhánh, một khách hàng – tính bằng câu SQL ngắn nhất có thể để so với báo cáo.' },
    ],
    note: 'Các phép kiểm tra chéo này dùng được cho mọi báo cáo, không riêng gì câu SQL do AI viết.',
  },
  dialect: {
    sqlite: 'Khi hỏi AI, luôn ghi rõ "SQLite" (hoặc hệ quản trị bạn đang dùng). Ngày giờ trong BANK_DEMO lưu dạng chuỗi `YYYY-MM-DD HH:MM:SS`, xử lý bằng `DATE`, `STRFTIME`, `JULIANDAY`; giới hạn dòng bằng `LIMIT`.',
    others: [
      { dbms: 'SQL Server', note: 'AI hay dùng `TOP`, `GETDATE()`, `DATEADD`, `DATEDIFF` – các hàm này không có trên SQLite.' },
      { dbms: 'Oracle', note: '`SYSDATE`, `ROWNUM`, `FETCH FIRST n ROWS ONLY`, `TO_DATE` – cũng không chạy trên SQLite.' },
      { dbms: 'PostgreSQL / MySQL', note: '`ILIKE`, `DATE_TRUNC`, `NOW()`, `DATE_FORMAT` – nếu AI dùng, cần đổi sang hàm tương ứng của SQLite.' },
    ],
  },
  examples: [
    {
      title: 'Lỗi lọc ngày: AI dùng BETWEEN với cột có giờ',
      description: 'Đặt cách AI viết và cách đúng cạnh nhau trong một câu để so sánh.',
      sql: `SELECT
  (SELECT COUNT(*) FROM TRANSACTIONS
   WHERE status = 'SUCCESS'
     AND txn_time BETWEEN '2025-12-01' AND '2025-12-31') AS cach_ai_viet,
  (SELECT COUNT(*) FROM TRANSACTIONS
   WHERE status = 'SUCCESS'
     AND txn_time >= '2025-12-01' AND txn_time < '2026-01-01') AS cach_dung;`,
      explanation: 'Cách AI viết ra 1.258, cách đúng ra 1.261 giao dịch. `\'2025-12-31 08:15:00\'` lớn hơn `\'2025-12-31\'` khi so sánh chuỗi, nên giao dịch trong ngày 31 bị loại. Câu sai vẫn chạy bình thường, không báo lỗi – đây là kiểu sai nguy hiểm nhất.',
    },
    {
      title: 'Phát hiện fan-out bằng kiểm tra mẫu',
      description: 'So tổng số dư chi nhánh 1 theo câu "AI viết" (JOIN cả ACCOUNTS và LOANS) với cách tính trực tiếp.',
      sql: `SELECT
  (SELECT SUM(a.balance)
   FROM BRANCHES b
   JOIN ACCOUNTS a ON a.branch_id = b.branch_id
                  AND a.currency = 'VND' AND a.status = 'ACTIVE'
   JOIN LOANS l    ON l.branch_id = b.branch_id
                  AND l.status IN ('ACTIVE', 'OVERDUE')
   WHERE b.branch_id = 1) AS so_du_theo_ai,
  (SELECT SUM(balance)
   FROM ACCOUNTS
   WHERE branch_id = 1 AND currency = 'VND' AND status = 'ACTIVE') AS so_du_tinh_truc_tiep;`,
      explanation: 'Câu "AI viết" cho khoảng 492 tỷ đồng, tính trực tiếp chỉ khoảng 18,2 tỷ đồng – lệch gần 27 lần, vì mỗi tài khoản bị lặp lại theo số khoản vay của chi nhánh. Một phép kiểm tra mẫu đơn giản đủ để phát hiện.',
    },
    {
      title: 'Kiểm tra chéo: tổng các nhóm bằng tổng chung',
      description: 'Tổng tiền giao dịch thành công theo kênh, cộng lại, phải bằng tổng toàn bộ.',
      sql: `SELECT
  (SELECT SUM(amount) FROM TRANSACTIONS WHERE status = 'SUCCESS') AS tong_chung,
  (SELECT SUM(tong) FROM (
     SELECT channel, SUM(amount) AS tong
     FROM TRANSACTIONS
     WHERE status = 'SUCCESS'
     GROUP BY channel
  )) AS tong_cac_kenh;`,
      explanation: 'Hai con số bằng nhau (khoảng 242,6 tỷ đồng) – báo cáo theo kênh không bị mất hay lặp dòng. Hãy áp dụng phép kiểm tra này cho mọi báo cáo GROUP BY trước khi gửi đi.',
    },
  ],
  guided: {
    intro: 'Giả sử AI trả về câu SQL đếm khách hàng theo chi nhánh. Kiểm tra từng bước theo danh sách.',
    steps: [
      { instruction: 'Bước 1 – Chạy câu SQL AI đưa ra và quan sát kết quả.', sql: `SELECT b.branch_code, COUNT(*) AS so_kh
FROM BRANCHES b
LEFT JOIN CUSTOMERS c ON c.branch_id = b.branch_id
GROUP BY b.branch_id, b.branch_code
ORDER BY so_kh;`, explain: 'Chi nhánh PQ001 (đã đóng, không có khách hàng) hiện `so_kh = 1`. Kết quả trông hợp lý nếu đọc lướt.' },
      { instruction: 'Bước 2 – Kiểm tra mẫu: đếm trực tiếp khách hàng của PQ001.', sql: `SELECT COUNT(*) AS so_kh_pq001
FROM CUSTOMERS
WHERE branch_id = (SELECT branch_id FROM BRANCHES WHERE branch_code = 'PQ001');`, explain: 'Kết quả là 0 – mâu thuẫn với câu của AI.' },
      { instruction: 'Bước 3 – Kiểm tra chéo: tổng các chi nhánh phải bằng tổng số khách hàng (1.000).', sql: `SELECT SUM(so_kh) AS tong_theo_chi_nhanh FROM (
  SELECT COUNT(*) AS so_kh
  FROM BRANCHES b
  LEFT JOIN CUSTOMERS c ON c.branch_id = b.branch_id
  GROUP BY b.branch_id
);`, explain: 'Ra 1.001 thay vì 1.000. Nguyên nhân: `COUNT(*)` đếm cả dòng rỗng do LEFT JOIN sinh ra. Sửa thành `COUNT(c.customer_id)`.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Sửa câu SQL AI viết: giao dịch tháng 12',
      prompt: "Yêu cầu: **số giao dịch** (`so_gd`) và **tổng tiền** (`tong_tien`) của các giao dịch `status = 'SUCCESS'` trong **tháng 12/2025**, tính đủ mọi giờ. AI trả về câu sau – hãy tìm lỗi và viết lại cho đúng:\n\n`SELECT COUNT(*) AS so_gd, SUM(amount) AS tong_tien FROM TRANSACTIONS WHERE status = 'SUCCESS' AND txn_time BETWEEN '2025-12-01' AND '2025-12-31';`",
      tables: ['TRANSACTIONS'],
      hint: "`txn_time` có cả giờ. Dùng `txn_time >= '2025-12-01' AND txn_time < '2026-01-01'`.",
      solution: `SELECT COUNT(*) AS so_gd, SUM(amount) AS tong_tien
FROM TRANSACTIONS
WHERE status = 'SUCCESS'
  AND txn_time >= '2025-12-01'
  AND txn_time < '2026-01-01';`,
      explanation: 'Đúng là 1.261 giao dịch với tổng 34.804.270.000 đ. Câu của AI bỏ sót 3 giao dịch ngày 31/12 – đúng tình huống ở đầu bài. Cách lọc "từ đầu kỳ, nhỏ hơn đầu kỳ sau" luôn an toàn với cột có giờ.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Sửa câu SQL AI viết: khách hàng theo chi nhánh',
      prompt: "Yêu cầu: số khách hàng của **mọi chi nhánh** (kể cả chi nhánh không có khách hàng), trả về `branch_code`, `so_kh`. AI trả về câu sau – hãy tìm lỗi và viết lại:\n\n`SELECT b.branch_code, COUNT(*) AS so_kh FROM BRANCHES b LEFT JOIN CUSTOMERS c ON c.branch_id = b.branch_id GROUP BY b.branch_id, b.branch_code;`",
      tables: ['BRANCHES', 'CUSTOMERS'],
      hint: 'Với chi nhánh không có khách hàng, LEFT JOIN vẫn sinh ra 1 dòng (cột của CUSTOMERS là NULL). Đếm cột nào thì dòng đó không được tính?',
      solution: `SELECT b.branch_code, COUNT(c.customer_id) AS so_kh
FROM BRANCHES b
LEFT JOIN CUSTOMERS c ON c.branch_id = b.branch_id
GROUP BY b.branch_id, b.branch_code;`,
      explanation: '`COUNT(*)` đếm mọi dòng, kể cả dòng rỗng của chi nhánh PQ001, nên ra 1 thay vì 0; tổng toàn hệ thống thành 1.001. `COUNT(c.customer_id)` bỏ qua NULL nên đếm đúng. Phép kiểm tra "tổng các nhóm = tổng chung" phát hiện ngay lỗi này.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Sửa câu SQL AI viết: số dư và dư nợ theo chi nhánh',
      prompt: "Yêu cầu: với **mọi chi nhánh**, trả về `branch_code`, `tong_so_du` (tổng `balance` của tài khoản `currency = 'VND'`, `status = 'ACTIVE'`) và `tong_du_no` (tổng `outstanding_balance` của khoản vay `ACTIVE` hoặc `OVERDUE`); chi nhánh không có số liệu thì hiện 0. AI trả về câu sau – câu này có **hai** lỗi, hãy viết lại cho đúng:\n\n`SELECT b.branch_code, SUM(a.balance) AS tong_so_du, SUM(l.outstanding_balance) AS tong_du_no FROM BRANCHES b JOIN ACCOUNTS a ON a.branch_id = b.branch_id AND a.currency = 'VND' AND a.status = 'ACTIVE' JOIN LOANS l ON l.branch_id = b.branch_id AND l.status IN ('ACTIVE', 'OVERDUE') GROUP BY b.branch_id, b.branch_code;`",
      tables: ['BRANCHES', 'ACCOUNTS', 'LOANS'],
      hint: 'Lỗi 1: JOIN hai bảng con cùng lúc rồi SUM → fan-out; hãy tổng hợp từng bảng trong CTE riêng. Lỗi 2: JOIN thường làm mất chi nhánh không có số liệu; dùng LEFT JOIN từ BRANCHES và COALESCE.',
      solution: `WITH so_du AS (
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
SELECT b.branch_code,
       COALESCE(so_du.tong_so_du, 0) AS tong_so_du,
       COALESCE(du_no.tong_du_no, 0) AS tong_du_no
FROM BRANCHES b
LEFT JOIN so_du ON so_du.branch_id = b.branch_id
LEFT JOIN du_no ON du_no.branch_id = b.branch_id;`,
      explanation: 'Câu của AI nhân bản số liệu (chi nhánh HN001: số dư thành khoảng 492 tỷ thay vì 18,2 tỷ) và làm mất chi nhánh PQ001. Bài này tổng hợp kiến thức JOIN (Ch.14), CTE (Ch.22) và kiểm tra chéo (Ch.26). Kết quả đúng có 20 dòng.',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    {
      title: 'Tin rằng "chạy không lỗi" nghĩa là đúng',
      explain: 'Các lỗi trong chương này (BETWEEN, COUNT(*), fan-out) đều chạy trơn tru và cho ra con số trông hợp lý. Luôn làm ít nhất một phép kiểm tra chéo trước khi dùng số liệu.',
    },
    {
      title: 'Dán dữ liệu thật vào công cụ AI',
      explain: 'Dán kết quả truy vấn, file báo cáo hay danh sách khách hàng vào chatbot để "nhờ phân tích" là làm lộ dữ liệu ra ngoài tổ chức. Chỉ mô tả **cấu trúc** (tên bảng, cột, kiểu) và yêu cầu; dùng công cụ AI đã được tổ chức phê duyệt.',
    },
    {
      title: 'Yêu cầu mơ hồ',
      wrong: 'Viết SQL tính doanh số tháng 12.',
      right: "SELECT COUNT(*) AS so_gd, SUM(amount) AS tong_tien\nFROM TRANSACTIONS\nWHERE status = 'SUCCESS'\n  AND txn_time >= '2025-12-01' AND txn_time < '2026-01-01';",
      explain: 'Yêu cầu mơ hồ để AI tự đoán: doanh số là gì, tính trạng thái nào, hệ quản trị nào. Mô tả đủ quy ước (như mẫu ở phần khái niệm) sẽ nhận được câu SQL đúng như bản đúng.',
    },
  ],
  quiz: quizzes(id, [
    { question: 'Thông tin nào **không** nên đưa vào công cụ AI bên ngoài?', options: ['Tên bảng và tên cột của database giả lập', 'Danh sách khách hàng kèm số dư xuất từ hệ thống thật', 'Câu hỏi "LEFT JOIN khác JOIN thế nào?"', 'Mô tả "chỉ tính giao dịch thành công"'], answer: 1, explanation: 'Dữ liệu khách hàng thật không được đưa ra ngoài tổ chức.' },
    { question: "`txn_time BETWEEN '2025-12-01' AND '2025-12-31'` với txn_time có giờ sẽ:", options: ['Đúng hoàn toàn', 'Bỏ sót giao dịch sau 00:00:00 ngày 31/12', 'Lấy thừa tháng 1', 'Báo lỗi'], answer: 1, explanation: "Dùng `>= '2025-12-01' AND < '2026-01-01'`." },
    { question: 'Báo cáo theo chi nhánh có tổng các nhóm = 1.001 trong khi tổng khách hàng là 1.000. Nguyên nhân có thể là:', options: ['Dữ liệu bị hỏng', 'COUNT(*) sau LEFT JOIN đếm nhóm rỗng thành 1', 'SQLite tính sai', 'Thiếu ORDER BY'], answer: 1, explanation: 'Dùng COUNT(cot_cua_bang_ben_phai).' },
    { question: 'Cách nhanh nhất để phát hiện fan-out trong câu SQL do AI viết là:', options: ['Chạy lại nhiều lần', 'Tự tính một đối tượng mẫu bằng câu SQL đơn giản và so sánh', 'Thêm ORDER BY', 'Đổi tên cột'], answer: 1, explanation: 'Kiểm tra mẫu cho thấy ngay số liệu bị nhân lên.' },
    { question: 'AI trả về câu có `SELECT TOP 10 … WHERE txn_time > GETDATE()`. Trên SQLite câu này:', options: ['Chạy bình thường', 'Báo lỗi vì TOP và GETDATE() là cú pháp SQL Server', 'Tự chuyển thành LIMIT', 'Trả về 10 dòng ngẫu nhiên'], answer: 1, explanation: 'Luôn ghi rõ hệ quản trị trong yêu cầu gửi AI.' },
  ]),
  summary: [
    'AI viết SQL nhanh, nhưng người dùng số liệu phải hiểu và chịu trách nhiệm về câu SQL.',
    'Mô tả yêu cầu đủ rõ: hệ quản trị, bảng, cột, quy ước nghiệp vụ, kết quả mong muốn – không kèm dữ liệu thật.',
    'Đọc câu SQL theo danh sách kiểm tra: lọc ngày, trạng thái, JOIN/fan-out, COUNT sau LEFT JOIN, NULL, nhóm bị mất.',
    'Kiểm tra chéo trước khi dùng: tổng các nhóm = tổng chung, số dòng hợp lý, tự tính đối tượng mẫu.',
  ],
  terms: [
    { term: 'Prompt', meaning: 'Câu yêu cầu gửi cho công cụ AI.' },
    { term: 'Kiểm tra chéo (Cross-check)', meaning: 'Đối chiếu một con số bằng một cách tính độc lập.' },
    { term: 'Kiểm tra mẫu (Spot check)', meaning: 'Tự tính lại cho một vài đối tượng để so với kết quả.' },
    { term: 'Fan-out', meaning: 'Số dòng bị nhân lên do JOIN, làm tổng bị phóng đại.' },
    { term: 'Hallucination', meaning: 'AI tạo ra nội dung trông hợp lý nhưng sai (ví dụ cột hoặc hàm không tồn tại).' },
  ],
}

export default lesson
