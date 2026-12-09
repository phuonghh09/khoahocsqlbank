/**
 * Bộ sinh dữ liệu GIẢ LẬP cho BANK_DEMO.
 *
 * - Tất định: dùng PRNG mulberry32 với seed cố định → mọi lần chạy cho cùng một dữ liệu.
 * - Không dùng thông tin cá nhân thật: họ tên ghép ngẫu nhiên, định danh đều đã che.
 * - Chứa dữ liệu "bẩn" có chủ đích để dạy xử lý chất lượng dữ liệu.
 */
import { DAILY_BALANCE_START, REFERENCE_DATE } from './schema'

export const SEED = 20251231

type Row = (string | number | null)[]

export interface BankDemoData {
  branches: Row[]
  customers: Row[]
  accounts: Row[]
  transactions: Row[]
  loans: Row[]
  repayments: Row[]
  dailyBalances: Row[]
  branchReports: Row[]
}

/**
 * Các sai sót CÓ CHỦ ĐÍCH trong BRANCH_REPORT_SUBMITTED (dùng cho ch29, ch31).
 * Chi nhánh của lỗi USD được chọn theo dữ liệu (chi nhánh có tổng số dư USD lớn nhất); các lỗi khác cố định.
 */
export const REPORT_ERRORS = {
  /** Cộng thẳng số dư USD vào tổng VND, không quy đổi. */
  usdNotConverted: { month: '2025-12', metric: 'SO_DU_CUOI_THANG' },
  /** Lấy số dư ngày 28/11 thay vì ngày cuối tháng 30/11. */
  wrongCutoff: { branchId: 9, month: '2025-11', metric: 'SO_DU_CUOI_THANG', usedDate: '2025-11-28' },
  /** Chia cho 30 ngày thay vì 31 ngày khi tính bình quân tháng 12. */
  wrongDayCount: { branchId: 12, month: '2025-12', metric: 'SO_DU_BINH_QUAN', usedDays: 30 },
  /** Đếm cả tài khoản số dư bằng 0. */
  countedZero: { branchId: 4, month: '2025-10', metric: 'SO_TK_CO_SO_DU' },
} as const

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ------------------------------ date helpers ------------------------------ */

const DAY = 86400000
const parse = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const isoTime = (ms: number) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ')
function addMonths(s: string, n: number, day?: number): string {
  const y = +s.slice(0, 4)
  const m = +s.slice(5, 7) - 1 + n
  const d = Math.min(day ?? +s.slice(8, 10), 28)
  return iso(Date.UTC(y, m, d))
}
const REF = parse(REFERENCE_DATE)
const pad = (n: number, w: number) => String(n).padStart(w, '0')

/* --------------------------------- names ---------------------------------- */

const FAMILY = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý', 'Đinh', 'Trương', 'Mai', 'Tạ']
const MIDDLE_M = ['Văn', 'Hữu', 'Đức', 'Minh', 'Quang', 'Công', 'Thành', 'Xuân', 'Gia', 'Tuấn']
const MIDDLE_F = ['Thị', 'Ngọc', 'Thu', 'Thanh', 'Minh', 'Phương', 'Kim', 'Bảo', 'Hải', 'Diệu']
const GIVEN_M = ['An', 'Bình', 'Cường', 'Dũng', 'Hải', 'Hiếu', 'Hoàng', 'Hùng', 'Huy', 'Khang', 'Khoa', 'Long', 'Minh', 'Nam', 'Phong', 'Phúc', 'Quân', 'Sơn', 'Tài', 'Thắng', 'Thịnh', 'Trung', 'Tuấn', 'Việt', 'Vinh']
const GIVEN_F = ['Anh', 'Chi', 'Dung', 'Giang', 'Hà', 'Hằng', 'Hạnh', 'Hoa', 'Hương', 'Lan', 'Linh', 'Mai', 'My', 'Nga', 'Ngân', 'Nhung', 'Oanh', 'Phương', 'Quyên', 'Thảo', 'Trang', 'Trâm', 'Uyên', 'Vân', 'Yến']
const CORP_PREFIX = ['Công ty TNHH', 'Công ty Cổ phần', 'Công ty TNHH MTV', 'Doanh nghiệp tư nhân']
const CORP_FIELD = ['Thương mại', 'Xây dựng', 'Vận tải', 'Thực phẩm', 'Công nghệ', 'Dệt may', 'Nông sản', 'Dược phẩm', 'Logistics', 'Nội thất']
const CORP_NAME = ['Minh Phát', 'An Khang', 'Hưng Thịnh', 'Phú Gia', 'Đại Việt', 'Tân Tiến', 'Hoàng Long', 'Sao Mai', 'Bình An', 'Thành Công', 'Kim Ngân', 'Phương Nam', 'Trường Sơn', 'Hòa Bình', 'Việt Tín']

