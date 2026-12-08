import type { Lesson } from '@/types'
import { C, CODE, DIAGRAM, H, L, T, exercises, quizzes } from './_helpers'

const id = 'ch23'

const lesson: Lesson = {
  id,
  objectives: [
    'Hiểu hàm cửa sổ (window function) khác `GROUP BY` ở chỗ nào: tính trên nhóm nhưng **giữ nguyên từng dòng**.',
    'Viết `OVER (PARTITION BY … ORDER BY …)` để chia nhóm và sắp xếp trong nhóm.',
    'Xếp hạng bằng `ROW_NUMBER`, `RANK`, `DENSE_RANK` và lấy Top N trong mỗi nhóm.',
    'So sánh với kỳ trước bằng `LAG` / `LEAD` và tính lũy kế bằng `SUM(…) OVER (ORDER BY …)`.',
  ],
  scenario: [
    'Giám đốc khối muốn ba con số trong báo cáo tháng: **xếp hạng chi nhánh** theo số khách hàng, **3 tài khoản số dư lớn nhất của mỗi chi nhánh** để chăm sóc, và **tiền vào mỗi tháng tăng hay giảm so với tháng trước**, kèm lũy kế từ đầu năm.',
    'Với `GROUP BY`, mỗi nhóm bị gộp thành một dòng nên khó vừa xem chi tiết vừa xem con số của nhóm. Hàm cửa sổ giải quyết đúng chỗ này: mỗi dòng vẫn còn, nhưng có thêm cột "thứ hạng trong nhóm", "giá trị tháng trước", "lũy kế"…',
  ],
  concepts: [
    H('GROUP BY và hàm cửa sổ'),
    DIAGRAM(
      `GROUP BY branch_id                     SUM(balance) OVER (PARTITION BY branch_id)
┌───────────┬────────────┐            ┌──────────┬───────────┬──────────────┐
│ branch_id │ tong_so_du │            │ account  │ balance   │ tong_chi_nhanh│
├───────────┼────────────┤            ├──────────┼───────────┼──────────────┤
│ 1         │ 300        │            │ TK…01    │ 100       │ 300          │
│ 2         │ 50         │            │ TK…02    │ 200       │ 300          │
└───────────┴────────────┘            │ TK…03    │ 50        │ 50           │
  nhóm bị gộp → mất chi tiết          └──────────┴───────────┴──────────────┘
                                        mỗi dòng còn nguyên + thêm số của nhóm`,
      'Cùng phép cộng, hai cách trình bày (số liệu minh họa)',
    ),
    H('Cấu trúc OVER ( … )'),
    L([
      '`OVER ()` – cửa sổ là **toàn bộ** kết quả.',
      '`PARTITION BY cot` – chia kết quả thành từng **nhóm** (giống GROUP BY nhưng không gộp dòng). Hàm tính riêng trong từng nhóm.',
      '`ORDER BY cot` – thứ tự **trong nhóm**: quyết định ai hạng 1, "dòng trước" là dòng nào, lũy kế cộng theo thứ tự nào.',
    ]),
    H('Ba hàm xếp hạng'),
    T(
      ['Số khách hàng', 'ROW_NUMBER', 'RANK', 'DENSE_RANK'],
      [
        ['77', 1, 1, 1],
        ['62', 2, 2, 2],
        ['62', 3, 2, 2],
        ['51', 4, 4, 3],
      ],
      'Khi có hai giá trị bằng nhau (62)',
    ),
    L([
      '`ROW_NUMBER` – đánh số 1, 2, 3… **không bao giờ trùng**. Dùng để lấy "đúng N dòng" mỗi nhóm.',
      '`RANK` – bằng nhau thì **cùng hạng**, hạng sau **nhảy cóc** (1, 2, 2, 4) – kiểu xếp hạng thi đấu.',
      '`DENSE_RANK` – bằng nhau thì cùng hạng, hạng sau **liền mạch** (1, 2, 2, 3).',
    ]),
    H('LAG, LEAD và lũy kế'),
    L([
      '`LAG(cot) OVER (ORDER BY thang)` – giá trị của **dòng trước** (tháng trước). Dòng đầu tiên không có dòng trước nên là NULL.',
      '`LEAD(cot) OVER (ORDER BY thang)` – giá trị của **dòng sau**.',
      '`SUM(cot) OVER (ORDER BY thang)` – cộng **lũy kế** từ dòng đầu đến dòng hiện tại (running total).',
    ]),
    CODE(
      `SELECT b.branch_code,
       COUNT(c.customer_id) AS so_kh,
       RANK() OVER (ORDER BY COUNT(c.customer_id) DESC) AS hang
FROM BRANCHES b
LEFT JOIN CUSTOMERS c ON c.branch_id = b.branch_id
GROUP BY b.branch_id, b.branch_code
ORDER BY hang;`,
      'Hàm cửa sổ chạy sau GROUP BY nên xếp hạng được trên kết quả đã tổng hợp',
    ),
    C('warning', 'Hàm cửa sổ được tính **sau** WHERE và GROUP BY, nên **không** dùng được trong WHERE. Muốn lọc "hạng ≤ 3", hãy tính hạng trong một CTE (Chương 22) rồi lọc ở truy vấn ngoài.', 'Không lọc trực tiếp bằng WHERE'),
    C('tip', 'Khi dùng `ROW_NUMBER`, luôn thêm cột phụ vào ORDER BY để phá thế hòa (ví dụ `ORDER BY balance DESC, account_id`). Nếu không, hai tài khoản cùng số dư có thể đổi thứ tự giữa các lần chạy, báo cáo không ổn định.', 'Phá thế hòa'),
  ],
  syntax: {
    code: `ten_ham(…) OVER (
  PARTITION BY cot_nhom      -- tùy chọn: chia nhóm
  ORDER BY cot_sap_xep       -- tùy chọn: thứ tự trong nhóm
)

-- Lấy Top N mỗi nhóm
WITH xep_hang AS (
  SELECT …, ROW_NUMBER() OVER (PARTITION BY nhom ORDER BY gia_tri DESC, khoa) AS rn
  FROM bang
)
SELECT … FROM xep_hang WHERE rn <= 3;`,
    parts: [
      { token: 'OVER', explain: 'Đánh dấu đây là hàm cửa sổ. Thiếu OVER, SUM/COUNT là hàm tổng hợp thông thường.' },
      { token: 'PARTITION BY', explain: 'Chia nhóm; hàm tính lại từ đầu trong mỗi nhóm.' },
      { token: 'ORDER BY (trong OVER)', explain: 'Thứ tự để xếp hạng, xác định dòng trước/sau, và cộng lũy kế. Khác ORDER BY cuối câu (sắp xếp kết quả hiển thị).' },
      { token: 'ROW_NUMBER / RANK / DENSE_RANK', explain: 'Ba cách xếp hạng, khác nhau khi có giá trị bằng nhau.' },
      { token: 'LAG / LEAD', explain: 'Lấy giá trị dòng trước / dòng sau theo thứ tự trong OVER.' },
    ],
    note: 'Hàm tổng hợp quen thuộc (SUM, COUNT, AVG, MIN, MAX) đều dùng được như hàm cửa sổ khi thêm OVER.',
  },
  dialect: {
    sqlite: 'Hỗ trợ hàm cửa sổ từ SQLite 3.25 (năm 2018); Playground dùng bản mới nên chạy được đầy đủ ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, SUM OVER…',
    others: [
      { dbms: 'PostgreSQL / SQL Server / Oracle', note: 'Hỗ trợ từ lâu với cú pháp giống hệt.' },
      { dbms: 'MySQL', note: 'Chỉ có từ MySQL 8.0. MySQL 5.7 trở về trước không có hàm cửa sổ.' },
      { dbms: 'Snowflake / BigQuery / Teradata', note: 'Có thêm mệnh đề `QUALIFY` để lọc theo hàm cửa sổ ngay trong câu, không cần CTE. SQLite, PostgreSQL, SQL Server không có QUALIFY.' },
    ],
  },
  examples: [
    {
      title: 'Xếp hạng chi nhánh theo số khách hàng',
      description: 'So sánh ba hàm xếp hạng trên cùng dữ liệu.',
      sql: `SELECT b.branch_code,
       COUNT(c.customer_id) AS so_kh,
       ROW_NUMBER() OVER (ORDER BY COUNT(c.customer_id) DESC, b.branch_code)
         AS so_thu_tu,
       RANK()       OVER (ORDER BY COUNT(c.customer_id) DESC) AS hang,
       DENSE_RANK() OVER (ORDER BY COUNT(c.customer_id) DESC) AS hang_lien_mach
FROM BRANCHES b
LEFT JOIN CUSTOMERS c ON c.branch_id = b.branch_id
GROUP BY b.branch_id, b.branch_code
ORDER BY so_thu_tu;`,
      explanation: 'HP001 và DN001 cùng 62 khách hàng nên cùng hạng 7 ở RANK và DENSE_RANK. Chi nhánh tiếp theo (51 khách hàng) là hạng 9 theo RANK nhưng hạng 8 theo DENSE_RANK. ROW_NUMBER vẫn đánh số 7, 8 nhờ cột phụ `branch_code`.',
    },
    {
      title: 'Top 3 tài khoản số dư lớn nhất mỗi chi nhánh',
      description: 'ROW_NUMBER theo từng chi nhánh trong CTE, rồi lọc rn ≤ 3.',
      sql: `WITH xep_hang AS (
  SELECT a.branch_id, a.account_no, a.account_type, a.balance,
         ROW_NUMBER() OVER (
           PARTITION BY a.branch_id
           ORDER BY a.balance DESC, a.account_id
         ) AS rn
  FROM ACCOUNTS a
  WHERE a.currency = 'VND' AND a.status = 'ACTIVE'
)
SELECT b.branch_code, x.rn, x.account_no, x.account_type, x.balance
FROM xep_hang x
JOIN BRANCHES b ON b.branch_id = x.branch_id
WHERE x.rn <= 3
ORDER BY b.branch_code, x.rn;`,
      explanation: '19 chi nhánh có tài khoản đang hoạt động, mỗi chi nhánh 3 dòng → 57 dòng. Kiểu "Top N mỗi nhóm" rất khó viết nếu chỉ có GROUP BY.',
    },
    {
      title: 'Tiền vào theo tháng: so với tháng trước và lũy kế',
      description: 'Tổng giao dịch CREDIT thành công mỗi tháng, thêm LAG và SUM OVER.',
      sql: `WITH theo_thang AS (
  SELECT STRFTIME('%Y-%m', txn_time) AS thang, SUM(amount) AS tien_vao
  FROM TRANSACTIONS
  WHERE status = 'SUCCESS' AND txn_type = 'CREDIT'
  GROUP BY thang
)
SELECT thang,
       tien_vao,
       LAG(tien_vao) OVER (ORDER BY thang)            AS thang_truoc,
       tien_vao - LAG(tien_vao) OVER (ORDER BY thang) AS chenh_lech,
       SUM(tien_vao) OVER (ORDER BY thang)            AS luy_ke
FROM theo_thang
ORDER BY thang;`,
      explanation: 'Tháng 01 không có tháng trước nên `thang_truoc` và `chenh_lech` là NULL. Chênh lệch âm nghĩa là tiền vào giảm so với tháng trước (ví dụ tháng 06). Cột lũy kế tháng 12 bằng tổng tiền vào cả năm.',
    },
  ],
  guided: {
    intro: 'Đi từ GROUP BY sang hàm cửa sổ để thấy rõ khác biệt.',
    steps: [
      { instruction: 'Bước 1 – Tổng số dư tài khoản VND đang hoạt động của chi nhánh 1 bằng GROUP BY.', sql: `SELECT branch_id, SUM(balance) AS tong_so_du
FROM ACCOUNTS
WHERE branch_id = 1 AND currency = 'VND' AND status = 'ACTIVE'
GROUP BY branch_id;`, explain: 'Một dòng duy nhất – không còn thấy từng tài khoản.' },
      { instruction: 'Bước 2 – Cùng phép cộng nhưng dùng hàm cửa sổ.', sql: `SELECT account_no, balance,
       SUM(balance) OVER () AS tong_chi_nhanh
FROM ACCOUNTS
WHERE branch_id = 1 AND currency = 'VND' AND status = 'ACTIVE'
ORDER BY balance DESC;`, explain: '81 dòng, mỗi dòng vẫn là một tài khoản, kèm tổng của cả chi nhánh.' },
      { instruction: 'Bước 3 – Tính tỷ trọng mỗi tài khoản trong tổng chi nhánh.', sql: `SELECT account_no, balance,
       ROUND(100.0 * balance / SUM(balance) OVER (), 2) AS ty_trong_pct
FROM ACCOUNTS
WHERE branch_id = 1 AND currency = 'VND' AND status = 'ACTIVE'
ORDER BY balance DESC
LIMIT 10;`, explain: 'Kiểu "phần trăm trên tổng" là ứng dụng hàm cửa sổ rất phổ biến trong báo cáo cơ cấu. Nhân `100.0` để phép chia ra số thập phân.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Số dư kèm tổng chi nhánh',
      prompt: "Với các tài khoản của **chi nhánh 2** (`branch_id = 2`) có `currency = 'VND'` và `status = 'ACTIVE'`, trả về `account_no`, `balance` và `tong_chi_nhanh` – tổng số dư của tất cả các tài khoản này (cùng một giá trị trên mọi dòng).",
      tables: ['ACCOUNTS'],
      hint: '`SUM(balance) OVER () AS tong_chi_nhanh` cùng với WHERE lọc chi nhánh, loại tiền, trạng thái.',
      solution: `SELECT account_no, balance,
       SUM(balance) OVER () AS tong_chi_nhanh
FROM ACCOUNTS
WHERE branch_id = 2 AND currency = 'VND' AND status = 'ACTIVE';`,
      explanation: 'OVER () lấy cửa sổ là toàn bộ kết quả sau WHERE, nên mỗi dòng đều có tổng của chi nhánh 2. Viết `PARTITION BY branch_id` cũng cho cùng kết quả vì chỉ có một chi nhánh.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Giao dịch thành công đầu tiên của mỗi tài khoản',
      prompt: "Với mỗi tài khoản có giao dịch `status = 'SUCCESS'`, lấy **giao dịch thành công sớm nhất** (theo `txn_time`). Trả về `account_id`, `txn_id`, `txn_time`, `amount`.",
      tables: ['TRANSACTIONS'],
      hint: 'Trong CTE: `ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY txn_time, txn_id) AS rn`, lọc giao dịch SUCCESS. Truy vấn ngoài: `WHERE rn = 1`.',
      solution: `WITH thu_tu AS (
  SELECT account_id, txn_id, txn_time, amount,
         ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY txn_time, txn_id) AS rn
  FROM TRANSACTIONS
  WHERE status = 'SUCCESS'
)
SELECT account_id, txn_id, txn_time, amount
FROM thu_tu
WHERE rn = 1;`,
      explanation: '1.140 tài khoản có giao dịch thành công, mỗi tài khoản đúng một dòng. Không lọc trực tiếp `WHERE ROW_NUMBER() … = 1` được vì hàm cửa sổ tính sau WHERE – phải qua CTE.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Tiền ra theo tháng so với tháng trước',
      prompt: "Tính tổng `amount` của giao dịch `txn_type = 'DEBIT'`, `status = 'SUCCESS'` theo tháng (`thang` dạng `'YYYY-MM'`). Trả về `thang`, `tien_ra`, `thang_truoc` (tiền ra tháng trước) và `chenh_lech` (= `tien_ra − thang_truoc`). Tháng đầu tiên có `thang_truoc` và `chenh_lech` là NULL.",
      tables: ['TRANSACTIONS'],
      hint: "CTE tổng hợp theo `STRFTIME('%Y-%m', txn_time)`, rồi `LAG(tien_ra) OVER (ORDER BY thang)`.",
      solution: `WITH theo_thang AS (
  SELECT STRFTIME('%Y-%m', txn_time) AS thang, SUM(amount) AS tien_ra
  FROM TRANSACTIONS
  WHERE status = 'SUCCESS' AND txn_type = 'DEBIT'
  GROUP BY thang
)
SELECT thang,
       tien_ra,
       LAG(tien_ra) OVER (ORDER BY thang)           AS thang_truoc,
       tien_ra - LAG(tien_ra) OVER (ORDER BY thang) AS chenh_lech
FROM theo_thang;`,
      explanation: 'LAG lấy giá trị của dòng liền trước theo thứ tự tháng. Phép trừ với NULL cho NULL nên tháng đầu không có chênh lệch – đúng ý nghĩa nghiệp vụ "chưa có kỳ so sánh".',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    {
      title: 'Lọc hàm cửa sổ trong WHERE',
      wrong: "SELECT account_no, ROW_NUMBER() OVER (ORDER BY balance DESC) AS rn\nFROM ACCOUNTS\nWHERE ROW_NUMBER() OVER (ORDER BY balance DESC) <= 3;",
      right: "WITH x AS (\n  SELECT account_no, balance, ROW_NUMBER() OVER (ORDER BY balance DESC, account_id) AS rn\n  FROM ACCOUNTS WHERE currency = 'VND'\n)\nSELECT * FROM x WHERE rn <= 3;",
      explain: 'Lỗi `misuse of window function`. Hàm cửa sổ tính sau WHERE nên phải tính trong CTE rồi lọc ở truy vấn ngoài.',
    },
    {
      title: 'Quên PARTITION BY khi cần xếp hạng trong từng nhóm',
      wrong: "SELECT branch_id, account_no,\n       ROW_NUMBER() OVER (ORDER BY balance DESC) AS rn\nFROM ACCOUNTS;",
      right: "SELECT branch_id, account_no,\n       ROW_NUMBER() OVER (PARTITION BY branch_id ORDER BY balance DESC, account_id) AS rn\nFROM ACCOUNTS\nORDER BY branch_id, rn\nLIMIT 20;",
      explain: 'Thiếu PARTITION BY, toàn bộ 1.500 tài khoản xếp chung một bảng – "hạng 1" chỉ có ở một chi nhánh duy nhất.',
    },
    {
      title: 'ROW_NUMBER không phá thế hòa',
      explain: '`ROW_NUMBER() OVER (ORDER BY balance DESC)` với hai tài khoản cùng số dư có thể cho thứ tự khác nhau giữa các lần chạy, nên "Top 3" lúc có lúc không chứa một tài khoản. Thêm cột khóa vào ORDER BY: `ORDER BY balance DESC, account_id`.',
    },
  ],
  quiz: quizzes(id, [
    { question: 'Khác biệt chính giữa `SUM(balance) OVER (PARTITION BY branch_id)` và `GROUP BY branch_id`:', options: ['Không khác gì', 'Hàm cửa sổ giữ nguyên từng dòng, GROUP BY gộp mỗi nhóm thành một dòng', 'Hàm cửa sổ nhanh hơn', 'GROUP BY không tính được SUM'], answer: 1, explanation: 'Hàm cửa sổ thêm giá trị của nhóm vào từng dòng mà không làm mất dòng.' },
    { question: 'Giá trị 77, 62, 62, 51 xếp giảm dần bằng `RANK()` cho kết quả:', options: ['1, 2, 3, 4', '1, 2, 2, 3', '1, 2, 2, 4', '1, 1, 2, 3'], answer: 2, explanation: 'RANK cho cùng hạng khi bằng nhau, hạng sau nhảy cóc.' },
    { question: 'Hàm nào lấy giá trị của dòng **trước** theo thứ tự trong OVER?', options: ['LEAD', 'LAG', 'FIRST', 'PREV'], answer: 1, explanation: 'LAG = dòng trước, LEAD = dòng sau.' },
    { question: 'Muốn lấy 3 tài khoản lớn nhất **mỗi chi nhánh**, cách đúng là:', options: ['ORDER BY balance DESC LIMIT 3', 'ROW_NUMBER() OVER (PARTITION BY branch_id ORDER BY balance DESC) trong CTE rồi lọc rn ≤ 3', 'GROUP BY branch_id LIMIT 3', 'WHERE ROW_NUMBER() <= 3'], answer: 1, explanation: 'LIMIT áp dụng cho toàn bộ kết quả; cần PARTITION BY và lọc ở truy vấn ngoài.' },
    { question: '`SUM(tien_vao) OVER (ORDER BY thang)` tính:', options: ['Tổng cả năm trên mọi dòng', 'Lũy kế từ tháng đầu đến tháng hiện tại', 'Trung bình', 'Chênh lệch với tháng trước'], answer: 1, explanation: 'Có ORDER BY trong OVER, SUM cộng dồn đến dòng hiện tại (running total).' },
  ]),
  summary: [
    'Hàm cửa sổ = hàm + OVER(…): tính trên nhóm nhưng giữ nguyên từng dòng.',
    'PARTITION BY chia nhóm, ORDER BY trong OVER quyết định thứ hạng, dòng trước/sau và lũy kế.',
    'ROW_NUMBER không trùng; RANK nhảy cóc; DENSE_RANK liền mạch. Thêm cột khóa để phá thế hòa.',
    'Lọc theo hàm cửa sổ phải qua CTE; LAG/LEAD so kỳ trước/sau; SUM OVER (ORDER BY) tính lũy kế.',
  ],
  terms: [
    { term: 'Window function', meaning: 'Hàm cửa sổ – tính trên một nhóm dòng mà không gộp dòng.' },
    { term: 'OVER', meaning: 'Mệnh đề xác định cửa sổ cho hàm.' },
    { term: 'PARTITION BY', meaning: 'Chia dữ liệu thành các nhóm cho hàm cửa sổ.' },
    { term: 'ROW_NUMBER / RANK / DENSE_RANK', meaning: 'Các hàm đánh số thứ tự / xếp hạng.' },
    { term: 'LAG / LEAD', meaning: 'Lấy giá trị dòng trước / dòng sau.' },
    { term: 'Running total', meaning: 'Lũy kế – tổng cộng dồn đến dòng hiện tại.' },
  ],
}

export default lesson
