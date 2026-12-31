import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ToastHost } from "@/components/ToastHost";
import { ScrollFX } from "@/components/ScrollFX";
import { LanguageProvider } from "@/lib/i18n";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Callista Kushermyla | Creative Portfolio", template: "%s | Callista Kushermyla" },
  description: "The colorful design portfolio of Callista Kushermyla, Graphic Designer & Visual Content Creator.",
  openGraph: {
    title: "Callista Kushermyla | Creative Portfolio",
    description: "Explore graphic design, visual content and creative projects.",
    type: "website",
    images: ["/assets/a002.webp"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffe45c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
        <ToastHost/>
        <ScrollFX/>
      </body>
    </html>
  );
}
