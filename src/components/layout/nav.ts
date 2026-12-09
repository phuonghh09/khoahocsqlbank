import { BookOpen, BriefcaseBusiness, ClipboardCheck, Database, LayoutDashboard, LibraryBig, PenSquare, Settings, TrendingUp } from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/curriculum', label: 'Giáo trình', Icon: BookOpen },
  { to: '/playground', label: 'SQL Playground', Icon: Database },
  { to: '/exercises', label: 'Bài tập', Icon: PenSquare },
  { to: '/quiz', label: 'Kiểm tra', Icon: ClipboardCheck },
  { to: '/progress', label: 'Tiến độ', Icon: TrendingUp },
  { to: '/glossary', label: 'Thuật ngữ', Icon: LibraryBig },
  { to: '/workplace', label: 'Áp dụng vào công việc', Icon: BriefcaseBusiness },
  { to: '/settings', label: 'Cài đặt', Icon: Settings },
] as const
