// The live preview on the home page. A made-up family, kept in this tab only: nothing is sent or saved.
// The sentences are read by the app's own reader (reader.js), fetched the first time someone types.
const root = document.querySelector("[data-try]");
const PEOPLE = [["Alex", "#ff8a55"], ["Sam", "#6d9fff"], ["Maya", "#4fd1a5"], ["Leo", "#cf94ff"]];
const DAY = 864e5;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const now = new Date();
const today = iso(now);
const inDays = (n) => iso(new Date(now.getTime() + n * DAY));
const clock = (t) => { if (!t) return "All day"; const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "am" : "pm"}`; };
const dayName = (d) => d === today ? "Today" : d === inDays(1) ? "Tomorrow" : new Date(d + "T12:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const pounds = (p) => "£" + (p / 100).toLocaleString("en-GB", { minimumFractionDigits: 2 });

const events = [
  { title: "School run", date: today, time: "08:15", who: ["Sam"] },
  { title: "Dentist", date: today, time: "10:30", who: ["Leo"] },
  { title: "Swimming", date: today, time: "16:30", who: ["Maya"] },
  { title: "Priya turns 8", date: inDays(3), who: ["Leo"] },
  { title: "Car tax due", date: inDays(9), who: ["Alex"] },
];
const chores = [
  { title: "Bins out: blue and green", who: "Sam" },
  { title: "Pack the PE kit", who: "Maya" },
  { title: "Reply to the school trip", who: "Alex" },
];
const shopping = [{ title: "Milk" }, { title: "Eggs" }, { title: "Bananas" }];
const money = { spent: 182450, plan: 260000, food: 41230, foodPlan: 60000 };
const EXAMPLES = [
  ["School message", "Hi all! Maya's class assembly is on Wednesday at 2.30pm in the school hall."],
  ["Dentist", "Dentist for Sam next Tuesday at 10"],
  ["Out of milk", "oat milk"],
  ["A job to do", "Take Maya's library books back"],
];
let tab = "today", draft = null, text = "", fresh = null, reader = null;

/** Builds an element. Text is always text, never HTML. */
function h(sel, props, ...kids) {
  const [tag, ...cls] = sel.split(".");
  const el = document.createElement(tag);
  if (cls.length) el.className = cls.join(" ");
  for (const [k, v] of Object.entries(props || {}))
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "style" || k.includes("-") || k === "role" || k === "for") el.setAttribute(k, v);
    else el[k] = v;
  el.append(...kids.flat().filter((x) => x != null && x !== false));
  return el;
}
const say = (...x) => root.querySelector(".try-say").replaceChildren(...x);
const loadReader = () => (reader ??= import("./reader.js").catch((e) => { reader = null; throw e; }));

async function read() {
  if (!text.trim()) return root.querySelector("textarea").focus();
  let d;
  try {
    d = (await loadReader()).parseCapture(text, { now: new Date(), people: PEOPLE.map((p) => p[0]) });
  } catch {
    return say("The reader didn't load. Check your connection and try again.");
  }
  // A time on its own means today, or tomorrow if that time has gone.
  if (!d.date && d.start_time) d.date = d.start_time > new Date().toTimeString().slice(0, 5) ? today : inDays(1);
  const words = d.title.trim().split(/\s+/).length;
  draft = d.date
    ? { kind: "event", title: d.title, date: d.date, time: d.start_time, who: d.person_names }
    : { kind: words < 4 ? "shop" : "todo", title: d.title, who: d.person_names };
  phone();
  root.querySelector(".try-go").focus({ preventScroll: true });
}
function add(kind) {
  const d = draft;
  if (kind) d.kind = kind;
  if (d.kind === "event") {
    fresh = { title: d.title, date: d.date, time: d.time, who: d.who.length ? d.who : PEOPLE.map((p) => p[0]), all: !d.who.length };
    events.push(fresh);
    say(h("b", null, "It's on the TV already."), " In your home it's on every phone too, with its reminder.");
  } else if (d.kind === "todo") {
    chores.unshift((fresh = { title: d.title, who: d.who[0] || "Alex" }));
    say(h("b", null, `On ${fresh.who}'s list, and on the TV.`), " Tick it off here and it's ticked there.");
  } else {
    fresh = { title: d.title };
    shopping.unshift(fresh);
    tab = "shopping";
    say(h("b", null, `${d.title}: on the list.`), " Everyone has it in the shop. The TV sticks to the day's plans.");
  }
  draft = null;
  text = "";
  phone();
  tv();
  if (matchMedia("(max-width: 959px)").matches) root.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
const tick = (item, after) => h("button.try-tick", {
  type: "button", "aria-pressed": String(!!item.done), "aria-label": `${item.title}, done`,
  onclick: () => { item.done = !item.done; phone(); tv(); after?.(); },
}, item.done ? "✓" : "");

