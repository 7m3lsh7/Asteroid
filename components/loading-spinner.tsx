"use client"

import { Spinner } from "@/components/ui/spinner"

interface LoadingSpinnerProps {
  message?: string
}

export default function LoadingSpinner({ message = "Loading..." }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <Spinner className="w-8 h-8" />
      <p className="text-foreground-muted">{message}</p>
    </div>
  )
}
