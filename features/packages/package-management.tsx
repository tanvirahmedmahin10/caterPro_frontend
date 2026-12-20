"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Plus } from "lucide-react"
import toast from "react-hot-toast"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  listPackageCategories,
  packageApi,
  type ManagedPackage,
  type PackageCategory,
  type PackageFields,
  type PackageFilters,
} from "./package-api"
import { PackageDetailsDialog } from "./package-details-dialog"
import { PackageFormDialog } from "./package-form-dialog"
import { formatPackagePrice } from "./package-price"

type OpenDialog =
  | { kind: "create" }
  | { kind: "details" | "edit" | "delete"; item: ManagedPackage }

export function PackageManagement({
  role = "MANAGER",
}: {
  role?: "ADMIN" | "MANAGER"
}) {
  const isAdmin = role === "ADMIN"
  const [filters, setFilters] = useState<PackageFilters>({})
  const [packages, setPackages] = useState<ManagedPackage[] | null>(null)
  const [listAttempt, setListAttempt] = useState(0)
  const [loadError, setLoadError] = useState("")
  const [categories, setCategories] = useState<PackageCategory[] | null>(null)
  const [categoryAttempt, setCategoryAttempt] = useState(0)
  const [categoryError, setCategoryError] = useState("")
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const [pending, setPending] = useState(false)
  const [actionError, setActionError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    packageApi.list(controller.signal, filters).then(
      (result) => {
        if (!controller.signal.aborted) setPackages(result)
      },
      (error: unknown) => {
        if (!controller.signal.aborted)
          setLoadError(
            error instanceof Error ? error.message : "Couldn’t load packages."
          )
      }
    )
    return () => controller.abort()
  }, [filters, listAttempt])

  useEffect(() => {
    const controller = new AbortController()
    listPackageCategories(controller.signal, isAdmin).then(
      (result) => {
        if (!controller.signal.aborted) setCategories(result)
      },
      (error: unknown) => {
        if (!controller.signal.aborted)
          setCategoryError(
            error instanceof Error ? error.message : "Couldn’t load categories."
          )
      }
    )
    return () => controller.abort()
  }, [categoryAttempt, isAdmin])

  function loadPackages() {
    setPackages(null)
    setLoadError("")
    setListAttempt((current) => current + 1)
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const visibility = fields.get("visibility")
    setFilters({
      search: String(fields.get("search") ?? "").trim() || undefined,
      categoryId: String(fields.get("categoryId") ?? "") || undefined,
      isVisible: visibility ? visibility === "visible" : undefined,
    })
    loadPackages()
  }

  function retryCategories() {
    setCategoryError("")
    setCategoryAttempt((current) => current + 1)
  }

  function show(next: OpenDialog | null) {
    setActionError("")
    setDialog(next)
  }

  function reportError(message: string) {
    setActionError(message)
    toast.error(message)
  }

  async function mutate(operation: () => Promise<unknown>, success: string) {
    if (pending) return
    setPending(true)
    setActionError("")
    try {
      await operation()
      setDialog(null)
      loadPackages()
      toast.success(success)
    } catch (error) {
      reportError(
        error instanceof Error
          ? error.message
          : "Couldn’t save the package change."
      )
    } finally {
      setPending(false)
    }
  }

  function save(input: PackageFields, isAvailable: boolean) {
    if (dialog?.kind === "create" && !isAdmin) {
      void mutate(
        () => packageApi.create({ ...input, isAvailable }),
        "Package created."
      )
    } else if (dialog?.kind === "edit") {
      const { categoryId, ...changes } = input
      void mutate(
        () =>
          packageApi.update(dialog.item._id, {
            ...changes,
            ...(categoryId !== dialog.item.categoryId && { categoryId }),
            ...(!isAdmin && { isAvailable }),
          }),
        "Package updated."
      )
    }
  }

  function togglePackage(item: ManagedPackage) {
    if (isAdmin) {
      void mutate(
        () => packageApi.update(item._id, { isVisible: !item.isVisible }),
        item.isVisible ? "Package hidden." : "Package made visible."
      )
    } else {
      void mutate(
        () => packageApi.update(item._id, { isAvailable: !item.isAvailable }),
        item.isAvailable
          ? "Package marked unavailable."
          : "Package marked available."
      )
    }
  }

  const hasFilters = Object.values(filters).some((value) => value !== undefined)

  return (
    <section aria-labelledby="packages-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          id="packages-heading"
          className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl"
        >
          Packages
        </h1>
        {!isAdmin && (
          <Button
            size="lg"
            disabled={pending}
            onClick={() => show({ kind: "create" })}
          >
            <Plus aria-hidden="true" /> Create package
          </Button>
        )}
      </div>
      {isAdmin && (
        <>
          <form
            aria-label="Package filters"
            className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,1fr))_auto]"
            onSubmit={applyFilters}
            onReset={() => {
              setFilters({})
              loadPackages()
            }}
          >
            <label className="grid gap-2 text-sm font-medium">
              Package name
              <Input
                type="search"
                name="search"
                maxLength={100}
                placeholder="Search packages"
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Category
              <NativeSelect
                name="categoryId"
                className="w-full"
                disabled={categories === null}
              >
                <NativeSelectOption value="">All categories</NativeSelectOption>
                {categories?.map(({ _id, name }) => (
                  <NativeSelectOption key={_id} value={_id}>
                    {name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Visibility
              <NativeSelect name="visibility" className="w-full">
                <NativeSelectOption value="">
                  All visibility statuses
                </NativeSelectOption>
                <NativeSelectOption value="visible">Visible</NativeSelectOption>
                <NativeSelectOption value="hidden">Hidden</NativeSelectOption>
              </NativeSelect>
            </label>
            <div className="flex gap-2">
              <Button type="submit" disabled={pending}>
                Apply filters
              </Button>
              <Button type="reset" variant="outline" disabled={pending}>
                Clear
              </Button>
            </div>
          </form>
          {categoryError && (
            <div className="flex flex-wrap items-center gap-2">
              <p role="alert" className="text-sm text-destructive">
                {categoryError}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={retryCategories}
              >
                Retry categories
              </Button>
            </div>
          )}
        </>
      )}
      {loadError ? (
        <div className="space-y-3 border-t pt-5">
          <p role="alert" className="text-sm text-destructive">
            {loadError}
          </p>
          <Button variant="outline" onClick={loadPackages}>
            Retry
          </Button>
        </div>
      ) : packages === null ? (
        <p
          role="status"
          className="border-t py-5 text-sm text-muted-foreground"
        >
          Loading packages…
        </p>
      ) : packages.length === 0 ? (
        <p className="border-t py-5 text-sm text-muted-foreground">
          {isAdmin
            ? hasFilters
              ? "No packages match your filters."
              : "There are no packages yet."
            : "You haven’t created any packages yet."}
        </p>
      ) : (
        <div className="rounded-lg border">
          <Table
            aria-label={isAdmin ? "Catering packages" : "Your packages"}
            className={isAdmin ? "min-w-[48rem]" : "min-w-[43rem]"}
          >
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead scope="col" className="pl-4">
                  Name
                </TableHead>
                <TableHead scope="col">Price/person</TableHead>
                <TableHead scope="col">Min. guests</TableHead>
                <TableHead scope="col">Availability</TableHead>
                {isAdmin && <TableHead scope="col">Visibility</TableHead>}
                <TableHead scope="col" className="pr-4 text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.map((item) => {
                const toggleLabel = isAdmin
                  ? item.isVisible
                    ? "Hide"
                    : "Show"
                  : item.isAvailable
                    ? "Pause"
                    : "Enable"
                return (
                  <TableRow key={item._id}>
                    <TableCell className="min-w-32 pl-4 font-medium wrap-anywhere whitespace-normal">
                      {item.name}
                    </TableCell>
                    <TableCell>
                      {formatPackagePrice(item.pricePerPerson)}
                    </TableCell>
                    <TableCell>{item.minimumGuestCount}</TableCell>
                    <TableCell>
                      <Badge
                        variant={item.isAvailable ? "secondary" : "outline"}
                        className={
                          item.isAvailable
                            ? "bg-emerald-50 text-[#056047] dark:bg-emerald-950/60 dark:text-emerald-200"
                            : "text-muted-foreground"
                        }
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </Badge>
                    </TableCell>
                    {isAdmin && (
                      <TableCell>
                        <Badge
                          variant={item.isVisible ? "secondary" : "outline"}
                        >
                          {item.isVisible ? "Visible" : "Hidden"}
                        </Badge>
                      </TableCell>
                    )}
                    <TableCell className="pr-4">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          disabled={pending}
                          aria-label={`View ${item.name}`}
                          onClick={() => show({ kind: "details", item })}
                        >
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={pending}
                          aria-label={`Edit ${item.name}`}
                          onClick={() => show({ kind: "edit", item })}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={pending}
                          aria-label={`${toggleLabel} ${item.name}`}
                          onClick={() => togglePackage(item)}
                        >
                          {toggleLabel}
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={pending}
                          className="text-destructive hover:text-destructive"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => show({ kind: "delete", item })}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}
      {dialog?.kind === "details" && (
        <PackageDetailsDialog
          item={dialog.item}
          categories={categories}
          showModerationDetails={isAdmin}
          onClose={() => show(null)}
        />
      )}
      {(dialog?.kind === "create" || dialog?.kind === "edit") && (
        <PackageFormDialog
          key={dialog.kind === "edit" ? dialog.item._id : "create"}
          item={dialog.kind === "edit" ? dialog.item : undefined}
          canChangeAvailability={!isAdmin}
          categories={
            categories?.filter(
              (category) =>
                category.isActive ||
                (dialog.kind === "edit" &&
                  category._id === dialog.item.categoryId)
            ) ?? null
          }
          categoryError={categoryError}
          pending={pending}
          error={actionError}
          onClose={() => show(null)}
          onSave={save}
          onError={reportError}
          onRetryCategories={retryCategories}
        />
      )}
      {dialog?.kind === "delete" && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !pending) show(null)
          }}
        >
          <DialogContent showCloseButton={!pending}>
            <DialogHeader>
              <DialogTitle>Delete package</DialogTitle>
              <DialogDescription className="wrap-anywhere">
                Permanently delete {dialog.item.name}?
              </DialogDescription>
            </DialogHeader>
            {actionError && (
              <p role="alert" className="text-destructive">
                {actionError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={pending}
                onClick={() => show(null)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={pending}
                onClick={() =>
                  void mutate(
                    () => packageApi.remove(dialog.item._id),
                    "Package deleted."
                  )
                }
              >
                {pending ? "Deleting…" : "Delete package"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}
