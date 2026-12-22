"use client"

import { ErrorRecovery } from "@/components/layout/error-recovery"

export default function AppError({ retry }: { retry: () => void }) {
  return <ErrorRecovery retry={retry} />
}
