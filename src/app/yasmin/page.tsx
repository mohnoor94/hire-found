import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Lora } from "next/font/google";
import { Toaster } from "sonner";
import { YasminPageClient } from "@/components/yasmin/yasmin-page-client";
import { withBasePath } from "@/lib/base-path";
import { YASMIN_PAGE_ENABLED } from "@/lib/flags";
import "./yasmin.css";

/** Only for the kind words under her greeting: soft and a little handwritten. */
const lora = Lora({
  subsets: ["latin"],
  style: "italic",
  variable: "--font-kind",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yasmin's Space - HireFound",
  description: "HireFound studio for Yasmin Blasi to arrange open roles and invitations.",
  robots: { index: false, follow: false },
  icons: {
    icon: withBasePath("/assets/hirefound-signature.svg"),
  },
};

export default function YasminPage() {
  if (!YASMIN_PAGE_ENABLED) {
    notFound();
  }

  return (
    <div
      className={`${lora.variable} hf-admin min-h-dvh bg-[#fff8f3] font-sans text-[#3d0a26] antialiased`}
    >
      <YasminPageClient />
      <Toaster position="top-right" closeButton />
    </div>
  );
}
