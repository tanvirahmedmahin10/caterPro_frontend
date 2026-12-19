import Link from "next/link"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="font-serif text-xl font-semibold text-[#056047] dark:text-emerald-300"
        >
          CaterPro
        </Link>
        <section className="mt-6 rounded-2xl border bg-card p-6 sm:p-9">
          {children}
        </section>
      </div>
    </main>
  )
}
