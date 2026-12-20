import type { ReactNode } from "react"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import "../home.css"

export default function PackagesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="public-catalog">
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  )
}
