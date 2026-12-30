export {
  DEFAULTS,
  EMPLOYMENT_TYPES,
  CATEGORIES,
  LOCATIONS,
  SLUG_PATTERN,
  type EmploymentType,
  type Job,
  type JobStatusFilter,
  type FirestoreTimestampLike,
} from "./types";

export {
  fetchJobs,
  clearJobsCache,
  type FetchJobsOptions,
} from "./fetch-jobs";
export {
  fetchAllJobs,
  createJob,
  updateJob,
  setJobExpiry,
  deleteJob,
  toggleJobActive,
  fetchExistingSlugs,
  type AdminFetchOptions,
  type CreateJobResult,
} from "./admin";
export {
  generateSlug,
  randomSlugSuffix,
  slugFromTitle,
  deduplicateSlug,
} from "./slug";
export {
  validateForm,
  type JobFormData,
  type ValidationResult,
} from "./validation";
export {
  filterJobs,
  type ChannelFilter,
  type FilterableJob,
  type JobFilters,
} from "./filters";
export {
  shouldSuppressShortcut,
  initShortcuts,
  type ShortcutViewState,
  type ShortcutsConfig,
} from "./shortcuts";
export {
  CATEGORY_COLORS,
  containsArabic,
  truncateText,
  isRecentJob,
  getRelativeTime,
  getCategories,
  filterByCategory,
  categoryLabel,
  categoryColors,
  formatRichText,
  resolveApplyChannels,
  safeContactEmail,
  safeWhatsAppNumber,
  type ResolvedApplyChannels,
} from "./display";
