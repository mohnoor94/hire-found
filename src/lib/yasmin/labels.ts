/** Admin dashboard label formatters - from yasmin/js/dashboard.js. */

const CATEGORY_LABELS: Record<string, string> = {
  hospitality: "Hospitality",
  tech: "Tech",
  fnb: "F&B",
  aviation: "Aviation",
  retail: "Retail",
  healthcare: "Healthcare",
  education: "Education",
  finance: "Finance",
  hr: "HR",
  marketing: "Marketing",
  engineering: "Engineering",
  design: "Design",
  "customer-service": "Customer Service",
  logistics: "Logistics",
  "real-estate": "Real Estate",
  media: "Media",
  other: "Other",
};

export function formatCategoryLabel(category: string | undefined | null): string {
  if (!category) return "Other";
  return (
    CATEGORY_LABELS[category] ||
    category.charAt(0).toUpperCase() + category.slice(1)
  );
}

export function formatEmploymentType(type: string | undefined | null): string {
  return (type || "")
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function formatOptionLabel(value: string): string {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const ADMIN_CATEGORY_COLORS: Record<
  string,
  { bg: string; text: string }
> = {
  hospitality: {
    bg: "bg-[#f6dbe4]",
    text: "text-[#3d0a26]",
  },
  tech: { bg: "bg-[#f6dbe4]", text: "text-[#3d0a26]" },
  fnb: { bg: "bg-[#ffb48a]/35", text: "text-[#3d0a26]" },
  aviation: { bg: "bg-[#f6dbe4]", text: "text-[#8c2458]" },
  other: { bg: "bg-[#f7eef2]", text: "text-[#6d4359]" },
};

export function adminCategoryColors(category: string | undefined) {
  return (
    ADMIN_CATEGORY_COLORS[category || ""] || ADMIN_CATEGORY_COLORS.other!
  );
}
