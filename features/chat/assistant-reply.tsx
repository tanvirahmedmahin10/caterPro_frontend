import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { cn } from "@/lib/utils"

export function AssistantReply({ text }: { text: string }) {
  return (
    <div
      className={cn(
        "max-w-full min-w-0 space-y-3 rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5 text-sm leading-relaxed wrap-break-word",
        "[&_:is(h2,h3,h4,h5,h6)]:font-semibold [&_h2]:text-base",
        "[&_:is(ul,ol)]:space-y-1 [&_:is(ul,ol)]:pl-5 [&_ol]:list-decimal [&_ul]:list-disc",
        "[&_a]:font-medium [&_a]:underline [&_a]:underline-offset-2",
        "[&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground",
        "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-background [&_:not(pre)>code]:px-1",
        "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-background [&_pre]:p-3",
        "[&_:is(th,td)]:border [&_:is(th,td)]:px-3 [&_:is(th,td)]:py-1.5 [&_table]:w-full"
      )}
    >
      <span className="sr-only">Assistant: </span>
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          h1: "h2",
          img: ({ alt }) => alt ?? null,
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {text}
      </Markdown>
    </div>
  )
}