function composer() {
  if (draft) return h("div.try-write.try-draft", null,
    h("span", null, draft.kind === "event" ? "Is this right?" : "There's no day in that. Which list?"),
    h("b", null, draft.title),
    draft.kind === "event" ? h("span", null, `${dayName(draft.date)}, ${clock(draft.time)} · for ${draft.who.join(" and ") || "everyone"}`) : null,
    h("div.try-row", null,
      draft.kind === "event" ? h("button.try-go", { type: "button", onclick: () => add() }, "Add it")
        : (draft.kind === "shop" ? ["shop", "todo"] : ["todo", "shop"]).map((k, i) => h(i ? "button.try-no" : "button.try-go", { type: "button", onclick: () => add(k) }, k === "shop" ? "Shopping" : "To-dos")),
      h("button.try-no", { type: "button", onclick: () => { draft = null; phone(); } }, "Change")));
  const box = h("textarea", { id: "try-text", value: text, placeholder: "Swimming Tuesday at half past 4", maxLength: 400,
    onfocus: () => loadReader().catch(() => {}), oninput: (e) => (text = e.target.value),
    onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); read(); } } });
  return h("div.try-write", null,
    h("label", { for: "try-text" }, "Type a plan, or paste a message"), box,
    h("div.try-row", null, EXAMPLES.map(([name, t]) => h("button.try-chip", { type: "button", onclick: () => { text = t; box.value = t; read(); } }, name))),
    h("div.try-row", null, h("button.try-go", { type: "button", onclick: read }, "Read it")));
}
function phone() {
  const p = root.querySelector(".try-phone"), s = root.querySelector(".try-screen");
  p.classList.toggle("money", tab === "money");
  for (const b of root.querySelectorAll("[role=tab]")) {
    b.setAttribute("aria-selected", String(b.dataset.tab === tab));
    b.tabIndex = b.dataset.tab === tab ? 0 : -1;
  }
  if (tab === "today") s.replaceChildren(
    h("p.try-h", null, "Hello, Alex", h("small", null, now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }))),
    composer(),
    h("ul.try-list", null, chores.map((c) => h("li", null, tick(c, () => say(c.done ? h("b", null, "Ticked off on the TV too.") : "Back on the list, on the TV too.")),
      h("span", { className: c.done ? "try-done" : "" }, c.title, h("small", null, c.who))))));
  else if (tab === "shopping") s.replaceChildren(
    h("p.try-h", null, "Shopping", h("small", null, "One list, on everyone's phone")),
    h("ul.try-list", null, shopping.map((c) => h("li", null, tick(c), h("span", { className: c.done ? "try-done" : "" }, c.title)))));
  else {
    const left = money.plan - money.spent;
    const spend = (name, pence) => h("button.try-chip", { type: "button", onclick: () => { money.spent += pence; money.food += pence; phone(); } }, `${name} ${pounds(pence)}`);
    s.replaceChildren(
      h("div.try-spent", null, "Spent this month", h("b", null, pounds(money.spent)), left >= 0 ? `${pounds(left)} left of ${pounds(money.plan)}` : `${pounds(-left)} over ${pounds(money.plan)}`,
        h("div.try-bar", null, h("i", { style: `width:${Math.min(100, (money.spent / money.plan) * 100)}%` }))),
      h("div.try-write", null, h("label", null, "Tap to add what you spent"), h("div.try-row", null, spend("Groceries", 4260), spend("Bakery", 850), spend("Pizza", 2400))),
      h("div.try-line", null, h("span", null, "Food"), h("span", null, `${pounds(money.food)} of ${pounds(money.foodPlan)}`)),
      h("div.try-bar", null, h("i", { style: `width:${Math.min(100, (money.food / money.foodPlan) * 100)}%;background:${money.food > money.foodPlan ? "#c2452d" : "#17804f"}` })));
  }
}
function tv() {
  const on = events.filter((e) => e.date === today).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  const next = events.filter((e) => e.date > today).sort((a, b) => (b === fresh) - (a === fresh) || a.date.localeCompare(b.date)).slice(0, 3);
  const mark = (e) => (e === fresh ? "try-new" : "");
  const job = (x) => h("p", { className: x.done ? "try-done" : mark(x) }, `${x.done ? "✓ " : ""}${x.title}`);
  root.querySelector(".try-in").replaceChildren(
    h("div.try-top", null, "Today", h("span", null, now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }))),
    h("div.try-cols", null, PEOPLE.map(([name, c]) => h("div.try-col", { style: `--c:${c}` }, h("b", null, name),
      [...chores].filter((x) => x.who === name && x === fresh).map(job),
      on.filter((e) => e.who.includes(name)).slice(-2).map((e) => h("p", { className: mark(e) }, e.title, h("small", null, clock(e.time)))),
      chores.filter((x) => x.who === name && x !== fresh).map(job)))),
    h("div.try-next", null, next.map((e) => h("p", { className: mark(e) }, e.title, h("small", null, `${dayName(e.date)}${e.time ? ", " + clock(e.time) : ""}${e.all ? " · everyone" : " · " + e.who.join(", ")}`)))));
}
if (root) {
  const tabs = [...root.querySelectorAll("[role=tab]")];
  const go = (b) => {
    tab = b.dataset.tab; draft = null; phone();
    say(...(tab === "money" ? [h("b", null, "The TV hasn't changed."), " Money stays on the adults' own phones, behind its own lock."]
      : tab === "shopping" ? ["Tick something off. Everyone's list changes with it."] : ["Try a message, or tick something off, and watch the TV."]));
  };
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => go(b));
    b.addEventListener("keydown", (e) => {
      const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
      if (n !== null) { const t = tabs[(n + tabs.length) % tabs.length]; t.focus(); go(t); }
    });
  });
  phone(); tv();
  root.removeAttribute("data-waiting");
}
