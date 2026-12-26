import Link from "next/link";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";

export const metadata = {
  title: "Page not found | Yasmin Blasi",
  description: "The page you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteNav />
      <main
        id="main-content"
        data-field="day"
        data-chapter=""
        className="flex min-h-svh flex-col justify-end px-[var(--margin)] pt-[calc(var(--nav-h)+3rem)] pb-16"
      >
        <h1 className="yb-display">
          Wrong page.
          <br />
          Nobody noticed.
        </h1>
        <p className="yb-lead mt-8 max-w-[34ch]">
          This one has moved or never existed. Carry on as if you meant it.
        </p>
        <div className="yb-actions mt-8">
          <Link href="/" className="yb-btn">
            Go to the homepage
          </Link>
          <Link href="/jobs/" className="yb-link">
            See open roles
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
