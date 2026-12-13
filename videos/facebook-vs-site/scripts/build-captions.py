"""Build src/captions.json from Whisper word timings (audio/mots.json).

Whisper text is corrected to the approved script (spelling, place names,
numbers), then grouped into short on-screen chunks.
Usage: python3 scripts/build-captions.py
"""
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
words = json.load(open(root / "audio" / "mots.json"))

# 1) join elided tokens ("d" + "'entreprises") and thousands ("10" + "000")
toks = []
for w in words:
    t = w["w"]
    if toks and t.startswith("'"):
        toks[-1]["w"] += t
        toks[-1]["e"] = w["e"]
    elif toks and re.fullmatch(r"000[.,?]?", t) and re.fullmatch(r"\d+", toks[-1]["w"]):
        toks[-1]["w"] += " " + t
        toks[-1]["e"] = w["e"]
    else:
        toks.append(dict(w))

# 2) corrections to match the approved script
fix = {"tout": "tous", "Cameroon": "Cameroun", "email": "e-mail"}
out = []
i = 0
while i < len(toks):
    t = toks[i]
    w = fix.get(t["w"], t["w"])
    nxt = toks[i + 1]["w"] if i + 1 < len(toks) else ""
    if re.fullmatch(r"[1-4]\.", w):          # "1." "2." … : spoken list numbers, shown by the section label
        i += 1; continue
    if w == "Dova" and nxt == "site":
        out.append({"w": "Dovasite", "s": t["s"], "e": toks[i + 1]["e"]}); i += 2; continue
    if w.startswith("francs") and nxt == "CFA.":
        out.append({"w": "FCFA.", "s": t["s"], "e": toks[i + 1]["e"]}); i += 2; continue
    if w == "francs,":
        w = "FCFA,"
    if w == "restaurant":
        w = "« restaurant"
    if w == "Aqours":
        w = "Akwa »"
    if w == "vérifie":
        w = "vérifie."
    if w == "un" and nxt == "site," and out and out[-1]["w"] == "vérifie.":
        w = "Un"
    if w == "attirer":
        w = "attirer."
    if w == "ton" and nxt == "site" and out and out[-1]["w"] == "attirer.":
        w = "Ton"
    if w == "site" and out and out[-1]["w"] == "Écris":
        w = "« SITE »"
    if w == "650":
        w = "6 50"
    if w == "77":   # the medium model hears 67 (correct); small model misheard
        w = "67"
    out.append({"w": w, "s": t["s"], "e": t["e"]})
    i += 1

# 3) chunking: phrases end at punctuation; long phrases are split into
#    balanced pieces of at most 4 words / ~24 chars (no one-word orphans)
merged = []
for w in out:
    if merged and re.fullmatch(r"[?!.,…:]", w["w"]):
        merged[-1]["w"] += "\u00a0" + w["w"]; merged[-1]["e"] = w["e"]
    else:
        merged.append(w)
phrases, cur = [], []
for w in merged:
    cur.append(w)
    if re.search(r"[.,?!…:»]$", w["w"]) and not w["w"].endswith("«"):
        if not w["w"].endswith("Akwa\u00a0»"):
            phrases.append(cur); cur = []
if cur: phrases.append(cur)
chunks = []
for ph in phrases:
    n = len(ph)
    length = len(" ".join(x["w"] for x in ph))
    parts = max(1, -(-n // 5), -(-length // 30))
    parts = min(parts, n)
    size = -(-n // parts)
    # balanced split
    k = 0
    for p_ in range(parts):
        take = round((n - k) / (parts - p_))
        piece = ph[k:k + take]; k += take
        if piece:
            chunks.append({"s": piece[0]["s"], "e": piece[-1]["e"], "words": piece})
json.dump(chunks, open(root / "src" / "captions.json", "w"), ensure_ascii=False, indent=1)
print(len(chunks), "chunks")
for c in chunks:
    print(f'{c["s"]:6.2f}-{c["e"]:6.2f}  ' + " ".join(x["w"] for x in c["words"]))
