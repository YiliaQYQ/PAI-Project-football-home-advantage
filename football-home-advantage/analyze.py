"""Reproduce the football home-advantage analysis and write the site's data file.

Usage: python3 -I analyze.py <data_dir> <out_json>
"""
import json, math, random, sys, os

data_dir, out_path = sys.argv[1], sys.argv[2]
SEASONS = ["2017-18", "2018-19", "2019-20", "2020-21"]
LEAGUES = {"en.1": "Premier League", "de.1": "Bundesliga", "es.1": "La Liga",
           "it.1": "Serie A", "fr.1": "Ligue 1"}
TRAIN = ["en.1", "de.1", "es.1", "it.1"]
TEST = "fr.1"
FANS_END, EMPTY_START = "2020-02-22", "2020-05-01"


def load(league):
    rows = []
    for s in SEASONS:
        d = json.load(open(os.path.join(data_dir, f"{s}-{league}.json")))
        for m in d["matches"]:
            sc = m.get("score", {}).get("ft")
            if not sc:
                continue
            date = m["date"]
            if date <= FANS_END:
                g = "fans"
            elif date >= EMPTY_START:
                g = "empty"
            else:
                continue
            h, a = sc
            res = "W" if h > a else ("D" if h == a else "L")
            rows.append((g, res))
    return rows


def summarize(rows):
    out = {}
    for g in ("fans", "empty"):
        r = [x[1] for x in rows if x[0] == g]
        n = len(r)
        w, d, l = r.count("W"), r.count("D"), r.count("L")
        p = w / n
        se = math.sqrt(p * (1 - p) / n)
        out[g] = dict(n=n, wins=w, draws=d, losses=l, rate=p,
                      lo=p - 1.96 * se, hi=p + 1.96 * se)
    f, e = out["fans"], out["empty"]
    gap = f["rate"] - e["rate"]
    se = math.sqrt(f["rate"] * (1 - f["rate"]) / f["n"] + e["rate"] * (1 - e["rate"]) / e["n"])
    out["gap"] = dict(gap=gap, lo=gap - 1.96 * se, hi=gap + 1.96 * se)
    return out


per = {lg: load(lg) for lg in LEAGUES}
train_rows = [r for lg in TRAIN for r in per[lg]]
result = {"leagues": [], "train": summarize(train_rows), "test": summarize(per[TEST])}
for lg, name in LEAGUES.items():
    s = summarize(per[lg])
    s.update(code=lg, name=name, role="test" if lg == TEST else "train")
    result["leagues"].append(s)

# Shuffle simulation on the training set
random.seed(1)
labels = [g for g, _ in train_rows]
wins = [1 if r == "W" else 0 for _, r in train_rows]
obs = result["train"]["gap"]["gap"]
nf = labels.count("fans")
N, extreme = 20000, 0
idx = list(range(len(wins)))
for _ in range(N):
    random.shuffle(idx)
    wf = sum(wins[i] for i in idx[:nf])
    we = sum(wins) - wf
    if wf / nf - we / (len(wins) - nf) >= obs:
        extreme += 1
result["shuffle"] = dict(n=N, extreme=extreme, p=extreme / N, observed_gap=obs)

# Test-set scores (log10 likelihood), parameters from training set only
t1, t2 = result["train"]["fans"]["rate"], result["train"]["empty"]["rate"]
t0 = sum(wins) / len(wins)
def score(rows, pf, pe):
    s = 0.0
    for g, r in rows:
        p = pf if g == "fans" else pe
        s += math.log10(p if r == "W" else 1 - p)
    return s
result["test_scores"] = dict(two_param=score(per[TEST], t1, t2),
                             one_param=score(per[TEST], t0, t0),
                             theta1=t1, theta2=t2, theta0=t0)
result["n_total"] = sum(len(v) for v in per.values())

json.dump(result, open(out_path, "w"), indent=1)
tr, te = result["train"], result["test"]
print("train fans", tr["fans"]["wins"], tr["fans"]["n"], round(tr["fans"]["rate"]*100, 1),
      "empty", tr["empty"]["wins"], tr["empty"]["n"], round(tr["empty"]["rate"]*100, 1),
      "gap", round(tr["gap"]["gap"]*100, 1), round(tr["gap"]["lo"]*100, 1), round(tr["gap"]["hi"]*100, 1))
print("test fans", te["fans"]["wins"], te["fans"]["n"], "empty", te["empty"]["wins"], te["empty"]["n"],
      "gap", round(te["gap"]["gap"]*100, 1), round(te["gap"]["lo"]*100, 1), round(te["gap"]["hi"]*100, 1))
for L in result["leagues"]:
    print(L["code"], round(L["gap"]["gap"]*100, 1))
print("empty losses rate", tr["empty"]["losses"]/tr["empty"]["n"])
print("shuffle p", result["shuffle"]["p"])
print("scores", result["test_scores"])
print("total", result["n_total"])
