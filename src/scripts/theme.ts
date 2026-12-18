/** Light/dark button. The saved choice is applied before first paint by the inline script in Head.astro. */
const root = document.documentElement;
const label = () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  for (const b of document.querySelectorAll<HTMLElement>("[data-theme-toggle]")) b.setAttribute("aria-label", `Switch to ${next} theme`);
};
for (const b of document.querySelectorAll<HTMLElement>("[data-theme-toggle]")) {
  b.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch { /* storage blocked: the choice lasts for this page */ }
    label();
  });
}
label();
