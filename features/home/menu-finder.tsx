"use client"

import { useState } from "react"
import Form from "next/form"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import type { CategoryOption } from "@/features/categories/category-api"
import { HeroPhoto } from "./hero-photo"

const occasions: Record<string, [string, string]> = {
  "Weddings & Receptions": ["wedding", "banquet"],
  "Birthday Parties": ["birthday party", "celebration"],
  "Corporate Events": ["corporate event", "office"],
  "Family Gatherings": ["family gathering", "dinner"],
  "Outdoor Events": ["outdoor event", "grill"],
}

export function MenuFinder({ categories }: { categories: CategoryOption[] }) {
  const [category, setCategory] = useState("")
  const [guests, setGuests] = useState("")
  const name = categories.find(({ _id }) => _id === category)?.name
  const [label, photo] = (name && occasions[name]) || [
    name || "event",
    "banquet",
  ]

  return (
    <>
      <Form action="/packages" className="frame text-center">
        <h1 className="mt-5 flex flex-wrap items-baseline justify-center gap-x-[.26em] gap-y-2 font-heading text-[clamp(1.75rem,4vw,3.2rem)] leading-tight font-medium tracking-tight">
          <span className="inline-flex min-w-0 items-baseline gap-[.25em]">
            {!category ? "Any" : /^[aeiou]/i.test(label) ? "An" : "A"}
            <span className="relative min-w-0 border-b-2 border-primary pr-[.62em] text-primary focus-within:ring-2 focus-within:ring-emerald-600 focus-within:ring-offset-4">
              <span aria-hidden="true" className="block truncate">
                {label}
              </span>
              <NativeSelect
                aria-label="Event category"
                name={category ? "categoryId" : undefined}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="absolute inset-0 w-full [&_select]:h-full [&_select]:cursor-pointer [&_select]:opacity-0 [&_svg]:right-0 [&_svg]:size-[.48em] [&_svg]:text-primary"
              >
                <NativeSelectOption value="">All categories</NativeSelectOption>
                {categories.map(({ _id, name }) => (
                  <NativeSelectOption key={_id} value={_id}>
                    {name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </span>
          </span>
          <span className="inline-flex items-baseline gap-[.25em]">
            for
            <Input
              aria-label="Guest count"
              name={guests ? "guestCount" : undefined}
              inputMode="numeric"
              autoComplete="off"
              pattern="0*[1-9][0-9]*"
              title="Enter a whole number of guests above zero"
              placeholder="any"
              maxLength={16}
              value={guests}
              onChange={(event) => setGuests(event.target.value)}
              onFocus={(event) => event.target.select()}
              style={{
                width: `${Math.min(7, Math.max(guests ? 3 : 4, guests.length)) + 0.4}ch`,
              }}
              className="h-auto min-w-0 rounded-none border-0 border-b-2 border-primary bg-transparent p-0 text-center font-heading text-[length:1em] leading-tight font-medium text-primary shadow-none placeholder:text-primary focus-visible:border-primary md:text-[length:1em] dark:bg-transparent"
            />
            {!guests ? "group size" : Number(guests) === 1 ? "guest" : "guests"}
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--muted-ink)] lg:text-[17px]">
          Compare full menus and fixed prices per guest. Pay after your event.
        </p>
        <div className="mx-auto mt-6 flex max-w-xs flex-col justify-center gap-3 sm:max-w-none sm:flex-row">
          <Button type="submit" size="lg" className="h-12 gap-3 px-6 text-base">
            Find catering menus
            <ArrowRight
              aria-hidden="true"
              className="size-5 group-hover/button:translate-x-0.5 motion-safe:transition-transform"
            />
          </Button>
          <Link
            href="/contact#partners"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "h-12 px-6 text-base",
            })}
          >
            Become a partner
          </Link>
        </div>
      </Form>
      <HeroPhoto photo={photo} />
    </>
  )
}
