const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const $$ = (s: string) => document.querySelectorAll<HTMLElement>(s);

const { projects, files }: { projects: { id: string; name: string }[]; files: string[] } = JSON.parse($("#index").textContent!);
const out = $(".out");
const log = $(".log");
const input = $<HTMLInputElement>(".prompt input");
const power = $<HTMLDialogElement>("dialog");
const promptText = $(".entry .line");
const first = $(".entry").cloneNode(true);
const COMMANDS = ["help", "projects", "open", "skills", "about", "whoami", "education", "socials", "contact", "fastfetch", "ls", "cat", "pwd", "date", "echo", "history", "clear", "exit"];
const ALIAS: Record<string, string> = { whoami: "about", neofetch: "fastfetch", social: "socials", tools: "skills", email: "contact", logout: "exit", project: "open" };

const past: string[] = [];
let at = 0;

const line = (text: string, cls = "") => {
  const p = document.createElement("p");
  p.textContent = text;
  p.className = cls;
  return p;
};
const printed = (key: string) => document.querySelector<HTMLTemplateElement>(`template[data-out="${CSS.escape(key)}"]`)?.content.cloneNode(true);

function find(q: string) {
  const s = q.toLowerCase();
  if (/^\d+$/.test(s)) return projects[Number(s) - 1];
  return projects.find((p) => p.id === s || p.name.toLowerCase() === s) ?? projects.find((p) => p.id.includes(s) || p.name.toLowerCase().includes(s));
}

function output(name: string, arg: string): (Node | undefined)[] {
  switch (name) {
    case "open": {
      if (!arg) return [line("Which one? Try open 1, or projects for the list.", "mut")];
      const p = find(arg);
      return p ? [printed(`open ${p.id}`)] : [line(`No project called "${arg}". Type projects for the list.`, "err")];
    }
    case "cat": {
      const f = arg.replace(/\.txt$/, "");
      if (files.includes(`${f}.txt`)) return [printed(f)];
      return [line(arg ? `cat: ${arg}: no such file` : "cat: give me a file name, e.g. cat about.txt", "err")];
    }
    case "pwd": return [line("/home/amit/portfolio")];
    case "date": return [line(new Date().toString())];
    case "echo": return [line(arg)];
    case "history": return past.map((h, i) => line(`${String(i + 1).padStart(3)}  ${h}`));
    case "sudo": return [line("You are not in the sudoers file. This incident will be reported.", "err")];
    case "rm": return [line("rm: this portfolio is read-only. Nice try.", "err")];
  }
  const node = printed(name);
  return node ? [node] : [line(`fish: Unknown command: ${name}`, "err"), line("Type help to see what works here.", "mut")];
}

function go(ws: number) {
  for (const s of $$("[data-space]")) s.hidden = s.dataset.space !== String(ws);
  for (const b of $$("[data-ws]")) b.setAttribute("aria-pressed", String(b.dataset.ws === String(ws)));
}

function run(raw: string) {
  const cmd = raw.trim();
  if (!cmd) return;
  past.push(cmd);
  at = past.length;
  go(1);
  const [head, ...rest] = cmd.split(/\s+/);
  const name = ALIAS[head.toLowerCase()] ?? head.toLowerCase();
  if (name === "clear") { log.replaceChildren(); return; }
  const entry = document.createElement("div");
  entry.className = "entry";
  const typed = promptText.cloneNode(true) as HTMLElement;
  typed.lastChild!.textContent = ` ${cmd}`;
  entry.append(typed, ...output(name, rest.join(" ")).filter((n): n is Node => !!n));
  log.append(entry);
  // Long outputs start at the top of what was just printed; short ones sit at the bottom like a real terminal.
  out.scrollTop = entry.offsetHeight > out.clientHeight - 60 ? entry.offsetTop : out.scrollHeight;
}

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    run(input.value);
    input.value = "";
  } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault();
    at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1)));
    input.value = past[at] ?? "";
  } else if (e.key === "l" && e.ctrlKey) {
    e.preventDefault();
    log.replaceChildren();
  } else if (e.key === "Tab" && !e.shiftKey && input.value) {
    // Only taken over when there is something to complete, so Tab still moves on otherwise.
    const parts = input.value.split(" ");
    const pool = parts.length === 1 ? COMMANDS : parts[0] === "open" ? projects.map((p) => p.id) : parts[0] === "cat" ? files : [];
    const last = parts[parts.length - 1].toLowerCase();
    const hit = last && pool.find((x) => x.startsWith(last) && x !== last);
    if (hit) {
      e.preventDefault();
      parts[parts.length - 1] = hit;
      input.value = parts.join(" ");
    }
  }
});

document.addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>("[data-run], [data-ws], [data-folder]");
  if (!t) return;
  if (t.dataset.run) run(t.dataset.run);
  else if (t.dataset.ws) go(Number(t.dataset.ws));
  else {
    for (const b of $$("[data-folder]")) b.setAttribute("aria-pressed", String(b === t));
    for (const c of $$(".card")) c.hidden = t.dataset.folder !== "all" && c.dataset.area !== t.dataset.folder;
  }
});

$("[data-power]").addEventListener("click", () => power.showModal());
$("[data-stay]").addEventListener("click", () => power.close());
$("[data-restart]").addEventListener("click", () => {
  power.close();
  log.replaceChildren(first.cloneNode(true));
  go(1);
});

const two = (n: number) => String(n).padStart(2, "0");
const tick = () => {
  const d = new Date();
  for (const el of $$("[data-hh]")) el.textContent = two(d.getHours());
  for (const el of $$("[data-mm]")) el.textContent = two(d.getMinutes());
  for (const el of $$("[data-dm]")) el.textContent = `${two(d.getDate())}/${two(d.getMonth() + 1)}`;
  for (const el of $$("[data-long]")) el.textContent = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
};
tick();
setInterval(tick, 5000);

if (matchMedia("(pointer: fine)").matches) {
  input.focus();
  out.addEventListener("click", (e) => {
    if (getSelection()?.isCollapsed && !(e.target as HTMLElement).closest("a, button")) input.focus();
  });
}
