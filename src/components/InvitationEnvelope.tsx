"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MailOpen } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useSiteSettings } from "./SiteSettingsProvider";
import {
  getDefaultRecipient,
  getRecipientDisplayParts,
} from "@/lib/invitation-helpers";
import type { InvitationRecipient } from "@/lib/types";
import { RecipientNameplate } from "./RecipientNameplate";

interface InvitationEnvelopeProps {
  onOpened: () => void;
  recipient?: InvitationRecipient;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function InvitationEnvelope({
  onOpened,
  recipient,
}: InvitationEnvelopeProps) {
  const settings = useSiteSettings();
  const resolvedRecipient = recipient ?? getDefaultRecipient(settings);
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<"idle" | "bow" | "flap" | "rise">("idle");
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleOpen = () => {
    if (stage !== "idle") return;

    if (prefersReducedMotion) {
      onOpened();
      return;
    }

    setStage("bow");
    timersRef.current.push(
      window.setTimeout(() => setStage("flap"), 340),
      window.setTimeout(() => setStage("rise"), 820),
      window.setTimeout(() => onOpened(), 1680)
    );
  };

  const isFlapOpen = stage === "flap" || stage === "rise";
  const isRising = stage === "rise";
  const { guestLine, guestSubtitle, plaque } =
    getRecipientDisplayParts(resolvedRecipient);

  return (
    <motion.section
      key="envelope-screen"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.04, filter: "blur(3px)" }}
      transition={{ duration: 0.65, ease: LUXURY_EASE }}
      className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center px-4 py-10 sm:px-6"
    >
      {/* Subtle brand crest above the envelope */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: isRising ? 0 : 1, y: isRising ? -20 : 0 }}
        transition={{ duration: 0.6, ease: LUXURY_EASE }}
        className="mb-6 flex flex-col items-center text-center sm:mb-8"
      >
        {settings.assets.logo ? (
          <img
            src={settings.assets.logo}
            alt={`${settings.organizer.brand} - ${settings.organizer.fullName}`}
            className="h-11 w-auto object-contain drop-shadow-[0_2px_6px_rgba(156,112,37,0.12)] sm:h-14"
          />
        ) : (
          <p className="font-serif text-[26px] font-bold tracking-[0.08em] text-burgundy sm:text-[30px]">
            {settings.organizer.brand}
          </p>
        )}
        {settings.header.envelopeBadge ? (
          <div className="mt-3 flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold/70 sm:w-12" />
            <span className="text-[11px] font-medium tracking-[0.24em] text-gold-dark uppercase sm:text-xs">
              {settings.header.envelopeBadge}
            </span>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-gold/70 sm:w-12" />
          </div>
        ) : null}
      </motion.div>

      {/* Main Envelope Stage */}
      <div className="relative w-full max-w-[430px] sm:max-w-[470px]">
        {/* Soft warm glow halo underneath the envelope */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(232,198,106,0.34)_0%,transparent_72%)] blur-xl"
        />

        {/* 3D Perspective Container */}
        <div
          className="relative mx-auto aspect-[1.44/1] w-full"
          style={{ perspective: "1500px" }}
        >
          {/* Back inside wall of envelope */}
          <div className="absolute inset-0 overflow-hidden rounded-[6px] border border-gold/60 bg-gradient-to-b from-[#efe3b6] via-[#f6ecc6] to-[#efe3b8] shadow-[0_24px_60px_-15px_rgba(125,87,23,0.32),0_10px_24px_-8px_rgba(44,36,24,0.12)]">
            {/* Inner subtle diamond lining pattern */}
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(45deg, transparent, transparent 14px, rgba(201,154,53,0.28) 14px, rgba(201,154,53,0.28) 15px)",
              }}
            />
          </div>

          {/* Rising Inner Invitation Card */}
          <motion.div
            initial={false}
            animate={
              isRising
                ? { y: "-58%", scale: 1.04, opacity: 1 }
                : isFlapOpen
                  ? { y: "-14%", scale: 0.96, opacity: 1 }
                  : { y: "4%", scale: 0.94, opacity: 0.96 }
            }
            transition={{
              duration: isRising ? 0.88 : 0.65,
              ease: LUXURY_EASE,
            }}
            className="paper-texture absolute inset-x-[6%] top-[6%] bottom-[8%] flex flex-col items-center justify-center rounded-[4px] border-2 border-gold/80 px-4 text-center shadow-[0_12px_30px_rgba(125,87,23,0.2)]"
            style={{ zIndex: isRising ? 28 : 10 }}
          >
            {/* Inner thin frame line */}
            <div className="pointer-events-none absolute inset-[6px] rounded-[2px] border border-champagne/80" />
            {settings.assets.thuMoi ? (
              <img
                src={settings.assets.thuMoi}
                alt=""
                aria-hidden="true"
                className="h-auto w-[46%] max-w-[165px] object-contain"
              />
            ) : (
              <p className="font-script text-[28px] leading-none font-bold text-gold-dark sm:text-[32px]">
                {settings.header.title}
              </p>
            )}
            {settings.event.shortLabel ? (
              <p className="mt-1.5 font-sans text-[12px] font-bold tracking-[0.1em] text-burgundy uppercase sm:text-[13px]">
                {settings.event.shortLabel}
              </p>
            ) : null}
            <p className="mt-1 text-[10px] font-semibold tracking-[0.1em] text-gold-dark uppercase sm:text-[11px]">
              {[settings.event.time, settings.event.shortDate]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </motion.div>

          {/* Left & Right Envelope Side Folds */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[6px]"
            style={{ zIndex: 20 }}
          >
            {/* Left fold */}
            <div
              className="paper-texture absolute inset-0 border-l border-gold/40 shadow-[inset_-12px_0_24px_rgba(156,112,37,0.08)]"
              style={{ clipPath: "polygon(0 0, 50% 52%, 0 100%)" }}
            />
            {/* Right fold */}
            <div
              className="paper-texture absolute inset-0 border-r border-gold/40 shadow-[inset_12px_0_24px_rgba(156,112,37,0.08)]"
              style={{ clipPath: "polygon(100% 0, 50% 52%, 100% 100%)" }}
            />
          </div>

          {/* Bottom Front Pocket Fold */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[6px]"
            style={{ zIndex: 22 }}
          >
            <div
              className="paper-texture absolute inset-0 bg-gradient-to-t from-[#faf1d2] to-[#fffbea]"
              style={{ clipPath: "polygon(0 100%, 50% 45%, 100% 100%)" }}
            />
            {/* Crisp gold piping along V edges of pocket */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              <polyline
                points="0,100 50,45 100,100"
                fill="none"
                stroke="#C99A35"
                strokeOpacity="0.65"
                strokeWidth="0.45"
              />
            </svg>
          </div>

          {/* Double gold border + sheen on closed front face */}
          <div
            aria-hidden="true"
            className="envelope-sheen pointer-events-none absolute inset-0 overflow-hidden rounded-[6px] border-2 border-gold/75"
            style={{ zIndex: 24 }}
          >
            <div className="absolute inset-[6px] rounded-[3px] border border-champagne/70" />
          </div>

          {/* Horizontal Gold Ribbon Band across the envelope */}
          {settings.assets.ribbon ? (
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={
                stage === "idle"
                  ? { opacity: 0.96, scaleX: 1 }
                  : { opacity: 0, scaleX: 1.06 }
              }
              transition={{ duration: 0.45, ease: LUXURY_EASE }}
              className="pointer-events-none absolute inset-x-0 top-[44%] h-[7.5%] overflow-hidden shadow-[0_3px_10px_rgba(125,87,23,0.2)]"
              style={{ zIndex: 25 }}
            >
              <img
                src={settings.assets.ribbon}
                alt=""
                className="h-full w-full object-cover"
              />
            </motion.div>
          ) : null}

          {/* 3D Animated Top Flap */}
          <motion.div
            initial={false}
            animate={{ rotateX: isFlapOpen ? 180 : 0 }}
            transition={{ duration: 0.78, ease: LUXURY_EASE }}
            style={{
              transformOrigin: "top center",
              transformStyle: "preserve-3d",
              zIndex: isFlapOpen ? 5 : 26,
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
          >
            {/* Outer face of flap */}
            <div
              className="absolute inset-0 overflow-hidden rounded-t-[6px]"
              style={{ backfaceVisibility: "hidden" }}
            >
              <div
                className="paper-texture absolute inset-0 bg-gradient-to-b from-[#fffdf1] via-[#fff8dd] to-[#f4e6b8] drop-shadow-[0_6px_12px_rgba(125,87,23,0.16)]"
                style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
              />
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <polyline
                  points="0,0 50,100 100,0"
                  fill="none"
                  stroke="#C99A35"
                  strokeOpacity="0.8"
                  strokeWidth="0.7"
                />
                <polyline
                  points="4,0 50,92 96,0"
                  fill="none"
                  stroke="#E8C66A"
                  strokeOpacity="0.75"
                  strokeWidth="0.4"
                />
              </svg>
            </div>

            {/* Inner face of flap (visible when open) */}
            <div
              className="absolute inset-0 overflow-hidden rounded-t-[6px]"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateX(180deg)",
              }}
            >
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#f2e2b2] to-[#e9d292]"
                style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
              />
            </div>
          </motion.div>

          {/* Original Extracted Golden Bow Seal (interactive trigger too!) */}
          <motion.button
            type="button"
            onClick={handleOpen}
            aria-label="Mở thiệp mời"
            initial={false}
            animate={
              stage === "idle"
                ? { y: [0, -2.5, 0], scale: 1, opacity: 1 }
                : { y: -28, scale: 1.12, opacity: 0, rotate: -3 }
            }
            transition={
              stage === "idle"
                ? {
                    y: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
                    opacity: { duration: 0.3 },
                  }
                : { duration: 0.45, ease: LUXURY_EASE }
            }
            className="group absolute top-[47%] left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            style={{ zIndex: 30, width: "36%" }}
          >
            {/* Subtle sparkle burst on idle/hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,244,196,0.65)_0%,transparent_65%)] opacity-60 transition-opacity duration-300 group-hover:opacity-100"
            />
            {settings.assets.bow ? (
              <img
                src={settings.assets.bow}
                alt="Nơ vàng mở thiệp"
                className="relative h-auto w-full select-none object-contain drop-shadow-[0_6px_14px_rgba(125,87,23,0.34)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                draggable={false}
              />
            ) : (
              <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-champagne bg-gradient-to-b from-[#9e2c39] to-burgundy-dark text-champagne shadow-[0_6px_14px_rgba(125,87,23,0.34)] transition-transform duration-300 group-hover:scale-105">
                <MailOpen className="h-6 w-6" />
              </span>
            )}
          </motion.button>
        </div>
      </div>

      {/* Greeting + Partner Name + Open Button */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{
          opacity: stage === "idle" ? 1 : 0,
          y: stage === "idle" ? 0 : 12,
        }}
        transition={{ duration: 0.45, ease: LUXURY_EASE }}
        className="mt-8 flex max-w-[560px] flex-col items-center px-1 text-center sm:mt-10"
      >
        <p className="font-script text-[34px] leading-tight font-semibold text-gold-dark sm:text-[38px]">
          {settings.header.greeting}
        </p>

        {/* Individual guest name (if any) sits above the company plaque */}
        {guestLine && plaque ? (
          <div className="mt-2 flex flex-col items-center">
            <p className="font-serif text-[21px] leading-tight font-bold tracking-[0.02em] text-balance text-burgundy sm:text-[24px]">
              {guestLine}
            </p>
            {guestSubtitle ? (
              <p className="mt-0.5 text-[12px] font-medium text-gold-ink/90 sm:text-[13px]">
                {guestSubtitle}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Luxury two-tier engraved nameplate — reserved for company */}
        {plaque ? (
          <RecipientNameplate plaque={plaque} variant="envelope" />
        ) : (
          <RecipientNameplate
            plaque={{
              prefixLine: resolvedRecipient.prefixLine,
              displayName: resolvedRecipient.displayName,
              subtitle: guestSubtitle,
            }}
            variant="envelope"
          />
        )}

        {settings.event.displayTitle || settings.event.name ? (
          <p className="mt-3 text-[13px] font-medium tracking-[0.02em] text-gold-ink sm:text-[14px]">
            {settings.event.displayTitle || settings.event.name}
          </p>
        ) : null}

        <motion.button
          type="button"
          onClick={handleOpen}
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.97 }}
          className="btn-shimmer group relative mt-7 inline-flex min-h-[54px] min-w-[210px] cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full border border-champagne/90 bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-8 py-3.5 text-[15px] font-semibold tracking-[0.18em] text-cream uppercase shadow-[0_14px_30px_-8px_rgba(143,38,50,0.52),inset_0_1px_0_rgba(255,245,210,0.35)] transition-shadow duration-300 hover:shadow-[0_18px_36px_-8px_rgba(143,38,50,0.62),0_0_0_3px_rgba(232,198,106,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          <MailOpen className="h-[18px] w-[18px] text-champagne transition-transform duration-300 group-hover:-rotate-6" />
          <span>MỞ THIỆP</span>
        </motion.button>

      </motion.div>
    </motion.section>
  );
}
