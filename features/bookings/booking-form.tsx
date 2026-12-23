"use client"

import Image from "next/image"
import { useRef, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { formatPackagePrice } from "@/features/packages/package-price"
import type { PublicPackage } from "@/features/packages/public-package-api"
import { bookingApi } from "./booking-api"
import { firstBookingDay } from "./booking-date"

type SelectedPackage = Pick<
  PublicPackage,
  "_id" | "name" | "image" | "pricePerPerson" | "minimumGuestCount"
>

export function BookingForm({
  item,
  firstDay,
}: {
  item: SelectedPackage
  firstDay: string
}) {
  const router = useRouter()
  const [guests, setGuests] = useState(String(item.minimumGuestCount))
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)
  const guestCount = Number(guests)
  const meetsMinimum =
    Number.isSafeInteger(guestCount) && guestCount >= item.minimumGuestCount
  const total = item.pricePerPerson * guestCount
  const totalIsValid = meetsMinimum && Number.isSafeInteger(total)

  function reportError(message: string) {
    setError(message)
    toast.error(message)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const fields = new FormData(event.currentTarget)
    const text = (name: string) => String(fields.get(name) ?? "").trim()

    if (!meetsMinimum) {
      reportError(`Enter at least ${item.minimumGuestCount} guests.`)
      return
    }
    if (!totalIsValid) {
      reportError("Enter a smaller guest count.")
      return
    }
    const eventName = text("eventName")
    const eventType = text("eventType")
    const eventLocation = text("eventLocation")
    const eventDate = text("eventDate")
    const contactNumber = text("contactNumber")
    if (!eventName || !eventType || !eventLocation) {
      reportError("Enter the event name, type, and location.")
      return
    }
    if (!eventDate || eventDate.slice(0, 10) < firstBookingDay()) {
      reportError("Choose a future event date and time in Dhaka.")
      return
    }
    if (!/^\+?\d{7,15}$/.test(contactNumber.replace(/[ ().-]/g, ""))) {
      reportError("Enter a valid contact number.")
      return
    }

    submitting.current = true
    setPending(true)
    setError("")
    try {
      const booking = await bookingApi.create({
        packageId: item._id,
        eventName,
        eventType,
        eventDate,
        eventLocation,
        guestCount,
        contactNumber,
        specialInstructions: text("specialInstructions"),
      })
      toast.success(
        <span>
          Booking requested. Reference <span className="font-mono">{booking.bookingId}</span>.
        </span>
      )
      router.replace("/dashboard/customer/bookings")
    } catch (error) {
      submitting.current = false
      setPending(false)
      reportError(
        error instanceof Error
          ? error.message
          : "Couldn’t request the booking. Try again."
      )
    }
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,21rem)] lg:items-start"
    >
      <fieldset
        disabled={pending}
        className="grid min-w-0 gap-4 sm:grid-cols-2"
      >
        <legend className="mb-4 font-semibold">Event details</legend>
        <label className="grid gap-2 text-sm font-medium">
          Event name
          <Input name="eventName" maxLength={100} required />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Event type
          <Input
            name="eventType"
            maxLength={100}
            placeholder="Wedding, office lunch, or other event"
            required
          />
        </label>
        <label className="grid min-w-0 gap-2 text-sm font-medium">
          Event date and time
          <Input
            name="eventDate"
            type="datetime-local"
            min={`${firstDay}T00:00`}
            required
          />
          <span className="text-xs font-normal text-[var(--muted-ink)]">
            Dhaka time (UTC+6)
          </span>
        </label>
        <label className="grid content-start gap-2 text-sm font-medium">
          Guest count
          <Input
            name="guestCount"
            type="number"
            value={guests}
            onChange={(event) => setGuests(event.target.value)}
            min={item.minimumGuestCount}
            step={1}
            required
          />
          <span className="text-xs font-normal text-[var(--muted-ink)]">
            Minimum <span className="font-mono">{item.minimumGuestCount}</span> guests
          </span>
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Event location
          <Input name="eventLocation" maxLength={300} required />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Contact number
          <Input
            name="contactNumber"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            required
          />
        </label>
        <label className="grid gap-2 text-sm font-medium sm:col-span-2">
          Special instructions (optional)
          <Textarea name="specialInstructions" rows={3} maxLength={2000} />
        </label>
      </fieldset>
      <aside
        aria-label="Package summary"
        className="space-y-4 rounded-2xl border border-current/10 bg-[var(--wash)] p-5"
      >
        <Image
          src={item.image}
          alt=""
          width={360}
          height={170}
          unoptimized
          className="aspect-[2/1] w-full rounded-lg bg-muted object-cover"
        />
        <h2 className="display text-2xl wrap-anywhere">{item.name}</h2>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <dt>Price per person</dt>
            <dd className="font-mono">{formatPackagePrice(item.pricePerPerson)}</dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-current/10 pt-3">
            <dt className="font-semibold">Estimated total</dt>
            <dd aria-live="polite" className="font-mono font-semibold">
              {totalIsValid ? formatPackagePrice(total) : "—"}
            </dd>
          </div>
        </dl>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="w-full bg-[#056047] text-white hover:bg-[#174e3e]"
        >
          {pending ? "Requesting…" : "Request booking"}
        </Button>
      </aside>
    </form>
  )
}
