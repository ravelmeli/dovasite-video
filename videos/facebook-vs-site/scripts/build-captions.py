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
    if w == "Dova" and nxt == "site":
        out.append({"w": "Dovasite", "s": t["s"], "e": toks[i + 1]["e"]}); i += 2; continue
    if w.startswith("francs") and nxt == "CFA.":
        out.append({"w": "FCFA.", "s": t["s"], "e": toks[i + 1]["e"]}); i += 2; continue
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
WEAK = {"au", "de", "d'une", "le", "la", "les", "un", "une", "pour", "dans", "sur", "à", "ta", "tes",
        "ton", "qu'une", "des", "et", "il", "c'est", "avec", "ou", "mais", "vers", "en", "Si", "Avant"}

def cost(pieces):
    c = 0
    for pc in pieces:
        txt = " ".join(x["w"] for x in pc)
        c += max(0, len(txt) - 30) * 3 + max(0, len(pc) - 5) * 10
        if pc[-1]["w"] in WEAK and pc is not pieces[-1]:
            c += 25
        if txt.count("«") != txt.count("»"):  # never split a quotation
            c += 60
    lens = [len(" ".join(x["w"] for x in pc)) for pc in pieces]
    return c + (max(lens) - min(lens)) * 0.3

def best_split(ph):
    n = len(ph)
    length = len(" ".join(x["w"] for x in ph))
    if n <= 5 and length <= 30:
        return [ph]
    best = None
    for k in range(1, n):
        cand = [ph[:k], ph[k:]]
        sub = cand
        c = cost(cand)
        if best is None or c < best[0]:
            best = (c, cand)
        for j in range(k + 1, n):
            cand3 = [ph[:k], ph[k:j], ph[j:]]
            c3 = cost(cand3) + 8  # prefer fewer pieces
            if c3 < best[0]:
                best = (c3, cand3)
    return best[1]

chunks = []
for ph in phrases:
    for piece in best_split(ph):
        chunks.append({"s": piece[0]["s"], "e": piece[-1]["e"], "words": piece})
json.dump(chunks, open(root / "src" / "captions.json", "w"), ensure_ascii=False, indent=1)
print(len(chunks), "chunks")
for c in chunks:
    print(f'{c["s"]:6.2f}-{c["e"]:6.2f}  ' + " ".join(x["w"] for x in c["words"]))
