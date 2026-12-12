"use client"

import React from "react"
import Image from "next/image"
import { useSeason } from "themes/season-context"

export default function Logo() {
  const theme = useSeason()

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 font-black tracking-tight select-none flex-shrink-0">
      <div className="relative h-8 w-8 flex-shrink-0 sm:h-10 sm:w-10">
        <Image
          src="/logo/syastorelogo.png"
          alt="SYA Store logo"
          fill
          sizes="(max-width: 640px) 32px, 40px"
          className="object-contain"
          priority
        />
        {theme.features.santaHat && (
          <Image
            src="/logo/santahat.png"
            alt=""
            aria-hidden="true"
            width={32}
            height={32}
            className="season-santa-hat object-contain"
          />
        )}
      </div>

      <span className="bg-gradient-to-r from-[#fd9706] to-[#066cfd] bg-clip-text text-transparent uppercase font-bold tracking-wider text-sm sm:text-base md:text-lg whitespace-nowrap">
        SYA Store
      </span>
    </div>
  )
}

