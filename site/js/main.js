const root = document.documentElement;
const logoBtn = document.querySelector(".logo-btn");
const logo = document.querySelector(".logo");
const motionBtn = document.querySelector(".motion-btn");
const smil = document.querySelectorAll("svg.smil");

/* ---- Logo ---- */
const HOLD = 6000;
let timer;

function flip() {
  const toEli = !logo.classList.contains("is-eli");
  logo.classList.toggle("is-eli", toEli);
  logo.classList.toggle("is-back", !toEli);
}

function schedule(delay = HOLD) {
  clearTimeout(timer);
  if (!root.classList.contains("motion") || document.hidden) return;
  timer = setTimeout(() => { flip(); schedule(); }, delay);
}

logoBtn.addEventListener("click", () => { flip(); schedule(); });
document.addEventListener("visibilitychange", () => schedule());

/* ---- Pause / play, remembered between visits ---- */
function readChoice() {
  try { return localStorage.getItem("motion"); } catch { return null; }
}

function setMotion(on) {
  root.classList.toggle("motion", on);
  motionBtn.textContent = on ? "Pause animations" : "Play animations";
  for (const svg of smil) {
    if (on) svg.unpauseAnimations();
    else { svg.setCurrentTime(0); svg.pauseAnimations(); }
  }
  schedule(1400);
}

motionBtn.hidden = false;
motionBtn.addEventListener("click", () => {
  const on = !root.classList.contains("motion");
  try { localStorage.setItem("motion", on ? "on" : "off"); } catch { /* storage blocked */ }
  setMotion(on);
});

const choice = readChoice();
setMotion(choice ? choice === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches);

/* ---- Filters ---- */
const cards = [...document.querySelectorAll(".grid > li")];
const filters = [...document.querySelectorAll(".filter")];

for (const button of filters) {
  const kind = button.dataset.filter;
  const matches = (li) => kind === "all" || li.dataset.kind === kind;
  button.querySelector("span").textContent = cards.filter(matches).length;
  button.addEventListener("click", () => {
    for (const other of filters) other.setAttribute("aria-pressed", String(other === button));
    for (const li of cards) li.hidden = !matches(li);
  });
}
document.querySelector(".filter-box").hidden = false;
