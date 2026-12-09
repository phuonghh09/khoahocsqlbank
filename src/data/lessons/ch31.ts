import type { Lesson } from '@/types'
import { C, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch31'

const HUY_DONG = `huy_dong AS (
  SELECT a.branch_id,
         SUM(CASE WHEN d.balance_date = '2025-12-31' THEN d.balance END) AS so_du_cuoi_t12,
         ROUND(SUM(d.balance) / 31.0, 0) AS so_du_binh_quan_t12
  FROM DAILY_BALANCES d
  JOIN ACCOUNTS a ON a.account_id = d.account_id
  WHERE a.currency = 'VND'
    AND d.balance_date >= '2025-12-01' AND d.balance_date < '2026-01-01'
  GROUP BY a.branch_id
)`

const CHO_VAY = `cho_vay AS (
  SELECT branch_id,
         SUM(outstanding_balance) AS tong_du_no,
         SUM(CASE WHEN julianday('2025-12-31') - julianday(next_due_date) > 30
                  THEN outstanding_balance ELSE 0 END) AS du_no_qua_han_30
  FROM LOANS
  WHERE status IN ('ACTIVE', 'OVERDUE')
  GROUP BY branch_id
)`

const lesson: Lesson = {
  id,
  objectives: [
    'Đi trọn quy trình làm một báo cáo thật: làm rõ yêu cầu → khám phá → viết theo từng bước → tự kiểm tra → trình bày.',
    'Lập báo cáo **huy động** (số dư cuối kỳ, bình quân) và **dư nợ** (tổng, quá hạn trên 30 ngày) theo chi nhánh trong một câu lệnh không bị nhân bản dữ liệu.',
    '**Đối chiếu** số liệu với số chi nhánh đã báo cáo và viết giải trình.',
    'Trình bày kết quả cho lãnh đạo: bảng tóm tắt, ba nhận xét chính, định nghĩa và ngày chốt.',
  ],
  scenario: [
    'Chiều thứ Sáu, Giám đốc khối nhắn: *"Sáng thứ Hai họp giao ban, em chuẩn bị giúp anh báo cáo nhanh tình hình huy động và cho vay tháng 12 theo chi nhánh. Có gì bất thường thì nêu luôn."*',
    'Đây là chương tổng hợp, không có kiến thức mới. Bạn sẽ dùng lại mọi thứ của Level 06: hỏi rõ định nghĩa (Chương 27), lấy đúng số liệu theo ngày (Chương 28), tự kiểm tra và đối chiếu (Chương 29), tránh các lỗi trong script (Chương 30), rồi trình bày kết quả sao cho người đọc hiểu ngay trong hai phút.',
  ],
  concepts: [
    H('Bước 1: Định nghĩa đã thống nhất'),
    P('Sau khi hỏi lại, Giám đốc khối xác nhận các định nghĩa sau. Chúng sẽ được ghi ở cuối báo cáo và ở đầu câu SQL:'),
    T(
      ['Chỉ tiêu', 'Định nghĩa', 'Nguồn'],
      [
        ['Số dư huy động cuối tháng 12', 'Tổng số dư VND ngày 31/12/2025, theo chi nhánh mở tài khoản', 'DAILY_BALANCES + ACCOUNTS'],
        ['Số dư huy động bình quân tháng 12', 'Tổng số dư VND các ngày 01–31/12 ÷ 31, làm tròn đến đồng', 'DAILY_BALANCES + ACCOUNTS'],
        ['Tổng dư nợ', 'Tổng dư nợ gốc còn lại của khoản vay ACTIVE và OVERDUE tại ngày 31/12/2025', 'LOANS'],
        ['Dư nợ quá hạn trên 30 ngày', 'Dư nợ của khoản vay có DPD = 31/12/2025 − next_due_date > 30 ngày', 'LOANS'],
      ],
      'Mỗi con số trong báo cáo đều phải trả lời được câu hỏi "tính thế nào, từ đâu"',
    ),
    C('bank', 'Ngưỡng 30 ngày quá hạn và cách tính DPD trong chương **chỉ là ví dụ đào tạo**. Phân loại nợ thực tế theo quy định hiện hành và chính sách được phê duyệt của từng tổ chức.', 'Lưu ý nghiệp vụ'),
    H('Bước 2: Mỗi chỉ tiêu một CTE, ghép vào danh sách chi nhánh'),
    P('Huy động và cho vay nằm ở hai nhóm bảng khác nhau. Tổng hợp **riêng** từng nhóm theo chi nhánh trong CTE (mỗi chi nhánh một dòng), rồi `LEFT JOIN` cả hai vào `BRANCHES`. Cách này không bao giờ nhân bản dữ liệu và không làm mất chi nhánh nào.'),
    H('Bước 3: Tự kiểm tra trước khi gửi'),
    L([
      'Tổng các chi nhánh = tổng toàn hàng tính riêng: số dư cuối tháng 12 là 327.440.717.000, tổng dư nợ là 375.264.483.000.',
      'Số chi nhánh trong bảng đúng như mong đợi: 20 chi nhánh, trong đó PQ001 đã đóng cửa nên các cột bằng 0.',
      'Đối chiếu với số chi nhánh đã báo cáo (`BRANCH_REPORT_SUBMITTED`) và ghi giải trình nếu lệch.',
      'So với tháng 11 để có nhận xét về biến động.',
    ]),
    C('warning', 'Cộng 19 số dư bình quân **đã làm tròn** của từng chi nhánh ra 330.539.658.385, còn tính bình quân toàn hàng rồi làm tròn **một lần** ra 330.539.658.387. Lệch 2 đồng chỉ do làm tròn. Hãy ghi chú điều này để người đọc không nghĩ báo cáo bị sai.', 'Chênh lệch do làm tròn'),
    H('Bước 4: Trình bày cho lãnh đạo'),
    L([
      '**Dòng đầu tiên là kết luận**, không phải bảng số: "Huy động tháng 12 giảm nhẹ 0,81%; dư nợ quá hạn trên 30 ngày chiếm 22,44% tổng dư nợ, tập trung ở DN001, HP001, HN004."',
      '**Bảng tóm tắt** toàn hàng, sau đó mới tới bảng chi tiết theo chi nhánh. Đơn vị thống nhất (thường là triệu hoặc tỷ đồng).',
      '**Ba nhận xét chính**, mỗi nhận xét một câu, có con số.',
      '**Ghi chú cuối báo cáo:** định nghĩa từng chỉ tiêu, ngày chốt, nguồn dữ liệu, các giả định và chênh lệch đã biết.',
    ]),
  ],
  syntax: {
    code: `-- BÁO CÁO NHANH HUY ĐỘNG VÀ CHO VAY THÁNG 12/2025 (giao ban)
-- Ngày chốt: 31/12/2025 · Nguồn: DAILY_BALANCES, ACCOUNTS, LOANS · Chỉ VND
WITH
${HUY_DONG},
${CHO_VAY}
SELECT b.branch_code,
       COALESCE(h.so_du_cuoi_t12, 0)  AS so_du_cuoi_t12,
       COALESCE(v.tong_du_no, 0)      AS tong_du_no,
       ROUND(100.0 * v.du_no_qua_han_30 / NULLIF(v.tong_du_no, 0), 2) AS ty_le_qua_han_pct
FROM BRANCHES b
LEFT JOIN huy_dong h ON h.branch_id = b.branch_id
LEFT JOIN cho_vay  v ON v.branch_id = b.branch_id
ORDER BY b.branch_code;`,
    parts: [
      { token: 'Chú thích đầu câu lệnh', explain: 'Tên báo cáo, ngày chốt, nguồn, phạm vi loại tiền: chép nguyên sang phần ghi chú của báo cáo.' },
      { token: 'huy_dong AS (…), cho_vay AS (…)', explain: 'Mỗi nhóm chỉ tiêu một CTE, tổng hợp theo chi nhánh: mỗi CTE trả về tối đa một dòng cho mỗi chi nhánh.' },
      { token: 'FROM BRANCHES b LEFT JOIN …', explain: 'Bắt đầu từ danh sách chi nhánh để không chi nhánh nào bị mất, kể cả chi nhánh không có số liệu.' },
      { token: 'COALESCE(…, 0) và NULLIF(…, 0)', explain: 'COALESCE hiện 0 thay vì ô trống; NULLIF tránh lỗi chia cho 0 khi chi nhánh không có dư nợ.' },
    ],
    note: 'Không có cú pháp mới: đây là cách sắp xếp các kỹ thuật đã học thành một câu lệnh báo cáo dễ đọc, dễ kiểm tra.',
  },
  dialect: {
    sqlite: "DPD tính bằng `julianday('2025-12-31') - julianday(next_due_date)`. Ngày tham chiếu viết cứng để kết quả không đổi theo thời gian.",
    others: [
      { dbms: 'Oracle', note: "DPD: `DATE '2025-12-31' - next_due_date` (hoặc `TRUNC(SYSDATE) - next_due_date` khi chạy hằng ngày). Bảng dư nợ thật thường cũng là bảng snapshot theo ngày như DAILY_BALANCES: luôn lọc ngày chốt." },
      { dbms: 'SQL Server', note: "DPD: `DATEDIFF(day, next_due_date, '20251231')`. Tỷ lệ phải nhân `100.0` để không bị chia số nguyên; `NULLIF` dùng giống hệt." },
    ],
  },
  examples: [
    {
      title: 'Số tổng toàn hàng để kiểm tra chéo',
      description: 'Tính trước các con số toàn hàng; bảng chi tiết theo chi nhánh cộng lại phải khớp.',
      sql: `WITH
${HUY_DONG},
${CHO_VAY}
SELECT (SELECT SUM(so_du_cuoi_t12) FROM huy_dong)  AS huy_dong_cuoi_t12,
       (SELECT SUM(tong_du_no) FROM cho_vay)       AS tong_du_no,
       (SELECT SUM(du_no_qua_han_30) FROM cho_vay) AS du_no_qua_han_30,
       (SELECT ROUND(100.0 * SUM(du_no_qua_han_30) / SUM(tong_du_no), 2) FROM cho_vay) AS ty_le_qua_han_pct;`,
      explanation: 'Huy động cuối tháng 12: 327.440.717.000. Tổng dư nợ: 375.264.483.000, trong đó quá hạn trên 30 ngày 84.197.536.000, tức 22,44%. Bốn con số này đi vào bảng tóm tắt đầu báo cáo.',
    },
    {
      title: 'Bảng chi tiết theo chi nhánh',
      description: 'Đúng khung câu lệnh ở phần Cú pháp, thêm số dư bình quân và dư nợ quá hạn.',
      sql: `WITH
${HUY_DONG},
${CHO_VAY}
SELECT b.branch_code,
       COALESCE(h.so_du_cuoi_t12, 0)      AS so_du_cuoi_t12,
       COALESCE(h.so_du_binh_quan_t12, 0) AS so_du_binh_quan_t12,
       COALESCE(v.tong_du_no, 0)          AS tong_du_no,
       COALESCE(v.du_no_qua_han_30, 0)    AS du_no_qua_han_30,
       ROUND(100.0 * v.du_no_qua_han_30 / NULLIF(v.tong_du_no, 0), 2) AS ty_le_qua_han_pct
FROM BRANCHES b
LEFT JOIN huy_dong h ON h.branch_id = b.branch_id
LEFT JOIN cho_vay  v ON v.branch_id = b.branch_id
ORDER BY ty_le_qua_han_pct DESC;`,
      explanation: '20 dòng. Ba chi nhánh có tỷ lệ quá hạn cao nhất là DN001 (79,24%), HP001 (77,95%) và HN004 (57,28%); thấp nhất là QN001 (0,15%). PQ001 đã đóng cửa nên các cột bằng 0 và tỷ lệ là NULL (không có dư nợ để chia). Sắp xếp theo tỷ lệ quá hạn giúp người đọc thấy ngay chỗ cần chú ý.',
    },
    {
      title: 'Biến động huy động so với tháng 11',
      description: 'Tìm chi nhánh tăng, giảm mạnh nhất để đưa vào nhận xét.',
      sql: `SELECT b.branch_code,
       SUM(CASE WHEN d.balance_date = '2025-12-31' THEN d.balance END)
         - SUM(CASE WHEN d.balance_date = '2025-11-30' THEN d.balance END) AS tang_giam,
       ROUND(100.0 * (SUM(CASE WHEN d.balance_date = '2025-12-31' THEN d.balance END)
                      - SUM(CASE WHEN d.balance_date = '2025-11-30' THEN d.balance END))
             / SUM(CASE WHEN d.balance_date = '2025-11-30' THEN d.balance END), 2) AS tang_giam_pct
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
JOIN BRANCHES b ON b.branch_id = a.branch_id
WHERE a.currency = 'VND'
  AND d.balance_date IN ('2025-11-30', '2025-12-31')
GROUP BY b.branch_code
ORDER BY tang_giam DESC;`,
      explanation: 'HCM01 tăng nhiều nhất, khoảng 3,05 tỷ (+9,41%); HN004 giảm mạnh nhất, khoảng 3,66 tỷ (−28,70%). Mức giảm của riêng HN004 lớn hơn mức giảm của cả toàn hàng (khoảng 2,68 tỷ): một nhận xét đáng đưa lên đầu báo cáo, kèm đề nghị chi nhánh giải trình.',
    },
    {
      title: 'Đối chiếu tháng 12 với số chi nhánh đã báo cáo',
      description: 'So đủ ba chỉ tiêu của tháng 12 (cách làm của Chương 29), kèm mã chi nhánh và mức chênh lệch.',
      sql: `WITH vnd AS (
  SELECT a.branch_id, d.balance_date, d.balance
  FROM DAILY_BALANCES d
  JOIN ACCOUNTS a ON a.account_id = d.account_id
  WHERE a.currency = 'VND'
    AND d.balance_date >= '2025-12-01' AND d.balance_date < '2026-01-01'
),
tinh_lai AS (
  SELECT branch_id, 'SO_DU_CUOI_THANG' AS metric, SUM(balance) AS gia_tri
  FROM vnd WHERE balance_date = '2025-12-31' GROUP BY branch_id
  UNION ALL
  SELECT branch_id, 'SO_DU_BINH_QUAN', ROUND(SUM(balance) / 31.0, 0)
  FROM vnd GROUP BY branch_id
  UNION ALL
  SELECT branch_id, 'SO_TK_CO_SO_DU', SUM(balance > 0)
  FROM vnd WHERE balance_date = '2025-12-31' GROUP BY branch_id
)
SELECT b.branch_code, s.metric, s.value AS so_bao_cao, t.gia_tri AS so_tinh_lai,
       ROUND(s.value - t.gia_tri, 2) AS chenh_lech
FROM BRANCH_REPORT_SUBMITTED s
JOIN BRANCHES b ON b.branch_id = s.branch_id
LEFT JOIN tinh_lai t ON t.branch_id = s.branch_id AND t.metric = s.metric
WHERE s.report_month = '2025-12'
  AND (t.gia_tri IS NULL OR ABS(s.value - t.gia_tri) > 0.5);`,
      explanation: 'Cả hai chênh lệch đều ở HCM01: số dư cuối tháng cộng lẫn USD (+44.741,80) và số dư bình quân chia cho 30 ngày (+1.146.683.546). Ghi vào phần ghi chú: "Số liệu trong báo cáo này tính lại từ dữ liệu gốc; số HCM01 tự báo cáo có 2 sai sót, đã đề nghị chi nhánh điều chỉnh."',
    },
  ],
  guided: {
    intro: 'Từ các bảng số ở trên, viết phần đầu báo cáo gửi Giám đốc khối.',
    steps: [
      {
        instruction: 'Bước 1: Xác định ba chi nhánh cần chú ý nhất về nợ quá hạn, theo **số tiền** (không phải tỷ lệ).',
        sql: `WITH
${CHO_VAY}
SELECT b.branch_code, v.du_no_qua_han_30,
       ROUND(100.0 * v.du_no_qua_han_30 / v.tong_du_no, 2) AS ty_le_pct
FROM cho_vay v
JOIN BRANCHES b ON b.branch_id = v.branch_id
ORDER BY v.du_no_qua_han_30 DESC
LIMIT 3;`,
        explain: 'Xếp theo số tiền và xếp theo tỷ lệ có thể cho thứ tự khác nhau. Lãnh đạo thường quan tâm cả hai: tỷ lệ cho biết chất lượng danh mục của chi nhánh, số tiền cho biết mức ảnh hưởng tới toàn hàng.',
      },
      {
        instruction: 'Bước 2: Viết dòng kết luận và bảng tóm tắt (không cần SQL).',
        explain: 'Ví dụ: *"Tháng 12/2025: huy động VND cuối kỳ 327,44 tỷ (−0,81% so với tháng 11), bình quân tháng 330,54 tỷ. Dư nợ 375,26 tỷ, trong đó quá hạn trên 30 ngày 84,20 tỷ (22,44%)."* Làm tròn đến hai chữ số thập phân của đơn vị tỷ là đủ cho báo cáo giao ban.',
      },
      {
        instruction: 'Bước 3: Viết ba nhận xét và phần ghi chú.',
        explain: '*(1) HN004 giảm 3,66 tỷ huy động (−28,70%), lớn hơn mức giảm của toàn hàng, đề nghị chi nhánh giải trình. (2) Nợ quá hạn trên 30 ngày tập trung ở DN001, HP001, HN004, tỷ lệ từ 57% đến 79%. (3) HCM01 tự báo cáo sai 2 chỉ tiêu tháng 12; số trong báo cáo này đã tính lại từ dữ liệu gốc.* Ghi chú: định nghĩa bốn chỉ tiêu, ngày chốt 31/12/2025, chỉ tính VND, tổng bình quân các chi nhánh có thể lệch vài đồng do làm tròn.',
      },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Phần huy động của báo cáo',
      prompt: "Theo định nghĩa đã thống nhất, tính cho mỗi chi nhánh có tài khoản `currency = 'VND'`: số dư cuối tháng 12 (ngày 31/12/2025) và số dư bình quân tháng 12 (tổng số dư các ngày 01–31/12 ÷ 31, làm tròn bằng `ROUND(…, 0)`). Trả về `branch_code`, `so_du_cuoi_t12`, `so_du_binh_quan_t12`.",
      tables: ['DAILY_BALANCES', 'ACCOUNTS', 'BRANCHES'],
      hint: "Lọc cả tháng 12, rồi dùng `SUM(CASE WHEN d.balance_date = '2025-12-31' THEN d.balance END)` cho số cuối kỳ và `ROUND(SUM(d.balance) / 31.0, 0)` cho bình quân, trong cùng một GROUP BY.",
      solution: `SELECT b.branch_code,
       SUM(CASE WHEN d.balance_date = '2025-12-31' THEN d.balance END) AS so_du_cuoi_t12,
       ROUND(SUM(d.balance) / 31.0, 0) AS so_du_binh_quan_t12
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
JOIN BRANCHES b ON b.branch_id = a.branch_id
WHERE a.currency = 'VND'
  AND d.balance_date >= '2025-12-01' AND d.balance_date < '2026-01-01'
GROUP BY b.branch_code;`,
      explanation: '19 chi nhánh; cột số dư cuối kỳ cộng lại bằng 327.440.717.000. Một lần quét dữ liệu cả tháng cho ra cả hai chỉ tiêu nhờ `CASE WHEN`.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'medium',
      title: 'Phần cho vay của báo cáo',
      prompt: "Với các khoản vay `status IN ('ACTIVE', 'OVERDUE')`, tính theo chi nhánh của khoản vay: tổng dư nợ (`outstanding_balance`), dư nợ quá hạn trên 30 ngày (khoản vay có `julianday('2025-12-31') - julianday(next_due_date) > 30`; chi nhánh không có thì là 0), và tỷ lệ quá hạn = dư nợ quá hạn ÷ tổng dư nợ × 100, làm tròn bằng `ROUND(…, 2)`. Trả về `branch_code`, `tong_du_no`, `du_no_qua_han_30`, `ty_le_qua_han_pct`.",
      tables: ['LOANS', 'BRANCHES'],
      hint: 'Dư nợ quá hạn: `SUM(CASE WHEN … > 30 THEN outstanding_balance ELSE 0 END)`. Tỷ lệ: nhân `100.0` trước khi chia.',
      solution: `SELECT b.branch_code,
       SUM(l.outstanding_balance) AS tong_du_no,
       SUM(CASE WHEN julianday('2025-12-31') - julianday(l.next_due_date) > 30
                THEN l.outstanding_balance ELSE 0 END) AS du_no_qua_han_30,
       ROUND(100.0 * SUM(CASE WHEN julianday('2025-12-31') - julianday(l.next_due_date) > 30
                              THEN l.outstanding_balance ELSE 0 END)
             / SUM(l.outstanding_balance), 2) AS ty_le_qua_han_pct
FROM LOANS l
JOIN BRANCHES b ON b.branch_id = l.branch_id
WHERE l.status IN ('ACTIVE', 'OVERDUE')
GROUP BY b.branch_code;`,
      explanation: '19 chi nhánh, tổng dư nợ 375.264.483.000, quá hạn trên 30 ngày 84.197.536.000 (22,44% toàn hàng). Viết `ELSE 0` để chi nhánh không có nợ quá hạn hiện 0 thay vì NULL. Ngưỡng 30 ngày chỉ là ví dụ đào tạo.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'challenge',
      title: 'Đối chiếu tháng 12 và chuẩn bị giải trình',
      prompt: "Đối chiếu ba chỉ tiêu **tháng 12/2025** trong `BRANCH_REPORT_SUBMITTED` (`report_month = '2025-12'`) với số tính lại từ `DAILY_BALANCES` (chỉ tài khoản VND; số dư cuối tháng = ngày 31/12; bình quân = tổng các ngày ÷ 31, `ROUND(…, 0)`; số tài khoản có số dư > 0 ngày 31/12). Chỉ trả về các dòng lệch quá 0,5, gồm `branch_code`, `metric`, `so_bao_cao`, `so_tinh_lai`, `chenh_lech` (= `so_bao_cao − so_tinh_lai`, `ROUND(…, 2)`).",
      tables: ['BRANCH_REPORT_SUBMITTED', 'DAILY_BALANCES', 'ACCOUNTS', 'BRANCHES'],
      hint: "CTE `vnd` lọc tài khoản VND trong tháng 12; CTE `tinh_lai` gồm ba SELECT nối bằng `UNION ALL`, mỗi SELECT có cột `metric` cố định. JOIN BRANCHES để lấy `branch_code`, LEFT JOIN `tinh_lai` theo `branch_id` và `metric`.",
      solution: `WITH vnd AS (
  SELECT a.branch_id, d.balance_date, d.balance
  FROM DAILY_BALANCES d
  JOIN ACCOUNTS a ON a.account_id = d.account_id
  WHERE a.currency = 'VND'
    AND d.balance_date >= '2025-12-01' AND d.balance_date < '2026-01-01'
),
tinh_lai AS (
  SELECT branch_id, 'SO_DU_CUOI_THANG' AS metric, SUM(balance) AS gia_tri
  FROM vnd WHERE balance_date = '2025-12-31' GROUP BY branch_id
  UNION ALL
  SELECT branch_id, 'SO_DU_BINH_QUAN', ROUND(SUM(balance) / 31.0, 0)
  FROM vnd GROUP BY branch_id
  UNION ALL
  SELECT branch_id, 'SO_TK_CO_SO_DU', SUM(balance > 0)
  FROM vnd WHERE balance_date = '2025-12-31' GROUP BY branch_id
)
SELECT b.branch_code, s.metric, s.value AS so_bao_cao, t.gia_tri AS so_tinh_lai,
       ROUND(s.value - t.gia_tri, 2) AS chenh_lech
FROM BRANCH_REPORT_SUBMITTED s
JOIN BRANCHES b ON b.branch_id = s.branch_id
LEFT JOIN tinh_lai t ON t.branch_id = s.branch_id AND t.metric = s.metric
WHERE s.report_month = '2025-12'
  AND (t.gia_tri IS NULL OR ABS(s.value - t.gia_tri) > 0.5);`,
      explanation: 'Hai dòng, cùng ở HCM01. Số dư cuối tháng lệch +44.741,80: có phần lẻ thập phân, đúng bằng số dư 2 tài khoản USD. Số dư bình quân lệch +1.146.683.546: chia 30 thay vì 31 ngày (số báo cáo ÷ số tính lại = 31/30). Giải trình gửi kèm báo cáo nêu rõ cả hai nguyên nhân và đề nghị chi nhánh điều chỉnh.',
      check: { mode: 'resultset' },
      banking: true,
    },
  ]),
  mistakes: [
    {
      title: 'Ghép mọi bảng trong một câu JOIN duy nhất',
      wrong: `SELECT a.branch_id, SUM(d.balance) AS huy_dong, SUM(l.outstanding_balance) AS du_no
FROM DAILY_BALANCES d
JOIN ACCOUNTS a ON a.account_id = d.account_id
JOIN LOANS l ON l.branch_id = a.branch_id
WHERE d.balance_date = '2025-12-31' AND a.currency = 'VND'
GROUP BY a.branch_id;`,
      right: `WITH
${HUY_DONG},
${CHO_VAY}
SELECT h.branch_id, h.so_du_cuoi_t12, COALESCE(v.tong_du_no, 0) AS tong_du_no
FROM huy_dong h
LEFT JOIN cho_vay v ON v.branch_id = h.branch_id;`,
      explain: 'Bản sai ghép mỗi tài khoản với mọi khoản vay cùng chi nhánh: cả huy động lẫn dư nợ đều bị nhân lên hàng chục lần. Mỗi nhóm chỉ tiêu tổng hợp riêng trong CTE, rồi mới ghép.',
    },
    {
      title: 'Dùng INNER JOIN với bảng chi nhánh',
      explain: 'Viết `JOIN cho_vay v` thay vì `LEFT JOIN` thì chi nhánh không có khoản vay sẽ biến mất khỏi báo cáo. Bắt đầu từ `BRANCHES` và dùng LEFT JOIN để danh sách chi nhánh luôn đầy đủ; dùng COALESCE để hiện 0.',
    },
    {
      title: 'Gửi bảng số không kèm định nghĩa và ngày chốt',
      explain: 'Người đọc sẽ tự hiểu theo cách của họ: "dư nợ" có gồm khoản vay chờ giải ngân không? "huy động" có gồm USD không? Ghi chú định nghĩa, ngày chốt và nguồn ngay dưới bảng là cách rẻ nhất để tránh tranh luận trong cuộc họp.',
    },
    {
      title: 'Chia cho 0 khi chi nhánh không có dư nợ',
      wrong: `SELECT b.branch_code, 100.0 * 0 / 0 AS ty_le
FROM BRANCHES b WHERE b.status = 'CLOSED';`,
      right: `SELECT b.branch_code, 100.0 * 0 / NULLIF(0, 0) AS ty_le
FROM BRANCHES b WHERE b.status = 'CLOSED';`,
      explain: 'SQLite trả NULL khi chia cho 0 nên câu sai vẫn chạy, nhưng Oracle và SQL Server sẽ **báo lỗi và dừng cả báo cáo**. Luôn bọc mẫu số bằng `NULLIF(…, 0)`: kết quả NULL, rồi ghi chú "không có dư nợ".',
    },
  ],
  quiz: quizzes(id, [
    { question: 'Dòng đầu tiên của một báo cáo gửi lãnh đạo nên là:', options: ['Câu lệnh SQL đã dùng', 'Kết luận chính kèm con số', 'Bảng chi tiết 20 chi nhánh', 'Danh sách các bảng dữ liệu'], answer: 1, explanation: 'Người đọc bận rộn cần biết ngay điều quan trọng nhất; chi tiết để phía sau.' },
    { question: 'Báo cáo cần cả huy động (từ DAILY_BALANCES) và dư nợ (từ LOANS) theo chi nhánh. Cách viết đúng là:', options: ['JOIN DAILY_BALANCES, ACCOUNTS, LOANS rồi GROUP BY', 'Tổng hợp riêng từng nhóm trong CTE theo chi nhánh, rồi LEFT JOIN vào BRANCHES', 'Chạy hai báo cáo rồi cộng tay', 'UNION ALL hai bảng'], answer: 1, explanation: 'Tổng hợp riêng rồi mới ghép tránh nhân bản dữ liệu và không làm mất chi nhánh.' },
    { question: 'Cộng số bình quân đã làm tròn của các chi nhánh lệch 2 đồng so với bình quân toàn hàng. Nên:', options: ['Sửa số của một chi nhánh cho khớp', 'Ghi chú đây là chênh lệch do làm tròn', 'Bỏ cột bình quân', 'Không làm tròn số nào nữa'], answer: 1, explanation: 'Chênh lệch do làm tròn là bình thường; ghi chú để người đọc không hiểu nhầm.' },
    { question: 'Vì sao nên bọc mẫu số bằng `NULLIF(tong_du_no, 0)`?', options: ['Để kết quả đẹp hơn', 'Để tránh lỗi chia cho 0 trên Oracle/SQL Server khi chi nhánh không có dư nợ', 'Vì SQLite bắt buộc', 'Để làm tròn số'], answer: 1, explanation: 'Chia cho NULL cho kết quả NULL thay vì lỗi dừng cả câu lệnh.' },
    { question: 'Phần ghi chú cuối báo cáo cần có:', options: ['Mật khẩu database', 'Định nghĩa chỉ tiêu, ngày chốt, nguồn dữ liệu, giả định và chênh lệch đã biết', 'Tên người viết SQL', 'Không cần ghi chú'], answer: 1, explanation: 'Giúp người đọc hiểu đúng con số và kiểm tra lại được khi cần.' },
  ]),
  summary: [
    'Quy trình báo cáo: làm rõ định nghĩa → khám phá → mỗi chỉ tiêu một CTE → ghép vào danh sách chi nhánh bằng LEFT JOIN → tự kiểm tra → trình bày.',
    'Tự kiểm tra: tổng chi nhánh bằng tổng toàn hàng, đủ số chi nhánh, đối chiếu với số đã báo cáo, so với kỳ trước.',
    'Trình bày: kết luận trước, bảng tóm tắt, ba nhận xét có số liệu, ghi chú định nghĩa và ngày chốt.',
    'Chênh lệch nào cũng phải giải thích được, kể cả chênh lệch vài đồng do làm tròn.',
  ],
  terms: [
    { term: 'Báo cáo nhanh (flash report)', meaning: 'Báo cáo ngắn, ra nhanh sau kỳ chốt, tập trung vào vài chỉ tiêu chính và điểm bất thường.' },
    { term: 'DPD (Days Past Due)', meaning: 'Số ngày quá hạn: số ngày tính từ kỳ trả nợ chưa thanh toán sớm nhất đến ngày báo cáo.' },
    { term: 'Tỷ lệ nợ quá hạn', meaning: 'Dư nợ quá hạn chia cho tổng dư nợ; ngưỡng và cách phân loại theo quy định của từng tổ chức.' },
    { term: 'Bảng tóm tắt (summary)', meaning: 'Vài con số toàn hàng đặt đầu báo cáo, trước bảng chi tiết.' },
    { term: 'Chênh lệch do làm tròn', meaning: 'Sai khác nhỏ giữa tổng các số đã làm tròn và số tổng làm tròn một lần.' },
  ],
}

export default lesson
