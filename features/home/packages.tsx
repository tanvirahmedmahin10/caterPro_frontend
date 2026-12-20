"use client"
import { buttonVariants } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"
import { useRef, useState } from "react"
import { ArrowRight, ArrowUpRight, Users, X } from "lucide-react"

const packages = [
  {
    title: "Garden Wedding Feast",
    category: "Wedding",
    image: "celebration",
    price: 1450,
    min: 100,
    menu: "Saffron polao, chicken roast, beef rezala, garden salad and firni.",
  },
  {
    title: "Executive Lunch",
    category: "Corporate",
    image: "office",
    price: 750,
    min: 20,
    menu: "Herbed rice, lemon chicken, roasted vegetables, chickpea salad and seasonal fruit.",
  },
  {
    title: "Smoky Grill Party",
    category: "Private party",
    image: "grill",
    price: 950,
    min: 30,
    menu: "Charcoal chicken, beef kebabs, roasted potatoes, garlic naan and mint chutney.",
  },
]

export function Packages() {
  const [selected, setSelected] = useState(packages[0])
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <section className="frame py-12 md:py-16" id="services">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="section-title">Featured catering packages</h2>
        <Link
          href="/packages"
          className={buttonVariants({
            variant: "link",
            className: "px-0 text-[var(--accent-ink)]",
          })}
        >
          View all packages <ArrowRight size={18} />
        </Link>
      </div>
      <div className="mt-6 grid gap-x-6 gap-y-10 md:grid-cols-3">
        {packages.map((item) => (
          <article key={item.title} className="group relative flex flex-col">
            <div className="relative aspect-[1.54] overflow-hidden rounded-2xl">
              <Image
                src={`/${item.image}.jpg`}
                alt=""
                fill
                sizes="(min-width: 768px) 30vw, 90vw"
                className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
              />
            </div>
            <p className="mt-4 mb-1 text-sm opacity-75">{item.category}</p>
            <h3 className="display text-[1.4rem] leading-tight">
              <button
                className="flex w-full items-center justify-between gap-2 text-left after:absolute after:inset-0"
                aria-label={`View details for ${item.title}`}
                onClick={() => {
                  setSelected(item)
                  dialog.current?.showModal()
                }}
              >
                {item.title}
                <ArrowUpRight size={22} />
              </button>
            </h3>
            <p className="mt-2 mb-5 text-sm leading-6 opacity-80">
              {item.menu}
            </p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-current/15 pt-4 text-sm">
              <span>
                <strong className="text-lg">
                  ৳{item.price.toLocaleString("en-US")}
                </strong>{" "}
                / person
              </span>
              <span className="flex items-center gap-2">
                <Users size={16} />
                Min. {item.min} guests
              </span>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-7 text-sm opacity-75">
        Sample menus and prices for event planning.
      </p>
      <dialog ref={dialog} className="popup" aria-labelledby="package-title">
        <form method="dialog">
          <button aria-label="Close package" className="float-right">
            <X />
          </button>
        </form>
        <p className="mb-3 text-sm">{selected.category} · Sample menu</p>
        <h2 className="display text-3xl" id="package-title">
          {selected.title}
        </h2>
        <p className="my-4">{selected.menu}</p>
        <p>
          ৳{selected.price} per guest · Minimum {selected.min} guests
        </p>
        <p className="mt-3 font-semibold">
          Starting total ৳
          {(selected.price * selected.min).toLocaleString("en-US")}
        </p>
        <a
          className="mt-6 inline-block underline"
          href="#contact"
          onClick={() => dialog.current?.close()}
        >
          Contact us about catering
        </a>
      </dialog>
    </section>
  )
}
