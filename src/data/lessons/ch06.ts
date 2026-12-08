import type { Lesson } from '@/types'
import { C, CODE, H, L, P, exercises, quizzes } from './_helpers'

const id = 'ch06'

const lesson: Lesson = {
  id,
  objectives: [
    'Viết câu `SELECT ... FROM ...` để lấy các cột cần thiết từ một bảng.',
    'Biết khi nào dùng và không nên dùng `SELECT *`.',
    'Đặt **bí danh (alias)** cho cột và bảng bằng `AS`, tạo cột tính toán.',
    'Loại bỏ dòng trùng lặp bằng `DISTINCT`.',
  ],
  scenario: [
    'Trưởng phòng Khách hàng cá nhân nhờ bạn lập nhanh danh sách tài khoản gồm số tài khoản, loại tài khoản và số dư (tính theo triệu đồng) để chuẩn bị buổi họp sáng mai.',
    'Đây là tình huống phổ biến nhất khi làm việc với dữ liệu: **lấy đúng các cột cần thiết, đặt tên dễ hiểu** để người đọc báo cáo không cần biết tên cột kỹ thuật như `account_type` hay `balance`.',
  ],
  concepts: [
    H('Câu SELECT cơ bản'),
    P('`SELECT` liệt kê **các cột muốn lấy**, `FROM` cho biết **bảng nguồn**. Các cột cách nhau bằng dấu phẩy, câu lệnh kết thúc bằng dấu chấm phẩy `;`.'),
    CODE('SELECT branch_code, branch_name, city\nFROM BRANCHES;', 'Lấy 3 cột từ bảng BRANCHES'),
    H('SELECT * – lấy tất cả các cột'),
    P('Dấu `*` nghĩa là "mọi cột". Tiện để **khám phá** một bảng lạ, nhưng trong báo cáo hay truy vấn chạy thường xuyên nên liệt kê cột cụ thể vì:'),
    L([
      'Bảng lớn có hàng chục cột → tốn tài nguyên, chậm, khó đọc.',
      'Khi bảng thêm cột mới, kết quả `SELECT *` thay đổi theo – báo cáo có thể bị lệch.',
      'Có thể vô tình lấy cả các cột nhạy cảm (số giấy tờ, số điện thoại) không cần thiết – trái nguyên tắc **tối thiểu dữ liệu**.',
    ]),
    H('Bí danh với AS và cột tính toán'),
    P('`bieu_thuc AS ten_moi` đặt tên hiển thị cho cột. Biểu thức có thể là phép tính: `balance / 1000000.0 AS so_du_trieu`. Nếu tên có khoảng trắng hoặc dấu tiếng Việt, đặt trong dấu nháy kép: `AS "Số dư"`.'),
    P('Bảng cũng có bí danh: `FROM ACCOUNTS AS a` (hoặc `FROM ACCOUNTS a`), khi đó viết `a.balance`. Bí danh bảng rất hữu ích khi kết hợp nhiều bảng (Chương 14).'),
    H('DISTINCT – loại dòng trùng'),
    P('`SELECT DISTINCT cot1, cot2` chỉ giữ lại **các tổ hợp giá trị khác nhau**. Ví dụ `SELECT DISTINCT city FROM CUSTOMERS` cho danh sách tỉnh/thành có khách hàng, mỗi tỉnh một lần.'),
    C('tip', 'DISTINCT áp dụng cho **cả dòng** gồm tất cả cột được chọn, không chỉ cột đứng ngay sau nó. `SELECT DISTINCT city, segment` trả về từng cặp (tỉnh, phân khúc) khác nhau.', 'DISTINCT áp dụng cho cả dòng'),
  ],
  syntax: {
    code: `SELECT [DISTINCT] cot1 [AS bi_danh1], bieu_thuc [AS bi_danh2], ...
FROM ten_bang [AS bi_danh_bang];`,
    parts: [
      { token: 'SELECT', explain: 'Danh sách cột hoặc biểu thức cần lấy; `*` là tất cả cột.' },
      { token: 'DISTINCT', explain: 'Tùy chọn – loại các dòng trùng lặp hoàn toàn.' },
      { token: 'AS bi_danh', explain: 'Tên hiển thị của cột/bảng. Từ khóa AS có thể lược bỏ.' },
      { token: 'FROM ten_bang', explain: 'Bảng nguồn dữ liệu.' },
    ],
    note: 'SQL không phân biệt hoa thường với từ khóa (`select` = `SELECT`), nhưng viết hoa từ khóa giúp dễ đọc.',
  },
  dialect: {
    sqlite: 'SQLite cho phép bí danh trong nháy kép `"..."`, nháy đơn cũng được chấp nhận nhưng không nên dùng. Có thể `SELECT` biểu thức mà không cần FROM: `SELECT 1 + 1;`.',
    others: [
      { dbms: 'SQL Server', note: 'Bí danh có thể đặt trong ngoặc vuông `[Số dư]`. `SELECT 1+1` không cần FROM.' },
      { dbms: 'Oracle', note: 'Bắt buộc có FROM; dùng bảng giả `DUAL`: `SELECT 1+1 FROM DUAL`. Bí danh bảng **không** được dùng từ khóa AS.' },
      { dbms: 'PostgreSQL', note: 'Giống SQLite; tên không đặt trong nháy kép sẽ tự chuyển về chữ thường.' },
    ],
  },
  examples: [
    {
      title: 'Danh sách tài khoản cho cuộc họp',
      description: 'Lấy số tài khoản, loại tài khoản và số dư tính theo triệu đồng, đặt tên cột tiếng Việt.',
      sql: 'SELECT account_no                       AS "Số tài khoản",\n       account_type                     AS "Loại TK",\n       ROUND(balance / 1000000.0, 1)    AS "Số dư (triệu)"\nFROM ACCOUNTS\nLIMIT 10;',
      explanation: 'Tên cột trong kết quả đã thân thiện với người đọc. `LIMIT 10` chỉ hiển thị 10 dòng đầu (sẽ học kỹ ở Chương 8).',
    },
    {
      title: 'Các phân khúc khách hàng đang có',
      description: 'Dùng DISTINCT để xem các giá trị khác nhau của cột segment.',
      sql: 'SELECT DISTINCT segment\nFROM CUSTOMERS;',
      explanation: 'Kết quả 5 dòng: MASS, AFFLUENT, PRIORITY, SME, CORPORATE – mỗi phân khúc xuất hiện một lần dù có hàng trăm khách hàng.',
    },
    {
      title: 'Cột tính toán: số tiền trả mỗi kỳ ước tính',
      description: 'Ước tính số tiền gốc phải trả mỗi tháng (chia đều, chưa tính lãi) cho các khoản vay.',
      sql: 'SELECT l.loan_no,\n       l.principal_amount,\n       l.term_months,\n       ROUND(l.principal_amount * 1.0 / l.term_months, 0) AS goc_moi_ky\nFROM LOANS AS l\nLIMIT 8;',
      explanation: '`l` là bí danh của bảng LOANS. Cột `goc_moi_ky` không có trong bảng – được tính ngay khi truy vấn. Đây chỉ là phép chia minh họa, không phải công thức trả nợ thực tế.',
    },
  ],
  guided: {
    intro: 'Từng bước khám phá bảng CUSTOMERS như khi bạn gặp một bảng mới.',
    steps: [
      { instruction: 'Xem nhanh vài dòng với SELECT *.', sql: 'SELECT * FROM CUSTOMERS LIMIT 5;', explain: 'Dùng `*` để biết bảng có những cột nào. Lưu ý các cột đã được che (masked) như `id_number_masked`.' },
      { instruction: 'Chỉ lấy các cột cần thiết, đặt bí danh dễ hiểu.', sql: 'SELECT cif_no AS ma_cif, full_name AS ho_ten, segment AS phan_khuc\nFROM CUSTOMERS\nLIMIT 10;', explain: 'Báo cáo gọn và không chứa dữ liệu nhạy cảm không cần thiết.' },
      { instruction: 'Liệt kê các cặp (loại khách hàng, phân khúc) khác nhau.', sql: 'SELECT DISTINCT customer_type, segment\nFROM CUSTOMERS;', explain: 'Bạn thấy SME và CORPORATE thuộc loại CORPORATE (doanh nghiệp), các phân khúc còn lại là INDIVIDUAL (cá nhân).' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Danh sách chi nhánh',
      prompt: 'Lấy `branch_code`, `branch_name`, `region` của **tất cả** chi nhánh.',
      tables: ['BRANCHES'],
      hint: 'Liệt kê 3 cột sau SELECT, cách nhau bằng dấu phẩy.',
      solution: 'SELECT branch_code, branch_name, region\nFROM BRANCHES;',
      explanation: 'Câu SELECT cơ bản lấy 3 cột từ 20 chi nhánh. Thứ tự cột phải đúng như yêu cầu.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Khoản vay tính theo triệu đồng',
      prompt: 'Với mọi khoản vay, hiển thị 3 cột: `ma_khoan_vay` (loan_no), `san_pham` (product_type), `goc_trieu` = `principal_amount` chia 1.000.000 (dạng số thực).',
      tables: ['LOANS'],
      hint: 'Chia cho `1000000.0` và đặt bí danh bằng `AS`.',
      solution: 'SELECT loan_no AS ma_khoan_vay,\n       product_type AS san_pham,\n       principal_amount / 1000000.0 AS goc_trieu\nFROM LOANS;',
      explanation: 'Bí danh đặt tên cột kết quả; phép chia với `1000000.0` cho kết quả số thực (không bị chia nguyên).',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Tổ hợp loại tài khoản – tiền tệ',
      prompt: 'Liệt kê các tổ hợp **khác nhau** của `account_type` và `currency` đang có trong bảng ACCOUNTS.',
      tables: ['ACCOUNTS'],
      hint: 'DISTINCT áp dụng cho cả hai cột.',
      solution: 'SELECT DISTINCT account_type, currency\nFROM ACCOUNTS;',
      explanation: 'DISTINCT trên 2 cột trả về từng cặp duy nhất. Kết quả cho biết loại tài khoản nào có mở bằng USD.',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    { title: 'Thừa dấu phẩy trước FROM', wrong: 'SELECT account_no, balance,\nFROM ACCOUNTS;', right: 'SELECT account_no, balance\nFROM ACCOUNTS;', explain: 'Dấu phẩy sau cột cuối cùng gây lỗi `near "FROM": syntax error`.' },
    { title: 'Bí danh có khoảng trắng không đặt trong nháy kép', wrong: 'SELECT balance AS So du FROM ACCOUNTS;', right: 'SELECT balance AS "So du" FROM ACCOUNTS LIMIT 5;', explain: 'SQL hiểu `So` là bí danh và `du` là phần thừa → lỗi cú pháp.' },
    { title: 'Nghĩ DISTINCT chỉ áp dụng cho cột đầu tiên', wrong: 'SELECT DISTINCT city, full_name FROM CUSTOMERS; -- mong đợi mỗi tỉnh 1 dòng', right: 'SELECT DISTINCT city FROM CUSTOMERS;', explain: 'Khi thêm `full_name`, mỗi khách hàng là một tổ hợp khác nhau → gần như không loại được dòng nào.' },
  ],
  quiz: quizzes(id, [
    { question: '`SELECT *` nghĩa là gì?', options: ['Lấy mọi dòng có dấu *', 'Lấy tất cả các cột', 'Nhân các cột với nhau', 'Lấy dòng đầu tiên'], answer: 1, explanation: '`*` đại diện cho mọi cột.' },
    { question: 'Vì sao nên hạn chế `SELECT *` trong báo cáo?', options: ['Vì sai cú pháp', 'Tốn tài nguyên, kết quả thay đổi khi bảng thêm cột, dễ lấy cả dữ liệu nhạy cảm', 'Vì không chạy được trên SQLite', 'Vì chỉ trả về 1 dòng'], answer: 1, explanation: 'Chỉ lấy cột cần thiết là nguyên tắc tối thiểu dữ liệu.' },
    { question: '`SELECT DISTINCT region FROM BRANCHES` trả về bao nhiêu dòng?', options: ['20', '3', '1', '19'], answer: 1, explanation: 'Có 3 vùng: Miền Bắc, Miền Trung, Miền Nam.' },
    { question: 'Từ khóa nào đặt bí danh cho cột?', options: ['AS', 'IS', 'NAME', 'ALIAS'], answer: 0, explanation: '`cot AS bi_danh`.' },
  ]),
  summary: [
    '`SELECT cot FROM bang` là câu truy vấn cơ bản nhất.',
    'Chỉ lấy cột cần thiết; `SELECT *` để khám phá dữ liệu.',
    '`AS` đặt bí danh cho cột/bảng; có thể tạo cột tính toán.',
    '`DISTINCT` loại bỏ dòng trùng trên toàn bộ các cột được chọn.',
  ],
  terms: [
    { term: 'SELECT', meaning: 'Mệnh đề chọn cột cần lấy.' },
    { term: 'FROM', meaning: 'Mệnh đề chỉ bảng nguồn.' },
    { term: 'Alias', meaning: 'Bí danh – tên tạm cho cột hoặc bảng.' },
    { term: 'DISTINCT', meaning: 'Loại bỏ dòng trùng lặp.' },
    { term: 'Calculated column', meaning: 'Cột tính toán từ biểu thức.' },
  ],
}

export default lesson
