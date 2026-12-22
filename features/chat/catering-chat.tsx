"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { ArrowUp, LoaderCircle, Utensils } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { requestAuthenticatedApi } from "@/lib/authenticated-api"
import type { DashboardRole } from "@/lib/dashboard-auth"
import { cn } from "@/lib/utils"
import { AssistantReply } from "./assistant-reply"

type Message = { role: "user" | "assistant"; text: string }
const conversationLimit = 8

export function CateringChat({ role }: { role: DashboardRole }) {
  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const transcript = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const log = transcript.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages, pending])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim()
    if (!message || pending) return

    const history = messages
      .filter((entry) => entry.role === "user")
      .slice(-conversationLimit)
      .map((entry) => entry.text)

    setPending(true)
    setError("")
    setMessages((current) => [...current, { role: "user", text: message }])
    setDraft("")

    try {
      const { message: reply } = await requestAuthenticatedApi(
        "/api/v1/chats",
        { method: "POST", json: { text: message, history } }
      )
      if (typeof reply !== "string" || !reply.trim()) {
        throw new Error("The assistant returned an empty reply.")
      }
      setMessages((current) => [...current, { role: "assistant", text: reply }])
    } catch (error) {
      setMessages((current) => current.slice(0, -1))
      setDraft(message)
      setError(
        error instanceof Error
          ? error.message
          : "Couldn’t get a reply. Try again."
      )
    } finally {
      setPending(false)
    }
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
                {role === "CUSTOMER"
                  ? "What are you planning?"
                  : "How can I help?"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {role === "CUSTOMER"
                  ? "For package suggestions, share your event type, guest count, budget in BDT, and any food or service preferences. You can also ask about your latest booking or payment."
                  : "Ask for the latest verified payment transaction ID for bookings you can access."}
              </p>
            </div>
          )}

          <ol className="space-y-3">
            {messages.map((message, index) => (
              <li
                key={index}
                className={cn("flex", message.role === "user" && "justify-end")}
              >
                {message.role === "user" ? (
                  <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-50 px-4 py-2.5 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap text-[#056047] dark:bg-emerald-950 dark:text-emerald-100">
                    <span className="sr-only">You: </span>
                    {message.text}
                  </p>
                ) : (
                  <AssistantReply text={message.text} />
                )}
              </li>
            ))}
            {pending && (
              <li className="flex">
                <p className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5 text-sm text-muted-foreground">
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 motion-safe:animate-spin"
                  />
                  Assistant is thinking…
                </p>
              </li>
            )}
          </ol>
        </div>

        <div className="border-t p-4 sm:px-6">
          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <Textarea
              aria-label="Message"
              placeholder="Ask about catering…"
              maxLength={4000}
              readOnly={pending}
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
              disabled={pending || !draft.trim()}
              className="size-11 bg-[#056047] text-white hover:bg-[#064e3b]"
            >
              <ArrowUp aria-hidden="true" />
            </Button>
          </form>
          {error && (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
