import math
import subprocess
from pathlib import Path

import cairosvg


ROOT = Path("output/fury-rigby2d")
FRAMES = ROOT / "frames"
FPS = 30
DURATION = 4.0
WIDTH, HEIGHT = 512, 640


def smooth(a, b, t):
    x = max(0.0, min(1.0, (t - a) / (b - a)))
    return x * x * (3.0 - 2.0 * x)


def pose(t):
    cycle = t % 0.8
    phase = cycle / 0.8
    # Four distinct hand-drawn pose states: anticipation, compression,
    # airborne extension and soft landing. Interpolate joint angles.
    keys = [
        (0.00, 0.0, 0.0, 0.0, 0.0, 0.0),
        (0.16, -5.0, 3.0, -8.0, 5.0, -4.0),
        (0.32, 7.0, -5.0, 13.0, -11.0, 7.0),
        (0.52, 1.0, 1.0, -3.0, 3.0, -2.0),
        (0.80, 0.0, 0.0, 0.0, 0.0, 0.0),
    ]
    for i in range(len(keys) - 1):
        left, right = keys[i], keys[i + 1]
        if left[0] <= cycle <= right[0]:
            f = smooth(left[0], right[0], cycle)
            values = [left[j] + (right[j] - left[j]) * f for j in range(1, 6)]
            return values
    return [0.0] * 5



def head_detail_layer(t):
    parts = []
    for i in range(150):
        x = 168 + ((i * 47) % 184)
        y = 144 + ((i * 29) % 91)
        if (x - 258) ** 2 / 8500 + (y - 192) ** 2 / 3000 < 1:
            length = 3 + (i % 5) * 1.4
            drift = math.sin(i * 2.17 + t * 1.4) * 1.8
            color = "#fff8ee" if i % 3 else "#c99f84"
            opacity = 0.18 + (i % 4) * 0.055
            parts.append(f'<path d="M{x:.1f} {y:.1f} q{drift:.1f} {-length*.35:.1f} {drift+1:.2f} {-length:.1f}" fill="none" stroke="{color}" stroke-width="{0.7 + (i%3)*.25:.2f}" opacity="{opacity:.2f}" stroke-linecap="round"/>')
    for i in range(100):
        x = 165 + ((i * 31) % 190)
        y = 83 + ((i * 17) % 83)
        length = 5 + (i % 6) * 1.8
        bend = math.sin(i * 1.73 + t * 1.1) * 3
        color = "#d9a583" if i % 2 else "#3f2924"
        parts.append(f'<path d="M{x} {y} q{bend:.1f} {-length*.45:.1f} {bend+2:.1f} {-length:.1f}" fill="none" stroke="{color}" stroke-width="{0.8 + (i%3)*.35:.2f}" opacity=".32" stroke-linecap="round"/>')
    parts.append("""
    <g opacity=".95">
      <ellipse cx="216" cy="181" rx="4.3" ry="7.5" fill="#6f4939"/>
      <ellipse cx="300" cy="180" rx="4.3" ry="7.5" fill="#6f4939"/>
      <ellipse cx="216" cy="181" rx="2.1" ry="5.1" fill="#171113"/>
      <ellipse cx="300" cy="180" rx="2.1" ry="5.1" fill="#171113"/>
      <circle cx="211" cy="174" r="3.1" fill="#fffdf8"/>
      <circle cx="295" cy="173" r="3.1" fill="#fffdf8"/>
      <circle cx="220" cy="187" r="1.25" fill="#fff5e8"/>
      <circle cx="304" cy="186" r="1.25" fill="#fff5e8"/>
      <path d="M184 216 q9 5 17 0 M319 216 q-9 5 -17 0" fill="none" stroke="#d79e91" stroke-width="2" opacity=".55"/>
      <path d="M190 230 q-8 9 -14 5 M201 239 q-6 10 -12 7 M327 228 q8 9 14 5 M316 239 q6 10 12 7" fill="none" stroke="#c89d83" stroke-width="2" opacity=".8"/>
    </g>
    <g fill="none" stroke-linecap="round">
      <path d="M170 152 q-9 12 -5 25 M178 160 q-8 13 -4 23 M344 151 q9 12 5 25 M336 160 q8 13 4 23" stroke="#d6a181" stroke-width="2.2" opacity=".8"/>
      <path d="M224 88 q-13 18 -9 36 M247 76 q-7 22 2 44 M290 83 q-12 20 -7 39 M320 103 q-13 13 -10 28" stroke="#e0b08d" stroke-width="2.4" opacity=".72"/>
      <path d="M184 278 q-13 18 -12 33 M193 288 q-10 18 -8 30 M356 280 q13 18 12 33 M346 290 q10 18 8 30" stroke="#d7b8a4" stroke-width="1.8" opacity=".4"/>
    </g>
    """)
    return '<g id="painted-fur-details">' + ''.join(parts) + '</g>'



