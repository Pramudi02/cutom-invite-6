import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = "https://kodex-lk-invitations-ashen-dulangi.vercel.app";
const SEO_IMAGE_URL = `${SITE_URL}/golden-splendor/seo.webp`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ashen & Dulangi — Golden Splendor Wedding Invitation",
  description:
    "You are warmly invited to the Poruwa ceremony of Ashen & Dulangi on Monday, January 4, 2027 at Paradise inn bolgoda ( Garden Hall ).",
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    siteName: "Ashen & Dulangi — Wedding Invitation",
    title: "Ashen & Dulangi — Golden Splendor Wedding Invitation",
    description:
      "A Golden Celebration of Love, Radiance, and New Beginnings. Join us on Monday, January 4, 2027 at Paradise inn bolgoda ( Garden Hall ).",
    images: [
      {
        url: SEO_IMAGE_URL,
        width: 1024,
        height: 1024,
        type: "image/webp",
        alt: "Ashen & Dulangi — Golden Splendor Wedding Invitation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ashen & Dulangi — Golden Splendor Wedding Invitation",
    description:
      "A Golden Celebration of Love, Radiance, and New Beginnings. Join us on Monday, January 4, 2027 at Paradise inn bolgoda ( Garden Hall ).",
    images: [SEO_IMAGE_URL],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FAF3E3",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Great+Vibes&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-[#FAF3E3] text-[#3C2A10]"
        style={{ background: "#FAF3E3", color: "#3C2A10" }}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
