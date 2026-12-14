#!/usr/bin/env python3
"""Rendu image par image : python3 tools/render.py --scene examples/arrivee.js --fps 24 --output out.mp4 [--png-dir frames]
Pour chaque image i : t = i/fps (aucun temps réel). Nécessite playwright (chromium) et ffmpeg."""
import argparse, os, subprocess, sys, base64
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser()
ap.add_argument('--scene', required=True); ap.add_argument('--fps', type=int, default=24)
ap.add_argument('--output', default='out.mp4'); ap.add_argument('--width', type=int, default=1920); ap.add_argument('--height', type=int, default=1080)
ap.add_argument('--max-seconds', type=float, default=0)
a = ap.parse_args()
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lib = open(os.path.join(root, 'dist', 'animpy.js'), encoding='utf-8').read()
scene = open(a.scene, encoding='utf-8').read()
html = ('<html><body style="margin:0;background:#fff"><canvas id="c" width="%d" height="%d"></canvas><script>%s</script><script>%s</script></body></html>'
        % (a.width, a.height, lib, scene))
tmp = a.output + '.tmp.mp4'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': a.width, 'height': a.height}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.set_content(html)
    dur = pg.evaluate('window.DURATION || window.world.duration()')
    if a.max_seconds: dur = min(dur, a.max_seconds)
    n = int(dur * a.fps)
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(a.fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast',
                           '-crf', '18', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    for i in range(n):
        pg.evaluate('t=>{const c=document.getElementById("c").getContext("2d");c.fillStyle="#f4efe6";c.fillRect(0,0,c.canvas.width,c.canvas.height);window.world.draw(c,t);}', i / a.fps)
        data = pg.evaluate('document.getElementById("c").toDataURL("image/jpeg",0.92)').split(',', 1)[1]
        ff.stdin.write(base64.b64decode(data))
    ff.stdin.close(); rc = ff.wait(); b.close()
if errs: print('Erreurs JS :', errs, file=sys.stderr); sys.exit(2)
if rc != 0: sys.exit(rc)
os.replace(tmp, a.output); print('OK', a.output, n, 'images @', a.fps, 'FPS')
