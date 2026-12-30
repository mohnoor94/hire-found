/**
 * Root base path ("") for the custom domain hirefound.com.
 * GitHub Actions sets NEXT_PUBLIC_BASE_PATH from actions/configure-pages
 * ("" when custom domain is attached, "/hire-found" for project Pages).
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a root-absolute path for public assets and raw <a href>. Next Link/router already apply basePath. */
export function withBasePath(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (BASE_PATH && path.startsWith(`${BASE_PATH}/`)) return path;
  if (BASE_PATH && path === BASE_PATH) return path;
  return `${BASE_PATH}${path}`;
}
