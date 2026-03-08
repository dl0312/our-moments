import { Toaster } from "@/components/ui/sonner";
import {
  Geist_Mono,
  Nanum_Gothic,
  Nanum_Pen_Script,
  Noto_Sans_KR,
  Noto_Serif_KR,
  Gaegu,
} from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import type { Metadata } from "next";
import "../globals.css";

import { ClientWidgets } from "@/components/shared/ClientWidgets";
import { ChatWidgetWrapper } from "@/components/chatbot/ChatWidgetWrapper";
import { AnalyticsProvider } from "@/components/shared/AnalyticsProvider";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["korean"],
  weight: ["400", "500", "700"],
});

const notoSerifKr = Noto_Serif_KR({
  variable: "--font-noto-serif-kr",
  subsets: ["korean"],
  weight: ["400", "700"],
});

const nanumGothic = Nanum_Gothic({
  variable: "--font-nanum-gothic",
  subsets: ["korean"],
  weight: ["400", "700", "800"],
});

const nanumPen = Nanum_Pen_Script({
  variable: "--font-nanum-pen",
  subsets: ["korean"],
  weight: "400",
});

const gaegu = Gaegu({
  variable: "--font-gaegu",
  subsets: ["korean"],
  weight: ["400", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return {
    title: {
      template: "%s | Our Moments",
      default: t("title"),
    },
    description: t("description"),
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    ),
    authors: [{ name: "FreAiner", url: "mailto:contact@fre-ainer.com" }],
    creator: "FreAiner",
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "en" | "ko")) {
    notFound();
  }

  const messages = await getMessages({ locale });

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {/* JSON-LD 구조화 데이터 */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Our Moments",
              url: process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com",
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Our Moments",
              url: process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com",
              logo: `${process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com"}/og-image.png`,
            }),
          }}
        />
      </head>
      <body
        className={`${geistMono.variable} ${notoSansKr.variable} ${notoSerifKr.variable} ${nanumGothic.variable} ${nanumPen.variable} ${gaegu.variable} font-sans antialiased`}
      >
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            attribute="data-theme"
            defaultTheme="fireship"
            themes={["fireship", "fireship-light"]}
            enableSystem={false}
            disableTransitionOnChange
          >
            <AnalyticsProvider>
              {children}
            </AnalyticsProvider>
            <Toaster />
            <ClientWidgets />
            {process.env.GOOGLE_GENERATIVE_AI_API_KEY && (
              <ChatWidgetWrapper />
            )}
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
