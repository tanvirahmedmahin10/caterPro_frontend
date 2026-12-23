import { Brand } from "@/components/layout/brand"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="grid min-h-svh grid-cols-[minmax(0,1fr)] place-items-center bg-muted px-4 py-8 sm:py-12">
      <div className="w-full max-w-md">
        <Brand />
        <section className="mt-5 rounded-xl border bg-card p-5 sm:p-8">
          {children}
        </section>
      </div>
    </main>
  )
}
