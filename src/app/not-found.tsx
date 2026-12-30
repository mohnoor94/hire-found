import Link from "next/link";
import { withBasePath } from "@/lib/base-path";
import { OPEN_ROLES_ENABLED } from "@/lib/flags";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";

export const metadata = {
  title: "Page Not Found | HireFound",
  description: "The page you are looking for does not exist.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteNav />
      <main id="main-content" data-tone="light" className="solid lost">
        <img
          className="spare-chair"
          src={withBasePath("/assets/yasmin/chair.webp")}
          alt=""
          loading="lazy"
          width={732}
          height={495}
        />
        <h1 className="huge">No one sits here.</h1>
        <p className="lead">This page has moved, or it never existed.</p>
        <div className="actions">
          <Link href="/" className="btn">
            Back to the start
          </Link>
          {OPEN_ROLES_ENABLED ? (
            <Link href="/jobs/" className="link">
              See open roles
            </Link>
          ) : null}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
