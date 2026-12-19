"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  requestUsers,
  roleLabels,
  type DirectoryUser,
  type UserPage,
  type UserRole,
} from "./user-api"

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
})

export function UserDirectory() {
  const [query, setQuery] = useState({ search: "", page: 1 })
  const [result, setResult] = useState<UserPage | null>(null)
  const [loadError, setLoadError] = useState("")
  const [selected, setSelected] = useState<DirectoryUser | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({
      search: query.search,
      page: String(query.page),
    })
    requestUsers<UserPage>(`?${params}`, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setResult(data)
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(
            error instanceof Error ? error.message : "Couldn’t load users."
          )
        }
      }
    )
    return () => controller.abort()
  }, [query])

  function load(search: string, page: number) {
    setLoadError("")
    setResult(null)
    setQuery({ search, page })
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    load(String(fields.get("search") ?? "").trim(), 1)
  }

  async function saveRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || !selected) return
    const { id, email } = selected
    const role = new FormData(event.currentTarget).get("role")
    setSaving(true)
    setSaveError("")
    setNotice("")
    try {
      const updated = await requestUsers<{ role: UserRole }>("/role", {
        method: "PATCH",
        body: JSON.stringify({ email, role }),
      })
      setResult(
        (current) =>
          current && {
            ...current,
            users: current.users.map((user) =>
              user.id === id ? { ...user, role: updated.role } : user
            ),
          }
      )
      setNotice(`Role updated to ${roleLabels[updated.role]} for ${email}.`)
      setSelected(null)
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Couldn’t update the role."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <section aria-labelledby="users-heading" className="space-y-5">
      <h1
        id="users-heading"
        className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        Users
      </h1>
      <form onSubmit={search} className="flex max-w-lg items-end gap-2">
        <label className="grid min-w-0 flex-1 gap-2 text-sm font-medium">
          Search by name or email
          <Input name="search" type="search" maxLength={100} className="h-9" />
        </label>
        <Button type="submit" size="lg" variant="outline">
          Search
        </Button>
      </form>
      {notice && (
        <p role="status" className="text-sm wrap-break-word">
          {notice}
        </p>
      )}
      {loadError ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm text-destructive">
            {loadError}
          </p>
          <Button
            variant="outline"
            onClick={() => load(query.search, query.page)}
          >
            Retry
          </Button>
        </div>
      ) : !result ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading users…
        </p>
      ) : (
        <>
          {result.users.length === 0 ? (
            <p className="text-sm text-muted-foreground">No matching users.</p>
          ) : (
            <ul className="divide-y border-y">
              {result.users.map((user) => (
                <li
                  key={user.id}
                  className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 sm:flex-nowrap"
                >
                  <div className="min-w-0 flex-1 basis-full sm:basis-auto">
                    <p className="font-medium wrap-break-word">
                      {user.name}
                      {user.isSelf && " (you)"}
                    </p>
                    <p className="text-sm wrap-break-word text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <span className="mr-auto text-sm text-muted-foreground sm:mr-0">
                    {roleLabels[user.role]}
                  </span>
                  <Button
                    variant="outline"
                    aria-label={`View ${user.name}`}
                    onClick={() => {
                      setSaveError("")
                      setSelected(user)
                    }}
                  >
                    View details
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {(query.page > 1 || result.hasMore) && (
            <div className="flex items-center gap-3" aria-label="User pages">
              <Button
                variant="outline"
                disabled={query.page === 1}
                onClick={() => load(query.search, query.page - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {query.page}
              </span>
              <Button
                variant="outline"
                disabled={!result.hasMore}
                onClick={() => load(query.search, query.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open && !saving) setSelected(null)
        }}
      >
        {selected && (
          <DialogContent
            showCloseButton={!saving}
            className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
          >
            <DialogHeader>
              <DialogTitle className="wrap-break-word">
                {selected.name}
              </DialogTitle>
              <DialogDescription className="wrap-break-word">
                {selected.email}
              </DialogDescription>
            </DialogHeader>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
              <dt className="text-muted-foreground">Role</dt>
              <dd>{roleLabels[selected.role]}</dd>
              <dt className="text-muted-foreground">Phone</dt>
              <dd>{selected.phoneNumber ?? "Unavailable"}</dd>
              <dt className="text-muted-foreground">Joined</dt>
              <dd>{dateFormat.format(new Date(selected.createdAt))}</dd>
              <dt className="text-muted-foreground">Status</dt>
              <dd>{selected.active ? "Active" : "Inactive"}</dd>
            </dl>
            {!selected.isSelf && (
              <form onSubmit={saveRole} className="space-y-3 border-t pt-4">
                <label className="grid gap-2 font-medium">
                  New role
                  <select
                    name="role"
                    defaultValue=""
                    required
                    className="h-9 rounded-md border border-input bg-background px-3 focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="" disabled>
                      Select a role
                    </option>
                    <option
                      value="MANAGER"
                      disabled={selected.role === "MANAGER"}
                    >
                      Manager
                    </option>
                    <option value="ADMIN" disabled={selected.role === "ADMIN"}>
                      Admin
                    </option>
                    <option value="CUSTOMER" disabled={selected.role === "CUSTOMER"}>
                      Customer
                    </option>
                  </select>
                </label>
                {saveError && (
                  <p role="alert" className="text-destructive">
                    {saveError}
                  </p>
                )}
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save role"}
                </Button>
              </form>
            )}
          </DialogContent>
        )}
      </Dialog>
    </section>
  )
}
