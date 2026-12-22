import type { ReactNode } from "react"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import "../home.css"

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="public-catalog flex min-h-svh flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
