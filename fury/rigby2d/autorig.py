import argparse
import os
import shutil
import subprocess
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description="Prepare and render a layered Fury character with Rigby2D")
    parser.add_argument("--psd", required=True, help="Path to a layered PSD")
    parser.add_argument("--out", default="output/fury-rigby2d/character.rigby")
    parser.add_argument("--animation", default="idle")
    parser.add_argument("--render", action="store_true")
    parser.add_argument("--rigby", default=os.environ.get("RIGBY_BIN", "rigby"))
    args = parser.parse_args()

    psd = Path(args.psd).expanduser().resolve()
    project = Path(args.out).expanduser().resolve()
    if not psd.is_file():
        raise SystemExit(f"PSD introuvable : {psd}")
    if psd.suffix.lower() != ".psd":
        raise SystemExit("Le fichier source doit etre un PSD en couches.")
    project.parent.mkdir(parents=True, exist_ok=True)

    rigby = shutil.which(args.rigby)
    if not rigby:
        raise SystemExit("CLI Rigby2D introuvable. Installer Rigby2D et definir RIGBY_BIN si necessaire.")

    subprocess.run([rigby, "autorig", str(psd), "--out", str(project)], check=True)
    subprocess.run([rigby, "inspect", str(project)], check=True)

    if args.render:
        preview = project.with_suffix(".webm")
        subprocess.run([
            rigby, "render", str(project), "--animation", args.animation, "--out", str(preview)
        ], check=True)
        print(f"Previsualisation : {preview}")


if __name__ == "__main__":
    main()
