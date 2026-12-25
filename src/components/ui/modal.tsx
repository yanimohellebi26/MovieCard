"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { X } from "lucide-react"
import { useLanguage } from "@/lib/i18n/client"

interface ModalProps {
  readonly onClose: () => void
  readonly title: string
  readonly children: ReactNode
}

/** Native dialog: focus stays inside, Escape closes, the page behind is inert. */
export function Modal({ onClose, title, children }: ModalProps) {
  const { t } = useLanguage()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = ""
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close()
      }}
      className="m-auto max-h-[94dvh] w-[min(44rem,calc(100vw-2rem))] overflow-y-auto border border-rule bg-background text-foreground backdrop:bg-[#1a0508e0]"
    >
      <div className="p-4 sm:p-6">
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="-m-2 grid size-11 place-items-center text-muted hover:text-foreground"
            aria-label={t("Fermer", "Close")}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
