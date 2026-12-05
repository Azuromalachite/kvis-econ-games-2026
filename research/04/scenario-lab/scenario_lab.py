"""Compare funding policies using the existing SaltRoad JavaScript model."""
import argparse
import csv
import hashlib
import html
import itertools
import json
from pathlib import Path
import shutil
import statistics
import subprocess

HERE = Path(__file__).resolve().parent
FIELDS = ("seed", "kit", "salt", "water2", "water3", "rest", "retries")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--game", type=Path, default=HERE.parent / "act-1")
    cli.add_argument("--out", type=Path, default=HERE)
    args = cli.parse_args()
    engine = args.game / "campaign.js"
    args.out.mkdir(parents=True, exist_ok=True)
    plan = HERE / "evaluation-plan.txt"
    exported_plan = args.out / plan.name
    if exported_plan.resolve() != plan.resolve():
        shutil.copyfile(plan, exported_plan)

    def invoke(cases):
        result = subprocess.run(
            ["node", str(HERE / "bridge.cjs"), str(engine)],
            input=json.dumps(cases), text=True, encoding="utf-8", capture_output=True,
            check=True,
        )
        return json.loads(result.stdout)

    seeds = invoke([])["seeds"]
    settings = itertools.product(seeds, ("plain", "trade"), range(3), (10, 12), (8, 10), (False, True), (0, 1))
    cases = [dict(zip(FIELDS, match), deal=deal) for match in settings for deal in ("independent", "pledged")]
    rows = invoke(cases)["rows"]
    assert len(rows) == len(cases) and all(row["cash_at_close"] >= 0 for row in rows)
    assert all(row["salt_sold"] == row["delivered"] and row["advance_due"] == 0
               for row in rows if row["outcome"] == "arrived")
    assert all(row["salt_sold"] == 0 for row in rows if row["outcome"] != "arrived")

    with (args.out / "expeditions.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)

    pairs = []
    for independent, pledged in zip(rows[::2], rows[1::2]):
        match = {field: independent[field] for field in FIELDS}
        assert all(pledged[field] == value for field, value in match.items())
        assert (independent["deal"], pledged["deal"]) == ("independent", "pledged")
        both = independent["outcome"] == pledged["outcome"] == "arrived"
        pairs.append(dict(match, independent_outcome=independent["outcome"],
                          pledged_outcome=pledged["outcome"],
                          independent_net=independent["net"], pledged_net=pledged["net"],
                          pledge_cash_difference=pledged["net"] - independent["net"] if both else None))
    with (args.out / "matched-pairs.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(pairs[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(pairs)

    def summarize(group):
        diff = [r["pledge_cash_difference"] for r in group if r["pledge_cash_difference"] is not None]
        only_i = sum(r["independent_outcome"] == "arrived" and r["pledged_outcome"] != "arrived" for r in group)
        only_p = sum(r["pledged_outcome"] == "arrived" and r["independent_outcome"] != "arrived" for r in group)
        return len(group), len(diff), only_i, only_p, sum(v < 0 for v in diff), sum(v == 0 for v in diff), sum(v > 0 for v in diff), statistics.mean(diff) if diff else None

    def cells(values):
        return "<tr>" + "".join(f"<td>{html.escape(str(v))}</td>" for v in values) + "</tr>"

    table = ""
    for seed in [*seeds, "All"]:
        counts = summarize([p for p in pairs if seed == "All" or p["seed"] == seed])
        table += cells((seed, *counts[:-1], "—" if counts[-1] is None else f"{counts[-1]:+.2f}"))

    eligible = summarize([p for p in pairs if p["salt"] >= 1])
    excluded = len(pairs) - eligible[0]
    outcomes = sorted({r["outcome"] for r in rows})
    totals = "".join(cells((label.replace("_", " "), *[sum(r["outcome"] == label and r["deal"] == deal for r in rows)
                      for deal in ("independent", "pledged")])) for label in outcomes)
    digest = hashlib.sha256(engine.read_bytes()).hexdigest()
    out = f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Salt-Road scenario lab</title><style>
body{{margin:0;background:#eee3cd;color:#29271f;font:17px/1.5 Georgia,serif}}main{{max-width:1030px;margin:auto;padding:24px}}h1{{line-height:1.1;font-size:clamp(2rem,6vw,3.7rem);margin:.2em 0}}h2{{margin-top:1.3em}}.table{{overflow:auto}}table{{border-collapse:collapse;background:#fff5e3;width:100%;margin-bottom:15px}}th,td{{padding:8px;border-bottom:1px solid #bba683;text-align:left}}th{{background:#31483e;color:white}}a{{color:#743d25}}code{{overflow-wrap:anywhere}}
</style><main><p>KVIS ECON GAMES · WEEK 4</p><h1>Salt-Road scenario lab</h1><p>Evidence status: exploratory model results.</p>
<p>{len(rows)} runs · {len(pairs)} matched pairs · {len(seeds)} built-in seeds</p>
<h2>Same decisions, different funding</h2><p>Cash comparisons use only pairs in which both caravans reached Walata. A positive difference favors the advance. Separate columns count one-sided arrivals.</p>
<div class="table"><table><thead><tr><th>Seed</th><th>Pairs</th><th>Both arrived</th><th>Only independent arrived</th><th>Only advance arrived</th><th>Independent wins</th><th>Ties</th><th>Advance wins</th><th>Mean difference</th></tr></thead><tbody>{table}</tbody></table></div>
<p><b>Compare strategies carrying at least one slab.</b> Across {eligible[0]} such pairs, {eligible[2]} reached Walata only when independent and {eligible[3]} reached Walata only with the advance. The other {excluded} pairs planned zero salt, which the contract rejects at departure.</p><h2>All outcomes</h2><div class="table"><table><thead><tr><th>Outcome</th><th>Independent</th><th>Advance</th></tr></thead><tbody>{totals}</tbody></table></div>
<p>At Walata the lab honors a promised sale and sells all remaining salt locally. It records whether buying out the promise was affordable. Earlier endings subtract the outstanding advance. Rows with a blocked initial load have no settled cash result. A blocked retry remains a distinct outcome.</p>
<p>The results cover the implemented scenarios and policy combinations. The counts do not estimate historical probabilities or actual player behavior.</p>
<p><a href="evaluation-plan.txt">Evaluation plan</a> · <a href="expeditions.csv">All expedition ledgers</a> · <a href="matched-pairs.csv">Matched comparisons</a></p>
<p>JavaScript model SHA-256 <code>{digest}</code></p></main></html>"""
    (args.out / "report.html").write_text(out, encoding="utf-8", newline="\n")
    print("seed | pairs | both arrived | only independent | only advance | independent wins | ties | advance wins | mean difference")
    for seed in [*seeds, "All"]:
        print(seed, summarize([p for p in pairs if seed == "All" or p["seed"] == seed]))
    print("Report:", args.out / "report.html")


if __name__ == "__main__":
    main()
