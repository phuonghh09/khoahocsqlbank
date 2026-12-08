import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/primitives'

export default function NotFoundPage() {
  return (
    <EmptyState title="Không tìm thấy trang">
      Đường dẫn này không tồn tại. <Link to="/" className="font-medium text-brand-600 underline">Về Dashboard</Link>
    </EmptyState>
  )
}
