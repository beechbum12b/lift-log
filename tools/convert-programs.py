#!/usr/bin/env python3
"""Turn the Lift Log program workbook into Lift Log program JSON.

Reads one row per exercise and writes one JSON file per program, in the
shape app.js already consumes. Run with --audit to check the parse against
the workbook's own Sets column without writing anything.

Two ways out, and which one to use is a question about the program, not
about the code. This repo is public, so anything injected into
programs.js is published.

  --inject   rewrites the generated SHEET block in programs.js, making the
             programs part of the app. For programs that are yours.
  --out      writes one JSON file per program, importable in Settings and
             never committed (programs-out/ is gitignored). For anything
             bought or otherwise not yours to publish.

--audit parses every row and checks the result against the workbook's own
Sets column without writing anything. Run it after editing the workbook.

Usage:
  python3 tools/convert-programs.py Lift_Log.xlsx --audit
  python3 tools/convert-programs.py Lift_Log.xlsx --inject programs.js
  python3 tools/convert-programs.py Lift_Log.xlsx --out ./programs-out \
      --combined ./programs-out/all-programs.json
"""
import argparse, json, re, sys, collections, unicodedata

RM = {"back squat max": "squat", "bench max": "bench", "deadlift max": "dead"}

# Keyed by the workbook's Program column: (id, short, display name).
# The app shows blurb followed by its own "N weeks.", and uses `short` in the
# header and toasts, so these keep both readable. Edit freely, EXCEPT the id:
# sessions store it as `program`, and History and PRs group on it, so changing
# an id orphans everything already logged against that program.
OVERRIDE = {
    "Fit Chic":                     ("fitchic",     "ChingFit",       "ChingFit"),
    "Hypertrophy":                  ("hypertrophy", "Hypertrophy",    "Hypertrophy"),
    "Hypertrophy (not) 4 the Weak": ("not4theweak", "Not 4 the Weak", "Hypertrophy (not) 4 the Weak"),
    "Gunz":                         ("gunz",        "Gunz",           "Gunz"),
    "Plump City":                   ("plumpcity",   "Plump City",     "Plump City"),
}
SEG = re.compile(r"\s*\|\s*")

def slug(s):
    s = unicodedata.normalize("NFKD", str(s)).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-z0-9]+", "", s.lower())
    return s or "program"

def parse_segment(seg):
    """One '  |  '-separated chunk -> a list of set rows."""
    t = " ".join(str(seg).split())
    if not t:
        return []

    # "5 @ 60%, 70%, 75%"  /  "5+ @ 80%"  /  "10 @ 62.5%"
    m = re.match(r"^(\d+\+?(?:-\d+)?)\s*@\s*(.+)$", t)
    if m:
        reps, tail = m.group(1), m.group(2)
        pcts = re.findall(r"(\d+(?:\.\d+)?)\s*%", tail)
        if pcts and re.fullmatch(r"[\d\.%,\s]+", tail):
            return [{"k": "x", "r": reps, "pct": float(p)} for p in pcts]
        return []

    # The workbook is consistent about spacing around the x, and its own Sets
    # column proves it: "5 x 20 steps" counts as 5, "3x40 yds" counts as 1.
    # Spaced means N sets of the rest; unspaced is one block written compactly.
    m = re.match(r"^(\d+)\s+[xX]\s+(.+)$", t)
    if m:
        n, reps = int(m.group(1)), m.group(2).strip()
        return [{"k": "x", "r": reps} for _ in range(n)]
    m = re.match(r"^(\d+)[xX](\d+)$", t)          # "10x10" with no spaces, still numeric
    if m:
        return [{"k": "x", "r": m.group(2)} for _ in range(int(m.group(1)))]
    if re.match(r"^\d+[xX]\S", t):                # "3x40 yds": one measured block
        return [{"k": "x", "r": t}]

    # bare "10", "200", "2-5"
    if re.fullmatch(r"\d+(-\d+)?\+?", t):
        return [{"k": "x", "r": t}]

    # "AMRAP", "to failure", anything else free-text
    return [{"k": "x", "r": t}]

def parse_prescription(p):
    out = []
    for seg in SEG.split(str(p or "").strip()):
        out.extend(parse_segment(seg))
    return out

