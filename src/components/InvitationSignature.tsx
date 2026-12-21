"use client";

import { motion } from "framer-motion";
import { INVITATION_DATA } from "@/lib/invitation-data";

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function InvitationSignature() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.72, ease: LUXURY_EASE }}
      className="mt-10 flex flex-col items-center sm:mt-12"
      aria-label="Lời kết và chữ ký đại diện"
    >
      {/* Ornate gold flourish divider extracted from PDF Page 2 */}
      <div className="w-full max-w-[270px] sm:max-w-[330px]">
        <img
          src={INVITATION_DATA.assets.divider}
          alt=""
          aria-hidden="true"
          className="mx-auto h-auto w-full object-contain"
        />
      </div>

      {/* Closing & Official Signature Block */}
      <div className="mt-7 grid w-full grid-cols-1 items-center gap-8 sm:mt-9 sm:grid-cols-[0.92fr_1.08fr] sm:gap-6">
        {/* Left: Warm Hospitality Closing Line */}
        <div className="flex flex-col items-center text-center sm:items-start sm:pl-2 sm:text-left">
          <p className="font-script text-[32px] leading-[1.3] font-semibold text-gold-dark sm:text-[36px]">
            &ldquo;{INVITATION_DATA.closing.wishes}&rdquo;
          </p>
          <span
            aria-hidden="true"
            className="mt-3 h-px w-16 bg-gradient-to-r from-gold to-transparent"
          />
          <p className="mt-2.5 text-[13px] font-medium tracking-[0.02em] text-gold-ink/90">
            Hân hạnh được chào đón Quý Đối tác
            <br className="hidden sm:block" /> tại sự kiện.
          </p>
        </div>

        {/* Right: Official Stamp, Handwritten Signature & Title */}
        <div className="flex flex-col items-center text-center">
          <p className="max-w-[280px] text-[12px] leading-[1.5] font-bold tracking-[0.05em] text-gold-dark uppercase sm:text-[13px]">
            {INVITATION_DATA.organizer.fullName}
          </p>

          {/* Extracted Red Company Stamp + Blue Ink Signature from PDF Page 2 */}
          <div className="relative my-2 flex w-full max-w-[260px] items-center justify-center sm:max-w-[290px]">
            <img
              src={INVITATION_DATA.assets.stampSignature}
              alt="Con dấu Công ty Cổ phần Công nghệ Sinh học Thú y và chữ ký Tổng Giám đốc Trần Văn Toán"
              className="h-auto w-full object-contain mix-blend-multiply drop-shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
            />
          </div>

          <p className="text-[12px] font-semibold tracking-[0.14em] text-burgundy uppercase sm:text-[13px]">
            {INVITATION_DATA.closing.role}
          </p>
          <p className="mt-1 font-sans text-[19px] font-extrabold tracking-[0.04em] text-burgundy uppercase sm:text-[21px]">
            {INVITATION_DATA.closing.signatory}
          </p>
        </div>
      </div>
    </motion.section>
  );
}
