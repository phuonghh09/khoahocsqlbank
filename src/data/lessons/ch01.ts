import type { Lesson } from '@/types'
import { C, DIAGRAM, L, P, T, H, exercises, quizzes } from './_helpers'

const id = 'ch01'

const lesson: Lesson = {
  id,
  objectives: [
    'Giải thích được **dữ liệu** là gì và vì sao ngân hàng cần quản lý dữ liệu chặt chẽ.',
    'Phân biệt **database**, **DBMS** và **RDBMS**.',
    'Nhận diện **bảng, dòng, cột** trên dữ liệu ngân hàng.',
    'Biết 6 bảng chính của database thực hành **BANK_DEMO** và chạy câu truy vấn đầu tiên.',
  ],
  scenario: [
    'Chị Lan là giao dịch viên tại Chi nhánh Hoàn Kiếm. Mỗi ngày chị mở hồ sơ khách hàng, kiểm tra số dư, xem lịch sử giao dịch… Tất cả những thông tin đó không nằm trong sổ sách giấy mà được lưu trong **cơ sở dữ liệu** của ngân hàng.',
    'Một hôm, trưởng phòng hỏi: "Chi nhánh mình hiện có bao nhiêu khách hàng ưu tiên đang hoạt động?". Thay vì chờ bộ phận IT, nếu biết SQL, chị Lan có thể tự trả lời câu hỏi này trong vài giây. Khóa học bắt đầu từ chính điểm này: hiểu dữ liệu được tổ chức như thế nào.',
  ],
  concepts: [
    H('Dữ liệu là gì?'),
    P('**Dữ liệu (data)** là những sự kiện, con số, văn bản được ghi lại. Trong ngân hàng, dữ liệu có ở khắp nơi: họ tên khách hàng, số tài khoản, số dư, thời điểm rút tiền ATM, số tiền vay, ngày đến hạn trả nợ…'),
    P('Bản thân từng con số chưa nói lên nhiều điều. Khi được **tổ chức** và **tổng hợp** đúng cách, dữ liệu trở thành **thông tin** giúp ra quyết định, ví dụ: "Số dư tiền gửi của chi nhánh tăng 12% so với quý trước".'),
    H('Cơ sở dữ liệu (Database)'),
    P('**Cơ sở dữ liệu (database)** là một tập hợp dữ liệu được tổ chức có cấu trúc, lưu trữ lâu dài, cho phép nhiều người cùng truy cập, tìm kiếm và cập nhật một cách an toàn.'),
    P('Có thể hình dung database như một **tủ hồ sơ điện tử** khổng lồ: mỗi ngăn tủ chứa một loại hồ sơ (khách hàng, tài khoản, giao dịch…), mỗi hồ sơ được sắp xếp theo một mẫu thống nhất.'),
    H('DBMS và RDBMS'),
    P('**DBMS (Database Management System – Hệ quản trị cơ sở dữ liệu)** là phần mềm giúp tạo, lưu trữ, truy vấn, phân quyền và sao lưu database. Người dùng không thao tác trực tiếp lên file dữ liệu mà "nhờ" DBMS làm việc đó.'),
    P('**RDBMS (Relational DBMS – Hệ quản trị cơ sở dữ liệu quan hệ)** tổ chức dữ liệu thành các **bảng** có **liên kết** với nhau. Đây là loại phổ biến nhất trong ngân hàng.'),
    T(
      ['Hệ quản trị', 'Đặc điểm', 'Thường gặp ở'],
      [
        ['Oracle Database', 'Thương mại, rất mạnh, nhiều tính năng bảo mật', 'Core banking, hệ thống lớn'],
        ['Microsoft SQL Server', 'Thương mại, tích hợp tốt hệ sinh thái Microsoft', 'Báo cáo, kho dữ liệu, ứng dụng nội bộ'],
        ['PostgreSQL', 'Mã nguồn mở, chuẩn SQL tốt', 'Ứng dụng mới, phân tích dữ liệu'],
        ['MySQL', 'Mã nguồn mở, phổ biến cho web', 'Website, ứng dụng vừa và nhỏ'],
        ['SQLite', 'Gọn nhẹ, chạy trong một file, không cần máy chủ', 'Ứng dụng di động, **môi trường học của khóa này**'],
      ],
      'Một số RDBMS phổ biến',
    ),
    H('Bảng, dòng và cột'),
    P('Trong RDBMS, dữ liệu nằm trong **bảng (table)**. Mỗi bảng mô tả **một loại đối tượng**:'),
    L([
      '**Cột (column)** – một thuộc tính của đối tượng, ví dụ `full_name`, `segment`, `status`. Mỗi cột có tên và kiểu dữ liệu.',
      '**Dòng (row)** – một đối tượng cụ thể, ví dụ một khách hàng.',
      '**Ô (cell)** – giao giữa một dòng và một cột, chứa một giá trị.',
    ]),
    T(
      ['customer_id', 'cif_no', 'full_name', 'segment', 'status'],
      [
        [1, 'CIF000001', 'Nguyễn Ngọc Thảo', 'MASS', 'ACTIVE'],
        [2, 'CIF000002', 'Bùi Minh Thắng', 'AFFLUENT', 'ACTIVE'],
        [3, 'CIF000003', 'Doanh nghiệp tư nhân Nông sản Hòa Bình', 'SME', 'ACTIVE'],
      ],
      'Ba dòng đầu của bảng CUSTOMERS trong BANK_DEMO (rút gọn cột)',
    ),
    H('Database thực hành BANK_DEMO'),
    P('Suốt khóa học, bạn sẽ làm việc với **BANK_DEMO** – một database ngân hàng **hoàn toàn giả lập** chạy ngay trong trình duyệt. Không có dữ liệu khách hàng thật; các số điện thoại, giấy tờ đều đã được che.'),
    T(
      ['Bảng', 'Lưu gì', 'Số dòng'],
      [
        ['BRANCHES', 'Chi nhánh', 20],
        ['CUSTOMERS', 'Hồ sơ khách hàng (CIF)', 1000],
        ['ACCOUNTS', 'Tài khoản thanh toán, tiết kiệm, có kỳ hạn', 1500],
        ['TRANSACTIONS', 'Giao dịch năm 2025', 10000],
        ['LOANS', 'Khoản vay', 500],
        ['REPAYMENTS', 'Lịch sử trả nợ', '≈ 2.000'],
      ],
    ),
    DIAGRAM('BRANCHES ──< CUSTOMERS ──< ACCOUNTS ──< TRANSACTIONS\n                 │\n                 └──< LOANS ──< REPAYMENTS\n\n( ──< nghĩa là "một – nhiều": 1 chi nhánh có nhiều khách hàng, 1 khách hàng có nhiều tài khoản… )', 'Quan hệ tổng quát giữa các bảng – sẽ học kỹ ở Chương 2'),
    C('bank', 'Trong ngân hàng thật, dữ liệu khách hàng được bảo vệ nghiêm ngặt theo quy định pháp luật và chính sách nội bộ. Hãy tập thói quen **chỉ thực hành trên dữ liệu giả lập** và không sao chép dữ liệu thật ra ngoài hệ thống được phép.'),
  ],
  syntax: {
    code: 'SELECT * FROM ten_bang;',
    parts: [
      { token: 'SELECT', explain: 'Từ khóa "chọn" – yêu cầu DBMS lấy dữ liệu.' },
      { token: '*', explain: 'Dấu sao nghĩa là **tất cả các cột**.' },
      { token: 'FROM ten_bang', explain: 'Lấy từ bảng nào, ví dụ `FROM BRANCHES`.' },
      { token: ';', explain: 'Dấu chấm phẩy kết thúc câu lệnh (bắt buộc khi viết nhiều câu liên tiếp).' },
    ],
    note: 'Đây chỉ là câu "chào hỏi" để bạn làm quen. Chương 6 sẽ học SELECT một cách đầy đủ.',
  },
  dialect: {
    sqlite: 'Câu `SELECT * FROM ...` chạy giống nhau trên SQLite và mọi hệ quản trị phổ biến.',
    others: [
      { dbms: 'Oracle', note: 'Tên bảng thường thuộc một schema, ví dụ `SELECT * FROM core.CUSTOMERS`.' },
      { dbms: 'SQL Server', note: 'Thường ghi kèm schema `dbo`, ví dụ `SELECT * FROM dbo.CUSTOMERS`.' },
    ],
  },
  examples: [
    {
      title: 'Xem danh sách chi nhánh',
      description: 'Lấy toàn bộ bảng BRANCHES – bảng nhỏ nhất, phù hợp để làm quen.',
      sql: 'SELECT * FROM BRANCHES;',
      explanation:
        'Kết quả có **20 dòng** (20 chi nhánh) và **7 cột**. Mỗi dòng là một chi nhánh; cột `branch_id` là mã số định danh. Lưu ý dòng cuối: Chi nhánh Phú Quốc có `status = CLOSED` (đã đóng cửa).',
    },
    {
      title: 'Đếm số dòng của một bảng',
      description: 'Dùng `COUNT(*)` để biết bảng có bao nhiêu dòng (sẽ học kỹ ở Chương 12).',
      sql: 'SELECT COUNT(*) AS so_khach_hang FROM CUSTOMERS;',
      explanation: 'Kết quả chỉ có **1 dòng, 1 cột** với giá trị 1000 – BANK_DEMO có 1.000 hồ sơ khách hàng giả lập.',
    },
    {
      title: 'Xem tài khoản của một khách hàng',
      description: 'Khách hàng có `customer_id = 1` sở hữu những tài khoản nào?',
      sql: 'SELECT account_no, account_type, currency, balance, status\nFROM ACCOUNTS\nWHERE customer_id = 1;',
      explanation:
        'Khách hàng số 1 có **2 tài khoản**: một tài khoản thanh toán (CURRENT) đang hoạt động và một tài khoản tiền gửi có kỳ hạn đã đóng (CLOSED, số dư 0). Đây là ví dụ đầu tiên về việc dữ liệu ở bảng ACCOUNTS **liên kết** với bảng CUSTOMERS qua cột `customer_id`.',
    },
  ],
  guided: {
    intro: 'Làm theo từng bước để khám phá BANK_DEMO. Bấm **Chạy thử** ở mỗi bước và quan sát kết quả.',
    steps: [
      { instruction: 'Xem 5 khách hàng đầu tiên trong bảng CUSTOMERS.', sql: 'SELECT * FROM CUSTOMERS LIMIT 5;', explain: '`LIMIT 5` chỉ lấy 5 dòng – rất hữu ích khi bảng lớn. Hãy để ý các ô **NULL**: đó là dữ liệu bị thiếu, ví dụ khách hàng doanh nghiệp không có ngày sinh.' },
      { instruction: 'Đếm số giao dịch trong bảng TRANSACTIONS.', sql: 'SELECT COUNT(*) AS so_giao_dich FROM TRANSACTIONS;', explain: 'Kết quả là 10.000 giao dịch – đủ lớn để thực hành phân tích như trong công việc thật.' },
      { instruction: 'Xem 5 khoản vay đầu tiên.', sql: 'SELECT * FROM LOANS LIMIT 5;', explain: 'Mỗi khoản vay có số tiền gốc (`principal_amount`), dư nợ còn lại (`outstanding_balance`), lãi suất, kỳ hạn và trạng thái.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Xem toàn bộ chi nhánh',
      prompt: 'Viết câu SQL lấy **tất cả các cột và tất cả các dòng** của bảng `BRANCHES`.',
      tables: ['BRANCHES'],
      hint: 'Dùng `SELECT *` và `FROM` tên bảng.',
      solution: 'SELECT * FROM BRANCHES;',
      explanation: '`*` chọn mọi cột; không có điều kiện lọc nên mọi dòng đều được trả về – đúng 20 chi nhánh.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Đếm số tài khoản',
      prompt: 'BANK_DEMO có bao nhiêu tài khoản? Viết câu SQL trả về **một con số** là tổng số dòng của bảng `ACCOUNTS`.',
      tables: ['ACCOUNTS'],
      hint: 'Tham khảo Ví dụ 2: `SELECT COUNT(*) FROM ...`.',
      solution: 'SELECT COUNT(*) AS so_tai_khoan FROM ACCOUNTS;',
      explanation: '`COUNT(*)` đếm mọi dòng của bảng. Kết quả là 1.500. Tên cột (`AS so_tai_khoan`) không ảnh hưởng tới việc chấm điểm.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Khoản vay của một khách hàng',
      prompt: 'Liệt kê **tất cả các cột** của những khoản vay thuộc khách hàng có `customer_id = 54`.',
      tables: ['LOANS'],
      hint: 'Giống Ví dụ 3 nhưng đổi bảng thành `LOANS` và giữ điều kiện `WHERE customer_id = 54`.',
      solution: 'SELECT * FROM LOANS WHERE customer_id = 54;',
      explanation: 'Bảng LOANS cũng có cột `customer_id` liên kết với khách hàng. Điều kiện `WHERE` giữ lại đúng những khoản vay của khách hàng số 54 (sẽ học kỹ ở Chương 7).',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    { title: 'Gõ sai tên bảng', wrong: 'SELECT * FROM CUSTOMER;', right: 'SELECT * FROM CUSTOMERS;', explain: 'Tên bảng phải chính xác. Lỗi "no such table" nghĩa là DBMS không tìm thấy bảng – hãy mở khung **Cấu trúc** trong Playground để xem tên đúng.' },
    { title: 'Nghĩ rằng database giống hệt file Excel', explain: 'Excel phù hợp cho cá nhân. Database đảm bảo **toàn vẹn dữ liệu** (ràng buộc, khóa), nhiều người truy cập đồng thời, phân quyền và sao lưu – những điều bắt buộc với dữ liệu ngân hàng.' },
    { title: 'Dùng dấu nháy cong khi gõ từ Word', wrong: "SELECT * FROM BRANCHES WHERE status = ‘ACTIVE’;", right: "SELECT * FROM BRANCHES WHERE status = 'ACTIVE';", explain: 'SQL chỉ hiểu dấu nháy đơn thẳng `\'`. Khi sao chép từ Word/Email, dấu nháy hay bị đổi thành dấu cong và gây lỗi "unrecognized token".' },
  ],
  quiz: quizzes(id, [
    { question: 'DBMS là gì?', options: ['Một loại bảng tính', 'Phần mềm quản lý cơ sở dữ liệu: lưu trữ, truy vấn, phân quyền, sao lưu', 'Một ngôn ngữ lập trình', 'Một loại máy chủ phần cứng'], answer: 1, explanation: 'DBMS = Database Management System, phần mềm đứng giữa người dùng và dữ liệu.' },
    { question: 'Trong bảng CUSTOMERS, **một dòng** đại diện cho:', options: ['Một thuộc tính như họ tên', 'Một khách hàng cụ thể', 'Toàn bộ khách hàng của một chi nhánh', 'Một giao dịch'], answer: 1, explanation: 'Mỗi dòng là một đối tượng (bản ghi); mỗi cột là một thuộc tính.' },
    { question: 'BANK_DEMO dùng hệ quản trị nào để chạy trong trình duyệt?', options: ['Oracle', 'SQL Server', 'SQLite', 'MySQL'], answer: 2, explanation: 'SQLite (qua thư viện sql.js) chạy ngay trong trình duyệt, không cần máy chủ.' },
    { question: '`SELECT * FROM BRANCHES;` có nghĩa là:', options: ['Xóa bảng BRANCHES', 'Lấy tất cả các cột và dòng của bảng BRANCHES', 'Đếm số chi nhánh', 'Tạo bảng BRANCHES'], answer: 1, explanation: '`*` = mọi cột; không có WHERE nên lấy mọi dòng.' },
  ]),
  summary: [
    'Dữ liệu là các sự kiện được ghi lại; khi được tổ chức sẽ trở thành thông tin hỗ trợ quyết định.',
    'Database là tập hợp dữ liệu có tổ chức; DBMS là phần mềm quản lý nó; RDBMS tổ chức dữ liệu thành các bảng liên kết.',
    'Bảng gồm cột (thuộc tính) và dòng (đối tượng cụ thể).',
    'BANK_DEMO có 6 bảng chính: BRANCHES, CUSTOMERS, ACCOUNTS, TRANSACTIONS, LOANS, REPAYMENTS (Level 06 dùng thêm 2 bảng số liệu theo ngày) – tất cả là dữ liệu giả lập.',
  ],
  terms: [
    { term: 'Database', meaning: 'Cơ sở dữ liệu – tập hợp dữ liệu có tổ chức.' },
    { term: 'DBMS / RDBMS', meaning: 'Hệ quản trị cơ sở dữ liệu / hệ quản trị cơ sở dữ liệu quan hệ.' },
    { term: 'Table – Row – Column', meaning: 'Bảng – dòng (bản ghi) – cột (trường).' },
    { term: 'NULL', meaning: 'Ô không có giá trị (dữ liệu thiếu).' },
    { term: 'SQLite', meaning: 'Hệ quản trị gọn nhẹ dùng làm môi trường học của khóa.' },
  ],
}

export default lesson
