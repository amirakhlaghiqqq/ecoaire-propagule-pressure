# Task: Extract HOCE Annotations from a Scientific Paper

## Input
- PDF path: `<PATH_TO_PDF>`
- Output slug (optional): `<PAPER_SLUG>` (e.g., `drake_2005`; defaults to PDF filename without extension)


## Objective

Read the entire publication and extract information relevant to the
Propagule Pressure Hypothesis (PPH) using the HOCE framework.

The PPH proposes that greater propagule pressure increases the
likelihood of successful biological invasion.

Identify how the authors formulate, operationalize, and empirically
investigate this hypothesis based exclusively on the publication's
content. Keep distinct experiments, datasets, or sub-hypotheses
clearly distinguishable rather than merging them.

Do not assume any particular formulation, measurement, experimental
design, ecological context, or outcome in advance. Remain open to
alternative interpretations and unexpected findings.

## Relevance Criteria

- Include information directly related to testing or explaining PPH.
- Include secondary hypotheses and ecological mechanisms only when
  they help explain or modify the focal relationship.
- Exclude unrelated hypotheses, methods, results, and background.
- Preserve supportive, contradictory, neutral, conditional, null /
  non-significant findings, and failed measurements.
- Keep separate experiments or sub-hypotheses distinct in the output.
- Apply semantic reasoning rather than keyword matching.

## HOCE Tags

- H — Hypothesis: Claims, predictions, and theoretical expectations.
- O — Operationalization: Both predictor (propagule pressure / proxy)
  and outcome (invasion success) variables, units, controls or
  comparators, sample sizes, experimental manipulations, and
  statistical tests or models.
- C — Context: Relevant species, environmental conditions,
  experimental settings, time windows, and moderating factors.
- E — Evidence: Empirical findings, effect directions, exact test
  statistics / sample sizes / p-values, null or non-significant
  results, failed measurements, and reported limitations (add `"O"`
  or `"C"` alongside `"E"` when a limitation concerns design or
  setting).

Assign multiple tags when appropriate.

## Output Structure

Create the following directory using `<PAPER_SLUG>` (or the PDF
filename without its extension if omitted).

```text
extracted/<paper_slug>/
├── annotations.json
├── figures/
│   └── figure_1.png        # or figure_2a.png for individual panels
└── tables/
    └── table_1.png
```

Save all annotations in a single UTF-8 JSON array (no comments or
trailing commas) using exactly these schemas.

### Text

```json
{
  "id": "T01",
  "tags": ["H"],
  "type": "text",
  "pdf_pages": [2],
  "location": "p. 481, Methods, subsection 2b, left column, paragraph 1",
  "original_text": "<verbatim passage>"
}
```

### Figure

```json
{
  "id": "Figure 6",
  "panel": null,
  "tags": ["E"],
  "type": "figure",
  "pdf_pages": [6],
  "location": "p. 520, Results, Greenhouse experiment",
  "caption": "<verbatim caption>",
  "image_path": "figures/figure_6.png"
}
```

### Table

```json
{
  "id": "Table 1",
  "tags": ["O"],
  "type": "table",
  "pdf_pages": [2],
  "location": "p. 481, Methods, Table 1",
  "caption": "<verbatim caption>",
  "image_path": "tables/table_1.png"
}
```

## Extraction Rules

- Extract the smallest self-contained passage that preserves meaning;
  assign unique sequential text IDs (`T01`, `T02`, ...).
- Preserve original wording, spelling variants, numerical values,
  units, statistical symbols (`±`, `τ`, `χ²`, `−`, `≤`), and inline
  citations.
- Fix only PDF extraction artifacts (line-break hyphenation, ligatures
  such as `ﬁ`/`ﬂ`, broken column reading order) without paraphrasing.
- Use 1-based PDF page numbers in `pdf_pages` (e.g., `[2]`, or
  `[2, 3]` if a passage crosses a page break) and precise printed
  page / section / column / paragraph citations in `location`.
- Avoid redundant or overlapping annotations.
- Inspect figures and tables visually, including their captions.
- Crop relevant figures and tables as high-resolution PNGs (300 DPI).
- Preserve axes, legends, labels, error bars, headers, and table
  footnotes inside the cropped PNG; exclude surrounding body text and
  separately stored caption text.
- When splitting individual figure panels, set `id` to include the
  panel (e.g., `"Figure 2a"`), set `panel` (e.g., `"a"`), and name the
  file `figures/figure_<n><panel>.png` (e.g., `figure_2a.png`);
  otherwise set `panel` to `null` and use `figure_<n>.png`.
- Use valid JSON escaping and image paths relative to
  `annotations.json`.
- Do not add interpretations, summaries, or additional JSON fields.
- Treat cropped PNGs and verbatim excerpts as local verification
  materials; verify publisher license/copyright before publishing them
  in a public repository.

## Verification

Use Python and PyMuPDF (`fitz`) where appropriate. Visually inspect
rendered pages and cropped images.

1. Run a programmatic check matching each `original_text` against
   PyMuPDF-extracted PDF text (after normalizing whitespace,
   line-break hyphens, and ligatures) and fix any mismatches.
2. Check that every figure/table PNG renders at 300 DPI with no
   clipped axes, labels, legends, headers, or footnotes, and confirm
   every `image_path` resolves cleanly.
3. Validate UTF-8 JSON syntax, schema adherence, unique IDs,
   non-overlapping spans, annotation relevance, and source locations.

Save the results and report:
- total number of annotations and counts per HOCE tag,
- extracted figures and tables (noting any split panels),
- distinct experiments / sub-hypotheses identified in the paper,
- result of the programmatic verbatim-match check,
- any ambiguities, formatting issues, or unreadable values requiring
  human review.