#!/bin/sh
# Rend la vidéo continue : fin scène 1 (50 s) + scène 2 (98 s) + scène 3 (68 s). ~1h sur 2 CPU. Lancer depuis v/.
set -e
python3 parg.py p2.html 50 A
python3 parg.py p3.html 98 B
python3 parg.py p5.html 68 C
printf 'file A.mp4\nfile B.mp4\nfile C.mp4\n' > abc.txt
ffmpeg -y -f concat -i abc.txt -c copy -movflags +faststart Video_complete_horizontal.mp4
sh ../render_pipeline.sh Video_complete_horizontal.mp4 Video_complete
