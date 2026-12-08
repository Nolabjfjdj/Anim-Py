import argparse
import math
import shutil
import subprocess
import tempfile
from pathlib import Path

import cairosvg

WIDTH, HEIGHT, FPS, SCALE = 576, 720, 30, 2
RENDER_ENGINE = "cairosvg-vector"


def svg_frame(t):
    phase = 2 * math.pi * 1.25 * t
    bounce = (1 - math.cos(phase)) / 2
    lift = 12 * bounce
    squash = 1 + 0.018 * math.cos(phase)
    tail_angle = math.sin(phase - 0.7) * 5
    arm_angle = math.sin(phase + 0.4) * 2.2
    blink = (t % 3.7) < 0.11
    eye_h = 2 if blink else 1

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 576 720">
<defs>
 <radialGradient id="bg"><stop stop-color="#fffafd"/><stop offset="1" stop-color="#f8dfe9"/></radialGradient>
 <linearGradient id="fur" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8e9df"/><stop offset=".48" stop-color="#e8cdbd"/><stop offset="1" stop-color="#c99f89"/></linearGradient>
 <linearGradient id="hair" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#a77b62"/><stop offset=".5" stop-color="#76503f"/><stop offset="1" stop-color="#50372f"/></linearGradient>
 <linearGradient id="shirt" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#403735"/><stop offset=".55" stop-color="#211e1e"/><stop offset="1" stop-color="#100f10"/></linearGradient>
 <linearGradient id="tail" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#bd8c70"/><stop offset=".55" stop-color="#8b604a"/><stop offset="1" stop-color="#563c33"/></linearGradient>
 <radialGradient id="iris"><stop stop-color="#a87950"/><stop offset=".65" stop-color="#5a382c"/><stop offset="1" stop-color="#241b1a"/></radialGradient>
 <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="7"/></filter>
