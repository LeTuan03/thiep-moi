"use client";

import { RotateCcw } from "lucide-react";
import { INVITATION_DATA } from "@/lib/invitation-data";

interface InvitationFooterProps {
  onReplay: () => void;
}

export function InvitationFooter({ onReplay }: InvitationFooterProps) {
  return (
    <footer className="mt-10 border-t border-gold/30 pt-6 text-center sm:mt-12 sm:pt-7">
      {/* <button
        type="button"
        onClick={onReplay}
        className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border border-gold/45 bg-cream/80 px-5 py-2 text-[12px] font-medium tracking-[0.08em] text-gold-dark transition-colors duration-200 hover:border-gold hover:bg-champagne/25 hover:text-burgundy focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Xem lại phong bì</span>
      </button> */}

      <p className="mt-4 text-[11px] tracking-[0.12em] text-gold-ink/65 uppercase">
        {INVITATION_DATA.organizer.brand} • Tiệc tất niên &amp; Lễ tổng kết năm{" "}
        {INVITATION_DATA.event.year}
      </p>
    </footer>
  );
}
