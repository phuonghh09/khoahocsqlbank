# BANKSQL ACADEMY --- MASTER PROMPT FOR CLAUDE CODE

## 1. Vai trò và mục tiêu

Bạn là Senior Full-stack Engineer, Learning Experience Designer và
chuyên gia đào tạo SQL thực hành.

Hãy xây dựng một website học tập tương tác có tên **BANKSQL ACADEMY**
với chủ đề:

> SQL từ cơ bản đến nâng cao --- Ứng dụng trong nghiệp vụ ngân hàng.

Đây là một nền tảng học tập dành cho **nhân viên ngân hàng không chuyên
IT**, bắt đầu từ con số 0. Người học cần hiểu cơ sở dữ liệu, đọc và viết
truy vấn SQL, phân tích dữ liệu nghiệp vụ và biết các nguyên tắc an toàn
khi làm việc với dữ liệu.

Sản phẩm cần có cảm giác như một khóa học/LMS thực tế, không phải một
trang landing page hoặc tập hợp bài viết tĩnh.

### Nguyên tắc quan trọng

-   Giải thích bằng tiếng Việt dễ hiểu, hạn chế thuật ngữ khó. Khi bắt
    buộc dùng thuật ngữ tiếng Anh, hãy giải thích ngay lần đầu xuất
    hiện.
-   Dạy từ nền tảng đến nâng cao, theo trình tự có tính sư phạm.
-   Mọi ví dụ nghiệp vụ phải sử dụng dữ liệu ngân hàng giả lập, không sử
    dụng dữ liệu khách hàng thật.
-   Không giả định người học biết lập trình.
-   Mỗi bài phải có ví dụ, kết quả truy vấn, bài tập và lời giải có giải
    thích.
-   Ưu tiên trải nghiệm thực hành trực tiếp trên trình duyệt.
-   Không được chỉ tạo giao diện mẫu với nội dung placeholder. Hãy triển
    khai nội dung học và các tương tác cốt lõi thực sự hoạt động.
-   Nếu một tính năng chưa thể tích hợp dịch vụ thật do thiếu API key,
    hãy làm chế độ demo có thông báo rõ ràng; không giả vờ rằng AI hoặc
    backend thật đang hoạt động.

------------------------------------------------------------------------

## 2. Đối tượng học và kết quả đầu ra

### Đối tượng

-   Nhân viên ngân hàng thuộc các bộ phận nghiệp vụ, vận hành, giao
    dịch, tín dụng, kiểm soát, quản lý dữ liệu và các bộ phận liên quan.
-   Không yêu cầu nền tảng IT hoặc lập trình.
-   Người học có thể chưa từng biết SQL là gì.

### Sau khóa học, người học có thể

1.  Hiểu cơ sở dữ liệu quan hệ và cách dữ liệu ngân hàng được tổ chức.
2.  Đọc hiểu cấu trúc bảng, cột, kiểu dữ liệu và mối quan hệ giữa các
    bảng.
3.  Viết truy vấn SQL để tìm kiếm, lọc, sắp xếp và tổng hợp dữ liệu.
4.  Kết hợp dữ liệu từ nhiều bảng bằng JOIN.
5.  Sử dụng truy vấn con, CTE và hàm cửa sổ ở mức phù hợp.
6.  Phân tích dữ liệu khách hàng, tài khoản, giao dịch, khoản vay và trả
    nợ trên dữ liệu giả lập.
7.  Hiểu các khái niệm giao dịch dữ liệu, phân quyền, bảo mật và tối ưu
    truy vấn.
8.  Hoàn thành một bài tập dự án tổng hợp theo tình huống nghiệp vụ ngân
    hàng.

------------------------------------------------------------------------

## 3. Phạm vi giáo trình

Xây dựng khóa học gồm **6 cấp độ, 30 chương**, từ cơ bản đến nâng cao.

### Level 01 --- Database Foundation

