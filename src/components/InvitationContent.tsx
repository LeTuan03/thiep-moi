"use client";

import { motion } from "framer-motion";
import { INVITATION_DATA } from "@/lib/invitation-data";

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function InvitationContent() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.72, delay: 0.64, ease: LUXURY_EASE }}
      className="mt-8 flex flex-col items-center text-center sm:mt-10"
      aria-label="Đối tác được kính mời"
    >
      {/* Salutation line with classic dotted rule inspired by PDF Page 2 */}
      <div className="flex w-full max-w-[460px] items-end justify-center gap-2.5">
        <span className="shrink-0 font-script text-[28px] leading-none text-gold-dark sm:text-[32px]">
          {INVITATION_DATA.recipient.salutation}:
        </span>
        <span
          aria-hidden="true"
          className="mb-1.5 flex-1 border-b border-dotted border-gold-dark/55"
        />
      </div>

      {/* Recipient Company Name — Highlighted Luxury Engraved Plaque */}
      <div className="relative mt-4 w-full max-w-[520px] rounded-[6px] border border-gold/60 bg-gradient-to-b from-[#fffef7] via-[#fdf6de]/90 to-[#f7ebc7]/80 px-5 py-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_28px_-14px_rgba(125,87,23,0.34)] sm:px-9 sm:py-7">
        {/* Inner fine hairline frame */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6px] rounded-[3px] border border-champagne/75"
        />
        <span
          aria-hidden="true"
          className="absolute top-[5px] left-[5px] h-2.5 w-2.5 border-t-2 border-l-2 border-gold-dark/80"
        />
        <span
          aria-hidden="true"
          className="absolute top-[5px] right-[5px] h-2.5 w-2.5 border-t-2 border-r-2 border-gold-dark/80"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-[5px] left-[5px] h-2.5 w-2.5 border-b-2 border-l-2 border-gold-dark/80"
        />
        <span
          aria-hidden="true"
          className="absolute right-[5px] bottom-[5px] h-2.5 w-2.5 border-r-2 border-b-2 border-gold-dark/80"
        />

        <p className="relative flex flex-col items-center uppercase">
          <span className="font-sans text-[12px] font-semibold tracking-[0.22em] text-gold-dark sm:text-[13px]">
            CÔNG TY CỔ PHẦN ĐẦU TƯ
          </span>

          <span
            aria-hidden="true"
            className="my-2.5 flex w-full max-w-[190px] items-center gap-2"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/75" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/75" />
          </span>

          <span className="font-serif text-[27px] leading-[1.2] font-bold tracking-[0.07em] whitespace-nowrap text-burgundy sm:text-[34px]">
            BBE VIỆT NAM
          </span>
        </p>
      </div>

      {/* Formal invitation message */}
      <p className="mt-5 max-w-[490px] text-[15px] leading-[1.75] font-medium text-gold-ink sm:mt-6 sm:text-[17px]">
        {INVITATION_DATA.recipient.invitationLine}
      </p>
    </motion.section>
  );
}
