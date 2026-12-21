"use client";

import { motion } from "framer-motion";
import { useSiteSettings } from "./SiteSettingsProvider";

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function InvitationSignature() {
  const settings = useSiteSettings();
  return (
    <motion.section
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.72, ease: LUXURY_EASE }}
      className="mt-10 flex flex-col items-center sm:mt-12"
      aria-label="Lời kết và chữ ký đại diện"
    >
      {/* Ornate gold flourish divider */}
      {settings.assets.divider ? (
        <div className="w-full max-w-[270px] sm:max-w-[330px]">
          <img
            src={settings.assets.divider}
            alt=""
            aria-hidden="true"
            className="mx-auto h-auto w-full object-contain"
          />
        </div>
      ) : (
        <div className="flex w-full max-w-[260px] items-center gap-3">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/70" />
          <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/70" />
        </div>
      )}

      {/* Closing & Official Signature Block */}
      <div className="mt-7 grid w-full grid-cols-1 items-center gap-8 sm:mt-9 sm:grid-cols-[0.92fr_1.08fr] sm:gap-6">
        {/* Left: Warm Hospitality Closing Line */}
        <div className="flex flex-col items-center text-center sm:items-start sm:pl-2 sm:text-left">
          {settings.closing.wishes ? (
            <p className="font-script text-[32px] leading-[1.3] font-semibold text-gold-dark sm:text-[36px]">
              &ldquo;{settings.closing.wishes}&rdquo;
            </p>
          ) : null}
          <span
            aria-hidden="true"
            className="mt-3 h-px w-16 bg-gradient-to-r from-gold to-transparent"
          />
          {settings.closing.note ? (
            <p className="mt-2.5 text-[13px] font-medium tracking-[0.02em] text-gold-ink/90 whitespace-pre-line">
              {settings.closing.note}
            </p>
          ) : null}
        </div>

        {/* Right: Official Stamp, Handwritten Signature & Title */}
        <div className="flex flex-col items-center text-center">
          <p className="max-w-[280px] text-[12px] leading-[1.5] font-bold tracking-[0.05em] text-gold-dark uppercase sm:text-[13px]">
            {settings.organizer.fullName}
          </p>

          {/* Company Stamp + Handwritten Signature */}
          {settings.assets.stampSignature ? (
            <div className="relative my-2 flex w-full max-w-[260px] items-center justify-center sm:max-w-[290px]">
              <img
                src={settings.assets.stampSignature}
                alt={`Con dấu ${settings.organizer.fullName} và chữ ký ${settings.closing.signatory}`}
                className="h-auto w-full object-contain mix-blend-multiply drop-shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              />
            </div>
          ) : (
            <div className="my-6" />
          )}

          {settings.closing.role ? (
            <p className="text-[12px] font-semibold tracking-[0.14em] text-burgundy uppercase sm:text-[13px]">
              {settings.closing.role}
            </p>
          ) : null}
          {settings.closing.signatory ? (
            <p className="mt-1 font-sans text-[19px] font-extrabold tracking-[0.04em] text-burgundy uppercase sm:text-[21px]">
              {settings.closing.signatory}
            </p>
          ) : null}
        </div>
      </div>
    </motion.section>
  );
}
