import type { Lesson } from '@/types'
import { C, CODE, DIAGRAM, H, L, P, exercises, quizzes } from './_helpers'

const id = 'ch13'

const lesson: Lesson = {
  id,
  objectives: [
    'Nhóm dữ liệu bằng `GROUP BY` để tính chỉ tiêu theo chi nhánh, phân khúc, loại sản phẩm, kỳ báo cáo.',
    'Nhóm theo nhiều cột và theo biểu thức (ví dụ tháng).',
    'Lọc nhóm bằng `HAVING` và phân biệt rõ với `WHERE`.',
    'Nắm quy tắc: cột trong SELECT phải nằm trong GROUP BY hoặc trong hàm tổng hợp.',
  ],
  scenario: [
    'Báo cáo tháng gửi Ban Điều hành cần bảng: **số khách hàng và tổng số dư theo từng phân khúc**, **số giao dịch theo kênh qua từng tháng**, và danh sách **khách hàng có từ 4 tài khoản trở lên** để phòng Bán chéo sản phẩm tham khảo.',
    'Chương 12 cho ra một con số cho cả bảng; chương này chia dữ liệu thành **từng nhóm** rồi tính con số cho mỗi nhóm – nền tảng của hầu hết báo cáo quản trị.',
  ],
  concepts: [
    H('GROUP BY hoạt động thế nào'),
    DIAGRAM(`ACCOUNTS (nhiều dòng)                 GROUP BY account_type             Kết quả
┌──────────────┬────────┐          ┌──────────────┐
│ CURRENT      │  5 tr  │ ───┐     │ CURRENT      │ → COUNT=…, SUM=…   1 dòng / nhóm
│ SAVINGS      │ 80 tr  │ ─┐ └───▶ │ SAVINGS      │ → COUNT=…, SUM=…
│ CURRENT      │  2 tr  │ ─┼─────▶ │ TERM_DEPOSIT │ → COUNT=…, SUM=…
│ TERM_DEPOSIT │200 tr  │ ─┘       └──────────────┘
└──────────────┴────────┘`, 'Mỗi giá trị khác nhau của cột nhóm tạo thành một nhóm; hàm tổng hợp tính riêng cho từng nhóm'),
    P('`GROUP BY cot` gom các dòng có cùng giá trị `cot` thành một nhóm. Kết quả có **một dòng cho mỗi nhóm**. Hàm tổng hợp trong SELECT được tính riêng cho từng nhóm.'),
    C('warning', 'Quy tắc vàng: mỗi cột trong SELECT phải **hoặc** nằm trong GROUP BY, **hoặc** nằm trong một hàm tổng hợp. SQLite không bắt lỗi khi vi phạm (trả về giá trị ngẫu nhiên trong nhóm), nhưng SQL Server, Oracle, PostgreSQL sẽ báo lỗi.', 'Quy tắc GROUP BY'),
    H('Nhóm theo nhiều cột và theo biểu thức'),
    L([
      '`GROUP BY region, segment` – mỗi tổ hợp (vùng, phân khúc) là một nhóm.',
      "`GROUP BY STRFTIME('%Y-%m', txn_time)` – nhóm theo tháng.",
      'SQLite cho phép GROUP BY bằng bí danh hoặc số thứ tự cột (`GROUP BY 1`) – tiện nhưng kém rõ ràng.',
    ]),
    H('WHERE và HAVING'),
    P('**WHERE** lọc **dòng** *trước* khi nhóm; **HAVING** lọc **nhóm** *sau* khi đã tính tổng hợp. Điều kiện trên hàm tổng hợp (`COUNT(*) >= 4`) chỉ đặt được ở HAVING.'),
    CODE("SELECT customer_id, COUNT(*) AS so_tk\nFROM ACCOUNTS\nWHERE status <> 'CLOSED'          -- lọc dòng trước\nGROUP BY customer_id\nHAVING COUNT(*) >= 4              -- lọc nhóm sau\nORDER BY so_tk DESC, customer_id;", 'Khách hàng có từ 4 tài khoản chưa đóng'),
    P('Thứ tự xử lý logic: `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`.'),
  ],
  syntax: {
    code: `SELECT cot_nhom1, cot_nhom2, HAM_TONG_HOP(cot) AS chi_tieu
FROM ten_bang
WHERE dieu_kien_dong
GROUP BY cot_nhom1, cot_nhom2
HAVING dieu_kien_nhom
ORDER BY chi_tieu DESC;`,
    parts: [
      { token: 'GROUP BY', explain: 'Các cột/biểu thức xác định nhóm.' },
      { token: 'HAM_TONG_HOP', explain: 'COUNT, SUM, AVG, MIN, MAX tính theo từng nhóm.' },
      { token: 'WHERE', explain: 'Lọc dòng trước khi nhóm – không dùng được hàm tổng hợp.' },
      { token: 'HAVING', explain: 'Lọc nhóm sau khi tổng hợp – thường chứa hàm tổng hợp.' },
    ],
    note: 'Lọc được ở WHERE thì nên lọc ở WHERE: ít dòng hơn cần nhóm → nhanh hơn.',
  },
  dialect: {
    sqlite: 'Cho phép SELECT cột không có trong GROUP BY (trả về giá trị của một dòng bất kỳ trong nhóm). Cho phép GROUP BY bí danh và số thứ tự cột.',
    others: [
      { dbms: 'SQL Server', note: 'Nghiêm ngặt quy tắc GROUP BY; không cho GROUP BY bí danh. Có `GROUP BY ROLLUP/CUBE/GROUPING SETS` để tính tổng phụ.' },
      { dbms: 'Oracle', note: 'Nghiêm ngặt; không cho GROUP BY bí danh (trước 23c). Có ROLLUP/CUBE.' },
      { dbms: 'PostgreSQL', note: 'Cho GROUP BY bí danh và số thứ tự; cho phép cột phụ thuộc hàm vào khóa chính. Có ROLLUP/CUBE.' },
    ],
  },
  examples: [
    {
      title: 'Khách hàng theo phân khúc',
      description: 'Đếm số khách hàng mỗi phân khúc.',
      sql: 'SELECT segment, COUNT(*) AS so_kh\nFROM CUSTOMERS\nGROUP BY segment\nORDER BY so_kh DESC;',
      explanation: 'MASS (đại chúng) đông nhất, tiếp theo là AFFLUENT, PRIORITY, SME và CORPORATE.',
    },
    {
      title: 'Số giao dịch theo tháng và kênh',
      description: 'Nhóm theo 2 cấp: tháng (biểu thức) và kênh.',
      sql: "SELECT STRFTIME('%Y-%m', txn_time) AS thang,\n       channel,\n       COUNT(*) AS so_gd\nFROM TRANSACTIONS\nWHERE txn_time >= '2025-10-01' AND status = 'SUCCESS'\nGROUP BY thang, channel\nORDER BY thang, so_gd DESC;",
      explanation: 'Mỗi dòng là một cặp (tháng, kênh) trong quý 4. Kênh MOBILE chiếm tỷ trọng lớn nhất.',
    },
    {
      title: 'Số dư VND theo chi nhánh',
      description: 'Tổng hợp theo chi nhánh của tài khoản, chỉ giữ chi nhánh có tổng số dư trên 20 tỷ.',
      sql: "SELECT branch_id,\n       COUNT(*) AS so_tk,\n       SUM(balance) AS tong_so_du\nFROM ACCOUNTS\nWHERE currency = 'VND' AND status = 'ACTIVE'\nGROUP BY branch_id\nHAVING SUM(balance) > 20000000000\nORDER BY tong_so_du DESC;",
      explanation: 'WHERE chọn tài khoản VND đang hoạt động; HAVING giữ các chi nhánh lớn. Chương 14 sẽ ghép thêm tên chi nhánh bằng JOIN.',
    },
  ],
  guided: {
    intro: 'Lập bảng tổng hợp tài khoản theo loại và trạng thái.',
    steps: [
      { instruction: 'Đếm tài khoản theo loại.', sql: 'SELECT account_type, COUNT(*) AS so_tk\nFROM ACCOUNTS\nGROUP BY account_type;', explain: 'Ba nhóm tương ứng ba loại tài khoản.' },
      { instruction: 'Chia nhỏ thêm theo trạng thái.', sql: 'SELECT account_type, status, COUNT(*) AS so_tk\nFROM ACCOUNTS\nGROUP BY account_type, status\nORDER BY account_type, so_tk DESC;', explain: 'Mỗi tổ hợp (loại, trạng thái) là một nhóm.' },
      { instruction: 'Chỉ giữ các tổ hợp có ít nhất 50 tài khoản.', sql: 'SELECT account_type, status, COUNT(*) AS so_tk\nFROM ACCOUNTS\nGROUP BY account_type, status\nHAVING COUNT(*) >= 50\nORDER BY account_type, so_tk DESC;', explain: 'HAVING lọc trên kết quả COUNT – WHERE không làm được.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Khoản vay theo sản phẩm',
      prompt: 'Với mỗi `product_type`, tính `so_kv` (số khoản vay) và `tong_goc` (tổng `principal_amount`).',
      tables: ['LOANS'],
      hint: 'GROUP BY product_type.',
      solution: 'SELECT product_type, COUNT(*) AS so_kv, SUM(principal_amount) AS tong_goc\nFROM LOANS\nGROUP BY product_type;',
      explanation: 'Bốn nhóm sản phẩm: CONSUMER, MORTGAGE, AUTO, BUSINESS.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Giao dịch thành công theo tháng',
      prompt: "Với các giao dịch `SUCCESS`, tính theo từng tháng (`thang` = `STRFTIME('%Y-%m', txn_time)`): `so_gd` và `tong_tien` (tổng amount). Sắp xếp theo tháng tăng dần.",
      tables: ['TRANSACTIONS'],
      hint: 'Nhóm theo biểu thức STRFTIME; ORDER BY thang.',
      solution: "SELECT STRFTIME('%Y-%m', txn_time) AS thang,\n       COUNT(*) AS so_gd,\n       SUM(amount) AS tong_tien\nFROM TRANSACTIONS\nWHERE status = 'SUCCESS'\nGROUP BY thang\nORDER BY thang;",
      explanation: 'Kết quả 12 dòng cho 12 tháng năm 2025; số giao dịch tăng dần vào cuối năm.',
      check: { mode: 'resultset', ordered: true },
    },
    {
      difficulty: 'challenge',
      title: 'Khách hàng nhiều tài khoản',
      prompt: 'Tìm khách hàng có **từ 4 tài khoản trở lên** (tính mọi trạng thái). Hiển thị `customer_id`, `so_tk`, `so_loai` (số loại tài khoản khác nhau). Sắp xếp `so_tk` giảm dần, rồi `customer_id` tăng dần.',
      tables: ['ACCOUNTS'],
      hint: '`COUNT(DISTINCT account_type)` và `HAVING COUNT(*) >= 4`.',
      solution: 'SELECT customer_id,\n       COUNT(*) AS so_tk,\n       COUNT(DISTINCT account_type) AS so_loai\nFROM ACCOUNTS\nGROUP BY customer_id\nHAVING COUNT(*) >= 4\nORDER BY so_tk DESC, customer_id;',
      explanation: 'Điều kiện trên số lượng tài khoản phải đặt ở HAVING vì nó dựa trên kết quả tổng hợp.',
      check: { mode: 'resultset', ordered: true },
    },
  ]),
  mistakes: [
    { title: 'Dùng hàm tổng hợp trong WHERE', wrong: 'SELECT customer_id, COUNT(*) FROM ACCOUNTS\nWHERE COUNT(*) >= 4\nGROUP BY customer_id;', right: 'SELECT customer_id, COUNT(*) AS so_tk FROM ACCOUNTS\nGROUP BY customer_id\nHAVING COUNT(*) >= 4;', explain: 'Lỗi `misuse of aggregate`. WHERE chạy trước khi nhóm nên chưa có COUNT.' },
    { title: 'SELECT cột không có trong GROUP BY', wrong: 'SELECT branch_id, account_no, SUM(balance) FROM ACCOUNTS GROUP BY branch_id;', right: 'SELECT branch_id, COUNT(*) AS so_tk, SUM(balance) AS tong FROM ACCOUNTS GROUP BY branch_id;', explain: 'Mỗi chi nhánh có nhiều account_no – SQLite chọn đại một giá trị, các hệ quản trị khác báo lỗi.' },
    { title: 'Lọc dòng bằng HAVING', wrong: "SELECT segment, COUNT(*) FROM CUSTOMERS GROUP BY segment HAVING segment <> 'MASS';", right: "SELECT segment, COUNT(*) AS so_kh FROM CUSTOMERS WHERE segment <> 'MASS' GROUP BY segment;", explain: 'Vẫn ra đúng kết quả nhưng phải nhóm toàn bộ dữ liệu rồi mới loại – kém hiệu quả. Điều kiện không chứa hàm tổng hợp nên đặt ở WHERE.' },
  ],
  quiz: quizzes(id, [
    { question: 'Điều kiện `SUM(balance) > 1000000000` đặt ở đâu?', options: ['WHERE', 'HAVING', 'ORDER BY', 'FROM'], answer: 1, explanation: 'Điều kiện trên hàm tổng hợp đặt ở HAVING.' },
    { question: 'Thứ tự xử lý logic đúng là:', options: ['SELECT → WHERE → GROUP BY', 'FROM → WHERE → GROUP BY → HAVING → SELECT', 'FROM → GROUP BY → WHERE → HAVING', 'WHERE → FROM → GROUP BY'], answer: 1, explanation: 'WHERE trước GROUP BY, HAVING sau.' },
    { question: '`GROUP BY region, segment` tạo ra nhóm cho:', options: ['Mỗi vùng', 'Mỗi phân khúc', 'Mỗi tổ hợp (vùng, phân khúc) có trong dữ liệu', 'Tất cả tổ hợp có thể'], answer: 2, explanation: 'Chỉ các tổ hợp thực sự xuất hiện.' },
    { question: 'Có `GROUP BY segment` và 5 phân khúc khác nhau, kết quả có bao nhiêu dòng (không có HAVING)?', options: ['1', '5', '1000', 'Không xác định'], answer: 1, explanation: 'Một dòng cho mỗi nhóm.' },
  ]),
  summary: [
    'GROUP BY tạo một dòng kết quả cho mỗi nhóm giá trị.',
    'Cột trong SELECT phải thuộc GROUP BY hoặc nằm trong hàm tổng hợp.',
    'WHERE lọc dòng trước khi nhóm; HAVING lọc nhóm sau khi tổng hợp.',
    'Có thể nhóm theo nhiều cột và theo biểu thức như tháng.',
  ],
  terms: [
    { term: 'GROUP BY', meaning: 'Mệnh đề nhóm dữ liệu.' },
    { term: 'HAVING', meaning: 'Mệnh đề lọc nhóm.' },
    { term: 'Dimension', meaning: 'Chiều phân tích (chi nhánh, phân khúc, tháng…).' },
    { term: 'Measure', meaning: 'Chỉ tiêu đo lường (số lượng, tổng tiền…).' },
  ],
}

export default lesson
