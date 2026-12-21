"use client";

import { motion } from "framer-motion";
import { useSiteSettings } from "./SiteSettingsProvider";

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function InvitationHeader() {
  const settings = useSiteSettings();
  return (
    <header className="flex flex-col items-center text-center">
      {/* Official Brand Logo */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.12, ease: LUXURY_EASE }}
        className="w-full max-w-[235px] sm:max-w-[285px]"
      >
        {settings.assets.logo ? (
          <img
            src={settings.assets.logo}
            alt={`${settings.organizer.brand} - ${settings.organizer.fullName}`}
            className="mx-auto h-auto w-full object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
          />
        ) : (
          <p className="font-serif text-[28px] font-bold tracking-[0.08em] text-burgundy sm:text-[34px]">
            {settings.organizer.brand}
          </p>
        )}
      </motion.div>

      {/* Subtle gold bow seal perched lightly beneath logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, delay: 0.24, ease: LUXURY_EASE }}
        className="mt-5 mb-2 flex w-full items-center justify-center gap-3 sm:mt-6"
      >
        <span className="h-px flex-1 max-w-[110px] bg-gradient-to-r from-transparent via-gold/60 to-gold" />
        {settings.assets.bow ? (
          <img
            src={settings.assets.bow}
            alt=""
            aria-hidden="true"
            className="h-10 w-auto object-contain drop-shadow-[0_3px_8px_rgba(125,87,23,0.2)] sm:h-12"
          />
        ) : (
          <span className="h-2 w-2 rotate-45 bg-gold" />
        )}
        <span className="h-px flex-1 max-w-[110px] bg-gradient-to-l from-transparent via-gold/60 to-gold" />
      </motion.div>

      {/* Main Calligraphic Heading "Thư mời" */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.72, delay: 0.36, ease: LUXURY_EASE }}
        className="mt-1 w-full max-w-[280px] sm:max-w-[350px]"
      >
        {settings.assets.thuMoi ? (
          <>
            <h1 className="sr-only">
              {settings.header.title} — {settings.event.name}
            </h1>
            <img
              src={settings.assets.thuMoi}
              alt={settings.header.title}
              className="mx-auto h-auto w-full object-contain drop-shadow-[0_2px_6px_rgba(156,112,37,0.12)]"
            />
          </>
        ) : (
          <h1 className="font-script text-[54px] leading-none font-bold text-gold-dark sm:text-[66px]">
            {settings.header.title}
          </h1>
        )}
      </motion.div>

      {/* Subtitle flanked by golden swirls */}
      {settings.header.subtitle ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.48, ease: LUXURY_EASE }}
          className="mt-2 flex items-center justify-center gap-3 sm:gap-5"
        >
          {settings.assets.swirlLeft ? (
            <img
              src={settings.assets.swirlLeft}
              alt=""
              aria-hidden="true"
              className="h-5 w-auto object-contain sm:h-6"
            />
          ) : null}
          <span className="font-script text-[24px] leading-none text-gold-dark sm:text-[28px]">
            {settings.header.subtitle}
          </span>
          {settings.assets.swirlRight ? (
            <img
              src={settings.assets.swirlRight}
              alt=""
              aria-hidden="true"
              className="h-5 w-auto object-contain sm:h-6"
            />
          ) : null}
        </motion.div>
      ) : null}

      {/* Formal line */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.56, ease: LUXURY_EASE }}
        className="mt-4 text-[12px] font-medium tracking-[0.22em] text-gold-dark uppercase sm:text-[13px]"
      >
        {settings.header.greeting}.
      </motion.p>
    </header>
  );
}
