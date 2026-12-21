"use client";

import { motion } from "framer-motion";
import { useSiteSettings } from "./SiteSettingsProvider";
import type { InvitationRecipient } from "@/lib/types";
import { InvitationHeader } from "./InvitationHeader";
import { InvitationContent } from "./InvitationContent";
import { EventInformation } from "./EventInformation";
import { EventLocation } from "./EventLocation";
import { InvitationSignature } from "./InvitationSignature";
import { InvitationFooter } from "./InvitationFooter";

interface InvitationCardProps {
  onReplay: () => void;
  recipient?: InvitationRecipient;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function InvitationCard({ onReplay, recipient }: InvitationCardProps) {
  const settings = useSiteSettings();
  return (
    <motion.main
      key="invitation-card-screen"
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 18, scale: 0.97 }}
      transition={{ duration: 0.78, ease: LUXURY_EASE }}
      className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center px-3 py-6 sm:px-6 sm:py-12"
    >
      {/* Main Luxury Stationery Card */}
      <article className="gold-shimmer-border paper-texture relative w-full max-w-[680px] overflow-hidden rounded-[6px] shadow-[0_28px_80px_-20px_rgba(125,87,23,0.28),0_10px_30px_-10px_rgba(44,36,24,0.12)]">
        {/* Top metallic gold ribbon edge inspired by PDF Page 1 */}
        {settings.assets.ribbon ? (
          <div
            aria-hidden="true"
            className="relative h-3 w-full overflow-hidden sm:h-4"
          >
            <img
              src={settings.assets.ribbon}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="h-3 w-full bg-gradient-to-r from-gold-dark via-champagne to-gold-dark sm:h-4"
          />
        )}

        {/* Inner Double Gold Border Frame */}
        <div className="relative m-3 rounded-[3px] border-2 border-gold/80 p-1.5 sm:m-5 sm:p-2">
          <div className="relative rounded-[2px] border border-champagne/90 px-5 py-8 sm:px-10 sm:py-12">
            {/* Classic delicate corner flourishes */}
            <svg
              aria-hidden="true"
              viewBox="0 0 36 36"
              className="pointer-events-none absolute top-2 left-2 h-6 w-6 text-gold/80 sm:h-7 sm:w-7"
              fill="none"
            >
              <path d="M2 2H26M2 2V26" stroke="currentColor" strokeWidth="1.2" />
              <path
                d="M6 6C12 6 14 10 14 14M6 6C6 12 10 14 14 14"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <circle cx="14" cy="14" r="1.4" fill="currentColor" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 36 36"
              className="pointer-events-none absolute top-2 right-2 h-6 w-6 rotate-90 text-gold/80 sm:h-7 sm:w-7"
              fill="none"
            >
              <path d="M2 2H26M2 2V26" stroke="currentColor" strokeWidth="1.2" />
              <path
                d="M6 6C12 6 14 10 14 14M6 6C6 12 10 14 14 14"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <circle cx="14" cy="14" r="1.4" fill="currentColor" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 36 36"
              className="pointer-events-none absolute bottom-2 left-2 h-6 w-6 -rotate-90 text-gold/80 sm:h-7 sm:w-7"
              fill="none"
            >
              <path d="M2 2H26M2 2V26" stroke="currentColor" strokeWidth="1.2" />
              <path
                d="M6 6C12 6 14 10 14 14M6 6C6 12 10 14 14 14"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <circle cx="14" cy="14" r="1.4" fill="currentColor" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 36 36"
              className="pointer-events-none absolute right-2 bottom-2 h-6 w-6 rotate-180 text-gold/80 sm:h-7 sm:w-7"
              fill="none"
            >
              <path d="M2 2H26M2 2V26" stroke="currentColor" strokeWidth="1.2" />
              <path
                d="M6 6C12 6 14 10 14 14M6 6C6 12 10 14 14 14"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <circle cx="14" cy="14" r="1.4" fill="currentColor" />
            </svg>

            <InvitationHeader />
            <InvitationContent recipient={recipient} />
            <EventInformation />
            <EventLocation />
            <InvitationSignature />
            <InvitationFooter onReplay={onReplay} />
          </div>
        </div>

        {/* Bottom metallic gold ribbon edge inspired by PDF Page 1 */}
        {settings.assets.ribbon ? (
          <div
            aria-hidden="true"
            className="relative h-3 w-full overflow-hidden sm:h-4"
          >
            <img
              src={settings.assets.ribbon}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="h-3 w-full bg-gradient-to-r from-gold-dark via-champagne to-gold-dark sm:h-4"
          />
        )}
      </article>
    </motion.main>
  );
}
