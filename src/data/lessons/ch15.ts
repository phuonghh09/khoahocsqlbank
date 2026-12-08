import type { Lesson } from '@/types'
import { C, CODE, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch15'

const lesson: Lesson = {
  id,
  objectives: [
    'Gộp kết quả của nhiều truy vấn bằng `UNION` và `UNION ALL`.',
    'Tìm phần chung bằng `INTERSECT` và phần chênh lệch bằng `EXCEPT`.',
    'Nắm điều kiện tương thích: cùng số cột, kiểu dữ liệu tương ứng.',
    'Ứng dụng toán tử tập hợp trong đối soát danh sách khách hàng.',
  ],
  scenario: [
    'Phòng Bán chéo cần ba danh sách: (1) mọi khách hàng **đang dùng ít nhất một sản phẩm** (tài khoản hoặc khoản vay), (2) khách hàng **vừa có tiết kiệm vừa có khoản vay**, (3) khách hàng **có khoản vay nhưng chưa có tài khoản nào** để mời mở tài khoản thanh toán.',
    'Đây là các phép toán trên **tập hợp** quen thuộc: hợp, giao, hiệu. SQL có toán tử riêng cho chúng.',
  ],
  concepts: [
    H('Bốn toán tử tập hợp'),
    T(
      ['Toán tử', 'Kết quả', 'Trùng lặp'],
      [
        ['UNION', 'Hợp: dòng có trong A **hoặc** B', 'Loại bỏ trùng'],
        ['UNION ALL', 'Ghép nối tiếp A và B', 'Giữ nguyên trùng – nhanh hơn'],
        ['INTERSECT', 'Giao: dòng có trong **cả** A và B', 'Loại bỏ trùng'],
        ['EXCEPT', 'Hiệu: dòng có trong A nhưng **không** có trong B', 'Loại bỏ trùng'],
      ],
    ),
    H('Điều kiện tương thích'),
    L([
      'Các truy vấn phải có **cùng số cột**.',
      'Cột ở cùng vị trí nên có **kiểu dữ liệu tương thích** (số với số, chuỗi với chuỗi).',
      'Tên cột của kết quả lấy theo **truy vấn đầu tiên**.',
      '`ORDER BY` (nếu có) chỉ đặt **một lần ở cuối**, áp dụng cho toàn bộ kết quả.',
    ]),
    CODE("SELECT customer_id FROM ACCOUNTS\nUNION\nSELECT customer_id FROM LOANS\nORDER BY customer_id\nLIMIT 20;", 'Khách hàng có ít nhất một sản phẩm'),
    H('UNION hay UNION ALL?'),
    P('`UNION` phải sắp xếp/so sánh để loại trùng nên tốn công hơn. Khi biết chắc các phần không trùng (ví dụ ghép số liệu tháng 11 và tháng 12), hoặc **cần giữ** các dòng trùng để cộng dồn, hãy dùng `UNION ALL`.'),
    C('tip', 'Toán tử tập hợp so sánh **toàn bộ dòng**. `SELECT customer_id, account_type ... INTERSECT ...` so sánh cặp (khách hàng, loại TK), không chỉ customer_id.', 'So sánh cả dòng'),
    C('bank', 'EXCEPT rất hữu ích khi **đối soát**: danh sách A (hệ thống nguồn) EXCEPT danh sách B (hệ thống đích) cho các bản ghi bị thiếu; đảo chiều để tìm bản ghi thừa (Chương 26).', 'Ứng dụng đối soát'),
  ],
  syntax: {
    code: `SELECT cot1, cot2 FROM bang_a WHERE ...
{UNION | UNION ALL | INTERSECT | EXCEPT}
SELECT cot1, cot2 FROM bang_b WHERE ...
ORDER BY cot1;`,
    parts: [
      { token: 'UNION', explain: 'Hợp, loại trùng.' },
      { token: 'UNION ALL', explain: 'Ghép nối tiếp, giữ trùng.' },
      { token: 'INTERSECT', explain: 'Phần chung của hai kết quả.' },
      { token: 'EXCEPT', explain: 'Phần có ở truy vấn trên, không có ở truy vấn dưới. Thứ tự quan trọng.' },
      { token: 'ORDER BY', explain: 'Một lần duy nhất, ở cuối cùng.' },
    ],
    note: 'Có thể nối nhiều toán tử: `A UNION B EXCEPT C` – thực hiện từ trái sang phải trong SQLite.',
  },
  dialect: {
    sqlite: 'Hỗ trợ UNION, UNION ALL, INTERSECT, EXCEPT. Các toán tử có độ ưu tiên ngang nhau, thực hiện từ trái sang phải.',
    others: [
      { dbms: 'SQL Server', note: 'Hỗ trợ cả 4; INTERSECT ưu tiên hơn UNION/EXCEPT.' },
      { dbms: 'Oracle', note: 'Dùng `MINUS` thay cho EXCEPT (Oracle 21c+ chấp nhận cả EXCEPT).' },
      { dbms: 'PostgreSQL', note: 'Hỗ trợ cả 4 và các biến thể `INTERSECT ALL`, `EXCEPT ALL`.' },
    ],
  },
  examples: [
    {
      title: 'Khách hàng vừa có tiết kiệm vừa có khoản vay',
      description: 'INTERSECT hai danh sách customer_id.',
      sql: "SELECT customer_id FROM ACCOUNTS WHERE account_type = 'SAVINGS'\nINTERSECT\nSELECT customer_id FROM LOANS\nORDER BY customer_id;",
      explanation: 'Mỗi khách hàng xuất hiện một lần dù có nhiều tài khoản tiết kiệm hay nhiều khoản vay.',
    },
    {
      title: 'Có khoản vay nhưng chưa có tài khoản',
      description: 'EXCEPT – danh sách mời mở tài khoản thanh toán.',
      sql: 'SELECT customer_id FROM LOANS\nEXCEPT\nSELECT customer_id FROM ACCOUNTS\nORDER BY customer_id;',
      explanation: 'Đảo thứ tự hai truy vấn sẽ cho kết quả khác hẳn: khách hàng có tài khoản nhưng chưa vay.',
    },
    {
      title: 'Danh mục sản phẩm của khách hàng 13',
      description: 'UNION ALL ghép hai nguồn có cấu trúc khác nhau thành một danh sách thống nhất.',
      sql: "SELECT 'Tài khoản' AS nhom, account_no AS ma, account_type AS loai, balance AS so_tien\nFROM ACCOUNTS WHERE customer_id = 13\nUNION ALL\nSELECT 'Khoản vay', loan_no, product_type, outstanding_balance\nFROM LOANS WHERE customer_id = 13\nORDER BY nhom, ma;",
      explanation: 'Cột hằng `nhom` cho biết dòng đến từ nguồn nào. Tên cột lấy theo truy vấn đầu tiên.',
    },
  ],
  guided: {
    intro: 'So sánh UNION và UNION ALL trên cùng dữ liệu.',
    steps: [
      { instruction: 'Đếm số dòng khi ghép customer_id bằng UNION ALL.', sql: 'SELECT COUNT(*) AS so_dong FROM (\n  SELECT customer_id FROM ACCOUNTS\n  UNION ALL\n  SELECT customer_id FROM LOANS\n);', explain: '1.500 tài khoản + 500 khoản vay = 2.000 dòng, gồm nhiều customer_id lặp lại.' },
      { instruction: 'Đếm lại với UNION.', sql: 'SELECT COUNT(*) AS so_kh FROM (\n  SELECT customer_id FROM ACCOUNTS\n  UNION\n  SELECT customer_id FROM LOANS\n);', explain: 'Mỗi khách hàng chỉ còn một dòng – đây là số khách hàng có ít nhất một sản phẩm.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Thành phố có chi nhánh hoặc khách hàng',
      prompt: 'Lấy danh sách **không trùng** tên tỉnh/thành xuất hiện ở `BRANCHES.city` **hoặc** `CUSTOMERS.city`. Đặt tên cột là `city`.',
      tables: ['BRANCHES', 'CUSTOMERS'],
      hint: 'SELECT city FROM BRANCHES UNION SELECT city FROM CUSTOMERS.',
      solution: 'SELECT city FROM BRANCHES\nUNION\nSELECT city FROM CUSTOMERS;',
      explanation: 'UNION tự loại trùng nên mỗi tỉnh xuất hiện một lần.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Khách hàng có tiền gửi có kỳ hạn và khoản vay thế chấp',
      prompt: "Tìm `customer_id` của khách hàng **vừa** có tài khoản `TERM_DEPOSIT` **vừa** có khoản vay `MORTGAGE`.",
      tables: ['ACCOUNTS', 'LOANS'],
      hint: 'INTERSECT hai truy vấn customer_id có điều kiện.',
      solution: "SELECT customer_id FROM ACCOUNTS WHERE account_type = 'TERM_DEPOSIT'\nINTERSECT\nSELECT customer_id FROM LOANS WHERE product_type = 'MORTGAGE';",
      explanation: 'Giao của hai tập hợp khách hàng. Có thể viết bằng JOIN + DISTINCT hoặc EXISTS, nhưng INTERSECT thể hiện ý đồ rõ nhất.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Chi nhánh không có hồ sơ vay đang chờ',
      prompt: "Lấy `branch_id` của các chi nhánh **đang hoạt động** (`status = 'ACTIVE'`) mà **không có** hồ sơ vay nào đang chờ giải ngân (`status = 'PENDING'`).",
      tables: ['BRANCHES', 'LOANS'],
      hint: "SELECT branch_id FROM BRANCHES WHERE status = 'ACTIVE' EXCEPT SELECT branch_id FROM LOANS WHERE status = 'PENDING'.",
      solution: "SELECT branch_id FROM BRANCHES WHERE status = 'ACTIVE'\nEXCEPT\nSELECT branch_id FROM LOANS WHERE status = 'PENDING';",
      explanation: 'EXCEPT lấy các chi nhánh ở tập thứ nhất mà không xuất hiện ở tập thứ hai.',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    { title: 'Số cột không khớp', wrong: 'SELECT customer_id, account_no FROM ACCOUNTS\nUNION\nSELECT customer_id FROM LOANS;', right: 'SELECT customer_id, account_no AS ma FROM ACCOUNTS\nUNION\nSELECT customer_id, loan_no FROM LOANS LIMIT 10;', explain: 'Lỗi `SELECTs to the left and right of UNION do not have the same number of result columns`.' },
    { title: 'Đặt ORDER BY ở truy vấn giữa', wrong: 'SELECT customer_id FROM ACCOUNTS ORDER BY customer_id\nUNION\nSELECT customer_id FROM LOANS;', right: 'SELECT customer_id FROM ACCOUNTS\nUNION\nSELECT customer_id FROM LOANS\nORDER BY customer_id;', explain: 'ORDER BY chỉ được đặt sau truy vấn cuối cùng.' },
    { title: 'Dùng UNION khi cần cộng dồn', explain: 'Ghép số tiền giao dịch hai nguồn bằng UNION sẽ **mất** các dòng có cùng giá trị (ví dụ hai giao dịch cùng 500.000đ cùng tài khoản) → tổng bị thiếu. Dùng UNION ALL.' },
  ],
  quiz: quizzes(id, [
    { question: 'Toán tử nào giữ lại các dòng trùng lặp?', options: ['UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT'], answer: 1, explanation: 'UNION ALL không loại trùng.' },
    { question: '`A EXCEPT B` trả về:', options: ['Dòng có ở cả A và B', 'Dòng có ở A nhưng không có ở B', 'Dòng có ở B nhưng không có ở A', 'Mọi dòng'], answer: 1, explanation: 'Hiệu của hai tập.' },
    { question: 'Oracle dùng từ khóa nào thay cho EXCEPT (ở các bản cũ)?', options: ['MINUS', 'DIFF', 'SUBTRACT', 'NOT IN'], answer: 0, explanation: 'Oracle dùng MINUS cho phép hiệu.' },
    { question: 'Tên cột của kết quả UNION lấy theo:', options: ['Truy vấn cuối', 'Truy vấn đầu tiên', 'Ngẫu nhiên', 'Phải giống nhau'], answer: 1, explanation: 'Theo truy vấn đầu tiên.' },
  ]),
  summary: [
    'UNION (loại trùng) và UNION ALL (giữ trùng) ghép kết quả theo chiều dọc.',
    'INTERSECT lấy phần chung; EXCEPT lấy phần chênh lệch – thứ tự quan trọng.',
    'Các truy vấn phải cùng số cột, kiểu tương thích; ORDER BY đặt ở cuối.',
    'EXCEPT là công cụ đối soát danh sách hữu ích.',
  ],
  terms: [
    { term: 'Set operator', meaning: 'Toán tử tập hợp.' },
    { term: 'UNION', meaning: 'Phép hợp.' },
    { term: 'INTERSECT', meaning: 'Phép giao.' },
    { term: 'EXCEPT / MINUS', meaning: 'Phép hiệu.' },
    { term: 'Reconciliation', meaning: 'Đối soát dữ liệu.' },
  ],
}

export default lesson
