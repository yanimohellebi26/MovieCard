import { useId, type InputHTMLAttributes, type SelectHTMLAttributes } from "react"
import { cn } from "@/lib/utils/cn"

export const FIELD =
  "w-full min-h-11 border border-field bg-background px-3 py-2 text-base text-foreground placeholder:text-muted focus:outline-2 focus:outline-foreground focus:outline-offset-0"

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label: string
}

export function Input({ label, className, id, ...props }: InputProps) {
  const generated = useId()
  const inputId = id ?? generated
  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <input id={inputId} className={cn(FIELD, className)} {...props} />
    </div>
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  readonly label: string
}

export function Select({ label, className, id, children, ...props }: SelectProps) {
  const generated = useId()
  const selectId = id ?? generated
  return (
    <div className="min-w-0">
      <label htmlFor={selectId} className="mb-1.5 block text-sm text-muted">
        {label}
      </label>
      <select id={selectId} className={cn(FIELD, "text-[0.9375rem]", className)} {...props}>
        {children}
      </select>
    </div>
  )
}
