"use client"

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import Link from "next/link"
import { useState, type FormEvent } from "react"
import toast from "react-hot-toast"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  requestUsers,
  roleLabels,
  type DirectoryUser,
  type UserRole,
} from "./user-api"

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
})

export function UserDetailsDialog({
  user,
  onClose,
  onSave,
}: {
  user: DirectoryUser
  onClose: () => void
  onSave: (user: DirectoryUser, message: string) => void
}) {
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState("")

  async function saveRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const role = new FormData(event.currentTarget).get("role")
    setSaving(true)
    setError("")
    try {
      const updated = await requestUsers<{ role: UserRole }>("/role", {
        method: "PATCH",
        body: JSON.stringify({ email: user.email, role }),
      })
      onSave(
        { ...user, role: updated.role },
        `Role updated to ${roleLabels[updated.role]} for ${user.email}.`
      )
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Couldn’t update the role."
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  async function setActivity(active: boolean) {
    if (saving) return
    setSaving(true)
    setError("")
    try {
      const updated = await requestUsers<{ active: boolean }>(
        `/managers/${encodeURIComponent(user.id)}/activity`,
        {
          method: "PATCH",
          body: JSON.stringify({ active }),
        }
      )
      setConfirming(false)
      onSave(
        { ...user, active: updated.active },
        updated.active ? "Manager activated." : "Manager deactivated."
      )
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Couldn’t update the account status."
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose()
      }}
    >
      <DialogContent
        showCloseButton={!saving}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="wrap-break-word">{user.name}</DialogTitle>
          <DialogDescription className="wrap-break-word">
            {user.email}
          </DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          <dt className="text-muted-foreground">Role</dt>
          <dd>{roleLabels[user.role]}</dd>
          <dt className="text-muted-foreground">Phone</dt>
          <dd>{user.phoneNumber ?? "Unavailable"}</dd>
          <dt className="text-muted-foreground">Joined</dt>
          <dd>{dateFormat.format(new Date(user.createdAt))}</dd>
          <dt className="text-muted-foreground">Status</dt>
          <dd aria-live="polite">{user.active ? "Active" : "Inactive"}</dd>
        </dl>
        {!user.isSelf && (
          <form onSubmit={saveRole} className="space-y-3 border-t pt-4">
            <label className="grid gap-2 font-medium">
              {user.role === "CUSTOMER" ? "Promote to" : "New role"}
              <NativeSelect
                name="role"
                defaultValue=""
                required
                disabled={saving || confirming}
              >
                <NativeSelectOption value="" disabled>
                  Select a role
                </NativeSelectOption>
                {Object.entries(roleLabels)
                  .filter(([role]) => role !== user.role)
                  .map(([role, label]) => (
                    <NativeSelectOption key={role} value={role}>
                      {label}
                    </NativeSelectOption>
                  ))}
              </NativeSelect>
            </label>
            <Button type="submit" disabled={saving || confirming}>
              Save role
            </Button>
          </form>
        )}
        {user.role === "MANAGER" && (
          <div className="flex flex-wrap gap-2 border-t pt-4">
            <Link
              href={{ pathname: "/dashboard/admin/packages", query: { managerId: user.id } }}
              className={buttonVariants({ variant: "outline" })}
            >
              View packages
            </Link>
            <Link
              href={{ pathname: "/dashboard/admin/bookings", query: { managerId: user.id } }}
              className={buttonVariants({ variant: "outline" })}
            >
              View bookings
            </Link>
          </div>
        )}
        {user.role === "MANAGER" && (
          <div className="space-y-3 border-t pt-4">
            {confirming ? (
              <>
                <p>
                  Deactivating this manager ends their sessions and blocks
                  sign-in.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    disabled={saving}
                    onClick={() => {
                      setError("")
                      setConfirming(false)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={saving}
                    onClick={() => void setActivity(false)}
                  >
                    Confirm deactivation
                  </Button>
                </div>
              </>
            ) : user.active ? (
              <Button
                variant="outline"
                disabled={saving}
                onClick={() => {
                  setError("")
                  setConfirming(true)
                }}
              >
                Deactivate manager
              </Button>
            ) : (
              <Button
                variant="outline"
                disabled={saving}
                onClick={() => void setActivity(true)}
              >
                Activate manager
              </Button>
            )}
          </div>
        )}
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}