Mục tiêu: Hiểu dữ liệu, cơ sở dữ liệu và cách tổ chức dữ liệu.

  -----------------------------------------------------------------------
  Chương                              Nội dung
  ----------------------------------- -----------------------------------
  01                                  Tổng quan dữ liệu và cơ sở dữ liệu:
                                      dữ liệu là gì, database, DBMS,
                                      RDBMS, bảng, dòng, cột; ví dụ dữ
                                      liệu ngân hàng

  02                                  Mô hình dữ liệu: bảng, bản ghi,
                                      trường, khóa chính (PK), khóa ngoại
                                      (FK), quan hệ 1-1, 1-n, n-n, ERD

  03                                  SQL là gì: vai trò SQL, cách DBMS
                                      xử lý truy vấn ở mức nhập môn, nhóm
                                      lệnh SQL

  04                                  Kiểu dữ liệu: INTEGER, REAL, TEXT,
                                      DATE/TIME, DECIMAL/NUMERIC,
                                      BOOLEAN; chọn kiểu dữ liệu phù hợp

  05                                  Tạo và quản lý bảng: CREATE TABLE,
                                      ALTER TABLE, DROP TABLE, PRIMARY
                                      KEY, FOREIGN KEY, NOT NULL, UNIQUE,
                                      DEFAULT, CHECK
  -----------------------------------------------------------------------

### Level 02 --- SQL Fundamentals

Mục tiêu: Có thể viết truy vấn SQL cơ bản để lấy và xử lý dữ liệu.

  -----------------------------------------------------------------------
  Chương                              Nội dung
  ----------------------------------- -----------------------------------
  06                                  SELECT: chọn cột, SELECT \*, bí
                                      danh AS, DISTINCT

  07                                  WHERE: so sánh, AND, OR, NOT, IN,
                                      BETWEEN, LIKE, IS NULL

  08                                  ORDER BY và giới hạn kết quả: ASC,
                                      DESC, LIMIT, OFFSET; lưu ý khác
                                      biệt cú pháp theo hệ quản trị

  09                                  Hàm xử lý chuỗi: CONCAT hoặc toán
                                      tử nối chuỗi, UPPER, LOWER, TRIM,
                                      LENGTH, SUBSTR

  10                                  Ngày giờ: CURRENT_DATE, DATE,
                                      DATETIME, STRFTIME và lọc theo
                                      khoảng thời gian

  11                                  CASE WHEN và NULL: điều kiện phân
                                      loại, COALESCE, NULLIF, xử lý dữ
                                      liệu thiếu
  -----------------------------------------------------------------------

### Level 03 --- Data Analysis & Reporting

Mục tiêu: Tổng hợp dữ liệu và tạo báo cáo nghiệp vụ.

  -----------------------------------------------------------------------
  Chương                              Nội dung
  ----------------------------------- -----------------------------------
  12                                  Hàm tổng hợp: COUNT, SUM, AVG, MIN,
                                      MAX

  13                                  GROUP BY và HAVING: tổng hợp theo
                                      chi nhánh, nhóm khách hàng, loại
                                      tài khoản

  14                                  JOIN: INNER JOIN, LEFT JOIN, CROSS
                                      JOIN; cách nối bảng và tránh nhân
                                      bản dữ liệu ngoài ý muốn

  15                                  Set operators: UNION, UNION ALL,
                                      INTERSECT, EXCEPT; điều kiện tương
                                      thích giữa các tập kết quả

  16                                  Subquery: truy vấn con trong WHERE,
                                      FROM và SELECT; EXISTS và NOT
                                      EXISTS
  -----------------------------------------------------------------------

### Level 04 --- Advanced SQL

Mục tiêu: Viết truy vấn có cấu trúc tốt, xử lý phân tích nâng cao và
hiểu hiệu năng.

  -----------------------------------------------------------------------
  Chương                              Nội dung
  ----------------------------------- -----------------------------------
  17                                  CTE: WITH, nhiều CTE, cách chia
                                      truy vấn phức tạp thành các bước dễ
                                      đọc

  18                                  Window functions: OVER, PARTITION
                                      BY, ORDER BY, ROW_NUMBER, RANK,
                                      DENSE_RANK, LAG, LEAD, SUM OVER

  19                                  DML: INSERT, UPDATE, DELETE; điều
                                      kiện WHERE, kiểm tra dữ liệu trước
                                      khi thay đổi

  20                                  DDL, DCL và TCL: phân biệt nhóm
                                      lệnh; GRANT, REVOKE, COMMIT,
                                      ROLLBACK ở mức khái niệm và cú pháp
                                      phù hợp

  21                                  Index và tối ưu truy vấn: index,
                                      EXPLAIN QUERY PLAN, lọc dữ liệu,
                                      tránh SELECT \*, tác động của hàm
                                      lên cột lọc
  -----------------------------------------------------------------------

### Level 05 --- Banking Data Practice

