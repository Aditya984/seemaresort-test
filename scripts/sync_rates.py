"""Fetch room rates (CSV: id,name,ap,room) and write data/rates.json.
Any problem stops the run, so the site keeps its last good prices."""
import csv, io, json, os, sys, urllib.request
from pathlib import Path

OUT = Path("data/rates.json")


def fail(msg):
    sys.exit(f"Rate sync stopped: {msg}")


def parse(text, old):
    rows = csv.DictReader(io.StringIO(text))
    if not {"id", "ap", "room"} <= set(rows.fieldnames or []):
        fail("sheet needs the columns id, name, ap, room")
    new = {}
    for row in rows:
        rid = (row["id"] or "").strip()
        if not rid:
            continue
        if rid in new:
            fail(f"duplicate id {rid}")
        prices = {}
        for key in ("ap", "room"):
            raw = (row[key] or "").replace(",", "").replace("₹", "").strip()
            if not raw:
                continue
            if not raw.isdecimal() or not 500 <= int(raw) <= 100000:
                fail(f"bad price for {rid} ({key}): {raw!r}")
            prices[key] = int(raw)
        new[rid] = prices
    for rid, prices in old.items():
        missing = set(prices) - set(new.get(rid, {}))
        if missing:
            fail(f"{rid} lost price(s): {', '.join(sorted(missing))}")
    return new


def main():
    url = os.environ.get("RATES_CSV_URL")
    if not url:
        fail("RATES_CSV_URL is not set")
    with urllib.request.urlopen(url, timeout=30) as res:
        text = res.read().decode("utf-8-sig")
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    new = parse(text, old)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(new, indent=2) + "\n")
    print(f"{len(new)} rooms synced")


if __name__ == "__main__":
    main()
