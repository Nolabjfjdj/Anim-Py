#!/bin/sh
# Commandes ffmpeg utilisées (exécutées à la main pendant la session, donc absentes des scripts .py)
# Usage : sh render_pipeline.sh <entrée_horizontale.mp4> <nom_sortie>
IN="$1"; OUT="$2"

# 1) Version verticale 1080x1920 : image carrée au centre + fond flou
ffmpeg -y -i "$IN" -filter_complex "[0]split[a][b];[a]scale=-2:1920,crop=1080:1920,gblur=sigma=40,eq=brightness=-0.08[bg];[b]crop=1080:1080[fg];[bg][fg]overlay=0:420" \
  -c:v libx264 -crf 26 -preset veryfast -pix_fmt yuv420p -movflags +faststart "${OUT}_vertical.mp4"

# 2) Compression (limite d'envoi 30 Mo) de la version horizontale
ffmpeg -y -i "$IN" -c:v libx264 -crf 25 -preset veryfast -pix_fmt yuv420p -movflags +faststart "${OUT}_horizontal.mp4"

# 3) Assembler plusieurs morceaux de même encodage, sans ré-encoder (liste : file A.mp4 / file B.mp4)
#    ffmpeg -y -f concat -i liste.txt -c copy -movflags +faststart sortie.mp4
