import type { Lesson } from '@/types'
import { C, CODE, H, L, P, T, exercises, quizzes } from './_helpers'

const id = 'ch16'

const lesson: Lesson = {
  id,
  objectives: [
    'Hiểu các thông tin chính trong hồ sơ khách hàng: CIF, loại khách hàng, phân khúc, trạng thái KYC.',
    'Lập báo cáo cơ cấu khách hàng theo phân khúc, chi nhánh, trạng thái.',
    'Tìm khách hàng cần cập nhật KYC và khách hàng thiếu thông tin.',
    'Phát hiện **hồ sơ khách hàng bị trùng** bằng GROUP BY … HAVING.',
  ],
  scenario: [
    'Bạn được giao hỗ trợ dự án "Làm sạch dữ liệu khách hàng" của chi nhánh. Ba câu hỏi đầu tiên: *Có bao nhiêu khách hàng mỗi phân khúc? Bao nhiêu hồ sơ KYC chưa được xác minh hoặc đã hết hạn? Có khách hàng nào bị mở trùng hồ sơ không?*',
    'Chương này không có cú pháp mới – bạn sẽ **vận dụng** SELECT, WHERE, hàm chuỗi, GROUP BY và JOIN đã học vào dữ liệu khách hàng của BANK_DEMO.',
  ],
  concepts: [
    H('Hồ sơ khách hàng (CIF)'),
    P('**CIF (Customer Information File)** là mã định danh duy nhất của một khách hàng trong ngân hàng. Một khách hàng có một CIF và có thể có nhiều tài khoản, nhiều khoản vay – tất cả đều liên kết về CIF đó.'),
    T(
      ['Cột trong CUSTOMERS', 'Ý nghĩa', 'Giá trị'],
      [
        ['customer_type', 'Loại khách hàng', 'INDIVIDUAL (cá nhân), CORPORATE (doanh nghiệp)'],
        ['segment', 'Phân khúc', 'MASS (đại chúng), AFFLUENT (khá giả), PRIORITY (ưu tiên), SME (doanh nghiệp nhỏ và vừa), CORPORATE'],
        ['kyc_status', 'Trạng thái định danh khách hàng', 'VERIFIED (đã xác minh), PENDING (đang chờ), EXPIRED (hết hạn), NULL (chưa có)'],
        ['status', 'Trạng thái quan hệ', 'ACTIVE, INACTIVE, CLOSED'],
        ['id_number_masked, phone_masked', 'Giấy tờ, điện thoại đã che', 'Chỉ lộ vài số cuối'],
      ],
    ),
    H('KYC là gì?'),
    P('**KYC (Know Your Customer – Định danh khách hàng)** là quy trình ngân hàng thu thập và xác minh thông tin, giấy tờ của khách hàng. Hồ sơ KYC hết hạn hoặc chưa xác minh thường cần được cập nhật.'),
    C('bank', 'Các trạng thái và quy tắc trong khóa học là **ví dụ đào tạo**. Yêu cầu KYC thực tế phụ thuộc quy định pháp luật và quy trình đã được phê duyệt của từng tổ chức.', 'Lưu ý'),
    H('Hồ sơ trùng'),
    P('Hồ sơ trùng xảy ra khi một người được mở CIF mới thay vì dùng CIF cũ. Dấu hiệu: **cùng họ tên (sau khi chuẩn hóa), cùng ngày sinh, cùng số giấy tờ** nhưng khác `customer_id`. Cách tìm: GROUP BY các cột này và `HAVING COUNT(*) > 1`.'),
    CODE("SELECT UPPER(TRIM(full_name)) AS ho_ten_chuan, date_of_birth, id_number_masked,\n       COUNT(*) AS so_ho_so\nFROM CUSTOMERS\nWHERE customer_type = 'INDIVIDUAL'\nGROUP BY ho_ten_chuan, date_of_birth, id_number_masked\nHAVING COUNT(*) > 1;", 'Tìm nhóm hồ sơ có dấu hiệu trùng'),
    H('Các bước làm việc với dữ liệu khách hàng'),
    L([
      'Khảo sát: đếm tổng, đếm theo từng trạng thái, đếm giá trị NULL.',
      'Chuẩn hóa khi so sánh: `UPPER(TRIM(...))`.',
      'Chỉ lấy cột cần thiết – hạn chế hiển thị dữ liệu cá nhân.',
      'Kết quả là **danh sách cần rà soát**, không tự động sửa hay xóa dữ liệu.',
    ]),
  ],
  syntax: {
    code: `-- Không có cú pháp mới. Mẫu truy vấn hay dùng:
SELECT cot_phan_loai, COUNT(*) AS so_luong
FROM CUSTOMERS
WHERE dieu_kien
GROUP BY cot_phan_loai
HAVING COUNT(*) > 1;`,
    parts: [
      { token: 'GROUP BY cot_phan_loai', explain: 'Cơ cấu theo phân khúc, trạng thái KYC, chi nhánh…' },
      { token: 'HAVING COUNT(*) > 1', explain: 'Tìm nhóm có nhiều hơn một hồ sơ – dấu hiệu trùng.' },
      { token: 'UPPER(TRIM(full_name))', explain: 'Chuẩn hóa tên trước khi so sánh (Chương 9).' },
    ],
    note: 'Ôn lại Chương 7 (IS NULL), Chương 9 (hàm chuỗi), Chương 13 (GROUP BY) và Chương 14 (JOIN).',
  },
  dialect: {
    sqlite: 'UPPER chỉ đổi chữ không dấu nên tên có dấu vẫn giữ nguyên chữ thường ở các ký tự có dấu. Vì hai hồ sơ trùng được chuẩn hóa cùng một cách nên phép so sánh vẫn đúng.',
    others: [
      { dbms: 'SQL Server / Oracle / PostgreSQL', note: 'UPPER xử lý được tiếng Việt có dấu. Có thể dùng thêm hàm bỏ dấu hoặc collation không phân biệt dấu để so khớp tên tốt hơn.' },
    ],
  },
  examples: [
    {
      title: 'Cơ cấu khách hàng theo phân khúc và loại',
      description: 'Báo cáo tổng quan danh mục khách hàng.',
      sql: 'SELECT customer_type, segment, COUNT(*) AS so_kh\nFROM CUSTOMERS\nGROUP BY customer_type, segment\nORDER BY customer_type, so_kh DESC;',
      explanation: 'Khách hàng cá nhân thuộc MASS/AFFLUENT/PRIORITY; doanh nghiệp thuộc SME/CORPORATE.',
    },
    {
      title: 'Tình trạng KYC của khách hàng đang hoạt động',
      description: 'Dùng COALESCE để hiển thị rõ nhóm chưa có KYC.',
      sql: "SELECT COALESCE(kyc_status, 'CHƯA CÓ') AS kyc,\n       COUNT(*) AS so_kh\nFROM CUSTOMERS\nWHERE status = 'ACTIVE'\nGROUP BY kyc\nORDER BY so_kh DESC;",
      explanation: 'Nhóm PENDING, EXPIRED và CHƯA CÓ là các khách hàng cần được liên hệ cập nhật hồ sơ.',
    },
    {
      title: 'Chi tiết các cặp hồ sơ trùng',
      description: 'Xem mã nhỏ nhất (hồ sơ gốc) và mã lớn nhất (hồ sơ mở sau) của từng nhóm.',
      sql: "SELECT UPPER(TRIM(full_name)) AS ho_ten_chuan, date_of_birth,\n       MIN(customer_id) AS ma_ho_so_goc,\n       MAX(customer_id) AS ma_ho_so_sau\nFROM CUSTOMERS\nWHERE customer_type = 'INDIVIDUAL'\nGROUP BY ho_ten_chuan, date_of_birth, id_number_masked\nHAVING COUNT(*) > 1\nORDER BY ma_ho_so_goc;",
      explanation: 'BANK_DEMO có 12 cặp hồ sơ trùng được tạo có chủ đích. Trong thực tế, danh sách này được chuyển cho bộ phận nghiệp vụ xác minh trước khi hợp nhất hồ sơ.',
    },
  ],
  guided: {
    intro: 'Lập danh sách khách hàng cần cập nhật thông tin liên lạc.',
    steps: [
      { instruction: 'Đếm khách hàng đang hoạt động thiếu email hoặc thiếu điện thoại.', sql: "SELECT SUM(CASE WHEN email IS NULL THEN 1 ELSE 0 END) AS thieu_email,\n       SUM(CASE WHEN phone_masked IS NULL THEN 1 ELSE 0 END) AS thieu_dien_thoai\nFROM CUSTOMERS\nWHERE status = 'ACTIVE';", explain: 'Bước khảo sát giúp ước lượng khối lượng công việc.' },
      { instruction: 'Ghép tên chi nhánh quản lý để phân công.', sql: "SELECT b.branch_name, COUNT(*) AS so_kh_thieu_lien_he\nFROM CUSTOMERS c\nJOIN BRANCHES b ON b.branch_id = c.branch_id\nWHERE c.status = 'ACTIVE'\n  AND (c.email IS NULL OR c.phone_masked IS NULL)\nGROUP BY b.branch_id, b.branch_name\nORDER BY so_kh_thieu_lien_he DESC;", explain: 'Mỗi chi nhánh nhận đúng số khách hàng của mình. Nhớ dấu ngoặc quanh điều kiện OR.' },
    ],
  },
  exercises: exercises(id, [
    {
      difficulty: 'basic',
      title: 'Khách hàng theo trạng thái KYC',
      prompt: 'Đếm số khách hàng theo `kyc_status` (kể cả nhóm NULL). Hiển thị `kyc_status`, `so_kh`.',
      tables: ['CUSTOMERS'],
      hint: 'GROUP BY kyc_status – NULL được gom thành một nhóm riêng.',
      solution: 'SELECT kyc_status, COUNT(*) AS so_kh\nFROM CUSTOMERS\nGROUP BY kyc_status;',
      explanation: 'GROUP BY coi mọi giá trị NULL là một nhóm. Nhóm này gồm khách hàng chưa có thông tin KYC.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'medium',
      title: 'Khách hàng đang giao dịch cần cập nhật KYC',
      prompt: "Lấy danh sách **không trùng** `customer_id`, `cif_no`, `kyc_status` của khách hàng `status = 'ACTIVE'`, có **ít nhất một tài khoản** `ACTIVE`, và KYC **khác** `'VERIFIED'` hoặc NULL.",
      tables: ['CUSTOMERS', 'ACCOUNTS'],
      hint: "JOIN ACCOUNTS; `SELECT DISTINCT`; điều kiện KYC đặt trong ngoặc: `(c.kyc_status <> 'VERIFIED' OR c.kyc_status IS NULL)`.",
      solution: "SELECT DISTINCT c.customer_id, c.cif_no, c.kyc_status\nFROM CUSTOMERS c\nJOIN ACCOUNTS a ON a.customer_id = c.customer_id\nWHERE c.status = 'ACTIVE'\n  AND a.status = 'ACTIVE'\n  AND (c.kyc_status <> 'VERIFIED' OR c.kyc_status IS NULL);",
      explanation: 'DISTINCT cần thiết vì khách hàng có nhiều tài khoản sẽ xuất hiện nhiều lần sau JOIN. Ghi rõ `c.status` và `a.status` vì hai bảng đều có cột status.',
      check: { mode: 'resultset' },
      banking: true,
    },
    {
      difficulty: 'challenge',
      title: 'Danh sách hồ sơ trùng cần xác minh',
      prompt: 'Với khách hàng cá nhân, tìm các nhóm có cùng `UPPER(TRIM(full_name))`, `date_of_birth`, `id_number_masked` và **nhiều hơn 1** hồ sơ. Hiển thị `ho_ten_chuan`, `date_of_birth`, `so_ho_so`, `ma_nho_nhat` (MIN customer_id), `ma_lon_nhat` (MAX customer_id).',
      tables: ['CUSTOMERS'],
      hint: 'GROUP BY ba cột (có thể dùng bí danh `ho_ten_chuan`), HAVING COUNT(*) > 1.',
      solution: "SELECT UPPER(TRIM(full_name)) AS ho_ten_chuan, date_of_birth,\n       COUNT(*) AS so_ho_so,\n       MIN(customer_id) AS ma_nho_nhat,\n       MAX(customer_id) AS ma_lon_nhat\nFROM CUSTOMERS\nWHERE customer_type = 'INDIVIDUAL'\nGROUP BY ho_ten_chuan, date_of_birth, id_number_masked\nHAVING COUNT(*) > 1;",
      explanation: 'Kết quả 12 nhóm, mỗi nhóm 2 hồ sơ. Đây chỉ là dấu hiệu nghi trùng – cần nghiệp vụ xác minh trước khi hợp nhất.',
      check: { mode: 'resultset' },
      banking: true,
    },
  ]),
  mistakes: [
    { title: 'Tìm trùng chỉ theo họ tên', wrong: 'SELECT full_name, COUNT(*) FROM CUSTOMERS GROUP BY full_name HAVING COUNT(*) > 1;', right: 'SELECT date_of_birth, id_number_masked, COUNT(*) AS so_ho_so\nFROM CUSTOMERS\nGROUP BY UPPER(TRIM(full_name)), date_of_birth, id_number_masked\nHAVING COUNT(*) > 1;', explain: 'Nhiều người khác nhau có thể trùng họ tên. Cần kết hợp thêm ngày sinh, số giấy tờ.' },
    { title: 'Quên nhóm KYC NULL', wrong: "SELECT * FROM CUSTOMERS WHERE kyc_status <> 'VERIFIED';", right: "SELECT customer_id, kyc_status FROM CUSTOMERS WHERE kyc_status <> 'VERIFIED' OR kyc_status IS NULL;", explain: 'Khách hàng chưa có KYC (NULL) mới là nhóm cần xử lý gấp nhất nhưng lại bị loại.' },
    { title: 'Tự ý xóa hồ sơ "trùng"', explain: 'SQL chỉ giúp phát hiện dấu hiệu. Việc hợp nhất/đóng hồ sơ phải theo quy trình nghiệp vụ và được phê duyệt.' },
  ],
  quiz: quizzes(id, [
    { question: 'CIF là gì?', options: ['Số tài khoản', 'Mã định danh duy nhất của khách hàng', 'Mã giao dịch', 'Mã chi nhánh'], answer: 1, explanation: 'Customer Information File.' },
    { question: 'KYC viết tắt của:', options: ['Keep Your Cash', 'Know Your Customer', 'Key Year Code', 'Know Your Credit'], answer: 1, explanation: 'Quy trình định danh khách hàng.' },
    { question: 'Điều kiện nào dùng để tìm nhóm hồ sơ trùng?', options: ['WHERE COUNT(*) > 1', 'HAVING COUNT(*) > 1', 'ORDER BY COUNT(*)', 'DISTINCT'], answer: 1, explanation: 'Lọc nhóm sau GROUP BY dùng HAVING.' },
    { question: 'Vì sao cần DISTINCT khi JOIN CUSTOMERS với ACCOUNTS để lấy danh sách khách hàng?', options: ['Để sắp xếp', 'Vì khách hàng có nhiều tài khoản sẽ bị lặp lại', 'Vì bắt buộc khi JOIN', 'Để bỏ NULL'], answer: 1, explanation: 'Quan hệ 1-n làm lặp dòng.' },
  ]),
  summary: [
    'CIF định danh khách hàng; một CIF có nhiều tài khoản, khoản vay.',
    'GROUP BY để xem cơ cấu khách hàng; nhớ nhóm NULL.',
    'Tìm hồ sơ trùng bằng GROUP BY nhiều cột đã chuẩn hóa + HAVING COUNT(*) > 1.',
    'Kết quả là danh sách cần rà soát, không phải lệnh sửa dữ liệu.',
  ],
  terms: [
    { term: 'CIF', meaning: 'Customer Information File – mã hồ sơ khách hàng.' },
    { term: 'KYC', meaning: 'Know Your Customer – định danh khách hàng.' },
    { term: 'Segment', meaning: 'Phân khúc khách hàng.' },
    { term: 'Duplicate record', meaning: 'Bản ghi trùng.' },
  ],
}

export default lesson
