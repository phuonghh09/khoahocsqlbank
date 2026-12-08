import type { Lesson } from '@/types'
import { C, DIAGRAM, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch18'

const lesson: Lesson = {
  id,
  objectives: [
    'Hiểu giao dịch ghi nợ (DEBIT) – ghi có (CREDIT), kênh giao dịch và trạng thái giao dịch.',
    'Thống kê giao dịch theo kênh, theo thời gian, chỉ tính giao dịch thành công.',
    'Tính **dòng tiền ròng** (tiền vào − tiền ra) của tài khoản.',
    'Nhận biết **giao dịch đảo** và ghép giao dịch gốc với giao dịch đảo bằng JOIN bảng với chính nó.',
  ],
  scenario: [
    'Khối Ngân hàng số muốn biết khách hàng dùng kênh nào nhiều nhất trong tháng 12, còn bộ phận Đối soát cần danh sách giao dịch bị đảo (hoàn lại) trong năm để kiểm tra nguyên nhân.',
    'Bảng TRANSACTIONS có 10.000 dòng gồm nhiều trạng thái khác nhau. Câu hỏi quan trọng nhất trước mọi báo cáo giao dịch: **giao dịch nào nên được tính?**',
  ],
  concepts: [
    H('Các cột chính của TRANSACTIONS'),
    T(
      ['Cột', 'Ý nghĩa', 'Giá trị'],
      [
        ['txn_type', 'Chiều giao dịch', 'CREDIT (ghi có – tiền vào tài khoản), DEBIT (ghi nợ – tiền ra)'],
        ['channel', 'Kênh', 'MOBILE, INTERNET, ATM, COUNTER (tại quầy), POS (máy cà thẻ)'],
        ['status', 'Trạng thái', 'SUCCESS, FAILED, PENDING, REVERSED (đã bị đảo)'],
        ['reversal_of', 'Giao dịch đảo của giao dịch nào', 'Mã txn_id của giao dịch gốc, NULL nếu là giao dịch thường'],
      ],
    ),
    H('Giao dịch đảo'),
    P('Khi một giao dịch cần hoàn lại (ví dụ chuyển nhầm, lỗi hệ thống), ngân hàng **không xóa** giao dịch gốc mà tạo một **giao dịch đảo** ngược chiều, cùng số tiền. Trong BANK_DEMO: giao dịch gốc có `status = \'REVERSED\'`, giao dịch đảo có `reversal_of` = mã giao dịch gốc.'),
    DIAGRAM(`txn_id 175  DEBIT   6.018.000  status = REVERSED                     (giao dịch gốc)
     ▲
     └──────────────────────────────────────────┐
txn_id 176  CREDIT  6.018.000  status = SUCCESS   reversal_of = 175  (giao dịch đảo)`, 'Giao dịch đảo trỏ về giao dịch gốc qua cột reversal_of'),
    H('Nên tính giao dịch nào?'),
    L([
      'Thống kê **số tiền đã thực hiện**: chỉ tính `status = \'SUCCESS\'` và loại các giao dịch đảo (`reversal_of IS NULL`), vì giao dịch gốc đã có trạng thái REVERSED.',
      'Theo dõi **chất lượng hệ thống**: đếm cả FAILED, PENDING để xem tỷ lệ lỗi theo kênh.',
      'Dòng tiền ròng = tổng CREDIT − tổng DEBIT của các giao dịch được tính.',
    ]),
    C('tip', 'Đọc giao dịch đảo bằng cách JOIN bảng TRANSACTIONS **với chính nó** (self-join): một bí danh `g` cho giao dịch gốc, một bí danh `d` cho giao dịch đảo, điều kiện `d.reversal_of = g.txn_id`.', 'Self-join'),
  ],
  syntax: {
    code: `SELECT g.txn_id, g.amount, d.txn_id AS ma_gd_dao
FROM TRANSACTIONS g
JOIN TRANSACTIONS d ON d.reversal_of = g.txn_id;

SUM(CASE WHEN txn_type = 'CREDIT' THEN amount ELSE -amount END) AS dong_tien_rong`,
    parts: [
      { token: 'TRANSACTIONS g / TRANSACTIONS d', explain: 'Cùng một bảng, hai bí danh, hai vai trò.' },
      { token: 'd.reversal_of = g.txn_id', explain: 'Ghép giao dịch đảo với giao dịch gốc.' },
      { token: "CASE ... ELSE -amount", explain: 'Đổi dấu tiền ra để cộng thành dòng tiền ròng.' },
    ],
    note: 'Ôn lại Chương 10 (ngày giờ), 11 (CASE), 12–14.',
  },
  dialect: {
    sqlite: 'Thời gian giao dịch lưu chuỗi `YYYY-MM-DD HH:MM:SS`; dùng STRFTIME để lấy tháng, giờ.',
    others: [
      { dbms: 'SQL Server / Oracle / PostgreSQL', note: 'Dùng kiểu DATETIME/TIMESTAMP và hàm tương ứng: `FORMAT`, `TO_CHAR`, `DATE_TRUNC` (Chương 10).' },
    ],
  },
  examples: [
    {
      title: 'Cơ cấu trạng thái giao dịch theo kênh',
      description: 'Đếm số giao dịch mỗi trạng thái trên từng kênh.',
      sql: "SELECT channel,\n       COUNT(*) AS tong,\n       SUM(CASE WHEN status = 'SUCCESS'  THEN 1 ELSE 0 END) AS thanh_cong,\n       SUM(CASE WHEN status = 'FAILED'   THEN 1 ELSE 0 END) AS that_bai,\n       SUM(CASE WHEN status = 'REVERSED' THEN 1 ELSE 0 END) AS bi_dao\nFROM TRANSACTIONS\nGROUP BY channel\nORDER BY tong DESC;",
      explanation: 'MOBILE là kênh có nhiều giao dịch nhất. Tỷ lệ thất bại theo kênh giúp bộ phận vận hành theo dõi chất lượng dịch vụ.',
    },
    {
      title: 'Dòng tiền ròng theo tháng (tài khoản VND)',
      description: 'Chỉ tính giao dịch thành công, không phải giao dịch đảo.',
      sql: "SELECT STRFTIME('%Y-%m', t.txn_time) AS thang,\n       SUM(CASE WHEN t.txn_type = 'CREDIT' THEN t.amount ELSE 0 END) AS tien_vao,\n       SUM(CASE WHEN t.txn_type = 'DEBIT'  THEN t.amount ELSE 0 END) AS tien_ra,\n       SUM(CASE WHEN t.txn_type = 'CREDIT' THEN t.amount ELSE -t.amount END) AS dong_tien_rong\nFROM TRANSACTIONS t\nJOIN ACCOUNTS a ON a.account_id = t.account_id\nWHERE t.status = 'SUCCESS' AND t.reversal_of IS NULL AND a.currency = 'VND'\nGROUP BY thang\nORDER BY thang;",
      explanation: 'Dòng tiền ròng dương nghĩa là tiền vào nhiều hơn tiền ra trong tháng. JOIN ACCOUNTS để lọc theo loại tiền.',
    },
    {
      title: 'Ghép giao dịch gốc và giao dịch đảo',
      description: 'Self-join để xem thời gian từ lúc giao dịch đến lúc bị đảo.',
      sql: "SELECT g.txn_id AS ma_goc, g.txn_time AS thoi_gian_goc,\n       d.txn_id AS ma_dao, d.txn_time AS thoi_gian_dao,\n       g.amount, g.channel\nFROM TRANSACTIONS g\nJOIN TRANSACTIONS d ON d.reversal_of = g.txn_id\nORDER BY g.txn_time\nLIMIT 15;",
      explanation: 'Mỗi giao dịch REVERSED có đúng một giao dịch đảo cùng số tiền, ngược chiều.',
    },
  ],
  guided: {
    intro: 'Kiểm tra giao dịch của một tài khoản cụ thể (TK00000004).',
    steps: [
      { instruction: 'Xem các giao dịch của tài khoản.', sql: "SELECT t.txn_id, t.txn_time, t.txn_type, t.amount, t.channel, t.status\nFROM TRANSACTIONS t\nJOIN ACCOUNTS a ON a.account_id = t.account_id\nWHERE a.account_no = 'TK00000004'\nORDER BY t.txn_time;", explain: 'Sao kê đơn giản theo thời gian.' },
      { instruction: 'Tính tổng tiền vào, tiền ra và dòng tiền ròng.', sql: "SELECT SUM(CASE WHEN t.txn_type = 'CREDIT' THEN t.amount ELSE 0 END) AS tien_vao,\n       SUM(CASE WHEN t.txn_type = 'DEBIT' THEN t.amount ELSE 0 END) AS tien_ra,\n       SUM(CASE WHEN t.txn_type = 'CREDIT' THEN t.amount ELSE -t.amount END) AS rong\nFROM TRANSACTIONS t\nJOIN ACCOUNTS a ON a.account_id = t.account_id\nWHERE a.account_no = 'TK00000004'\n  AND t.status = 'SUCCESS' AND t.reversal_of IS NULL;", explain: 'Chỉ tính giao dịch thành công thực sự.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Giao dịch thành công tháng 12 theo kênh',
      prompt: "Với giao dịch `SUCCESS` trong **tháng 12/2025**, tính theo `channel`: `so_gd` và `tong_tien`.",
      tables: ['TRANSACTIONS'],
      hint: "`txn_time >= '2025-12-01' AND txn_time < '2026-01-01'`, GROUP BY channel.",
      solution: "SELECT channel, COUNT(*) AS so_gd, SUM(amount) AS tong_tien\nFROM TRANSACTIONS\nWHERE status = 'SUCCESS'\n  AND txn_time >= '2025-12-01' AND txn_time < '2026-01-01'\nGROUP BY channel;",
      explanation: 'Lọc theo khoảng nửa mở để không bỏ sót giao dịch ngày 31/12.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'medium',
      title: 'Dòng tiền ròng theo loại tài khoản',
      prompt: "Với giao dịch `SUCCESS`, **không phải giao dịch đảo** (`reversal_of IS NULL`), trên tài khoản **VND**: tính theo `account_type` các cột `tien_vao`, `tien_ra`, `dong_tien_rong`.",
      tables: ['TRANSACTIONS', 'ACCOUNTS'],
      hint: 'JOIN ACCOUNTS để lấy account_type và currency; ba biểu thức SUM(CASE ...).',
      solution: "SELECT a.account_type,\n       SUM(CASE WHEN t.txn_type = 'CREDIT' THEN t.amount ELSE 0 END) AS tien_vao,\n       SUM(CASE WHEN t.txn_type = 'DEBIT'  THEN t.amount ELSE 0 END) AS tien_ra,\n       SUM(CASE WHEN t.txn_type = 'CREDIT' THEN t.amount ELSE -t.amount END) AS dong_tien_rong\nFROM TRANSACTIONS t\nJOIN ACCOUNTS a ON a.account_id = t.account_id\nWHERE t.status = 'SUCCESS'\n  AND t.reversal_of IS NULL\n  AND a.currency = 'VND'\nGROUP BY a.account_type;",
      explanation: 'Mỗi giao dịch thuộc đúng một tài khoản nên JOIN không nhân bản số tiền.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'challenge',
      title: 'Danh sách giao dịch bị đảo',
      prompt: 'Ghép mỗi giao dịch gốc với giao dịch đảo của nó. Hiển thị `ma_goc` (txn_id gốc), `ma_dao` (txn_id đảo), `amount` (của giao dịch gốc), `channel` (của giao dịch gốc), `so_gio` = số giờ từ giao dịch gốc đến giao dịch đảo, làm tròn 1 chữ số.',
      tables: ['TRANSACTIONS'],
      hint: '`FROM TRANSACTIONS g JOIN TRANSACTIONS d ON d.reversal_of = g.txn_id`; số giờ = `(JULIANDAY(d.txn_time) - JULIANDAY(g.txn_time)) * 24`.',
      solution: 'SELECT g.txn_id AS ma_goc, d.txn_id AS ma_dao, g.amount, g.channel,\n       ROUND((JULIANDAY(d.txn_time) - JULIANDAY(g.txn_time)) * 24, 1) AS so_gio\nFROM TRANSACTIONS g\nJOIN TRANSACTIONS d ON d.reversal_of = g.txn_id;',
      explanation: 'Self-join: cùng một bảng đóng hai vai trò. Kết quả 120 cặp – khớp với 120 giao dịch có trạng thái REVERSED.',
      check: { mode: 'resultset' },
      banking: true,
    },
  ]),
  mistakes: [
    { title: 'Cộng mọi giao dịch không xét trạng thái', wrong: 'SELECT SUM(amount) FROM TRANSACTIONS;', right: "SELECT SUM(amount) AS tong FROM TRANSACTIONS WHERE status = 'SUCCESS' AND reversal_of IS NULL;", explain: 'Giao dịch thất bại, đang chờ hay đã bị đảo không làm thay đổi tiền thật của khách hàng.' },
    { title: 'Tính cả giao dịch gốc lẫn giao dịch đảo', explain: 'Giao dịch đảo có status SUCCESS. Nếu chỉ lọc `status = \'SUCCESS\'`, bạn vẫn tính giao dịch đảo (tiền hoàn lại) – trong khi giao dịch gốc đã bị loại vì REVERSED. Thêm `reversal_of IS NULL` để loại cả hai vế.' },
    { title: 'Quên đổi dấu khi tính dòng tiền ròng', wrong: "SELECT SUM(amount) FROM TRANSACTIONS WHERE status = 'SUCCESS';", right: "SELECT SUM(CASE WHEN txn_type = 'CREDIT' THEN amount ELSE -amount END) AS rong FROM TRANSACTIONS WHERE status = 'SUCCESS';", explain: 'Cộng cả tiền vào và tiền ra là "tổng giá trị giao dịch", không phải dòng tiền ròng.' },
  ],
  quiz: quizzes(id, [
    { question: 'Giao dịch CREDIT trên tài khoản khách hàng là:', options: ['Tiền ra khỏi tài khoản', 'Tiền vào tài khoản', 'Giao dịch lỗi', 'Giao dịch tín dụng'], answer: 1, explanation: 'Ghi có – tiền vào.' },
    { question: 'Khi một giao dịch bị hoàn lại, BANK_DEMO xử lý thế nào?', options: ['Xóa giao dịch gốc', 'Đánh dấu gốc là REVERSED và tạo giao dịch đảo ngược chiều', 'Sửa số tiền về 0', 'Không làm gì'], answer: 1, explanation: 'Không xóa lịch sử giao dịch.' },
    { question: 'Dòng tiền ròng bằng:', options: ['Tổng CREDIT + tổng DEBIT', 'Tổng CREDIT − tổng DEBIT', 'Số dư cuối kỳ', 'Tổng DEBIT'], answer: 1, explanation: 'Tiền vào trừ tiền ra.' },
    { question: 'Self-join là:', options: ['JOIN một bảng với chính nó bằng hai bí danh', 'JOIN không có ON', 'Lỗi cú pháp', 'UNION hai bảng'], answer: 0, explanation: 'Ví dụ ghép giao dịch gốc với giao dịch đảo.' },
  ]),
  summary: [
    'CREDIT là tiền vào, DEBIT là tiền ra; giao dịch có kênh và trạng thái.',
    'Thống kê tiền thực hiện: chỉ tính SUCCESS và loại giao dịch đảo.',
    'Dòng tiền ròng = SUM(CASE CREDIT THEN amount ELSE -amount).',
    'Self-join ghép giao dịch gốc với giao dịch đảo qua reversal_of.',
  ],
  terms: [
    { term: 'Debit / Credit', meaning: 'Ghi nợ (tiền ra) / ghi có (tiền vào).' },
    { term: 'Reversal', meaning: 'Giao dịch đảo – hoàn lại một giao dịch trước đó.' },
    { term: 'Net cash flow', meaning: 'Dòng tiền ròng.' },
    { term: 'Self-join', meaning: 'JOIN một bảng với chính nó.' },
  ],
}

export default lesson
