import type { Metadata, Viewport } from "next";
import {
  Aref_Ruqaa,
  Bricolage_Grotesque,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/base-path";
import { CalDialogProvider } from "@/components/site/cal-dialog";
import "./globals.css";
import "./hirefound.css";
import "./site.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0C0F33",
};

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

const arefRuqaa = Aref_Ruqaa({
  subsets: ["arabic"],
  weight: "400",
  variable: "--font-aref",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "600"],
  variable: "--font-plex-arabic",
  display: "swap",
  preload: false,
});

const TITLE = "Yasmin Blasi - Speaker and Trainer";
const DESCRIPTION =
  "I started before I was ready. Yasmin Blasi is a TEDx speaker, trainer, co-host of the Malaf podcast and founder of HireFound in Jordan.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  icons: {
    icon: withBasePath("/assets/yasmin/mark.svg"),
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://mohnoor94.github.io/hire-found/",
    siteName: "Yasmin Blasi",
    images: [
      {
        url: "https://mohnoor94.github.io/hire-found/assets/og-image.png",
        width: 1200,
        height: 630,
        alt: "Yasmin Blasi laughing on stage. I started before I was ready.",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["https://mohnoor94.github.io/hire-found/assets/og-image.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn(
        "scroll-smooth font-sans",
        bricolage.variable,
        arefRuqaa.variable,
        plexArabic.variable,
      )}
    >
      <body className="overflow-x-hidden bg-background font-sans text-foreground antialiased">
        <CalDialogProvider>{children}</CalDialogProvider>
      </body>
    </html>
  );
}