Mục tiêu: Áp dụng SQL vào các tình huống dữ liệu ngân hàng giả lập.

  -----------------------------------------------------------------------
  Chương                              Nội dung
  ----------------------------------- -----------------------------------
  22                                  Dữ liệu khách hàng (CIF/KYC): hồ sơ
                                      khách hàng, phân khúc, trạng thái,
                                      ngày mở quan hệ, dữ liệu thiếu

  23                                  Tài khoản và số dư: tài khoản thanh
                                      toán/tiết kiệm, trạng thái, số dư,
                                      liên kết khách hàng và chi nhánh

  24                                  Giao dịch: giao dịch ghi nợ/ghi có,
                                      số tiền, thời gian, kênh, trạng
                                      thái, giao dịch đảo/reversal

  25                                  Khoản vay và trả nợ: dư nợ, kỳ hạn,
                                      lãi suất minh họa, ngày đến hạn,
                                      DPD, phân loại tình trạng khoản vay

  26                                  Báo cáo kiểm soát và đối soát: giao
                                      dịch giá trị lớn, giao dịch bất
                                      thường theo quy tắc minh họa, tổng
                                      hợp và đối chiếu dữ liệu
  -----------------------------------------------------------------------

**Lưu ý nghiệp vụ:** Các chỉ báo rủi ro, AML, DPD, NPL hoặc giao dịch
đáng chú ý trong khóa học chỉ là ví dụ đào tạo. Không mô tả chúng như
quy tắc pháp lý, ngưỡng giám sát hoặc quy trình chính thức của bất kỳ
ngân hàng nào. Nêu rõ rằng tiêu chí thực tế phụ thuộc quy định và chính
sách được phê duyệt của tổ chức.

### Level 06 --- Database Administration & Security

Mục tiêu: Hiểu các nguyên tắc nền tảng khi vận hành và bảo vệ dữ liệu.

  -----------------------------------------------------------------------
  Chương                              Nội dung
  ----------------------------------- -----------------------------------
  27                                  Transaction và ACID: Atomicity,
                                      Consistency, Isolation, Durability;
                                      COMMIT, ROLLBACK, isolation,
                                      deadlock

  28                                  Bảo mật dữ liệu: user, role,
                                      privilege, least privilege, SQL
                                      injection, parameterized query,
                                      masking dữ liệu

  29                                  Backup, restore và audit: khái niệm
                                      sao lưu/khôi phục, nhật ký, kiểm
                                      toán, kiểm tra tính toàn vẹn

  30                                  Data Warehouse và BI: OLTP, OLAP,
                                      ETL/ELT, fact, dimension, star
                                      schema, báo cáo quản trị
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 4. Cấu trúc bắt buộc của mỗi bài học

Mỗi chương cần được viết thành một bài học hoàn chỉnh, không chỉ có tiêu
đề hoặc vài dòng mô tả.

Mỗi bài nên có cấu trúc:

1.  **Mục tiêu bài học** --- Sau bài này, người học làm được gì?
2.  **Tình huống mở đầu** --- Một tình huống quen thuộc trong ngân hàng
    để tạo ngữ cảnh.
3.  **Giải thích khái niệm** --- Dùng ngôn ngữ dễ hiểu, có ví dụ gần
    gũi.
4.  **Cú pháp SQL** --- Trình bày cú pháp tổng quát và giải thích từng
    thành phần.
5.  **Ví dụ thực tế** --- Dùng bảng và dữ liệu trong BANK_DEMO.
6.  **Kết quả mong đợi** --- Hiển thị bảng kết quả và giải thích cách
    đọc.
7.  **Thực hành có hướng dẫn** --- Người học làm theo từng bước.
8.  **Bài tập tự luyện** --- Tối thiểu 3 bài mỗi chương, có độ khó tăng
    dần.
9.  **Đáp án và giải thích** --- Giải thích vì sao đúng, không chỉ đưa
    câu SQL.
10. **Lỗi thường gặp** --- Chỉ ra lỗi cú pháp hoặc lỗi tư duy phổ biến.
11. **Kiểm tra nhanh** --- Tối thiểu 3 câu hỏi trắc nghiệm hoặc câu hỏi
    ngắn.
12. **Tóm tắt và thuật ngữ** --- Nhắc lại ý chính và từ khóa cần nhớ.

Với các chương thực hành SQL, phải có truy vấn chạy được trên SQLite và
dữ liệu đầu vào phù hợp.

