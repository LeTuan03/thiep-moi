import type { Metadata, Viewport } from "next";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { getSiteSettings } from "@/lib/site-settings";
import {
  formatDefaultRecipientFullName,
  getSafeOgImageUrl,
} from "@/lib/site-settings-types";
import "./globals.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const recipientName = formatDefaultRecipientFullName(settings);
  const siteTitle = `Thư mời ${settings.event.displayTitle || settings.event.name} | ${settings.organizer.brand}`;
  const siteDescription = `${settings.organizer.brand} trân trọng kính mời ${recipientName} tới tham dự ${settings.event.name} — ${settings.event.time}, ${settings.event.dateText} tại ${settings.location.venueName}, ${settings.location.address}.`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const ogImage = getSafeOgImageUrl(settings.assets.ogImage);
  const iconUrl = settings.assets.logo || "/assets/biotech-vet-logo.png";

  return {
    ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
    title: siteTitle,
    description: siteDescription,
    openGraph: {
      title: siteTitle,
      description: siteDescription,
      type: "website",
      locale: "vi_VN",
      siteName: settings.organizer.brand,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: siteTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: siteTitle,
      description: siteDescription,
      images: [ogImage],
    },
    icons: {
      icon: iconUrl,
      apple: iconUrl,
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FFFBEA",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Dancing+Script:wght@600;700&family=Playfair+Display:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="ambient-canvas min-h-dvh antialiased selection:bg-champagne/40 selection:text-burgundy-dark">
        <SiteSettingsProvider settings={settings}>
          {children}
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
