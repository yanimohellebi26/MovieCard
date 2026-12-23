"use client"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { FIELD } from "@/components/ui/input"
import { cn } from "@/lib/utils/cn"

interface ChatInputProps {
  readonly onSend: (message: string) => void
  readonly disabled?: boolean
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = useCallback(() => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue("")
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
    }
  }, [value, disabled, onSend])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  const handleInput = useCallback(() => {
    const el = textareaRef.current
    if (el) {
      el.style.height = "auto"
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`
    }
  }, [])

  return (
    <div className="flex items-end gap-3 py-4">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        placeholder="Votre question sur un film"
        disabled={disabled}
        aria-label="Votre question"
        rows={1}
        className={cn(FIELD, "flex-1 resize-none")}
      />
      <Button onClick={handleSend} disabled={disabled || !value.trim()}>Envoyer</Button>
    </div>
  )
}