------------------------------------------------------------------------

## 5. Cơ sở dữ liệu thực hành BANK_DEMO

Tạo một database giả lập có tên **BANK_DEMO**. Database dùng xuyên suốt
toàn bộ khóa học để người học không phải thay đổi ngữ cảnh liên tục.

### Các bảng chính

  Bảng           Mục đích                 Quy mô dữ liệu gợi ý
  -------------- ---------------------- ----------------------
  BRANCHES       Danh sách chi nhánh                        20
  CUSTOMERS      Hồ sơ khách hàng                        1.000
  ACCOUNTS       Tài khoản khách hàng                    1.500
  TRANSACTIONS   Lịch sử giao dịch                      10.000
  LOANS          Khoản vay                                 500
  REPAYMENTS     Lịch sử trả nợ                          2.000

Có thể bổ sung bảng nếu cần cho bài học, nhưng phải giữ mô hình dễ hiểu
với người mới.

### Yêu cầu dữ liệu

-   Tất cả là dữ liệu giả lập, không được dùng thông tin cá nhân thật.
-   Tạo dữ liệu có liên kết khóa chính/khóa ngoại hợp lệ.
-   Có dữ liệu ở nhiều chi nhánh, nhiều nhóm khách hàng và nhiều loại
    tài khoản.
-   Có các trạng thái khác nhau: active, inactive, closed, pending,
    success, failed hoặc trạng thái phù hợp.
-   Có dữ liệu thiếu/NULL, dữ liệu trùng lặp có chủ đích để dạy xử lý
    chất lượng dữ liệu.
-   Có giao dịch ghi nợ và ghi có, giao dịch thành công/thất bại, giao
    dịch đảo.
-   Có khoản vay ở các trạng thái khác nhau và lịch sử trả nợ.
-   Dữ liệu phải nhất quán về khóa và có thể dùng cho toàn bộ ví dụ/bài
    tập.
-   Không đưa số tài khoản, số điện thoại hoặc thông tin nhận dạng giống
    dữ liệu cá nhân thật. Nếu cần hiển thị, dùng giá trị giả và che bớt.

### Quan hệ gợi ý

-   BRANCHES 1 --- N CUSTOMERS
-   CUSTOMERS 1 --- N ACCOUNTS
-   ACCOUNTS 1 --- N TRANSACTIONS
-   CUSTOMERS 1 --- N LOANS
-   LOANS 1 --- N REPAYMENTS

Hãy mô tả ERD bằng văn bản hoặc sơ đồ phù hợp, giải thích rõ khóa chính
và khóa ngoại.

------------------------------------------------------------------------

## 6. SQL Playground --- Phòng thực hành SQL

Tạo một SQL Playground cho phép người học viết và chạy SQL ngay trong
trình duyệt.

### Yêu cầu

-   Sử dụng **SQL.js (SQLite chạy trong trình duyệt)** hoặc giải pháp
    tương đương miễn phí.
-   Khởi tạo database BANK_DEMO và nạp dữ liệu mẫu.
-   Có vùng soạn thảo SQL, nút Run, Clear và Reset Database.
-   Hiển thị kết quả dạng bảng, số dòng trả về và thời gian chạy nếu có
    thể đo được.
-   Hiển thị lỗi SQL dễ hiểu, không để giao diện bị treo khi truy vấn
    lỗi.
-   Có các truy vấn mẫu để người học tải vào trình soạn thảo.
-   Có thể chọn bảng và xem cấu trúc/các dòng dữ liệu mẫu.
-   Có nút đưa truy vấn mẫu của bài học vào Playground.
-   Cho phép chạy nhiều câu lệnh khi thư viện hỗ trợ, nhưng phải xử lý
    kết quả rõ ràng.
-   Có cơ chế khởi tạo lại dữ liệu sau khi người học thử lệnh
    INSERT/UPDATE/DELETE.
-   Cảnh báo trước các lệnh có thể làm thay đổi hoặc xóa dữ liệu.
-   Chỉ thao tác trên database demo trong trình duyệt; không kết nối hệ
    thống ngân hàng thật.

### Giới hạn SQL cần giải thích

SQLite là môi trường thực hành để học SQL. Cú pháp giữa SQLite, MySQL,
PostgreSQL, SQL Server và Oracle có thể khác nhau, đặc biệt ở kiểu dữ
liệu, hàm ngày giờ, giới hạn kết quả, phân quyền và một số hàm nâng cao.

