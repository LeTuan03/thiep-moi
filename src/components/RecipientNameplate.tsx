import {
  getRecipientDisplayParts,
  type RecipientPlaque,
} from "@/lib/invitation-helpers";
import type { InvitationRecipient } from "@/lib/types";

interface RecipientNameplateProps {
  recipient?: Pick<
    InvitationRecipient,
    | "recipientType"
    | "salutation"
    | "prefixLine"
    | "displayName"
    | "subtitle"
    | "companyPrefixLine"
    | "companyName"
    | "companyDisplayName"
  >;
  plaque?: RecipientPlaque;
  variant?: "envelope" | "card";
}

function getMainNameSizeClass(
  name: string,
  variant: "envelope" | "card"
): string {
  const len = name.trim().length;
  if (variant === "envelope") {
    if (len <= 16) return "text-[25px] sm:text-[31px] whitespace-nowrap";
    if (len <= 28) return "text-[21px] sm:text-[26px]";
    return "text-[18px] sm:text-[22px]";
  }

  if (len <= 16) return "text-[26px] sm:text-[34px] whitespace-nowrap";
  if (len <= 28) return "text-[22px] sm:text-[28px]";
  return "text-[19px] sm:text-[24px]";
}

export function RecipientNameplate({
  recipient,
  plaque: explicitPlaque,
  variant = "card",
}: RecipientNameplateProps) {
  const resolved = explicitPlaque
    ? explicitPlaque
    : recipient
      ? getRecipientDisplayParts(recipient).plaque
      : null;

  if (!resolved) return null;

  const prefixLine = resolved.prefixLine.trim();
  const displayName = resolved.displayName.trim();
  const subtitle = resolved.subtitle.trim();
  const sizeClass = getMainNameSizeClass(displayName, variant);

  if (variant === "envelope") {
    return (
      <h1 className="mt-3 flex flex-col items-center text-center uppercase">
        <span className="flex w-full max-w-[300px] items-center gap-2.5">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/70" />
          <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/70" />
        </span>

        {prefixLine ? (
          <span className="mt-2.5 font-sans text-[11px] font-semibold tracking-[0.22em] text-gold-dark sm:text-[12px]">
            {prefixLine}
          </span>
        ) : null}

        <span
          className={`${prefixLine ? "mt-1" : "mt-2.5"} font-serif leading-[1.2] font-bold tracking-[0.06em] text-balance text-burgundy drop-shadow-[0_1px_0_rgba(255,251,234,0.9)] ${sizeClass}`}
        >
          {displayName}
        </span>

        {subtitle ? (
          <span className="mt-1.5 font-sans text-[11px] font-medium tracking-[0.12em] text-gold-ink uppercase sm:text-[12px]">
            {subtitle}
          </span>
        ) : null}

        <span className="mt-2.5 flex w-full max-w-[300px] items-center gap-2.5">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/70" />
          <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/70" />
        </span>
      </h1>
    );
  }

  return (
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

      <p className="relative flex flex-col items-center text-center uppercase">
        {prefixLine ? (
          <>
            <span className="font-sans text-[12px] font-semibold tracking-[0.22em] text-gold-dark sm:text-[13px]">
              {prefixLine}
            </span>

            <span
              aria-hidden="true"
              className="my-2.5 flex w-full max-w-[190px] items-center gap-2"
            >
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/75" />
              <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/75" />
            </span>
          </>
        ) : null}

        <span
          className={`font-serif leading-[1.22] font-bold tracking-[0.07em] text-balance text-burgundy ${sizeClass}`}
        >
          {displayName}
        </span>

        {subtitle ? (
          <span className="mt-2 font-sans text-[12px] font-medium tracking-[0.12em] text-gold-ink uppercase sm:text-[13px]">
            {subtitle}
          </span>
        ) : null}
      </p>
    </div>
  );
}
