import type { Lesson } from '@/types'
import { C, CODE, H, L, P, exercises, quizzes } from './_helpers'

const id = 'ch29'

const RECON_END = `WITH tinh_lai AS (
  SELECT a.branch_id, substr(d.balance_date, 1, 7) AS report_month,
         SUM(d.balance) AS so_tinh_lai
  FROM DAILY_BALANCES d
  JOIN ACCOUNTS a ON a.account_id = d.account_id
  WHERE a.currency = 'VND'
    AND d.balance_date IN ('2025-10-31', '2025-11-30', '2025-12-31')
  GROUP BY a.branch_id, d.balance_date
)
SELECT s.branch_id, s.report_month,
       s.value AS so_bao_cao,
       t.so_tinh_lai,
       ROUND(s.value - t.so_tinh_lai, 2) AS chenh_lech
FROM BRANCH_REPORT_SUBMITTED s
LEFT JOIN tinh_lai t
  ON t.branch_id = s.branch_id AND t.report_month = s.report_month
WHERE s.metric = 'SO_DU_CUOI_THANG'
  AND (t.so_tinh_lai IS NULL OR ABS(s.value - t.so_tinh_lai) > 0.5)`

const lesson: Lesson = {
  id,
  objectives: [
    'Áp dụng **năm bước tự kiểm tra** trước khi gửi bất kỳ báo cáo nào.',
    'Phát hiện JOIN làm **nhân bản dòng** bằng cách đếm số dòng và tổng tiền trước và sau JOIN.',
    'Tìm khóa bị trùng bằng `GROUP BY … HAVING COUNT(*) > 1`.',
    '**Đối chiếu** số tự tính với số liệu đã báo cáo, dùng dung sai làm tròn, và điều tra nguyên nhân chênh lệch.',
  ],
  scenario: [
    'Phòng Tổng hợp gửi lại báo cáo của bạn kèm một dòng: *"Tổng số dư toàn hàng em gửi không khớp với tổng số các chi nhánh đã báo cáo. Em kiểm tra lại giúp chị."*',
    'Bảng `BRANCH_REPORT_SUBMITTED` chứa số liệu 19 chi nhánh đã gửi cho tháng 10, 11, 12/2025. Số của bạn tính từ `DAILY_BALANCES`. Hai bên lệch nhau, vậy bên nào sai, sai ở đâu, vì sao? Chương này dạy cách trả lời ba câu hỏi đó bằng SQL, thay vì "sửa cho khớp".',
  ],
  concepts: [
    H('Năm bước tự kiểm tra'),
    L(
      [
        '**Đếm dòng trước và sau mỗi JOIN.** Số dòng tăng bất thường là dấu hiệu nhân bản dữ liệu.',
        '**Kiểm tra khóa có bị trùng không.** Khóa mà trùng thì mọi phép JOIN với nó đều nhân bản dòng.',
        '**Đối chiếu tổng.** Tổng các nhóm phải bằng tổng chung, và phải khớp với nguồn chính thức (sổ cái, báo cáo đã duyệt).',
        '**So với kỳ trước.** Biến động lớn không có nghĩa là sai, nhưng phải giải thích được.',
        '**Kiểm tra trường hợp biên:** NULL, loại tiền, ngày chốt, đơn vị tính (đồng, triệu, tỷ).',
      ],
      true,
    ),
    H('JOIN làm nhân bản dòng (fan-out)'),
    P('Một khách hàng có nhiều khoản vay. Khi JOIN `ACCOUNTS` với `LOANS` theo `customer_id`, mỗi tài khoản bị lặp lại bằng số khoản vay của chủ tài khoản. Câu lệnh vẫn chạy, nhưng tổng số dư bị đội lên.'),
    CODE(
      `SELECT 'Trước JOIN' AS buoc, COUNT(*) AS so_dong, SUM(balance) AS tong_so_du
FROM ACCOUNTS
WHERE currency = 'VND' AND status = 'ACTIVE'
UNION ALL
SELECT 'Sau LEFT JOIN LOANS', COUNT(*), SUM(a.balance)
FROM ACCOUNTS a
LEFT JOIN LOANS l ON l.customer_id = a.customer_id
WHERE a.currency = 'VND' AND a.status = 'ACTIVE';`,
      'Đặt hai con số cạnh nhau: 1.158 dòng thành 1.317 dòng, tổng số dư tăng hơn 41 tỷ',
    ),
    C('warning', 'LEFT JOIN không làm **mất** dòng của bảng bên trái, nhưng vẫn có thể làm **tăng** số dòng. "Dùng LEFT JOIN cho an toàn" không bảo vệ bạn khỏi nhân bản dữ liệu.', 'LEFT JOIN không chống được nhân bản'),
    H('Đối chiếu hai nguồn số liệu'),
    P('Muốn biết hai nguồn lệch nhau ở đâu, đừng chỉ so **tổng**. Hãy ghép từng dòng (theo chi nhánh, tháng, chỉ tiêu) rồi lọc những dòng chênh lệch:'),
    L([
      'Dùng **LEFT JOIN** từ nguồn cần kiểm tra sang nguồn đối chiếu, rồi lọc `IS NULL` để bắt các dòng chỉ có ở một bên.',
      'So số tiền bằng **dung sai** `ABS(a − b) > 0.5` thay vì `<>`: số bình quân đã được làm tròn, và số thực trong máy tính có sai số rất nhỏ.',
      'Ghi rõ **dấu** của chênh lệch (số báo cáo − số tính lại) để biết bên nào cao hơn.',
    ]),
    C('bank', 'Chênh lệch phải được **giải trình** bằng nguyên nhân cụ thể (lấy nhầm ngày, cộng lẫn ngoại tệ…), không được điều chỉnh số cho khớp. Số liệu và quy trình đối soát trong chương **chỉ là ví dụ đào tạo**; quy trình thật theo quy định của từng tổ chức.', 'Lưu ý nghiệp vụ'),
    H('Đọc dấu hiệu của chênh lệch'),
    L([
      'Chênh lệch **có phần lẻ thập phân** (vd. 44.741,80) trong khi số dư VND luôn là số nguyên đồng → nghi cộng lẫn ngoại tệ.',
      'Chênh lệch **đúng bằng biến động** của vài ngày → nghi lấy nhầm ngày chốt.',
      'Chênh lệch là **tỷ lệ cố định** (vd. số báo cáo = số đúng × 31/30) → nghi chia sai số ngày.',
      'Chênh lệch về **số lượng** đúng bằng số tài khoản có số dư 0 → nghi đếm thiếu điều kiện.',
    ]),
  ],
  syntax: {
    code: `-- 1. Tìm khóa bị trùng
SELECT cot_khoa, COUNT(*) AS so_lan
FROM bang
GROUP BY cot_khoa
HAVING COUNT(*) > 1;

-- 2. Đối chiếu hai nguồn, lọc dòng lệch
SELECT a.khoa, a.gia_tri AS so_bao_cao, b.gia_tri AS so_tinh_lai,
       ROUND(a.gia_tri - b.gia_tri, 2) AS chenh_lech
FROM nguon_a a
LEFT JOIN nguon_b b ON b.khoa = a.khoa
WHERE b.khoa IS NULL                      -- chỉ có ở nguồn A
   OR ABS(a.gia_tri - b.gia_tri) > 0.5;   -- lệch vượt dung sai`,
    parts: [
      { token: 'GROUP BY … HAVING COUNT(*) > 1', explain: 'Liệt kê các giá trị khóa xuất hiện nhiều hơn một lần. Kết quả rỗng nghĩa là khóa không trùng.' },
      { token: 'LEFT JOIN nguon_b', explain: 'Giữ mọi dòng của nguồn cần kiểm tra, kể cả dòng không tìm thấy bên đối chiếu.' },
      { token: 'WHERE b.khoa IS NULL', explain: 'Dòng có ở nguồn A nhưng không có ở nguồn B: thiếu dữ liệu hoặc sai khóa ghép.' },
      { token: 'ABS(a − b) > 0.5', explain: 'Dung sai: bỏ qua chênh lệch do làm tròn (dưới nửa đồng), chỉ giữ chênh lệch thật.' },
    ],
    note: 'Có thể dùng `EXCEPT` để tìm dòng có ở truy vấn này mà không có ở truy vấn kia, nhưng EXCEPT so sánh **chính xác** từng giá trị nên không có dung sai, và không cho biết lệch bao nhiêu.',
  },
  dialect: {
    sqlite: 'SQLite có `EXCEPT` và `INTERSECT`. Số NUMERIC có phần thập phân được lưu dạng số thực, nên phép trừ có thể ra 44741.80000305 thay vì 44741.8: luôn dùng ROUND khi hiển thị và dung sai khi so sánh.',
    others: [
      { dbms: 'Oracle', note: 'Phép trừ tập hợp tên là `MINUS` (từ bản 21c có thêm `EXCEPT`). Kiểu `NUMBER` lưu chính xác số thập phân nên ít gặp sai số làm tròn hơn, nhưng vẫn nên dùng dung sai với số bình quân.' },
      { dbms: 'SQL Server', note: 'Có `EXCEPT` và `INTERSECT`. Cột `DECIMAL(18,2)` lưu chính xác; cột `FLOAT` thì có sai số như SQLite.' },
    ],
  },
  examples: [
    {
      title: 'Kiểm tra trùng khóa: hồ sơ khách hàng trùng lặp',
      description: 'Cùng họ tên (đã bỏ khoảng trắng, đưa về chữ thường) và cùng ngày sinh mà có nhiều số CIF.',
      sql: `SELECT LOWER(TRIM(full_name)) AS ho_ten, date_of_birth,
       COUNT(*) AS so_ho_so,
       GROUP_CONCAT(cif_no, ', ') AS cac_cif
FROM CUSTOMERS
WHERE date_of_birth IS NOT NULL
GROUP BY LOWER(TRIM(full_name)), date_of_birth
HAVING COUNT(*) > 1
ORDER BY ho_ten;`,
      explanation: '12 nhóm, mỗi nhóm 2 hồ sơ: 24 số CIF có thể là cùng một người. Báo cáo "số khách hàng" đếm theo `customer_id` sẽ đếm dư 12 người. Không tự gộp hồ sơ: hãy nêu rõ trong báo cáo và chuyển danh sách cho bộ phận quản lý dữ liệu khách hàng.',
    },
    {
      title: 'Đối chiếu số dư cuối tháng với số chi nhánh đã báo cáo',
      description: 'Ghép theo chi nhánh và tháng, chỉ giữ các dòng lệch vượt dung sai.',
      sql: RECON_END + '\nORDER BY s.report_month, s.branch_id;',
      explanation: 'Trong 57 dòng (19 chi nhánh × 3 tháng), chỉ có 2 dòng lệch: chi nhánh 9 tháng 11 báo cáo **thấp hơn** 84.750.000, và chi nhánh 12 tháng 12 báo cáo **cao hơn** 44.741,80. Nếu chỉ so tổng từng tháng, bạn thấy tháng 11 lệch 84,75 triệu mà không biết ở chi nhánh nào, còn tháng 12 lệch chưa tới 45 nghìn đồng, rất dễ bị bỏ qua. So từng dòng thì chỉ ra ngay hai chỗ cần hỏi.',
    },
    {
      title: 'So với kỳ trước: chi nhánh nào biến động trên 10%?',
      description: 'Tính số dư cuối tháng theo chi nhánh, dùng LAG lấy tháng trước, lọc biến động lớn.',
      sql: `WITH cuoi_thang AS (
  SELECT a.branch_id, d.balance_date, SUM(d.balance) AS so_du
  FROM DAILY_BALANCES d
  JOIN ACCOUNTS a ON a.account_id = d.account_id
  WHERE a.currency = 'VND'
    AND d.balance_date IN ('2025-10-31', '2025-11-30', '2025-12-31')
  GROUP BY a.branch_id, d.balance_date
),
so_sanh AS (
  SELECT branch_id, balance_date, so_du,
         LAG(so_du) OVER (PARTITION BY branch_id ORDER BY balance_date) AS thang_truoc
  FROM cuoi_thang
)
SELECT branch_id, balance_date, so_du, thang_truoc,
       ROUND(100.0 * (so_du - thang_truoc) / thang_truoc, 2) AS bien_dong_pct
FROM so_sanh
WHERE thang_truoc IS NOT NULL
  AND ABS(100.0 * (so_du - thang_truoc) / thang_truoc) > 10
ORDER BY ABS(bien_dong_pct) DESC;`,
      explanation: 'Bốn trường hợp: chi nhánh 3 tăng 35,87% tháng 11, chi nhánh 4 giảm 28,70% tháng 12, chi nhánh 18 giảm 19,32% tháng 11, chi nhánh 10 tăng 10,37% tháng 12. Đây **chưa phải lỗi**: có thể do một khách hàng lớn gửi hoặc rút tiền. Việc của bạn là mở chi tiết theo tài khoản để ghi kèm một dòng giải thích trước khi gửi báo cáo.',
    },
  ],
  guided: {
    intro: 'Điều tra hai chênh lệch tìm được ở ví dụ thứ hai. Mỗi chênh lệch có một "dấu hiệu" gợi ý nguyên nhân.',
    steps: [
      {
        instruction: 'Bước 1: Chi nhánh 12 tháng 12 lệch 44.741,80, có phần lẻ thập phân. Kiểm tra giả thuyết "cộng lẫn USD": tính tổng số dư các tài khoản USD của chi nhánh 12 ngày 31/12.',
        sql: `SELECT COUNT(*) AS so_tk_usd, SUM(d.balance) AS tong_usd
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.branch_id = 12 AND a.currency = 'USD'
  AND d.balance_date = '2025-12-31';`,
        explain: '2 tài khoản USD, tổng đúng 44.741,80. Chi nhánh đã cộng thẳng số dư USD vào tổng VND, như thể 44.741,80 USD là 44.741,80 đồng.',
      },
      {
        instruction: 'Bước 2: Chi nhánh 9 tháng 11 báo cáo thấp hơn 84.750.000, là số nguyên. Kiểm tra giả thuyết "lấy nhầm ngày": tìm ngày nào trong tháng 11 có tổng số dư đúng bằng số đã báo cáo.',
        sql: `SELECT d.balance_date, SUM(d.balance) AS tong_so_du
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
WHERE a.branch_id = 9 AND a.currency = 'VND'
  AND d.balance_date >= '2025-11-01' AND d.balance_date < '2025-12-01'
GROUP BY d.balance_date
HAVING SUM(d.balance) = (
  SELECT value FROM BRANCH_REPORT_SUBMITTED
  WHERE branch_id = 9 AND report_month = '2025-11' AND metric = 'SO_DU_CUOI_THANG'
);`,
        explain: 'Chỉ ngày 28/11 khớp: chi nhánh đã chốt số dư ngày 28/11 (thứ Sáu) thay vì ngày cuối tháng 30/11. Hai ngày cuối tuần có giao dịch làm số dư tăng thêm 84.750.000.',
      },
      {
        instruction: 'Bước 3: Ghi lại kết quả điều tra thành câu giải trình gửi Phòng Tổng hợp.',
        explain: 'Ví dụ: *"Chênh lệch tháng 11 tại CN 9 (−84.750.000): CN chốt số dư ngày 28/11 thay vì 30/11. Chênh lệch tháng 12 tại CN 12 (+44.741,80): CN cộng số dư 2 tài khoản USD vào tổng VND chưa quy đổi. Số liệu tính lại từ DAILY_BALANCES là đúng, đề nghị CN 9 và CN 12 điều chỉnh."*',
      },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Đếm dòng trước và sau JOIN',
      prompt: "Kiểm tra xem việc ghép `ACCOUNTS` với `LOANS` theo `customer_id` có làm nhân bản dòng không. Với các tài khoản `currency = 'VND'` và `status = 'ACTIVE'`, trả về **một dòng** gồm hai cột: `so_dong_truoc` (số tài khoản) và `so_dong_sau` (số dòng sau khi `LEFT JOIN LOANS l ON l.customer_id = a.customer_id`).",
      tables: ['ACCOUNTS', 'LOANS'],
      hint: 'Dùng hai truy vấn con trong SELECT: `SELECT (SELECT COUNT(*) FROM …) AS so_dong_truoc, (SELECT COUNT(*) FROM … LEFT JOIN …) AS so_dong_sau`.',
      solution: `SELECT
  (SELECT COUNT(*) FROM ACCOUNTS
   WHERE currency = 'VND' AND status = 'ACTIVE') AS so_dong_truoc,
  (SELECT COUNT(*) FROM ACCOUNTS a
   LEFT JOIN LOANS l ON l.customer_id = a.customer_id
   WHERE a.currency = 'VND' AND a.status = 'ACTIVE') AS so_dong_sau;`,
      explanation: '1.158 thành 1.317: JOIN đã thêm 159 dòng vì nhiều khách hàng có hơn một khoản vay. Nếu báo cáo cần cả số dư và dư nợ, phải tổng hợp từng bảng riêng (trong CTE) rồi mới ghép, như Chương 22.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'medium',
      title: 'Tìm chi nhánh báo cáo sai số dư cuối tháng',
      prompt: "Tính lại tổng số dư các tài khoản `currency = 'VND'` tại ngày cuối mỗi tháng (31/10, 30/11, 31/12/2025) theo chi nhánh, rồi so với các dòng `metric = 'SO_DU_CUOI_THANG'` trong `BRANCH_REPORT_SUBMITTED`. Chỉ trả về các dòng lệch quá 0,5 đồng, gồm: `branch_id`, `report_month`, `so_bao_cao`, `so_tinh_lai`, `chenh_lech` (= `so_bao_cao − so_tinh_lai`, làm tròn bằng `ROUND(…, 2)`).",
      tables: ['BRANCH_REPORT_SUBMITTED', 'DAILY_BALANCES', 'ACCOUNTS'],
      hint: "CTE tính lại theo `a.branch_id` và `substr(d.balance_date, 1, 7)` (ra dạng `'2025-11'`) để ghép được với `report_month`. Sau đó LEFT JOIN từ BRANCH_REPORT_SUBMITTED, lọc `ABS(s.value - t.so_tinh_lai) > 0.5`.",
      solution: RECON_END + ';',
      explanation: 'Hai dòng: chi nhánh 9 tháng 11 (−84.750.000, chốt nhầm ngày 28/11) và chi nhánh 12 tháng 12 (+44.741,80, cộng lẫn USD). Lọc `metric` trong WHERE là đúng vì nó là điều kiện trên bảng bên trái của LEFT JOIN.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'challenge',
      title: 'Đối chiếu đủ ba chỉ tiêu',
      prompt: "Đối chiếu **cả ba chỉ tiêu** trong `BRANCH_REPORT_SUBMITTED` với số tính lại từ `DAILY_BALANCES` (chỉ tài khoản `currency = 'VND'`):\n• `SO_DU_CUOI_THANG` = tổng số dư ngày cuối tháng;\n• `SO_DU_BINH_QUAN` = tổng số dư mọi ngày trong tháng ÷ số ngày của tháng (31, 30, 31), làm tròn đến đồng bằng `ROUND(…, 0)`;\n• `SO_TK_CO_SO_DU` = số tài khoản có số dư > 0 ngày cuối tháng.\nTrả về các dòng lệch quá 0,5, gồm `branch_id`, `report_month`, `metric`, `so_bao_cao`, `so_tinh_lai`.",
      tables: ['BRANCH_REPORT_SUBMITTED', 'DAILY_BALANCES', 'ACCOUNTS'],
      hint: "Tạo CTE `thang(report_month, end_date, so_ngay) AS (VALUES ('2025-10', '2025-10-31', 31), …)`. Tính ba chỉ tiêu bằng ba SELECT nối bằng `UNION ALL`, mỗi SELECT có cột `metric` cố định. Đếm số dư dương bằng `SUM(d.balance > 0)`. Cuối cùng LEFT JOIN từ BRANCH_REPORT_SUBMITTED theo cả ba cột khóa.",
      solution: `WITH thang(report_month, end_date, so_ngay) AS (
  VALUES ('2025-10', '2025-10-31', 31), ('2025-11', '2025-11-30', 30), ('2025-12', '2025-12-31', 31)
),
vnd AS (
  SELECT d.balance_date, d.balance, a.branch_id
  FROM DAILY_BALANCES d
  JOIN ACCOUNTS a ON a.account_id = d.account_id
  WHERE a.currency = 'VND'
),
tinh_lai AS (
  SELECT v.branch_id, t.report_month, 'SO_DU_CUOI_THANG' AS metric, SUM(v.balance) AS so_tinh_lai
  FROM vnd v JOIN thang t ON v.balance_date = t.end_date
  GROUP BY v.branch_id, t.report_month
  UNION ALL
  SELECT v.branch_id, t.report_month, 'SO_DU_BINH_QUAN', ROUND(SUM(v.balance) * 1.0 / t.so_ngay, 0)
  FROM vnd v JOIN thang t ON substr(v.balance_date, 1, 7) = t.report_month
  GROUP BY v.branch_id, t.report_month
  UNION ALL
  SELECT v.branch_id, t.report_month, 'SO_TK_CO_SO_DU', SUM(v.balance > 0)
  FROM vnd v JOIN thang t ON v.balance_date = t.end_date
  GROUP BY v.branch_id, t.report_month
)
SELECT s.branch_id, s.report_month, s.metric,
       s.value AS so_bao_cao, x.so_tinh_lai
FROM BRANCH_REPORT_SUBMITTED s
LEFT JOIN tinh_lai x
  ON x.branch_id = s.branch_id AND x.report_month = s.report_month AND x.metric = s.metric
WHERE x.so_tinh_lai IS NULL OR ABS(s.value - x.so_tinh_lai) > 0.5;`,
      explanation: 'Bốn dòng lệch, mỗi dòng một nguyên nhân: CN 4 tháng 10 báo 59 tài khoản nhưng chỉ 52 tài khoản có số dư > 0 (đếm cả tài khoản số dư 0); CN 9 tháng 11 chốt nhầm ngày 28/11; CN 12 tháng 12 cộng lẫn USD vào số dư cuối tháng; CN 12 tháng 12 còn sai số dư bình quân vì chia cho 30 thay vì 31 ngày (35.547.189.933 so với 34.400.506.387, đúng tỷ lệ 31/30).',
      check: { mode: 'resultset' },
      banking: true,
    },
  ]),
  mistakes: [
    {
      title: '"Sửa cho khớp" thay vì tìm nguyên nhân',
      explain: 'Thấy lệch 84,75 triệu rồi thêm một dòng điều chỉnh cho khớp là cách che giấu lỗi. Lỗi chốt nhầm ngày sẽ lặp lại ở kỳ sau. Luôn tìm ra nguyên nhân cụ thể và ghi giải trình.',
    },
    {
      title: 'So sánh số tiền bằng dấu khác (<>)',
      wrong: `SELECT s.branch_id, s.report_month
FROM BRANCH_REPORT_SUBMITTED s
WHERE s.metric = 'SO_DU_CUOI_THANG'
  AND s.value <> (SELECT SUM(d.balance) FROM DAILY_BALANCES d
                  JOIN ACCOUNTS a ON a.account_id = d.account_id
                  WHERE a.currency = 'VND' AND a.branch_id = s.branch_id
                    AND d.balance_date = date(s.report_month || '-01', '+1 month', '-1 day'));`,
      right: `SELECT s.branch_id, s.report_month
FROM BRANCH_REPORT_SUBMITTED s
WHERE s.metric = 'SO_DU_CUOI_THANG'
  AND ABS(s.value - (SELECT SUM(d.balance) FROM DAILY_BALANCES d
                     JOIN ACCOUNTS a ON a.account_id = d.account_id
                     WHERE a.currency = 'VND' AND a.branch_id = s.branch_id
                       AND d.balance_date = date(s.report_month || '-01', '+1 month', '-1 day'))) > 0.5;`,
      explain: 'Với số nguyên, `<>` cho cùng kết quả. Nhưng với số bình quân đã làm tròn, hay số thập phân lưu dạng số thực, `<>` sẽ báo lệch cả những chỗ chỉ khác 0,0000003. Dung sai giúp danh sách lệch chỉ còn những chỗ thật sự cần điều tra.',
    },
    {
      title: 'Chỉ so tổng toàn hàng',
      explain: 'Hai sai sót ngược chiều có thể **bù trừ** nhau: một chi nhánh báo thừa 50 triệu, chi nhánh khác báo thiếu 50 triệu thì tổng vẫn khớp. Luôn đối chiếu đến từng dòng chi tiết (chi nhánh × tháng × chỉ tiêu).',
    },
    {
      title: 'Dùng INNER JOIN khi đối chiếu',
      explain: 'INNER JOIN chỉ giữ dòng có ở **cả hai** nguồn. Một chi nhánh quên gửi báo cáo, hoặc gửi sai mã chi nhánh, sẽ biến mất khỏi kết quả đối chiếu mà bạn không hề hay biết. Dùng LEFT JOIN và lọc `IS NULL`, hoặc đối chiếu theo cả hai chiều.',
    },
  ],
  quiz: quizzes(id, [
    { question: 'Sau khi JOIN ACCOUNTS với LOANS, số dòng tăng từ 1.158 lên 1.317. Điều này cho thấy:', options: ['Câu lệnh bị lỗi cú pháp', 'Có khách hàng nhiều khoản vay nên tài khoản bị lặp lại; tổng số dư tính sau JOIN sẽ bị đội lên', 'Dữ liệu LOANS bị trùng khóa chính', 'Không có gì bất thường'], answer: 1, explanation: 'Đây là hiện tượng nhân bản dòng (fan-out). Cần tổng hợp riêng từng bảng trước khi ghép.' },
    { question: 'Chênh lệch 44.741,80 trong tổng số dư VND gợi ý nguyên nhân nào nhất?', options: ['Chốt nhầm ngày', 'Cộng lẫn số dư ngoại tệ chưa quy đổi', 'Chia sai số ngày', 'Thiếu một chi nhánh'], answer: 1, explanation: 'Số dư VND là số nguyên; phần lẻ thập phân thường đến từ số dư ngoại tệ.' },
    { question: 'Vì sao nên dùng `ABS(a - b) > 0.5` thay vì `a <> b` khi đối chiếu?', options: ['Chạy nhanh hơn', 'Bỏ qua chênh lệch nhỏ do làm tròn và sai số số thực, chỉ giữ chênh lệch thật', 'Vì SQLite không có toán tử <>', 'Để kết quả có nhiều dòng hơn'], answer: 1, explanation: 'Dung sai giúp tránh báo động giả.' },
    { question: 'Số dư một chi nhánh tăng 35% so với tháng trước. Việc nên làm là:', options: ['Kết luận số liệu sai và sửa lại', 'Mở chi tiết theo tài khoản để tìm và ghi chú nguyên nhân trước khi gửi', 'Bỏ chi nhánh đó khỏi báo cáo', 'Không cần làm gì'], answer: 1, explanation: 'Biến động lớn chưa chắc là lỗi, nhưng phải giải thích được.' },
    { question: 'Khi đối chiếu số báo cáo với số tính lại, dùng INNER JOIN có rủi ro gì?', options: ['Không có rủi ro', 'Bỏ sót các dòng chỉ có ở một nguồn, ví dụ chi nhánh quên gửi báo cáo', 'Làm câu lệnh lỗi', 'Làm tăng số dòng'], answer: 1, explanation: 'INNER JOIN chỉ giữ dòng khớp ở cả hai bên; dùng LEFT JOIN và kiểm tra IS NULL.' },
  ]),
  summary: [
    'Năm bước tự kiểm tra: đếm dòng trước/sau JOIN, kiểm tra trùng khóa, đối chiếu tổng, so với kỳ trước, kiểm tra trường hợp biên.',
    'LEFT JOIN không làm mất dòng nhưng vẫn có thể nhân bản dòng; tổng hợp từng bảng riêng rồi mới ghép.',
    'Đối chiếu đến từng dòng chi tiết bằng LEFT JOIN và dung sai, không chỉ so tổng.',
    'Mỗi chênh lệch có dấu hiệu riêng (phần lẻ, đúng bằng biến động vài ngày, tỷ lệ cố định); tìm nguyên nhân và giải trình, không sửa cho khớp.',
  ],
  terms: [
    { term: 'Đối soát (reconciliation)', meaning: 'So sánh số liệu từ hai nguồn để tìm và giải thích chênh lệch.' },
    { term: 'Fan-out (nhân bản dòng)', meaning: 'Số dòng tăng lên sau JOIN vì một dòng bên này khớp với nhiều dòng bên kia.' },
    { term: 'Dung sai (tolerance)', meaning: 'Mức chênh lệch nhỏ được chấp nhận, thường do làm tròn.' },
    { term: 'Khóa trùng (duplicate key)', meaning: 'Giá trị lẽ ra duy nhất nhưng xuất hiện nhiều lần, như một người có hai số CIF.' },
    { term: 'Giải trình chênh lệch', meaning: 'Ghi rõ nguyên nhân và hướng xử lý cho mỗi chỗ số liệu không khớp.' },
  ],
}

export default lesson
