import type { HTMLAttributes, ReactNode } from "react"

import { cn } from "@/utils/cn"

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-slate-100 bg-white p-6 shadow-sm",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className, ...props }: CardProps) {
  return (
    <div className={cn("mb-5", className)} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className, ...props }: CardProps) {
  return (
    <h2
      className={cn("text-xl font-bold tracking-tight text-slate-950", className)}
      {...props}
    >
      {children}
    </h2>
  )
}

export function CardDescription({ children, className, ...props }: CardProps) {
  return (
    <p className={cn("mt-1 text-sm text-slate-500", className)} {...props}>
      {children}
    </p>
  )
}