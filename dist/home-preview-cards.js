import { modulePreviewMarkup } from "./module-thumbnails.js?v=2";

for (const link of document.querySelectorAll("[data-home-preview]")) {
  const wrapper = document.createElement("span");
  wrapper.className = "home-preview-image";
  wrapper.setAttribute("aria-hidden", "true");
  wrapper.innerHTML = modulePreviewMarkup(link.dataset.homePreview);
  link.prepend(wrapper);
}

function organizeGroups() {
  const labels = {
    invitation: "Invitations & Celebrations",
    "grief-help": "Memorials & Help Notices",
    sale: "Sale Posters & Ads",
    public: "Meetings & Public Notices"
  };
  for (const [id, label] of Object.entries(labels)) {
    const heading = document.getElementById("module-group-" + id);
    if (!heading) continue;
    const legacyLabel = [...heading.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    if (!legacyLabel) continue;
    const previous = legacyLabel.textContent.trim();
    legacyLabel.textContent = label;
    if (id === "invitation" || id === "grief-help") {
      const description = document.createElement("small");
      description.className = "home-category-subtitle";
      description.lang = "pa";
      description.textContent = previous;
      const title = document.createElement("strong");
      title.className = "home-category-text";
      title.append(label,description);
      legacyLabel.replaceWith(title);
    }
  }
  for (const copy of document.querySelectorAll("#moduleGroups .module-card-copy small")) {
    if (/[\u0a00-\u0a7f]/.test(copy.textContent)) copy.lang = "pa";
  }
  const tools = document.getElementById("module-group-document-tools")?.closest(".module-group");
  if (tools) document.getElementById("homeMoreTools")?.append(tools);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", organizeGroups, {once: true});
else organizeGroups();

function translateHomeAuthControls() {
  const google = document.querySelector(".topbar-actions .tpw-google-login");
  const label = google?.querySelector("span:last-child");
  if (label && label.textContent.includes("Login ਦੁਬਾਰਾ ਕਰੋ")) label.textContent = "Sign in with Google again";
  else if (label && label.textContent !== "Sign in with Google" && label.textContent !== "Sign in with Google again") label.textContent = "Sign in with Google";
  if (google && google.getAttribute("aria-label") !== "Sign in with Google") google.setAttribute("aria-label", "Sign in with Google");
  const state = document.querySelector(".topbar-actions .tpw-user-copy small");
  if (state && state.textContent !== "Signed in") state.textContent = "Signed in";
}
const headerActions = document.querySelector(".topbar-actions");
if (headerActions) {
  translateHomeAuthControls();
  new MutationObserver(translateHomeAuthControls).observe(headerActions, {childList:true,subtree:true});
}
