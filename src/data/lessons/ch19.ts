import type { Lesson } from '@/types'
import { C, CODE, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch19'

const lesson: Lesson = {
  id,
  objectives: [
    'Hiểu các khái niệm khoản vay: số tiền gốc, dư nợ, kỳ hạn, ngày đến hạn, trạng thái.',
    'Đọc lịch trả nợ trong bảng REPAYMENTS: đã trả, trả trễ, trả một phần, chưa trả.',
    'Tính **DPD (số ngày quá hạn)** và phân nhóm quá hạn theo quy tắc minh họa.',
    'Lập báo cáo dư nợ theo sản phẩm, chi nhánh và tình trạng trả nợ.',
  ],
  scenario: [
    'Phòng Quản lý tín dụng cần báo cáo cuối năm: dư nợ theo từng sản phẩm vay, danh sách khoản vay quá hạn kèm số ngày quá hạn, và những khách hàng có nhiều kỳ chưa trả để ưu tiên nhắc nợ.',
    'Ngày tham chiếu của báo cáo là **31/12/2025**.',
  ],
  concepts: [
    H('Các khái niệm cơ bản'),
    T(
      ['Cột trong LOANS', 'Ý nghĩa'],
      [
        ['principal_amount', 'Số tiền gốc giải ngân ban đầu'],
        ['outstanding_balance', 'Dư nợ gốc còn lại tại ngày tham chiếu'],
        ['term_months', 'Kỳ hạn vay (tháng)'],
        ['next_due_date', 'Ngày đến hạn của kỳ trả nợ tiếp theo **chưa được trả**'],
        ['status', 'PENDING (chờ giải ngân), ACTIVE (đang trả đúng hạn), OVERDUE (quá hạn), CLOSED (đã tất toán)'],
      ],
    ),
    P('Bảng **REPAYMENTS** là lịch trả nợ: mỗi dòng là một kỳ (`installment_no`) với số phải trả (`amount_due`), số đã trả (`amount_paid`) và trạng thái: PAID (trả đủ đúng hạn), LATE (trả đủ nhưng trễ), PARTIAL (trả một phần), MISSED (chưa trả).'),
    H('DPD – số ngày quá hạn'),
    P('**DPD (Days Past Due)** là số ngày kể từ ngày đến hạn chưa trả đến ngày tham chiếu. Với khoản vay quá hạn: `DPD = JULIANDAY(\'2025-12-31\') − JULIANDAY(next_due_date)`.'),
    CODE("SELECT loan_no, next_due_date,\n       CAST(JULIANDAY('2025-12-31') - JULIANDAY(next_due_date) AS INTEGER) AS dpd\nFROM LOANS\nWHERE status = 'OVERDUE'\nORDER BY dpd DESC\nLIMIT 10;", 'Tính DPD cho khoản vay quá hạn'),
    H('Phân nhóm quá hạn (minh họa)'),
    L([
      'Nhóm 01–30 ngày, 31–90 ngày, 91–180 ngày, trên 180 ngày – dùng CASE WHEN (Chương 11).',
      'Tỷ lệ dư nợ quá hạn = dư nợ các khoản quá hạn / tổng dư nợ.',
    ]),
    C('warning', 'Các nhóm DPD, chỉ tiêu "dư nợ quá hạn" và mọi ngưỡng trong khóa học **chỉ là ví dụ đào tạo**, không phải quy định pháp lý hay ngưỡng chính thức về phân loại nợ. Tiêu chí thực tế phụ thuộc quy định hiện hành và chính sách đã được phê duyệt của từng tổ chức.', 'Lưu ý quan trọng'),
  ],
  syntax: {
    code: `CAST(JULIANDAY('2025-12-31') - JULIANDAY(next_due_date) AS INTEGER) AS dpd

CASE
  WHEN JULIANDAY('2025-12-31') - JULIANDAY(next_due_date) <= 30 THEN '01-30'
  WHEN ... <= 90  THEN '31-90'
  WHEN ... <= 180 THEN '91-180'
  ELSE '>180'
END AS nhom_dpd`,
    parts: [
      { token: 'JULIANDAY(a) - JULIANDAY(b)', explain: 'Số ngày giữa hai ngày (Chương 10).' },
      { token: 'CASE WHEN ...', explain: 'Phân nhóm theo khoảng, viết từ nhỏ đến lớn (Chương 11).' },
      { token: "'2025-12-31'", explain: 'Ngày tham chiếu cố định của khóa học.' },
    ],
    note: 'Vì không dùng được bí danh `dpd` trong cùng câu SELECT, biểu thức tính ngày được lặp lại trong CASE.',
  },
  dialect: {
    sqlite: 'Tính số ngày bằng JULIANDAY.',
    others: [
      { dbms: 'SQL Server', note: "`DATEDIFF(day, next_due_date, '2025-12-31')`." },
      { dbms: 'Oracle', note: "`DATE '2025-12-31' - next_due_date`." },
      { dbms: 'PostgreSQL', note: "`DATE '2025-12-31' - next_due_date` (trả về số nguyên ngày)." },
    ],
  },
  examples: [
    {
      title: 'Dư nợ theo sản phẩm và trạng thái',
      description: 'Bức tranh tổng quan danh mục cho vay.',
      sql: "SELECT product_type, status,\n       COUNT(*) AS so_kv,\n       SUM(outstanding_balance) AS du_no\nFROM LOANS\nGROUP BY product_type, status\nORDER BY product_type, status;",
      explanation: 'Khoản vay PENDING và CLOSED có dư nợ 0. Dư nợ tập trung ở nhóm ACTIVE và OVERDUE.',
    },
    {
      title: 'Phân nhóm DPD (minh họa)',
      description: 'Đếm số khoản vay và dư nợ theo nhóm quá hạn.',
      sql: "SELECT CASE\n         WHEN JULIANDAY('2025-12-31') - JULIANDAY(next_due_date) <= 30  THEN '01-30'\n         WHEN JULIANDAY('2025-12-31') - JULIANDAY(next_due_date) <= 90  THEN '31-90'\n         WHEN JULIANDAY('2025-12-31') - JULIANDAY(next_due_date) <= 180 THEN '91-180'\n         ELSE '>180'\n       END AS nhom_dpd,\n       COUNT(*) AS so_kv,\n       SUM(outstanding_balance) AS du_no\nFROM LOANS\nWHERE status = 'OVERDUE'\nGROUP BY nhom_dpd\nORDER BY nhom_dpd;",
      explanation: 'Nhóm 31–90 ngày có dư nợ lớn nhất trong dữ liệu giả lập. Các nhóm này chỉ phục vụ học tập.',
    },
    {
      title: 'Lịch trả nợ của khoản vay quá hạn',
      description: 'Xem các kỳ trả nợ của khoản vay loan_id = 3.',
      sql: 'SELECT installment_no, due_date, paid_date, amount_due, amount_paid, status\nFROM REPAYMENTS\nWHERE loan_id = 3\nORDER BY installment_no;',
      explanation: 'Các kỳ đầu PAID/LATE, sau đó là MISSED. Ngày đến hạn của kỳ MISSED đầu tiên chính là `next_due_date` của khoản vay.',
    },
  ],
  guided: {
    intro: 'Tính tỷ lệ dư nợ quá hạn theo sản phẩm (minh họa).',
    steps: [
      { instruction: 'Tổng dư nợ và dư nợ quá hạn theo sản phẩm.', sql: "SELECT product_type,\n       SUM(outstanding_balance) AS tong_du_no,\n       SUM(CASE WHEN status = 'OVERDUE' THEN outstanding_balance ELSE 0 END) AS du_no_qua_han\nFROM LOANS\nGROUP BY product_type;", explain: 'Tổng hợp có điều kiện (Chương 12).' },
      { instruction: 'Thêm tỷ lệ phần trăm, tránh chia cho 0.', sql: "SELECT product_type,\n       SUM(outstanding_balance) AS tong_du_no,\n       SUM(CASE WHEN status = 'OVERDUE' THEN outstanding_balance ELSE 0 END) AS du_no_qua_han,\n       ROUND(100.0 * SUM(CASE WHEN status = 'OVERDUE' THEN outstanding_balance ELSE 0 END)\n             / NULLIF(SUM(outstanding_balance), 0), 2) AS ty_le_pct\nFROM LOANS\nGROUP BY product_type\nORDER BY ty_le_pct DESC;", explain: 'NULLIF bảo vệ phép chia (Chương 11). Đây là tỷ lệ minh họa trên dữ liệu giả lập.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Khoản vay theo trạng thái',
      prompt: 'Đếm `so_kv` và tính `tong_du_no` (tổng outstanding_balance) theo `status` của khoản vay.',
      tables: ['LOANS'],
      hint: 'GROUP BY status.',
      solution: 'SELECT status, COUNT(*) AS so_kv, SUM(outstanding_balance) AS tong_du_no\nFROM LOANS\nGROUP BY status;',
      explanation: 'Bốn trạng thái: PENDING, ACTIVE, OVERDUE, CLOSED.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'medium',
      title: 'Kỳ trả nợ có vấn đề theo sản phẩm',
      prompt: "Đếm số kỳ trả nợ có trạng thái `LATE`, `PARTIAL` hoặc `MISSED` theo `product_type` của khoản vay và `status` của kỳ trả nợ. Hiển thị `product_type`, `trang_thai_ky` (REPAYMENTS.status), `so_ky`. Sắp xếp theo product_type, rồi trang_thai_ky.",
      tables: ['REPAYMENTS', 'LOANS'],
      hint: "JOIN LOANS qua loan_id; `r.status IN ('LATE','PARTIAL','MISSED')`; GROUP BY 2 cột.",
      solution: "SELECT l.product_type, r.status AS trang_thai_ky, COUNT(*) AS so_ky\nFROM REPAYMENTS r\nJOIN LOANS l ON l.loan_id = r.loan_id\nWHERE r.status IN ('LATE', 'PARTIAL', 'MISSED')\nGROUP BY l.product_type, r.status\nORDER BY l.product_type, trang_thai_ky;",
      explanation: 'Cả LOANS và REPAYMENTS đều có cột status – phải ghi rõ `r.status`.',
      check: { mode: 'resultset', ordered: true },
      banking: true,
    },
    {
      difficulty: 'challenge',
      title: 'Danh sách nhắc nợ ưu tiên',
      prompt: "Với khoản vay `OVERDUE`, hiển thị `loan_no`, `full_name` (khách hàng), `outstanding_balance`, `dpd` (số nguyên, tính đến 2025-12-31), `so_ky_chua_tra` (số kỳ trong REPAYMENTS có status `MISSED`). Sắp xếp `dpd` giảm dần, rồi `loan_no`.",
      tables: ['LOANS', 'CUSTOMERS', 'REPAYMENTS'],
      hint: "JOIN CUSTOMERS; LEFT JOIN REPAYMENTS với `r.status = 'MISSED'` đặt trong ON; `COUNT(r.repayment_id)`; GROUP BY các cột của khoản vay.",
      solution: "SELECT l.loan_no, c.full_name, l.outstanding_balance,\n       CAST(JULIANDAY('2025-12-31') - JULIANDAY(l.next_due_date) AS INTEGER) AS dpd,\n       COUNT(r.repayment_id) AS so_ky_chua_tra\nFROM LOANS l\nJOIN CUSTOMERS c ON c.customer_id = l.customer_id\nLEFT JOIN REPAYMENTS r ON r.loan_id = l.loan_id AND r.status = 'MISSED'\nWHERE l.status = 'OVERDUE'\nGROUP BY l.loan_id, l.loan_no, c.full_name, l.outstanding_balance, l.next_due_date\nORDER BY dpd DESC, l.loan_no;",
      explanation: 'LEFT JOIN + điều kiện trong ON giữ cả khoản vay chỉ có kỳ PARTIAL (số kỳ MISSED = 0). Danh sách này giúp ưu tiên nhắc nợ – không phải quyết định xử lý nợ.',
      check: { mode: 'resultset', ordered: true },
      banking: true,
    },
  ]),
  mistakes: [
    { title: 'Tính DPD cho cả khoản vay đúng hạn', wrong: "SELECT loan_no, JULIANDAY('2025-12-31') - JULIANDAY(next_due_date) AS dpd FROM LOANS;", right: "SELECT loan_no, CAST(JULIANDAY('2025-12-31') - JULIANDAY(next_due_date) AS INTEGER) AS dpd FROM LOANS WHERE status = 'OVERDUE';", explain: 'Khoản vay ACTIVE có next_due_date trong tương lai → DPD âm, vô nghĩa. Khoản PENDING/CLOSED có next_due_date NULL.' },
    { title: 'Nhầm số tiền gốc và dư nợ', explain: '`principal_amount` là số tiền giải ngân ban đầu; `outstanding_balance` là số còn phải trả. Báo cáo rủi ro dùng dư nợ.' },
    { title: 'Coi nhóm DPD minh họa là quy định', explain: 'Các ngưỡng 30/90/180 ngày trong khóa học chỉ để luyện SQL. Báo cáo thật phải theo quy định và chính sách được phê duyệt.' },
  ],
  quiz: quizzes(id, [
    { question: 'DPD là:', options: ['Số kỳ vay', 'Số ngày quá hạn tính từ ngày đến hạn chưa trả', 'Dư nợ gốc', 'Lãi suất'], answer: 1, explanation: 'Days Past Due.' },
    { question: 'Khoản vay có next_due_date = 2025-12-01, ngày tham chiếu 2025-12-31 → DPD bằng:', options: ['0', '30', '31', '1'], answer: 1, explanation: '31/12 − 01/12 = 30 ngày.' },
    { question: 'Kỳ trả nợ có status PARTIAL nghĩa là:', options: ['Trả đủ', 'Trả một phần', 'Chưa trả', 'Trả trước hạn'], answer: 1, explanation: 'amount_paid < amount_due.' },
    { question: 'Các nhóm DPD trong khóa học là:', options: ['Quy định pháp lý bắt buộc', 'Ví dụ đào tạo, không phải ngưỡng chính thức', 'Chuẩn quốc tế áp dụng ngay', 'Tùy ý người lập báo cáo'], answer: 1, explanation: 'Chỉ dùng để học SQL.' },
  ]),
  summary: [
    'Khoản vay có số tiền gốc, dư nợ, kỳ hạn, ngày đến hạn và trạng thái.',
    'REPAYMENTS lưu từng kỳ trả nợ: PAID, LATE, PARTIAL, MISSED.',
    'DPD = ngày tham chiếu − ngày đến hạn chưa trả; phân nhóm bằng CASE.',
    'Mọi ngưỡng, nhóm nợ trong khóa học chỉ là ví dụ đào tạo.',
  ],
  terms: [
    { term: 'Principal', meaning: 'Số tiền gốc.' },
    { term: 'Outstanding balance', meaning: 'Dư nợ còn lại.' },
    { term: 'DPD', meaning: 'Days Past Due – số ngày quá hạn.' },
    { term: 'Installment', meaning: 'Kỳ trả nợ.' },
  ],
}

export default lesson
