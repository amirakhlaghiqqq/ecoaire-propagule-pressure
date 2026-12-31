for (const trigger of document.querySelectorAll("[data-source]")) {
  const [studyId, rowKey] = trigger.dataset.source.split(":");
  const study = studies[studyId];
  const row = rows.find(row => row.key === rowKey);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", "reader");
  trigger.addEventListener("click", () => openReader(study, row, study.cells[rowKey], trigger));
}

/* Drake et al. (2005): silent, self-playing 8-day release cycle (no controls, no extinctions simulated) */
const CYCLE_DAYS = 8;
const drakeDemo = byId("drake-demo");
const jarAFleas = byId("jar-a-fleas");
const jarBFleas = byId("jar-b-fleas");
const jarADrop = byId("jar-a-drop");
const jarBDrop = byId("jar-b-drop");
const timelineHeader = byId("timeline-header");
const timelineA = byId("timeline-a");
const timelineB = byId("timeline-b");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let cycleTimer = null;
let currentDay = CYCLE_DAYS;

const fleaSpots = [
  [58, 160, 1.0, 6], [148, 152, 0.94, -8], [94, 128, 1.02, 4], [156, 114, 0.9, -12],
  [60, 110, 0.92, 10], [116, 174, 0.96, -4], [108, 96, 0.9, 8], [152, 180, 0.93, -6]
];

function isReleaseA(day) { return (day - 1) % 2 === 0; }
function isReleaseB(day) { return day === 1; }
function totalA(day) { return Math.floor((day - 1) / 2 + 1) * 2; }
function totalB() { return 8; }

function makeFleaNode(spot, isFresh) {
  const [x, y, scale, rot] = spot;
  const ns = "http://www.w3.org/2000/svg";
  const g = document.createElementNS(ns, "g");
  g.setAttribute("transform", `translate(${x} ${y}) rotate(${rot}) scale(${scale})`);
  if (isFresh) g.setAttribute("class", "jar-flea");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", "#mini-flea");
  g.append(use);
  return g;
}

function showRipple(container, cx, cy) {
  const ns = "http://www.w3.org/2000/svg";
  const circle = document.createElementNS(ns, "circle");
  circle.setAttribute("cx", cx);
  circle.setAttribute("cy", cy);
  circle.setAttribute("r", "6");
  circle.setAttribute("class", "jar-drop-ring");
  container.replaceChildren(circle);
}

const dayLabels = [];
const cellsA = [];
const cellsB = [];
for (let d = 1; d <= CYCLE_DAYS; d++) {
  const lbl = element("span", "t-day", `D${d}`);
  timelineHeader.append(lbl);
  dayLabels.push(lbl);

  const cellA = element("span", "t-cell" + (isReleaseA(d) ? " is-release" : ""), isReleaseA(d) ? "+2" : "·");
  timelineA.append(cellA);
  cellsA.push(cellA);

  const cellB = element("span", "t-cell" + (isReleaseB(d) ? " is-release" : ""), isReleaseB(d) ? "+8" : "·");
  timelineB.append(cellB);
  cellsB.push(cellB);
}

function renderDay(day, animateNew = true) {
  const prevA = day > 1 ? totalA(day - 1) : 0;
  const countA = totalA(day);
  const countB = totalB();
  currentDay = day;

  jarAFleas.replaceChildren(...fleaSpots.slice(0, countA).map((s, i) => makeFleaNode(s, animateNew && i >= prevA)));
  jarBFleas.replaceChildren(...fleaSpots.slice(0, countB).map(s => makeFleaNode(s, animateNew && day === 1)));
  jarADrop.replaceChildren();
  jarBDrop.replaceChildren();
  if (animateNew && isReleaseA(day)) showRipple(jarADrop, 106, 68);
  if (animateNew && isReleaseB(day)) showRipple(jarBDrop, 106, 68);

  byId("jar-a-count").textContent = `Added by day ${day}: ${countA} individuals`;
  byId("jar-b-count").textContent = `Added by day ${day}: ${countB} individuals`;
  byId("jar-vs-label").textContent = day === CYCLE_DAYS ? "=" : "vs.";
  byId("drake-day-summary").textContent = day === CYCLE_DAYS
    ? "Day 8 of 8 · Both jars received 8 additions (1 arrival/day on average)"
    : `Day ${day} of 8 · Same average rate, different arrival rhythm`;

  dayLabels.forEach((lbl, i) => lbl.classList.toggle("is-now", i + 1 === day));
  cellsA.forEach((cell, i) => {
    cell.classList.toggle("is-past", i + 1 <= day);
    cell.classList.toggle("is-now", i + 1 === day);
    cell.classList.toggle("is-match", day === CYCLE_DAYS && i + 1 === CYCLE_DAYS);
  });
  cellsB.forEach((cell, i) => {
    cell.classList.toggle("is-past", i + 1 <= day);
    cell.classList.toggle("is-now", i + 1 === day);
    cell.classList.toggle("is-match", day === CYCLE_DAYS && i + 1 === CYCLE_DAYS);
  });
}

function scheduleNextStep() {
  if (prefersReducedMotion) return;
  const delay = currentDay === CYCLE_DAYS ? 3000 : 950;
  cycleTimer = setTimeout(() => {
    renderDay(currentDay >= CYCLE_DAYS ? 1 : currentDay + 1, true);
    scheduleNextStep();
  }, delay);
}

function startCycle() {
  if (prefersReducedMotion || cycleTimer !== null) return;
  // Let the completed Day 8 tie register briefly before looping from Day 1.
  scheduleNextStep();
}

function stopCycle() {
  if (cycleTimer !== null) {
    clearTimeout(cycleTimer);
    cycleTimer = null;
  }
}

// Show the completed Day 8 tie immediately so reduced-motion and mid-scroll glances both make sense.
renderDay(CYCLE_DAYS, false);
if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const loopObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) startCycle();
      else stopCycle();
    }
  }, { threshold: .35 });
  loopObserver.observe(drakeDemo);
}

/* Drake et al. (2005): 112-population outcome waffle (100 persisted, 12 extinct) */
const drakeWaffle = byId("drake-waffle");
for (let i = 0; i < 112; i++) {
  drakeWaffle.append(element("span", i < 100 ? "w-dot" : "w-dot is-extinct"));
}

/* Duggan et al. (2006): render Figure 1 directly with no toggle required */
byId("fish-chart").append(originalGraphic("Figure 1", studies.duggan.refs["Figure 1"]));

/* Chadwell & Engelhardt (2008): render Figures 4 and 6 side-by-side with no dropdown */
byId("plant-field-chart").append(originalGraphic("Figure 4", studies.chadwell.refs["Figure 4"]));
byId("plant-chart").append(originalGraphic("Figure 6", studies.chadwell.refs["Figure 6"]));

if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        reveal.unobserve(entry.target);
      }
    }
  }, { threshold: .22 });
  document.querySelectorAll("[data-reveal]").forEach(node => reveal.observe(node));

  const links = Array.from(document.querySelectorAll(".chapter-nav a"));
  const regions = Array.from(document.querySelectorAll("main > section[id]"));
  const chapters = new IntersectionObserver(entries => {
    const region = entries.find(entry => entry.isIntersecting);
    if (!region) return;
    const id = region.target.classList.contains("chapter") ? "papers" : region.target.id;
    for (const link of links) {
      if (link.hash === "#" + id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }, { rootMargin: "-15% 0px -81% 0px" });
  regions.forEach(region => chapters.observe(region));
}