Trong mỗi bài, ghi chú rõ: - Cú pháp đang dùng có chạy trên SQLite
không? - Nếu khác, nêu ví dụ hoặc giải thích khác biệt ở các hệ quản trị
phổ biến khi cần. - Không khẳng định mọi cú pháp SQL là giống nhau trên
mọi hệ quản trị.

------------------------------------------------------------------------

## 7. Hệ thống bài tập và kiểm tra

### Bài tập theo chương

-   Mỗi chương có tối thiểu 3 bài tập.
-   Phân cấp: Cơ bản, Trung bình, Thử thách.
-   Mỗi bài có yêu cầu, dữ liệu/bảng liên quan, gợi ý tùy chọn và đáp án
    giải thích.
-   Với bài SQL, người học có thể viết câu truy vấn và chạy để kiểm tra.
-   Nếu có thể, chấm kết quả bằng cách so sánh tập kết quả truy vấn với
    kết quả kỳ vọng, không chỉ so sánh chuỗi SQL.
-   Cho phép xem lời giải sau khi người học thử làm hoặc yêu cầu xem đáp
    án.

### Quiz

-   Mỗi chương có quiz tối thiểu 3 câu.
-   Có phản hồi đúng/sai và giải thích đáp án.
-   Lưu điểm và trạng thái hoàn thành.
-   Có bài kiểm tra tổng hợp sau mỗi cấp độ.
-   Có bài đánh giá cuối khóa.

### Dự án cuối khóa

Đề bài: **Xây dựng báo cáo tổng hợp dữ liệu ngân hàng từ BANK_DEMO.**

Người học cần viết truy vấn để: 1. Thống kê số lượng khách hàng theo chi
nhánh. 2. Tổng hợp số tài khoản và số dư theo chi nhánh. 3. Thống kê
giao dịch theo ngày, loại giao dịch và trạng thái. 4. Tìm top 10 khách
hàng theo tổng giá trị giao dịch. 5. Liệt kê các giao dịch có giá trị
lớn theo ngưỡng giả lập được đề bài cung cấp. 6. Tổng hợp khoản vay theo
trạng thái và chi nhánh. 7. Tính số ngày quá hạn (nếu dữ liệu mẫu có
ngày đến hạn và ngày tham chiếu). 8. Viết một báo cáo kết hợp ít nhất 3
bảng bằng JOIN.

Chấm điểm theo tiêu chí: đúng kết quả, đúng logic JOIN, dễ đọc, xử lý
NULL/trùng lặp hợp lý và giải thích được kết quả.

------------------------------------------------------------------------

## 8. AI Tutor --- Trợ giảng SQL

Tạo một khu vực trợ giảng AI trong website.

### Vai trò

AI Tutor là trợ giảng SQL dành cho nhân viên ngân hàng mới học. Nó
cần: - Giải thích khái niệm theo cách đơn giản. - Giải thích câu SQL
từng dòng/từng thành phần. - Gợi ý cách sửa lỗi truy vấn. - Đưa ví dụ
dựa trên các bảng BANK_DEMO. - Gợi ý từng bước thay vì lập tức đưa đáp
án bài tập. - Điều chỉnh cách giải thích theo cấp độ người học. - Nhắc
người học không đưa dữ liệu khách hàng hoặc dữ liệu nội bộ thật vào
chatbot.

### Tích hợp

-   Thiết kế một lớp dịch vụ AI riêng để có thể thay đổi nhà cung cấp.
-   Không đặt API key trong mã frontend hoặc commit API key vào Git.
-   Nếu tích hợp API, hãy dùng backend/proxy an toàn và biến môi trường.
-   Nếu chưa có API key hoặc backend, cung cấp chế độ **Demo Tutor** với
    các câu trả lời mẫu được gắn nhãn rõ ràng là demo.
-   Không giả lập việc gọi AI thật.
-   Có thể chuẩn bị giao diện chat, lịch sử hội thoại trong phiên học và
    các câu hỏi gợi ý.

------------------------------------------------------------------------

## 9. Chức năng LMS và trải nghiệm người học

Website cần có các khu vực:

1.  **Dashboard**
    -   Chào mừng người học.
    -   Tiến độ tổng thể.
    -   Cấp độ/chương đang học.
    -   Bài học tiếp tục.
    -   Số bài đã hoàn thành và điểm quiz.
