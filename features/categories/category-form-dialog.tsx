"use client"

import type { FormEvent } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { Category, CategoryInput } from "./category-api"

export function CategoryFormDialog({
  category,
  pending,
  error,
  onClose,
  onSave,
  onError,
}: {
  category?: Category
  pending: boolean
  error: string
  onClose: () => void
  onSave: (input: CategoryInput) => void
  onError: (message: string) => void
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get("name") ?? "").trim()
    const description = String(fields.get("description") ?? "").trim()
    const image = String(fields.get("image") ?? "").trim()
    if (!name || !description) {
      onError("Enter a category name and description.")
      return
    }
    let url: URL | undefined
    try {
      url = new URL(image)
    } catch {
      /* Show the image field error below. */
    }
    if (
      !/^https?:\/\/[^/\\]/i.test(image) ||
      /\s/.test(image) ||
      !url ||
      url.username ||
      url.password
    ) {
      onError("Enter a valid HTTP or HTTPS image URL without credentials.")
      return
    }
    onSave({ name, description, image, isActive: fields.has("isActive") })
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose()
      }}
    >
      <DialogContent
        showCloseButton={!pending}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle>
            {category ? "Edit category" : "Create category"}
          </DialogTitle>
          <DialogDescription>
            Only active categories appear in the public catalog.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <fieldset disabled={pending} className="space-y-4">
            <label className="grid gap-2 font-medium">
              Category name
              <Input
                name="name"
                defaultValue={category?.name}
                maxLength={100}
                required
              />
            </label>
            <label className="grid gap-2 font-medium">
              Description
              <Textarea
                name="description"
                defaultValue={category?.description}
                maxLength={2000}
                rows={3}
                required
              />
            </label>
            <label className="grid gap-2 font-medium">
              Image URL
              <Input
                name="image"
                type="url"
                defaultValue={category?.image}
                maxLength={2048}
                placeholder="https://example.com/image.jpg"
                required
              />
            </label>
            <label className="flex w-fit items-center gap-3 font-medium">
              <Switch
                name="isActive"
                defaultChecked={category?.isActive ?? true}
              />
              Active
            </label>
          </fieldset>
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending
                ? "Saving…"
                : category
                  ? "Save changes"
                  : "Create category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
