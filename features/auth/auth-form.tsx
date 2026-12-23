"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient, authServerURL } from "@/lib/auth-client"
import { FcGoogle } from "react-icons/fc"

const photoUploadErrors: Partial<Record<number, string>> = {
  400: "Choose a valid JPEG or PNG photo.",
  401: "Your session expired. Log in again before uploading.",
  403: "This page’s address isn’t allowed to upload photos.",
  413: "Choose a photo up to 5 MB.",
  429: "Please wait before trying another upload.",
  502: "The image host couldn’t accept the photo. Try again or choose a different file.",
  503: "Photo uploads are unavailable on this server. You can continue without a photo.",
}

export function AuthForm({
  mode,
  returnTo = "/dashboard",
  googleError,
}: {
  mode: "login" | "register"
  returnTo?: string
  googleError?: "account_not_linked" | "failed"
}) {
  const registering = mode === "register"
  const router = useRouter()
  const [error, setError] = useState(
    googleError === "account_not_linked"
      ? "This Google email already has a CaterPro account. Log in with your email and password."
      : googleError === "failed"
        ? "Couldn’t sign in with Google. Try again or log in with your email and password."
        : ""
  )
  const [pending, setPending] = useState(false)
  const [googlePending, setGooglePending] = useState(false)
  const [accountCreated, setAccountCreated] = useState(false)

  function reportError(message: string) {
    setError(message)
    toast.error(message)
  }

  async function signInWithGoogle() {
    if (pending || googlePending || accountCreated) return
    setError("")
    setGooglePending(true)
    const { origin } = window.location
    const errorURL = new URL("/login", origin)
    errorURL.searchParams.set("google", "failed")
    if (returnTo !== "/dashboard") errorURL.searchParams.set("next", returnTo)
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: new URL(returnTo, origin).href,
        errorCallbackURL: errorURL.href,
      })
      if (!result.error) return
      reportError("Couldn’t start Google sign-in. Please try again.")
    } catch {
      reportError("Couldn’t connect. Please try again.")
    }
    setGooglePending(false)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || googlePending) return
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get("email") ?? "").trim()
    const password = String(fields.get("password") ?? "")
    const name = String(fields.get("name") ?? "").trim()
    const phoneNumber = String(fields.get("phoneNumber") ?? "").trim()
    const photo = fields.get("photo")
    const image = photo instanceof File && photo.size > 0 ? photo : undefined
    if (
      image &&
      (!["image/jpeg", "image/png"].includes(image.type) ||
        image.size > 5 * 1024 * 1024)
    ) {
      reportError("Choose a JPEG or PNG photo up to 5 MB.")
      return
    }
    if (registering && !accountCreated && !name) {
      reportError("Enter your name to continue.")
      return
    }
    if (
      registering &&
      !accountCreated &&
      !/^\+?\d{7,15}$/.test(phoneNumber.replace(/[ ().-]/g, ""))
    ) {
      reportError("Enter a valid phone number.")
      return
    }
    setError("")
    setPending(true)
    try {
      const result = accountCreated
        ? undefined
        : registering
          ? await authClient.signUp.email({
              name,
              email,
              password,
              phoneNumber,
            })
          : await authClient.signIn.email({ email, password })

      if (result?.error) {
        reportError(
          registering
            ? "Couldn’t create your account. Check your details or log in if you already have an account."
            : "Couldn’t log in. Check your email and password and try again."
        )
        return
      }
      if (!accountCreated)
        toast.success(registering ? "Account created." : "Logged in.")

      if (registering && image) {
        setAccountCreated(true)
        try {
          const upload = await fetch(
            new URL("/api/auth/profile-image", authServerURL),
            {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": image.type },
              body: image,
            }
          )
          if (!upload.ok) {
            reportError(
              `Your account is ready. ${photoUploadErrors[upload.status] ?? "The photo couldn’t be uploaded. Try again or continue without it."}`
            )
            return
          }
        } catch {
          reportError(
            "Your account is ready. The upload server couldn’t be reached. Try again or continue without a photo."
          )
          return
        }
        if (accountCreated) toast.success("Profile photo uploaded.")
      }
      router.replace(registering ? "/" : returnTo)
    } catch {
      reportError("Couldn’t connect. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-5 [&_label]:block">
      {registering && (
        <div className="space-y-2">
          <label htmlFor="auth-name" className="text-sm font-medium">
            Full name
          </label>
          <Input
            id="auth-name"
            name="name"
            disabled={accountCreated}
            autoComplete="name"
            maxLength={100}
            required
            className="h-11"
          />
        </div>
      )}
      {registering && (
        <div className="space-y-2">
          <label htmlFor="auth-phone" className="text-sm font-medium">
            Phone number
          </label>
          <Input
            id="auth-phone"
            name="phoneNumber"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            required
            disabled={accountCreated}
            className="h-11"
          />
        </div>
      )}
      <div className="space-y-2">
        <label htmlFor="auth-email" className="text-sm font-medium">
          Email
        </label>
        <Input
          id="auth-email"
          name="email"
          disabled={accountCreated}
          type="email"
          autoComplete="email"
          required
          className="h-11"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="auth-password" className="text-sm font-medium">
          Password
        </label>
        <Input
          id="auth-password"
          name="password"
          disabled={accountCreated}
          type="password"
          required
          minLength={registering ? 8 : undefined}
          maxLength={128}
          autoComplete={registering ? "new-password" : "current-password"}
          className="h-11"
          aria-describedby={registering ? "password-help" : undefined}
        />
        {registering && (
          <p id="password-help" className="text-sm text-muted-foreground">
            Use at least 8 characters.
          </p>
        )}
      </div>
      {registering && (
        <div className="space-y-2">
          <label htmlFor="auth-photo" className="text-sm font-medium">
            Profile photo{" "}
            <span className="text-muted-foreground">(optional)</span>
          </label>
          <Input
            id="auth-photo"
            type="file"
            name="photo"
            accept="image/jpeg,image/png"
            aria-describedby="photo-help"
            className="h-11"
          />
          <p id="photo-help" className="text-sm text-muted-foreground">
            JPEG or PNG, up to 5 MB. Photos are hosted by ImgBB.
          </p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={pending || googlePending}
        className="w-full"
      >
        {accountCreated
          ? pending
            ? "Uploading photo…"
            : "Retry photo upload"
          : pending
            ? registering
              ? "Creating account…"
              : "Logging in…"
            : registering
              ? "Create account"
              : "Log in"}
      </Button>
      {accountCreated && (
        <Link
          href="/"
          className="block text-center text-sm underline underline-offset-4"
        >
          Continue without a photo
        </Link>
      )}
      <Button
        variant="outline"
        type="button"
        disabled={pending || googlePending || accountCreated}
        onClick={signInWithGoogle}
        className="w-full px-2"
      >
        <FcGoogle className="size-5" />
        {googlePending ? "Connecting to Google…" : "Continue with Google"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {registering ? "Already have an account?" : "New to CaterPro?"}{" "}
        <Link
          className="font-semibold text-primary underline underline-offset-4"
          href={registering ? "/login" : "/register"}
        >
          {registering ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  )
}
