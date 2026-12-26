import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ChevronDown, X, Expand, Shrink, GripVertical } from 'lucide-react'
import { Children, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { get, useStudy, useText, change } from '../stores/study'

type Btn = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: LucideIcon
  label: string
  active?: boolean
  size?: number
}
export function Button({ icon: Icon, label, active, children, className = '', size = 17, ...rest }: Btn) {
  // Use the displayed words for voice control. The title adds a description,
  // and supplies a name when compact layouts hide the text. Icon-only buttons
  // always receive an explicit name.
  const iconOnly = Children.toArray(children).length === 0
  return (
    <button
      type="button"
      aria-label={iconOnly ? label : undefined}
      title={label}
      aria-pressed={active}
      className={'btn ' + className + (active ? ' active' : '')}
      {...rest}
    >
      {Icon && <Icon size={size} aria-hidden />}
      {children}
    </button>
  )
}
export const Split = () => <i className="split" aria-hidden />
export function Brand() {
  return (
    <div className="brand">
      <img src={import.meta.env.BASE_URL + 'icon.svg'} alt="" width="28" height="28" />
      <span>AnatoSlice</span>
    </div>
  )
}
export function Pop({
  label,
  icon: Icon,
  text,
  children,
  side = '',
  id,
}: {
  id?: string
  label: string
  icon?: LucideIcon
  text?: ReactNode
  children: ReactNode
  side?: string
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const menu = popup.current
      if (!menu || !root.current) return
      const r = root.current.getBoundingClientRect()
      const x = side === 'end' ? r.right - menu.offsetWidth : r.left
      const y =
        side === 'up' || (r.bottom + menu.offsetHeight > innerHeight - 10 && r.top > innerHeight / 2)
          ? r.top - menu.offsetHeight - 6
          : r.bottom + 6
      menu.style.left = Math.max(6, Math.min(innerWidth - menu.offsetWidth - 6, x)) + 'px'
      menu.style.top = Math.max(6, Math.min(innerHeight - menu.offsetHeight - 6, y)) + 'px'
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, side])
  useEffect(() => {
    if (!open) return
    const click = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        root.current?.querySelector('button')?.focus()
      }
    }
    window.addEventListener('pointerdown', click)
    window.addEventListener('focusin', click)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('pointerdown', click)
      window.removeEventListener('focusin', click)
      window.removeEventListener('keydown', esc)
    }
  }, [open])
  return (
    <div className="pop" ref={root}>
      <Button id={id} label={label} aria-expanded={open} icon={Icon} onClick={() => setOpen(!open)}>
        {text}
        {text && <ChevronDown size={13} />}
      </Button>
      {open && (
        <div
          ref={popup}
          className={'menu ' + side}
          onClick={(e) => {
            if ((e.target as Element).closest('button:not([data-keep])')) setOpen(false)
          }}
        >
          {children}
        </div>
      )}
    </div>
  )
}
export function Modal({
  title,
  children,
  small = false,
}: {
  title: string
  children: ReactNode
  small?: boolean
}) {
  const el = useRef<HTMLDialogElement>(null),
    t = useText()
  useEffect(() => {
    const dlg = el.current!
    const control = document.activeElement as HTMLElement
    dlg.showModal()
    dlg.querySelector<HTMLInputElement>('#note-text')?.focus()
    return () => {
      dlg.close()
      control?.focus()
    }
  }, [])
  return (
    <dialog
      ref={el}
      aria-label={title}
      className={small ? 'small' : ''}
      onCancel={() => change({ modal: 'none', pending: undefined })}
      onClick={(e) => {
        if (e.target === el.current) change({ modal: 'none', pending: undefined })
      }}
    >
      <article>
        <header>
          <h2>{title}</h2>
          <Button
            label={t('Đóng', 'Close')}
            icon={X}
            onClick={() => change({ modal: 'none', pending: undefined })}
          />
        </header>
        <div className="modal-body">{children}</div>
      </article>
    </dialog>
  )
}
export function PaneTitle({
  name,
  icon: Icon,
  title,
  children,
}: {
  name: string
  icon: LucideIcon
  title: ReactNode
  children?: ReactNode
}) {
  const max = useStudy((s) => s.max),
    t = useText()
  const toggle = () => change({ max: get().max ? '' : name })
  return (
    <header className="pane-header">
      <div
        className="pane-drag"
        title={t('Kéo để đổi chỗ · Nhấp đúp để mở rộng', 'Drag to swap · Double-click to expand')}
        onDoubleClick={toggle}
        draggable
        onDragStart={(e) => e.dataTransfer.setData('application/x-pane', name)}
      >
        <GripVertical size={15} />
        <Icon size={16} />
        {title}
      </div>
      {children}
      <Button
        icon={max ? Shrink : Expand}
        label={max ? t('Thu nhỏ', 'Restore') : t('Mở rộng', 'Expand')}
        size={15}
        onClick={toggle}
      />
    </header>
  )
}
export function Tooltip({ name, x, y }: { name: string; x: number; y: number }) {
  return (
    <span className="tip" style={{ left: x, top: y }}>
      {name}
    </span>
  )
}
