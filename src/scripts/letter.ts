const dialog = document.querySelector<HTMLDialogElement>(".post")!;
const form = dialog.querySelector<HTMLFormElement>(".letter")!;
const sent = dialog.querySelector<HTMLElement>(".sent")!;
const note = form.querySelector<HTMLElement>(".note")!;
const send = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");
let opened = 0;

const say = (text: string, bad = false) => {
  note.textContent = text;
  note.toggleAttribute("data-bad", bad);
};

function open() {
  if (dialog.open) return;
  sent.hidden = true;
  say("");
  dialog.dataset.state = "open";
  dialog.showModal();
  dialog.focus();
  opened = Date.now();
  // Focusing earlier would scroll to the field while the letter is still moving.
  setTimeout(() => dialog.open && field("name").focus({ preventScroll: true }), still.matches ? 0 : 1150);
}

function stamped(to: string) {
  const now = new Date();
  for (const el of dialog.querySelectorAll("[data-day]")) el.textContent = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }).toUpperCase();
  for (const el of dialog.querySelectorAll("[data-year]")) el.textContent = String(now.getFullYear());
  dialog.querySelector("[data-to]")!.textContent = to;
  sent.hidden = false;
  dialog.dataset.state = "sent";
  sent.querySelector("h2")!.focus({ preventScroll: true });
  // Cleared once the letter is out of sight, so it isn't seen going blank.
  setTimeout(() => { form.reset(); progress(); say(""); }, 1300);
}

/** Nothing they wrote is lost: if sending fails, the same letter opens in their mail app. */
function failed(data: Record<string, string>) {
  const body = `Hi Amit,\n\nI'm ${data.name} and I'd like to ${data.kind}.\n\n${data.message}\n\n${data.email}`;
  const a = document.createElement("a");
  a.href = `mailto:kramit1116@gmail.com?subject=${encodeURIComponent(`${data.name}: ${data.kind}`)}&body=${encodeURIComponent(body)}`;
  a.textContent = "send it from your own email";
  say("That didn't go through. Try again, or ", true);
  note.append(a, ". Your letter is already filled in there.");
}

function progress() {
  for (const n of ["name", "message", "email"]) form.toggleAttribute(`data-${n}`, !!field(n).value.trim() && field(n).validity.valid);
}

for (const el of document.querySelectorAll("[data-letter]")) {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    open();
  });
}
for (const el of dialog.querySelectorAll("[data-close]")) el.addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  delete dialog.dataset.state;
  if (location.hash === "#letter") history.replaceState(null, "", location.pathname);
});
const fromHash = () => location.hash === "#letter" && open();
addEventListener("hashchange", fromHash);
fromHash();

form.addEventListener("input", progress);
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
  send.disabled = true;
  say("Sending…");
  try {
    const r = await fetch("/api/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, took: Date.now() - opened }),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) throw new Error(String(r.status));
    stamped(data.email);
  } catch {
    failed(data);
  } finally {
    send.disabled = false;
  }
});
