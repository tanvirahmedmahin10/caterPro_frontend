"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const registering = mode === "register"
  const router = useRouter()
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get("email") ?? "").trim()
    const password = String(fields.get("password") ?? "")
    const name = String(fields.get("name") ?? "").trim()
    if (registering && !name) {
      setError("Enter your name to continue.")
      return
    }
    setError("")
    setPending(true)
    try {
      const result = registering
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password })
      if (result.error) {
        setError(
          registering
            ? "Couldn’t create your account. Check your details or log in if you already have an account."
            : "Couldn’t log in. Check your email and password and try again."
        )
        return
      }
      router.replace("/")
    } catch {
      setError("Couldn’t connect. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      {registering && (
        <div className="space-y-2">
          <label htmlFor="auth-name" className="text-sm font-medium">
            Full name
          </label>
          <Input
            id="auth-name"
            name="name"
            autoComplete="name"
            maxLength={100}
            required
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
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={pending}
        className="h-11 w-full bg-[#056047] text-white hover:bg-[#064834]"
      >
        {pending
          ? registering
            ? "Creating account…"
            : "Logging in…"
          : registering
            ? "Create account"
            : "Log in"}
      </Button>
      <Button variant="outline" type="button" disabled className="h-11 w-full">
        Continue with Google · Coming soon
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {registering ? "Already have an account?" : "New to CaterPro?"}{" "}
        <Link
          className="font-medium text-foreground underline underline-offset-4"
          href={registering ? "/login" : "/register"}
        >
          {registering ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  )
}
