import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
export function Prompt({
  title,
  children,
  cancel,
}: {
  title: string
  children: ReactNode
  cancel?: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useLayoutEffect(() => {
    const panel = ref.current!
    if (panel.showModal) panel.showModal()
    else panel.open = true
    return () => panel.close?.()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className="prompt"
      onCancel={(event) => {
        event.preventDefault()
        cancel?.()
      }}
    >
      <h2 id={id}>{title}</h2>
      {children}
    </dialog>
  )
}
