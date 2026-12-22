"use client"

import Image from "next/image"
import { motion, MotionConfig } from "motion/react"
import { useState } from "react"

export function HeroPhoto() {
  const [photoLoaded, setPhotoLoaded] = useState(false)

  return (
    <figure className="relative aspect-[1.43] overflow-hidden rounded-2xl md:aspect-auto md:min-h-[325px] md:self-stretch lg:min-h-[clamp(335px,28vw,390px)]">
      <MotionConfig reducedMotion="user">
        <motion.div
          className="absolute inset-0 origin-[50%_45%] motion-reduce:transform-none!"
          initial={{ scale: 1.18 }}
          animate={{ scale: photoLoaded ? 1 : 1.18 }}
          transition={{ duration: 1.35, ease: "easeOut" }}
        >
          <Image
            src="/reception.jpg"
            alt="A long reception table set with glassware and fresh flowers"
            fill
            priority
            onLoad={() => setPhotoLoaded(true)}
            sizes="(max-width:767px) 90vw, (max-width:1280px) 45vw, 560px"
            className="object-cover"
          />
        </motion.div>
      </MotionConfig>
      <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-slate-950/80 to-transparent px-6 pt-16 pb-5 text-sm font-medium text-white">
        Pay only after your event
      </figcaption>
    </figure>
  )
}
