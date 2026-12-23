"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { ImageOff, Plus } from "lucide-react"
import toast from "react-hot-toast"
import { TableLoadingSkeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  categoryApi,
  type Category,
  type CategoryInput,
  type CategoryPage,
} from "./category-api"
import { CategoryFormDialog } from "./category-form-dialog"

type CategoryDialog =
  { kind: "create" } | { kind: "edit" | "delete"; category: Category }

function CategoryImage({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? (
    <span className="grid size-12 place-items-center rounded-lg bg-muted text-muted-foreground">
      <ImageOff className="size-4" aria-hidden="true" />
      <span className="sr-only">Image unavailable</span>
    </span>
  ) : (
    <Image
      src={src}
      alt=""
      width={48}
      height={48}
      unoptimized
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="size-12 rounded-lg bg-muted object-cover"
    />
  )
}

export function CategoryManagement() {
  const [request, setRequest] = useState({ page: 1 })
  const [result, setResult] = useState<CategoryPage | null>(null)
  const [loadError, setLoadError] = useState("")
  const [dialog, setDialog] = useState<CategoryDialog | null>(null)
  const [pending, setPending] = useState(false)
  const [actionError, setActionError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    categoryApi.list(request.page, controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return
        const lastPage = Math.max(1, Math.ceil(data.total / data.limit))
        if (request.page > lastPage) setRequest({ page: lastPage })
        else setResult(data)
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(
            error instanceof Error ? error.message : "Couldn’t load categories."
          )
        }
      }
    )
    return () => controller.abort()
  }, [request])

  function load(page: number) {
    setResult(null)
    setLoadError("")
    setRequest({ page })
  }

  function open(next: CategoryDialog | null) {
    setActionError("")
    setDialog(next)
  }

  function reportError(message: string) {
    setActionError(message)
    toast.error(message)
  }

  async function runMutation(
    operation: () => Promise<unknown>,
    success: string
  ) {
    if (pending) return
    setPending(true)
    setActionError("")
    try {
      await operation()
      setDialog(null)
      load(request.page)
      toast.success(success)
    } catch (error) {
      reportError(
        error instanceof Error
          ? error.message
          : "Couldn’t save the change. Try again."
      )
    } finally {
      setPending(false)
    }
  }

  function save(input: CategoryInput) {
    if (dialog?.kind === "create") {
      void runMutation(() => categoryApi.create(input), "Category created.")
    } else if (dialog?.kind === "edit") {
      void runMutation(
        () => categoryApi.update(dialog.category._id, input),
        "Category updated."
      )
    }
  }

  return (
    <section aria-labelledby="categories-heading" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          id="categories-heading"
          className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl"
        >
          Categories
        </h1>
        <Button
          size="lg"
          disabled={pending}
          onClick={() => open({ kind: "create" })}
        >
          <Plus aria-hidden="true" /> Create category
        </Button>
      </div>
      {loadError ? (
        <div className="space-y-3 border-t pt-5">
          <p role="alert" className="text-sm text-destructive">
            {loadError}
          </p>
          <Button variant="outline" onClick={() => load(request.page)}>
            Retry
          </Button>
        </div>
      ) : !result ? (
        <TableLoadingSkeleton label="Loading categories…" />
      ) : result.categories.length === 0 ? (
        <p className="border-t py-5 text-sm text-muted-foreground">
          No categories yet.
        </p>
      ) : (
        <>
          <div className="rounded-lg border">
            <Table aria-label="Categories" className="min-w-[42rem]">
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead scope="col" className="w-16 pl-4">
                    Image
                  </TableHead>
                  <TableHead scope="col" className="w-40">
                    Name
                  </TableHead>
                  <TableHead scope="col">Description</TableHead>
                  <TableHead scope="col" className="w-24">
                    Status
                  </TableHead>
                  <TableHead scope="col" className="pr-4 text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.categories.map((category) => (
                  <TableRow key={category._id}>
                    <TableCell data-label="Image" className="pl-4">
                      <CategoryImage
                        key={category.image}
                        src={category.image}
                      />
                    </TableCell>
                    <TableCell data-label="Name" className="font-medium wrap-anywhere whitespace-normal">
                      {category.name}
                    </TableCell>
                    <TableCell data-label="Description" className="whitespace-normal text-muted-foreground">
                      <span
                        className="line-clamp-3 wrap-anywhere"
                        title={category.description}
                      >
                        {category.description}
                      </span>
                    </TableCell>
                    <TableCell data-label="Status">
                      <Badge
                        variant={category.isActive ? "secondary" : "outline"}
                        className={
                          category.isActive
                            ? "bg-emerald-50 text-[#056047] dark:bg-emerald-950/60 dark:text-emerald-200"
                            : "text-muted-foreground"
                        }
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell data-actions="" className="pr-4">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          disabled={pending}
                          aria-label={`Edit ${category.name}`}
                          onClick={() => open({ kind: "edit", category })}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={pending}
                          aria-label={`${category.isActive ? "Deactivate" : "Activate"} ${category.name}`}
                          onClick={() =>
                            void runMutation(
                              () =>
                                categoryApi.update(category._id, {
                                  isActive: !category.isActive,
                                }),
                              category.isActive
                                ? "Category deactivated."
                                : "Category activated."
                            )
                          }
                        >
                          {category.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={pending}
                          className="text-destructive hover:text-destructive"
                          aria-label={`Delete ${category.name}`}
                          onClick={() => open({ kind: "delete", category })}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {result.total > result.limit && (
            <nav
              aria-label="Category pages"
              className="flex flex-wrap items-center justify-end gap-3"
            >
              <Button
                variant="outline"
                disabled={pending || result.page === 1}
                onClick={() => load(result.page - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {result.page} of {Math.ceil(result.total / result.limit)}
              </span>
              <Button
                variant="outline"
                disabled={pending || result.page * result.limit >= result.total}
                onClick={() => load(result.page + 1)}
              >
                Next
              </Button>
            </nav>
          )}
        </>
      )}
      {dialog && dialog.kind !== "delete" && (
        <CategoryFormDialog
          key={dialog.kind === "edit" ? dialog.category._id : "create"}
          category={dialog.kind === "edit" ? dialog.category : undefined}
          pending={pending}
          error={actionError}
          onClose={() => open(null)}
          onSave={save}
          onError={reportError}
        />
      )}
      {dialog?.kind === "delete" && (
        <Dialog
          open
          onOpenChange={(visible) => {
            if (!visible && !pending) open(null)
          }}
        >
          <DialogContent showCloseButton={!pending}>
            <DialogHeader>
              <DialogTitle>Delete category</DialogTitle>
              <DialogDescription className="wrap-anywhere">
                Permanently delete {dialog.category.name}?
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
                onClick={() => open(null)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={pending}
                onClick={() =>
                  void runMutation(
                    () => categoryApi.remove(dialog.category._id),
                    "Category deleted."
                  )
                }
              >
                {pending ? "Deleting…" : "Delete category"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}
