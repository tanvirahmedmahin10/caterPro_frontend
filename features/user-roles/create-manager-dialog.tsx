"use client"

import { useState, type FormEvent } from "react"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { requestUsers } from "./user-api"

export function CreateManagerDialog({
  onCreate,
}: {
  onCreate: (email: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const fields = new FormData(event.currentTarget)
    setSaving(true)
    setError("")
    try {
      const { email } = await requestUsers<{ email: string }>("/managers", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(fields)),
      })
      setOpen(false)
      onCreate(email)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Couldn’t create the manager account."
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (saving) return
        setError("")
        setOpen(nextOpen)
      }}
    >
      <DialogTrigger render={<Button size="lg" />}>
        Create manager
      </DialogTrigger>
      <DialogContent
        showCloseButton={!saving}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>Create manager</DialogTitle>
          <DialogDescription>
            Share the initial password privately with the manager.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <label className="grid gap-2 font-medium">
            Full name
            <Input name="name" maxLength={100} required />
          </label>
          <label className="grid gap-2 font-medium">
            Email
            <Input name="email" type="email" maxLength={254} required />
          </label>
          <label className="grid gap-2 font-medium">
            Phone number
            <Input name="phoneNumber" type="tel" maxLength={30} required />
          </label>
          <label className="grid gap-2 font-medium">
            Initial password
            <Input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </label>
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" disabled={saving}>
            {saving ? "Creating…" : "Create manager"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
