"use client";

import { motion } from "framer-motion";
import { ExternalLink, MapPin } from "lucide-react";
import { useSiteSettings } from "./SiteSettingsProvider";

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function EventLocation() {
  const settings = useSiteSettings();
  return (
    <motion.section
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.72, ease: LUXURY_EASE }}
      className="mt-9 flex flex-col items-center text-center sm:mt-11"
      aria-label="Địa điểm tổ chức"
    >
      {/* Golden crown flourish */}
      {settings.assets.crown ? (
        <div className="w-full max-w-[290px] sm:max-w-[360px]">
          <img
            src={settings.assets.crown}
            alt=""
            aria-hidden="true"
            className="mx-auto h-auto w-full object-contain"
          />
        </div>
      ) : null}

      {/* Venue Label & Name */}
      {settings.location.label ? (
        <p className="mt-3 text-[12px] font-semibold tracking-[0.22em] text-gold-dark uppercase sm:text-[13px]">
          {settings.location.label}
        </p>
      ) : null}

      <h3 className="mt-2 font-sans text-[23px] leading-tight font-extrabold tracking-[0.04em] text-gold-dark uppercase sm:text-[28px]">
        {settings.location.venueName}
      </h3>

      {/* Bottom matching hairline divider under venue name */}
      <div className="mt-2.5 flex w-full max-w-[320px] items-center justify-center gap-2">
        <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-champagne" />
        <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
        <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-champagne" />
      </div>

      <p className="mt-3 max-w-[440px] text-[15px] leading-[1.65] font-medium text-charcoal/85 sm:text-[16px]">
        {settings.location.address}
      </p>

      {/* Primary CTA: Google Maps Directions */}
      {settings.location.googleMapsUrl ? (
        <motion.a
          href={settings.location.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.97 }}
          className="btn-shimmer relative mt-6 inline-flex min-h-[50px] items-center justify-center gap-2.5 overflow-hidden rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-8 py-3 text-[14px] font-semibold tracking-[0.16em] text-cream uppercase shadow-[0_12px_26px_-8px_rgba(143,38,50,0.48)] transition-shadow duration-300 hover:shadow-[0_16px_32px_-8px_rgba(143,38,50,0.58),0_0_0_3px_rgba(232,198,106,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          <MapPin className="h-[18px] w-[18px] text-champagne" />
          <span>CHỈ ĐƯỜNG</span>
          <ExternalLink className="h-4 w-4 text-champagne/85" />
        </motion.a>
      ) : null}

      {/* QR Code for Event Venue */}
      {settings.assets.qrCode ? (
        settings.location.qrUrl ? (
          <a
            href={settings.location.qrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-7 flex flex-col items-center rounded-[6px] border border-champagne/75 bg-white/90 p-3 shadow-[0_8px_20px_-10px_rgba(156,112,37,0.25)] transition-transform duration-300 hover:-translate-y-0.5 hover:border-gold"
            aria-label={`Mở thông tin vị trí sự kiện ${settings.location.venueName}`}
          >
            {settings.location.qrLabel ? (
              <span className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-gold-dark uppercase">
                {settings.location.qrLabel}
              </span>
            ) : null}
            <div className="overflow-hidden rounded-[4px] border border-gold/25 bg-white p-1.5">
              <img
                src={settings.assets.qrCode}
                alt={`Mã QR vị trí sự kiện ${settings.location.venueName}`}
                className="h-[104px] w-[104px] object-contain sm:h-[112px] sm:w-[112px]"
              />
            </div>
            <span className="mt-2 text-[11px] text-gold-ink/75 underline-offset-2 group-hover:text-burgundy group-hover:underline">
              Quét mã hoặc chạm để xem
            </span>
          </a>
        ) : (
          <div className="mt-7 flex flex-col items-center rounded-[6px] border border-champagne/75 bg-white/90 p-3 shadow-[0_8px_20px_-10px_rgba(156,112,37,0.25)]">
            {settings.location.qrLabel ? (
              <span className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-gold-dark uppercase">
                {settings.location.qrLabel}
              </span>
            ) : null}
            <div className="overflow-hidden rounded-[4px] border border-gold/25 bg-white p-1.5">
              <img
                src={settings.assets.qrCode}
                alt={`Mã QR vị trí sự kiện ${settings.location.venueName}`}
                className="h-[104px] w-[104px] object-contain sm:h-[112px] sm:w-[112px]"
              />
            </div>
          </div>
        )
      ) : null}
    </motion.section>
  );
}
