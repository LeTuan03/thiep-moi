"use client";

import { motion } from "framer-motion";
import { INVITATION_DATA } from "@/lib/invitation-data";

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function InvitationHeader() {
  return (
    <header className="flex flex-col items-center text-center">
      {/* Official BIOTECH VET Logo */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.12, ease: LUXURY_EASE }}
        className="w-full max-w-[235px] sm:max-w-[285px]"
      >
        <img
          src={INVITATION_DATA.assets.logo}
          alt="BIOTECH VET - Công ty cổ phần công nghệ sinh học thú y"
          className="mx-auto h-auto w-full object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
        />
      </motion.div>

      {/* Subtle gold bow seal perched lightly beneath logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, delay: 0.24, ease: LUXURY_EASE }}
        className="mt-5 mb-2 flex w-full items-center justify-center gap-3 sm:mt-6"
      >
        <span className="h-px flex-1 max-w-[110px] bg-gradient-to-r from-transparent via-gold/60 to-gold" />
        <img
          src={INVITATION_DATA.assets.bow}
          alt=""
          aria-hidden="true"
          className="h-10 w-auto object-contain drop-shadow-[0_3px_8px_rgba(125,87,23,0.2)] sm:h-12"
        />
        <span className="h-px flex-1 max-w-[110px] bg-gradient-to-l from-transparent via-gold/60 to-gold" />
      </motion.div>

      {/* Main Calligraphic Heading "Thư mời" from PDF */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.72, delay: 0.36, ease: LUXURY_EASE }}
        className="mt-1 w-full max-w-[280px] sm:max-w-[350px]"
      >
        <h1 className="sr-only">
          {INVITATION_DATA.header.title} — {INVITATION_DATA.event.name}
        </h1>
        <img
          src={INVITATION_DATA.assets.thuMoi}
          alt="Thư mời"
          className="mx-auto h-auto w-full object-contain drop-shadow-[0_2px_6px_rgba(156,112,37,0.12)]"
        />
      </motion.div>

      {/* "tham dự" flanked by original PDF golden swirls */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.48, ease: LUXURY_EASE }}
        className="mt-2 flex items-center justify-center gap-3 sm:gap-5"
      >
        <img
          src={INVITATION_DATA.assets.swirlLeft}
          alt=""
          aria-hidden="true"
          className="h-5 w-auto object-contain sm:h-6"
        />
        <span className="font-script text-[24px] leading-none text-gold-dark sm:text-[28px]">
          {INVITATION_DATA.header.subtitle}
        </span>
        <img
          src={INVITATION_DATA.assets.swirlRight}
          alt=""
          aria-hidden="true"
          className="h-5 w-auto object-contain sm:h-6"
        />
      </motion.div>

      {/* Formal line */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.56, ease: LUXURY_EASE }}
        className="mt-4 text-[12px] font-medium tracking-[0.22em] text-gold-dark uppercase sm:text-[13px]"
      >
        {INVITATION_DATA.header.greeting}.
      </motion.p>
    </header>
  );
}
