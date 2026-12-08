import type { Lesson } from '@/types'
import { C, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch20'

const lesson: Lesson = {
  id,
  objectives: [
    'Hiểu mục đích của báo cáo kiểm soát: phát hiện **dấu hiệu cần rà soát**, không phải kết luận vi phạm.',
    'Lọc giao dịch giá trị lớn, giao dịch ngoài giờ theo ngưỡng giả lập.',
    'Phát hiện mẫu "nhiều giao dịch trong cùng ngày" và giao dịch có thể bị ghi trùng.',
    'Đối soát số liệu giữa hai nguồn bằng UNION ALL và so sánh kết quả.',
  ],
  scenario: [
    'Bộ phận Kiểm soát nội bộ yêu cầu một bộ báo cáo hằng tháng: giao dịch giá trị lớn, giao dịch thực hiện lúc nửa đêm, tài khoản có nhiều lần nộp tiền mặt lớn trong cùng một ngày, và các cặp giao dịch có thể bị hệ thống ghi trùng.',
    'Đây là chương tổng kết: bạn sẽ kết hợp WHERE, hàm ngày giờ, GROUP BY/HAVING, JOIN và toán tử tập hợp.',
  ],
  concepts: [
    H('Báo cáo kiểm soát là gì?'),
    P('Báo cáo kiểm soát liệt kê các trường hợp **khác thường** để con người rà soát. Kết quả của SQL chỉ là **danh sách nghi vấn** – việc đánh giá, kết luận thuộc về bộ phận nghiệp vụ theo quy trình.'),
    C('warning', 'Mọi ngưỡng (500 triệu, 00:00–03:59, ≥ 3 lần/ngày, < 1 phút…) và mẫu "bất thường" trong chương này đều là **ví dụ đào tạo giả lập**. Chúng không phải quy định pháp lý, không phải tiêu chí phòng chống rửa tiền (AML) chính thức. Tiêu chí thực tế phụ thuộc quy định hiện hành và chính sách đã được phê duyệt của từng tổ chức.', 'Lưu ý quan trọng'),
    H('Các mẫu báo cáo trong chương'),
    T(
      ['Báo cáo', 'Kỹ thuật SQL', 'Ngưỡng giả lập'],
      [
        ['Giao dịch giá trị lớn', 'WHERE amount >= …', '500.000.000 VND'],
        ['Giao dịch ngoài giờ', "STRFTIME('%H', txn_time)", '00:00 – 03:59'],
        ['Nhiều lần nộp tiền mặt trong ngày', 'GROUP BY tài khoản, ngày + HAVING', '≥ 3 lần, tổng ≥ 500 triệu'],
        ['Giao dịch có thể ghi trùng', 'Self-join cùng tài khoản, số tiền, cách nhau < 60 giây', '60 giây'],
        ['Đối soát', 'UNION ALL hai con số để so sánh', 'Chênh lệch = 0'],
      ],
    ),
    H('Đối soát (reconciliation)'),
    P('**Đối soát** là so khớp cùng một chỉ tiêu được tính từ hai nguồn hoặc hai cách khác nhau. Nếu khớp, ta tin tưởng hơn vào dữ liệu; nếu lệch, cần tìm nguyên nhân. Ví dụ: số giao dịch có trạng thái REVERSED phải bằng số giao dịch đảo (có `reversal_of`).'),
    L([
      'Đặt hai con số cạnh nhau với nhãn rõ ràng (UNION ALL).',
      'Hoặc dùng EXCEPT để liệt kê phần chênh lệch (Chương 15).',
      'Ghi lại kết quả đối soát: ngày chạy, câu lệnh, số liệu – phục vụ kiểm tra lại.',
    ]),
  ],
  syntax: {
    code: `-- Mẫu "nhiều giao dịch trong ngày"
SELECT account_id, DATE(txn_time) AS ngay, COUNT(*) AS so_lan, SUM(amount) AS tong
FROM TRANSACTIONS
WHERE dieu_kien
GROUP BY account_id, ngay
HAVING COUNT(*) >= 3 AND SUM(amount) >= 500000000;

-- Mẫu đối soát
SELECT 'Nguồn A' AS nguon, COUNT(*) AS so_luong FROM ... WHERE ...
UNION ALL
SELECT 'Nguồn B', COUNT(*) FROM ... WHERE ...;`,
    parts: [
      { token: 'GROUP BY account_id, ngay', explain: 'Một nhóm cho mỗi tài khoản trong mỗi ngày.' },
      { token: 'HAVING ... AND ...', explain: 'Kết hợp nhiều điều kiện trên nhóm.' },
      { token: 'UNION ALL', explain: 'Đặt các con số đối soát thành từng dòng để so sánh.' },
    ],
    note: 'Ôn lại Chương 10, 13, 14, 15 và Chương 18 (self-join).',
  },
  dialect: {
    sqlite: "Lấy giờ bằng `STRFTIME('%H', txn_time)` (chuỗi '00'–'23'); lấy ngày bằng `DATE(txn_time)`.",
    others: [
      { dbms: 'SQL Server', note: '`DATEPART(hour, txn_time)`, `CAST(txn_time AS DATE)`, `DATEDIFF(second, t1, t2)`.' },
      { dbms: 'Oracle', note: "`TO_CHAR(txn_time, 'HH24')`, `TRUNC(txn_time)`." },
      { dbms: 'PostgreSQL', note: '`EXTRACT(HOUR FROM txn_time)`, `txn_time::date`.' },
    ],
  },
  examples: [
    {
      title: 'Giao dịch giá trị lớn theo tháng',
      description: 'Ngưỡng giả lập 500 triệu đồng, chỉ giao dịch thành công.',
      sql: "SELECT STRFTIME('%Y-%m', txn_time) AS thang,\n       COUNT(*) AS so_gd_lon,\n       SUM(amount) AS tong_tien\nFROM TRANSACTIONS\nWHERE status = 'SUCCESS' AND amount >= 500000000\nGROUP BY thang\nORDER BY thang;",
      explanation: 'BANK_DEMO có 40 giao dịch thành công từ 500 triệu trở lên, rải rác trong năm.',
    },
    {
      title: 'Giao dịch ngoài giờ',
      description: 'Giao dịch thực hiện từ 00:00 đến 03:59.',
      sql: "SELECT t.txn_id, t.txn_time, a.account_no, t.channel, t.amount\nFROM TRANSACTIONS t\nJOIN ACCOUNTS a ON a.account_id = t.account_id\nWHERE STRFTIME('%H', t.txn_time) < '04'\n  AND t.status = 'SUCCESS'\nORDER BY t.amount DESC\nLIMIT 20;",
      explanation: "So sánh chuỗi giờ `< '04'` đúng vì STRFTIME luôn trả về 2 chữ số ('00', '01', …).",
    },
    {
      title: 'Đối soát giao dịch đảo',
      description: 'Số giao dịch gốc bị đảo phải bằng số giao dịch đảo.',
      sql: "SELECT 'Giao dịch có trạng thái REVERSED' AS chi_tieu, COUNT(*) AS so_luong\nFROM TRANSACTIONS WHERE status = 'REVERSED'\nUNION ALL\nSELECT 'Giao dịch đảo (có reversal_of)', COUNT(*)\nFROM TRANSACTIONS WHERE reversal_of IS NOT NULL;",
      explanation: 'Hai con số bằng nhau (120 = 120) → dữ liệu giao dịch đảo khớp. Nếu lệch, cần tìm giao dịch gốc thiếu giao dịch đảo hoặc ngược lại.',
    },
  ],
  guided: {
    intro: 'Tìm mẫu "nhiều lần nộp tiền mặt lớn trong cùng một ngày" (minh họa).',
    steps: [
      { instruction: 'Lọc giao dịch nộp tiền mặt tại quầy thành công.', sql: "SELECT txn_id, account_id, txn_time, amount\nFROM TRANSACTIONS\nWHERE txn_type = 'CREDIT' AND channel = 'COUNTER' AND status = 'SUCCESS'\nORDER BY account_id, txn_time\nLIMIT 20;", explain: 'Bước 1: chọn đúng loại giao dịch cần xem xét.' },
      { instruction: 'Nhóm theo tài khoản và ngày, giữ nhóm từ 3 lần và tổng từ 500 triệu.', sql: "SELECT account_id, DATE(txn_time) AS ngay,\n       COUNT(*) AS so_lan, SUM(amount) AS tong_tien, MAX(amount) AS lon_nhat\nFROM TRANSACTIONS\nWHERE txn_type = 'CREDIT' AND channel = 'COUNTER' AND status = 'SUCCESS'\nGROUP BY account_id, ngay\nHAVING COUNT(*) >= 3 AND SUM(amount) >= 500000000\nORDER BY ngay;", explain: 'Mỗi lần nộp đều dưới 500 triệu nhưng tổng trong ngày vượt ngưỡng – đây là mẫu cần rà soát trong ví dụ đào tạo.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Giao dịch ngoài giờ theo kênh',
      prompt: "Đếm số giao dịch `SUCCESS` thực hiện trong khung **00:00–03:59** theo `channel`. Hiển thị `channel`, `so_gd`.",
      tables: ['TRANSACTIONS'],
      hint: "`STRFTIME('%H', txn_time) < '04'`.",
      solution: "SELECT channel, COUNT(*) AS so_gd\nFROM TRANSACTIONS\nWHERE STRFTIME('%H', txn_time) < '04'\n  AND status = 'SUCCESS'\nGROUP BY channel;",
      explanation: 'Phần lớn giao dịch đêm đến từ kênh số (MOBILE, INTERNET) – điều này bình thường; báo cáo giúp theo dõi xu hướng.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'medium',
      title: 'Nhiều lần nộp tiền mặt trong ngày',
      prompt: "Với giao dịch `CREDIT`, kênh `COUNTER`, trạng thái `SUCCESS`: tìm các cặp (tài khoản, ngày) có **từ 3 giao dịch** và **tổng từ 500.000.000** trở lên. Hiển thị `account_no`, `ngay`, `so_lan`, `tong_tien`.",
      tables: ['TRANSACTIONS', 'ACCOUNTS'],
      hint: 'JOIN ACCOUNTS để lấy account_no; GROUP BY account_no và DATE(txn_time); HAVING hai điều kiện.',
      solution: "SELECT a.account_no, DATE(t.txn_time) AS ngay,\n       COUNT(*) AS so_lan, SUM(t.amount) AS tong_tien\nFROM TRANSACTIONS t\nJOIN ACCOUNTS a ON a.account_id = t.account_id\nWHERE t.txn_type = 'CREDIT' AND t.channel = 'COUNTER' AND t.status = 'SUCCESS'\nGROUP BY a.account_no, ngay\nHAVING COUNT(*) >= 3 AND SUM(t.amount) >= 500000000;",
      explanation: 'Kết quả 6 trường hợp được tạo có chủ đích trong BANK_DEMO. Đây là danh sách cần rà soát, không phải kết luận vi phạm.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'challenge',
      title: 'Giao dịch có thể bị ghi trùng',
      prompt: "Tìm các cặp giao dịch `SUCCESS` **cùng tài khoản, cùng loại, cùng số tiền**, giao dịch sau cách giao dịch trước **không quá 60 giây**. Hiển thị `ma_gd_1`, `ma_gd_2` (txn_id nhỏ và lớn), `account_id`, `amount`, `so_giay` = số giây chênh lệch (làm tròn số nguyên).",
      tables: ['TRANSACTIONS'],
      hint: 'Self-join `t1`, `t2` với `t1.txn_id < t2.txn_id`; số giây = `(JULIANDAY(t2.txn_time) - JULIANDAY(t1.txn_time)) * 86400`; điều kiện `BETWEEN 0 AND 60`.',
      solution: "SELECT t1.txn_id AS ma_gd_1, t2.txn_id AS ma_gd_2, t1.account_id, t1.amount,\n       ROUND((JULIANDAY(t2.txn_time) - JULIANDAY(t1.txn_time)) * 86400) AS so_giay\nFROM TRANSACTIONS t1\nJOIN TRANSACTIONS t2\n  ON t2.account_id = t1.account_id\n AND t2.txn_type = t1.txn_type\n AND t2.amount = t1.amount\n AND t2.txn_id > t1.txn_id\nWHERE t1.status = 'SUCCESS' AND t2.status = 'SUCCESS'\n  AND (JULIANDAY(t2.txn_time) - JULIANDAY(t1.txn_time)) * 86400 BETWEEN 0 AND 60;",
      explanation: 'Điều kiện `t2.txn_id > t1.txn_id` để mỗi cặp chỉ xuất hiện một lần và không ghép giao dịch với chính nó. Kết quả 15 cặp – cần đối chiếu với khách hàng hoặc nhật ký hệ thống trước khi kết luận.',
      check: { mode: 'resultset' },
      banking: true,
    },
  ]),
  mistakes: [
    { title: 'Coi kết quả báo cáo là kết luận vi phạm', explain: 'SQL chỉ chọn ra các trường hợp khớp quy tắc. Nhiều trường hợp có lý do hợp lệ (ví dụ doanh nghiệp nộp tiền bán hàng nhiều lần trong ngày).' },
    { title: 'Self-join không loại cặp trùng', wrong: 'SELECT t1.txn_id, t2.txn_id FROM TRANSACTIONS t1 JOIN TRANSACTIONS t2 ON t2.account_id = t1.account_id AND t2.amount = t1.amount;', right: 'SELECT t1.txn_id, t2.txn_id FROM TRANSACTIONS t1 JOIN TRANSACTIONS t2 ON t2.account_id = t1.account_id AND t2.amount = t1.amount AND t2.txn_id > t1.txn_id LIMIT 10;', explain: 'Thiếu `t2.txn_id > t1.txn_id`, mỗi giao dịch ghép với chính nó và mỗi cặp xuất hiện hai lần (A-B và B-A).' },
    { title: 'So sánh giờ với số', wrong: "WHERE STRFTIME('%H', txn_time) < 4", right: "SELECT COUNT(*) AS so_gd FROM TRANSACTIONS WHERE STRFTIME('%H', txn_time) < '04';", explain: 'STRFTIME trả về chuỗi. Trong SQLite, chuỗi luôn được coi là lớn hơn số nên `< 4` cho 0 dòng.' },
  ],
  quiz: quizzes(id, [
    { question: 'Kết quả của báo cáo kiểm soát là:', options: ['Kết luận vi phạm', 'Danh sách trường hợp cần rà soát', 'Lệnh phong tỏa tài khoản', 'Báo cáo pháp lý chính thức'], answer: 1, explanation: 'Đánh giá thuộc về bộ phận nghiệp vụ.' },
    { question: 'Ngưỡng 500 triệu đồng trong khóa học là:', options: ['Quy định pháp lý', 'Ngưỡng giả lập phục vụ học tập', 'Chuẩn quốc tế', 'Giới hạn của SQLite'], answer: 1, explanation: 'Chỉ là ví dụ đào tạo.' },
    { question: 'Đối soát (reconciliation) là:', options: ['Xóa chênh lệch', 'So khớp số liệu giữa hai nguồn để tìm chênh lệch', 'Sắp xếp dữ liệu', 'Sao lưu dữ liệu'], answer: 1, explanation: 'So sánh để phát hiện sai lệch.' },
    { question: 'Để tìm tài khoản có ≥ 3 giao dịch trong cùng ngày, cần:', options: ['WHERE COUNT(*) >= 3', 'GROUP BY tài khoản, ngày + HAVING COUNT(*) >= 3', 'ORDER BY ngày', 'DISTINCT ngày'], answer: 1, explanation: 'Nhóm theo hai chiều rồi lọc nhóm.' },
  ]),
  summary: [
    'Báo cáo kiểm soát tạo danh sách cần rà soát, không phải kết luận.',
    'Kết hợp WHERE, STRFTIME, GROUP BY/HAVING, self-join để phát hiện các mẫu khác thường.',
    'Đối soát so khớp cùng một chỉ tiêu từ hai cách tính.',
    'Mọi ngưỡng, mẫu trong khóa học là ví dụ đào tạo giả lập.',
  ],
  terms: [
    { term: 'Control report', meaning: 'Báo cáo kiểm soát.' },
    { term: 'Reconciliation', meaning: 'Đối soát.' },
    { term: 'Threshold', meaning: 'Ngưỡng.' },
    { term: 'AML', meaning: 'Anti-Money Laundering – phòng chống rửa tiền.' },
  ],
}

export default lesson