2.  **Curriculum**
    -   Hiển thị 6 cấp độ và 30 chương.
    -   Mở/đóng từng cấp độ.
    -   Trạng thái: Chưa học, Đang học, Hoàn thành.
    -   Hiển thị thời lượng ước tính.
3.  **Lesson Detail**
    -   Nội dung bài học theo cấu trúc thống nhất.
    -   Mục lục trong bài.
    -   Ví dụ SQL có thể sao chép/chạy thử.
    -   Nút đánh dấu hoàn thành và điều hướng bài trước/bài sau.
4.  **SQL Playground**
    -   Trình soạn thảo và bảng kết quả.
    -   Database BANK_DEMO.
    -   Truy vấn mẫu và hướng dẫn.
5.  **Exercises**
    -   Danh sách bài tập theo chương.
    -   Mức độ khó và trạng thái.
    -   Khu vực nhập SQL, chạy thử và xem gợi ý/lời giải.
6.  **Quiz**
    -   Câu hỏi trắc nghiệm.
    -   Tính điểm, giải thích đáp án và lưu kết quả.
7.  **AI Tutor**
    -   Giao diện chat.
    -   Câu hỏi gợi ý.
    -   Hướng dẫn SQL theo ngữ cảnh bài học.
8.  **Progress**
    -   Tiến độ theo cấp độ/chương.
    -   Điểm quiz và bài tập.
    -   Lịch sử học tập cơ bản.
9.  **Glossary**
    -   Từ điển thuật ngữ SQL và ngân hàng.
    -   Tìm kiếm thuật ngữ.
    -   Giải thích ngắn gọn và ví dụ.
10. **Settings**
    -   Tùy chọn giao diện cơ bản nếu phù hợp.
    -   Reset dữ liệu học tập có xác nhận.

------------------------------------------------------------------------

## 10. Thiết kế UI/UX

### Định hướng

-   Phong cách EdTech/LMS hiện đại, chuyên nghiệp, đáng tin cậy.
-   Phù hợp môi trường đào tạo ngân hàng nhưng không khô cứng.
-   Giao diện tiếng Việt.
-   Ưu tiên dễ đọc, rõ thứ bậc thông tin, thao tác đơn giản.
-   Responsive tốt trên desktop, tablet và mobile.
-   Không nhồi nhét quá nhiều nội dung trên một màn hình.
-   Các ví dụ SQL phải dễ đọc, có syntax highlighting nếu thư viện hỗ
    trợ.
-   Bảng dữ liệu cần có header rõ, căn chỉnh số liệu hợp lý và hỗ trợ
    cuộn trên màn hình nhỏ.
-   Có trạng thái loading, empty, success và error.
-   Có hỗ trợ bàn phím và độ tương phản đủ tốt.

### Gợi ý bố cục

-   Sidebar điều hướng chính.
-   Header có tên khóa học, tiến độ và khu vực tài khoản.
-   Khu vực nội dung chính.
-   Lesson page có mục lục hoặc panel tiến độ bài học.
-   Playground có editor và khu vực kết quả.
-   Không dùng quá nhiều hiệu ứng gây mất tập trung.

Bạn được chủ động đề xuất màu sắc, font chữ và hệ thống component, nhưng
phải nhất quán trên toàn website.

------------------------------------------------------------------------

## 11. Công nghệ và kiến trúc đề xuất

Ưu tiên stack miễn phí, dễ phát triển và deploy:

-   React
-   Vite
-   TypeScript
-   Tailwind CSS
-   SQL.js cho SQLite trong trình duyệt
-   LocalStorage hoặc IndexedDB để lưu tiến độ và dữ liệu người học trên
    thiết bị
-   Cloudflare Pages để deploy frontend
-   Có thể dùng Cloudflare Workers hoặc backend phù hợp nếu cần proxy AI
    an toàn.

### Nguyên tắc kỹ thuật

-   Tách component, page, data, services và types rõ ràng.
-   Không viết toàn bộ ứng dụng trong một component.
-   Dùng TypeScript types cho lesson, exercise, quiz, progress và
    database schema.
-   Tách nội dung giáo trình khỏi giao diện để dễ cập nhật.
-   Có cơ chế lưu tiến độ học tập và khôi phục khi tải lại trang.
-   Có dữ liệu mẫu để website chạy được ngay sau khi cài đặt.
-   Có xử lý lỗi và trạng thái rỗng.
-   Không đưa secrets/API keys vào client.
-   Không tạo backend hoặc dịch vụ trả phí nếu chưa thực sự cần thiết.
-   Tối ưu hiệu năng và chia nhỏ bundle khi hợp lý.

