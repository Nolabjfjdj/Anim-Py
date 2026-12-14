#!/usr/bin/env python3
"""Assemble src/*.js (ordre numérique) en dist/animpy.js (un seul fichier autonome)."""
import glob, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = sorted(glob.glob(os.path.join(root, 'src', '*.js')))
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
out = '/* AnimPy.js — bibliothèque d\'animations 2D déterministes. Fichier généré par tools/build.py : ne pas modifier à la main. */\n'
for f in files:
    out += '\n/* ===== %s ===== */\n' % os.path.basename(f) + open(f, encoding='utf-8').read()
open(os.path.join(root, 'dist', 'animpy.js'), 'w', encoding='utf-8').write(out)
print('dist/animpy.js', len(out), 'octets,', len(files), 'modules')
