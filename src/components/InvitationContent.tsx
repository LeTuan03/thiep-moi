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

      {/* Recipient Company Name — Highlighted Luxury Plaque */}
      <div className="relative mt-4 w-full max-w-[520px] rounded-[6px] border border-champagne/80 bg-gradient-to-b from-[#fffdf4]/95 to-[#f9efd0]/75 px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_22px_-12px_rgba(156,112,37,0.3)] sm:px-7 sm:py-5">
        <span
          aria-hidden="true"
          className="absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t border-l border-gold/80"
        />
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 h-2.5 w-2.5 border-t border-r border-gold/80"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-1.5 left-1.5 h-2.5 w-2.5 border-b border-l border-gold/80"
        />
        <span
          aria-hidden="true"
          className="absolute right-1.5 bottom-1.5 h-2.5 w-2.5 border-r border-b border-gold/80"
        />

        <p className="font-sans text-[18px] leading-[1.45] font-bold tracking-[0.02em] text-balance text-charcoal uppercase sm:text-[22px]">
          <span>CÔNG TY CỔ PHẦN ĐẦU TƯ</span>{" "}
          <span className="whitespace-nowrap">BBE VIỆT NAM</span>
        </p>
      </div>

      {/* Formal invitation message */}
      <p className="mt-5 max-w-[490px] text-[15px] leading-[1.75] font-medium text-gold-ink sm:mt-6 sm:text-[17px]">
        {INVITATION_DATA.recipient.invitationLine}
      </p>
    </motion.section>
  );
}
