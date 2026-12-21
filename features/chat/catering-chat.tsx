"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { ArrowUp, Utensils } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export function CateringChat() {
  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState<string[]>([])
  const transcript = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const log = transcript.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim()
    if (!message) return

    setMessages((current) => [...current, message])
    setDraft("")
  }

  return (
    <section
      aria-labelledby="chat-heading"
      className="mx-auto flex max-w-3xl flex-col gap-5"
    >
      <h1
        id="chat-heading"
        className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        CaterPro Assistant
      </h1>

      <div className="flex flex-col rounded-2xl border bg-card text-card-foreground">
        <div
          ref={transcript}
          role="log"
          aria-label="Conversation"
          tabIndex={messages.length ? 0 : undefined}
          className="flex h-[clamp(14rem,48svh,30rem)] flex-col overflow-y-auto rounded-t-2xl p-4 sm:p-6"
        >
          {messages.length === 0 && (
            <div className="m-auto max-w-sm text-center">
              <span className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-emerald-50 text-[#056047] dark:bg-emerald-950 dark:text-emerald-200">
                <Utensils aria-hidden="true" className="size-5" />
              </span>
              <h2 className="font-serif text-2xl font-semibold">
                What are you planning?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Tell us about your event, guest count, and budget, or ask about
                catering packages and bookings.
              </p>
            </div>
          )}

          <ol className="space-y-3">
            {messages.map((message, index) => (
              <li key={index} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-50 px-4 py-2.5 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap text-[#056047] dark:bg-emerald-950 dark:text-emerald-100">
                  <span className="sr-only">You: </span>
                  {message}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t p-4 sm:px-6">
          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <Textarea
              aria-label="Message"
              placeholder="Ask about catering…"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }
              }}
              className="max-h-36 min-h-11 resize-none"
            />
            <Button
              type="submit"
              size="icon-lg"
              aria-label="Send message"
              disabled={!draft.trim()}
              className="size-11 bg-[#056047] text-white hover:bg-[#064e3b]"
            >
              <ArrowUp aria-hidden="true" />
            </Button>
          </form>
          <p className="mt-2 text-xs text-muted-foreground">
            Assistant replies are coming soon.
          </p>
        </div>
      </div>
    </section>
  )
}
