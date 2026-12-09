import type { LevelTest, QuizQuestion } from '@/types'

const q = (id: string, question: string, options: string[], answer: number, explanation: string): QuizQuestion => ({ id, question, options, answer, explanation })

export const LEVEL_TESTS: LevelTest[] = [
  {
    levelId: 'L01',
    passScore: 70,
    extraQuestions: [
      q('L01-x1', 'Trong BANK_DEMO, vì sao bảng ACCOUNTS có cột `customer_id`?', ['Để sắp xếp tài khoản', 'Là khóa ngoại liên kết mỗi tài khoản với một khách hàng', 'Để đếm số khách hàng', 'Vì SQLite bắt buộc mọi bảng có cột này'], 1, '`ACCOUNTS.customer_id` tham chiếu `CUSTOMERS.customer_id` – tạo quan hệ 1 khách hàng có nhiều tài khoản.'),
      q('L01-x2', 'Quan hệ giữa LOANS và REPAYMENTS là:', ['1-1', '1-n: một khoản vay có nhiều kỳ trả nợ', 'n-n', 'Không có quan hệ'], 1, 'Mỗi dòng REPAYMENTS có `loan_id` trỏ về một khoản vay; một khoản vay có nhiều kỳ.'),
      q('L01-x3', 'Kiểu dữ liệu phù hợp nhất để lưu số tiền trong hệ quản trị như PostgreSQL/SQL Server là:', ['FLOAT', 'DECIMAL/NUMERIC với số chữ số thập phân cố định', 'TEXT', 'BOOLEAN'], 1, 'DECIMAL/NUMERIC lưu chính xác, tránh sai số làm tròn của số thực dấu phẩy động.'),
      q('L01-x4', 'Ràng buộc nào đảm bảo `TRANSACTIONS.amount` luôn dương?', ['UNIQUE', 'DEFAULT', 'CHECK (amount > 0)', 'NOT NULL'], 2, 'CHECK kiểm tra một điều kiện mỗi khi thêm/sửa dữ liệu.'),
      q('L01-x5', 'SQL thuộc nhóm lệnh nào khi dùng CREATE TABLE?', ['DML', 'DDL', 'DCL', 'TCL'], 1, 'CREATE/ALTER/DROP định nghĩa cấu trúc → DDL.'),
      q('L01-x6', 'Một RDBMS khác một bảng tính Excel chủ yếu ở điểm nào?', ['Có màu sắc đẹp hơn', 'Có ràng buộc, quan hệ giữa bảng, nhiều người truy cập đồng thời an toàn và ngôn ngữ truy vấn SQL', 'Không lưu được số', 'Chỉ chạy trên máy chủ ngân hàng'], 1, 'RDBMS quản lý toàn vẹn dữ liệu, quan hệ, phân quyền và truy cập đồng thời.'),
    ],
  },
  {
    levelId: 'L02',
    passScore: 70,
    extraQuestions: [
      q('L02-x1', 'Câu nào lấy khách hàng **chưa có** email?', ['WHERE email = NULL', "WHERE email = ''", 'WHERE email IS NULL', 'WHERE NOT email'], 2, 'So sánh với NULL bằng `=` luôn cho kết quả "không biết"; phải dùng IS NULL.'),
      q('L02-x2', "`WHERE txn_time BETWEEN '2025-03-01' AND '2025-03-31'` có bỏ sót giao dịch nào không (txn_time dạng 'YYYY-MM-DD HH:MM:SS')?", ['Không bỏ sót', "Bỏ sót giao dịch trong ngày 31/03 sau 00:00:00", 'Bỏ sót ngày 01/03', 'Lỗi cú pháp'], 1, "'2025-03-31 10:00:00' lớn hơn '2025-03-31' khi so sánh chuỗi. Nên dùng `txn_time >= '2025-03-01' AND txn_time < '2025-04-01'`."),
      q('L02-x3', 'Thứ tự đúng của các mệnh đề là:', ['SELECT – WHERE – FROM – ORDER BY', 'SELECT – FROM – WHERE – ORDER BY – LIMIT', 'FROM – SELECT – LIMIT – WHERE', 'SELECT – FROM – ORDER BY – WHERE'], 1, 'Viết theo thứ tự SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.'),
      q('L02-x4', "Kết quả của `COALESCE(NULL, NULL, 'N/A')` là:", ['NULL', "'N/A'", 'Lỗi', '0'], 1, 'COALESCE trả về giá trị khác NULL đầu tiên.'),
      q('L02-x5', 'Để chuẩn hóa họ tên có khoảng trắng thừa hai đầu, dùng hàm:', ['UPPER', 'TRIM', 'LENGTH', 'SUBSTR'], 1, 'TRIM bỏ khoảng trắng ở đầu và cuối chuỗi.'),
      q('L02-x6', 'Trong SQL Server, cách lấy 10 dòng đầu tương đương `LIMIT 10` là:', ['SELECT TOP 10 …', 'SELECT … ROWNUM 10', 'SELECT FIRST 10', 'Không có cách'], 0, 'SQL Server dùng TOP hoặc OFFSET … FETCH NEXT … ROWS ONLY.'),
    ],
  },
  {
    levelId: 'L03',
    passScore: 70,
    extraQuestions: [
      q('L03-x1', 'Muốn đếm số khách hàng của từng chi nhánh, **kể cả chi nhánh 0 khách hàng**, cần:', ['INNER JOIN + COUNT(*)', 'BRANCHES LEFT JOIN CUSTOMERS + COUNT(c.customer_id)', 'CUSTOMERS LEFT JOIN BRANCHES', 'CROSS JOIN'], 1, 'LEFT JOIN từ BRANCHES giữ chi nhánh không khớp; COUNT(cột bên phải) bỏ qua NULL nên ra 0.'),
      q('L03-x2', 'Sau khi JOIN CUSTOMERS với ACCOUNTS, `COUNT(*)` đếm được gì?', ['Số khách hàng', 'Số cặp khách hàng–tài khoản (≈ số tài khoản)', 'Số chi nhánh', 'Luôn bằng 1000'], 1, 'Mỗi khách hàng lặp lại theo số tài khoản. Muốn đếm khách hàng dùng COUNT(DISTINCT c.customer_id).'),
      q('L03-x3', 'Lọc nhóm có tổng số dư > 1 tỷ đặt ở đâu?', ['WHERE SUM(balance) > 1e9', 'HAVING SUM(balance) > 1000000000', 'ORDER BY', 'GROUP BY SUM(balance)'], 1, 'Điều kiện trên hàm tổng hợp phải đặt trong HAVING.'),
      q('L03-x4', 'UNION khác UNION ALL ở điểm:', ['UNION giữ dòng trùng', 'UNION loại dòng trùng, UNION ALL giữ nguyên (nhanh hơn)', 'Không khác', 'UNION ALL chỉ dùng cho 2 bảng'], 1, 'UNION phải so sánh để loại trùng nên tốn chi phí hơn.'),
      q('L03-x5', '`CUSTOMERS c LEFT JOIN ACCOUNTS a ON a.customer_id = c.customer_id WHERE a.account_id IS NULL` tìm:', ['Khách hàng có tài khoản', 'Khách hàng chưa có tài khoản nào', 'Tài khoản không có khách hàng', 'Lỗi cú pháp'], 1, 'LEFT JOIN giữ mọi khách hàng; dòng không có tài khoản khớp có a.account_id là NULL.'),
      q('L03-x6', '`AVG(monthly_income)` xử lý NULL thế nào?', ['Coi NULL là 0', 'Bỏ qua các dòng NULL', 'Báo lỗi', 'Trả về NULL nếu có bất kỳ NULL nào'], 1, 'Các hàm tổng hợp (trừ COUNT(*)) bỏ qua NULL.'),
    ],
  },
  {
    levelId: 'L04',
    passScore: 70,
    extraQuestions: [
      q('L04-x1', 'Hồ sơ khách hàng có thể bị trùng được phát hiện bằng cách:', ['GROUP BY họ tên, ngày sinh, số giấy tờ HAVING COUNT(*) > 1', 'ORDER BY customer_id', 'DELETE các dòng giống nhau', 'Dùng LIMIT'], 0, 'Nhóm theo bộ thuộc tính định danh rồi lọc nhóm có nhiều hơn 1 dòng.'),
      q('L04-x2', "Dòng tiền ròng của tài khoản = ?", ['Tổng DEBIT', 'Tổng CREDIT − tổng DEBIT (giao dịch thành công)', 'Tổng amount mọi trạng thái', 'Số dư hiện tại'], 1, 'Chỉ tính giao dịch SUCCESS; tiền vào trừ tiền ra.'),
      q('L04-x3', 'Khi tính tổng giá trị giao dịch, vì sao loại giao dịch REVERSED và giao dịch đảo?', ['Vì chúng là dữ liệu lỗi cần xóa', 'Vì giao dịch đảo triệt tiêu giao dịch gốc; tính cả hai sẽ phóng đại số liệu', 'Vì SQLite không đọc được', 'Không cần loại'], 1, 'Đảo giao dịch hủy tác động của giao dịch gốc.'),
      q('L04-x4', 'DPD của khoản vay có next_due_date = 2025-12-01, ngày tham chiếu 2025-12-31 là:', ['0', '30', '31', '1'], 1, "JULIANDAY('2025-12-31') − JULIANDAY('2025-12-01') = 30."),
      q('L04-x5', 'Các nhóm DPD (01-30, 31-90, …) trong khóa học là:', ['Quy định pháp lý bắt buộc', 'Ví dụ đào tạo; tiêu chí thực tế theo quy định và chính sách được phê duyệt của tổ chức', 'Chuẩn quốc tế duy nhất', 'Do SQLite quy định'], 1, 'Khóa học chỉ minh họa cách viết SQL.'),
      q('L04-x6', 'Đối soát (reconciliation) trong báo cáo kiểm soát là:', ['Xóa chênh lệch', 'So khớp số liệu giữa hai nguồn để tìm chênh lệch', 'Sắp xếp dữ liệu', 'Sao lưu dữ liệu'], 1, 'Ví dụ: so tổng trả nợ theo REPAYMENTS với biến động dư nợ.'),
    ],
  },
  {
    levelId: 'L05',
    passScore: 70,
    extraQuestions: [
      q('L05-x1', 'Muốn tìm khách hàng **chưa có** khoản vay, cách an toàn nhất khi cột so sánh có thể chứa NULL là:', ['WHERE customer_id NOT IN (SELECT customer_id FROM LOANS)', 'WHERE NOT EXISTS (SELECT 1 FROM LOANS l WHERE l.customer_id = c.customer_id)', 'WHERE customer_id <> (SELECT customer_id FROM LOANS)', 'LEFT JOIN LOANS rồi COUNT(*)'], 1, 'NOT EXISTS không bị ảnh hưởng bởi NULL; NOT IN gặp NULL sẽ trả về rỗng.'),
      q('L05-x2', 'Báo cáo theo chi nhánh cần cả tổng số dư (ACCOUNTS) và tổng dư nợ (LOANS). Cách viết đúng là:', ['JOIN cả ba bảng rồi SUM hai cột', 'Tổng hợp ACCOUNTS và LOANS riêng trong hai CTE theo branch_id, rồi LEFT JOIN vào BRANCHES', 'Dùng UNION ALL', 'Chỉ cần GROUP BY branch_id trên CUSTOMERS'], 1, 'Tổng hợp riêng từng bảng con tránh nhân bản số liệu (fan-out).'),
      q('L05-x3', 'Để lấy 3 khoản vay dư nợ lớn nhất **của mỗi loại sản phẩm**, dùng:', ['ORDER BY outstanding_balance DESC LIMIT 3', 'ROW_NUMBER() OVER (PARTITION BY product_type ORDER BY outstanding_balance DESC, loan_id) trong CTE, rồi lọc rn <= 3', 'GROUP BY product_type HAVING COUNT(*) <= 3', 'MAX(outstanding_balance) GROUP BY product_type'], 1, 'Top N mỗi nhóm = ROW_NUMBER với PARTITION BY, lọc ở truy vấn ngoài.'),
      q('L05-x4', 'Báo cáo tiền vào theo tháng cần cột "so với tháng trước". Hàm phù hợp là:', ['LEAD', 'LAG', 'RANK', 'COUNT'], 1, 'LAG lấy giá trị dòng trước theo thứ tự trong OVER.'),
      q('L05-x5', 'Cán bộ chi nhánh cần xem báo cáo số dư. Cách cấp quyền phù hợp nguyên tắc quyền tối thiểu là:', ['GRANT ALL trên ACCOUNTS', 'GRANT SELECT trên một VIEW chỉ gồm cột cần thiết đã che, thông qua role', 'Gửi file xuất toàn bộ bảng CUSTOMERS', 'Cho dùng chung tài khoản quản trị'], 1, 'Chỉ đọc, chỉ cột cần thiết, đã che, cấp qua role.'),
      q('L05-x6', 'Cách phòng chống SQL injection chuẩn trong ứng dụng là:', ['Tự xóa dấu nháy trong chuỗi người dùng nhập', 'Dùng truy vấn có tham số (parameterized query)', 'Giới hạn độ dài ô nhập', 'Dùng SELECT * thay vì liệt kê cột'], 1, 'Dữ liệu được gửi riêng, database không bao giờ coi nó là một phần câu lệnh.'),
      q('L05-x7', 'Lệnh chuyển khoản gồm trừ tiền tài khoản A và cộng tiền tài khoản B nên được viết:', ['Thành hai lệnh chạy riêng, lệnh nào xong trước cũng được', 'Trong một transaction BEGIN … COMMIT, có thể ROLLBACK nếu một bước lỗi', 'Chỉ cần UPDATE tài khoản A', 'Bằng DELETE rồi INSERT lại'], 1, 'Atomicity: cả hai bước cùng thành công hoặc cùng bị hủy.'),
      q('L05-x8', 'AI viết câu SQL báo cáo chạy không lỗi. Trước khi gửi báo cáo, việc cần làm là:', ['Gửi ngay vì không có lỗi', 'Đọc hiểu câu SQL và kiểm tra chéo: tổng các nhóm = tổng chung, tự tính một đối tượng mẫu', 'Dán kết quả vào AI để AI tự kiểm tra', 'Chạy lại lần nữa'], 1, 'Câu SQL sai số vẫn có thể chạy trơn tru; người dùng số liệu chịu trách nhiệm kiểm tra.'),
    ],
  },
  {
    levelId: 'L06',
    passScore: 70,
    extraQuestions: [
      q('L06-x1', 'Trưởng phòng hỏi "số dư huy động tháng 11". Việc đầu tiên nên làm là:', ['Viết ngay câu SQL cộng ACCOUNTS.balance', 'Hỏi rõ: số dư cuối tháng hay bình quân, loại tiền nào, tính những tài khoản nào', 'Cộng tổng giao dịch CREDIT tháng 11', 'Lấy số liệu tháng 10 nhân hệ số'], 1, 'Cùng một câu hỏi có nhiều cách hiểu; làm rõ định nghĩa chỉ tiêu trước khi viết SQL.'),
      q('L06-x2', 'Tổng số dư VND ngày 30/11 nên tính bằng:', ["SUM(balance) từ DAILY_BALANCES với balance_date = '2025-11-30', JOIN ACCOUNTS lọc currency = 'VND'", 'SUM(balance) của DAILY_BALANCES cả tháng 11', 'SUM(balance) của ACCOUNTS', 'AVG(balance) của tháng 11'], 0, 'Số dư cuối kỳ: đúng một ngày chốt, lọc loại tiền.'),
      q('L06-x3', 'Số dư bình quân tháng 11 (30 ngày) của một chi nhánh bằng:', ['AVG(balance) các dòng tháng 11', 'Tổng số dư các ngày trong tháng 11 ÷ 30', 'Số dư ngày 30/11 ÷ 30', 'Số dư lớn nhất trong tháng'], 1, 'Cộng số dư mọi ngày rồi chia cho số ngày của tháng.'),
      q('L06-x4', 'Tổng số dư VND bạn tính ra có phần lẻ ",59". Dấu hiệu này gợi ý lỗi gì?', ['Không có gì đáng lo', 'Có thể đã cộng lẫn số dư tài khoản USD', 'SQLite làm tròn sai', 'Thiếu ORDER BY'], 1, 'Số dư VND là số nguyên đồng; phần lẻ thập phân thường đến từ số dư ngoại tệ bị cộng thẳng.'),
      q('L06-x5', 'Cách tự kiểm tra nhanh một báo cáo số dư theo chi nhánh là:', ['Chạy lại câu lệnh lần nữa', 'Cộng các chi nhánh và so với tổng toàn hàng tính riêng', 'Xem số dòng có chẵn không', 'Nhờ đồng nghiệp đoán thử'], 1, 'Tổng các nhóm phải bằng tổng chung; lệch là có dòng bị lọc mất hoặc bị nhân bản.'),
      q('L06-x6', 'Đối chiếu số tự tính với số chi nhánh đã báo cáo, cách đúng là:', ['So tổng toàn hàng là đủ', 'Ghép từng dòng (chi nhánh × tháng × chỉ tiêu) bằng LEFT JOIN, lọc chênh lệch vượt dung sai', 'Sửa số của mình cho khớp với số chi nhánh', 'Dùng INNER JOIN để chỉ giữ dòng khớp'], 1, 'So từng dòng mới chỉ ra được chênh lệch ở đâu; LEFT JOIN không bỏ sót dòng chỉ có ở một bên.'),
      q('L06-x7', 'Nhận script báo cáo tháng 11 cần chạy cho tháng 12. Ngoài ngày chốt và khoảng ngày, chỗ nào thường bị quên?', ['Tên bảng', 'Số ngày trong phép chia bình quân (30 → 31)', 'Từ khóa GROUP BY', 'Thứ tự các cột'], 1, 'Số ngày không trông giống ngày tháng nên rất dễ bị bỏ sót, làm số bình quân sai khoảng 3%.'),
      q('L06-x8', "Trên bảng hàng trăm triệu dòng, điều kiện nào có thể dùng index trên cột ngày?", ["WHERE substr(balance_date, 1, 7) = '2025-12'", "WHERE balance_date >= '2025-12-01' AND balance_date < '2026-01-01'", "WHERE strftime('%m', balance_date) = '12'", "WHERE balance_date LIKE '%12%'"], 1, 'Điều kiện phải so sánh trực tiếp với cột; bọc cột trong hàm buộc database đọc toàn bộ bảng.'),
    ],
  },
]
