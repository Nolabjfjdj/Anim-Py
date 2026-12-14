/* Rig : géométrie, cinématique inverse (bras/jambes), clignements, regard, bouche finale. */
(function (root) {
'use strict';
var A = root.AnimPy, clamp = A.math.clamp, lerp = A.math.lerp, smooth = A.math.smooth;
var R = A.rig = {};

A.LOOKS = {
  default: { skin: '#ffffff', hair: '#3a2a1e', style: 'short', shirt: '#6a8fd0', pants: '#3b3f58', shoe: '#ffffff', ink: '#111111', blushCol: '#ff6a82' },
  hugo:   { hair: '#2a2018', style: 'short',  shirt: '#4a7fc1', pants: '#3b3f58' },
  mathis: { hair: '#1c1c1c', style: 'spiky',  shirt: '#c0584a', pants: '#4a4a52' },
  lea:    { hair: '#6b3f26', style: 'long',   shirt: '#e58aa6', pants: '#384a6e' },
  emma:   { hair: '#d8b058', style: 'pony',   shirt: '#6fbf9a', pants: '#475066' },
  sarah:  { hair: '#1a1a2a', style: 'bob',    shirt: '#9b7ad0', pants: '#3a3a4e' },
  lucas:  { hair: '#3b2a1a', style: 'spiky',  shirt: '#b53a3a', pants: '#2e3446' },
  theo:   { hair: '#5a3a22', style: 'curly',  shirt: '#e0a845', pants: '#40485e' }
};
Object.keys(A.LOOKS).forEach(function (k) { if (k !== 'default') A.LOOKS[k] = Object.assign({}, A.LOOKS.default, A.LOOKS[k]); });

/* constantes de géométrie (px locaux, personnage d'échelle 1, pieds à y=0, y vers le bas) */
var G = R.G = { hipY: -150, torso: 140, shHalf: 46, hipHalf: 34, headUp: 58, l1: 80, l2: 80, ll1: 78, ll2: 78, headRX: 60, headRY: 57 };

/* IK à deux segments avec vecteur « pôle ». Le coude se place du côté du pôle ; quand le membre est presque aligné avec le pôle
 * (cas ambigu), le coude se replie vers l'axe au lieu de basculer brutalement : mouvement toujours continu. */
function ik2(sx, sy, tx, ty, l1, l2, bend, poleX, poleY) {
  var dx = tx - sx, dy = ty - sy, dist = Math.sqrt(dx * dx + dy * dy) || 1e-3;
  var reach = l1 + l2 - 0.5, d = Math.min(dist, reach), ux = dx / dist, uy = dy / dist;
  var a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  var mx = sx + ux * a, my = sy + uy * a, sg = bend >= 0 ? 1 : -1;
  var pl = Math.sqrt(poleX * poleX + poleY * poleY) || 1, nx = -uy, ny = ux;
  var v = (nx * poleX + ny * poleY) / pl * sg, c = Math.sin(Math.max(-1, Math.min(1, v / 0.9)) * Math.PI / 2);
  return { elbow: { x: mx + nx * h * c, y: my + ny * h * c }, hand: { x: sx + ux * d, y: sy + uy * d }, clamped: dist > reach, dist: dist };
}
R.ik2 = ik2;

/* ---- points du corps (phase 1, avant bras/tête relationnels) ---- */
R.preparePoints = function (S, ch, t) {
  var dt = 0.04;
  var v = (A.oxAt(ch, t + dt) - A.oxAt(ch, t - dt)) / (2 * dt);
  S.v = v;
  S.walkAmt = smooth(Math.abs(v) / 70);
  S.run = clamp((Math.abs(v) - 230) / 140, 0, 1);
  var yaw = clamp(S.face + S.twist, -1, 1); S.yaw = yaw;
  var fs = clamp(S.face * 2, -1, 1);
  var autoLean = Math.sign(v) * Math.min(Math.abs(v) / 450, 1) * (3 + 9 * S.run);
  var phase = A.rand(ch.seed, 7) * 6.283;
  S.breath = Math.sin(t * 6.283 * 0.27 + phase);
  var rot = (S.lean + fs * S.fwd * 13 + autoLean + S.hunch * fs * 4) * Math.PI / 180;
  S.rot = rot;
  var drop = 78 * S.sit + 46 * S.crouch;
  var hipY = G.hipY + drop;
  var tl = G.torso * (1 - 0.1 * S.crouch - 0.07 * S.hunch) * (1 + 0.012 * S.breath);
  var ux = Math.sin(rot), uy = -Math.cos(rot), px = Math.cos(rot), py = Math.sin(rot);
  var hip = { x: S.sway, y: hipY };
  var shHalf = G.shHalf * (1 - 0.25 * Math.abs(yaw));
  var base = { x: hip.x + ux * tl, y: hip.y + uy * tl };
  var raise = S.shrug * 16 - S.hunch * 6 + S.breath * 1.2;
  var shL = { x: base.x - px * shHalf, y: base.y - py * shHalf - raise };
  var shR = { x: base.x + px * shHalf, y: base.y + py * shHalf - raise };
  var head = { x: hip.x + ux * (tl + G.headUp) + S.hx + yaw * 0, y: hip.y + uy * (tl + G.headUp) + S.hy + S.hunch * 8 + S.crouch * 0 };
  S._hx0 = S.hx; S._hy0 = S.hy;
  S.pts = { hip: hip, base: base, shL: shL, shR: shR, head: head, tl: tl, shHalf: shHalf, ux: ux, uy: uy, px: px, py: py };
};

/* ---- clignements déterministes et irréguliers ---- */
R.blinkAmount = function (ch, t) {
  var b = ch._blinks;
  if (ch._blinkT < 0) { ch._blinkT = 0; b.push(0.6 + A.rand(ch.seed, 1) * 2.2); }
  var k = b.length, tt = b[k - 1];
  while (tt < t + 1 && b.length < 4000) {
    var r = A.rand(ch.seed, 100 + b.length * 3);
    var gap = 1.6 + Math.pow(A.rand(ch.seed, 101 + b.length * 3), 1.4) * 4.6;
    tt += gap; b.push(tt);
    if (r < 0.18) { tt += 0.26; b.push(tt); }
    else if (r > 0.93) { tt += 0.9; b.push(tt); }
  }
  var amt = 0, D = 0.17;
  // dichotomie sur le dernier clignement avant t
  var lo = 0, hi = b.length - 1;
  while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (b[mid] <= t) lo = mid; else hi = mid - 1; }
  for (var i = Math.max(0, lo - 1); i <= Math.min(b.length - 1, lo + 1); i++) {
    var u = (t - b[i]) / D;
    if (u >= 0 && u <= 1) amt = Math.max(amt, Math.sin(u * Math.PI));
  }
  return amt;
};

/* ---- visèmes → bouche (voir 40-lipsync.js) ---- */
function mouthFinal(S, ch, t) {
  var rest = { open: S.mOpen0, w: S.mW0, round: S.mRound0, teeth: S.mTeeth0, tongue: 0, press: 0, lipF: 0 };
  var sm = S.mSmile;
  var talk = A.lipAt ? A.lipAt(ch, t, S) : null;
  var m;
  if (talk) {
    m = talk;
    m.smile = sm + (talk.smileBias || 0);
  } else { m = rest; m.smile = sm; }
  return m;
}

/* Interpolation en polaire autour de l'épaule : le bras reste déployé pendant qu'il se lève (pas de repli brutal du coude). */
function polarLerp(x0, y0, x1, y1, w, sgn) {
  var r0 = Math.sqrt(x0 * x0 + y0 * y0), r1 = Math.sqrt(x1 * x1 + y1 * y1);
  if (r1 < 6 || r0 < 6) return { x: lerp(x0, x1, w), y: lerp(y0, y1, w) };
  var a0 = Math.atan2(y0, x0), a1 = Math.atan2(y1, x1), da = a1 - a0;
  while (da > Math.PI) da -= 6.2831853; while (da < -Math.PI) da += 6.2831853;
  // cas quasi opposé (main du bas vers le haut) : toujours passer par l'extérieur du corps → pas de bascule
  if (sgn > 0 && da > 2.4) da -= 6.2831853; else if (sgn < 0 && da < -2.4) da += 6.2831853;
  var a = a0 + da * w, r = lerp(r0, r1, w);
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
}
/* ---- finalisation : jambes, bras, tête, yeux, bouche ---- */
R.finalize = function (S, ch, t, world) {
  var P = S.pts, yaw = S.yaw, a = S.walkAmt, run = clamp(S.run + S.gait, 0, 1);
  var strideHalf = 44, ph = S.X / (4 * strideHalf * S.S);
  var fsDir = Math.abs(S.face) > 0.05 ? Math.sign(S.face) : (S.v >= 0 ? 1 : -1);
  S.bob = -Math.abs(Math.sin(ph * 6.283)) * 3 * a * (1 + run) + S.bounce * -1;
  S.bob += (S.sit > 0.5 ? 0 : 0);
  /* jambes */
  function foot(phi, side) {
    var f = phi - Math.floor(phi), rel, lift = 0, amp = strideHalf * (1 + 0.45 * run);
    if (f < 0.5) rel = amp * (1 - 4 * f);
    else { rel = amp * (-1 + 4 * (f - 0.5)); lift = Math.sin(Math.PI * (f - 0.5) * 2) * (20 + 14 * run); }
    var idleX = P.hip.x + side * 24 * (1 + 0.25 * S.sit), idleY = 0;
    var wx = P.hip.x + rel * 0.9 + side * 6, wy = -lift;
    var sitX = P.hip.x + side * (30 + 8 * S.sit) + 12 * S.sit * fsDir * (Math.abs(S.face) > 0.2 ? 1 : 0), sitY = 0;
    var x = lerp(idleX, wx, a), y = lerp(idleY, wy, a);
    x = lerp(x, sitX, S.sit); y = lerp(y, sitY, S.sit);
    return { x: x, y: y };
  }
  var fL = foot(ph, -1), fR = foot(ph + 0.5, 1);
  var kd = fsDir, hipYb = P.hip.y + S.bob;
  var hipL = { x: P.hip.x - 20, y: hipYb }, hipR = { x: P.hip.x + 20, y: hipYb };
  var kneeOutSit = S.sit;
  var legL = ik2(hipL.x, hipL.y, fL.x, fL.y, G.ll1, G.ll2, 1, lerp(kd, -1, kneeOutSit), 0.15);
  var legR = ik2(hipR.x, hipR.y, fR.x, fR.y, G.ll1, G.ll2, 1, lerp(kd, 1, kneeOutSit), 0.15);
  S.legs = { L: { hip: hipL, knee: legL.elbow, foot: legL.hand }, R: { hip: hipR, knee: legR.elbow, foot: legR.hand } };

  /* bras */
  var swing = Math.sin(ph * 6.283) * a * (14 + 26 * run);
  S.arms = {};
  ['L', 'R'].forEach(function (side) {
    var sgn = side === 'L' ? -1 : 1, sh = side === 'L' ? P.shL : P.shR;
    var sw = side === 'L' ? swing : -swing;
    var br = S.breath * 1.2;
    var idle = { x: sgn * (13 + 4 * S.hunch) + sw + (S.shake ? 0 : 0), y: 140 - run * 36 - Math.abs(sw) * 0.15 + br };
    var wgt = S['a' + side + 'w'];
    var iw = Math.max(wgt, 1e-3), q = polarLerp(idle.x, idle.y, S['a' + side + 'x'] / iw, S['a' + side + 'y'] / iw, wgt, sgn), tx = q.x, ty = q.y;
    var r = ik2(sh.x, sh.y, sh.x + tx, sh.y + ty, G.l1, G.l2, S['a' + side + 'b'], sgn * 0.5, 1);
    S.arms[side] = { sh: { x: sh.x, y: sh.y }, elbow: r.elbow, hand: r.hand, z: S['a' + side + 'z'], shape: Math.round(S['a' + side + 'h'] / iw), clamped: r.clamped, w: wgt };
  });

  /* tête */
  var hd = { x: P.head.x + (S.hx - S._hx0), y: P.head.y + (S.hy - S._hy0) };
  var nz = A.noise(ch.seed, t * 0.35) * 0.8;
  S.head = { x: hd.x, y: hd.y + S.bob * 0.7 + S.breath * 0.6, roll: S.hroll + nz + S.rot * 57.3 * 0.35, yaw: clamp(yaw * 0.62 + S.hyaw, -1.2, 1.2), pitch: S.hpitch };

  /* yeux */
  var blink = R.blinkAmount(ch, t);
  var openBase = clamp(S.eyeO, 0, 1.25);
  blink *= (1 - clamp(S.eyeClose, 0, 1)) * (S.eyeO > 1.1 ? 0.3 : 1) * (S.eyeHappy > 0.5 ? 0 : 1);
  var wander = (1 - S.gazeLock);
  var gx = S.gx + wander * (A.noise(ch.seed + 5, t * 0.6) * 0.1 + glance(ch, t, 0));
  var gy = S.gy + wander * (A.noise(ch.seed + 9, t * 0.5) * 0.07 + glance(ch, t, 1) * 0.5);
  S.eyes = { open: openBase * (1 - blink), blink: blink, gx: clamp(gx, -1, 1), gy: clamp(gy, -1, 1), sq: S.eyeSq, happy: S.eyeHappy, close: S.eyeClose };
  S.closedness = clamp(1 - S.eyes.open / Math.max(0.2, 1) + 0, 0, 1);
  S.mouth = mouthFinal(S, ch, t);
};
function glance(ch, t, k) {  // petits regards furtifs, irréguliers (déterministes)
  var seg = Math.floor(t / 3.1), r = A.rand(ch.seed + k, seg);
  if (r > 0.45) return 0;
  var st = seg * 3.1 + A.rand(ch.seed + 3, seg) * 2, u = (t - st) / 0.7;
  if (u < 0 || u > 1) return 0;
  return Math.sin(u * Math.PI) * (A.rand(ch.seed + 4, seg) * 2 - 1) * 0.35;
}
})(typeof window !== 'undefined' ? window : globalThis);
