import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteTitle = "Thư mời Tiệc tất niên & Lễ tổng kết năm 2026 | BIOTECH VET";
const siteDescription =
  "BIOTECH VET trân trọng kính mời CÔNG TY CỔ PHẦN ĐẦU TƯ BBE VIỆT NAM tới tham dự buổi tiệc tất niên & lễ tổng kết tri ân quý khách hàng, đối tác năm 2026 — 16h45, Thứ 7 ngày 16/01/2027 tại Trống Đồng Palace, TTTM Melinh Plaza, Hà Đông, Hà Nội.";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: "website",
    locale: "vi_VN",
    siteName: "BIOTECH VET",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Thư mời Tiệc tất niên & Lễ tổng kết năm 2026 — BIOTECH VET kính mời BBE Việt Nam",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/assets/biotech-vet-logo.png",
    apple: "/assets/biotech-vet-logo.png",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FFFBEA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
        {children}
      </body>
    </html>
  );
}