const BRANCH_LIST: [string, string, string, string, string, string][] = [
  ['HN001', 'Chi nhánh Hoàn Kiếm', 'Hà Nội', 'Miền Bắc', '2005-03-15', 'ACTIVE'],
  ['HN002', 'Chi nhánh Cầu Giấy', 'Hà Nội', 'Miền Bắc', '2008-06-01', 'ACTIVE'],
  ['HN003', 'Chi nhánh Đống Đa', 'Hà Nội', 'Miền Bắc', '2007-09-10', 'ACTIVE'],
  ['HN004', 'Chi nhánh Long Biên', 'Hà Nội', 'Miền Bắc', '2012-04-20', 'ACTIVE'],
  ['HN005', 'Chi nhánh Hà Đông', 'Hà Nội', 'Miền Bắc', '2014-11-05', 'ACTIVE'],
  ['HP001', 'Chi nhánh Hải Phòng', 'Hải Phòng', 'Miền Bắc', '2009-02-18', 'ACTIVE'],
  ['QN001', 'Chi nhánh Hạ Long', 'Quảng Ninh', 'Miền Bắc', '2015-07-01', 'ACTIVE'],
  ['HUE01', 'Chi nhánh Huế', 'Huế', 'Miền Trung', '2011-03-26', 'ACTIVE'],
  ['DN001', 'Chi nhánh Hải Châu', 'Đà Nẵng', 'Miền Trung', '2006-08-08', 'ACTIVE'],
  ['DN002', 'Chi nhánh Sơn Trà', 'Đà Nẵng', 'Miền Trung', '2016-01-12', 'ACTIVE'],
  ['NT001', 'Chi nhánh Nha Trang', 'Khánh Hòa', 'Miền Trung', '2013-05-19', 'ACTIVE'],
  ['HCM01', 'Chi nhánh Quận 1', 'TP. Hồ Chí Minh', 'Miền Nam', '2004-10-01', 'ACTIVE'],
  ['HCM02', 'Chi nhánh Tân Bình', 'TP. Hồ Chí Minh', 'Miền Nam', '2007-12-03', 'ACTIVE'],
  ['HCM03', 'Chi nhánh Thủ Đức', 'TP. Hồ Chí Minh', 'Miền Nam', '2010-06-15', 'ACTIVE'],
  ['HCM04', 'Chi nhánh Quận 7', 'TP. Hồ Chí Minh', 'Miền Nam', '2012-09-09', 'ACTIVE'],
  ['HCM05', 'Chi nhánh Gò Vấp', 'TP. Hồ Chí Minh', 'Miền Nam', '2017-03-30', 'ACTIVE'],
  ['BD001', 'Chi nhánh Thủ Dầu Một', 'Bình Dương', 'Miền Nam', '2013-08-22', 'ACTIVE'],
  ['CT001', 'Chi nhánh Ninh Kiều', 'Cần Thơ', 'Miền Nam', '2009-11-11', 'ACTIVE'],
  ['CT002', 'Chi nhánh Cái Răng', 'Cần Thơ', 'Miền Nam', '2019-04-01', 'ACTIVE'],
  ['PQ001', 'Chi nhánh Phú Quốc', 'Kiên Giang', 'Miền Nam', '2018-12-01', 'CLOSED'],
]
/** Trọng số phân bổ khách hàng cho 19 chi nhánh đang hoạt động. */
const BRANCH_WEIGHT = [9, 8, 7, 5, 5, 6, 4, 4, 6, 4, 4, 10, 8, 6, 6, 4, 5, 5, 3]

interface Cust {
  id: number
  type: 'INDIVIDUAL' | 'CORPORATE'
  segment: string
  branch: number
  status: string
  joined: string
  city: string
}
interface Acc {
  id: number
  customer: number
  type: string
  currency: string
  open: string
  close: string | null
  status: string
  segment: string
}
interface Txn {
  ms: number
  account: number
  type: string
  amount: number
  channel: string
  status: string
  description: string | null
  reversalOf: Txn | null
  id?: number
}

