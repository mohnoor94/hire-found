import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Rubik } from "next/font/google";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/base-path";
import { CalDialogProvider } from "@/components/site/cal-dialog";
import { INSTAGRAM, LINKEDIN, MALAF, onYouTube, VIDEOS } from "@/components/site/links";
import { NOOR, pageAlternates, SITE } from "@/lib/seo/structured-data";
import "./globals.css";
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

const OG_IMAGE_URL = `${SITE}/assets/og-hirefound-yasmin-blasi.jpg`;
const OG_IMAGE_ALT =
  "Yasmin Blasi, recruiter, trainer, speaker and founder of HireFound, in a black blazer in front of the HireFound logo carved into a plum wall";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Yasmin Blasi, HireFound - Recruiter, Trainer and Speaker",
  description:
    "Yasmin Blasi speaks on stages, trains teams and finds the right person for the job. TEDx speaker and founder of HireFound in Jordan and the Gulf.",
  authors: [
    { name: "Yasmin Blasi", url: `${SITE}/` },
    { name: NOOR.name, url: NOOR.url },
  ],
  creator: NOOR.name,
  publisher: "HireFound",
  category: "Recruitment, Corporate Training and Public Speaking",
  keywords: [
    "Yasmin Blasi",
    "HireFound",
    "recruitment agency Jordan",
    "recruitment agency Gulf",
    "executive search Jordan",
    "GCC recruitment",
    "talent acquisition",
    "candidate assessment",
    "hiring advice",
    "corporate training Jordan",
    "competency-based interviewing",
    "university workshops Jordan",
    "TEDx speaker Jordan",
    "Malaf podcast",
    "bynoor.io",
  ],
  manifest: withBasePath("/site.webmanifest"),
  icons: {
    icon: withBasePath("/assets/hirefound-signature.svg"),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: pageAlternates(`${SITE}/`),
  openGraph: {
    title: "Yasmin Blasi, HireFound - Recruiter, Trainer and Speaker",
    description:
      "Founder of HireFound, recruiting in Jordan and the Gulf. Workshop trainer and TEDx speaker.",
    url: `${SITE}/`,
    siteName: "HireFound",
    locale: "en_US",
    images: [
      {
        url: OG_IMAGE_URL,
        secureUrl: OG_IMAGE_URL,
        type: "image/jpeg",
        width: 1200,
        height: 630,
        alt: OG_IMAGE_ALT,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yasmin Blasi, HireFound - Recruiter, Trainer and Speaker",
    description:
      "Founder of HireFound, recruiting in Jordan and the Gulf. Workshop trainer and TEDx speaker.",
    images: [{ url: OG_IMAGE_URL, alt: OG_IMAGE_ALT }],
  },
  other: {
    "DC.title": "Yasmin Blasi, HireFound - Recruiter, Trainer and Speaker",
    "DC.creator": NOOR.name,
    "DC.subject": "Recruitment, Executive Search, Corporate Training, University Workshops, TEDx Speaking, Jordan and the Gulf",
    "DC.description":
      "Yasmin Blasi speaks on stages, trains teams and finds the right person for the job. Founder of HireFound, recruiting in Jordan and the Gulf.",
    "DC.type": "Service",
    "DC.language": "en",
    "geo.region": "JO",
    "geo.placename": "Jordan",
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
      )}
    >
      <head>
        <link rel="me" href={LINKEDIN} />
        <link rel="me" href={INSTAGRAM} />
        <link rel="me" href={MALAF} />
        <meta property="og:see_also" content={LINKEDIN} />
        <meta property="og:see_also" content={INSTAGRAM} />
        <meta property="og:see_also" content={MALAF} />
        <meta property="og:see_also" content={onYouTube(VIDEOS.tedx)} />
        <meta property="og:see_also" content={NOOR.url} />
      </head>
      <body className="overflow-x-hidden bg-background font-sans text-foreground antialiased">
        <CalDialogProvider>{children}</CalDialogProvider>
      </body>
    </html>
  );
}
