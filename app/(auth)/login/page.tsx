import { AuthForm } from "@/features/auth/auth-form"

export const metadata = { title: "Log in | CaterPro" }

export default function LoginPage() {
  return (
    <>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">
        Log in
      </h1>
      <AuthForm mode="login" />
    </>
  )
}