export function generateBankDemo(seed = SEED): BankDemoData {
  const rnd = mulberry32(seed)
  const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)]
  const chance = (p: number) => rnd() < p
  function weighted<T>(pairs: [T, number][]): T {
    const total = pairs.reduce((s, p) => s + p[1], 0)
    let r = rnd() * total
    for (const [v, w] of pairs) {
      r -= w
      if (r < 0) return v
    }
    return pairs[pairs.length - 1][0]
  }
  /** Phân phối log-đều trong [min, max], làm tròn theo step. */
  const logAmount = (min: number, max: number, step = 1000) => {
    const v = Math.exp(Math.log(min) + rnd() * (Math.log(max) - Math.log(min)))
    return Math.max(step, Math.round(v / step) * step)
  }
  const dateBetween = (from: string, to: string) => {
    const a = parse(from)
    const b = parse(to)
    return iso(a + Math.floor(rnd() * ((b - a) / DAY + 1)) * DAY)
  }

  /* ------------------------------- BRANCHES ------------------------------- */
  const branches: Row[] = BRANCH_LIST.map((b, i) => [i + 1, ...b])

  /* ------------------------------- CUSTOMERS ------------------------------ */
  const customers: Row[] = []
  const custs: Cust[] = []
  const DUP_START = 989 // 12 hồ sơ cuối là bản trùng có chủ đích
  for (let id = 1; id <= 1000; id++) {
    if (id >= DUP_START) {
      // Hồ sơ trùng: cùng họ tên, ngày sinh, giấy tờ với một khách hàng cá nhân trước đó.
      let src: Row
      do src = customers[int(0, 900)]
      while (src[5] !== 'INDIVIDUAL' || src[4] === null)
      const branch = chance(0.5) ? (src[7] as number) : weighted(BRANCH_WEIGHT.map((w, i) => [i + 1, w] as [number, number]))
      const joined = dateBetween('2024-01-01', '2025-12-15')
      const status = chance(0.7) ? 'ACTIVE' : 'INACTIVE'
      const row: Row = [id, `CIF${pad(id, 6)}`, src[2], src[3], src[4], 'INDIVIDUAL', src[6], branch, src[8], chance(0.5) ? src[9] : null, null, BRANCH_LIST[branch - 1][2], src[12], chance(0.5) ? 'PENDING' : null, status, joined]
      customers.push(row)
      custs.push({ id, type: 'INDIVIDUAL', segment: src[6] as string, branch, status, joined, city: row[11] as string })
      continue
    }
    const type = chance(0.1) ? 'CORPORATE' : 'INDIVIDUAL'
    const branch = weighted(BRANCH_WEIGHT.map((w, i) => [i + 1, w] as [number, number]))
    const city = chance(0.92) ? BRANCH_LIST[branch - 1][2] : pick(BRANCH_LIST)[2]
    let name: string
    let gender: string | null = null
    let dob: string | null = null
    let segment: string
    let income: number | null = null
    let idMasked: string
    if (type === 'INDIVIDUAL') {
      const male = chance(0.5)
      name = male ? `${pick(FAMILY)} ${pick(MIDDLE_M)} ${pick(GIVEN_M)}` : `${pick(FAMILY)} ${pick(MIDDLE_F)} ${pick(GIVEN_F)}`
      gender = chance(0.02) ? null : male ? 'M' : 'F'
      dob = chance(0.015) ? null : dateBetween('1955-01-01', '2005-12-31')
      segment = weighted([['MASS', 65], ['AFFLUENT', 25], ['PRIORITY', 10]])
      const range: Record<string, [number, number]> = { MASS: [5e6, 25e6], AFFLUENT: [25e6, 80e6], PRIORITY: [80e6, 300e6] }
      income = chance(0.1) ? null : logAmount(range[segment][0], range[segment][1], 500000)
      idMasked = `*********${pad(int(0, 999), 3)}`
      if (chance(0.02)) name = `  ${name} ` // khoảng trắng thừa
      else if (chance(0.015)) name = name.toLowerCase() // viết thường
    } else {
      name = `${pick(CORP_PREFIX)} ${pick(CORP_FIELD)} ${pick(CORP_NAME)}`
      segment = weighted([['SME', 75], ['CORPORATE', 25]])
      idMasked = `MST******${pad(int(0, 9999), 4)}`
    }
    const joined = dateBetween('2008-01-01', '2025-12-15')
    const kyc = weighted<string | null>([['VERIFIED', 80], ['PENDING', 8], ['EXPIRED', 8], [null, 4]])
    const status = weighted([['ACTIVE', 85], ['INACTIVE', 10], ['CLOSED', 5]])
    const phone = chance(0.06) ? null : `09******${pad(int(0, 99), 2)}`
    let email: string | null = chance(0.2) ? null : `kh${pad(id, 6)}@example.com`
    if (email && chance(0.03)) email = email.toUpperCase()
    customers.push([id, `CIF${pad(id, 6)}`, name, gender, dob, type, segment, branch, idMasked, phone, email, city, income, kyc, status, joined])
    custs.push({ id, type, segment, branch, status, joined, city })
  }

  /* -------------------------------- ACCOUNTS ------------------------------ */
  const eligible = custs.filter(() => !chance(0.05)) // ~5% khách hàng chưa có tài khoản
  const plan = new Map<number, number>()
  eligible.forEach((c) => plan.set(c.id, 1))
  let extra = 1500 - eligible.length
  while (extra > 0) {
    const c = pick(eligible)
    const boost = c.segment === 'PRIORITY' || c.type === 'CORPORATE' ? 0.9 : 0.45
    if ((plan.get(c.id) ?? 0) < 5 && chance(boost)) {
      plan.set(c.id, (plan.get(c.id) ?? 0) + 1)
      extra--
    }
  }
  const accounts: Row[] = []
  const accs: Acc[] = []
  let accId = 0
  for (const c of custs) {
    const n = plan.get(c.id) ?? 0
    for (let k = 0; k < n; k++) {
      accId++
      const type = k === 0 ? (chance(0.88) ? 'CURRENT' : 'SAVINGS') : weighted([['SAVINGS', 55], ['TERM_DEPOSIT', 30], ['CURRENT', 15]])
      const currency = k > 0 && chance(0.05) ? 'USD' : 'VND'
      let status: string
      if (c.status === 'CLOSED') status = 'CLOSED'
      else if (c.status === 'INACTIVE') status = chance(0.7) ? 'DORMANT' : 'ACTIVE'
      else status = weighted([['ACTIVE', 88], ['DORMANT', 5], ['CLOSED', 4], ['PENDING', 3]])
      let open = dateBetween(c.joined, '2025-12-20')
      if (status === 'PENDING') open = dateBetween('2025-12-15', '2025-12-30')
      let close: string | null = null
      if (status === 'CLOSED') close = dateBetween(open < '2024-01-01' ? '2024-01-01' : open, '2025-12-28')
      const mult = { MASS: 1, AFFLUENT: 3, PRIORITY: 10, SME: 6, CORPORATE: 20 }[c.segment] ?? 1
      let balance = 0
      if (status !== 'CLOSED' && status !== 'PENDING') {
        if (currency === 'USD') balance = Math.round(logAmount(100, 50000, 1) * 100 + int(0, 99)) / 100
        else if (type === 'CURRENT') balance = Math.min(logAmount(50000, 60e6) * mult, 30e9)
        else if (type === 'SAVINGS') balance = Math.min(logAmount(5e6, 300e6) * mult, 30e9)
        else balance = Math.min(logAmount(50e6, 800e6) * mult, 50e9)
        if (status === 'DORMANT') balance = Math.round(balance / 50 / 1000) * 1000
      }
      let rate: number | null = null
      if (type === 'CURRENT') rate = chance(0.1) ? null : 0.1
      else if (type === 'SAVINGS') rate = Math.round((0.5 + rnd() * 2.5) * 10) / 10
      else rate = Math.round((4 + rnd() * 2.5) * 10) / 10
      // ~6% tài khoản mở ở chi nhánh khác chi nhánh quản lý khách hàng
      const branch = chance(0.06) ? int(1, 19) : c.branch
      accounts.push([accId, `TK${pad(accId, 8)}`, c.id, branch, type, currency, balance, rate, open, close, status])
      accs.push({ id: accId, customer: c.id, type, currency, open, close, status, segment: c.segment })
    }
  }

  /* ------------------------------ TRANSACTIONS ---------------------------- */
  const YEAR_START = parse('2025-01-01')
  const txAccounts = accs.filter(
    (a) => a.currency === 'VND' && a.open <= '2025-12-20' && (a.status === 'ACTIVE' || (a.status === 'CLOSED' && a.close !== null && a.close >= '2025-02-01')),
  )
  const txWeights = txAccounts.map((a) => [a, a.type === 'CURRENT' ? 6 : a.type === 'SAVINGS' ? 1 : 0.3] as [Acc, number])
  const bounds = (a: Acc): [number, number] => {
    const from = Math.max(YEAR_START, parse(a.open))
    const to = a.close ? parse(a.close) : REF
    return [from, to + DAY - 1000]
  }
  const timeIn = (a: Acc, night = false) => {
    const [from, to] = bounds(a)
    const day = from + Math.floor(rnd() * Math.max(1, Math.floor((to - from) / DAY))) * DAY
    const dayStart = day - (day % DAY)
    const hour = night ? int(0, 3) : weighted([[7, 3], [8, 6], [9, 9], [10, 10], [11, 9], [12, 6], [13, 6], [14, 8], [15, 8], [16, 7], [17, 6], [18, 5], [19, 5], [20, 4], [21, 3], [22, 2], [23, 1]])
    return dayStart + hour * 3600000 + int(0, 59) * 60000 + int(0, 59) * 1000
  }
  const DESC: Record<string, string[]> = {
    'DEBIT-ATM': ['Rút tiền ATM'],
    'DEBIT-POS': ['Thanh toán thẻ tại POS', 'Thanh toán siêu thị', 'Thanh toán nhà hàng'],
    'DEBIT-MOBILE': ['Chuyển khoản đi', 'Thanh toán hóa đơn điện', 'Thanh toán hóa đơn nước', 'Nạp tiền điện thoại', 'Chuyển khoản nhanh'],
    'DEBIT-INTERNET': ['Chuyển khoản đi', 'Thanh toán học phí', 'Thanh toán bảo hiểm', 'Chuyển khoản liên ngân hàng'],
    'DEBIT-COUNTER': ['Rút tiền mặt tại quầy', 'Chuyển khoản tại quầy'],
    'CREDIT-ATM': ['Nộp tiền qua ATM'],
    'CREDIT-MOBILE': ['Nhận chuyển khoản', 'Nhận chuyển khoản nhanh'],
    'CREDIT-INTERNET': ['Nhận chuyển khoản', 'Nhận lương', 'Nhận tiền hàng'],
    'CREDIT-COUNTER': ['Nộp tiền mặt tại quầy', 'Nhận chuyển khoản tại quầy'],
  }
  const makeTxn = (a: Acc, opts: Partial<Txn> = {}): Txn => {
    const type = opts.type ?? (chance(0.55) ? 'DEBIT' : 'CREDIT')
    const channel = opts.channel ?? (type === 'DEBIT' ? weighted([['MOBILE', 40], ['INTERNET', 15], ['ATM', 18], ['COUNTER', 12], ['POS', 15]]) : weighted([['MOBILE', 45], ['INTERNET', 25], ['ATM', 8], ['COUNTER', 22]]))
    const big = a.segment === 'CORPORATE' || a.segment === 'SME' || a.segment === 'PRIORITY'
    let amount: number
    if (channel === 'ATM') amount = logAmount(100000, 10e6, 50000)
    else if (channel === 'POS') amount = logAmount(50000, 20e6)
    else if (channel === 'COUNTER') amount = logAmount(1e6, big ? 450e6 : 150e6)
    else amount = logAmount(50000, big ? 300e6 : 80e6)
    const ms = opts.ms ?? timeIn(a)
    const lateDec = ms >= parse('2025-12-30')
    const status = opts.status ?? (lateDec && chance(0.15) ? 'PENDING' : chance(0.05) ? 'FAILED' : 'SUCCESS')
    const description = opts.description !== undefined ? opts.description : chance(0.03) ? null : pick(DESC[`${type}-${channel}`] ?? ['Giao dịch khác'])
    return { ms, account: a.id, type, amount: opts.amount ?? amount, channel, status, description, reversalOf: null }
  }

  const txns: Txn[] = []
  // (1) Giao dịch giá trị lớn: >= 500 triệu, tài khoản doanh nghiệp/ưu tiên
  const bigAccs = txAccounts.filter((a) => a.segment === 'CORPORATE' || a.segment === 'SME' || a.segment === 'PRIORITY')
  for (let i = 0; i < 40; i++) {
    const a = pick(bigAccs)
    txns.push(makeTxn(a, { channel: chance(0.5) ? 'COUNTER' : 'INTERNET', amount: logAmount(500e6, 5e9, 1e6), status: 'SUCCESS' }))
  }
  // (2) Mẫu minh họa "chia nhỏ giao dịch": nhiều lần nộp tiền 280–299 triệu trong cùng một ngày
  for (let i = 0; i < 6; i++) {
    const a = pick(txAccounts.filter((x) => x.type === 'CURRENT'))
    const base = timeIn(a)
    const dayStart = base - (base % DAY)
    const n = int(3, 4)
    for (let k = 0; k < n; k++) {
      txns.push(makeTxn(a, { type: 'CREDIT', channel: 'COUNTER', amount: int(280, 299) * 1e6, status: 'SUCCESS', description: 'Nộp tiền mặt tại quầy', ms: dayStart + (9 + k * 2) * 3600000 + int(0, 59) * 60000 }))
    }
  }
  // (3) Giao dịch ban đêm (00:00–03:59)
  for (let i = 0; i < 120; i++) {
    const a = pick(txAccounts)
    const t = makeTxn(a, { channel: chance(0.5) ? 'MOBILE' : 'INTERNET' })
    t.ms = timeIn(a, true)
    txns.push(t)
  }
  // (4) Cặp giao dịch có thể bị ghi trùng (cùng tài khoản, số tiền, cách nhau < 1 phút)
  for (let i = 0; i < 15; i++) {
    const a = pick(txAccounts)
    const t = makeTxn(a, { status: 'SUCCESS', channel: 'MOBILE' })
    txns.push(t, { ...t, ms: t.ms + int(5, 50) * 1000 })
  }
  const special = txns.length
  const REVERSALS = 120
  const baseCount = 10000 - special - REVERSALS
  for (let i = 0; i < baseCount; i++) txns.push(makeTxn(weighted(txWeights)))
  // (5) Giao dịch đảo
  let made = 0
  while (made < REVERSALS) {
    const orig = txns[int(special, txns.length - 1)]
    if (orig.status !== 'SUCCESS' || orig.reversalOf || orig.channel === 'ATM') continue
    const a = accs[orig.account - 1]
    const [, to] = bounds(a)
    const ms = Math.min(orig.ms + int(1, 48) * 3600000, to)
    if (ms <= orig.ms) continue
    orig.status = 'REVERSED'
    txns.push({ ms, account: orig.account, type: orig.type === 'DEBIT' ? 'CREDIT' : 'DEBIT', amount: orig.amount, channel: orig.channel, status: 'SUCCESS', description: null, reversalOf: orig })
    made++
  }
  txns.sort((x, y) => x.ms - y.ms || x.account - y.account)
  txns.forEach((t, i) => (t.id = i + 1))
  const transactions: Row[] = txns.map((t) => [
    t.id!,
    t.account,
    isoTime(t.ms),
    t.type,
    t.amount,
    t.channel,
    t.status,
    t.reversalOf ? `Đảo giao dịch #${t.reversalOf.id}` : t.description,
    t.reversalOf ? t.reversalOf.id! : null,
  ])

  /* ------------------------------ LOANS & REPAYMENTS ---------------------- */
  const loans: Row[] = []
  const repayments: Row[] = []
  const borrowers = custs.filter((c) => c.status !== 'CLOSED' && c.id < DUP_START)
  let repId = 0
  for (let id = 1; id <= 500; id++) {
    const c = pick(borrowers)
    const product = c.type === 'CORPORATE' ? 'BUSINESS' : weighted([['CONSUMER', 50], ['MORTGAGE', 25], ['AUTO', 20], ['BUSINESS', 5]])
    const spec: Record<string, { p: [number, number]; t: number[]; r: [number, number] }> = {
      CONSUMER: { p: [20e6, 500e6], t: [12, 24, 36, 48, 60], r: [12, 20] },
      MORTGAGE: { p: [500e6, 5e9], t: [120, 180, 240, 300], r: [7, 11] },
      AUTO: { p: [300e6, 1.5e9], t: [36, 48, 60, 72, 84], r: [8, 12] },
      BUSINESS: { p: [500e6, 20e9], t: [12, 24, 36, 48, 60], r: [7, 12] },
    }
    const s = spec[product]
    const principal = logAmount(s.p[0], s.p[1], 1e6)
    const status = weighted([['ACTIVE', 62], ['OVERDUE', 18], ['CLOSED', 14], ['PENDING', 6]])
    let term = pick(s.t)
    const dpdRange = weighted<[number, number]>([[[1, 10], 25], [[11, 30], 25], [[31, 90], 25], [[91, 180], 13], [[181, 400], 12]])
    const overdueDpd = int(dpdRange[0], dpdRange[1])
    const rate = Math.round((s.r[0] + rnd() * (s.r[1] - s.r[0])) * 100) / 100
    let disb: string | null = null
    let maturity: string | null = null
    let nextDue: string | null = null
    let closed: string | null = null
    let outstanding = 0
    let app: string
    const branch = chance(0.9) ? c.branch : int(1, 19)
    const installment = (bal: number) => Math.round((principal / term + (bal * rate) / 1200) / 1000) * 1000

    if (status === 'PENDING') {
      app = dateBetween('2025-11-15', '2025-12-30')
    } else {
      if (status === 'CLOSED') {
        term = Math.min(term, 60)
        disb = dateBetween('2018-01-01', '2023-06-30')
      } else if (status === 'OVERDUE') {
        // chọn số ngày quá hạn (DPD) mục tiêu trước, rồi chọn ngày giải ngân phù hợp
        const lower = addMonths(REFERENCE_DATE, -(term - 1))
        const upper = addMonths(REFERENCE_DATE, -(Math.ceil(overdueDpd / 30) + 2))
        disb = dateBetween(lower < upper ? lower : upper, upper)
      } else {
        // khoản vay đang hoạt động phải chưa tới ngày đáo hạn
        const lower = addMonths(REFERENCE_DATE, -(term - 1))
        disb = dateBetween(lower > '2019-01-01' ? lower : '2019-01-01', '2025-10-31')
      }
      if (disb < c.joined && status !== 'CLOSED') disb = c.joined > '2025-10-31' ? '2025-10-31' : c.joined
      app = iso(parse(disb) - int(3, 30) * DAY)
      maturity = addMonths(disb, term)
      const dueDay = Math.min(+disb.slice(8, 10), 28)
      const dueOf = (k: number) => addMonths(disb!, k, dueDay)
      // số kỳ đã đến hạn tính tới ngày tham chiếu
      let dueCount = 0
      while (dueOf(dueCount + 1) <= REFERENCE_DATE && dueCount < term) dueCount++

      if (status === 'CLOSED') {
        const lastK = Math.max(2, Math.min(term, dueCount, int(Math.floor(term * 0.5), term)))
        closed = dueOf(lastK)
        if (closed > REFERENCE_DATE) closed = REFERENCE_DATE
        const keep = int(2, 5)
        for (let k = Math.max(1, lastK - keep + 1); k <= lastK; k++) {
          const due = dueOf(k)
          const late = chance(0.1)
          const paid = iso(parse(due) + (late ? int(1, 15) : -int(0, 3)) * DAY)
          const amt = installment(principal * (1 - (k - 1) / term))
          repayments.push([++repId, id, k, due, paid, amt, amt, late ? 'LATE' : 'PAID'])
        }
      } else if (status === 'ACTIVE') {
        const paidK = dueCount
        outstanding = Math.round((principal * Math.max(0.05, 1 - paidK / term) * (0.95 + rnd() * 0.08)) / 1000) * 1000
        nextDue = dueOf(paidK + 1)
        const keep = int(2, 6)
        for (let k = Math.max(1, paidK - keep + 1); k <= paidK; k++) {
          const due = dueOf(k)
          const late = chance(0.15)
          const paid = iso(parse(due) + (late ? int(1, 20) : -int(0, 5)) * DAY)
          const amt = installment(principal * (1 - (k - 1) / term))
          repayments.push([++repId, id, k, due, paid, amt, amt, late ? 'LATE' : 'PAID'])
        }
      } else {
        // OVERDUE: chọn DPD mục tiêu rồi tìm kỳ chưa trả sớm nhất tương ứng
        const dpd = overdueDpd
        let firstMissed = dueCount
        while (firstMissed > 1 && parse(REFERENCE_DATE) - parse(dueOf(firstMissed)) < dpd * DAY) firstMissed--
        if (parse(dueOf(firstMissed)) >= REF) firstMissed = Math.max(1, dueCount)
        nextDue = dueOf(firstMissed)
        outstanding = Math.round((principal * Math.max(0.1, 1 - (firstMissed - 1) / term) * (0.97 + rnd() * 0.05)) / 1000) * 1000
        const keepPaid = int(1, 4)
        for (let k = Math.max(1, firstMissed - keepPaid); k < firstMissed; k++) {
          const due = dueOf(k)
          const late = chance(0.35)
          const paid = iso(parse(due) + (late ? int(1, 25) : -int(0, 3)) * DAY)
          const amt = installment(principal * (1 - (k - 1) / term))
          repayments.push([++repId, id, k, due, paid, amt, amt, late ? 'LATE' : 'PAID'])
        }
        for (let k = firstMissed; k <= Math.max(firstMissed, dueCount); k++) {
          const due = dueOf(k)
          if (due > REFERENCE_DATE) break
          const amt = installment(outstanding)
          if (k === firstMissed && chance(0.25)) {
            const part = Math.round(amt / 2 / 1000) * 1000
            const paid = iso(Math.min(parse(due) + int(1, 10) * DAY, REF))
            repayments.push([++repId, id, k, due, paid, amt, part, 'PARTIAL'])
          } else repayments.push([++repId, id, k, due, null, amt, 0, 'MISSED'])
        }
      }
    }
    loans.push([id, `LN${pad(id, 6)}`, c.id, branch, product, principal, outstanding, rate, term, app, disb, maturity, nextDue, closed, status])
  }

  /* ------------------------- DAILY_BALANCES (Level 06) -------------------- */
  // Không dùng rnd() ở đây: 5 bảng ở trên giữ nguyên, mọi con số trong các chương cũ không đổi.
  // Số dư cuối ngày d = số dư ngày 31/12 − dòng tiền ròng của giao dịch sau ngày d (SUCCESS và REVERSED đều đã ghi sổ),
  // cộng thêm "biến động khác" (lãi, phí, giao dịch nội bộ không có trong mẫu) vừa đủ để số dư không âm.
  const START = parse(DAILY_BALANCE_START)
  const N_DAYS = (REF - START) / DAY + 1
  const days = Array.from({ length: N_DAYS }, (_, i) => iso(START + i * DAY))
  const dayIndex = (s: string) => (parse(s) - START) / DAY
  // dòng tiền ròng theo (tài khoản, chỉ số ngày) – chỉ cần các ngày trong quý 4
  const netByAcc = new Map<number, Float64Array>()
  for (const t of txns) {
    if ((t.status !== 'SUCCESS' && t.status !== 'REVERSED') || t.ms < START) continue
    const i = Math.floor((t.ms - START) / DAY)
    let arr = netByAcc.get(t.account)
    if (!arr) netByAcc.set(t.account, (arr = new Float64Array(N_DAYS)))
    arr[i] += t.type === 'CREDIT' ? t.amount : -t.amount
  }
  const dailyBalances: Row[] = []
  /** Số dư theo tài khoản, chỉ số ngày (NaN = ngày tài khoản chưa mở / đã đóng). */
  const balOf = new Map<number, Float64Array>()
  for (const a of accounts) {
    const [accIdA, , , , , currency, endBalance, , open, close] = a as [number, string, number, number, string, string, number, number | null, string, string | null]
    const first = Math.max(0, dayIndex(open))
    const last = Math.min(N_DAYS - 1, close ? dayIndex(close) : N_DAYS - 1)
    if (first > last) continue
    const net = netByAcc.get(accIdA)
    const bal = new Float64Array(N_DAYS).fill(NaN)
    // đi lùi từ 31/12: số dư cuối ngày trước = số dư cuối ngày này − dòng tiền ròng trong ngày này
    let running = endBalance
    for (let i = N_DAYS - 1; i >= first; i--) {
      if (i <= last) bal[i] = running
      running -= net ? net[i] : 0
    }
    let extra = 0
    for (let i = last; i >= first; i--) {
      extra = Math.max(extra, -bal[i])
      const v = bal[i] + extra
      bal[i] = currency === 'USD' ? Math.round(v * 100) / 100 : Math.round(v)
    }
    for (let i = first; i <= last; i++) dailyBalances.push([accIdA, days[i], bal[i]])
    balOf.set(accIdA, bal)
  }

  /* -------------------- BRANCH_REPORT_SUBMITTED (Level 06) ---------------- */
  const months: [string, string, number][] = [
    ['2025-10', '2025-10-31', 31],
    ['2025-11', '2025-11-30', 30],
    ['2025-12', '2025-12-31', 31],
  ]
  const at = (acc: number, day: number) => balOf.get(acc)?.[day] ?? NaN
  const accMeta = accounts.map((a) => ({ id: a[0] as number, branch: a[3] as number, currency: a[5] as string }))
  const byBranch = (list: typeof accMeta) => {
    const m = new Map<number, number[]>()
    for (const a of list) m.set(a.branch, [...(m.get(a.branch) ?? []), a.id])
    return m
  }
  const vndByBranch = byBranch(accMeta.filter((a) => a.currency === 'VND'))
  const usdByBranch = byBranch(accMeta.filter((a) => a.currency === 'USD'))
  const sumAt = (branch: number, day: number, m = vndByBranch) => (m.get(branch) ?? []).reduce((s, id) => s + (at(id, day) || 0), 0)
  const usdAt = (branch: number) => sumAt(branch, N_DAYS - 1, usdByBranch)
  const reportBranches = [...vndByBranch.keys()].sort((x, y) => x - y)
  const usdBranch = reportBranches.reduce((best, b) => (usdAt(b) > usdAt(best) ? b : best), reportBranches[0])
  const E = REPORT_ERRORS
  const branchReports: Row[] = []
  for (const b of reportBranches) {
    const ids = vndByBranch.get(b)!
    for (const [month, endDate, dayCount] of months) {
      const end = dayIndex(endDate)
      let endTotal = sumAt(b, end)
      let avgDays = dayCount
      let positive = ids.filter((id) => at(id, end) > 0).length
      if (b === usdBranch && month === E.usdNotConverted.month) endTotal += usdAt(b)
      if (b === E.wrongCutoff.branchId && month === E.wrongCutoff.month) endTotal = sumAt(b, dayIndex(E.wrongCutoff.usedDate))
      if (b === E.wrongDayCount.branchId && month === E.wrongDayCount.month) avgDays = E.wrongDayCount.usedDays
      if (b === E.countedZero.branchId && month === E.countedZero.month) positive = ids.filter((id) => !Number.isNaN(at(id, end))).length
      let total = 0
      for (let d = end - dayCount + 1; d <= end; d++) total += sumAt(b, d)
      branchReports.push([b, month, 'SO_DU_CUOI_THANG', Math.round(endTotal * 100) / 100], [b, month, 'SO_DU_BINH_QUAN', Math.round(total / avgDays)], [b, month, 'SO_TK_CO_SO_DU', positive])
    }
  }

  return { branches, customers, accounts, transactions, loans, repayments, dailyBalances, branchReports }
}

/** Câu lệnh INSERT có tham số cho từng bảng (dùng chung cho trình duyệt và test). */
export const INSERT_SQL: Record<keyof BankDemoData, string> = {
  branches: 'INSERT INTO BRANCHES VALUES (?,?,?,?,?,?,?)',
  customers: 'INSERT INTO CUSTOMERS VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
  accounts: 'INSERT INTO ACCOUNTS VALUES (?,?,?,?,?,?,?,?,?,?,?)',
  transactions: 'INSERT INTO TRANSACTIONS VALUES (?,?,?,?,?,?,?,?,?)',
  loans: 'INSERT INTO LOANS VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
  repayments: 'INSERT INTO REPAYMENTS VALUES (?,?,?,?,?,?,?,?)',
  dailyBalances: 'INSERT INTO DAILY_BALANCES VALUES (?,?,?)',
  branchReports: 'INSERT INTO BRANCH_REPORT_SUBMITTED VALUES (?,?,?,?)',
}
