import type { Lesson } from '@/types'
import { C, CODE, H, P, T, exercises, quizzes } from './_helpers'

const id = 'ch12'

const lesson: Lesson = {
  id,
  objectives: [
    'Dùng các hàm tổng hợp `COUNT`, `SUM`, `AVG`, `MIN`, `MAX` để tính chỉ tiêu.',
    'Phân biệt `COUNT(*)`, `COUNT(cot)` và `COUNT(DISTINCT cot)`.',
    'Hiểu cách hàm tổng hợp **bỏ qua NULL** và ảnh hưởng tới số trung bình.',
    'Kết hợp hàm tổng hợp với WHERE và CASE để tính nhiều chỉ tiêu trong một câu.',
  ],
  scenario: [
    'Giám đốc khối Bán lẻ hỏi nhanh trong cuộc họp: "Hiện ta có bao nhiêu tài khoản VND đang hoạt động, tổng số dư bao nhiêu, số dư trung bình mỗi tài khoản là bao nhiêu?"',
    'Thay vì xuất cả nghìn dòng ra Excel rồi cộng, bạn chỉ cần một câu SQL với **hàm tổng hợp (aggregate function)** – gom nhiều dòng thành một con số.',
  ],
  concepts: [
    H('Năm hàm tổng hợp cơ bản'),
    T(
      ['Hàm', 'Ý nghĩa', 'Ví dụ'],
      [
        ['COUNT(*)', 'Đếm số dòng', 'Số tài khoản'],
        ['COUNT(cot)', 'Đếm số dòng mà cột **khác NULL**', 'Số khách hàng có email'],
        ['COUNT(DISTINCT cot)', 'Đếm số giá trị khác nhau', 'Số tỉnh/thành có khách hàng'],
        ['SUM(cot)', 'Tổng', 'Tổng số dư'],
        ['AVG(cot)', 'Trung bình cộng (các giá trị khác NULL)', 'Thu nhập trung bình'],
        ['MIN(cot) / MAX(cot)', 'Nhỏ nhất / lớn nhất (số, chuỗi, ngày)', 'Ngày mở tài khoản sớm nhất'],
      ],
    ),
    CODE("SELECT COUNT(*)                     AS so_tai_khoan,\n       SUM(balance)                 AS tong_so_du,\n       ROUND(AVG(balance), 0)       AS so_du_tb,\n       MIN(open_date)               AS mo_som_nhat,\n       MAX(open_date)               AS mo_gan_nhat\nFROM ACCOUNTS\nWHERE status = 'ACTIVE' AND currency = 'VND';", 'Trả lời câu hỏi của Giám đốc'),
    H('Hàm tổng hợp và NULL'),
    P('Tất cả hàm tổng hợp (trừ `COUNT(*)`) đều **bỏ qua NULL**. Ví dụ với thu nhập tháng `[10, 20, NULL]`: `AVG` = (10+20)/2 = 15, không phải (10+20+0)/3 = 10. `SUM` của toàn NULL là NULL, không phải 0.'),
    C('warning', 'Muốn "coi NULL là 0" thì phải viết rõ `AVG(COALESCE(monthly_income, 0))` – nhưng hãy cân nhắc ý nghĩa nghiệp vụ: thu nhập *chưa khai báo* không có nghĩa là thu nhập *bằng 0*.', 'NULL không phải số 0'),
    H('Tổng hợp có điều kiện'),
    P('Kết hợp `CASE` bên trong hàm tổng hợp để tính nhiều chỉ tiêu cùng lúc mà không cần nhiều câu lệnh:'),
    CODE("SELECT COUNT(*) AS tong_so_kv,\n       SUM(CASE WHEN status = 'OVERDUE' THEN 1 ELSE 0 END) AS so_kv_qua_han,\n       SUM(CASE WHEN status = 'OVERDUE' THEN outstanding_balance ELSE 0 END) AS du_no_qua_han\nFROM LOANS;", 'Đếm và cộng có điều kiện'),
    C('bank', 'Các chỉ số trong khóa học (ví dụ tỷ lệ dư nợ quá hạn) chỉ là ví dụ đào tạo. Cách tính chính thức phụ thuộc quy định nội bộ đã được phê duyệt của từng tổ chức.', 'Lưu ý về chỉ số'),
  ],
  syntax: {
    code: `SELECT COUNT(*), COUNT(cot), COUNT(DISTINCT cot),
       SUM(cot), AVG(cot), MIN(cot), MAX(cot),
       SUM(CASE WHEN dieu_kien THEN gia_tri ELSE 0 END)
FROM ten_bang
WHERE dieu_kien_loc;`,
    parts: [
      { token: 'COUNT(*)', explain: 'Đếm mọi dòng, kể cả dòng có NULL.' },
      { token: 'COUNT(DISTINCT cot)', explain: 'Đếm số giá trị khác nhau (không tính NULL).' },
      { token: 'SUM / AVG', explain: 'Chỉ dùng cho số; bỏ qua NULL.' },
      { token: 'MIN / MAX', explain: 'Dùng cho số, chuỗi, ngày.' },
      { token: 'WHERE', explain: 'Lọc dòng **trước khi** tổng hợp.' },
    ],
    note: 'Khi không có GROUP BY, toàn bộ các dòng sau WHERE được gom thành **một** nhóm → kết quả có 1 dòng.',
  },
  dialect: {
    sqlite: 'AVG luôn trả về số thực. Có thêm `TOTAL(cot)` – giống SUM nhưng trả về 0.0 thay vì NULL khi không có dữ liệu. `GROUP_CONCAT(cot, \', \')` nối chuỗi các giá trị.',
    others: [
      { dbms: 'SQL Server', note: '`AVG` trên cột số nguyên trả về **số nguyên** (bị cắt phần lẻ) – cần `AVG(CAST(x AS DECIMAL(18,2)))`. Nối chuỗi dùng `STRING_AGG`.' },
      { dbms: 'Oracle', note: 'Nối chuỗi dùng `LISTAGG(cot, \', \') WITHIN GROUP (ORDER BY ...)`.' },
      { dbms: 'PostgreSQL', note: '`STRING_AGG(cot, \', \')`; có `COUNT(*) FILTER (WHERE ...)` cho tổng hợp có điều kiện.' },
    ],
  },
  examples: [
    {
      title: 'Ba cách đếm khác nhau',
      description: 'So sánh COUNT(*), COUNT(email), COUNT(DISTINCT city) trên bảng CUSTOMERS.',
      sql: 'SELECT COUNT(*)             AS tong_kh,\n       COUNT(email)         AS kh_co_email,\n       COUNT(DISTINCT city) AS so_tinh_thanh\nFROM CUSTOMERS;',
      explanation: 'Tổng 1.000 khách hàng, nhưng số có email ít hơn vì COUNT(email) bỏ qua NULL. COUNT(DISTINCT city) cho số tỉnh/thành khác nhau.',
    },
    {
      title: 'Trung bình có và không tính NULL',
      description: 'Thu nhập trung bình của khách hàng cá nhân theo hai cách.',
      sql: "SELECT ROUND(AVG(monthly_income), 0)              AS tb_bo_qua_null,\n       ROUND(AVG(COALESCE(monthly_income, 0)), 0) AS tb_null_bang_0,\n       COUNT(*) - COUNT(monthly_income)           AS so_kh_thieu_thu_nhap\nFROM CUSTOMERS\nWHERE customer_type = 'INDIVIDUAL';",
      explanation: 'Hai con số trung bình khác nhau đáng kể. Cách đầu phản ánh đúng hơn "thu nhập trung bình của những người đã khai báo".',
    },
    {
      title: 'Giao dịch thành công của năm 2025',
      description: 'Tổng hợp nhiều chỉ tiêu dòng tiền.',
      sql: "SELECT COUNT(*) AS so_gd,\n       SUM(CASE WHEN txn_type = 'CREDIT' THEN amount ELSE 0 END) AS tong_tien_vao,\n       SUM(CASE WHEN txn_type = 'DEBIT'  THEN amount ELSE 0 END) AS tong_tien_ra,\n       MAX(amount) AS gd_lon_nhat\nFROM TRANSACTIONS\nWHERE status = 'SUCCESS';",
      explanation: 'Một câu lệnh cho cả tổng tiền vào (ghi có – CREDIT) và tiền ra (ghi nợ – DEBIT). Lưu ý dữ liệu có cả VND và USD; báo cáo thật cần tách theo loại tiền.',
    },
  ],
  guided: {
    intro: 'Tính chỉ tiêu danh mục cho vay (minh họa).',
    steps: [
      { instruction: 'Đếm số khoản vay và tổng dư nợ hiện tại.', sql: 'SELECT COUNT(*) AS so_kv, SUM(outstanding_balance) AS tong_du_no\nFROM LOANS;', explain: 'Khoản vay đã tất toán có dư nợ 0, chờ giải ngân cũng 0.' },
      { instruction: 'Đếm riêng khoản vay quá hạn và dư nợ của chúng.', sql: "SELECT SUM(CASE WHEN status = 'OVERDUE' THEN 1 ELSE 0 END) AS so_kv_qua_han,\n       SUM(CASE WHEN status = 'OVERDUE' THEN outstanding_balance ELSE 0 END) AS du_no_qua_han\nFROM LOANS;", explain: 'CASE trả về 1/0 → SUM đếm số dòng thỏa điều kiện.' },
      { instruction: 'Tính tỷ lệ dư nợ quá hạn trên tổng dư nợ (%).', sql: "SELECT ROUND(100.0 * SUM(CASE WHEN status = 'OVERDUE' THEN outstanding_balance ELSE 0 END)\n       / NULLIF(SUM(outstanding_balance), 0), 2) AS ty_le_qua_han_pct\nFROM LOANS;", explain: 'Đây là tỷ lệ minh họa trên dữ liệu giả lập, không phải chỉ tiêu chính thức.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Tổng quan chi nhánh',
      prompt: "Đếm tổng số chi nhánh (`tong_cn`) và số chi nhánh đang hoạt động (`cn_hoat_dong`, status = 'ACTIVE') trong một câu lệnh.",
      tables: ['BRANCHES'],
      hint: "`COUNT(*)` và `SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END)`.",
      solution: "SELECT COUNT(*) AS tong_cn,\n       SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) AS cn_hoat_dong\nFROM BRANCHES;",
      explanation: '20 chi nhánh, trong đó 19 đang hoạt động (chi nhánh Phú Quốc đã đóng).',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'medium',
      title: 'Số dư tài khoản tiết kiệm',
      prompt: "Với tài khoản `SAVINGS`, tiền tệ `VND`, đang `ACTIVE`: tính `so_tk` (số tài khoản), `tong` (tổng số dư), `tb` (số dư trung bình, làm tròn 0 chữ số), `lon_nhat` (số dư lớn nhất).",
      tables: ['ACCOUNTS'],
      hint: 'COUNT, SUM, ROUND(AVG(...), 0), MAX trong cùng câu SELECT.',
      solution: "SELECT COUNT(*) AS so_tk,\n       SUM(balance) AS tong,\n       ROUND(AVG(balance), 0) AS tb,\n       MAX(balance) AS lon_nhat\nFROM ACCOUNTS\nWHERE account_type = 'SAVINGS' AND currency = 'VND' AND status = 'ACTIVE';",
      explanation: 'WHERE lọc trước, hàm tổng hợp tính trên phần còn lại và trả về đúng 1 dòng.',
      check: { mode: 'resultset' },
    },
    {
      difficulty: 'challenge',
      title: 'Chất lượng dữ liệu khách hàng',
      prompt: 'Trong một câu lệnh, tính: `tong_kh` (tổng khách hàng), `thieu_email` (số khách hàng không có email), `thieu_ngay_sinh_ca_nhan` (số khách hàng **cá nhân** không có ngày sinh), `so_phan_khuc` (số phân khúc khác nhau).',
      tables: ['CUSTOMERS'],
      hint: "`COUNT(*) - COUNT(email)`; với ngày sinh: `SUM(CASE WHEN customer_type = 'INDIVIDUAL' AND date_of_birth IS NULL THEN 1 ELSE 0 END)`.",
      solution: "SELECT COUNT(*) AS tong_kh,\n       COUNT(*) - COUNT(email) AS thieu_email,\n       SUM(CASE WHEN customer_type = 'INDIVIDUAL' AND date_of_birth IS NULL THEN 1 ELSE 0 END) AS thieu_ngay_sinh_ca_nhan,\n       COUNT(DISTINCT segment) AS so_phan_khuc\nFROM CUSTOMERS;",
      explanation: 'Đây là kiểu truy vấn "hồ sơ dữ liệu" (data profiling) thường dùng để đánh giá chất lượng dữ liệu trước khi lập báo cáo.',
      check: { mode: 'resultset' },
    },
  ]),
  mistakes: [
    { title: 'Trộn cột thường với hàm tổng hợp', wrong: 'SELECT account_no, SUM(balance) FROM ACCOUNTS;', right: 'SELECT COUNT(*) AS so_tk, SUM(balance) AS tong FROM ACCOUNTS;', explain: 'SQLite vẫn chạy và trả về một `account_no` bất kỳ – kết quả gây hiểu nhầm. Hệ quản trị khác báo lỗi. Muốn tổng theo từng nhóm, dùng GROUP BY (Chương 13).' },
    { title: 'Dùng COUNT(cot) khi muốn đếm mọi dòng', wrong: 'SELECT COUNT(email) AS tong_kh FROM CUSTOMERS;', right: 'SELECT COUNT(*) AS tong_kh FROM CUSTOMERS;', explain: 'COUNT(email) bỏ qua khách hàng không có email → đếm thiếu.' },
    { title: 'Cộng số dư khác loại tiền', wrong: 'SELECT SUM(balance) FROM ACCOUNTS; -- trộn VND và USD', right: "SELECT currency, SUM(balance) AS tong FROM ACCOUNTS GROUP BY currency;", explain: 'Tổng VND + USD không có ý nghĩa. Tách theo tiền tệ hoặc quy đổi theo tỷ giá.' },
  ],
  quiz: quizzes(id, [
    { question: 'Với giá trị [100, NULL, 300], `AVG` trả về:', options: ['133.3', '200', 'NULL', '400'], answer: 1, explanation: 'AVG bỏ qua NULL: (100+300)/2.' },
    { question: '`COUNT(*)` khác `COUNT(email)` ở chỗ:', options: ['Không khác', 'COUNT(*) đếm cả dòng có email NULL', 'COUNT(email) nhanh hơn', 'COUNT(*) bỏ qua NULL'], answer: 1, explanation: 'COUNT(cot) chỉ đếm giá trị khác NULL.' },
    { question: 'Hàm nào dùng được cho cột ngày?', options: ['SUM', 'AVG', 'MIN/MAX', 'Không hàm nào'], answer: 2, explanation: 'MIN/MAX so sánh được ngày dạng ISO.' },
    { question: 'Không có GROUP BY, câu SELECT chỉ có hàm tổng hợp trả về bao nhiêu dòng?', options: ['0', '1', 'Bằng số dòng của bảng', 'Tùy dữ liệu'], answer: 1, explanation: 'Toàn bộ dữ liệu là một nhóm.' },
  ]),
  summary: [
    'COUNT, SUM, AVG, MIN, MAX gom nhiều dòng thành một giá trị.',
    'COUNT(*) đếm dòng; COUNT(cot) bỏ qua NULL; COUNT(DISTINCT) đếm giá trị khác nhau.',
    'Hàm tổng hợp bỏ qua NULL – cân nhắc ý nghĩa trước khi COALESCE về 0.',
    'SUM(CASE WHEN …) tính nhiều chỉ tiêu có điều kiện trong một câu.',
  ],
  terms: [
    { term: 'Aggregate function', meaning: 'Hàm tổng hợp.' },
    { term: 'Data profiling', meaning: 'Khảo sát đặc điểm và chất lượng dữ liệu.' },
    { term: 'Conditional aggregation', meaning: 'Tổng hợp có điều kiện với CASE.' },
    { term: 'CREDIT / DEBIT', meaning: 'Ghi có (tiền vào) / ghi nợ (tiền ra) tài khoản.' },
  ],
}

export default lesson
