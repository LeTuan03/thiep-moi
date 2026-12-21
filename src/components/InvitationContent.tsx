"use client";

import { motion } from "framer-motion";
import { useSiteSettings } from "./SiteSettingsProvider";
import {
  getDefaultRecipient,
  getRecipientDisplayParts,
} from "@/lib/invitation-helpers";
import type { InvitationRecipient } from "@/lib/types";
import { RecipientNameplate } from "./RecipientNameplate";

interface InvitationContentProps {
  recipient?: InvitationRecipient;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function InvitationContent({
  recipient,
}: InvitationContentProps) {
  const settings = useSiteSettings();
  const resolvedRecipient = recipient ?? getDefaultRecipient(settings);
  const { salutation, guestLine, guestSubtitle, plaque } =
    getRecipientDisplayParts(resolvedRecipient);
  const invitationLine =
    resolvedRecipient.invitationLine.trim() ||
    settings.defaultRecipient.invitationLine;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.72, delay: 0.64, ease: LUXURY_EASE }}
      className="mt-8 flex flex-col items-center text-center sm:mt-10"
      aria-label="Khách mời được kính mời"
    >
      {/* Salutation line: person's name sits on the dotted line, empty when inviting a company */}
      <div
        className={`flex w-full items-end justify-center gap-2.5 sm:gap-3 ${
          guestLine ? "max-w-[520px]" : "max-w-[460px]"
        }`}
      >
        <span className="shrink-0 font-script text-[28px] leading-none text-gold-dark sm:text-[32px]">
          {salutation}:
        </span>
        <div
          className={`flex min-w-0 flex-1 items-end border-b border-dotted border-gold-dark/55 ${
            guestLine ? "pb-1" : "mb-1.5"
          }`}
        >
          {guestLine ? (
            <span className="font-serif text-[21px] leading-tight font-bold tracking-[0.02em] text-balance text-burgundy sm:text-[25px]">
              {guestLine}
            </span>
          ) : null}
        </div>
      </div>

      {/* Optional position/role shown discreetly beneath the dotted line */}
      {guestSubtitle ? (
        <p className="mt-1.5 text-[13px] font-medium tracking-[0.03em] text-gold-ink/90 sm:text-[14px]">
          {guestSubtitle}
        </p>
      ) : null}

      {/* Luxury Engraved Plaque — reserved for the company */}
      {plaque ? <RecipientNameplate plaque={plaque} variant="card" /> : null}

      {/* Formal invitation message */}
      <p className="mt-5 max-w-[490px] text-[15px] leading-[1.75] font-medium text-gold-ink sm:mt-6 sm:text-[17px]">
        {invitationLine}
      </p>
    </motion.section>
  );
}
