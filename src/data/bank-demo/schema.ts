import type { TableInfo } from '@/types'

/** Ngày tham chiếu cố định của khóa học (dùng thay CURRENT_DATE để kết quả không đổi). */
export const REFERENCE_DATE = '2025-12-31'

export const SCHEMA_SQL = `-- BANK_DEMO: cơ sở dữ liệu ngân hàng GIẢ LẬP dùng cho khóa học
PRAGMA foreign_keys = ON;

CREATE TABLE BRANCHES (
  branch_id    INTEGER PRIMARY KEY,
  branch_code  TEXT    NOT NULL UNIQUE,
  branch_name  TEXT    NOT NULL,
  city         TEXT    NOT NULL,
  region       TEXT    NOT NULL CHECK (region IN ('Miền Bắc','Miền Trung','Miền Nam')),
  opened_date  TEXT    NOT NULL,
  status       TEXT    NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','CLOSED'))
);

CREATE TABLE CUSTOMERS (
  customer_id      INTEGER PRIMARY KEY,
  cif_no           TEXT    NOT NULL UNIQUE,
  full_name        TEXT    NOT NULL,
  gender           TEXT    CHECK (gender IN ('M','F')),
  date_of_birth    TEXT,
  customer_type    TEXT    NOT NULL CHECK (customer_type IN ('INDIVIDUAL','CORPORATE')),
  segment          TEXT    NOT NULL CHECK (segment IN ('MASS','AFFLUENT','PRIORITY','SME','CORPORATE')),
  branch_id        INTEGER NOT NULL REFERENCES BRANCHES(branch_id),
  id_number_masked TEXT,
  phone_masked     TEXT,
  email            TEXT,
  city             TEXT,
  monthly_income   INTEGER,
  kyc_status       TEXT    CHECK (kyc_status IN ('VERIFIED','PENDING','EXPIRED')),
  status           TEXT    NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','INACTIVE','CLOSED')),
  joined_date      TEXT    NOT NULL
);

CREATE TABLE ACCOUNTS (
  account_id    INTEGER PRIMARY KEY,
  account_no    TEXT    NOT NULL UNIQUE,
  customer_id   INTEGER NOT NULL REFERENCES CUSTOMERS(customer_id),
  branch_id     INTEGER NOT NULL REFERENCES BRANCHES(branch_id),
  account_type  TEXT    NOT NULL CHECK (account_type IN ('CURRENT','SAVINGS','TERM_DEPOSIT')),
  currency      TEXT    NOT NULL DEFAULT 'VND' CHECK (currency IN ('VND','USD')),
  balance       NUMERIC NOT NULL DEFAULT 0,
  interest_rate REAL,
  open_date     TEXT    NOT NULL,
  close_date    TEXT,
  status        TEXT    NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','DORMANT','CLOSED','PENDING'))
);

CREATE TABLE TRANSACTIONS (
  txn_id       INTEGER PRIMARY KEY,
  account_id   INTEGER NOT NULL REFERENCES ACCOUNTS(account_id),
  txn_time     TEXT    NOT NULL,
  txn_type     TEXT    NOT NULL CHECK (txn_type IN ('DEBIT','CREDIT')),
  amount       NUMERIC NOT NULL CHECK (amount > 0),
  channel      TEXT    NOT NULL CHECK (channel IN ('ATM','COUNTER','MOBILE','INTERNET','POS')),
  status       TEXT    NOT NULL CHECK (status IN ('SUCCESS','FAILED','PENDING','REVERSED')),
  description  TEXT,
  reversal_of  INTEGER REFERENCES TRANSACTIONS(txn_id)
);

CREATE TABLE LOANS (
  loan_id             INTEGER PRIMARY KEY,
  loan_no             TEXT    NOT NULL UNIQUE,
  customer_id         INTEGER NOT NULL REFERENCES CUSTOMERS(customer_id),
  branch_id           INTEGER NOT NULL REFERENCES BRANCHES(branch_id),
  product_type        TEXT    NOT NULL CHECK (product_type IN ('CONSUMER','MORTGAGE','AUTO','BUSINESS')),
  principal_amount    NUMERIC NOT NULL CHECK (principal_amount > 0),
  outstanding_balance NUMERIC NOT NULL DEFAULT 0,
  interest_rate       REAL    NOT NULL,
  term_months         INTEGER NOT NULL,
  application_date    TEXT    NOT NULL,
  disbursement_date   TEXT,
  maturity_date       TEXT,
  next_due_date       TEXT,
  closed_date         TEXT,
  status              TEXT    NOT NULL CHECK (status IN ('PENDING','ACTIVE','OVERDUE','CLOSED'))
);

CREATE TABLE REPAYMENTS (
  repayment_id    INTEGER PRIMARY KEY,
  loan_id         INTEGER NOT NULL REFERENCES LOANS(loan_id),
  installment_no  INTEGER NOT NULL,
  due_date        TEXT    NOT NULL,
  paid_date       TEXT,
  amount_due      NUMERIC NOT NULL,
  amount_paid     NUMERIC NOT NULL DEFAULT 0,
  status          TEXT    NOT NULL CHECK (status IN ('PAID','LATE','PARTIAL','MISSED'))
);

-- Level 06: số dư cuối ngày quý 4/2025 và số liệu chi nhánh đã báo cáo
CREATE TABLE DAILY_BALANCES (
  account_id    INTEGER NOT NULL REFERENCES ACCOUNTS(account_id),
  balance_date  TEXT    NOT NULL,
  balance       NUMERIC NOT NULL,
  PRIMARY KEY (account_id, balance_date)
) WITHOUT ROWID;

CREATE TABLE BRANCH_REPORT_SUBMITTED (
  branch_id     INTEGER NOT NULL REFERENCES BRANCHES(branch_id),
  report_month  TEXT    NOT NULL,
  metric        TEXT    NOT NULL CHECK (metric IN ('SO_DU_CUOI_THANG','SO_DU_BINH_QUAN','SO_TK_CO_SO_DU')),
  value         NUMERIC NOT NULL,
  PRIMARY KEY (branch_id, report_month, metric)
);
`

