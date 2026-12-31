"use strict";

const byId = id => document.getElementById(id);
const { studies, studyOrder } = JSON.parse(byId("records").textContent);
const rows = [
  { key: "hypothesis", code: "H", name: "Hypothesis" },
  { key: "pressure", code: "O", name: "Pressure", detail: "Operationalization" },
  { key: "success", code: "O", name: "Success", detail: "Operationalization" },
  { key: "context", code: "C", name: "Context" },
  { key: "evidence", code: "E", name: "Evidence", detail: "Our assessment" }
];

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function illustration(name, className = "icon") {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(namespace, "use");
  use.setAttribute("href", "#" + name);
  svg.append(use);
  return svg;
}

function studyHeader(study) {
  const th = element("th");
  th.scope = "col";
  const label = element("div", "study-label");
  const text = element("div");
  text.append(element("h2", "", study.name), element("div", "citation", study.citation));
  label.append(illustration(study.art, "specimen"), text);
  th.append(label);
  return th;
}

function rowHeader(row) {
  const th = element("th");
  th.scope = "row";
  const label = element("div", "row-label");
  const text = element("div", "", row.name);
  if (row.detail) text.append(element("small", "", row.detail));
  label.append(element("span", "code", row.code), text);
  th.append(label);
  return th;
}

function comparisonCell(study, row) {
  const cell = study.cells[row.key];
  const td = element("td");
  const button = element("button", "claim");
  button.type = "button";
  if (cell.conditional) button.dataset.conditional = "";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-controls", "reader");
  const copy = element("span", "copy");
  if (cell.lead) copy.append(element("strong", "", cell.lead));
  if (cell.scale) copy.append(element("span", "scale-tag", cell.scale));
  copy.append(element("span", "body", cell.body));
  if (cell.reference) {
    const ref = element("span", "reference");
    ref.append(illustration("book"), cell.reference);
    copy.append(ref);
  }
  button.append(copy);
  if (!cell.reference) button.append(illustration("book", "icon affordance"));
  button.append(element("span", "sr-only", " View source for " + study.name + ", " + row.name));
  button.addEventListener("click", () => openReader(study, row, cell, button));
  td.append(button);
  return td;
}

function renderComparison(ids) {
  const visible = ids.map(id => studies[id]);
  byId("columns").replaceChildren(element("col", "rail"), ...visible.map(() => element("col")));
  const header = byId("studies");
  header.replaceChildren(header.firstElementChild, ...visible.map(studyHeader));
  const body = rows.map(row => {
    const tr = element("tr", row.key);
    tr.append(rowHeader(row), ...visible.map(study => comparisonCell(study, row)));
    return tr;
  });
  byId("findings").replaceChildren(...body);
}

function locator(ref) {
  const details = element("details", "locator");
  const summary = element("summary");
  const label = element("span", "", "Show source");
  summary.append(illustration("book"), label);
  details.append(summary, element("span", "locator-text", ref.location + " · PDF " + (ref.pages.length === 1 ? "page " : "pages ") + ref.pages.join(", ")));
  details.addEventListener("toggle", () => {
    label.textContent = details.open ? "Hide source" : "Show source";
  });
  return details;
}

function quotation(text, highlights) {
  const block = element("blockquote");
  let offset = 0;
  for (const phrase of highlights) {
    const start = text.indexOf(phrase, offset);
    block.append(text.slice(offset, start), element("mark", "", phrase));
    offset = start + phrase.length;
  }
  block.append(text.slice(offset));
  return block;
}

function originalGraphic(recordId, ref) {
  const figure = element("figure", recordId.startsWith("Table") ? "original-table" : "");
  const image = element("img");
  image.decoding = "sync";
  image.src = ref.src;
  image.alt = ref.caption;
  const caption = element("figcaption");
  const printedPage = ref.location.split(",")[0];
  caption.append(element("strong", "", recordId), ", " + printedPage + " (PDF page " + ref.pages[0] + ")");
  figure.append(image, caption);
  return figure;
}

function sourceSection(study, source) {
  const section = element("section", "source");
  section.append(element("h3", "", source.heading));
  const quotes = source.quotes || [];
  quotes.forEach(([id, passage, ...highlights], index) => {
    section.append(quotation(passage, highlights));
    if (quotes[index + 1]?.[0] !== id) section.append(locator(study.refs[id]));
  });
  if (source.graphic) section.append(originalGraphic(source.graphic, study.refs[source.graphic]));
  return section;
}

function paperLink(paper) {
  const link = element("a", "", paper.title);
  link.href = paper.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function paperCitation(paper) {
  const row = element("span");
  row.append(paper.authors + " (" + paper.year + "). ", paperLink(paper), ". " + paper.journal + ". ");
  const doi = element("a", "doi-link", "doi:" + paper.doi);
  doi.href = paper.url;
  doi.target = "_blank";
  doi.rel = "noopener noreferrer";
  row.append(doi);
  return row;
}

const reader = byId("reader");
let lastTrigger = null;

function openReader(study, row, cell, trigger) {
  lastTrigger = trigger || document.activeElement;
  byId("reader-art").replaceChildren(illustration(study.art, "specimen"));
  byId("reader-title").textContent = cell.lead ? row.name + " · " + cell.lead : row.name;
  byId("interpretation-heading").textContent = row.key === "hypothesis" || row.key === "evidence" ? "Interpretation" : "Summary";
  byId("interpretation").textContent = cell.interpretation;
  byId("sources").replaceChildren(...cell.sources.map(source => sourceSection(study, source)));
  byId("reader-paper").replaceChildren(element("strong", "", "Original paper: "), paperCitation(study.paper));
  reader.classList.toggle("two-columns", cell.sources.length > 1);
  reader.classList.toggle("has-figure", cell.sources.some(source => source.graphic));
  reader.showModal();
  reader.querySelector(".reader-content").scrollTop = 0;
  byId("close").focus();
}

reader.addEventListener("close", () => {
  const trigger = lastTrigger;
  lastTrigger = null;
  if (trigger && trigger.isConnected && typeof trigger.focus === "function") {
    trigger.focus();
  }
});

byId("close").addEventListener("click", () => reader.close());
reader.addEventListener("click", event => {
  if (event.target !== reader) return;
  const { left, right, top, bottom } = reader.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
    reader.close();
  }
});

renderComparison(studyOrder);
byId("paper-refs").replaceChildren(...studyOrder.map(id => {
  const item = element("li");
  item.append(paperCitation(studies[id].paper));
  return item;
}));
for (const study of Object.values(studies)) {
  for (const ref of Object.values(study.refs)) {
    if (ref.src) {
      const preload = new Image();
      preload.src = ref.src;
    }
  }
}
