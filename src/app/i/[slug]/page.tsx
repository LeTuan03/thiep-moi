import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { InvitationExperience } from "@/components/InvitationExperience";
import { isDatabaseConfigured } from "@/lib/db";
import {
  formatFullRecipientName,
  recordToRecipient,
} from "@/lib/invitation-helpers";
import { getActiveInvitationBySlug } from "@/lib/invitations";
import { getSiteSettings } from "@/lib/site-settings";
import { getSafeOgImageUrl } from "@/lib/site-settings-types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const loadInvitation = cache(async (slug: string) => {
  if (!isDatabaseConfigured()) return null;
  try {
    return await getActiveInvitationBySlug(slug);
  } catch (error) {
    console.error("Failed to load invitation by slug:", error);
    return null;
  }
});

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [record, settings] = await Promise.all([
    loadInvitation(slug),
    getSiteSettings(),
  ]);

  if (!record) {
    return {
      title: `Không tìm thấy thiệp mời | ${settings.organizer.brand}`,
      robots: { index: false, follow: false },
    };
  }

  const fullName = formatFullRecipientName(record);
  const companyFull =
    record.recipientType === "individual" && record.companyName
      ? [record.companyPrefixLine.trim(), record.companyName.trim()]
          .filter(Boolean)
          .join(" ")
      : "";
  const titleTarget = companyFull ? `${fullName} — ${companyFull}` : fullName;
  const title = `Thư mời ${titleTarget} | ${settings.organizer.brand}`;
  const description = `${settings.organizer.brand} ${record.salutation.toLowerCase()} ${titleTarget} tới tham dự ${settings.event.name} — ${settings.event.time}, ${settings.event.dateText} tại ${settings.location.venueName}, ${settings.location.address}.`;
  const ogImage = getSafeOgImageUrl(settings.assets.ogImage);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "vi_VN",
      siteName: settings.organizer.brand,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: { index: false, follow: false },
  };
}

export default async function InvitationBySlugPage({ params }: PageProps) {
  const { slug } = await params;
  const [record, settings] = await Promise.all([
    loadInvitation(slug),
    getSiteSettings(),
  ]);

  if (!record) {
    notFound();
  }

  return <InvitationExperience recipient={recordToRecipient(record, settings)} />;
}