def read_rows(path):
    import openpyxl
    ws = openpyxl.load_workbook(path, data_only=True)["Sheet1"]
    hdr = [ws.cell(1, c).value for c in range(1, ws.max_column + 1)]
    rows = []
    for r in range(2, ws.max_row + 1):
        d = {hdr[c - 1]: ws.cell(r, c).value for c in range(1, ws.max_column + 1)}
        if d.get("Program") is None:
            continue
        d["_row"] = r
        rows.append(d)
    return rows

def txt(v):
    return "" if v is None else " ".join(str(v).split())

def build(rows):
    progs = collections.OrderedDict()
    for d in rows:
        progs.setdefault(txt(d["Program"]), []).append(d)

    out, notes = [], []
    for pname, rs in progs.items():
        weeks = collections.OrderedDict()
        for d in rs:
            weeks.setdefault(int(d["Week"]), collections.OrderedDict()) \
                 .setdefault(int(d["Day"]), []).append(d)

        wk_out = []
        for wno in sorted(weeks):
            day_out = []
            for dno in sorted(weeks[wno]):
                drows = weeks[wno][dno]
                ex = []
                for d in drows:
                    name = txt(d["Exercise"])
                    sets = parse_prescription(d["Prescription"])
                    if not name or not sets:
                        notes.append("row %d: skipped, no name or no sets (%r)" % (d["_row"], txt(d["Prescription"])))
                        continue
                    basis = RM.get(txt(d["% Basis"]).lower(), "")
                    all_pct = all(s.get("pct") for s in sets)
                    e = {"n": name, "sets": sets}
                    if basis and all_pct:
                        e["main"] = True
                        e["rm"] = basis
                    elif basis:
                        # percentages on only some sets: app.js would render NaN
                        # for the rest, so keep it off the max and show the plan.
                        e["note"] = "Plan: " + txt(d["Prescription"])
                        notes.append("row %d: %s has a %% basis but not every set carries a %%; left off the max"
                                     % (d["_row"], name))
                    if txt(d["Superset"]):
                        e["ss"] = txt(d["Superset"])
                    ex.append(e)
                day_out.append({"title": txt(d["Day Label"]) or ("Day %d" % dno),
                                "sub": "", "ex": ex})
            wk_out.append({"name": "Week %d" % wno, "focus": "", "days": day_out})

        ndays = len(wk_out[0]["days"]) if wk_out else 0
        pid, pshort, pname_out = OVERRIDE.get(pname, (slug(pname), pname, pname))
        labels = [d["title"] for d in wk_out[0]["days"]] if wk_out else []
        named = [l for l in labels if not re.fullmatch(r"Day \d+", l)]
        blurb = (", ".join(named) + ".") if named else ("%d days a week." % ndays)
        out.append({
            "id": pid,
            "name": pname_out,
            "short": pshort,
            "blurb": blurb,
            "weeks": wk_out,
        })
    return out, notes

def audit(rows):
    bad_count, unparsed, pct_no_basis, basis_partial = [], [], [], []
    for d in rows:
        sets = parse_prescription(d["Prescription"])
        declared = d.get("Sets")
        if not sets:
            unparsed.append((d["_row"], txt(d["Prescription"])))
            continue
        if isinstance(declared, (int, float)) and int(declared) != len(sets):
            bad_count.append((d["_row"], txt(d["Exercise"]), txt(d["Prescription"]), int(declared), len(sets)))
        has_pct = any(s.get("pct") for s in sets)
        basis = txt(d["% Basis"])
        if has_pct and not basis:
            pct_no_basis.append((d["_row"], txt(d["Prescription"])))
        if basis and has_pct and not all(s.get("pct") for s in sets):
            basis_partial.append((d["_row"], txt(d["Exercise"]), txt(d["Prescription"])))
        if basis and not has_pct:
            basis_partial.append((d["_row"], txt(d["Exercise"]), "basis but no % at all: " + txt(d["Prescription"])))
    return bad_count, unparsed, pct_no_basis, basis_partial

def js_string(v):
    return json.dumps(str(v), ensure_ascii=False)

