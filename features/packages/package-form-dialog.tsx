"use client"

import { useRef, useState, type FormEvent } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LoadingSkeleton, Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type {
  ManagedPackage,
  MenuItem,
  PackageCategory,
  PackageFields,
} from "./package-api"
import { packagePriceInput, parsePackagePrice } from "./package-price"

const emptyItem: MenuItem = { name: "", description: "", category: "" }

function isImageUrl(value: string) {
  if (!/^https?:\/\/[^/\\]/i.test(value) || /\s/.test(value)) return false
  try {
    const url = new URL(value)
    return !url.username && !url.password
  } catch {
    return false
  }
}

export function PackageFormDialog({
  item,
  canChangeAvailability,
  categories,
  categoryError,
  pending,
  error,
  onRetryCategories,
  onClose,
  onSave,
  onError,
}: {
  item?: ManagedPackage
  canChangeAvailability: boolean
  categories: PackageCategory[] | null
  categoryError: string
  pending: boolean
  error: string
  onRetryCategories: () => void
  onClose: () => void
  onSave: (input: PackageFields, isAvailable: boolean) => void
  onError: (message: string) => void
}) {
  const [rows, setRows] = useState(() =>
    (item?.menuItems ?? [emptyItem]).map((menu, key) => ({ menu, key }))
  )
  const [selectedCategory, setSelectedCategory] = useState(
    item?.categoryId ?? ""
  )
  const nextKey = useRef(rows.length)
  const retainedCategory =
    item && !categories?.some(({ _id }) => _id === item.categoryId)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    const text = (name: string) => String(fields.get(name) ?? "").trim()
    const name = text("name")
    const description = text("description")
    const categoryId = text("categoryId")
    const image = text("image")
    const pricePerPerson = parsePackagePrice(text("price"))
    const minimumGuestCount = Number(text("guests"))

    if (!name || !description || !categoryId) {
      onError("Enter a name and description and select a category.")
      return
    }
    if (!isImageUrl(image)) {
      onError("Enter a valid HTTP or HTTPS package image URL.")
      return
    }
    if (
      pricePerPerson === null ||
      !Number.isSafeInteger(minimumGuestCount) ||
      minimumGuestCount < 1
    ) {
      onError(
        "Enter a positive BDT price with up to two decimal places and a whole guest count."
      )
      return
    }

    const menuItems: MenuItem[] = []
    for (const [index, { key }] of rows.entries()) {
      const name = text(`menu-${key}-name`)
      const description = text(`menu-${key}-description`)
      const category = text(`menu-${key}-category`)
      const image = text(`menu-${key}-image`)
      if (!name || !description || !category || (image && !isImageUrl(image))) {
        onError(
          `Check the name, description, category, and optional image URL for menu item ${index + 1}.`
        )
        return
      }
      menuItems.push({ name, description, category, ...(image && { image }) })
    }

    onSave(
      {
        name,
        description,
        categoryId,
        image,
        pricePerPerson,
        minimumGuestCount,
        menuItems,
        additionalInformation: text("additionalInformation"),
      },
      fields.has("isAvailable")
    )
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
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-2xl sm:p-6"
      >
        <DialogHeader>
          <DialogTitle>{item ? "Edit package" : "Create package"}</DialogTitle>
          <DialogDescription>
            Set the package price, guest minimum, and included menu.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <fieldset
            disabled={pending}
            className="grid min-w-0 items-start gap-4 sm:grid-cols-2"
          >
            <label className="grid gap-2 font-medium">
              Package name
              <Input
                name="name"
                defaultValue={item?.name}
                maxLength={100}
                required
              />
            </label>
            <div className="space-y-2">
              <label className="grid gap-2 font-medium">
                Catering category
                <NativeSelect
                  name="categoryId"
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                  className="w-full"
                  required
                >
                  <NativeSelectOption value="" disabled>
                    Select a category
                  </NativeSelectOption>
                  {retainedCategory && (
                    <NativeSelectOption value={item.categoryId}>
                      Current category
                    </NativeSelectOption>
                  )}
                  {categories?.map((category) => (
                    <NativeSelectOption key={category._id} value={category._id}>
                      {category.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </label>
              {categoryError ? (
                <div className="space-y-1">
                  <p role="alert" className="text-destructive">
                    {categoryError}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onRetryCategories}
                  >
                    Retry categories
                  </Button>
                </div>
              ) : categories === null ? (
                <LoadingSkeleton label="Loading categories…">
                  <Skeleton className="h-3 w-28" />
                </LoadingSkeleton>
              ) : categories.length === 0 && !item ? (
                <p className="text-muted-foreground">
                  An active catering category is required.
                </p>
              ) : null}
            </div>
            <label className="grid gap-2 font-medium sm:col-span-2">
              Description
              <Textarea
                name="description"
                defaultValue={item?.description}
                maxLength={2000}
                rows={3}
                required
              />
            </label>
            <label className="grid gap-2 font-medium">
              Price per person (BDT)
              <Input
                name="price"
                inputMode="decimal"
                placeholder="500.00"
                defaultValue={item && packagePriceInput(item.pricePerPerson)}
                required
              />
            </label>
            <label className="grid gap-2 font-medium">
              Minimum guests
              <Input
                name="guests"
                type="number"
                min={1}
                step={1}
                defaultValue={item?.minimumGuestCount}
                required
              />
            </label>
            <label className="grid gap-2 font-medium sm:col-span-2">
              Package image URL
              <Input
                name="image"
                type="url"
                defaultValue={item?.image}
                maxLength={2048}
                required
              />
            </label>
            <label className="grid gap-2 font-medium sm:col-span-2">
              Additional information <span className="sr-only">(optional)</span>
              <Textarea
                name="additionalInformation"
                defaultValue={item?.additionalInformation}
                maxLength={2000}
                rows={2}
              />
            </label>
            {canChangeAvailability && (
              <label className="flex w-fit items-center gap-3 font-medium sm:col-span-2">
                <Switch
                  name="isAvailable"
                  defaultChecked={item?.isAvailable ?? true}
                />{" "}
                Available for booking
              </label>
            )}
          </fieldset>
          <fieldset
            disabled={pending}
            className="min-w-0 space-y-4 border-t pt-4"
          >
            <legend className="pr-3 font-medium">Menu items</legend>
            {rows.map(({ key, menu }, index) => (
              <fieldset
                key={key}
                className="grid min-w-0 gap-3 rounded-lg border p-3 sm:grid-cols-2"
              >
                <legend className="px-1 font-medium">Item {index + 1}</legend>
                <label className="grid gap-2">
                  Item name
                  <Input
                    name={`menu-${key}-name`}
                    defaultValue={menu.name}
                    maxLength={100}
                    required
                  />
                </label>
                <label className="grid gap-2">
                  Menu category
                  <Input
                    name={`menu-${key}-category`}
                    defaultValue={menu.category}
                    maxLength={100}
                    required
                  />
                </label>
                <label className="grid gap-2 sm:col-span-2">
                  Item description
                  <Textarea
                    name={`menu-${key}-description`}
                    defaultValue={menu.description}
                    maxLength={2000}
                    rows={2}
                    required
                  />
                </label>
                <label className="grid gap-2 sm:col-span-2">
                  Item image URL (optional)
                  <Input
                    name={`menu-${key}-image`}
                    type="url"
                    defaultValue={menu.image}
                    maxLength={2048}
                  />
                </label>
                {rows.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-fit text-destructive hover:text-destructive"
                    onClick={() =>
                      setRows((current) =>
                        current.filter((row) => row.key !== key)
                      )
                    }
                  >
                    Remove item {index + 1}
                  </Button>
                )}
              </fieldset>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const key = nextKey.current++
                setRows((current) => [...current, { menu: emptyItem, key }])
              }}
            >
              <Plus aria-hidden="true" /> Add menu item
            </Button>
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
            <Button
              type="submit"
              disabled={pending || (!item && !categories?.length)}
            >
              {pending ? "Saving…" : item ? "Save changes" : "Create package"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
