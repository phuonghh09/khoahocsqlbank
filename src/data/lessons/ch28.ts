import type { Lesson } from '@/types'
import { C, CODE, DIAGRAM, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch28'

const lesson: Lesson = {
  id,
  objectives: [
    'Phân biệt **số liệu thời điểm** (số dư, dư nợ) với **số liệu thời kỳ** (doanh số giao dịch) và biết loại nào được cộng qua các ngày.',
    'Lấy **số dư cuối kỳ** đúng ngày chốt từ bảng số dư theo ngày `DAILY_BALANCES`, không dùng số dư hiện tại cho báo cáo kỳ cũ.',
    'Tính **số dư bình quân** ngày trong tháng và hiểu vì sao chia cho số ngày của tháng thay vì dùng `AVG`.',
    'So sánh số dư cuối tháng này với tháng trước để tính tăng trưởng huy động.',
  ],
  scenario: [
    'Ngày 05/01/2026, trưởng phòng nhắn: *"Em gửi chị số dư huy động VND cuối tháng 11 của từng chi nhánh, kèm số dư bình quân tháng 12 nhé."*',
    'Bạn mở bảng `ACCOUNTS` và thấy cột `balance`. Nhưng đó là số dư **hiện tại** (ngày 31/12/2025), không phải số dư ngày 30/11. Số dư bình quân tháng 12 lại càng không có sẵn ở đâu. Chương này dùng bảng mới **DAILY_BALANCES**: số dư cuối ngày của từng tài khoản, mỗi ngày một dòng, giống các bảng số dư trong kho dữ liệu (DWH) của ngân hàng.',
  ],
  concepts: [
    H('Số liệu thời điểm và số liệu thời kỳ'),
    T(
      ['', 'Số liệu thời điểm (stock)', 'Số liệu thời kỳ (flow)'],
      [
        ['Ý nghĩa', 'Giá trị **tại một ngày**', 'Tổng phát sinh **trong một khoảng thời gian**'],
        ['Ví dụ', 'Số dư tài khoản, dư nợ, số tài khoản đang mở', 'Doanh số giao dịch, số tài khoản mở mới, tiền lãi đã trả'],
        ['Báo cáo tháng lấy', 'Giá trị ngày cuối tháng, hoặc bình quân các ngày', 'Cộng tất cả phát sinh trong tháng'],
        ['Cộng qua các ngày?', '**Không**, cộng lại là sai', 'Có'],
      ],
      'Câu hỏi đầu tiên khi nhận yêu cầu báo cáo: chỉ tiêu này thuộc loại nào?',
    ),
    H('Bảng số dư theo ngày (snapshot)'),
    P('Hệ thống ngân hàng chốt số dư mỗi cuối ngày và lưu thành một "ảnh chụp" (snapshot). Mỗi tài khoản có một dòng cho mỗi ngày. Bảng `DAILY_BALANCES` trong BANK_DEMO có số dư từ 01/10 đến 31/12/2025, khoảng 120.000 dòng.'),
    DIAGRAM(
      `DAILY_BALANCES (một phần dữ liệu của tài khoản TK00001248)
┌────────────┬──────────────┬────────────┐
│ account_id │ balance_date │ balance    │
├────────────┼──────────────┼────────────┤
│ 1248       │ 2025-11-26   │ 17.172.000 │
│ 1248       │ 2025-11-27   │ 18.641.000 │  ← nhận chuyển khoản 1.469.000
│ 1248       │ 2025-11-28   │ 18.588.000 │  ← chi 53.000
│ 1248       │ 2025-11-29   │ 18.588.000 │  ← không phát sinh: số dư giữ nguyên
│ 1248       │ 2025-11-30   │ 18.588.000 │  ← số dư cuối tháng 11
└────────────┴──────────────┴────────────┘`,
      'Mỗi ngày một dòng, kể cả ngày không có giao dịch',
    ),
    L([
      'Bảng **không có cột loại tiền**: số dư theo loại tiền của tài khoản. Muốn tính tổng VND phải `JOIN ACCOUNTS` và lọc `currency = \'VND\'`.',
      'Tài khoản chỉ có dòng trong những ngày đang mở: tài khoản mở ngày 15/11 không có dòng trước ngày đó.',
      'Ngoài giao dịch trong `TRANSACTIONS`, số dư còn thay đổi do lãi, phí, giao dịch nội bộ không có trong mẫu. Vì vậy số dư không phải lúc nào cũng tính lại được từ bảng giao dịch.',
    ]),
    H('Số dư cuối kỳ'),
    P('Số dư cuối kỳ là số dư **đúng ngày chốt**: ngày cuối tháng, cuối quý hoặc cuối năm. Chỉ cần lọc một ngày duy nhất.'),
    CODE(
      `SELECT d.balance_date, SUM(d.balance) AS tong_so_du_vnd
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND'
  AND d.balance_date IN ('2025-10-31', '2025-11-30', '2025-12-31')
GROUP BY d.balance_date
ORDER BY d.balance_date;`,
      'Số dư VND cuối ba tháng của quý 4',
    ),
    H('Số dư bình quân'),
    P('Số dư cuối kỳ chỉ phản ánh **một ngày**. Một khách hàng nộp 10 tỷ vào ngày 30/11 rồi rút ra ngày 01/12 sẽ làm số dư cuối tháng 11 "đẹp" bất thường. Vì vậy nhiều chỉ tiêu dùng **số dư bình quân**:'),
    C('info', '**Số dư bình quân tháng = (tổng số dư cuối ngày của tất cả các ngày trong tháng) ÷ (số ngày của tháng)**\n\nTháng 11 có 30 ngày, tháng 12 có 31 ngày. Ngày tài khoản chưa mở được tính là 0, nên luôn chia cho số ngày của tháng, không chia cho số dòng.', 'Công thức'),
    C('warning', '`AVG(balance)` chia tổng cho **số dòng**, tức là số "tài khoản × ngày". Kết quả là số dư bình quân **của một tài khoản**, không phải số dư bình quân của cả chi nhánh. Với tài khoản thanh toán VND tháng 12, `AVG` cho khoảng 34 triệu, trong khi số dư bình quân cả nhóm là khoảng 27,6 tỷ.', 'Không dùng AVG cho số dư bình quân của nhóm'),
    C('bank', 'Cách tính số dư bình quân dùng trong chương này **chỉ là ví dụ đào tạo**. Thực tế mỗi tổ chức quy định riêng: tính theo ngày lịch hay ngày làm việc, có loại trừ tài khoản nào không… Luôn hỏi rõ định nghĩa chỉ tiêu trước khi tính.', 'Lưu ý nghiệp vụ'),
  ],
  syntax: {
    code: `-- Số dư cuối kỳ: lọc đúng MỘT ngày chốt
SELECT nhom, SUM(d.balance) AS so_du_cuoi_ky
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND'
  AND d.balance_date = '2025-11-30'
GROUP BY nhom;

-- Số dư bình quân: cộng mọi ngày trong kỳ rồi chia số ngày của kỳ
SELECT nhom, ROUND(SUM(d.balance) / 31.0, 0) AS so_du_binh_quan
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND'
  AND d.balance_date >= '2025-12-01' AND d.balance_date < '2026-01-01'
GROUP BY nhom;`,
    parts: [
      { token: "balance_date = 'ngày chốt'", explain: 'Số dư cuối kỳ chỉ lấy **một** ngày. Không dùng khoảng ngày, nếu không sẽ cộng số dư của nhiều ngày.' },
      { token: '>= ngày đầu AND < ngày đầu kỳ sau', explain: 'Khoảng ngày của kỳ khi tính bình quân. Viết `< ngày đầu kỳ sau` để không phải nhớ tháng có 30 hay 31 ngày.' },
      { token: 'SUM(...) / 31.0', explain: 'Chia cho **số ngày của kỳ**, không dùng AVG. Viết `31.0` để phép chia ra số thập phân.' },
      { token: "JOIN ACCOUNTS … currency = 'VND'", explain: 'DAILY_BALANCES không có loại tiền. Phải JOIN để lọc, tránh cộng lẫn USD vào VND.' },
    ],
    note: 'Trong kho dữ liệu thật, bảng snapshot thường được chia theo ngày (partition). Luôn có điều kiện lọc `balance_date` để câu lệnh chạy nhanh.',
  },
  dialect: {
    sqlite: "BANK_DEMO lưu ngày dạng chuỗi `'YYYY-MM-DD'`, so sánh chuỗi đúng thứ tự thời gian. Số ngày của tháng có thể tính bằng `strftime('%d', date(ngay, 'start of month', '+1 month', '-1 day'))`.",
    others: [
      { dbms: 'Oracle', note: "Ngày chốt viết `DATE '2025-11-30'`. Ngày cuối tháng: `LAST_DAY(d)`; số ngày của tháng: `EXTRACT(DAY FROM LAST_DAY(d))`. Nếu cột ngày có cả giờ, dùng khoảng `>= DATE '2025-11-30' AND < DATE '2025-12-01'`." },
      { dbms: 'SQL Server', note: "Ngày chốt viết `'20251130'`. Ngày cuối tháng: `EOMONTH(d)`; số ngày của tháng: `DAY(EOMONTH(d))`. Chia cho số nguyên cũng phải có `.0` để không mất phần thập phân." },
    ],
  },
  examples: [
    {
      title: 'Số dư một tài khoản qua các ngày',
      description: 'Xem dữ liệu snapshot trông như thế nào trước khi tổng hợp.',
      sql: `SELECT balance_date, balance
FROM DAILY_BALANCES
WHERE account_id = 1248
  AND balance_date >= '2025-11-24' AND balance_date < '2025-12-04'
ORDER BY balance_date;`,
      explanation: 'Mười dòng cho mười ngày. Số dư chỉ đổi vào các ngày có giao dịch: tăng 1.469.000 ngày 27/11, giảm 53.000 ngày 28/11, giảm 12.614.000 ngày 02/12. Những ngày không có giao dịch, số dư giữ nguyên nhưng **vẫn có dòng**.',
    },
    {
      title: 'Số dư cuối tháng 11 theo chi nhánh',
      description: 'Đúng yêu cầu đầu tiên của trưởng phòng.',
      sql: `SELECT b.branch_code, b.branch_name,
       SUM(d.balance) AS so_du_cuoi_t11
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
JOIN BRANCHES b ON b.branch_id = a.branch_id
WHERE a.currency = 'VND'
  AND d.balance_date = '2025-11-30'
GROUP BY b.branch_id, b.branch_code, b.branch_name
ORDER BY so_du_cuoi_t11 DESC;`,
      explanation: '19 chi nhánh có tài khoản VND ngày 30/11. Cộng cột `so_du_cuoi_t11` của 19 dòng sẽ ra 330.122.409.000, đúng bằng tổng toàn hàng ở khối mã phía trên: một cách tự kiểm tra nhanh.',
    },
    {
      title: 'Cuối kỳ và bình quân tháng 12 theo loại tài khoản',
      description: 'Đặt hai chỉ tiêu cạnh nhau để thấy chúng khác nhau thế nào.',
      sql: `SELECT a.account_type,
       SUM(CASE WHEN d.balance_date = '2025-12-31' THEN d.balance END) AS so_du_cuoi_t12,
       ROUND(SUM(d.balance) / 31.0, 0) AS so_du_binh_quan_t12
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND'
  AND d.balance_date >= '2025-12-01' AND d.balance_date < '2026-01-01'
GROUP BY a.account_type
ORDER BY a.account_type;`,
      explanation: 'Tài khoản thanh toán (CURRENT) có số dư cuối tháng 12 khoảng 22,9 tỷ nhưng bình quân tháng khoảng 27,6 tỷ: tiền đã rút ra nhiều vào cuối tháng. Chỉ nhìn số cuối kỳ sẽ bỏ lỡ diễn biến này. `CASE WHEN` lấy riêng ngày 31/12 trong cùng một lần quét dữ liệu cả tháng.',
    },
    {
      title: 'Tăng trưởng huy động cuối tháng so với tháng trước',
      description: 'Kết hợp số dư cuối kỳ với LAG (Chương 23).',
      sql: `WITH cuoi_thang AS (
  SELECT d.balance_date AS ngay_chot, SUM(d.balance) AS so_du
  FROM DAILY_BALANCES d
  JOIN ACCOUNTS a ON a.account_id = d.account_id
  WHERE a.currency = 'VND'
    AND d.balance_date IN ('2025-10-31', '2025-11-30', '2025-12-31')
  GROUP BY d.balance_date
)
SELECT ngay_chot, so_du,
       so_du - LAG(so_du) OVER (ORDER BY ngay_chot) AS tang_truong,
       ROUND(100.0 * (so_du - LAG(so_du) OVER (ORDER BY ngay_chot))
             / LAG(so_du) OVER (ORDER BY ngay_chot), 2) AS tang_truong_pct
FROM cuoi_thang
ORDER BY ngay_chot;`,
      explanation: 'Số dư VND toàn hàng giảm nhẹ hai tháng liên tiếp: khoảng −0,47% tháng 11 và −0,81% tháng 12. Tháng 10 không có tháng trước trong dữ liệu nên tăng trưởng là NULL.',
    },
  ],
  guided: {
    intro: 'Dùng tài khoản TK00001248 (account_id = 1248) để thấy tận mắt ba cách tính cho ra ba con số khác nhau.',
    steps: [
      {
        instruction: 'Bước 1: Số dư cuối tháng 11, đúng ngày chốt 30/11.',
        sql: `SELECT balance
FROM DAILY_BALANCES
WHERE account_id = 1248 AND balance_date = '2025-11-30';`,
        explain: 'Kết quả 18.588.000. Đây là số dư cuối kỳ.',
      },
      {
        instruction: 'Bước 2: Cách **sai**: cộng số dư của cả tháng 11.',
        sql: `SELECT SUM(balance) AS tong_30_ngay
FROM DAILY_BALANCES
WHERE account_id = 1248
  AND balance_date >= '2025-11-01' AND balance_date < '2025-12-01';`,
        explain: 'Kết quả 774.215.000, gấp hơn 40 lần số dư thật. Số dư là số liệu thời điểm: cộng 30 ngày lại là đếm cùng một đồng tiền 30 lần.',
      },
      {
        instruction: 'Bước 3: Số dư bình quân tháng 11 = tổng 30 ngày ÷ 30.',
        sql: `SELECT ROUND(SUM(balance) / 30.0, 0) AS so_du_binh_quan_t11
FROM DAILY_BALANCES
WHERE account_id = 1248
  AND balance_date >= '2025-11-01' AND balance_date < '2025-12-01';`,
        explain: 'Kết quả 25.807.167: cao hơn số dư cuối tháng vì đầu tháng tài khoản có nhiều tiền hơn. Phép cộng ở bước 2 chỉ đúng khi được chia cho số ngày.',
      },
      {
        instruction: 'Bước 4: So với số dư hiện tại trong ACCOUNTS.',
        sql: `SELECT a.balance AS so_du_hien_tai, d.balance AS so_du_31_12
FROM ACCOUNTS a
JOIN DAILY_BALANCES d ON d.account_id = a.account_id AND d.balance_date = '2025-12-31'
WHERE a.account_id = 1248;`,
        explain: 'Cả hai đều là 5.149.000: `ACCOUNTS.balance` chính là số dư của ngày tham chiếu 31/12/2025. Dùng nó cho báo cáo tháng 11 sẽ sai hoàn toàn.',
      },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Số dư VND cuối tháng 11 theo chi nhánh',
      prompt: "Tính tổng số dư các tài khoản `currency = 'VND'` tại ngày chốt **30/11/2025**, theo chi nhánh của tài khoản. Trả về hai cột: `branch_id`, `so_du_cuoi_t11`.",
      tables: ['DAILY_BALANCES', 'ACCOUNTS'],
      hint: "JOIN `ACCOUNTS` để lấy `branch_id` và lọc loại tiền; lọc `balance_date = '2025-11-30'`; `GROUP BY a.branch_id`.",
      solution: `SELECT a.branch_id, SUM(d.balance) AS so_du_cuoi_t11
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND'
  AND d.balance_date = '2025-11-30'
GROUP BY a.branch_id;`,
      explanation: 'Số dư cuối kỳ chỉ lấy đúng một ngày chốt. 19 chi nhánh, tổng 19 dòng bằng 330.122.409.000. Nếu dùng `ACCOUNTS.balance` sẽ ra số dư ngày 31/12, sai kỳ báo cáo.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'medium',
      title: 'Số dư bình quân tháng 12 theo loại tài khoản',
      prompt: "Tính **số dư bình quân tháng 12/2025** của các tài khoản `currency = 'VND'`, theo `account_type`. Số dư bình quân = tổng số dư cuối ngày của mọi ngày trong tháng ÷ 31, làm tròn đến đồng bằng `ROUND(…, 0)`. Trả về `account_type`, `so_du_binh_quan`.",
      tables: ['DAILY_BALANCES', 'ACCOUNTS'],
      hint: "Lọc `balance_date >= '2025-12-01' AND balance_date < '2026-01-01'`, rồi `ROUND(SUM(d.balance) / 31.0, 0)`. Đừng dùng AVG.",
      solution: `SELECT a.account_type,
       ROUND(SUM(d.balance) / 31.0, 0) AS so_du_binh_quan
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND'
  AND d.balance_date >= '2025-12-01' AND d.balance_date < '2026-01-01'
GROUP BY a.account_type;`,
      explanation: '`AVG(balance)` sẽ chia cho số dòng (tài khoản × ngày) và cho ra số dư bình quân **của một tài khoản**, chỉ vài chục triệu đến vài tỷ. Số dư bình quân của cả nhóm phải chia tổng cho số ngày của tháng.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'challenge',
      title: 'Tăng trưởng huy động tháng 12 theo phân khúc',
      prompt: "Với các tài khoản `currency = 'VND'`, tính số dư cuối tháng 11 (ngày 30/11/2025) và cuối tháng 12 (ngày 31/12/2025) theo **phân khúc khách hàng** (`CUSTOMERS.segment`), và mức tăng trưởng. Trả về `segment`, `cuoi_t11`, `cuoi_t12`, `tang_truong` (= `cuoi_t12 − cuoi_t11`).",
      tables: ['DAILY_BALANCES', 'ACCOUNTS', 'CUSTOMERS'],
      hint: "JOIN thêm `CUSTOMERS` qua `a.customer_id`. Lọc hai ngày bằng `IN (...)`, rồi tách bằng `SUM(CASE WHEN d.balance_date = '2025-11-30' THEN d.balance END)`. Cũng có thể dùng CTE.",
      solution: `SELECT c.segment,
       SUM(CASE WHEN d.balance_date = '2025-11-30' THEN d.balance END) AS cuoi_t11,
       SUM(CASE WHEN d.balance_date = '2025-12-31' THEN d.balance END) AS cuoi_t12,
       SUM(CASE WHEN d.balance_date = '2025-12-31' THEN d.balance END)
         - SUM(CASE WHEN d.balance_date = '2025-11-30' THEN d.balance END) AS tang_truong
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
JOIN CUSTOMERS c ON c.customer_id = a.customer_id
WHERE a.currency = 'VND'
  AND d.balance_date IN ('2025-11-30', '2025-12-31')
GROUP BY c.segment;`,
      explanation: 'Khách hàng doanh nghiệp lớn (CORPORATE) tăng khoảng 6,2 tỷ, trong khi SME giảm khoảng 5,7 tỷ: tổng toàn hàng giảm nhẹ nhưng diễn biến từng phân khúc trái chiều. Đó là lý do báo cáo tăng trưởng thường chia theo phân khúc.',
      check: { mode: 'resultset' },
      banking: true,
    },
  ]),
  mistakes: [
    {
      title: 'Cộng số dư của nhiều ngày',
      wrong: `SELECT SUM(d.balance)
FROM DAILY_BALANCES d
WHERE d.balance_date >= '2025-11-01' AND d.balance_date < '2025-12-01';`,
      right: `SELECT SUM(d.balance)
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND' AND d.balance_date = '2025-11-30';`,
      explain: 'Bản sai cộng số dư của 30 ngày (và cả USD), ra con số gần 10.000 tỷ, gấp khoảng 30 lần thực tế. Số dư là số liệu thời điểm: chỉ lấy ngày chốt, hoặc chia cho số ngày nếu cần bình quân.',
    },
    {
      title: 'Dùng AVG để tính số dư bình quân của nhóm',
      wrong: `SELECT ROUND(AVG(d.balance), 0)
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND' AND a.account_type = 'CURRENT'
  AND d.balance_date >= '2025-12-01' AND d.balance_date < '2026-01-01';`,
      right: `SELECT ROUND(SUM(d.balance) / 31.0, 0)
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND' AND a.account_type = 'CURRENT'
  AND d.balance_date >= '2025-12-01' AND d.balance_date < '2026-01-01';`,
      explain: 'AVG chia cho số dòng (tài khoản × ngày) nên ra khoảng 34 triệu, là bình quân **một tài khoản**. Bình quân của cả nhóm tài khoản thanh toán là khoảng 27,6 tỷ.',
    },
    {
      title: 'Dùng số dư hiện tại cho báo cáo kỳ trước',
      wrong: `SELECT branch_id, SUM(balance) AS so_du_cuoi_t11
FROM ACCOUNTS
WHERE currency = 'VND'
GROUP BY branch_id;`,
      right: `SELECT a.branch_id, SUM(d.balance) AS so_du_cuoi_t11
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.currency = 'VND' AND d.balance_date = '2025-11-30'
GROUP BY a.branch_id;`,
      explain: '`ACCOUNTS.balance` là số dư ngày 31/12. Câu lệnh vẫn chạy và con số "trông hợp lý", nên lỗi này rất khó phát hiện. Đọc kỹ mô tả cột để biết số liệu là của ngày nào.',
    },
    {
      title: 'Cộng lẫn số dư USD vào tổng VND',
      explain: '`DAILY_BALANCES` không có cột loại tiền. Quên `JOIN ACCOUNTS … currency = \'VND\'` thì 193.645,59 USD ngày 31/12 bị cộng thẳng vào tổng như thể là 193.645,59 đồng. Sai số nhỏ nên khó thấy, nhưng dấu hiệu là **tổng tiền VND có phần lẻ thập phân**.',
    },
  ],
  quiz: quizzes(id, [
    { question: 'Chỉ tiêu nào là **số liệu thời điểm** (không được cộng qua các ngày)?', options: ['Doanh số giao dịch tháng 12', 'Số tài khoản mở mới trong quý 4', 'Dư nợ cho vay', 'Tổng tiền lãi đã trả trong năm'], answer: 2, explanation: 'Dư nợ, số dư là giá trị tại một ngày. Ba chỉ tiêu còn lại là phát sinh trong kỳ, được cộng dồn.' },
    { question: 'Báo cáo "số dư huy động cuối tháng 11" nên lấy dữ liệu nào?', options: ['ACCOUNTS.balance', "DAILY_BALANCES tại balance_date = '2025-11-30'", 'Tổng DAILY_BALANCES của cả tháng 11', 'Tổng giao dịch CREDIT tháng 11'], answer: 1, explanation: 'Số dư cuối kỳ là số dư đúng ngày chốt. ACCOUNTS.balance là số dư ngày 31/12.' },
    { question: 'Số dư bình quân tháng 12 của một nhóm tài khoản được tính bằng:', options: ['AVG(balance) của tháng 12', 'SUM(balance) của tháng 12 ÷ 31', 'Số dư ngày 31/12 ÷ 31', '(Số dư 01/12 + số dư 31/12) ÷ 2'], answer: 1, explanation: 'Cộng số dư mọi ngày rồi chia số ngày của tháng. AVG chia cho số dòng nên ra bình quân một tài khoản.' },
    { question: 'Vì sao khi tính tổng số dư VND từ DAILY_BALANCES phải JOIN ACCOUNTS?', options: ['Vì DAILY_BALANCES không có số dư', 'Để lọc loại tiền, vì DAILY_BALANCES không có cột currency', 'Vì SQLite bắt buộc', 'Để sắp xếp kết quả'], answer: 1, explanation: 'Thiếu bước lọc này, số dư USD bị cộng thẳng vào tổng VND.' },
    { question: 'Một tài khoản mở ngày 20/12. Khi tính số dư bình quân tháng 12 của chi nhánh, những ngày trước 20/12 của tài khoản đó:', options: ['Bị bỏ qua và chia cho số ngày tài khoản mở', 'Được tính là số dư 0, vẫn chia cho 31 ngày', 'Lấy số dư ngày 20/12 điền vào', 'Làm câu lệnh báo lỗi'], answer: 1, explanation: 'Không có dòng nghĩa là chưa có tiền gửi, tương đương 0. Chia cho số ngày của tháng giữ đúng ý nghĩa bình quân của chi nhánh.' },
  ]),
  summary: [
    'Số dư, dư nợ là **số liệu thời điểm**: lấy đúng ngày chốt, không cộng qua các ngày.',
    'Bảng snapshot như DAILY_BALANCES có một dòng cho mỗi tài khoản mỗi ngày. ACCOUNTS.balance chỉ là số dư ngày tham chiếu.',
    'Số dư bình quân = tổng số dư các ngày ÷ số ngày của kỳ. Không dùng AVG cho số dư bình quân của nhóm.',
    'Luôn JOIN ACCOUNTS để lọc loại tiền; tự kiểm tra bằng cách so tổng các nhóm với tổng toàn hàng.',
  ],
  terms: [
    { term: 'Snapshot (ảnh chụp số liệu)', meaning: 'Dữ liệu được chốt tại một thời điểm, thường là cuối ngày, và lưu lại theo ngày.' },
    { term: 'Số liệu thời điểm (stock)', meaning: 'Giá trị tại một ngày: số dư, dư nợ, số tài khoản đang mở.' },
    { term: 'Số liệu thời kỳ (flow)', meaning: 'Tổng phát sinh trong một khoảng thời gian: doanh số, số giao dịch, số tài khoản mở mới.' },
    { term: 'Ngày chốt (cut-off date)', meaning: 'Ngày lấy số liệu cho báo cáo, thường là ngày cuối kỳ.' },
    { term: 'Số dư bình quân', meaning: 'Tổng số dư cuối ngày của các ngày trong kỳ chia cho số ngày của kỳ.' },
  ],
}

export default lesson