def emit_sheet(rows):
    """The SHEET literal for programs.js: the workbook's own notation, unparsed.
    programs.js parses it with pres() at load, so there is one parser, in JS."""
    progs = collections.OrderedDict()
    for d in rows:
        progs.setdefault(txt(d["Program"]), []).append(d)
    out = ["var SHEET = ["]
    for pname, rs in progs.items():
        weeks = collections.OrderedDict()
        for d in rs:
            weeks.setdefault(int(d["Week"]), collections.OrderedDict()) \
                 .setdefault(int(d["Day"]), []).append(d)
        pid, pshort, pname_out = OVERRIDE.get(pname, (slug(pname), pname, pname))
        first = weeks[sorted(weeks)[0]]
        labels = [txt(first[k][0]["Day Label"]) for k in sorted(first)]
        named = [l for l in labels if not re.fullmatch(r"Day \d+", l)]
        blurb = (", ".join(named) + ".") if named else ("%d days a week." % len(labels))
        out.append("{id:%s,name:%s,short:%s,blurb:%s,w:[" %
                   (js_string(pid), js_string(pname_out), js_string(pshort), js_string(blurb)))
        for wno in sorted(weeks):
            out.append(" [")
            for dno in sorted(weeks[wno]):
                drows = weeks[wno][dno]
                out.append("  {t:%s,x:[" % js_string(txt(drows[0]["Day Label"]) or ("Day %d" % dno)))
                for d in drows:
                    out.append("   [%s,%s,%s,%s]," % (
                        js_string(txt(d["Exercise"])),
                        js_string(txt(d["Prescription"])),
                        js_string(RM.get(txt(d["% Basis"]).lower(), "")),
                        js_string(txt(d["Superset"]))))
                out.append("  ]},")
            out.append(" ],")
        out.append("]},")
    out.append("];")
    return "\n".join(out)

BEGIN = "/* BEGIN generated from Lift_Log.xlsx */"
END = "/* END generated from Lift_Log.xlsx */"

def inject(path, rows):
    src = open(path, encoding="utf-8").read()
    i, j = src.find(BEGIN), src.find(END)
    if i < 0 or j < 0:
        sys.exit("markers not found in %s" % path)
    new = src[:i] + BEGIN + "\n" + emit_sheet(rows) + "\n" + src[j:]
    open(path, "w", encoding="utf-8").write(new)
    print("injected SHEET into %s (%d bytes)" % (path, len(new)))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("xlsx")
    ap.add_argument("--out")
    ap.add_argument("--audit", action="store_true")
    ap.add_argument("--combined", help="also write all programs into one importable file")
    ap.add_argument("--inject", help="rewrite the generated SHEET block inside programs.js")
    a = ap.parse_args()
    rows = read_rows(a.xlsx)
    print("rows read: %d" % len(rows))

    bad, unp, pnb, bp = audit(rows)
    print("\nAUDIT")
    print("  unparseable prescriptions      : %d" % len(unp))
    for r, p in unp[:15]: print("     row %d  %r" % (r, p))
    print("  set count != Sets column       : %d" % len(bad))
    for r, n, p, dec, got in bad[:25]: print("     row %-4d %-34s %-46r sheet=%s parsed=%s" % (r, n[:34], p[:46], dec, got))
    print("  %% in prescription, no basis    : %d" % len(pnb))
    for r, p in pnb[:15]: print("     row %d  %r" % (r, p))
    print("  basis but not every set has %%  : %d" % len(bp))
    for r, n, p in bp[:15]: print("     row %d  %s  %r" % (r, n, p))

    if a.inject:
        inject(a.inject, rows)

    progs, notes = build(rows)
    print("\nBUILD")
    for p in progs:
        nex = sum(len(d["ex"]) for w in p["weeks"] for d in w["days"])
        nsets = sum(len(e["sets"]) for w in p["weeks"] for d in w["days"] for e in d["ex"])
        nmain = sum(1 for w in p["weeks"] for d in w["days"] for e in d["ex"] if e.get("main"))
        print("  %-28s id=%-22s weeks=%d exercises=%-4d sets=%-5d main=%d"
              % (p["name"], p["id"], len(p["weeks"]), nex, nsets, nmain))
    if notes:
        print("\nNOTES (%d)" % len(notes))
        for n in notes[:20]: print("  " + n)

    if a.out and not a.audit:
        import os
        os.makedirs(a.out, exist_ok=True)
        for p in progs:
            fn = os.path.join(a.out, "%s.json" % p["id"])
            with open(fn, "w") as f:
                json.dump({"app": "lift-log", "kind": "program", "version": 1, "program": p}, f, indent=1)
            print("wrote %s" % fn)
        if a.combined:
            with open(a.combined, "w") as f:
                json.dump({"app": "lift-log", "kind": "program", "version": 1, "programs": progs}, f, indent=1)
            print("wrote %s (all %d)" % (a.combined, len(progs)))

if __name__ == "__main__":
    main()
