"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { LoadingSkeleton, Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { DashboardRole } from "@/lib/dashboard-auth"
import { profileApi, type Profile, type ProfileChanges } from "./profile-api"

const validPhone = (phone: string) =>
  /^\+?\d{7,15}$/.test(phone.replace(/[ ().-]/g, ""))

function validImageUrl(value: string) {
  if (!value) return true
  if (!/^https?:\/\/[^/\\]/i.test(value) || /\s/.test(value)) return false
  try {
    const url = new URL(value)
    return !url.username && !url.password
  } catch {
    return false
  }
}

export function ProfileForm({ role }: { role: DashboardRole }) {
  const router = useRouter()
  const isManager = role === "MANAGER"
  const [profile, setProfile] = useState<Profile | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [version, setVersion] = useState(0)
  const [loadError, setLoadError] = useState("")
  const [saveError, setSaveError] = useState("")
  const [pending, setPending] = useState(false)
  const saving = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    profileApi.get(controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) setProfile(result)
      },
      (error: unknown) => {
        if (!controller.signal.aborted)
          setLoadError(
            error instanceof Error
              ? error.message
              : "Couldn’t load your profile."
          )
      }
    )
    return () => controller.abort()
  }, [attempt])

  function showError(message: string) {
    setSaveError(message)
    toast.error(message)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving.current) return
    const data = new FormData(event.currentTarget)
    const text = (name: string) => String(data.get(name) ?? "").trim()
    const changes: ProfileChanges = {
      name: text("name"),
      phoneNumber: text("phoneNumber"),
      image: text("image"),
    }
    if (isManager) {
      changes.businessName = text("businessName")
      changes.businessDescription = text("businessDescription")
      changes.businessPhone = text("businessPhone")
      changes.businessAddress = text("businessAddress")
      changes.businessImage = text("businessImage")
    }
    if (!changes.name) {
      showError("Enter your name.")
      return
    }
    if (
      !validPhone(changes.phoneNumber) ||
      (changes.businessPhone && !validPhone(changes.businessPhone))
    ) {
      showError("Enter a valid contact number.")
      return
    }
    if (
      !validImageUrl(changes.image) ||
      !validImageUrl(changes.businessImage ?? "")
    ) {
      showError("Enter a valid HTTP or HTTPS image URL.")
      return
    }

    saving.current = true
    setPending(true)
    setSaveError("")
    try {
      setProfile(await profileApi.update(changes))
      setVersion((current) => current + 1)
      router.refresh()
      toast.success("Profile updated.")
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "Couldn’t save your profile."
      )
    } finally {
      saving.current = false
      setPending(false)
    }
  }

  return (
    <section aria-labelledby="profile-heading" className="mx-auto max-w-3xl space-y-6">
      <h1
        id="profile-heading"
        className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        Profile
      </h1>
      {loadError ? (
        <div className="space-y-3 border-t pt-5">
          <p role="alert" className="text-sm text-destructive">
            {loadError}
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setLoadError("")
              setAttempt((current) => current + 1)
            }}
          >
            Retry
          </Button>
        </div>
      ) : !profile ? (
        <LoadingSkeleton label="Loading profile…" className="border-t pt-6">
          <div className="max-w-xl space-y-5">
            <Skeleton className="size-16 rounded-full" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10 w-28" />
          </div>
        </LoadingSkeleton>
      ) : (
        <form key={version} onSubmit={save} className="space-y-6 rounded-xl border bg-card p-4 sm:p-6">
          <fieldset
            disabled={pending}
            className="grid min-w-0 gap-4 sm:grid-cols-2"
          >
            <legend className="mb-4 text-lg font-semibold">
              Personal information
            </legend>
            {role === "ADMIN" && (
              <p className="text-sm text-muted-foreground sm:col-span-2">
                Account role: Admin
              </p>
            )}
            <label className="grid min-w-0 gap-2 text-sm font-medium">
              Name
              <Input
                name="name"
                autoComplete="name"
                defaultValue={profile.name}
                maxLength={100}
                required
              />
            </label>
            <label className="grid min-w-0 gap-2 text-sm font-medium">
              Email
              <Input
                type="email"
                value={profile.email}
                readOnly
                className="bg-muted/40"
              />
            </label>
            <label className="grid min-w-0 gap-2 text-sm font-medium">
              Contact number
              <Input
                name="phoneNumber"
                type="tel"
                autoComplete="tel"
                defaultValue={profile.phoneNumber}
                maxLength={30}
                required
              />
            </label>
            <label className="grid min-w-0 gap-2 text-sm font-medium">
              Profile image URL
              <Input
                name="image"
                type="url"
                defaultValue={profile.image}
                maxLength={2048}
              />
            </label>
          </fieldset>

          {isManager && (
            <fieldset
              disabled={pending}
              className="grid min-w-0 gap-4 border-t pt-2 sm:grid-cols-2"
            >
              <legend className="pr-3 text-lg font-semibold">
                Business information
              </legend>
              <p className="text-sm text-muted-foreground sm:col-span-2">
                These fields appear on your public package pages.
              </p>
              <label className="grid min-w-0 gap-2 text-sm font-medium">
                Business name
                <Input
                  name="businessName"
                  defaultValue={profile.businessName}
                  maxLength={100}
                />
              </label>
              <label className="grid min-w-0 gap-2 text-sm font-medium">
                Business contact number
                <Input
                  name="businessPhone"
                  type="tel"
                  defaultValue={profile.businessPhone}
                  maxLength={30}
                />
              </label>
              <label className="grid min-w-0 gap-2 text-sm font-medium sm:col-span-2">
                Business description
                <Textarea
                  name="businessDescription"
                  defaultValue={profile.businessDescription}
                  maxLength={2000}
                  rows={3}
                />
              </label>
              <label className="grid min-w-0 gap-2 text-sm font-medium">
                Business address
                <Input
                  name="businessAddress"
                  defaultValue={profile.businessAddress}
                  maxLength={300}
                />
              </label>
              <label className="grid min-w-0 gap-2 text-sm font-medium">
                Business image URL
                <Input
                  name="businessImage"
                  type="url"
                  defaultValue={profile.businessImage}
                  maxLength={2048}
                />
              </label>
            </fieldset>
          )}

          {saveError && (
            <p role="alert" className="text-sm text-destructive">
              {saveError}
            </p>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save profile"}
          </Button>
        </form>
      )}
    </section>
  )
}
