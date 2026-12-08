import type { Lesson } from '@/types'
import { C, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch17'

const lesson: Lesson = {
  id,
  objectives: [
    'Phân biệt các loại tài khoản: thanh toán, tiết kiệm không kỳ hạn, tiền gửi có kỳ hạn.',
    'Hiểu ý nghĩa các trạng thái tài khoản: ACTIVE, DORMANT, CLOSED, PENDING.',
    'Tổng hợp số dư theo loại tài khoản, chi nhánh, khách hàng – không trộn lẫn loại tiền.',
    'Kết hợp ACCOUNTS với CUSTOMERS và BRANCHES để lập báo cáo huy động vốn đơn giản.',
  ],
  scenario: [
    'Cuối năm, phòng Kế hoạch cần số liệu **huy động vốn (tiền gửi)**: tổng số dư theo loại tài khoản, danh sách khách hàng có tổng tiền gửi từ 1 tỷ đồng trở lên, và các tài khoản mở ở chi nhánh khác với chi nhánh quản lý khách hàng để đối chiếu phân bổ chỉ tiêu.',
    'Bạn sẽ dùng các kỹ năng đã học – lọc, tổng hợp, JOIN – trên bảng ACCOUNTS.',
  ],
  concepts: [
    H('Các loại tài khoản trong BANK_DEMO'),
    T(
      ['account_type', 'Tên gọi', 'Lãi suất minh họa (%/năm)'],
      [
        ['CURRENT', 'Tài khoản thanh toán – dùng chuyển khoản, nhận lương, thanh toán', '0,1'],
        ['SAVINGS', 'Tiết kiệm không kỳ hạn / linh hoạt', '0,5 – 3'],
        ['TERM_DEPOSIT', 'Tiền gửi có kỳ hạn', '4 – 6,5'],
      ],
    ),
    H('Trạng thái tài khoản'),
    L([
      '**ACTIVE** – đang hoạt động.',
      '**DORMANT** – "ngủ đông": lâu không phát sinh giao dịch, thường bị hạn chế cho đến khi khách hàng kích hoạt lại.',
      '**CLOSED** – đã đóng, số dư bằng 0, có `close_date`.',
      '**PENDING** – đang chờ hoàn tất thủ tục mở.',
    ]),
    C('warning', 'Bảng ACCOUNTS có cả tài khoản **VND** và **USD**. Luôn lọc `currency` (hoặc GROUP BY currency) trước khi cộng số dư.', 'Không cộng lẫn tiền tệ'),
    H('Hai loại chi nhánh'),
    P('`CUSTOMERS.branch_id` là chi nhánh **quản lý khách hàng**; `ACCOUNTS.branch_id` là chi nhánh **mở tài khoản**. Hai giá trị này thường giống nhau nhưng không bắt buộc. Báo cáo theo chi nhánh cần ghi rõ dùng loại nào.'),
    C('bank', 'Số liệu "huy động" trong khóa học chỉ là tổng số dư trên dữ liệu giả lập. Báo cáo thật còn tính số dư bình quân, quy đổi ngoại tệ theo tỷ giá và tuân theo hướng dẫn nội bộ.', 'Lưu ý'),
  ],
  syntax: {
    code: `SELECT nhom, COUNT(*) AS so_tk, SUM(a.balance) AS tong_so_du
FROM ACCOUNTS a
[JOIN CUSTOMERS c ON c.customer_id = a.customer_id]
WHERE a.currency = 'VND' AND a.status = 'ACTIVE'
GROUP BY nhom
[HAVING SUM(a.balance) >= nguong];`,
    parts: [
      { token: "a.currency = 'VND'", explain: 'Chỉ cộng cùng một loại tiền.' },
      { token: "a.status = 'ACTIVE'", explain: 'Chọn tài khoản còn hiệu lực theo yêu cầu báo cáo.' },
      { token: 'HAVING', explain: 'Lọc nhóm theo tổng số dư.' },
    ],
    note: 'Ôn lại Chương 12–14.',
  },
  dialect: {
    sqlite: 'Cột balance khai báo NUMERIC: VND lưu số nguyên, USD lưu số thực (Chương 4).',
    others: [
      { dbms: 'SQL Server / Oracle / PostgreSQL', note: 'Số dư thường lưu DECIMAL(18,2) hoặc NUMBER(18,2); SUM trả về cùng kiểu chính xác.' },
    ],
  },
  examples: [
    {
      title: 'Số dư VND theo loại tài khoản',
      description: 'Tài khoản đang hoạt động.',
      sql: "SELECT account_type,\n       COUNT(*) AS so_tk,\n       SUM(balance) AS tong_so_du,\n       ROUND(AVG(balance), 0) AS so_du_tb\nFROM ACCOUNTS\nWHERE currency = 'VND' AND status = 'ACTIVE'\nGROUP BY account_type\nORDER BY tong_so_du DESC;",
      explanation: 'Tiền gửi có kỳ hạn có số dư trung bình lớn nhất; tài khoản thanh toán nhiều về số lượng nhưng số dư nhỏ.',
    },
    {
      title: 'Tài khoản "ngủ đông" còn số dư',
      description: 'Danh sách để chi nhánh liên hệ kích hoạt lại.',
      sql: "SELECT a.account_no, a.balance, c.cif_no, c.full_name, a.branch_id\nFROM ACCOUNTS a\nJOIN CUSTOMERS c ON c.customer_id = a.customer_id\nWHERE a.status = 'DORMANT' AND a.balance > 0 AND a.currency = 'VND'\nORDER BY a.balance DESC\nLIMIT 15;",
      explanation: 'Tài khoản DORMANT trong BANK_DEMO có số dư nhỏ. Đây là nhóm khách hàng có thể chăm sóc lại.',
    },
    {
      title: 'Số dư theo tiền tệ và trạng thái',
      description: 'Bảng kiểm tra nhanh trước khi lập báo cáo.',
      sql: 'SELECT currency, status, COUNT(*) AS so_tk, SUM(balance) AS tong_so_du\nFROM ACCOUNTS\nGROUP BY currency, status\nORDER BY currency, status;',
      explanation: 'Tài khoản CLOSED và PENDING có số dư 0 – hợp lý về nghiệp vụ. Nếu thấy tài khoản CLOSED có số dư khác 0, đó là dấu hiệu dữ liệu cần kiểm tra.',
    },
  ],
  guided: {
    intro: 'Xếp hạng chi nhánh theo số dư huy động VND.',
    steps: [
      { instruction: 'Tổng số dư theo chi nhánh mở tài khoản.', sql: "SELECT a.branch_id, SUM(a.balance) AS tong_so_du\nFROM ACCOUNTS a\nWHERE a.currency = 'VND' AND a.status = 'ACTIVE'\nGROUP BY a.branch_id;", explain: 'Có số liệu nhưng chưa có tên chi nhánh.' },
      { instruction: 'Ghép tên chi nhánh và sắp xếp.', sql: "SELECT b.branch_name, b.region,\n       COUNT(*) AS so_tk,\n       SUM(a.balance) AS tong_so_du\nFROM ACCOUNTS a\nJOIN BRANCHES b ON b.branch_id = a.branch_id\nWHERE a.currency = 'VND' AND a.status = 'ACTIVE'\nGROUP BY b.branch_id, b.branch_name, b.region\nORDER BY tong_so_du DESC;", explain: 'ACCOUNTS → BRANCHES là quan hệ n-1 nên không bị nhân bản số dư.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Tài khoản theo trạng thái',
      prompt: "Với tài khoản `currency = 'VND'`, đếm `so_tk` và tính `tong_so_du` theo `status`.",
      tables: ['ACCOUNTS'],
      hint: 'WHERE currency, GROUP BY status.',
      solution: "SELECT status, COUNT(*) AS so_tk, SUM(balance) AS tong_so_du\nFROM ACCOUNTS\nWHERE currency = 'VND'\nGROUP BY status;",
      explanation: 'Báo cáo cơ cấu trạng thái giúp phát hiện bất thường (ví dụ tài khoản đã đóng còn số dư).',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'medium',
      title: 'Khách hàng tiền gửi từ 1 tỷ',
      prompt: "Tìm khách hàng có **tổng số dư** các tài khoản VND đang `ACTIVE` từ **1.000.000.000** trở lên. Hiển thị `cif_no`, `full_name`, `so_tk`, `tong_so_du`, sắp xếp `tong_so_du` giảm dần.",
      tables: ['ACCOUNTS', 'CUSTOMERS'],
      hint: 'JOIN CUSTOMERS, GROUP BY khách hàng, HAVING SUM(a.balance) >= 1000000000.',
      solution: "SELECT c.cif_no, c.full_name,\n       COUNT(*) AS so_tk,\n       SUM(a.balance) AS tong_so_du\nFROM ACCOUNTS a\nJOIN CUSTOMERS c ON c.customer_id = a.customer_id\nWHERE a.currency = 'VND' AND a.status = 'ACTIVE'\nGROUP BY c.customer_id, c.cif_no, c.full_name\nHAVING SUM(a.balance) >= 1000000000\nORDER BY tong_so_du DESC;",
      explanation: 'Nhóm theo khách hàng (không theo tài khoản) vì một khách hàng có thể có nhiều tài khoản. HAVING lọc theo tổng sau khi nhóm.',
      check: { mode: 'resultset', ordered: true },
      banking: true,
    },
    {
      difficulty: 'challenge',
      title: 'Tài khoản mở khác chi nhánh quản lý',
      prompt: 'Liệt kê tài khoản có chi nhánh mở (`ACCOUNTS.branch_id`) **khác** chi nhánh quản lý khách hàng (`CUSTOMERS.branch_id`). Hiển thị `account_no`, `cif_no`, `cn_mo` (branch_code nơi mở tài khoản), `cn_quan_ly` (branch_code chi nhánh quản lý khách hàng).',
      tables: ['ACCOUNTS', 'CUSTOMERS', 'BRANCHES'],
      hint: 'JOIN BRANCHES **hai lần** với hai bí danh khác nhau: `bm` cho chi nhánh mở, `bq` cho chi nhánh quản lý.',
      solution: 'SELECT a.account_no, c.cif_no,\n       bm.branch_code AS cn_mo,\n       bq.branch_code AS cn_quan_ly\nFROM ACCOUNTS a\nJOIN CUSTOMERS c ON c.customer_id = a.customer_id\nJOIN BRANCHES bm ON bm.branch_id = a.branch_id\nJOIN BRANCHES bq ON bq.branch_id = c.branch_id\nWHERE a.branch_id <> c.branch_id;',
      explanation: 'Một bảng có thể được JOIN nhiều lần với các bí danh khác nhau, mỗi lần đóng một vai trò. Kết quả có 76 tài khoản.',
      check: { mode: 'resultset' },
      banking: true,
    },
  ]),
  mistakes: [
    { title: 'Cộng số dư VND với USD', wrong: 'SELECT account_type, SUM(balance) FROM ACCOUNTS GROUP BY account_type;', right: 'SELECT account_type, currency, SUM(balance) AS tong FROM ACCOUNTS GROUP BY account_type, currency;', explain: 'Tổng hai loại tiền khác nhau là con số vô nghĩa.' },
    { title: 'Đếm khách hàng bằng COUNT(*) sau JOIN', wrong: "SELECT COUNT(*) FROM CUSTOMERS c JOIN ACCOUNTS a ON a.customer_id = c.customer_id WHERE a.status = 'ACTIVE';", right: "SELECT COUNT(DISTINCT c.customer_id) AS so_kh FROM CUSTOMERS c JOIN ACCOUNTS a ON a.customer_id = c.customer_id WHERE a.status = 'ACTIVE';", explain: 'COUNT(*) đếm số tài khoản, không phải số khách hàng.' },
    { title: 'Nhầm chi nhánh mở và chi nhánh quản lý', explain: 'Hai cột `branch_id` có ý nghĩa khác nhau. Luôn ghi rõ trong báo cáo đang dùng chi nhánh nào.' },
  ],
  quiz: quizzes(id, [
    { question: 'Trạng thái DORMANT nghĩa là:', options: ['Đã đóng', 'Lâu không phát sinh giao dịch, tạm "ngủ đông"', 'Đang chờ mở', 'Bị phong tỏa vĩnh viễn'], answer: 1, explanation: 'Tài khoản ngủ đông.' },
    { question: 'Loại tài khoản thường có lãi suất cao nhất trong BANK_DEMO:', options: ['CURRENT', 'SAVINGS', 'TERM_DEPOSIT'], answer: 2, explanation: 'Tiền gửi có kỳ hạn.' },
    { question: 'Để JOIN cùng một bảng hai lần trong một câu lệnh, cần:', options: ['Không thể', 'Đặt hai bí danh khác nhau', 'Dùng UNION', 'Dùng DISTINCT'], answer: 1, explanation: 'Mỗi lần JOIN là một bí danh riêng.' },
    { question: 'Đếm số khách hàng có tài khoản ACTIVE sau khi JOIN, dùng:', options: ['COUNT(*)', 'COUNT(DISTINCT c.customer_id)', 'SUM(1)', 'COUNT(a.account_id)'], answer: 1, explanation: 'Loại các khách hàng bị lặp.' },
  ]),
  summary: [
    'Ba loại tài khoản: thanh toán, tiết kiệm, tiền gửi có kỳ hạn; bốn trạng thái.',
    'Luôn lọc hoặc nhóm theo tiền tệ trước khi cộng số dư.',
    'Nhóm theo khách hàng khi cần tổng tiền gửi của từng người; COUNT(DISTINCT) khi đếm khách hàng.',
    'Chi nhánh mở tài khoản có thể khác chi nhánh quản lý khách hàng.',
  ],
  terms: [
    { term: 'Current account', meaning: 'Tài khoản thanh toán.' },
    { term: 'Term deposit', meaning: 'Tiền gửi có kỳ hạn.' },
    { term: 'Dormant account', meaning: 'Tài khoản ngủ đông.' },
    { term: 'Huy động vốn', meaning: 'Tiền gửi của khách hàng tại ngân hàng.' },
  ],
}

export default lesson
