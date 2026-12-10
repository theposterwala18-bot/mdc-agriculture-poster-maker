const menu = document.getElementById("tpwMainDrawer");
const open = document.getElementById("siteMenuButton");
if (menu && open && typeof menu.showModal === "function") {
  open.hidden = false;
  const close = menu.querySelector("[data-menu-close]");
  function dismiss() { if (menu.open) menu.close(); }
  open.addEventListener("click", () => {
    if (menu.open) return;
    menu.showModal();
    document.body.classList.add("tpw-main-drawer-open");
    open.setAttribute("aria-expanded", "true");
  });
  close?.addEventListener("click", dismiss);
  menu.addEventListener("close", () => {
    document.body.classList.remove("tpw-main-drawer-open");
    open.setAttribute("aria-expanded", "false");
    open.focus({preventScroll:true});
  });
  menu.addEventListener("click", event => {
    const node = event.target;
    if (node === menu) {
      const b = menu.getBoundingClientRect();
      if (event.clientX < b.left || event.clientX >= b.right || event.clientY < b.top || event.clientY >= b.bottom) dismiss();
      return;
    }
    if (!(node instanceof Element)) return;
    const link = node.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // Dynamic template sections may not exist until the homepage script loads.
    if (link.hash && link.pathname === location.pathname) {
      const hub = document.getElementById("moduleHub");
      const back = document.getElementById("workspaceBackButton");
      if (hub?.classList.contains("is-hidden")) back?.click();
      const destination = document.getElementById(link.hash.slice(1)) || hub;
      if (destination) {
        event.preventDefault();
        dismiss();
        if (location.hash !== "#" + destination.id) history.pushState(null, "", "#" + destination.id);
        requestAnimationFrame(() => destination.scrollIntoView({block:"start"}));
        return;
      }
    }
    dismiss();
  });
}
