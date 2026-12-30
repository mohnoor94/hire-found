/**
 * Feature flags for dark-shipping components and routes.
 *
 * Keep these hidden in production unless explicitly enabled:
 * - NEXT_PUBLIC_ENABLE_TRUST_BENTO=1
 * - NEXT_PUBLIC_ENABLE_OPEN_ROLES=1
 * - NEXT_PUBLIC_ENABLE_YASMIN_PAGE=1
 */
function parseBooleanFlag(value: string | undefined): boolean {
  if (!value) return false;
  const v = value.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes" || v === "on";
}

export const TRUST_BENTO_ENABLED = parseBooleanFlag(
  process.env.NEXT_PUBLIC_ENABLE_TRUST_BENTO,
);

export const OPEN_ROLES_ENABLED = parseBooleanFlag(
  process.env.NEXT_PUBLIC_ENABLE_OPEN_ROLES,
);

export const YASMIN_PAGE_ENABLED = parseBooleanFlag(
  process.env.NEXT_PUBLIC_ENABLE_YASMIN_PAGE,
);

