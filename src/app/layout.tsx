import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Rubik } from "next/font/google";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/base-path";
import { CalDialogProvider } from "@/components/site/cal-dialog";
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

export const metadata: Metadata = {
  metadataBase: new URL("https://hirefound.com"),
  title: "Yasmin Blasi, HireFound - Recruiter, Trainer and Speaker",
  description:
    "Yasmin Blasi speaks on stages, trains teams and finds the right person for the job. TEDx speaker and founder of HireFound in Jordan and the Gulf.",
  icons: {
    icon: withBasePath("/assets/hirefound-signature.svg"),
  },
  openGraph: {
    title: "Yasmin Blasi, HireFound - Recruiter, Trainer and Speaker",
    description:
      "Founder of HireFound, recruiting in Jordan and the Gulf. Workshop trainer and TEDx speaker.",
    url: "https://hirefound.com/",
    siteName: "HireFound",
    images: [
      {
        url: "https://hirefound.com/assets/og-yasmin-blasi.jpg",
        width: 1200,
        height: 630,
        alt: "Yasmin Blasi, recruiter, trainer, speaker and founder of HireFound, in a black blazer in front of the HireFound logo carved into a plum wall",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yasmin Blasi, HireFound - Recruiter, Trainer and Speaker",
    description:
      "Founder of HireFound, recruiting in Jordan and the Gulf. Workshop trainer and TEDx speaker.",
    images: ["https://hirefound.com/assets/og-yasmin-blasi.jpg"],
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
      <body className="overflow-x-hidden bg-background font-sans text-foreground antialiased">
        <CalDialogProvider>{children}</CalDialogProvider>
      </body>
    </html>
  );
}
