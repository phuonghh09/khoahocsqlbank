import type { Lesson } from '@/types'
import { ERD_TEXT } from '@/data/bank-demo/schema'
import { C, DIAGRAM, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch02'

const lesson: Lesson = {
  id,
  objectives: [
    'Hiểu **bản ghi (record)** và **trường (field)** trong một bảng.',
    'Giải thích vai trò của **khóa chính (PK)** và **khóa ngoại (FK)**.',
    'Phân biệt quan hệ **1-1, 1-n, n-n** bằng ví dụ ngân hàng.',
    'Đọc được **sơ đồ ERD** của BANK_DEMO và lần theo liên kết giữa các bảng bằng SQL.',
  ],
  scenario: [
    'Anh Minh ở phòng Tín dụng nhận được yêu cầu: "Kiểm tra giúp chị khách hàng **CIF000013** đang có những tài khoản nào và có khoản vay không". Thông tin khách hàng nằm ở bảng CUSTOMERS, tài khoản ở ACCOUNTS, khoản vay ở LOANS.',
    'Làm sao hệ thống biết tài khoản nào thuộc về khách hàng nào? Câu trả lời nằm ở **khóa** – "sợi dây" nối các bảng với nhau. Hiểu được mô hình dữ liệu là bước bắt buộc trước khi viết bất kỳ truy vấn kết hợp nhiều bảng nào.',
  ],
  concepts: [
    H('Bản ghi và trường'),
    P('Mỗi **bản ghi (record)** là một dòng trong bảng, đại diện cho một đối tượng cụ thể: một khách hàng, một tài khoản, một giao dịch. Mỗi **trường (field)** là một cột, mô tả một thuộc tính của đối tượng đó.'),
    P('Nguyên tắc thiết kế quan trọng: **mỗi bảng chỉ mô tả một loại đối tượng**. Thông tin khách hàng không lặp lại trong từng dòng giao dịch – thay vào đó, giao dịch chỉ lưu "mã" để tham chiếu tới tài khoản, tài khoản lưu mã để tham chiếu tới khách hàng.'),
    H('Khóa chính – Primary Key (PK)'),
    P('**Khóa chính** là cột (hoặc nhóm cột) giúp **xác định duy nhất** mỗi dòng trong bảng. Khóa chính phải: (1) **không trùng** giữa các dòng, (2) **không được để trống (NULL)**, (3) **ổn định**, ít khi thay đổi.'),
    T(
      ['Bảng', 'Khóa chính', 'Ví dụ giá trị'],
      [
        ['BRANCHES', '`branch_id`', 1],
        ['CUSTOMERS', '`customer_id`', 13],
        ['ACCOUNTS', '`account_id`', 4],
        ['TRANSACTIONS', '`txn_id`', 1],
        ['LOANS', '`loan_id`', 1],
        ['REPAYMENTS', '`repayment_id`', 1],
      ],
    ),
    C('info', 'Ngoài khóa chính dạng số, BANK_DEMO còn có các mã nghiệp vụ duy nhất như `cif_no`, `account_no`, `loan_no` (ràng buộc UNIQUE). Khóa chính dạng số giúp liên kết nhanh và không phụ thuộc vào quy ước đặt mã của nghiệp vụ.', 'Khóa thay thế'),
    H('Khóa ngoại – Foreign Key (FK)'),
    P('**Khóa ngoại** là cột trong bảng "con" chứa giá trị khóa chính của bảng "cha". Ví dụ `ACCOUNTS.customer_id` chứa mã khách hàng sở hữu tài khoản, tham chiếu tới `CUSTOMERS.customer_id`.'),
    P('DBMS dùng khóa ngoại để bảo vệ **toàn vẹn tham chiếu (referential integrity)**: không thể tạo tài khoản cho một khách hàng không tồn tại, cũng không thể xóa khách hàng khi vẫn còn tài khoản trỏ tới.'),
    H('Các loại quan hệ'),
    T(
      ['Quan hệ', 'Ý nghĩa', 'Ví dụ ngân hàng'],
      [
        ['1-1', 'Một dòng bảng A ứng với tối đa một dòng bảng B', 'Một khách hàng – một hồ sơ eKYC chi tiết (nếu tách bảng riêng)'],
        ['1-n', 'Một dòng bảng A ứng với nhiều dòng bảng B', 'Một khách hàng có nhiều tài khoản; một khoản vay có nhiều kỳ trả nợ'],
        ['n-n', 'Nhiều dòng A ứng với nhiều dòng B', 'Tài khoản đồng sở hữu: một tài khoản có nhiều chủ, một người đồng sở hữu nhiều tài khoản'],
      ],
    ),
    P('Quan hệ **n-n** không lưu trực tiếp được bằng một khóa ngoại. Cách làm chuẩn là tạo **bảng trung gian**, ví dụ `ACCOUNT_HOLDERS(account_id, customer_id, role)` – mỗi dòng là một cặp "tài khoản – chủ sở hữu".'),
    H('Sơ đồ ERD của BANK_DEMO'),
    P('**ERD (Entity Relationship Diagram – sơ đồ thực thể quan hệ)** vẽ các bảng (thực thể) và đường nối thể hiện quan hệ. Mũi tên đi từ bảng cha (phía "1") sang bảng con (phía "N").'),
    DIAGRAM(ERD_TEXT, 'ERD BANK_DEMO – PK: khóa chính, FK: khóa ngoại'),
    L([
      '`CUSTOMERS.branch_id` → `BRANCHES.branch_id`: khách hàng do chi nhánh nào quản lý.',
      '`ACCOUNTS.customer_id` → `CUSTOMERS.customer_id`; `ACCOUNTS.branch_id` → `BRANCHES.branch_id` (chi nhánh mở tài khoản).',
      '`TRANSACTIONS.account_id` → `ACCOUNTS.account_id`; `TRANSACTIONS.reversal_of` → `TRANSACTIONS.txn_id` (quan hệ **tự tham chiếu**: giao dịch đảo trỏ về giao dịch gốc).',
      '`LOANS.customer_id` → `CUSTOMERS`, `LOANS.branch_id` → `BRANCHES`; `REPAYMENTS.loan_id` → `LOANS`.',
    ]),
    C('bank', 'Trong BANK_DEMO, khoảng 5% tài khoản được mở ở một chi nhánh **khác** chi nhánh quản lý khách hàng. Vì vậy khi làm báo cáo "theo chi nhánh", luôn phải hỏi lại: chi nhánh *quản lý khách hàng* hay chi nhánh *mở tài khoản*?'),
  ],
  syntax: {
    code: `-- Lần theo khóa ngoại: lấy dòng ở bảng cha
SELECT cot_can_xem
FROM bang_cha
WHERE khoa_chinh = <giá trị khóa ngoại>;`,
    parts: [
      { token: 'bang_cha', explain: 'Bảng chứa khóa chính, ví dụ CUSTOMERS.' },
      { token: 'khoa_chinh', explain: 'Cột khóa chính của bảng cha, ví dụ `customer_id`.' },
      { token: '<giá trị khóa ngoại>', explain: 'Giá trị lấy từ cột khóa ngoại ở bảng con, ví dụ `ACCOUNTS.customer_id = 3`.' },
    ],
    note: 'Ở chương này ta lần theo khóa "bằng tay" qua từng bước. Chương 14 sẽ dùng JOIN để nối bảng trong một câu lệnh.',
  },
  dialect: {
    sqlite: 'SQLite hỗ trợ đầy đủ PRIMARY KEY và FOREIGN KEY, nhưng kiểm tra khóa ngoại chỉ bật khi chạy `PRAGMA foreign_keys = ON` (BANK_DEMO đã bật sẵn).',
    others: [
      { dbms: 'Oracle / SQL Server / PostgreSQL', note: 'Khóa ngoại luôn được kiểm tra; có thể đặt tên ràng buộc, ví dụ `CONSTRAINT fk_acc_cus FOREIGN KEY (customer_id) REFERENCES CUSTOMERS(customer_id)`.' },
      { dbms: 'MySQL', note: 'Chỉ engine InnoDB (mặc định hiện nay) thực thi khóa ngoại.' },
    ],
  },
  examples: [
    {
      title: 'Từ tài khoản tìm ra chủ tài khoản',
      description: 'Tài khoản `TK00000004` có `customer_id = 3`. Tra bảng CUSTOMERS theo khóa chính để biết chủ tài khoản là ai.',
      sql: "SELECT customer_id, cif_no, full_name, customer_type, segment\nFROM CUSTOMERS\nWHERE customer_id = 3;",
      explanation: 'Chỉ có **đúng 1 dòng** vì `customer_id` là khóa chính – không thể có hai khách hàng cùng mã. Chủ tài khoản là một doanh nghiệp tư nhân (`CORPORATE`, phân khúc `SME`).',
    },
    {
      title: 'Từ khách hàng tìm các tài khoản (quan hệ 1-n)',
      description: 'Khách hàng `customer_id = 13` có bao nhiêu tài khoản? Lọc bảng con ACCOUNTS theo khóa ngoại.',
      sql: 'SELECT account_id, account_no, account_type, currency, status\nFROM ACCOUNTS\nWHERE customer_id = 13;',
      explanation: 'Kết quả có **5 dòng** – một khách hàng có nhiều tài khoản, đúng quan hệ **1-n**. Cùng một giá trị `customer_id = 13` lặp lại ở nhiều dòng của bảng con là hoàn toàn bình thường.',
    },
    {
      title: 'Kiểm tra toàn vẹn tham chiếu',
      description: 'Có tài khoản nào trỏ tới khách hàng không tồn tại không? `NOT IN` kiểm tra giá trị không nằm trong danh sách (sẽ học ở Chương 7 và 16).',
      sql: 'SELECT COUNT(*) AS tai_khoan_mo_coi\nFROM ACCOUNTS\nWHERE customer_id NOT IN (SELECT customer_id FROM CUSTOMERS);',
      explanation: 'Kết quả bằng **0**: mọi tài khoản đều có chủ hợp lệ. Đây chính là tác dụng của ràng buộc khóa ngoại – DBMS từ chối mọi thao tác tạo ra "tài khoản mồ côi".',
    },
  ],
  guided: {
    intro: 'Hãy trả lời câu hỏi của anh Minh ở phần tình huống: khách hàng CIF000013 có những tài khoản và khoản vay nào?',
    steps: [
      { instruction: 'Bước 1 – Tìm khóa chính của khách hàng từ mã CIF.', sql: "SELECT customer_id, full_name, segment\nFROM CUSTOMERS\nWHERE cif_no = 'CIF000013';", explain: 'Mã CIF là mã nghiệp vụ; ta cần `customer_id` (khóa chính) để tra các bảng khác. Kết quả: `customer_id = 13`.' },
      { instruction: 'Bước 2 – Dùng `customer_id` để lấy các tài khoản.', sql: 'SELECT account_no, account_type, balance, status\nFROM ACCOUNTS\nWHERE customer_id = 13;', explain: 'Bảng ACCOUNTS có khóa ngoại `customer_id`; lọc theo giá trị 13 cho ra các tài khoản của khách hàng.' },
      { instruction: 'Bước 3 – Kiểm tra khoản vay của cùng khách hàng.', sql: 'SELECT loan_no, product_type, outstanding_balance, status\nFROM LOANS\nWHERE customer_id = 13;', explain: 'LOANS cũng tham chiếu CUSTOMERS qua `customer_id`. Nếu kết quả có dòng, khách hàng đang/đã có khoản vay.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Chi nhánh quản lý khách hàng',
      prompt: 'Khách hàng `customer_id = 1` thuộc chi nhánh có `branch_id = 13`. Hãy lấy `branch_code`, `branch_name`, `city` của chi nhánh này từ bảng `BRANCHES`.',
      tables: ['BRANCHES'],
      hint: 'Lọc bảng cha BRANCHES theo khóa chính `branch_id`.',
      solution: 'SELECT branch_code, branch_name, city\nFROM BRANCHES\nWHERE branch_id = 13;',
      explanation: 'Vì `branch_id` là khóa chính, điều kiện `branch_id = 13` trả về đúng một chi nhánh (Chi nhánh Tân Bình).',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Các kỳ trả nợ của một khoản vay',
      prompt: 'Liệt kê `installment_no`, `due_date`, `amount_due`, `status` của mọi kỳ trả nợ thuộc khoản vay `loan_id = 1`.',
      tables: ['REPAYMENTS'],
      hint: 'REPAYMENTS là bảng con của LOANS, khóa ngoại là `loan_id`.',
      solution: 'SELECT installment_no, due_date, amount_due, status\nFROM REPAYMENTS\nWHERE loan_id = 1;',
      explanation: 'Quan hệ LOANS 1 – N REPAYMENTS: một khoản vay có nhiều dòng trả nợ, tất cả cùng giá trị `loan_id = 1`.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Thiết kế quan hệ n-n',
      prompt: 'Ngân hàng muốn hỗ trợ **tài khoản đồng sở hữu** (một tài khoản có thể có nhiều chủ, một người có thể đồng sở hữu nhiều tài khoản). Hãy mô tả bảng trung gian cần tạo: tên bảng, các cột, khóa chính, khóa ngoại. (Bài tự luận)',
      tables: ['ACCOUNTS', 'CUSTOMERS'],
      hint: 'Quan hệ n-n được tách thành hai quan hệ 1-n thông qua một bảng ở giữa.',
      solution: `Bảng ACCOUNT_HOLDERS gồm:
- account_id: khóa ngoại → ACCOUNTS(account_id)
- customer_id: khóa ngoại → CUSTOMERS(customer_id)
- holder_role: vai trò (PRIMARY – chủ chính, JOINT – đồng sở hữu)
- added_date: ngày bổ sung chủ sở hữu
Khóa chính: (account_id, customer_id) – khóa chính kết hợp hai cột, đảm bảo một người không được thêm hai lần vào cùng một tài khoản.`,
      explanation: 'Bảng trung gian biến quan hệ n-n thành hai quan hệ 1-n: ACCOUNTS 1–N ACCOUNT_HOLDERS và CUSTOMERS 1–N ACCOUNT_HOLDERS. Khóa chính kết hợp (composite key) ngăn dữ liệu trùng lặp.',
      check: { mode: 'self' },
    },
  ]),
  mistakes: [
    { title: 'Nhầm khóa ngoại với khóa chính', explain: '`ACCOUNTS.customer_id` **không** phải khóa chính của ACCOUNTS – nó lặp lại nhiều lần (một khách hàng nhiều tài khoản). Khóa chính của ACCOUNTS là `account_id`.' },
    { title: 'Tra cứu bằng họ tên thay vì khóa', wrong: "SELECT * FROM CUSTOMERS WHERE full_name = 'Nguyễn Minh Anh';", right: "SELECT * FROM CUSTOMERS WHERE cif_no = 'CIF000001';", explain: 'Họ tên có thể trùng giữa nhiều người (và có thể sai chính tả, thừa khoảng trắng). Luôn tra cứu bằng khóa chính hoặc mã nghiệp vụ duy nhất như CIF.' },
    { title: 'Báo cáo theo nhầm cột chi nhánh', explain: 'ACCOUNTS có `branch_id` riêng (chi nhánh mở tài khoản), CUSTOMERS cũng có `branch_id` (chi nhánh quản lý). Hai giá trị có thể khác nhau – chọn cột đúng theo yêu cầu báo cáo.' },
  ],
  quiz: quizzes(id, [
    { question: 'Điều nào **không** đúng với khóa chính?', options: ['Không được trùng', 'Không được NULL', 'Có thể lặp lại ở nhiều dòng', 'Xác định duy nhất một dòng'], answer: 2, explanation: 'Khóa chính phải duy nhất – không lặp lại.' },
    { question: '`REPAYMENTS.loan_id` là:', options: ['Khóa chính của REPAYMENTS', 'Khóa ngoại tham chiếu LOANS.loan_id', 'Một cột tính toán', 'Khóa chính của LOANS'], answer: 1, explanation: 'Nó trỏ tới khoản vay mà kỳ trả nợ thuộc về.' },
    { question: 'Quan hệ "một chi nhánh có nhiều khách hàng" là:', options: ['1-1', '1-n', 'n-n', 'Không có quan hệ'], answer: 1, explanation: 'Một BRANCHES ↔ nhiều CUSTOMERS qua `CUSTOMERS.branch_id`.' },
    { question: 'Cách chuẩn để lưu quan hệ n-n là:', options: ['Lưu nhiều mã cách nhau bằng dấu phẩy trong một cột', 'Tạo bảng trung gian chứa hai khóa ngoại', 'Gộp hai bảng làm một', 'Không lưu được'], answer: 1, explanation: 'Bảng trung gian tách n-n thành hai quan hệ 1-n, giữ dữ liệu đúng chuẩn.' },
    { question: '`TRANSACTIONS.reversal_of` tham chiếu tới:', options: ['ACCOUNTS', 'Chính bảng TRANSACTIONS (giao dịch gốc)', 'LOANS', 'BRANCHES'], answer: 1, explanation: 'Đây là quan hệ tự tham chiếu: giao dịch đảo trỏ về giao dịch bị đảo.' },
  ]),
  summary: [
    'Bản ghi = dòng, trường = cột; mỗi bảng mô tả một loại đối tượng.',
    'Khóa chính xác định duy nhất mỗi dòng; khóa ngoại trỏ tới khóa chính của bảng khác.',
    'Quan hệ phổ biến nhất là 1-n; quan hệ n-n cần bảng trung gian.',
    'ERD giúp nhìn toàn cảnh cấu trúc dữ liệu trước khi viết truy vấn.',
  ],
  terms: [
    { term: 'Primary Key (PK)', meaning: 'Khóa chính – định danh duy nhất mỗi dòng.' },
    { term: 'Foreign Key (FK)', meaning: 'Khóa ngoại – tham chiếu khóa chính của bảng khác.' },
    { term: 'Referential integrity', meaning: 'Toàn vẹn tham chiếu – khóa ngoại luôn trỏ tới dòng tồn tại.' },
    { term: 'ERD', meaning: 'Sơ đồ thực thể – quan hệ.' },
    { term: 'Composite key', meaning: 'Khóa chính gồm nhiều cột.' },
  ],
}

export default lesson
