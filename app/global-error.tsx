"use client"

import { ErrorRecovery } from "@/components/layout/error-recovery"
import "./globals.css"

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <head>
        <title>Something went wrong | CaterPro</title>
      </head>
      <body>
        <ErrorRecovery retry={retry} />
      </body>
    </html>
  )
}
