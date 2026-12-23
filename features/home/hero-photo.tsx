import Image from "next/image"
import * as motion from "motion/react-client"
import { cn } from "@/lib/utils"

export function HeroPhoto({
  photo,
  compact = false,
}: {
  photo: string
  compact?: boolean
}) {
  const sideSize = compact ? "110px" : "(min-width: 1424px) 251px, 20vw"
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid grid-cols-[1fr_2.15fr_1fr] gap-2 overflow-hidden",
        compact
          ? "h-24 w-full lg:h-32 lg:max-w-md"
          : "mx-auto mt-8 h-[clamp(8rem,16.7vw,14.875rem)] w-[90%] max-w-[66.75rem] sm:w-[84%] sm:gap-3.5 lg:w-3/4"
      )}
    >
      <div className="relative overflow-hidden rounded-xl">
        <Image
          src="/reception.jpg"
          alt=""
          fill
          sizes={sideSize}
          className="object-cover"
        />
      </div>
      <motion.div
        key={photo}
        initial={{ opacity: 0.65 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-xl bg-muted motion-reduce:opacity-100!"
      >
        <Image
          src={`/${photo}.jpg`}
          alt=""
          fill
          loading="eager"
          sizes={compact ? "240px" : "(min-width: 1424px) 539px, 46vw"}
          className="object-cover"
        />
      </motion.div>
      <div className="relative overflow-hidden rounded-xl">
        <Image
          src="/feast.jpg"
          alt=""
          fill
          sizes={sideSize}
          className="object-cover"
        />
      </div>
    </div>
  )
}
