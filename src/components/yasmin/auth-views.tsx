"use client";

import type { ReactNode } from "react";
import { withBasePath } from "@/lib/base-path";

const quietDarkButton =
  "inline-flex min-h-11 touch-manipulation items-center justify-center rounded-full border border-[#fffafb]/25 bg-transparent px-6 text-sm font-semibold text-[#fffafb] select-none transition-colors hover:border-[#fffafb]/60 hover:bg-[#4d1031] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dcf25a]";

type AuthViewsProps = {
  status: "loading" | "signed-out" | "denied" | "unavailable";
  signInError: string | null;
  signingIn: boolean;
  onSignIn: () => void;
  onRetry: () => void;
};

export function AuthViews({
  status,
  signInError,
  signingIn,
  onSignIn,
  onRetry,
}: AuthViewsProps) {
  if (status === "unavailable") {
    return (
      <AuthStage>
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[#fffafb] sm:text-4xl">
            Authentication Unavailable
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#f6dbe4]">
            Unable to connect to the authentication service. Please try again.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className={`${quietDarkButton} mt-8`}
          >
            Retry
          </button>
        </div>
      </AuthStage>
    );
  }

  if (status === "loading") {
    return (
      <AuthStage>
        <div className="mx-auto max-w-sm text-center">
          <div
            className="mx-auto size-9 animate-spin rounded-full border-3 border-[#fffafb]/20 border-t-[#dcf25a] motion-reduce:animate-none"
            aria-hidden="true"
          />
          <p
            className="mt-4 text-sm font-medium text-[#f6dbe4]"
            role="status"
            suppressHydrationWarning
          >
            Loading...
          </p>
        </div>
      </AuthStage>
    );
  }

  if (status === "denied") {
    return (
      <AuthStage>
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[#fffafb] sm:text-4xl">
            Access Denied
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#f6dbe4]">
            This account is not authorized to access the admin panel.
          </p>
          <p className="mt-4 text-sm font-medium text-[#ffb48a]">
            Signing out automatically...
          </p>
        </div>
      </AuthStage>
    );
  }

  return (
    <div className="ys-auth-stage flex min-h-dvh flex-col justify-center px-5 py-12 pb-[max(3rem,env(safe-area-inset-bottom))] sm:px-8 lg:px-12">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-12 md:gap-12">
        <div className="flex flex-col items-start text-left md:col-span-7">
          <p
            className="mb-3 text-lg font-medium text-[#dcf25a] sm:text-xl"
            lang="ar"
            dir="rtl"
          >
            تفضّلي يا ياسمين
          </p>

          <h1 className="text-5xl leading-[0.95] font-semibold tracking-[-0.05em] text-[#fffafb] sm:text-6xl lg:text-7xl">
            Yasmin&apos;s Space.
          </h1>

          <p className="mt-5 max-w-[40ch] text-base leading-relaxed text-[#f6dbe4] sm:text-lg">
            Your studio behind the Seating Room. Arrange open seats, preview the
            board, and publish directly to /jobs.
          </p>

          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="ys-btn mt-8 w-full sm:w-auto sm:min-w-60"
          >
            {signingIn ? "Opening the door..." : "Sign in with Google"}
          </button>

          {signInError ? (
            <p
              className="mt-4 rounded-xl border border-[#ffb48a]/40 bg-[#4d1031] px-4 py-2.5 text-sm font-medium text-[#fffafb]"
              role="alert"
            >
              {signInError}
            </p>
          ) : null}
        </div>

        <div className="flex justify-center md:col-span-5 md:justify-end">
          <div className="ys-auth-stage-visual">
            <div className="ys-auth-disc" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={withBasePath("/assets/yasmin/armchair.webp")}
              alt="Yasmin Blasi smiling in her white armchair"
              width={1020}
              height={990}
              className="relative z-10 h-auto w-[86%] object-contain object-bottom"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthStage({ children }: { children: ReactNode }) {
  return (
    <div className="ys-auth-stage flex min-h-dvh items-center justify-center px-5 pb-[env(safe-area-inset-bottom)]">
      <div className="w-full">{children}</div>
    </div>
  );
}

export default AuthViews;
