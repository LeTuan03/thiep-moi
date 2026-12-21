"use client";

import { INVITATION_DATA } from "@/lib/invitation-data";

interface InvitationFooterProps {
  onReplay: () => void;
}

export function InvitationFooter({ onReplay }: InvitationFooterProps) {
  return (
    <footer className="mt-10 border-t border-gold/30 pt-6 text-center sm:mt-12 sm:pt-7">

      <p className="mt-4 text-[11px] tracking-[0.12em] text-gold-ink/65 uppercase">
        {INVITATION_DATA.organizer.brand} • Tiệc tất niên &amp; Lễ tổng kết năm{" "}
        {INVITATION_DATA.event.year}
      </p>
    </footer>
  );
}
