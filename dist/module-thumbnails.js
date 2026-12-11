// Small, static renders from the matching live editors. All samples use demo data.
const posterPreviews = new Set([
  "wedding", "path", "general-invite", "death", "missing", "condolence",
  "agri-sale", "vehicle-sale", "animal-sale", "general-sale", "meeting",
  "protest", "announcement",
]);

export function modulePreviewMarkup(moduleId) {
  if (!posterPreviews.has(moduleId)) return "";
  return `<span class="module-card-preview" aria-hidden="true"><img data-poster-demo="${moduleId}" loading="lazy" decoding="async" alt="" src="./assets/home-module-previews/${moduleId}.webp?v=1"></span>`;
}
