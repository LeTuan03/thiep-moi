import Link from "next/link";
import { MailX } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";

export default async function InvitationNotFound() {
  const settings = await getSiteSettings();

  return (
    <main className="flex min-h-dvh w-full items-center justify-center px-4 py-12">
      <div className="paper-texture relative w-full max-w-[480px] rounded-[6px] border-2 border-gold/75 p-8 text-center shadow-[0_24px_60px_-20px_rgba(125,87,23,0.3)] sm:p-10">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6px] rounded-[3px] border border-champagne/75"
        />
        {settings.assets.logo ? (
          <img
            src={settings.assets.logo}
            alt={settings.organizer.brand}
            className="relative mx-auto h-11 w-auto object-contain"
          />
        ) : (
          <p className="relative font-serif text-[22px] font-bold tracking-[0.06em] text-burgundy">
            {settings.organizer.brand}
          </p>
        )}

        <div className="relative mx-auto mt-6 flex h-14 w-14 items-center justify-center rounded-full border border-gold/45 bg-cream text-burgundy">
          <MailX className="h-7 w-7" />
        </div>

        <h1 className="relative mt-5 font-serif text-[24px] font-bold text-burgundy">
          Không tìm thấy thiệp mời
        </h1>
        <p className="relative mt-2.5 text-[14px] leading-relaxed text-gold-ink/90">
          Đường dẫn thiệp mời này không tồn tại hoặc đã tạm ngừng hiển thị. Vui
          lòng kiểm tra lại liên kết bạn nhận được.
        </p>

        <Link
          href="/"
          className="relative mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full border border-champagne bg-gradient-to-b from-[#9e2c39] via-burgundy to-burgundy-dark px-6 py-2.5 text-[13px] font-semibold tracking-[0.12em] text-cream uppercase shadow-[0_10px_22px_-8px_rgba(143,38,50,0.45)] transition hover:brightness-105"
        >
          Về trang chủ
        </Link>
      </div>
    </main>
  );
}
