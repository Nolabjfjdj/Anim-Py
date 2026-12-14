from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "claude-engine" / "v" / "p3.html"
STORY = ROOT / "claude-engine" / "v" / "story.js"
STYLE = ROOT / "claude-engine" / "v" / "style.js"
OUTPUT = ROOT / "output" / "movie.html"

html = BASE.read_text(encoding="utf-8")
person_patch = "if(o.holdR&&s==1){mid=o.holdR[0];end=o.holdR[1]}\n  if(o.holdL&&s==-1){mid=o.holdL[0];end=o.holdL[1]}\n  if(o.wave&&s==-1)"
if "if(o.wave&&s==-1)" not in html:
    raise RuntimeError("Point d'injection des gestes introuvable dans p3.html.")
html = html.replace("if(o.wave&&s==-1)", person_patch, 1)
if "||o.shut;" in html:
    html = html.replace("||o.shut;", "||o.shut||o.closed;", 1)
elif "||o.shut" not in html:
    raise RuntimeError("Point d'injection des yeux fermés introuvable dans p3.html.")
for script in (STORY, STYLE):
    html += "\n<script>\n" + script.read_text(encoding="utf-8") + "\n</script>\n"
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(html, encoding="utf-8")
print(f"HTML du film construit : {OUTPUT}")
