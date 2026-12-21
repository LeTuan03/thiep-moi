"use client";

import { useSiteSettings } from "./SiteSettingsProvider";

interface InvitationFooterProps {
  onReplay: () => void;
}

export function InvitationFooter({ onReplay }: InvitationFooterProps) {
  const settings = useSiteSettings();
  return (
    <footer className="mt-10 border-t border-gold/30 pt-6 text-center sm:mt-12 sm:pt-7">

      <p className="mt-4 text-[11px] tracking-[0.12em] text-gold-ink/65 uppercase">
        {settings.organizer.brand} •{" "}
        {settings.event.displayTitle || settings.event.name}
      </p>
    </footer>
  );
}
