import type { InputHTMLAttributes } from "react"

import { cn } from "@/utils/cn"

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: string
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  return (
    <div className="space-y-2">
      {label ? (
        <label htmlFor={id} className="text-sm font-semibold text-slate-700">
          {label}
        </label>
      ) : null}

      <input
        id={id}
        className={cn(
          "h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-100",
          error && "border-red-400 focus:border-red-500 focus:ring-red-100",
          className,
        )}
        {...props}
      />

      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  )
}