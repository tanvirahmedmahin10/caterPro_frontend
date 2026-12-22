import { AuthForm } from "@/features/auth/auth-form"

export const metadata = { title: "Log in | CaterPro" }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[]
    google?: string | string[]
    error?: string | string[]
  }>
}) {
  const { next, google, error } = await searchParams
  const googleError =
    google === "failed"
      ? error === "account_not_linked"
        ? "account_not_linked"
        : "failed"
      : undefined
  const returnTo =
    typeof next === "string"
      ? next.match(/^\/packages\/[a-fA-F0-9]{24}\/book$/)?.[0]
      : undefined
  return (
    <>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">
        Log in
      </h1>
      <AuthForm
        mode="login"
        returnTo={returnTo}
        googleError={googleError}
      />
    </>
  )
}
