import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { InvitationExperience } from "@/components/InvitationExperience";
import { INVITATION_DATA } from "@/lib/invitation-data";
import {
  formatFullRecipientName,
  recordToRecipient,
} from "@/lib/invitation-helpers";
import { getActiveInvitationBySlug } from "@/lib/invitations";
import { isDatabaseConfigured } from "@/lib/db";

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
  const record = await loadInvitation(slug);

  if (!record) {
    return {
      title: `Không tìm thấy thiệp mời | ${INVITATION_DATA.organizer.brand}`,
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
  const title = `Thư mời ${titleTarget} | ${INVITATION_DATA.organizer.brand}`;
  const description = `${INVITATION_DATA.organizer.brand} ${record.salutation.toLowerCase()} ${titleTarget} tới tham dự ${INVITATION_DATA.event.name} — ${INVITATION_DATA.event.time}, ${INVITATION_DATA.event.dateText} tại ${INVITATION_DATA.location.venueName}, ${INVITATION_DATA.location.address}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "vi_VN",
      siteName: INVITATION_DATA.organizer.brand,
      images: [
        {
          url: "/og-image.png",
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
      images: ["/og-image.png"],
    },
    robots: { index: false, follow: false },
  };
}

export default async function InvitationBySlugPage({ params }: PageProps) {
  const { slug } = await params;
  const record = await loadInvitation(slug);

  if (!record) {
    notFound();
  }

  return <InvitationExperience recipient={recordToRecipient(record)} />;
}
