import { Input } from "@/components/ui/input"
import Link from "next/link"
import { Brand, links } from "./brand"
import { ArrowRight } from "lucide-react"
import { contactEmail } from "@/lib/contact"

export function Footer() {
  return (
    <footer id="contact" className="border-t bg-muted text-foreground">
      <div className="frame">
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 py-12 text-sm sm:grid-cols-2 lg:grid-cols-[1.1fr_.85fr_1.25fr_1.3fr] xl:gap-10">
          <div className="col-span-full lg:col-span-1">
            <Brand />
            <p className="mt-4 max-w-56 leading-6 text-muted-foreground">
              Bringing people together over good food in Dhaka.
            </p>
          </div>
          <div className="grid content-start gap-3">
            <h3 className="mb-2 font-semibold">Quick links</h3>
            {links.map(([label, url]) => (
              <Link key={url} href={url}>
                {label}
              </Link>
            ))}
          </div>
          <div className="grid content-start gap-3">
            <h3 className="mb-2 font-semibold">Get in touch</h3>
            <a className="wrap-anywhere" href={`mailto:${contactEmail}`}>
              {contactEmail}
            </a>
            <Link href="/#guide">How it works</Link>
            <Link href="/contact#partners">Partner with us</Link>
          </div>
          <div className="col-span-full lg:col-span-1">
            <h3 className="mb-4 font-semibold">Newsletter</h3>
            <p className="text-muted-foreground">Seasonal menus and event ideas.</p>
            <div className="mt-4 flex items-center rounded-full border border-input bg-background pr-4">
              <Input
                type="email"
                aria-label="Newsletter email"
                className="min-w-0 flex-1 rounded-full border-0 pl-5 disabled:bg-transparent disabled:opacity-100"
                placeholder="Email address"
                disabled
              />
              <ArrowRight size={18} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Subscriptions coming soon
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-5 border-t border-border py-6 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="https://www.facebook.com/" aria-label="Facebook">
              Facebook
            </a>
            <a href="https://www.instagram.com/" aria-label="Instagram">
              Instagram
            </a>
            <a href="https://x.com/" aria-label="X">
              <svg viewBox="0 0 24 24" width="15" fill="currentColor">
                <path d="M18.9 2H22l-7.2 8.3L23.3 22h-6.6l-5.2-7.1L5.2 22H2l7.9-9L1.7 2h6.8l4.7 6.4L18.9 2Zm-1.1 18h1.8L7.5 3.9H5.6L17.8 20Z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