/** Ngày đầu tiên có trong DAILY_BALANCES. */
export const DAILY_BALANCE_START = '2025-10-01'

const fk = (table: string, column: string) => ({ table, column })

export const TABLE_DOCS: TableInfo[] = [
  {
    name: 'BRANCHES',
    description: 'Danh sách 20 chi nhánh (1 chi nhánh đã đóng, không còn khách hàng).',
    columns: [
      { name: 'branch_id', type: 'INTEGER', pk: true, notNull: true, description: 'Mã chi nhánh (khóa chính)' },
      { name: 'branch_code', type: 'TEXT', pk: false, notNull: true, description: 'Mã viết tắt, ví dụ HN001' },
      { name: 'branch_name', type: 'TEXT', pk: false, notNull: true, description: 'Tên chi nhánh' },
      { name: 'city', type: 'TEXT', pk: false, notNull: true, description: 'Tỉnh/thành phố' },
      { name: 'region', type: 'TEXT', pk: false, notNull: true, description: "Vùng: 'Miền Bắc', 'Miền Trung', 'Miền Nam'" },
      { name: 'opened_date', type: 'TEXT', pk: false, notNull: true, description: 'Ngày khai trương (YYYY-MM-DD)' },
      { name: 'status', type: 'TEXT', pk: false, notNull: true, description: 'ACTIVE / CLOSED' },
    ],
  },
  {
    name: 'CUSTOMERS',
    description: 'Hồ sơ 1.000 khách hàng giả lập (CIF). Có dữ liệu thiếu, khoảng trắng thừa và hồ sơ trùng lặp có chủ đích.',
    columns: [
      { name: 'customer_id', type: 'INTEGER', pk: true, notNull: true, description: 'Mã khách hàng (khóa chính)' },
      { name: 'cif_no', type: 'TEXT', pk: false, notNull: true, description: 'Số CIF – mã hồ sơ khách hàng, ví dụ CIF000123' },
      { name: 'full_name', type: 'TEXT', pk: false, notNull: true, description: 'Họ tên / tên doanh nghiệp (giả lập)' },
      { name: 'gender', type: 'TEXT', pk: false, notNull: false, description: "M / F (NULL nếu thiếu hoặc là doanh nghiệp)" },
      { name: 'date_of_birth', type: 'TEXT', pk: false, notNull: false, description: 'Ngày sinh (NULL với doanh nghiệp hoặc thiếu)' },
      { name: 'customer_type', type: 'TEXT', pk: false, notNull: true, description: 'INDIVIDUAL (cá nhân) / CORPORATE (doanh nghiệp)' },
      { name: 'segment', type: 'TEXT', pk: false, notNull: true, description: 'Phân khúc: MASS, AFFLUENT, PRIORITY, SME, CORPORATE' },
      { name: 'branch_id', type: 'INTEGER', pk: false, notNull: true, fk: fk('BRANCHES', 'branch_id'), description: 'Chi nhánh quản lý (khóa ngoại)' },
      { name: 'id_number_masked', type: 'TEXT', pk: false, notNull: false, description: 'Số giấy tờ đã che, ví dụ *********345' },
      { name: 'phone_masked', type: 'TEXT', pk: false, notNull: false, description: 'Số điện thoại đã che, ví dụ 09******12' },
      { name: 'email', type: 'TEXT', pk: false, notNull: false, description: 'Email giả lập @example.com' },
      { name: 'city', type: 'TEXT', pk: false, notNull: false, description: 'Tỉnh/thành phố cư trú' },
      { name: 'monthly_income', type: 'INTEGER', pk: false, notNull: false, description: 'Thu nhập tháng khai báo (VND), có thể NULL' },
      { name: 'kyc_status', type: 'TEXT', pk: false, notNull: false, description: 'Trạng thái định danh: VERIFIED, PENDING, EXPIRED, NULL' },
      { name: 'status', type: 'TEXT', pk: false, notNull: true, description: 'ACTIVE / INACTIVE / CLOSED' },
      { name: 'joined_date', type: 'TEXT', pk: false, notNull: true, description: 'Ngày mở quan hệ với ngân hàng' },
    ],
  },
  {
    name: 'ACCOUNTS',
    description: '1.500 tài khoản thanh toán, tiết kiệm và tiền gửi có kỳ hạn.',
    columns: [
      { name: 'account_id', type: 'INTEGER', pk: true, notNull: true, description: 'Mã tài khoản (khóa chính)' },
      { name: 'account_no', type: 'TEXT', pk: false, notNull: true, description: 'Số tài khoản giả lập, ví dụ TK00000001' },
      { name: 'customer_id', type: 'INTEGER', pk: false, notNull: true, fk: fk('CUSTOMERS', 'customer_id'), description: 'Chủ tài khoản (khóa ngoại)' },
      { name: 'branch_id', type: 'INTEGER', pk: false, notNull: true, fk: fk('BRANCHES', 'branch_id'), description: 'Chi nhánh mở tài khoản (khóa ngoại)' },
      { name: 'account_type', type: 'TEXT', pk: false, notNull: true, description: 'CURRENT (thanh toán), SAVINGS (tiết kiệm), TERM_DEPOSIT (có kỳ hạn)' },
      { name: 'currency', type: 'TEXT', pk: false, notNull: true, description: 'VND / USD' },
      { name: 'balance', type: 'NUMERIC', pk: false, notNull: true, description: 'Số dư hiện tại' },
      { name: 'interest_rate', type: 'REAL', pk: false, notNull: false, description: 'Lãi suất %/năm (minh họa)' },
      { name: 'open_date', type: 'TEXT', pk: false, notNull: true, description: 'Ngày mở tài khoản' },
      { name: 'close_date', type: 'TEXT', pk: false, notNull: false, description: 'Ngày đóng (NULL nếu chưa đóng)' },
      { name: 'status', type: 'TEXT', pk: false, notNull: true, description: 'ACTIVE, DORMANT (ngủ đông), CLOSED, PENDING' },
    ],
  },
  {
    name: 'TRANSACTIONS',
    description: '10.000 giao dịch năm 2025: ghi nợ/ghi có, nhiều kênh, có giao dịch thất bại và giao dịch đảo.',
    columns: [
      { name: 'txn_id', type: 'INTEGER', pk: true, notNull: true, description: 'Mã giao dịch (khóa chính)' },
      { name: 'account_id', type: 'INTEGER', pk: false, notNull: true, fk: fk('ACCOUNTS', 'account_id'), description: 'Tài khoản phát sinh (khóa ngoại)' },
      { name: 'txn_time', type: 'TEXT', pk: false, notNull: true, description: 'Thời điểm giao dịch YYYY-MM-DD HH:MM:SS' },
      { name: 'txn_type', type: 'TEXT', pk: false, notNull: true, description: 'DEBIT (ghi nợ – tiền ra) / CREDIT (ghi có – tiền vào)' },
      { name: 'amount', type: 'NUMERIC', pk: false, notNull: true, description: 'Số tiền (VND, luôn dương)' },
      { name: 'channel', type: 'TEXT', pk: false, notNull: true, description: 'ATM, COUNTER (quầy), MOBILE, INTERNET, POS' },
      { name: 'status', type: 'TEXT', pk: false, notNull: true, description: 'SUCCESS, FAILED, PENDING, REVERSED (đã bị đảo)' },
      { name: 'description', type: 'TEXT', pk: false, notNull: false, description: 'Nội dung giao dịch' },
      { name: 'reversal_of', type: 'INTEGER', pk: false, notNull: false, fk: fk('TRANSACTIONS', 'txn_id'), description: 'Nếu là giao dịch đảo: mã giao dịch gốc' },
    ],
  },
  {
    name: 'LOANS',
    description: '500 khoản vay ở các trạng thái PENDING, ACTIVE, OVERDUE, CLOSED.',
    columns: [
      { name: 'loan_id', type: 'INTEGER', pk: true, notNull: true, description: 'Mã khoản vay (khóa chính)' },
      { name: 'loan_no', type: 'TEXT', pk: false, notNull: true, description: 'Số hợp đồng vay, ví dụ LN000001' },
      { name: 'customer_id', type: 'INTEGER', pk: false, notNull: true, fk: fk('CUSTOMERS', 'customer_id'), description: 'Khách hàng vay (khóa ngoại)' },
      { name: 'branch_id', type: 'INTEGER', pk: false, notNull: true, fk: fk('BRANCHES', 'branch_id'), description: 'Chi nhánh giải ngân (khóa ngoại)' },
      { name: 'product_type', type: 'TEXT', pk: false, notNull: true, description: 'CONSUMER (tiêu dùng), MORTGAGE (mua nhà), AUTO (mua ô tô), BUSINESS (kinh doanh)' },
      { name: 'principal_amount', type: 'NUMERIC', pk: false, notNull: true, description: 'Số tiền gốc giải ngân' },
      { name: 'outstanding_balance', type: 'NUMERIC', pk: false, notNull: true, description: 'Dư nợ gốc còn lại' },
      { name: 'interest_rate', type: 'REAL', pk: false, notNull: true, description: 'Lãi suất %/năm (minh họa)' },
      { name: 'term_months', type: 'INTEGER', pk: false, notNull: true, description: 'Kỳ hạn (tháng)' },
      { name: 'application_date', type: 'TEXT', pk: false, notNull: true, description: 'Ngày nộp hồ sơ' },
      { name: 'disbursement_date', type: 'TEXT', pk: false, notNull: false, description: 'Ngày giải ngân (NULL nếu chưa giải ngân)' },
      { name: 'maturity_date', type: 'TEXT', pk: false, notNull: false, description: 'Ngày đáo hạn' },
      { name: 'next_due_date', type: 'TEXT', pk: false, notNull: false, description: 'Kỳ trả nợ chưa thanh toán sớm nhất' },
      { name: 'closed_date', type: 'TEXT', pk: false, notNull: false, description: 'Ngày tất toán (NULL nếu chưa tất toán)' },
      { name: 'status', type: 'TEXT', pk: false, notNull: true, description: 'PENDING, ACTIVE, OVERDUE, CLOSED' },
    ],
  },
  {
    name: 'REPAYMENTS',
    description: 'Khoảng 2.000 kỳ trả nợ gần nhất của các khoản vay.',
    columns: [
      { name: 'repayment_id', type: 'INTEGER', pk: true, notNull: true, description: 'Mã kỳ trả nợ (khóa chính)' },
      { name: 'loan_id', type: 'INTEGER', pk: false, notNull: true, fk: fk('LOANS', 'loan_id'), description: 'Khoản vay (khóa ngoại)' },
      { name: 'installment_no', type: 'INTEGER', pk: false, notNull: true, description: 'Kỳ thứ mấy của khoản vay' },
      { name: 'due_date', type: 'TEXT', pk: false, notNull: true, description: 'Ngày đến hạn' },
      { name: 'paid_date', type: 'TEXT', pk: false, notNull: false, description: 'Ngày thanh toán thực tế (NULL nếu chưa trả)' },
      { name: 'amount_due', type: 'NUMERIC', pk: false, notNull: true, description: 'Số tiền phải trả kỳ này' },
      { name: 'amount_paid', type: 'NUMERIC', pk: false, notNull: true, description: 'Số tiền đã trả' },
      { name: 'status', type: 'TEXT', pk: false, notNull: true, description: 'PAID (đúng hạn), LATE (trả trễ), PARTIAL (trả một phần), MISSED (chưa trả)' },
    ],
  },
  {
    name: 'DAILY_BALANCES',
    description:
      'Số dư cuối ngày của từng tài khoản, từ 01/10 đến 31/12/2025 (dùng ở Level 06). Mỗi tài khoản có một dòng cho mỗi ngày đang mở. Số dư theo đơn vị tiền tệ của tài khoản (xem ACCOUNTS.currency). Ngoài giao dịch trong TRANSACTIONS, số dư còn thay đổi do lãi, phí, giao dịch nội bộ không có trong mẫu.',
    columns: [
      { name: 'account_id', type: 'INTEGER', pk: true, notNull: true, fk: fk('ACCOUNTS', 'account_id'), description: 'Tài khoản (khóa ngoại; cùng balance_date tạo thành khóa chính)' },
      { name: 'balance_date', type: 'TEXT', pk: true, notNull: true, description: 'Ngày chốt số dư (YYYY-MM-DD)' },
      { name: 'balance', type: 'NUMERIC', pk: false, notNull: true, description: 'Số dư cuối ngày, theo loại tiền của tài khoản' },
    ],
  },
  {
    name: 'BRANCH_REPORT_SUBMITTED',
    description: 'Số liệu các chi nhánh đã gửi báo cáo tháng 10–12/2025 (dùng ở Level 06 để đối chiếu). Có thể có sai sót.',
    columns: [
      { name: 'branch_id', type: 'INTEGER', pk: true, notNull: true, fk: fk('BRANCHES', 'branch_id'), description: 'Chi nhánh báo cáo (khóa ngoại)' },
      { name: 'report_month', type: 'TEXT', pk: true, notNull: true, description: 'Tháng báo cáo YYYY-MM' },
      {
        name: 'metric',
        type: 'TEXT',
        pk: true,
        notNull: true,
        description: 'SO_DU_CUOI_THANG (tổng số dư VND ngày cuối tháng), SO_DU_BINH_QUAN (số dư VND bình quân ngày trong tháng, làm tròn đến đồng), SO_TK_CO_SO_DU (số tài khoản VND có số dư > 0 ngày cuối tháng)',
      },
      { name: 'value', type: 'NUMERIC', pk: false, notNull: true, description: 'Giá trị chi nhánh đã báo cáo' },
    ],
  },
]

export const ERD_TEXT = `┌────────────┐ 1      N ┌─────────────┐ 1      N ┌─────────────┐ 1      N ┌──────────────┐
│  BRANCHES  │─────────▶│  CUSTOMERS  │─────────▶│  ACCOUNTS   │─────────▶│ TRANSACTIONS │
│ PK branch_id│         │PK customer_id│         │PK account_id │         │ PK txn_id     │
└────────────┘          │FK branch_id │          │FK customer_id│         │ FK account_id │
      │                 └─────────────┘          │FK branch_id  │         │ FK reversal_of│──┐
      │                        │ 1               └─────────────┘          └──────────────┘  │
      │                        │                                                 ▲          │
      │                        ▼ N                                               └──────────┘
      │                 ┌─────────────┐ 1      N ┌──────────────┐        (giao dịch đảo trỏ về
      └────────────────▶│    LOANS    │─────────▶│  REPAYMENTS  │         giao dịch gốc)
        1           N   │ PK loan_id  │          │PK repayment_id│
                        │FK customer_id│         │FK loan_id     │
                        │FK branch_id │          └──────────────┘
                        └─────────────┘`
