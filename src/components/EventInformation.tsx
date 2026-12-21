"use client";

import { motion } from "framer-motion";
import { CalendarDays, Clock } from "lucide-react";
import { useSiteSettings } from "./SiteSettingsProvider";

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function EventInformation() {
  const settings = useSiteSettings();
  return (
    <motion.section
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.72, ease: LUXURY_EASE }}
      className="mt-8 flex flex-col items-center text-center sm:mt-10"
      aria-label="Thông tin sự kiện"
    >
      {/* Event title (calligraphy image or styled text fallback) */}
      <div className="w-full max-w-[300px] sm:max-w-[375px]">
        {settings.assets.eventTitle ? (
          <>
            <h2 className="sr-only">{settings.event.name}</h2>
            <img
              src={settings.assets.eventTitle}
              alt={settings.event.name}
              className="mx-auto h-auto w-full object-contain drop-shadow-[0_2px_6px_rgba(143,38,50,0.1)]"
            />
          </>
        ) : (
          <h2 className="font-serif text-[26px] leading-snug font-bold tracking-[0.04em] text-balance text-burgundy uppercase sm:text-[32px]">
            {settings.event.name}
          </h2>
        )}
      </div>

      {/* Double-ruled luxury time & date block */}
      <div className="mt-7 w-full max-w-[460px] border-y border-gold/65 py-5 sm:mt-8 sm:py-6">
        <div className="flex flex-col items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-cream/90 px-4 py-1.5 shadow-[0_2px_10px_rgba(156,112,37,0.1)]">
            <Clock className="h-4 w-4 text-burgundy" />
            <span className="text-[12px] font-semibold tracking-[0.16em] text-gold-dark uppercase sm:text-[13px]">
              Thời gian
            </span>
          </div>

          <p className="font-sans text-[36px] leading-none font-extrabold tracking-[0.03em] text-burgundy tabular-nums sm:text-[42px]">
            {settings.event.time}
          </p>

          <div className="flex items-center justify-center gap-2 text-[15px] font-semibold text-gold-ink sm:text-[17px]">
            <CalendarDays className="h-[18px] w-[18px] shrink-0 text-gold" />
            <span>{settings.event.dateText}.</span>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
