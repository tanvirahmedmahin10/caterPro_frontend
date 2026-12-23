"use client"

import { useEffect } from "react"
import toast from "react-hot-toast"

export function PaymentToast({
  result,
  message,
}: {
  result: "success" | "failed"
  message: string
}) {
  useEffect(() => {
    const notify = result === "success" ? toast.success : toast.error
    notify(message, { id: "payment-result" })
  }, [result, message])

  return null
}