</defs>
<rect width="576" height="720" fill="url(#bg)"/>
<ellipse cx="288" cy="645" rx="150" ry="17" fill="#b98f9d" opacity=".22" filter="url(#shadow)"/>
<g transform="translate(0 {-lift:.2f})">
 <g transform="translate(288 430) rotate({tail_angle:.2f})">
  <path d="M42 8 Q57 -19 72 -36 Q68 -65 102 -75 Q120 -105 151 -92 Q180 -108 199 -82 Q230 -75 232 -43 Q252 -15 230 13 Q222 49 188 57 Q160 82 128 65 Q97 73 79 48 Q52 43 42 8Z" fill="url(#tail)" stroke="#543a31" stroke-width="4" stroke-linejoin="round"/>
  <path d="M99 23 Q118 -13 145 -20 Q164 -42 190 -34 Q216 -24 218 1 Q205 35 177 43 Q143 61 116 42Z" fill="#f1d8c8"/>
  <path d="M105 17 Q131 -18 165 -27 M125 31 Q157 2 190 -1 M145 42 Q177 26 195 17" fill="none" stroke="#fff0e7" stroke-width="5" stroke-linecap="round" opacity=".7"/>
  {"".join(f'<path d="M{70+i*5} {5+math.sin(i)*10:.1f} q 35 -42 70 -53" fill="none" stroke="#d4aa91" stroke-width="1.8" opacity=".7"/>' for i in range(16))}
 </g>
 <g transform="translate(288 0) scale(1 {squash:.4f}) translate(-288 0)">
  <path d="M251 508 Q235 545 236 596 Q231 623 253 628 Q274 632 280 610 L285 548Z" fill="url(#fur)" stroke="#765448" stroke-width="3"/>
  <path d="M291 548 L304 606 Q311 634 337 628 Q358 624 346 596 L326 507Z" fill="url(#fur)" stroke="#765448" stroke-width="3"/>
  <path d="M239 605 Q222 620 230 641 Q238 653 268 650 Q288 648 283 628 Q278 611 259 611Z" fill="#f8eee8" stroke="#765448" stroke-width="3"/>
  <path d="M306 628 Q299 648 323 652 Q356 656 364 640 Q368 621 344 611 L324 611Z" fill="#f8eee8" stroke="#765448" stroke-width="3"/>
  <path d="M244 622 Q254 629 269 623 M316 624 Q330 632 347 622" fill="none" stroke="#d3b6a6" stroke-width="2"/>
  <path d="M263 273 C255 292 258 323 265 348 Q288 365 311 348 C318 323 321 292 313 273Z" fill="url(#fur)" stroke="#765448" stroke-width="3"/>
  <path d="M238 374 Q220 395 214 435 Q209 460 222 470 Q238 480 248 456 L265 411Z" fill="url(#fur)" stroke="#765448" stroke-width="3"/>
  <path d="M338 374 Q356 395 362 435 Q367 460 354 470 Q338 480 328 456 L311 411Z" fill="url(#fur)" stroke="#765448" stroke-width="3"/>
  <path d="M251 326 Q268 316 288 318 Q308 316 325 326 L351 340 Q365 348 374 379 L360 397 L343 389 L352 464 Q345 486 288 488 Q231 486 224 464 L233 389 L216 397 L202 379 Q211 348 225 340Z" fill="url(#shirt)" stroke="#171515" stroke-width="4" stroke-linejoin="round"/>
  <path d="M258 330 Q288 344 318 330" fill="none" stroke="#685b56" stroke-width="3" opacity=".55"/>
  <path d="M242 362 Q263 379 288 375 Q316 379 337 361" fill="none" stroke="#685b56" stroke-width="3" opacity=".55"/>
  <path d="M232 351 Q249 334 269 334 M344 351 Q327 334 307 334" fill="none" stroke="#5b4b47" stroke-width="2.5" opacity=".65"/>
  <path d="M258 344 Q288 357 318 344" fill="none" stroke="#171515" stroke-width="3" opacity=".7"/>
  <path d="M252 390 Q268 401 276 399 M324 390 Q308 401 300 399 M265 450 Q276 458 280 457 M311 450 Q300 458 296 457" fill="none" stroke="#75645d" stroke-width="2" opacity=".45"/>
  <path d="M237 376 Q226 402 231 431 M339 376 Q350 402 345 431" fill="none" stroke="#100f10" stroke-width="2" opacity=".5"/>
  <path d="M246 413 Q259 430 262 466 M328 411 Q315 436 315 466" fill="none" stroke="#514744" stroke-width="2" opacity=".55"/>
  <path d="M232 480 Q258 490 288 487 Q318 490 344 480 L338 548 Q315 560 288 553 Q261 560 238 548Z" fill="#302a29" stroke="#171515" stroke-width="4"/>
  <path d="M288 490 L288 554 M238 519 Q259 526 276 520 M300 520 Q319 526 338 519" fill="none" stroke="#62514b" stroke-width="2"/>
  <path d="M269 493 Q288 500 307 493" fill="none" stroke="#62514b" stroke-width="2"/>
 </g>
 <g transform="translate(288 0)">
  <path d="M-91 206 L-112 102 Q-117 66 -84 84 L-24 131Z" fill="url(#hair)" stroke="#51382f" stroke-width="4" stroke-linejoin="round"/>
  <path d="M91 206 L112 102 Q117 66 84 84 L24 131Z" fill="url(#hair)" stroke="#51382f" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-93 158 L-105 100 Q-104 91 -94 99 L-57 139Z M93 158 L105 100 Q104 91 94 99 L57 139Z" fill="#eaaea9"/>
  <path d="M-84 152 L-99 108 L-72 139 M84 152 L99 108 L72 139" fill="none" stroke="#f8d8d0" stroke-width="4"/>
  <path d="M-104 204 Q-116 246 -84 278 Q-59 302 0 302 Q59 302 84 278 Q116 246 104 204 Q96 143 0 137 Q-96 143 -104 204Z" fill="url(#fur)" stroke="#6b4b3e" stroke-width="4"/>
  <path d="M-88 257 Q-72 275 -58 263 Q-40 286 -20 272 Q0 294 20 272 Q43 287 60 263 Q78 278 91 253" fill="none" stroke="#fff5ed" stroke-width="12" stroke-linecap="round"/>
  <path d="M-81 278 Q-53 294 -25 286 Q0 300 25 286 Q54 295 81 278" fill="none" stroke="#e8d0c3" stroke-width="4"/>
  <path d="M-90 203 Q-103 170 -79 145 Q-62 126 -35 139 Q-11 114 7 138 Q32 117 50 143 Q79 125 93 161 Q109 191 88 224 Q70 198 55 191 Q35 215 14 190 Q-9 215 -28 190 Q-54 215 -69 194Z" fill="url(#hair)" stroke="#50372f" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-86 183 Q-69 145 -42 147 Q-20 133 -5 156 Q12 132 32 151 Q56 136 78 169" fill="none" stroke="#c09378" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  <path d="M-95 194 Q-107 214 -94 233 M-83 210 Q-96 232 -82 250 M-70 222 Q-80 244 -66 260 M-55 235 Q-63 253 -51 268 M95 194 Q107 214 94 233 M83 210 Q96 232 82 250 M70 222 Q80 244 66 260 M55 235 Q63 253 51 268" fill="none" stroke="#f8e9df" stroke-width="3" stroke-linecap="round"/>
  <path d="M-65 178 Q-53 151 -37 146 M-35 179 Q-26 151 -12 145 M-4 177 Q2 151 15 145 M26 179 Q39 151 52 153 M55 184 Q70 160 82 170" fill="none" stroke="#bd9279" stroke-width="2" stroke-linecap="round" opacity=".85"/>
  <path d="M-73 191 Q-62 166 -46 158 M-48 200 Q-33 168 -19 155 M-16 193 Q-6 164 5 151 M16 194 Q27 166 43 159 M46 190 Q60 169 73 172" fill="none" stroke="#d0a087" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-82 205 Q-94 222 -84 240 M-64 212 Q-76 236 -65 252 M-41 209 Q-50 237 -37 252 M65 210 Q78 232 67 250 M84 205 Q96 226 85 242" fill="none" stroke="#5b3e34" stroke-width="3" stroke-linecap="round"/>
  <path d="M-60 224 Q-58 204 -36 205 Q-12 205 -11 228 Q-14 248 -37 248 Q-57 246 -60 224Z" fill="#fff7f0" opacity=".92"/>
  <path d="M11 228 Q12 205 36 205 Q58 204 60 224 Q57 246 37 248 Q14 248 11 228Z" fill="#fff7f0" opacity=".92"/>
  <g transform="translate(0 0) scale(1 {eye_h})">
   <ellipse cx="-36" cy="226" rx="15" ry="19" fill="url(#iris)"/>
   <ellipse cx="36" cy="226" rx="15" ry="19" fill="url(#iris)"/>
   <ellipse cx="-36" cy="231" rx="6" ry="11" fill="#211918"/>
   <ellipse cx="36" cy="231" rx="6" ry="11" fill="#211918"/>
   <circle cx="-42" cy="218" r="5" fill="#fffaf5"/><circle cx="30" cy="218" r="5" fill="#fffaf5"/>
   <circle cx="-29" cy="231" r="2.5" fill="#f4d7bf"/><circle cx="43" cy="231" r="2.5" fill="#f4d7bf"/>
  </g>
  <path d="M-58 204 Q-37 193 -15 205 M15 205 Q37 193 58 204" fill="none" stroke="#4b332d" stroke-width="5" stroke-linecap="round"/>
  <path d="M-13 258 Q0 247 13 258 Q9 269 0 269 Q-9 269 -13 258Z" fill="#765044"/>
  <path d="M0 269 Q-2 278 -10 280 M0 269 Q2 278 10 280" fill="none" stroke="#8e6455" stroke-width="2"/>
  <path d="M-24 264 Q-17 257 -10 263 M10 263 Q17 257 24 264" fill="none" stroke="#c59e8b" stroke-width="2" opacity=".8"/>
  <path d="M-19 286 Q-12 291 -5 288 M5 288 Q12 291 19 286" fill="none" stroke="#d8bdae" stroke-width="1.8"/>
  <path d="M-28 276 Q-17 284 -7 278 M7 278 Q17 284 28 276" fill="none" stroke="#fff3eb" stroke-width="5" stroke-linecap="round"/>
  <path d="M-98 222 Q-105 235 -95 249 M98 222 Q105 235 95 249" fill="none" stroke="#fff4ec" stroke-width="5" stroke-linecap="round"/>
  {"".join(f'<path d="M{x} {y} q {dx} {dy} {dx2} {dy2}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" opacity=".78"/>' for x,y,dx,dy,dx2,dy2,color,width in [(-90,240,5,8,12,10,"#fff4eb",2),(-79,258,5,7,12,6,"#d8bbaa",2),(-62,275,7,4,13,3,"#fff4eb",2),(90,240,-5,8,-12,10,"#fff4eb",2),(79,258,-5,7,-12,6,"#d8bbaa",2),(62,275,-7,4,-13,3,"#fff4eb",2),(-25,292,5,4,10,3,"#fff8f1",2),(25,292,-5,4,-10,3,"#fff8f1",2)])}
 </g>
</g>
</svg>"""


def render(output, duration):
    if not shutil.which("ffmpeg"):
        raise RuntimeError("FFmpeg est requis pour encoder la vidéo.")
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="fury-render-") as temp:
        temp = Path(temp)
        for frame in range(round(duration * FPS)):
            svg = svg_frame(frame / FPS).encode("utf-8")
            cairosvg.svg2png(bytestring=svg, write_to=str(temp / f"frame_{frame:06d}.png"),
                            output_width=WIDTH * SCALE, output_height=HEIGHT * SCALE)
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS),
            "-i", str(temp / "frame_%06d.png"), "-vf", f"scale={WIDTH}:{HEIGHT}:flags=lanczos",
            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", str(output)
        ], check=True)
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Rendu vectoriel detaille des animations Fury")
    parser.add_argument("--output", default="output/fury-test.mp4")
    parser.add_argument("--duration", type=float, default=4.8)
    args = parser.parse_args()
    if not 1 <= args.duration <= 15:
        raise SystemExit("Duree autorisee : 1 a 15 secondes.")
    print(f"Video creee : {render(args.output, args.duration)}")
