import type { ChapterMeta, Level } from '@/types'

export const LEVELS: Level[] = [
  {
    id: 'L01',
    number: 1,
    title: 'Nền tảng cơ sở dữ liệu',
    subtitle: 'Database Foundation',
    goal: 'Hiểu dữ liệu, cơ sở dữ liệu và cách tổ chức dữ liệu ngân hàng.',
    durationHours: 6,
    color: 'sky',
    chapterIds: ['ch01', 'ch02', 'ch03', 'ch04', 'ch05'],
  },
  {
    id: 'L02',
    number: 2,
    title: 'SQL căn bản',
    subtitle: 'SQL Fundamentals',
    goal: 'Viết truy vấn SQL cơ bản để lấy, lọc, sắp xếp và xử lý dữ liệu.',
    durationHours: 10,
    color: 'emerald',
    chapterIds: ['ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11'],
  },
  {
    id: 'L03',
    number: 3,
    title: 'Tổng hợp và kết hợp bảng',
    subtitle: 'Data Analysis & Reporting',
    goal: 'Tổng hợp số liệu, kết hợp nhiều bảng và lập báo cáo đơn giản.',
    durationHours: 8,
    color: 'violet',
    chapterIds: ['ch12', 'ch13', 'ch14', 'ch15'],
  },
  {
    id: 'L04',
    number: 4,
    title: 'Thực hành dữ liệu ngân hàng',
    subtitle: 'Banking Data Practice',
    goal: 'Vận dụng toàn bộ kiến thức đã học vào các tình huống dữ liệu ngân hàng giả lập.',
    durationHours: 10,
    color: 'rose',
    chapterIds: ['ch16', 'ch17', 'ch18', 'ch19', 'ch20'],
  },
  {
    id: 'L05',
    number: 5,
    title: 'SQL nâng cao và làm việc an toàn với dữ liệu',
    subtitle: 'Advanced SQL & Safe Data Practice',
    goal: 'Viết truy vấn nhiều bước bằng truy vấn con, CTE, hàm cửa sổ; thay đổi dữ liệu an toàn bằng transaction; bảo mật dữ liệu và dùng AI hỗ trợ viết SQL có kiểm soát.',
    durationHours: 12,
    color: 'amber',
    chapterIds: ['ch21', 'ch22', 'ch23', 'ch24', 'ch25', 'ch26'],
  },
  {
    id: 'L06',
    number: 6,
    title: 'Làm báo cáo thực tế',
    subtitle: 'Real-world Reporting',
    goal: 'Từ yêu cầu nghiệp vụ đến báo cáo đúng: làm rõ chỉ tiêu, dùng đúng số liệu theo ngày, tự kiểm tra và đối chiếu số liệu trước khi gửi.',
    durationHours: 10,
    color: 'slate',
    chapterIds: ['ch27', 'ch28', 'ch29', 'ch30', 'ch31'],
  },
]

const c = (number: number, levelId: string, title: string, summary: string, durationMin: number, hasSqlPractice = true): ChapterMeta => ({
  id: `ch${String(number).padStart(2, '0')}`,
  number,
  levelId,
  title,
  summary,
  durationMin,
  hasSqlPractice,
})

