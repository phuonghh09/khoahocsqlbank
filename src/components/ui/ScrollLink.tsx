import type { AnchorHTMLAttributes, MouseEvent } from 'react'

export const SCROLL_TARGET_EVENT = 'querylab:scroll-target'

/**
 * Link cuộn tới một phần tử trong trang.
 * App dùng HashRouter (#/lessons/ch07), nên <a href="#id"> thường sẽ ghi đè route và ra trang 404.
 * Component này chặn điều hướng mặc định, chỉ cuộn tới phần tử có id tương ứng.
 */
export function ScrollLink({ to, onClick, ...rest }: { to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    const el = document.getElementById(to)
    if (el) {
      // Báo cho useScrollSpy biết đích đến, để mục lục sáng ngay mục được bấm thay vì lướt qua các mục ở giữa.
      window.dispatchEvent(new CustomEvent(SCROLL_TARGET_EVENT, { detail: to }))
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      // Đưa focus tới phần đích cho người dùng bàn phím / trình đọc màn hình, không cuộn lại lần nữa.
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
      el.focus({ preventScroll: true })
    }
    onClick?.(e)
  }
  return <a href={`#${to}`} onClick={handle} {...rest} />
}
