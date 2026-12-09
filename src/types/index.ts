/**
 * Kiểu dữ liệu dùng chung cho toàn bộ QUERYLAB ACADEMY.
 * Nội dung giáo trình (src/data) phải tuân theo các kiểu này.
 */

/* ----------------------------- Curriculum ----------------------------- */

export interface Level {
  id: string // 'L01'
  number: number
  title: string
  subtitle: string
  goal: string
  durationHours: number
  color: 'sky' | 'emerald' | 'violet' | 'amber' | 'rose' | 'slate'
  chapterIds: string[]
}

/** Thông tin rút gọn về chương: dùng cho Dashboard/Curriculum mà không cần tải nội dung. */
export interface ChapterMeta {
  id: string // 'ch01'
  number: number
  levelId: string
  title: string
  summary: string
  durationMin: number
  /** Có phần thực hành SQL chạy được trên SQLite hay không. */
  hasSqlPractice: boolean
}

/* ------------------------------ Rich text ----------------------------- */

/**
 * Văn bản hỗ trợ cú pháp rút gọn: **đậm**, `mã`, *nghiêng*.
 * Không dùng HTML để đảm bảo an toàn khi hiển thị.
 */
export type RichText = string

export type ContentBlock =
  | { type: 'p'; text: RichText }
  | { type: 'list'; items: RichText[]; ordered?: boolean }
  | { type: 'callout'; tone: 'info' | 'tip' | 'warning' | 'bank'; title?: string; text: RichText }
  | { type: 'table'; headers: string[]; rows: (string | number | null)[][]; caption?: string }
  | { type: 'code'; sql: string; caption?: string; runnable?: boolean }
  | { type: 'heading'; text: string }
  | { type: 'diagram'; text: string; caption?: string }

/* ------------------------------- Lesson ------------------------------- */

export interface SyntaxPart {
  token: string
  explain: RichText
}

export interface LessonExample {
  title: string
  description: RichText
  sql: string
  /** Cách đọc kết quả. */
  explanation: RichText
  /** Câu lệnh làm thay đổi dữ liệu: chạy trên bản sao cô lập. */
  mutates?: boolean
  /** Bảng kết quả tĩnh khi ví dụ không chạy được trên SQLite (vd: GRANT). */
  staticResult?: { headers: string[]; rows: (string | number | null)[][] }
}

export interface GuidedStep {
  instruction: RichText
  sql?: string
  explain: RichText
}

export type Difficulty = 'basic' | 'medium' | 'challenge'

export type ExerciseCheck =
  /** So sánh tập kết quả câu SQL của người học với lời giải. */
  | { mode: 'resultset'; ordered?: boolean }
  /** Chạy SQL người học (DML), sau đó chạy verifySql để so với lời giải. */
  | { mode: 'state'; verifySql: string }
  /** Bài tự luận: hiển thị đáp án mẫu để người học tự đối chiếu. */
  | { mode: 'self' }

export interface Exercise {
  id: string // 'ch06-e1'
  chapterId: string
  difficulty: Difficulty
  title: string
  prompt: RichText
  tables: string[]
  hint: RichText
  /** Lời giải SQL (hoặc đáp án mẫu với bài tự luận). */
  solution: string
  explanation: RichText
  check: ExerciseCheck
  /** Bài thuộc nhóm thực hành nghiệp vụ ngân hàng (Level 04, Level 06) – trọng số riêng. */
  banking?: boolean
  /** Script có sẵn được nạp vào ô soạn thảo (bài "đọc và sửa script cũ"). Phải chạy được nhưng không đạt khi chấm. */
  starterSql?: string
}

export interface QuizQuestion {
  id: string
  question: RichText
  options: string[]
  answer: number
  explanation: RichText
}

export interface CommonMistake {
  title: string
  wrong?: string
  right?: string
  explain: RichText
}

export interface Term {
  term: string
  meaning: RichText
}

export interface Lesson {
  id: string
  objectives: string[]
  scenario: RichText[]
  concepts: ContentBlock[]
  syntax: { code: string; parts: SyntaxPart[]; note?: RichText }
  examples: LessonExample[]
  guided: { intro: RichText; steps: GuidedStep[] }
  exercises: Exercise[]
  mistakes: CommonMistake[]
  quiz: QuizQuestion[]
  summary: RichText[]
  terms: Term[]
  /** Ghi chú khác biệt giữa SQLite và các hệ quản trị khác. */
  dialect: { sqlite: RichText; others?: { dbms: string; note: RichText }[] }
}

/* ----------------------------- Assessment ----------------------------- */

export interface LevelTest {
  levelId: string
  passScore: number // %
  extraQuestions: QuizQuestion[]
}

/* ------------------------------ Database ------------------------------ */

export interface ColumnInfo {
  name: string
  type: string
  pk: boolean
  notNull: boolean
  fk?: { table: string; column: string }
  description: string
}

export interface TableInfo {
  name: string
  description: string
  columns: ColumnInfo[]
}

export interface QueryResultSet {
  columns: string[]
  values: (string | number | null | Uint8Array)[][]
}

export interface ExecOutcome {
  ok: boolean
  results: QueryResultSet[]
  /** Số dòng bị thay đổi bởi câu lệnh DML cuối. */
  changes: number
  timeMs: number
  error?: string
  errorHint?: string
  statementCount: number
}

export interface SampleQuery {
  id: string
  title: string
  category: string
  sql: string
  description: string
}

/* ------------------------------ Progress ------------------------------ */

export type ChapterStatus = 'not-started' | 'in-progress' | 'completed'

export interface QuizAttempt {
  score: number // số câu đúng
  total: number
  at: string // ISO
}

export interface ExerciseRecord {
  status: 'attempted' | 'passed' | 'viewed-solution'
  lastSql?: string
  at: string
}

export interface ActivityEntry {
  at: string
  kind: 'lesson-open' | 'lesson-complete' | 'quiz' | 'exercise' | 'level-test' | 'final-exam'
  label: string
}

export interface GlossaryEntry {
  term: string
  category: 'SQL' | 'Database' | 'Ngân hàng' | 'Bảo mật' | 'Phân tích'
  meaning: string
  example?: string
}
