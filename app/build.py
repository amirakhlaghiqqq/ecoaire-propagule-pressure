"""Bundle the interactive comparison app and its selected evidence for offline use."""

import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
EXTRACTED = ROOT.parent / "extracted"
ROW_TAGS = {
    "hypothesis": {"H"},
    "pressure": {"O"},
    "success": {"O"},
    "context": {"C"},
    "evidence": {"E"},
}
ROWS = set(ROW_TAGS)


def attach_sources(study: dict) -> int:
    directory = EXTRACTED / study["folder"]
    records = json.loads((directory / "annotations.json").read_text(encoding="utf-8"))
    by_id = {record["id"]: record for record in records}
    if len(records) != len(by_id) or set(study["cells"]) != ROWS:
        raise ValueError(f"Check record IDs and comparison rows in {directory}")
    used = set()
    count = 0
    for row_key, cell in study["cells"].items():
        if not cell["sources"]:
            raise ValueError(f"Missing sources for {cell['body']}")
        expected_tags = ROW_TAGS[row_key]
        for source in cell["sources"]:
            for record_id, passage, *highlights in source.get("quotes", []):
                record = by_id[record_id]
                if not (set(record["tags"]) & expected_tags):
                    raise ValueError(
                        f"{directory.name} {row_key}: {record_id} has tags {record['tags']}, "
                        f"expected one of {sorted(expected_tags)}"
                    )
                original = record["original_text"]
                if not passage or passage not in original:
                    raise ValueError(f"{directory.name} {record_id} does not match: {passage}")
                offset = 0
                for phrase in highlights:
                    start = passage.find(phrase, offset)
                    if not phrase or start < 0:
                        raise ValueError(f"{directory.name} {record_id}: missing or out-of-order highlight {phrase!r}")
                    offset = start + len(phrase)
                used.add(record_id)
                count += 1
            if "graphic" in source:
                graphic_id = source["graphic"]
                if not (set(by_id[graphic_id]["tags"]) & expected_tags):
                    raise ValueError(
                        f"{directory.name} {row_key}: {graphic_id} has tags {by_id[graphic_id]['tags']}, "
                        f"expected one of {sorted(expected_tags)}"
                    )
                used.add(graphic_id)

    # Keep one copy of each exhibit, even if several cells point to it.
    study["refs"] = {}
    for record_id in sorted(used):
        record = by_id[record_id]
        ref = {"location": record["location"], "pages": record["pdf_pages"]}
        if record["type"] in ("figure", "table"):
            png = (directory / record["image_path"]).read_bytes()
            if not png.startswith(b"\x89PNG\r\n\x1a\n"):
                raise ValueError(f"Expected a PNG for {record_id} in {directory}")
            ref["src"] = "data:image/png;base64," + base64.b64encode(png).decode("ascii")
            ref["caption"] = record["caption"]
        study["refs"][record_id] = ref
    return count


def main() -> None:
    data = json.loads((SRC / "comparison.json").read_text(encoding="utf-8"))
    count = sum(attach_sources(study) for study in data["studies"].values())
    html = (SRC / "layout.html").read_text(encoding="utf-8")
    for filename in ["specimens.svg", "app.css", "app.js", "story.html", "story.css", "story.js"]:
        html = html.replace(f"{{{{{filename}}}}}", (SRC / filename).read_text(encoding="utf-8"))
    for study_id, row in re.findall(r'data-source="([^":]+):([^"]+)"', html):
        if study_id not in data["studies"] or row not in data["studies"][study_id]["cells"]:
            raise ValueError(f"Unknown story source {study_id}:{row}")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    html = html.replace("{{comparison.json}}", payload)
    for asset, mime in [
        ("hero-fish.png", "image/png"),
        ("drake-plate.jpg", "image/jpeg"),
        ("duggan-plate.jpg", "image/jpeg"),
        ("chadwell-plate.jpg", "image/jpeg"),
    ]:
        encoded = base64.b64encode((SRC / asset).read_bytes()).decode("ascii")
        html = html.replace(f"{{{{{asset}}}}}", f"data:{mime};base64,{encoded}")
    (ROOT / "index.html").write_text(html, encoding="utf-8")
    print(f"Built app/index.html with {count} matching passages.")


if __name__ == "__main__":
    main()
