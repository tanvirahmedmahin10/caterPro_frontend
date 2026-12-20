import Link from "next/link"

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 font-serif text-[1.35rem] font-bold tracking-tight"
      aria-label="CaterPro home"
    >
      <svg
        viewBox="0 0 44 40"
        className="size-7 rounded-md bg-[#056047] p-1 text-white"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M4 29h36M6 29a16 16 0 0 1 32 0M2 34h40M22 13v-3M20 9h4M14 8c-3-3 2-4 0-7M30 8c-3-3 2-4 0-7M12 24q1-4 6-6" />
      </svg>
      CaterPro
    </Link>
  )
}
export const links = [
  ["Home", "/"],
  ["Catering Services", "/packages"],
  ["About Us", "/#about"],
  ["Contact", "#contact"],
]
