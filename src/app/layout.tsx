import type { Metadata, Viewport } from "next";
import {
  Aref_Ruqaa,
  DM_Serif_Display,
  Inter,
  Noto_Sans_Arabic,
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
  themeColor: "#F6D3CA",
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
});

const arefRuqaa = Aref_Ruqaa({
  subsets: ["arabic"],
  weight: "400",
  variable: "--font-aref",
  display: "swap",
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-noto-arabic",
  display: "swap",
  preload: false,
});

const TITLE = "Yasmin Blasi - Speaker and Trainer";
const DESCRIPTION =
  "I speak. I train. I recruit. Yasmin Blasi is a TEDx speaker, trainer, co-host of the Malaf podcast and founder of HireFound in Jordan.";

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
        alt: "Yasmin Blasi on stage. I speak. I train. I recruit.",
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
        inter.variable,
        dmSerif.variable,
        arefRuqaa.variable,
        notoSansArabic.variable,
      )}
    >
      <body className="overflow-x-hidden bg-background font-sans text-foreground antialiased">
        <CalDialogProvider>{children}</CalDialogProvider>
      </body>
    </html>
  );
}
