import type { ButtonHTMLAttributes } from "react"
import { cn } from "@/lib/utils/cn"

export type ButtonVariant = "primary" | "secondary" | "ghost"

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-accent text-accent-ink hover:brightness-90",
  secondary: "border border-field text-foreground hover:border-foreground",
  ghost: "text-foreground underline decoration-1 underline-offset-4 hover:decoration-2",
}

/** Same look for a button and for a link that acts like one. */
export function buttonClass(variant: ButtonVariant = "primary", className?: string): string {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 text-[0.9375rem] font-semibold transition active:translate-y-px",
    "disabled:cursor-not-allowed disabled:opacity-60",
    VARIANTS[variant],
    className
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant
  readonly loading?: boolean
}

export function Button({ className, variant, loading = false, disabled, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(variant, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    />
  )
}
