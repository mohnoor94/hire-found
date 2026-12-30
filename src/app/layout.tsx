import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Familjen_Grotesk, Inter, Noto_Sans_Arabic, Rubik } from "next/font/google";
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
  themeColor: "#3d0a26",
};

/** The public site: one typeface, with Rubik for its Arabic. */
const familjen = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--font-familjen",
  display: "swap",
});
const rubik = Rubik({
  subsets: ["arabic"],
  variable: "--font-rubik",
  display: "swap",
});

// The rest is only used by the admin.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: false,
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
  display: "swap",
  preload: false,
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-noto-arabic",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hirefound.com"),
  title: "Yasmin Blasi - Speaker, Trainer and Founder of HireFound",
  description:
    "Yasmin Blasi speaks on stages, trains teams and finds the right person for the job. TEDx speaker, workshop trainer and founder of HireFound, recruiting in Jordan and the Gulf.",
  icons: {
    icon: withBasePath("/assets/hirefound-signature.svg"),
  },
  openGraph: {
    title: "Yasmin Blasi - Speaker, Trainer and Founder of HireFound",
    description:
      "TEDx speaker, workshop trainer and founder of HireFound. Take a seat.",
    url: "https://hirefound.com/",
    siteName: "HireFound",
    images: [
      {
        url: "https://hirefound.com/assets/og-home.jpg",
        width: 1200,
        height: 630,
        alt: "Yasmin Blasi, speaker, trainer, recruiter and founder of HireFound, in a black blazer",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yasmin Blasi - Speaker, Trainer and Founder of HireFound",
    description:
      "TEDx speaker, workshop trainer and founder of HireFound. Take a seat.",
    images: ["https://hirefound.com/assets/og-home.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn(
        "scroll-smooth font-sans",
        familjen.variable,
        rubik.variable,
        inter.variable,
        dmSerif.variable,
        notoSansArabic.variable,
      )}
    >
      <body className="overflow-x-hidden bg-background font-sans text-foreground antialiased">
        <CalDialogProvider>{children}</CalDialogProvider>
      </body>
    </html>
  );
}