def body_detail_layer(t):
    parts = []
    for i in range(72):
        x = 177 + ((i * 23) % 165)
        y = 270 + ((i * 19) % 110)
        length = 5 + (i % 5) * 2
        parts.append(f'<path d="M{x} {y} q{-2 + (i%5)} {-length*.4:.1f} {-3 + (i%7)} {-length:.1f}" fill="none" stroke="#a98a7d" stroke-width="1" opacity=".19" stroke-linecap="round"/>')
    return '<g id="painted-body-details">' + ''.join(parts) + '</g>'


def svg_frame(t):
    head, left_arm, right_arm, left_leg, right_leg = pose(t)
    phase = 2 * math.pi * (t % 0.8) / 0.8
    bounce = 5.5 * (0.5 - 0.5 * math.cos(phase))
    tail = 9 * math.sin(2 * math.pi * t / 1.25)
    ear = 2.5 * math.sin(2 * math.pi * t / 0.8 + 0.5)
    blink = 1 if (t % 3.1) > 3.04 else 0
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 512 640">
<defs>
 <linearGradient id="fur" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9b654c"/><stop offset=".48" stop-color="#704535"/><stop offset="1" stop-color="#452c27"/></linearGradient>
 <linearGradient id="cream" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#fff1df"/><stop offset="1" stop-color="#e9c9ae"/></linearGradient>
 <linearGradient id="shirt" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#51413e"/><stop offset="1" stop-color="#211c1c"/></linearGradient>
 <linearGradient id="tailfur" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a87559"/><stop offset=".7" stop-color="#704532"/><stop offset="1" stop-color="#422a25"/></linearGradient>
 <filter id="soft"><feGaussianBlur stdDeviation="1.1"/></filter>
</defs>
<!-- tail behind the body -->
<g transform="translate(342 402) rotate({tail:.2f}) translate(-342 -402)">
 <path d="M326 407 C350 361 397 338 435 352 C477 369 472 420 446 454 C423 484 380 493 345 466 C326 451 315 431 326 407Z" fill="url(#tailfur)" stroke="#392722" stroke-width="4" stroke-linejoin="round"/>
 <path d="M359 420 C382 390 415 376 445 385 C438 407 424 426 402 439 C384 450 366 448 350 439Z" fill="url(#cream)" stroke="#d9b69b" stroke-width="2"/>
 <path d="M344 455 Q372 478 405 463 Q429 451 443 429" fill="none" stroke="#bd8d70" stroke-width="3" opacity=".8"/>
 <path d="M345 394 Q360 372 389 366 M367 475 Q396 488 423 468" fill="none" stroke="#c18d6b" stroke-width="2" opacity=".7"/>
</g>
<!-- legs behind shorts -->
<g transform="translate(222 435) rotate({left_leg:.2f}) translate(-222 -435)">
 <path d="M194 427 Q220 426 240 438 L235 500 Q234 526 226 548 Q218 568 194 563 Q177 558 183 536 L190 493Z" fill="url(#fur)" stroke="#382723" stroke-width="4"/>
 <path d="M188 535 Q173 550 184 568 Q194 580 218 570 Q231 563 225 547 Q209 553 188 535Z" fill="url(#cream)" stroke="#382723" stroke-width="3"/>
 <path d="M190 548 Q197 553 197 565 M207 552 Q214 557 213 569" fill="none" stroke="#b88d76" stroke-width="2"/>
</g>
<g transform="translate(306 435) rotate({right_leg:.2f}) translate(-306 -435)">
 <path d="M271 435 Q305 427 329 439 L333 501 Q340 529 345 548 Q349 568 325 572 Q302 575 291 559 L279 511Z" fill="url(#fur)" stroke="#382723" stroke-width="4"/>
 <path d="M294 546 Q309 554 331 543 Q349 556 340 570 Q330 582 306 573 Q288 568 294 546Z" fill="url(#cream)" stroke="#382723" stroke-width="3"/>
 <path d="M310 553 Q316 562 314 573 M329 550 Q337 559 334 571" fill="none" stroke="#b88d76" stroke-width="2"/>