### Cấu trúc thư mục tham khảo

``` text
banksql-academy/
├── public/
├── docs/
│   ├── 00-overview.md
│   ├── 01-database-foundation.md
│   ├── 02-sql-fundamentals.md
│   ├── 03-data-analysis-reporting.md
│   ├── 04-advanced-sql.md
│   ├── 05-banking-data-practice.md
│   ├── 06-database-admin-security.md
│   ├── 07-final-project.md
│   └── 08-curriculum-rules.md
├── src/
│   ├── app/
│   ├── components/
│   ├── pages/
│   ├── features/
│   │   ├── curriculum/
│   │   ├── lessons/
│   │   ├── playground/
│   │   ├── exercises/
│   │   ├── quiz/
│   │   ├── tutor/
│   │   └── progress/
│   ├── data/
│   ├── services/
│   ├── hooks/
│   ├── types/
│   └── styles/
├── package.json
├── README.md
└── ...
```

Có thể điều chỉnh cấu trúc nếu có lý do kỹ thuật rõ ràng. Không cần tạo
các file docs riêng nếu toàn bộ nội dung được tổ chức hiệu quả trong một
nguồn dữ liệu khác; tuy nhiên phải giữ nội dung có cấu trúc và dễ bảo
trì.

------------------------------------------------------------------------

## 12. Khối lượng và thời lượng khóa học

Thời lượng tham khảo khoảng **60 giờ**, có thể điều chỉnh theo độ sâu
nội dung:

  Phần                                                Thời lượng gợi ý
  ------------------------------------------------- ------------------
  Level 01 --- Database Foundation                               6 giờ
  Level 02 --- SQL Fundamentals                                 10 giờ
  Level 03 --- Data Analysis & Reporting                        10 giờ
  Level 04 --- Advanced SQL                                     12 giờ
  Level 05 --- Banking Data Practice                            10 giờ
  Level 06 --- Database Administration & Security                8 giờ
  Ôn tập và dự án cuối khóa                                      4 giờ
  **Tổng**                                                  **60 giờ**

Đây là thời lượng tham khảo, không phải giới hạn cứng. Nội dung quan
trọng hơn việc cố lấp đầy số giờ.

### Tỷ trọng đánh giá gợi ý

-   Quiz: 15%
-   Bài tập theo chương: 25%
-   Thực hành nghiệp vụ ngân hàng: 30%
-   Dự án cuối khóa: 30%

------------------------------------------------------------------------

## 13. Quy trình triển khai theo giai đoạn

Không xây dựng tất cả một cách vội vàng trong một lần. Hãy làm theo các
giai đoạn, sau mỗi giai đoạn phải kiểm tra và đảm bảo phần đã làm hoạt
động.

### Phase 1 --- Phân tích và kiến trúc

-   Kiểm tra repository hiện tại trước khi thay đổi.
-   Nếu chưa có project, khởi tạo React + Vite + TypeScript.
-   Xác định data model cho curriculum, lesson, exercise, quiz và
    progress.
-   Đề xuất kiến trúc, thư mục và các dependency.
-   Ghi lại quyết định kỹ thuật trong README hoặc tài liệu kiến trúc.

### Phase 2 --- LMS UI

-   Xây dựng layout, sidebar, header và responsive.
-   Tạo Dashboard, Curriculum, Lesson Detail, Progress và Glossary.
-   Dùng dữ liệu mẫu có cấu trúc.
-   Kiểm tra điều hướng và trạng thái trên desktop/mobile.

### Phase 3 --- Giáo trình

-   Tạo nội dung đủ sâu cho 6 cấp độ, 30 chương.
-   Tuân thủ cấu trúc bài học tại mục 4.
-   Nội dung phải nhất quán với database BANK_DEMO.
-   Không dùng placeholder như "Nội dung sẽ cập nhật".
-   Không bỏ qua các chương nâng cao chỉ vì đối tượng là người mới; cần
    giải thích dễ hiểu và tăng độ khó từ từ.

### Phase 4 --- Database và SQL Playground

-   Tạo schema và dữ liệu giả lập BANK_DEMO.
-   Tích hợp SQL.js.
-   Cho phép chạy SQL và xem kết quả.
-   Xử lý lỗi, reset database và truy vấn mẫu.
-   Kiểm tra các ví dụ SQL trong giáo trình có chạy đúng trên SQLite.

