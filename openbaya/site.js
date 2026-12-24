// The Menu button on phones and tablets, and the copy buttons on the install page.
const bar = document.querySelector("header.nav"), menuBtn = bar.querySelector(".menu-btn");
const setMenu = (open) => { bar.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", String(open)); };
menuBtn.addEventListener("click", () => setMenu(!bar.classList.contains("open")));
bar.querySelector(".menu").addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
document.addEventListener("click", (e) => { if (!bar.contains(e.target)) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && bar.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });

const said = document.getElementById("said");
let hush;
const tell = (text, ms) => { said.textContent = text; clearTimeout(hush); hush = setTimeout(() => (said.textContent = ""), ms); };
const copy = async (text, done) => {
  try { await navigator.clipboard.writeText(text); tell(done, 4000); }
  catch { tell("Couldn't copy. Here it is: " + text, 30000); }
};
for (const b of document.querySelectorAll("[data-copy]"))
  b.addEventListener("click", () => copy(document.getElementById(b.dataset.copy).textContent, "Copied. Now paste it where you need it."));
document.querySelector("[data-send]")?.addEventListener("click", async () => {
  const url = "https://usualylabs.github.io/openbaya/install.html";
  if (navigator.share) { try { await navigator.share({ title: "Set up OpenBaya", url }); } catch { /* closed without sharing */ } }
  else copy(url, "Link copied. Paste it into a message to yourself.");
});