export const CHAPTERS: ChapterMeta[] = [
  c(1, 'L01', 'Tổng quan dữ liệu và cơ sở dữ liệu', 'Dữ liệu là gì, database, DBMS, RDBMS, bảng – dòng – cột qua ví dụ ngân hàng.', 60),
  c(2, 'L01', 'Mô hình dữ liệu', 'Bản ghi, trường, khóa chính, khóa ngoại, quan hệ 1-1, 1-n, n-n và sơ đồ ERD.', 70),
  c(3, 'L01', 'SQL là gì', 'Vai trò của SQL, cách DBMS xử lý một câu truy vấn và các nhóm lệnh SQL.', 70),
  c(4, 'L01', 'Kiểu dữ liệu', 'INTEGER, REAL, TEXT, DATE/TIME, DECIMAL, BOOLEAN và cách chọn kiểu phù hợp.', 70),
  c(5, 'L01', 'Tạo và quản lý bảng', 'CREATE/ALTER/DROP TABLE và các ràng buộc PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, DEFAULT, CHECK.', 90),
  c(6, 'L02', 'SELECT – lấy dữ liệu', 'Chọn cột, SELECT *, đặt bí danh với AS, loại trùng với DISTINCT.', 90),
  c(7, 'L02', 'WHERE – lọc dữ liệu', 'So sánh, AND, OR, NOT, IN, BETWEEN, LIKE, IS NULL.', 110),
  c(8, 'L02', 'ORDER BY và giới hạn kết quả', 'Sắp xếp ASC/DESC, LIMIT, OFFSET và khác biệt cú pháp giữa các hệ quản trị.', 90),
  c(9, 'L02', 'Hàm xử lý chuỗi', 'Nối chuỗi, UPPER, LOWER, TRIM, LENGTH, SUBSTR, REPLACE.', 100),
  c(10, 'L02', 'Ngày và giờ', 'DATE, DATETIME, STRFTIME, JULIANDAY và lọc theo khoảng thời gian.', 110),
  c(11, 'L02', 'CASE WHEN và NULL', 'Phân loại bằng CASE WHEN, xử lý dữ liệu thiếu với COALESCE, NULLIF.', 100),
  c(12, 'L03', 'Hàm tổng hợp', 'COUNT, SUM, AVG, MIN, MAX và cách chúng xử lý NULL.', 100),
  c(13, 'L03', 'GROUP BY và HAVING', 'Tổng hợp theo chi nhánh, phân khúc, loại tài khoản; lọc nhóm với HAVING.', 120),
  c(14, 'L03', 'JOIN – kết hợp bảng', 'INNER JOIN, LEFT JOIN, CROSS JOIN và cách tránh nhân bản dữ liệu.', 140),
  c(15, 'L03', 'Toán tử tập hợp', 'UNION, UNION ALL, INTERSECT, EXCEPT và điều kiện tương thích.', 110),
  c(16, 'L04', 'Dữ liệu khách hàng (CIF/KYC)', 'Hồ sơ khách hàng, phân khúc, trạng thái KYC, dữ liệu thiếu và hồ sơ trùng.', 110),
  c(17, 'L04', 'Tài khoản và số dư', 'Tài khoản thanh toán/tiết kiệm, trạng thái, số dư theo khách hàng và chi nhánh.', 110),
  c(18, 'L04', 'Giao dịch', 'Ghi nợ/ghi có, kênh, trạng thái, giao dịch đảo và dòng tiền ròng.', 120),
  c(19, 'L04', 'Khoản vay và trả nợ', 'Dư nợ, kỳ hạn, ngày đến hạn, DPD và phân loại tình trạng khoản vay (minh họa).', 120),
  c(20, 'L04', 'Báo cáo kiểm soát và đối soát', 'Giao dịch giá trị lớn, mẫu bất thường minh họa, đối chiếu dữ liệu.', 110),
  c(21, 'L05', 'Truy vấn con (Subquery)', 'Truy vấn lồng trong WHERE, FROM, SELECT; IN, EXISTS và bẫy NOT IN với NULL.', 120),
  c(22, 'L05', 'CTE – mệnh đề WITH', 'Chia truy vấn phức tạp thành các bước có tên, nhiều CTE và CTE đệ quy tạo lịch tháng.', 110),
  c(23, 'L05', 'Hàm cửa sổ (Window functions)', 'OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG và lũy kế bằng SUM OVER.', 130),
  c(24, 'L05', 'Bảo mật dữ liệu', 'Dữ liệu nhạy cảm, quyền tối thiểu, VIEW và che dữ liệu, SQL injection và truy vấn có tham số.', 100),
  c(25, 'L05', 'Thêm, sửa, xóa dữ liệu và transaction', 'INSERT, UPDATE, DELETE an toàn; BEGIN, COMMIT, ROLLBACK và bốn tính chất ACID qua ví dụ chuyển khoản.', 110),
  c(26, 'L05', 'Dùng AI hỗ trợ viết SQL an toàn', 'Mô tả yêu cầu cho AI, thông tin được và không được chia sẻ, kiểm tra và đối chiếu câu SQL do AI viết.', 100),
  c(27, 'L06', 'Từ yêu cầu nghiệp vụ đến câu truy vấn', 'Năm câu hỏi làm rõ yêu cầu, viết định nghĩa chỉ tiêu, ghi giả định, khám phá dữ liệu và tách câu lệnh thành các bước.', 100),
  c(28, 'L06', 'Dữ liệu theo ngày: số dư cuối kỳ và bình quân', 'Số liệu thời điểm và thời kỳ, bảng số dư theo ngày (snapshot), số dư cuối kỳ, số dư bình quân và tăng trưởng so với tháng trước.', 120),
  c(29, 'L06', 'Tự kiểm tra và đối chiếu số liệu', 'Năm bước tự kiểm tra, phát hiện JOIN nhân bản dòng, tìm khóa trùng, đối chiếu với số đã báo cáo và giải trình chênh lệch.', 120),
  c(30, 'L06', 'Đọc hiểu, sửa và tăng tốc script có sẵn', 'Đọc script theo thứ tự thực hiện, đổi kỳ báo cáo, năm lỗi hay gặp, index và EXPLAIN QUERY PLAN.', 110),
  c(31, 'L06', 'Case study: báo cáo huy động và cho vay tháng 12', 'Đi trọn quy trình một báo cáo thật: định nghĩa, câu lệnh theo từng chỉ tiêu, tự kiểm tra, đối chiếu và trình bày cho lãnh đạo.', 130),
]

/** Con số tổng quan hiển thị trên giao diện – luôn tính từ outline, không gõ cố định. */
export const COURSE_STATS = {
  levels: LEVELS.length,
  chapters: CHAPTERS.length,
  hours: LEVELS.reduce((s, l) => s + l.durationHours, 0),
}

export const chapterById = (id: string) => CHAPTERS.find((ch) => ch.id === id)
export const levelById = (id: string) => LEVELS.find((l) => l.id === id)
export const chaptersOfLevel = (levelId: string) => CHAPTERS.filter((ch) => ch.levelId === levelId)
export const adjacentChapters = (id: string) => {
  const i = CHAPTERS.findIndex((ch) => ch.id === id)
  return { prev: i > 0 ? CHAPTERS[i - 1] : undefined, next: i >= 0 && i < CHAPTERS.length - 1 ? CHAPTERS[i + 1] : undefined }
}
export const formatDuration = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  return h ? (m ? `${h} giờ ${m} phút` : `${h} giờ`) : `${m} phút`
}
