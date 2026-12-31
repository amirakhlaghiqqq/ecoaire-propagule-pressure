# EcoAIRE — Exploring the Propagule Pressure Hypothesis in Freshwater Ecology

An interactive web application exploring how the **Propagule Pressure Hypothesis** (from the [Hi-Knowledge Invasion Biology Hypothesis Network](https://www.hi-knowledge.org)) is interpreted, operationalized, and tested across three freshwater ecology publications using the **H / O / C / E** framework (**H**ypothesis, **O**perationalization, **C**ontext, **E**vidence).

- **Live application (GitHub Pages):** `https://amirakhlaghiqqq.github.io/ecoaire-propagule-pressure/`
## How to Explore

- **Read the three study chapters** (*Water fleas*, *Aquarium fish*, *Hydrilla*) to follow each study's question, experimental or observational design, results, and caveats.
- **Jump to `#compare`** for the side-by-side **H / O / C / E** matrix contrasting *measurement changes* (e.g., *Hydrilla*'s field biomass proxy vs. closed-tank fragment dose on the same dry tuber mass outcome) with *meaning changes* (binary persistence under ongoing releases vs. binned species counts vs. dry tuber biomass).
- **Click any table cell or inline source link** to open a source sheet with verbatim quotes, highlighted evidence phrases, cropped published figures/tables, and direct paper/DOI links.
- **Click `Show source` beneath any quote** to reveal the exact page, section, column, paragraph, and PDF page locator.

## Interface Screenshots

### Hero & overview
![Hero section showing the propagule pressure hypothesis and Few arrivals vs. Many arrivals diptych](app/previews/story.png)

### Illustrated study chapter opener (Drake et al., 2005)
![Drake et al. (2005) chapter opener paired with the Daphnia greenhouse-jars watercolor plate](app/previews/drake.png)

### H / O / C / E comparison matrix, synthesis cards & references
![Comparison table, Change in measurement and Change in meaning cards, control gradient strip, and references footer](app/previews/comparison.png)

### Interactive source sheet with collapsed locators, figure & DOI link
![Source sheet modal for Duggan et al. (2006) Evidence showing Interpretation banner, verbatim quotes, collapsed Show source toggles, Figure 1, and original paper DOI](app/previews/evidence.png)

## Methodology

### 1. Hypothesis & Study Selection

The **Propagule Pressure Hypothesis** was chosen from Hi-Knowledge ([`Hi-K_Propagule_pressure.xlsx`](Hi-K_Propagule_pressure.xlsx), 119 entries, rows 4–122 of *Relevant papers*) because **column F** (*Measure of propagule pressure*) and **column G** (*Measure of invasion success*) span diverse proxies and outcomes — ideal for contrasting measurement vs. meaning differences.

I selected three freshwater studies across taxa and levels of experimental control: **Drake et al. (2005)** (lab manipulation; total number released vs. recruitment/reproduction and persistence), **Duggan et al. (2006)** (retail proxy; propagule frequency vs. recruitment/reproduction), and **Chadwell & Engelhardt (2008)** (field + closed-tank experiment; propagule size vs. biomass).

**Edge case examined (not in the matrix):** I first read **Kawamura et al. (2010)** (*Molecular Ecology* 19, 5371–5388; row 66, `Questioned` | *Propagule size* | *Genetic fitness*). All 65 Japanese bluegill populations descend from 15 surviving 1960 founders, which looks contradictory, yet Lake Biwa expansion avoided early bottlenecks, later spread relied on repeated human transplantations, and *P*<sub>ST</sub> diverged independently of *F*<sub>ST</sub>. It was excluded because it tracks one historical event (no initial pressure contrast), mixes initial and secondary pressure, and measures neutral diversity/morphology rather than direct fitness.

### 2. Extraction & Verification

After learning key terminology and summarizing each paper individually with a language model, I drafted H / O / C / E notes and ran structured extraction via [`extraction_prompt.md`](extraction_prompt.md). Verbatim excerpts (`T01`, …), cropped figures/tables, exact page/column/paragraph/PDF-page locators, and multi-tag H / O / C / E labels are stored in `extracted/<study>/annotations.json`, preserving sub-hypotheses, null findings, and caveats. I then checked PDFs manually for recall and tag validity — correcting mis-tags (e.g., Duggan's `Figure 1` from operationalization to **E**) and noting workbook discrepancies (Duggan `2004` vs. `2006`; Chadwell `515–524` vs. `515–523`).

### 3. Comparison Design & Build

In [`app/src/comparison.json`](app/src/comparison.json), **O** is split into **Propagule pressure** and **Success outcome** to separate *measurement changes* (e.g., *Hydrilla*'s field biomass proxy vs. tank fragment dose on dry tuber mass) from *meaning changes* (persistence during ongoing releases vs. binned species counts vs. dry tuber mass). Modals label **H** / **E** as **Interpretation** and **O** / **C** as **Summary**.

The UI was built with AI assistance and bundled by [`app/build.py`](app/build.py), which checks unique IDs, exact verbatim substrings (`47` quotes), ordered highlights, `ROW_TAGS` alignment, PNG validity, and `data-source` triggers into offline [`app/index.html`](app/index.html). Browser QA verified navigation, modals, collapsed `Show source` locators, and empirical figures (conceptual illustrations stay distinct from source data).

### 4. Limitations

- **Scope:** Purposeful 3-study contrast, not a systematic review.
- **Drake et al. (2005):** Persistence was scored during ongoing releases, leaving post-release self-sustainability untested.
- **Duggan et al. (2006):** Store occurrence proxies supply/popularity, not release counts or survival.
- **Chadwell & Engelhardt (2008):** Pairs an observational field proxy with a short tank experiment; estimates are not directly interchangeable.
- **Interface:** Desktop-first layout (`min-width: 980px`).

## References & Reproducibility Materials

### Primary Publications

1. **Drake, J. M., Baggenstos, P. & Lodge, D. M. (2005).** [Propagule pressure and persistence in experimental populations](https://doi.org/10.1098/rsbl.2005.0375). *Biology Letters* 1, 480–483. doi: `10.1098/rsbl.2005.0375`
2. **Duggan, I. C., Rixon, C. A. M. & MacIsaac, H. J. (2006).** [Popularity and propagule pressure: determinants of introduction and establishment of aquarium fish](https://doi.org/10.1007/s10530-004-2310-2). *Biological Invasions* 8, 377–382. doi: `10.1007/s10530-004-2310-2`
3. **Chadwell, T. B. & Engelhardt, K. A. M. (2008).** [Effects of pre-existing submersed vegetation and propagule pressure on the invasion success of *Hydrilla verticillata*](https://doi.org/10.1111/j.1365-2664.2007.01384.x). *Journal of Applied Ecology* 45, 515–523. doi: `10.1111/j.1365-2664.2007.01384.x`

### Hypothesis Network Source

- **Hi-Knowledge Invasion Biology Hypothesis Network:** <https://www.hi-knowledge.org>
- Included workbook: [`Hi-K_Propagule_pressure.xlsx`](Hi-K_Propagule_pressure.xlsx) (*Relevant papers* sheet: Chadwell & Engelhardt 2008 at rows 23–24; Drake, Baggenstos & Lodge 2005 at rows 32–33; Duggan, Rixon & MacIsaac at row 34 — note the workbook lists year `2004`, while the published volume year is `2006`).

### Extracted & Processed Materials

- [`extracted/`](extracted/) — structured `annotations.json` records (verbatim text, exact page/column/paragraph locators, PDF pages, and H/O/C/E tags) plus cropped figure/table PNGs for `drake_2005`, `duggan_2006`, and `chadwell_2008`.
- [`extraction_prompt.md`](extraction_prompt.md) — prompt specification used to guide structured H/O/C/E extraction.
- [`app/src/comparison.json`](app/src/comparison.json) — curated table claims, interpretations/summaries, quote selections, highlight spans, and verified paper metadata/DOIs.
- [`app/build.py`](app/build.py) — zero-dependency Python bundler that validates exact quote substrings, ordered highlight phrases, and H/O/C/E tag alignment per comparison row, then produces the self-contained offline [`app/index.html`](app/index.html).

> **Copyright & attribution:** Full publisher PDFs are excluded from this repository. Cropped figures/tables in `extracted/` and short verbatim excerpts displayed for source traceability remain the intellectual property of the original authors and respective publishers (Royal Society, Springer, and British Ecological Society / Wiley).

## Repository Layout

```text
.
├── .github/workflows/pages.yml   # Deploys app/ to root GitHub Pages on push to main
├── Hi-K_Propagule_pressure.xlsx  # Hi-Knowledge hypothesis workbook
├── extraction_prompt.md          # H/O/C/E extraction prompt
├── app/
│   ├── build.py                  # Validates sources/tags and builds app/index.html
│   ├── index.html                # Self-contained offline web app (deployed to Pages)
│   ├── previews/                 # Interface screenshots used in this README
│   └── src/                      # HTML, CSS, JS, comparison.json, and illustrations
└── extracted/                    # annotations.json + cropped figures/tables per study
```

## Running Locally

Requires Python 3 (no third-party packages).

```bash
# Rebuild app/index.html and validate quotes, highlights, and H/O/C/E tags
python3 app/build.py

# Serve locally and open http://localhost:8000/app/index.html
python3 -m http.server 8000
```

GitHub Pages deploys automatically from `app/` at the repository root URL via [`.github/workflows/pages.yml`](.github/workflows/pages.yml) (enable **Settings → Pages → Source: GitHub Actions**).

## AI-Tool Disclosure

- **Coding, curation checks, and browser QA:** AI coding assistants (including Antigravity) were used to help refactor HTML/CSS/JS, enforce tag/substring checks in `app/build.py`, audit page citations, capture screenshots, and run automated browser verification.
- **Extraction assistance:** Structured H/O/C/E extraction drafts were created using [`extraction_prompt.md`](extraction_prompt.md) and checked against the source PDFs.
- **Illustrations:** The watercolor chapter plates (`drake-plate.jpg`, `duggan-plate.jpg`, `chadwell-plate.jpg`) were generated with an AI image generator (Nano Banana) styled after the hero illustration (`hero-fish.png`, also AI-generated). All illustrations are conceptual artwork, not empirical data.
- **Human review:** Scientific framing, comparison decisions, caveats, and final content were reviewed and directed by the author.
