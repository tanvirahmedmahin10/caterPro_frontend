import { AuthForm } from "@/features/auth/auth-form"

export const metadata = { title: "Create an account | CaterPro" }

export default function RegisterPage() {
  return (
    <>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">
        Create an account
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Join CaterPro as a customer.
      </p>
      <AuthForm mode="register" />
    </>
  )
}
