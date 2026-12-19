"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CreateManagerDialog } from "./create-manager-dialog"
import { requestUsers, type DirectoryUser, type UserPage } from "./user-api"
import { UserDetailsDialog } from "./user-details-dialog"

export function UserDirectory({ role }: { role: "MANAGER" | "CUSTOMER" }) {
  const [query, setQuery] = useState({ search: "", page: 1 })
  const [result, setResult] = useState<UserPage | null>(null)
  const [loadError, setLoadError] = useState("")
  const [selected, setSelected] = useState<DirectoryUser | null>(null)
  const [notice, setNotice] = useState("")
  const managers = role === "MANAGER"
  const title = managers ? "Managers" : "Customers"

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({
      role,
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
            error instanceof Error ? error.message : "Couldn’t load accounts."
          )
        }
      }
    )
    return () => controller.abort()
  }, [query, role])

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

  function saveUser(user: DirectoryUser, message: string) {
    setNotice(message)
    if (user.role !== role) {
      setSelected(null)
      load(
        query.search,
        result?.users.length === 1 && !result.hasMore
          ? Math.max(1, query.page - 1)
          : query.page
      )
      return
    }
    setSelected(user)
    setResult(
      (current) =>
        current && {
          ...current,
          users: current.users.map((item) =>
            item.id === user.id ? user : item
          ),
        }
    )
  }

  return (
    <section aria-labelledby="users-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          id="users-heading"
          className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl"
        >
          {title}
        </h1>
        {managers && (
          <CreateManagerDialog
            onCreate={(email) => {
              setNotice(`Manager account created for ${email}.`)
              load(query.search, query.page)
            }}
          />
        )}
      </div>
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
          Loading {title.toLowerCase()}…
        </p>
      ) : (
        <>
          {result.users.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No matching {title.toLowerCase()}.
            </p>
          ) : (
            <ul className="divide-y border-y">
              {result.users.map((user) => (
                <li
                  key={user.id}
                  className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 sm:flex-nowrap"
                >
                  <div className="min-w-0 flex-1 basis-full sm:basis-auto">
                    <p className="font-medium wrap-break-word">{user.name}</p>
                    <p className="text-sm wrap-break-word text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  {managers && (
                    <span className="mr-auto text-sm text-muted-foreground sm:mr-0">
                      {user.active ? "Active" : "Inactive"}
                    </span>
                  )}
                  <Button
                    variant="outline"
                    aria-label={`View ${user.name}`}
                    onClick={() => setSelected(user)}
                  >
                    View details
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {(query.page > 1 || result.hasMore) && (
            <nav
              className="flex items-center gap-3"
              aria-label={`${title} pages`}
            >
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
            </nav>
          )}
        </>
      )}
      {selected && (
        <UserDetailsDialog
          key={selected.id}
          user={selected}
          onSave={saveUser}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  )
}