</g>
<!-- shorts -->
<g transform="translate(0 {-bounce*.28:.2f})">
 <path d="M178 374 Q214 382 255 382 Q306 382 352 373 L350 434 Q335 451 294 451 L269 437 L251 452 Q207 453 185 434Z" fill="#292322" stroke="#171515" stroke-width="4"/>
 <path d="M257 385 L259 438 M275 386 L274 439" stroke="#57443e" stroke-width="2"/>
 <path d="M241 391 Q256 399 276 392" fill="none" stroke="#6b554b" stroke-width="2"/>
 <path d="M195 407 Q207 414 225 411 M301 414 Q324 418 340 407" fill="none" stroke="#493832" stroke-width="2"/>
</g>
<!-- arms -->
<g transform="translate(211 280) rotate({left_arm:.2f}) translate(-211 -280)">
 <path d="M208 267 Q190 275 183 307 L166 361 Q161 381 174 395 Q187 404 197 389 L217 340 L235 292Z" fill="url(#cream)" stroke="#382723" stroke-width="4"/>
 <path d="M169 371 Q162 385 174 396 Q185 406 197 390 L190 377 Q181 388 169 371Z" fill="#fff0df" stroke="#382723" stroke-width="2"/>
</g>
<g transform="translate(346 280) rotate({right_arm:.2f}) translate(-346 -280)">
 <path d="M324 269 Q349 272 359 302 L378 358 Q386 381 370 394 Q355 405 345 387 L325 340 L309 292Z" fill="url(#cream)" stroke="#382723" stroke-width="4"/>
 <path d="M356 379 Q365 390 377 377 Q386 390 372 401 Q357 408 346 390Z" fill="#fff0df" stroke="#382723" stroke-width="2"/>
</g>
<!-- torso -->
<g transform="translate(0 {-bounce:.2f})">
 <path d="M214 244 Q252 231 290 243 Q329 237 350 260 L373 314 L357 363 Q348 387 329 395 Q286 406 241 395 Q214 388 199 361 L174 315 Q190 274 214 244Z" fill="url(#shirt)" stroke="#191515" stroke-width="4" stroke-linejoin="round"/>
 <path d="M217 249 Q248 241 272 250 M294 250 Q326 244 343 264" fill="none" stroke="#77605a" stroke-width="2" opacity=".65"/>
 <path d="M218 370 Q260 387 316 378" fill="none" stroke="#171313" stroke-width="3" opacity=".7"/>
 <path d="M247 248 Q260 256 277 250" fill="none" stroke="#b98f7b" stroke-width="2"/>
    {body_detail_layer(t)}
