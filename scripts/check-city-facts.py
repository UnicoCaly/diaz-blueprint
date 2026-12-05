#!/usr/bin/env python3
"""Check a city's recorded facts against their sources.

    python3 scripts/check-city-facts.py <folder of *.facts.json> [slug ...]

Each entry in <slug>.facts.json has a `url` and a `quote` copied from that page. This fetches
every address once, turns the page or PDF into plain text, and looks for the quote. It writes
<slug>.check.json beside each facts file and prints a summary. A quote that is "found" proves
the words are on the source today; it does not prove the page says what the claim says, so a
person still reads the claims.

A site that refuses automated requests is listed as "refused": open those pages in a
browser and check the quotes by eye. Needs curl and pdftotext.
"""
import html
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

# Requests go out as plain curl, under curl's own client name. A site that refuses that is
# reported as "refused" and left for a person to open in a browser; this script never pretends
# to be one and never sends a browser's name or headers.
_cache = {}


def norm(s):
    s = html.unescape(s)
    for a, b in (("’", "'"), ("‘", "'"), ("“", '"'), ("”", '"'), ("–", "-"), ("—", "-"),
                 (" ", " "), ("­", ""), ("‑", "-"), ("ﬁ", "fi"), ("ﬂ", "fl")):
        s = s.replace(a, b)
    return re.sub(r"\s+", " ", s).strip().lower()


def loose(s):
    """Letters and digits only, for sources whose spacing or punctuation is broken (PDF text)."""
    return re.sub(r"[^a-z0-9]+", "", norm(s))


def fetch(url):
    if url in _cache:
        return _cache[url]
    with tempfile.NamedTemporaryFile(delete=False) as f:
        path = f.name
    p = subprocess.run(["curl", "-sL", "--compressed", "--max-time", "60", "-o", path, "-w", "%{http_code} %{content_type}", url],
                       capture_output=True, text=True)
    status, _, ctype = p.stdout.partition(" ")
    raw = Path(path).read_bytes()
    if raw[:5] == b"%PDF-" or "pdf" in ctype.lower():
        # Twice: in reading order, and with the page layout kept, so a table row stays one line.
        text = "\n".join(subprocess.run(["pdftotext", "-q", *mode, path, "-"], capture_output=True, text=True, errors="replace").stdout
                         for mode in ([], ["-layout"]))
        kind = "pdf"
    else:
        body = raw.decode("utf-8", errors="replace")
        body = re.sub(r"(?is)<(script|style|noscript)\b.*?</\1>", " ", body)
        text = re.sub(r"(?s)<[^>]+>", " ", body)
        kind = "html"
    _cache[url] = (status, kind, len(raw), text)
    return _cache[url]


def check(entry):
    url, quote = entry.get("url", ""), entry.get("quote", "")
    if not url.startswith("https://"):
        return {"result": "bad address", "status": "", "kind": ""}
    status, kind, size, text = fetch(url)
    out = {"status": status, "kind": kind, "bytes": size}
    if status in ("401", "403", "429"):
        return {**out, "result": "refused (open in a browser)"}
    if status != "200":
        return {**out, "result": "fetch failed"}
    if not quote.strip():
        return {**out, "result": "no quote"}
    if norm(quote) in norm(text):
        return {**out, "result": "found"}
    if len(loose(quote)) >= 30 and loose(quote) in loose(text):
        return {**out, "result": "found (spacing differs)"}
    words = norm(quote).split()
    grams = [" ".join(words[i:i + 5]) for i in range(max(1, len(words) - 4))]
    hit = sum(g in norm(text) for g in grams)
    return {**out, "result": "not found", "overlap": round(hit / len(grams), 2), "text_chars": len(text)}


def main():
    folder = Path(sys.argv[1])
    slugs = sys.argv[2:] or sorted(p.name[:-len(".facts.json")] for p in folder.glob("*.facts.json"))
    total = {}
    for slug in slugs:
        facts = json.loads((folder / f"{slug}.facts.json").read_text())
        results = [{**e, **check(e)} for e in facts]
        (folder / f"{slug}.check.json").write_text(json.dumps(results, indent=1, ensure_ascii=False))
        counts = {}
        for r in results:
            counts[r["result"]] = counts.get(r["result"], 0) + 1
        total[slug] = counts
        print(f"\n{slug}: {len(results)} facts  " + "  ".join(f"{k}: {v}" for k, v in sorted(counts.items())))
        for r in results:
            if not r["result"].startswith("found"):
                extra = f" overlap {r['overlap']}" if "overlap" in r else ""
                print(f"  - {r['result']}{extra} [{r.get('status')} {r.get('kind')}] {r.get('where')}: {str(r.get('claim', ''))[:90]}\n      {r.get('url')}")
    print("\n" + json.dumps(total))


if __name__ == "__main__":
    main()
