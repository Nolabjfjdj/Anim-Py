import argparse
from pathlib import Path

from animpy.renderer import render_scenario


def main():
    parser = argparse.ArgumentParser(description="Générateur de vidéos cartoon Anim-Py")
    parser.add_argument("--scenario", required=True, help="Fichier scénario JSON")
    parser.add_argument("--output", default="output/video.mp4", help="Chemin de sortie MP4")
    args = parser.parse_args()

    result = render_scenario(Path(args.scenario), Path(args.output))
    print(f"Vidéo créée : {result}")


if __name__ == "__main__":
    main()