</g>
<!-- head and ears -->
<g transform="translate(258 183) rotate({head:.2f}) translate(-258 -183)">
 <g transform="rotate({ear:.2f} 177 128)">
  <path d="M161 159 Q147 112 160 76 Q168 55 193 81 L222 115 Q207 151 190 170Z" fill="url(#fur)" stroke="#382723" stroke-width="4"/>
  <path d="M169 132 Q162 93 173 83 Q181 80 202 117 L190 145Z" fill="#f3b9ae" stroke="#6a4038" stroke-width="2"/>
  <path d="M178 123 L173 98 M188 131 L187 108" stroke="#fff0e8" stroke-width="3" stroke-linecap="round"/>
 </g>
 <g transform="rotate({-ear:.2f} 337 126)">
  <path d="M294 116 Q329 68 349 81 Q370 93 357 157 L333 174 Q311 150 294 116Z" fill="url(#fur)" stroke="#382723" stroke-width="4"/>
  <path d="M316 117 Q342 82 349 94 Q356 111 345 145 L331 151Z" fill="#f3b9ae" stroke="#6a4038" stroke-width="2"/>
  <path d="M333 122 L346 101 M340 136 L351 119" stroke="#fff0e8" stroke-width="3" stroke-linecap="round"/>
 </g>
 <!-- hair silhouette -->
 <path d="M154 173 Q137 158 151 144 Q140 125 155 112 Q147 89 167 88 Q166 65 190 78 Q207 59 228 88 Q243 61 259 78 Q275 53 287 85 Q317 66 326 94 Q350 88 353 111 Q372 119 357 140 Q371 158 350 174 L345 206 Q324 229 296 229 L215 230 Q178 220 166 202Z" fill="url(#fur)" stroke="#392722" stroke-width="4" stroke-linejoin="round"/>
 <path d="M159 144 Q179 133 188 113 Q190 145 210 153 Q216 126 237 108 Q231 145 255 157 Q267 119 279 104 Q277 143 300 154 Q314 126 327 121 Q319 157 349 166" fill="none" stroke="#bd896b" stroke-width="4" stroke-linecap="round"/>
 <path d="M229 86 Q248 105 258 130 Q265 105 273 87 M180 166 Q199 150 208 137 M307 170 Q325 154 339 146" fill="none" stroke="#d09a78" stroke-width="2.5" opacity=".8"/>
 <!-- face fur -->
 <path d="M176 154 Q192 134 216 139 Q254 127 291 139 Q329 134 343 158 L339 201 Q326 231 298 244 Q259 260 219 244 Q185 230 174 202Z" fill="url(#cream)" stroke="#392722" stroke-width="3"/>
 <path d="M176 189 L159 180 L169 204 L184 207 M340 190 L358 181 L347 206 L331 211" fill="#fff0df" stroke="#392722" stroke-width="2"/>
 <!-- cheek fluff -->
 <path d="M183 208 Q198 218 210 209 Q220 225 238 218 Q249 232 263 221 Q281 234 295 217 Q316 224 332 207 L324 232 Q304 249 283 244 Q259 257 238 245 Q210 250 193 231Z" fill="#fff4e8" stroke="#d7bca7" stroke-width="2"/>
 <!-- eyes -->
 <g>
  <path d="M192 174 Q211 155 233 171 Q241 183 231 197 Q210 207 194 191Z" fill="#38231f"/>
  <path d="M278 171 Q300 154 321 172 Q329 188 315 198 Q293 205 280 190Z" fill="#38231f"/>
  <ellipse cx="216" cy="181" rx="8" ry="12" fill="#120f10"/>
  <ellipse cx="300" cy="180" rx="8" ry="12" fill="#120f10"/>
  <ellipse cx="219" cy="175" rx="4" ry="5" fill="#fff8ef"/>
  <ellipse cx="303" cy="174" rx="4" ry="5" fill="#fff8ef"/>
  <path d="M190 169 Q211 153 235 167 M277 167 Q299 152 323 168" fill="none" stroke="#38231f" stroke-width="5" stroke-linecap="round"/>
 </g>
 <!-- muzzle and nose -->
 <path d="M224 202 Q241 190 258 199 Q275 189 291 202 Q286 224 260 229 Q235 226 224 202Z" fill="#fff8ef"/>
 <path d="M250 205 Q258 199 267 205 Q267 212 259 214 Q251 213 250 205Z" fill="#4a302c"/>
 <path d="M258 214 Q257 222 247 223 M258 214 Q262 222 272 222" fill="none" stroke="#68463d" stroke-width="2" stroke-linecap="round"/>
 <path d="M211 197 Q224 191 235 198 M282 197 Q294 190 307 197" fill="none" stroke="#d3a991" stroke-width="2"/>
 <!-- hair strands -->
 <path d="M203 91 Q215 117 210 143 M238 79 Q246 111 239 138 M278 81 Q275 112 285 139 M321 101 Q305 121 311 143" fill="none" stroke="#d3a080" stroke-width="2" opacity=".85"/>
    {head_detail_layer(t)}
</g>
<!-- subtle neck fluff -->
<path d="M221 236 Q237 245 253 238 Q274 246 291 237 L305 253 Q285 266 258 259 Q236 265 217 252Z" fill="url(#cream)" stroke="#49312b" stroke-width="2"/>
</svg>"""
    return svg


def main():
    FRAMES.mkdir(parents=True, exist_ok=True)
    count = round(FPS * DURATION)
    for i in range(count):
        t = i / FPS
        svg = svg_frame(t).encode("utf-8")
        cairosvg.svg2png(bytestring=svg, write_to=str(FRAMES / f"frame-{i:04d}.png"))
    target = ROOT / "fury-animation.webm"
    subprocess.run([
        "ffmpeg", "-y", "-framerate", str(FPS),
        "-i", str(FRAMES / "frame-%04d.png"),
        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
        "-auto-alt-ref", "0", "-b:v", "0", "-crf", "25", str(target)
    ], check=True)


if __name__ == "__main__":
    main()
