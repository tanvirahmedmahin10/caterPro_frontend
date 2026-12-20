"use client"

import { Button } from "@/components/ui/button"

export default function PackagesError({ retry }: { retry: () => void }) {
  return (
    <div className="frame space-y-4 py-14">
      <h1 className="section-title">Catering packages unavailable</h1>
      <p role="alert">We couldn’t load catering packages. Please try again.</p>
      <Button onClick={retry}>Try again</Button>
    </div>
  )
}
