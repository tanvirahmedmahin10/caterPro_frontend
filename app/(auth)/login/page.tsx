import { AuthForm } from "@/features/auth/auth-form"

export const metadata = { title: "Log in | CaterPro" }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const { next } = await searchParams
  const returnTo =
    typeof next === "string"
      ? next.match(/^\/packages\/[a-fA-F0-9]{24}\/book$/)?.[0]
      : undefined
  return (
    <>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">
        Log in
      </h1>
      <AuthForm mode="login" returnTo={returnTo} />
    </>
  )
}
