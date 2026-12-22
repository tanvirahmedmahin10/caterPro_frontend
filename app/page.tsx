import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import {
  ArrowUpRight,
  CalendarCheck,
  ClipboardList,
  CookingPot,
} from "lucide-react"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { Hero } from "@/features/home/hero"
import { Packages } from "@/features/home/packages"
import { PopularCategories } from "@/features/home/popular-categories"
import { Testimonials } from "@/features/home/testimonials"
import "./home.css"

export const metadata = {
  title: "CaterPro | Catering for every occasion",
  description:
    "Explore catering packages for weddings, office lunches and private events in Dhaka.",
}

const steps = [
  {
    icon: ClipboardList,
    title: "Explore menus",
    text: "Compare dishes, minimum guest counts and the price per person.",
  },
  {
    icon: CalendarCheck,
    title: "Request a date",
    text: "Share your venue, guest count and date for the caterer to confirm.",
  },
  {
    icon: CookingPot,
    title: "Enjoy your event",
    text: "Pay the agreed total once your caterer has completed the service.",
  },
]

export default function Page() {
  return (
    <div id="home">
      <Navbar />
      <main>
        <Hero />
        <div className="border-y border-current/10 bg-[var(--wash)]">
          <Packages />
        </div>
        <PopularCategories />
        <section id="guide" className="py-16 md:py-20">
          <div className="frame">
            <h2 className="section-title">How it works</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {steps.map(({ icon: Icon, title, text }, i) => (
                <div key={title}>
                  <Icon size={32} strokeWidth={1.5} />
                  <h3 className="display mt-5 text-2xl">
                    <span className="mr-3 text-lg opacity-70">0{i + 1}</span>
                    {title}
                  </h3>
                  <p className="mt-3 max-w-80 leading-7 opacity-80">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section
          id="about"
          className="frame grid items-center gap-9 border-t border-current/10 py-16 md:grid-cols-2 md:gap-16 md:py-24"
        >
          <Image
            src="/banquet.jpg"
            width={900}
            height={700}
            alt="Freshly prepared dishes arranged for a buffet"
            className="aspect-[1.35] w-full rounded-2xl object-cover"
          />
          <div>
            <p className="mb-4 text-sm font-medium tracking-[.15em] uppercase">
              About CaterPro
            </p>
            <h2 className="section-title">A seat for everyone.</h2>
            <p className="mt-5 max-w-lg leading-7 opacity-85">
              CaterPro brings local caterers and hosts together. Whether you’re
              planning a team lunch or a wedding, compare menus side by side and
              see how your guest count affects the total.
            </p>
            <div id="partner" className="mt-8 border-t border-current/20 pt-7">
              <h3 className="display text-2xl">Do you cater events?</h3>
              <Link
                href="/contact#partners"
                className="mt-4 inline-flex items-center gap-2 font-medium hover:underline"
              >
                Become a partner <ArrowUpRight aria-hidden="true" size={18} />
              </Link>
            </div>
          </div>
        </section>
        <Suspense fallback={null}>
          <Testimonials />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