### Phase 5 --- Exercises và Quiz

-   Xây dựng hệ thống bài tập theo chương.
-   Tạo quiz và giải thích đáp án.
-   Lưu kết quả và tiến độ.
-   Tích hợp chạy truy vấn để kiểm tra bài thực hành SQL nếu phù hợp.

### Phase 6 --- AI Tutor

-   Xây dựng UI chat.
-   Tạo lớp dịch vụ có thể tích hợp nhà cung cấp AI.
-   Nếu chưa có API key, dùng Demo Tutor được đánh dấu rõ.
-   Đảm bảo không lộ API key ở frontend.

### Phase 7 --- Kiểm thử và hoàn thiện

-   Chạy build và sửa toàn bộ lỗi.
-   Kiểm tra các luồng học từ Dashboard đến hoàn thành bài.
-   Kiểm tra truy vấn SQL và dữ liệu mẫu.
-   Kiểm tra responsive.
-   Kiểm tra lưu/khôi phục tiến độ.
-   Viết README hướng dẫn cài đặt, chạy local, build và deploy
    Cloudflare Pages.
-   Nêu rõ tính năng nào hoạt động thật, tính năng nào đang ở chế độ
    demo.

------------------------------------------------------------------------

## 14. Tiêu chí nghiệm thu

Chỉ xem sản phẩm hoàn thành khi đáp ứng các tiêu chí sau:

### Nội dung

-   Có đủ 6 cấp độ và 30 chương.
-   Bài học có giải thích, cú pháp, ví dụ, kết quả, bài tập và đáp án.
-   Ví dụ nhất quán với database BANK_DEMO.
-   Tiếng Việt tự nhiên, dễ hiểu với người không chuyên IT.
-   Có giải thích khác biệt SQLite và các hệ quản trị SQL khác khi cần.

### Chức năng

-   Điều hướng giữa các trang hoạt động.
-   Có thể mở bài học và đánh dấu hoàn thành.
-   Tiến độ được lưu sau khi reload.
-   SQL Playground chạy truy vấn trên dữ liệu giả lập.
-   Có thể xem kết quả và lỗi truy vấn.
-   Có bài tập, quiz và phản hồi đáp án.
-   AI Tutor hoạt động theo đúng chế độ đã công bố (AI thật hoặc demo).
-   Có thể reset dữ liệu demo và tiến độ với xác nhận.

### Chất lượng

-   Responsive desktop/mobile.
-   Không có lỗi console nghiêm trọng.
-   Build thành công.
-   Không chứa API key hoặc dữ liệu nhạy cảm.
-   Không có nội dung placeholder ở các khu vực cốt lõi.
-   README đầy đủ.

------------------------------------------------------------------------

## 15. Cách làm việc với tôi

-   Trước tiên hãy kiểm tra cấu trúc project hiện tại và các file đã có.
-   Không tự ý xóa hoặc ghi đè các phần đang hoạt động nếu chưa kiểm tra
    tác động.
-   Nếu có nhiều phương án, ưu tiên phương án đơn giản, miễn phí và dễ
    bảo trì.
-   Khi gặp điểm chưa rõ, hãy nêu giả định hợp lý và tiếp tục; chỉ hỏi
    khi thiếu thông tin có thể làm thay đổi đáng kể kiến trúc hoặc kết
    quả.
-   Làm theo từng phase, báo cáo ngắn gọn những gì đã hoàn thành và cách
    kiểm tra.
-   Không chỉ đưa code minh họa; hãy thực sự tạo/cập nhật các file trong
    repository.
-   Sau mỗi phase, chạy kiểm tra phù hợp và sửa lỗi trước khi chuyển
    phase tiếp theo.
-   Không tuyên bố tính năng đã hoàn thành nếu chưa chạy thử.
-   Giữ trọng tâm: đây là khóa học SQL thực hành cho nhân viên ngân hàng
    mới bắt đầu, không phải công cụ quản trị ngân hàng thật.

## Yêu cầu bắt đầu

Hãy bắt đầu bằng **Phase 1 --- Phân tích và kiến trúc**. Kiểm tra
repository, trình bày kế hoạch triển khai ngắn gọn, sau đó tiến hành xây
dựng theo từng phase. Nếu project chưa có mã nguồn, hãy khởi tạo project
theo stack đề xuất.
