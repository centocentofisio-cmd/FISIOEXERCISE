"""Genera lib/<id>/<n>.jpg, immagini-libere.js e CREDITI-IMMAGINI.md da sorgenti.json.
Uso (dalla cartella del progetto):  python3 tools/immagini-libere/build.py <cartella-originali>
Gli originali stanno in /mnt/project-files/immagini-libere/originali (cartella condivisa del progetto).
Ogni immagine viene ritagliata (crop in pixel dell'originale) e messa su fondo bianco in proporzione 3:2, max 900x600."""
import json, os, sys
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/immagini-libere/originali"
data = json.load(open(os.path.join(os.path.dirname(__file__), "sorgenti.json"), encoding="utf8"))
W, H = 900, 600
out = {}
for e in data["esercizi"]:
    c = data["crediti"][e["cr"]]
    files = []
    d = os.path.join(ROOT, "lib", e["id"]); os.makedirs(d, exist_ok=True)
    for i, s in enumerate(e["img"]):
        im = Image.open(os.path.join(SRC, s["f"])).convert("RGBA")
        bg = Image.new("RGBA", im.size, "white"); bg.alpha_composite(im); im = bg.convert("RGB")
        if s.get("crop"): im = im.crop(tuple(s["crop"]))
        for m in s.get("mask", []):
            from PIL import ImageDraw
            ImageDraw.Draw(im).rectangle(m, fill="white")
        if s.get("flip"): im = im.transpose(Image.FLIP_LEFT_RIGHT)
        r = min((W - 20) / im.width, (H - 20) / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        can = Image.new("RGB", (W, H), "white"); can.paste(im, ((W - im.width) // 2, (H - im.height) // 2))
        p = f"lib/{e['id']}/{i}.jpg"; can.save(os.path.join(ROOT, p), quality=82, optimize=True); files.append(p)
    out[e["id"]] = {"f": files, "c": {"autore": c["autore"], "licenza": c["licenza"], "fonte": c["fonte"], "url": c["url"], **({"mod": "ritagliata"} if any(s.get("crop") for s in e["img"]) and "SA" in c["licenza"] else {})}}
js = "/* Immagini con licenza libera per gli esercizi senza foto free-exercise-db.\n   Generato da tools/immagini-libere/build.py (non modificare a mano). Crediti completi in CREDITI-IMMAGINI.md */\nwindow.IMMAGINI_LIBERE = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n"
open(os.path.join(ROOT, "immagini-libere.js"), "w", encoding="utf8").write(js)
nomi = {}
md = ["# Crediti immagini", "", "Immagini con licenza che consente il riuso anche commerciale. Le foto free-exercise-db (cartella img/) sono Unlicense (pubblico dominio); i disegni in ill/ sono originali FISIOEXERCISE.", "", "Le immagini in lib/ sono ritagliate e messe su fondo bianco 3:2. Per le CC BY-SA la versione modificata resta CC BY-SA.", "", "| Esercizio (id) | Corrispondenza | Autore | Licenza | Fonte |", "|---|---|---|---|---|"]
for e in data["esercizi"]:
    c = data["crediti"][e["cr"]]
    md.append(f"| {e['id']} | {e.get('match','esatta')} | {c['autore']} | [{c['licenza']}]({c['licurl']}) | [{c['fonte']}]({c['url']}) |")
open(os.path.join(ROOT, "CREDITI-IMMAGINI.md"), "w", encoding="utf8").write("\n".join(md) + "\n")
print(len(out), "esercizi")
