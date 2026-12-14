/* AnimPy.js — bibliothèque d'animations 2D déterministes. Fichier généré par tools/build.py : ne pas modifier à la main. */

/* ===== 00-core.js ===== */
/* AnimPy.js — bibliothèque d'animations 2D déterministes (corps, visage, lip-sync, duos).
 * Aucune dépendance au temps réel : tout est une fonction pure du temps t (secondes).
 * Interdit ici : Date, performance.now, setTimeout, setInterval, requestAnimationFrame, Math.random. */
(function (root) {
'use strict';
var A = root.AnimPy = root.AnimPy || {};
A.version = '1.0.0';

function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function smoother(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
A.math = { clamp: clamp, lerp: lerp, smooth: smooth, smoother: smoother };

A.ease = {
  linear: function (t) { return clamp(t, 0, 1); },
  inOut: smooth, smoother: smoother,
  in: function (t) { t = clamp(t, 0, 1); return t * t * t; },
  out: function (t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); },
  inSine: function (t) { return 1 - Math.cos(clamp(t, 0, 1) * Math.PI / 2); },
  outSine: function (t) { return Math.sin(clamp(t, 0, 1) * Math.PI / 2); },
  outBack: function (t) { t = clamp(t, 0, 1); var c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  bell: function (t) { t = clamp(t, 0, 1); return Math.sin(Math.PI * t); },
  /* plateau : monte sur a, tient, redescend sur b (a et b = fractions de 0..1) */
  plateau: function (t, a, b) { return smooth(t / a) * smooth((1 - t) / b); }
};
function easeFn(e) { return typeof e === 'function' ? e : (A.ease[e] || A.ease.inOut); }
A.easeFn = easeFn;

/* --- aléa déterministe (hash entier) --- */
function hash32(n) {
  n = n | 0;
  n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) | 0; n = n ^ (n >>> 4);
  n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15);
  return (n >>> 0) / 4294967296;
}
A.rand = function (seed, k) { return hash32(Math.imul(seed | 0, 374761393) + Math.imul(k | 0, 668265263) + 1013904223); };
A.hashString = function (s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; };
/* bruit lisse 1D dans [-1,1] */
A.noise = function (seed, t) {
  var i = Math.floor(t), f = t - i;
  return lerp(A.rand(seed, i) * 2 - 1, A.rand(seed, i + 1) * 2 - 1, smooth(f));
};

/* --- registres --- */
A.clips = {};        // animations solo (corps, visage, regard, émotions)
A.pairs = {};        // animations à deux personnages
A.expressions = {};  // tables d'expressions faciales
A.defineClip = function (name, def) { def.name = name; def.kind = 'solo'; A.clips[name] = def; return def; };
A.definePair = function (name, def) { def.name = name; def.kind = 'pair'; A.pairs[name] = def; return def; };
A.list = function () {
  var out = { solo: [], pair: [], expressions: Object.keys(A.expressions) };
  Object.keys(A.clips).forEach(function (k) { out.solo.push({ name: k, category: A.clips[k].category, desc: A.clips[k].desc }); });
  Object.keys(A.pairs).forEach(function (k) { out.pair.push({ name: k, category: A.pairs[k].category, desc: A.pairs[k].desc }); });
  return out;
};

/* --- valeurs par défaut de tous les canaux --- */
A.defaults = function () {
  return {
    // corps
    ox: 0, oy: 0, face: 0, lean: 0, fwd: 0, sit: 0, crouch: 0, shrug: 0, hunch: 0, sway: 0, twist: 0, bounce: 0, gait: 0, shake: 0,
    // tête
    hyaw: 0, hroll: 0, hpitch: 0, hx: 0, hy: 0,
    // bras (L = côté gauche de l'écran, R = droit) : cible de la main (px locaux relatifs à l'épaule), poids IK, ordre d'affichage, forme de main, coude
    aLw: 0, aLx: 0, aLy: 0, aLz: 1, aLh: 0, aLb: 1,
    aRw: 0, aRx: 0, aRy: 0, aRz: 1, aRh: 0, aRb: 1,
    // yeux / sourcils
    brL: 0, brR: 0, brAL: 0, brAR: 0, eyeO: 1, eyeSq: 0, eyeHappy: 0, eyeClose: 0, gx: 0, gy: 0, gazeLock: 0,
    // bouche au repos (expression) : sourire, ouverture, largeur, arrondi, style de parole
    mSmile: 0, mOpen0: 0, mW0: 0, mRound0: 0, mTeeth0: 0, spOpen: 0, spWide: 0,
    // effets
    blush: 0, tears: 0, sweat: 0, hearts: 0, anger: 0, sparkle: 0,
    // ordre de dessin entre personnages et contact
    zo: 0
  };
};
A.PERSIST_NOTE = 'ox = additif persistant ; face/sit/crouch = valeur persistante (set)';
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== 10-engine.js ===== */
/* Moteur : personnages, planification des clips, mélange par priorité, monde (évaluation pure de t). */
(function (root) {
'use strict';
var A = root.AnimPy, clamp = A.math.clamp, lerp = A.math.lerp, smooth = A.math.smooth;

/* ---------- personnage ---------- */
A.character = function (opts) {
  opts = opts || {};
  var id = opts.id || 'perso';
  var ch = {
    id: id, name: opts.name || id,
    x: opts.x != null ? opts.x : 960, y: opts.y != null ? opts.y : 960, scale: opts.scale != null ? opts.scale : 1,
    facing: opts.facing != null ? opts.facing : 0,          // -1 regarde à gauche … +1 à droite
    look: Object.assign({}, A.LOOKS[id] || A.LOOKS.default, opts.look || {}),
    seed: A.hashString(opts.seed != null ? opts.seed : id),
    clips: [], cursor: 0, lip: [], _cid: 1, _dirty: true, _sorted: [], _blinks: [], _blinkT: -1, world: null
  };
  return ch;
};
A.reset = function (ch) { ch.clips = []; ch.lip = []; ch.cursor = 0; ch._dirty = true; ch._cid = 1; };

/* ---------- planification ---------- */
function buildClip(ch, def, name, opts, extra) {
  opts = opts || {};
  var dur = opts.duration != null ? opts.duration : (typeof def.duration === 'function' ? def.duration(opts) : def.duration);
  if (!(dur > 0)) dur = 1;
  var start = opts.start != null ? opts.start : (ch.cursor + (opts.after || 0));
  var fi = opts.fadeIn != null ? opts.fadeIn : (def.fadeIn != null ? def.fadeIn : Math.min(0.3, dur * 0.25));
  var fo = opts.fadeOut != null ? opts.fadeOut : (def.fadeOut != null ? def.fadeOut : Math.min(0.3, dur * 0.25));
  var clip = {
    id: ch._cid++, name: name, def: def, start: start, duration: dur,
    intensity: opts.intensity != null ? opts.intensity : 1, speed: opts.speed != null ? opts.speed : 1,
    priority: opts.priority != null ? opts.priority : (def.priority != null ? def.priority : 1),
    fadeIn: fi, fadeOut: fo, params: opts, cut: null, cutFade: 0,
    hold: !!(opts.hold || def.hold), pair: null
  };
  if (extra) for (var k in extra) clip[k] = extra[k];
  return clip;
}
function schedule(ch, clip, def, opts) {
  ch.clips.push(clip); ch._dirty = true;
  var par = opts && opts.parallel != null ? opts.parallel : def.parallel;
  if (!par) ch.cursor = Math.max(ch.cursor, clip.start + clip.duration);
  return clip;
}
A.play = function (ch, name, opts) {
  var def = A.clips[name];
  if (!def) throw new Error('AnimPy: animation inconnue "' + name + '" — voir AnimPy.list()');
  opts = opts || {};
  var clip = buildClip(ch, def, name, opts);
  if (def.init) def.init(clip, ch, opts);
  return schedule(ch, clip, def, opts);
};
A.positionAt = function (ch, t) { return ch.x + A.oxAt(ch, t); };

/* Duos : crée un clip sur chaque personnage, avec la géométrie capturée à l'instant de départ. */
A.playPair = function (a, b, name, opts) {
  var def = A.pairs[name];
  if (!def) throw new Error('AnimPy: animation de duo inconnue "' + name + '" — voir AnimPy.list()');
  opts = opts || {};
  var start = opts.start != null ? opts.start : Math.max(a.cursor, b.cursor) + (opts.after || 0);
  opts = Object.assign({}, opts, { start: start });
  var ca = buildClip(a, def, name, opts), cb = buildClip(b, def, name, opts);
  var xa0 = A.positionAt(a, start), xb0 = A.positionAt(b, start);
  var shared = {
    xa0: xa0, xb0: xb0, d: (xb0 >= xa0 ? 1 : -1), ya: a.y, yb: b.y,
    sa: a.scale, sb: b.scale, idA: a.id, idB: b.id
  };
  var pr = Object.assign({}, def.defaults || {}, opts);
  if (def.setup) def.setup(shared, pr, a, b, ca, cb);
  ca.pair = { role: 'a', other: b.id, shared: shared, p: pr };
  cb.pair = { role: 'b', other: a.id, shared: shared, p: pr };
  schedule(a, ca, def, opts); schedule(b, cb, def, opts);
  a.cursor = b.cursor = Math.max(a.cursor, b.cursor);
  return [ca, cb];
};

/* Interruption : fige/atténue proprement tout ce qui est en cours à l'instant t. */
A.interrupt = function (ch, t, opts) {
  opts = opts || {};
  var F = opts.fade != null ? opts.fade : 0.35, n = 0;
  ch.clips.forEach(function (c) {
    var end = c.start + c.duration;
    if (c.start <= t && (c.cut == null ? t < end : t < c.cut) && (opts.name == null || c.name === opts.name)) {
      c.cut = t; c.cutFade = Math.max(F, 0.05); n++;
    } else if (c.start > t && (opts.name == null || c.name === opts.name) && opts.dropFuture !== false) {
      c._dead = true;
    }
  });
  ch.clips = ch.clips.filter(function (c) { return !c._dead; });
  ch.cursor = Math.max(t, 0); ch._dirty = true;
  return n;
};

/* Séquence chaînée : A.sequence(hugo).play('walk',{...}).wait(.5).play('wave') */
A.sequence = function (ch, t0) {
  var s = { t: t0 != null ? t0 : ch.cursor };
  s.play = function (name, opts) {
    opts = Object.assign({}, opts, { start: s.t });
    var c = A.play(ch, name, opts);
    if (!(opts.parallel || A.clips[name].parallel)) s.t = c.start + c.duration; return s;
  };
  s.wait = function (d) { s.t += d; return s; };
  s.at = function (t) { s.t = t; return s; };
  s.parallel = function (name, opts) { A.play(ch, name, Object.assign({}, opts, { start: s.t, parallel: true })); return s; };
  s.end = function () { ch.cursor = Math.max(ch.cursor, s.t); return s.t; };
  return s;
};

/* ---------- évaluation d'un clip ---------- */
function timing(c, t) {
  var elapsed = t - c.start;
  if (elapsed < 0) return null;
  var end = c.start + c.duration, active, n, tau;
  if (c.hold) end = c.holdEnd != null ? c.holdEnd : Infinity;
  if (c.cut != null) {
    var cend = c.cut + c.cutFade; end = Math.min(end, cend);
    active = t < end;
    if (t <= c.cut) n = elapsed / c.duration;
    else { tau = Math.min(t - c.cut, c.cutFade); n = (c.cut - c.start) / c.duration + (tau - tau * tau / (2 * c.cutFade)) / c.duration; }
  } else { active = t < end; n = elapsed / c.duration; }
  n = clamp(n, 0, 1);
  var el = c.cut != null ? Math.min(elapsed, (c.cut - c.start) + c.cutFade * 0.5) : Math.min(elapsed, c.duration);
  var wi = c.fadeIn > 0 ? smooth(elapsed / c.fadeIn) : 1;
  var wo = (c.hold && c.holdEnd == null && c.cut == null) ? 1 : (c.fadeOut > 0 ? smooth((end - t) / c.fadeOut) : 1);
  var w = active ? wi * wo : 0;
  return { n: n, s: (c.hold ? Math.min(elapsed, 1e6) : el) * c.speed, elapsed: elapsed, active: active, w: w, wi: wi };
}
A._timing = timing;

function applyOut(S, out, def, tm, c) {
  if (!out) return;
  var pers = def.persist || {};
  for (var k in out) {
    var v = out[k];
    if (k === '_contact') { if (tm.w > 0.4) S._contact = v; continue; }
    if (typeof v !== 'number') { S[k] = v; continue; }
    var additive = k.charAt(0) === '+';
    var key = additive ? k.slice(1) : k;
    var pm = pers[key];
    if (pm === 'add') { S[key] += v; }
    else if (pm === 'set') {
      var wp = c.fadeIn > 0 ? smooth(tm.elapsed / (c.setFade != null ? c.setFade : c.fadeIn)) : 1;
      S[key] = lerp(S[key], v, wp);
    } else if (!tm.active) { /* clip terminé */ }
    else if (additive) S[key] += v * tm.w;
    else S[key] = lerp(S[key], v, tm.w);
  }
}
A._applyOut = applyOut;

function sorted(ch) {
  if (ch._dirty) {
    ch._sorted = ch.clips.slice().sort(function (a, b) { return (a.priority - b.priority) || (a.start - b.start) || (a.id - b.id); });
    ch._dirty = false;
  }
  return ch._sorted;
}
A._sorted = sorted;

/* Décalage horizontal cumulé (ox) à l'instant t — sert aux jambes et aux duos. */
A.oxAt = function (ch, t) {
  var ox = 0, list = sorted(ch);
  for (var i = 0; i < list.length; i++) {
    var c = list[i], def = c.def;
    if (!def.moves || c.start > t) continue;
    var tm = timing(c, t); if (!tm) continue;
    var ctx = { ch: ch, t: t, role: c.pair ? c.pair.role : null, pair: c.pair, phase: 1, clip: c, intensity: c.intensity };
    var out = def.fn(tm.n, tm.s, c.pair ? c.pair.p : c.params, ctx, c);
    if (out && typeof out.ox === 'number') ox += out.ox;
  }
  return ox;
};
A.faceAt = function (ch, t) { return A.solveBody(ch, t).face; };

function newState(ch) {
  var S = A.defaults(); S.face = ch.facing; return S;
}
A._newState = newState;

/* Phase 1 : corps/visage sans dépendre des autres personnages. */
A.solveBody = function (ch, t, S) {
  S = S || newState(ch);
  var list = sorted(ch);
  for (var i = 0; i < list.length; i++) {
    var c = list[i]; if (c.start > t) continue;
    var tm = timing(c, t); if (!tm) continue;
    var def = c.def;
    if (!tm.active && !def.persist) continue;
    var ctx = { ch: ch, t: t, role: c.pair ? c.pair.role : null, pair: c.pair, phase: 1, clip: c, intensity: c.intensity };
    var out = def.fn ? def.fn(tm.n, tm.s, c.pair ? c.pair.p : c.params, ctx, c) : null;
    if (!tm.active) { // clip terminé : seuls les canaux persistants comptent
      var pers = def.persist, o2 = {}; if (!pers || !out) continue;
      for (var k in out) { var kk = k.charAt(0) === '+' ? k.slice(1) : k; if (pers[kk]) o2[k] = out[k]; }
      out = o2;
    }
    applyOut(S, out, def, tm, c);
  }
  return S;
};

/* Phase 2 : bras, tête, regard dépendant d'un autre personnage (fn2). */
A.solveRelational = function (ch, t, S, world, P) {
  var list = sorted(ch);
  for (var i = 0; i < list.length; i++) {
    var c = list[i]; if (c.start > t || !c.def.fn2) continue;
    var tm = timing(c, t); if (!tm || !tm.active) continue;
    var ctx = { ch: ch, t: t, role: c.pair ? c.pair.role : null, pair: c.pair, phase: 2, clip: c, intensity: c.intensity, world: world, self: P[ch.id],
      other: function (id) { return P[id] || null; } };
    var out = c.def.fn2(tm.n, tm.s, c.pair ? c.pair.p : c.params, ctx, c);
    applyOut(S, out, { persist: null }, tm, c);
  }
};

/* ---------- monde ---------- */
A.World = function (opts) {
  opts = opts || {};
  this.width = opts.width || 1920; this.height = opts.height || 1080;
  this.chars = {}; this.list = []; this._cacheT = null; this._cache = null;
  this.background = opts.background || null; this.props = [];
};
A.createWorld = function (opts) { return new A.World(opts); };
A.World.prototype.add = function (ch) { ch.world = this; this.chars[ch.id] = ch; this.list.push(ch); this._cacheT = null; return ch; };
A.World.prototype.get = function (id) { return this.chars[id]; };
A.World.prototype.reset = function () { this.list.forEach(A.reset); this._cacheT = null; };
A.World.prototype.duration = function () {
  var m = 0; this.list.forEach(function (c) { c.clips.forEach(function (k) { m = Math.max(m, k.start + k.duration); }); c.lip.forEach(function (l) { m = Math.max(m, l.end); }); });
  return m;
};
A.World.prototype.pose = function (id, t) { return this.solve(t)[id]; };
A.World.prototype.solve = function (t) {
  if (this._cacheT === t && this._cache && !this.list.some(function (c) { return c._dirty; })) return this._cache;
  var P = {}, self = this;
  this.list.forEach(function (ch) {
    var S = A.solveBody(ch, t);
    S.id = ch.id; S.ch = ch; S.t = t; S.X = ch.x + S.ox; S.Y = ch.y + S.oy; S.GY = ch.y; S.S = ch.scale;
    P[ch.id] = S;
  });
  this.list.forEach(function (ch) { A.rig.preparePoints(P[ch.id], ch, t); });
  this.list.forEach(function (ch) { A.solveRelational(ch, t, P[ch.id], self, P); });
  this.list.forEach(function (ch) { A.rig.finalize(P[ch.id], ch, t, self); });
  this._cacheT = t; this._cache = P;
  return P;
};
/* Pose du corps seule à un autre instant (regard avec retard, etc.). */
A.World.prototype.bodyAt = function (id, t) {
  var ch = this.chars[id], S = A.solveBody(ch, t);
  S.X = ch.x + S.ox; S.Y = ch.y + S.oy; S.S = ch.scale; S.ch = ch; S.id = id; S.t = t;
  A.rig.preparePoints(S, ch, t); return S;
};
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== 20-rig.js ===== */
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

/* ===== 30-draw.js ===== */
/* Rendu canvas 2D (style : peau blanche, yeux noirs à reflets blancs, sourcils noirs pleins, joues qui rougissent). */
(function (root) {
'use strict';
var A = root.AnimPy, clamp = A.math.clamp, lerp = A.math.lerp, G = A.rig.G;
var D = A.draw = {};

function line(c, pts, w, col) { c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function limb(c, pts, w, col, ink) { line(c, pts, w + 7, ink); line(c, pts, w, col); }
function ell(c, x, y, rx, ry, fill, stroke, lw) { c.beginPath(); c.ellipse(x, y, Math.max(rx, 0.01), Math.max(ry, 0.01), 0, 0, 6.2832); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw || 4; c.strokeStyle = stroke; c.stroke(); } }

D.legs = function (c, S, ch) {
  var L = ch.look;
  ['L', 'R'].forEach(function (s) {
    var l = S.legs[s];
    limb(c, [l.hip, l.knee, l.foot], 27, L.pants, L.ink);
  });
  ['L', 'R'].forEach(function (s) {
    var f = S.legs[s].foot;
    ell(c, f.x + (S.yaw >= 0 ? 6 : -6) * Math.abs(S.yaw), f.y - 5, 21, 11, L.shoe, L.ink, 4.5);
  });
};

D.torso = function (c, S, ch) {
  var P = S.pts, L = ch.look, hw = G.hipHalf * (1 - 0.15 * Math.abs(S.yaw));
  var hipL = { x: P.hip.x - P.px * hw, y: P.hip.y - P.py * hw }, hipR = { x: P.hip.x + P.px * hw, y: P.hip.y + P.py * hw };
  c.beginPath();
  c.moveTo(hipL.x, hipL.y + 4);
  c.quadraticCurveTo(hipL.x - P.px * 4 - P.ux * -10, (hipL.y + P.shL.y) / 2, P.shL.x, P.shL.y + 6);
  c.quadraticCurveTo(P.base.x, P.base.y - 16 - S.shrug * 6, P.shR.x, P.shR.y + 6);
  c.quadraticCurveTo(hipR.x + P.px * 4, (hipR.y + P.shR.y) / 2, hipR.x, hipR.y + 4);
  c.quadraticCurveTo(P.hip.x, P.hip.y + 18, hipL.x, hipL.y + 4);
  c.closePath(); c.fillStyle = L.shirt; c.fill(); c.lineWidth = 5; c.strokeStyle = L.ink; c.lineJoin = 'round'; c.stroke();
  // col + ourlet
  c.beginPath(); c.moveTo(P.base.x - 18, P.base.y - 4); c.quadraticCurveTo(P.base.x, P.base.y + 12, P.base.x + 18, P.base.y - 4);
  c.lineWidth = 3.5; c.strokeStyle = L.ink; c.stroke();
};

D.arm = function (c, S, ch, side) {
  var a = S.arms[side], L = ch.look;
  if (a.shape === 4) { // main dans la poche : l'avant-bras plonge dans le vêtement
    limb(c, [a.sh, a.elbow, a.hand], 22, L.shirt, L.ink); return;
  }
  limb(c, [a.sh, a.elbow, a.hand], 22, L.shirt, L.ink);
  // manche : petit bracelet près de la main
  var dx = a.hand.x - a.elbow.x, dy = a.hand.y - a.elbow.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  var hx = a.hand.x + ux * 4, hy = a.hand.y + uy * 4;
  ell(c, hx, hy, 12.5, 12.5, L.skin, L.ink, 4);
  if (a.shape === 1) { c.beginPath(); c.moveTo(hx - 6, hy - 1); c.lineTo(hx + 6, hy - 1); c.lineWidth = 3; c.strokeStyle = L.ink; c.stroke(); }
  if (a.shape === 2) { for (var k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(hx + ux * 5 - uy * k * 5, hy + uy * 5 + ux * k * 5); c.lineTo(hx + ux * 12 - uy * k * 6, hy + uy * 12 + ux * k * 6); c.lineWidth = 3; c.strokeStyle = L.ink; c.stroke(); } }
  if (a.shape === 3) { line(c, [{ x: hx, y: hy }, { x: hx + ux * 26, y: hy + uy * 26 }], 8, L.ink); line(c, [{ x: hx, y: hy }, { x: hx + ux * 26, y: hy + uy * 26 }], 4, L.skin); }
  if (a.shape === 5) { // mains enlacées : petits doigts
    c.beginPath(); c.arc(hx, hy, 6, 0, 6.2832); c.lineWidth = 2.5; c.strokeStyle = L.ink; c.stroke();
  }
};

/* ---- cheveux ---- */
function hairBack(c, S, ch, H) {
  var L = ch.look, yaw = H.yaw, dx = yaw * 8, rx = G.headRX, ry = G.headRY;
  c.fillStyle = L.hair; c.strokeStyle = L.ink; c.lineWidth = 5; c.lineJoin = 'round';
  if (L.style === 'long') {
    c.beginPath(); c.moveTo(-rx - 8 + dx, -10); c.quadraticCurveTo(-rx - 16 + dx, 80, -rx + 6 + dx, 108);
    c.lineTo(rx - 6 + dx, 108); c.quadraticCurveTo(rx + 16 + dx, 80, rx + 8 + dx, -10); c.quadraticCurveTo(dx, -ry - 24, -rx - 8 + dx, -10); c.fill(); c.stroke();
  } else if (L.style === 'bob') {
    c.beginPath(); c.moveTo(-rx - 8 + dx, -10); c.quadraticCurveTo(-rx - 14 + dx, 50, -rx + 4 + dx, 58);
    c.lineTo(rx - 4 + dx, 58); c.quadraticCurveTo(rx + 14 + dx, 50, rx + 8 + dx, -10); c.quadraticCurveTo(dx, -ry - 24, -rx - 8 + dx, -10); c.fill(); c.stroke();
  } else if (L.style === 'pony') {
    var side = yaw >= 0 ? -1 : 1, sw = Math.sin(H.t * 2.2) * 3;
    c.beginPath(); c.ellipse(side * (rx + 16) + dx, 6 + sw, 15, 36, side * 0.25, 0, 6.2832); c.fill(); c.stroke();
  }
}
function hairFront(c, S, ch, H) {
  var L = ch.look, yaw = H.yaw, dx = yaw * 12, rx = G.headRX, ry = G.headRY;
  c.fillStyle = L.hair; c.strokeStyle = L.ink; c.lineWidth = 5; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-rx - 3 + dx * 0.4, 0);
  c.bezierCurveTo(-rx - 8 + dx * 0.4, -ry - 22, rx + 8 + dx * 0.4, -ry - 22, rx + 3 + dx * 0.4, 0);
  // frange
  var fy = -26;
  c.lineTo(rx - 8 + dx, fy + 4); c.quadraticCurveTo(rx * 0.5 + dx, fy - 8, 14 + dx, fy + 6);
  c.quadraticCurveTo(-6 + dx, fy - 12, -26 + dx, fy + 4); c.quadraticCurveTo(-rx * 0.7 + dx, fy - 6, -rx + 8 + dx, fy + 6);
  c.closePath(); c.fill(); c.stroke();
  if (L.style === 'spiky') {
    c.beginPath();
    for (var i = 0; i < 5; i++) { var bx = -44 + i * 22 + dx * 0.5; c.moveTo(bx - 10, -ry - 6); c.lineTo(bx + 2, -ry - 32 - (i % 2) * 8); c.lineTo(bx + 12, -ry - 6); }
    c.fill(); c.stroke();
  } else if (L.style === 'curly') {
    for (var j = 0; j < 6; j++) { var cx = -48 + j * 19 + dx * 0.5; ell(c, cx, -ry - 4 - (j % 2) * 5, 15, 13, L.hair, L.ink, 4.5); }
  }
}

D.hairBack = function (c, S, ch) {
  var H = S.head; H.t = S.t; c.save(); c.translate(H.x, H.y); c.rotate(H.roll * Math.PI / 180); hairBack(c, S, ch, H); c.restore();
};
D.head = function (c, S, ch) {
  var H = S.head, L = ch.look, E = S.eyes, M = S.mouth, yaw = H.yaw, t = S.t;
  H.t = t;
  c.save(); c.translate(H.x, H.y); c.rotate(H.roll * Math.PI / 180);
  // cou
  c.fillStyle = L.skin; c.fillRect(-12, 40, 24, 28); c.lineWidth = 4; c.strokeStyle = L.ink; c.strokeRect(-12, 40, 24, 28);
  var rx = G.headRX * (1 - 0.05 * Math.abs(yaw)), ry = G.headRY * (1 - 0.06 * Math.abs(S.head.pitch)) ;
  var py = H.pitch * 10;
  ell(c, 0, py * 0.3, rx, ry, L.skin, L.ink, 5);
  // oreilles
  var earX = yaw * 4; ell(c, -rx + 2 + earX, 10, 7, 11, L.skin, L.ink, 4); ell(c, rx - 2 + earX, 10, 7, 11, L.skin, L.ink, 4);
  ell(c, 0, py * 0.3, rx - 1, ry - 1, L.skin, null);
  var cw = Math.cos(yaw * 0.7), sh = yaw * 21, fy = py;
  // rougeurs
  var bl = clamp(S.blush, 0, 1.6), base = 0.1, alpha = clamp(base + bl * 0.8, 0, 0.95);
  if (bl > 1) { c.save(); c.beginPath(); c.ellipse(0, py * 0.3, rx - 2, ry - 2, 0, 0, 6.2832); c.clip(); c.fillStyle = 'rgba(255,70,90,' + clamp((bl - 1) * 0.75, 0, 0.55) + ')'; c.fillRect(-rx, -ry, rx * 2, ry * 2); c.restore(); }
  [-1, 1].forEach(function (s) {
    var cx = s * 36 * cw + sh * 0.9, cy = 24 + fy, rr = 19 + bl * 6 + (s * yaw > 0 ? 3 : -3) * Math.abs(yaw);
    var g = c.createRadialGradient(cx, cy, 1, cx, cy, rr);
    g.addColorStop(0, 'rgba(255,80,105,' + alpha + ')'); g.addColorStop(1, 'rgba(255,80,105,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, rr, rr * 0.8, 0, 0, 6.2832); c.fill();
    if (bl > 0.55) { c.strokeStyle = 'rgba(214,40,70,' + clamp((bl - 0.5) * 1.4, 0, 0.9) + ')'; c.lineWidth = 2.5; c.lineCap = 'round';
      for (var k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(cx + k * 8 - 4, cy + 4); c.lineTo(cx + k * 8 + 4, cy - 5); c.stroke(); } }
  });
  // yeux
  [-1, 1].forEach(function (s) {
    var near = s * yaw > 0 ? 1 : 0, sc = 1 + s * yaw * 0.12;
    var ex = s * 23 * cw + sh + E.gx * 4, ey = 6 + fy + E.gy * 4;
    var open = clamp(E.open, 0, 1.25), rxE = 9.5 * sc, ryE = 13.5 * open * (1 - 0.38 * E.sq) * sc;
    if (E.happy > 0.5) { c.beginPath(); c.arc(ex, ey + 6, 11 * sc, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 5; c.strokeStyle = L.ink; c.lineCap = 'round'; c.stroke(); }
    else if (ryE < 2.4 || E.close > 0.85) { c.beginPath(); c.arc(ex, ey - 4, 10 * sc, Math.PI * 0.15, Math.PI * 0.85); c.lineWidth = 4.5; c.strokeStyle = L.ink; c.lineCap = 'round'; c.stroke(); }
    else {
      ell(c, ex, ey, rxE, ryE, L.ink, null);
      var hx = ex + E.gx * 2 - 2.5, hy = ey - ryE * 0.38 + E.gy * 1.5;
      if (ryE > 6) { ell(c, hx, hy, 3.8 * sc, 3.8 * sc * Math.min(1, ryE / 12), '#fff', null); ell(c, ex + 3 + E.gx * 2, ey + ryE * 0.35, 1.8, 1.8, '#fff', null); }
    }
    // sourcils
    var br = s < 0 ? S.brL : S.brR, ba = s < 0 ? S.brAL : S.brAR;
    var bx = s * 25 * cw + sh, by = -22 + fy - br * 11 - (open > 1.05 ? 3 : 0) + (E.close > 0.5 ? 3 : 0);
    var len = 14 * sc; var inner = { x: bx - s * len, y: by - ba * 9 }, outer = { x: bx + s * len, y: by + ba * 9 };
    line(c, [inner, { x: bx, y: by - Math.abs(ba) * 1.5 }, outer], 7, L.ink);
  });
  // bouche
  D.mouth(c, M, sh, 35 + fy, L);
  hairFront(c, S, ch, H);
  c.restore();
  D.fx(c, S, ch);
};

D.mouth = function (c, M, sh, cy, L) {
  var hw = 11 + M.w * 7; hw = lerp(hw, 7.5, clamp(M.round, 0, 1));
  var open = clamp(M.open, 0, 1.2), H = open * 25, cl = M.smile * 9, ink = L.ink;
  c.save(); c.translate(sh, cy);
  if (open < 0.07 && !M.lipF) {
    var thick = 4 + M.press * 1.5, bulge = M.smile > 0.2 ? cl * 1.3 : cl * 1.1;
    c.beginPath(); c.moveTo(-hw - M.press * 2, -cl); c.quadraticCurveTo(0, bulge + 1 - M.press, hw + M.press * 2, -cl);
    c.lineWidth = thick; c.strokeStyle = ink; c.lineCap = 'round'; c.stroke();
  } else if (M.lipF) {
    c.beginPath(); c.moveTo(-hw, -cl); c.quadraticCurveTo(0, 2, hw, -cl); c.lineTo(hw - 2, -cl + 6 + H * 0.4); c.quadraticCurveTo(0, 10 + H * 0.5, -hw + 2, -cl + 6 + H * 0.4); c.closePath();
    c.fillStyle = '#4a0f1c'; c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-hw, -cl - 1, hw * 2, 7); c.restore();
    c.lineWidth = 4; c.strokeStyle = ink; c.stroke();
  } else {
    c.beginPath(); c.moveTo(-hw, -cl);
    c.quadraticCurveTo(0, -cl * 0.5 - 1 - open * 2 + (M.round > 0.5 ? -3 : 0), hw, -cl);
    c.bezierCurveTo(hw * 0.95, -cl + H * 0.9 + 2, -hw * 0.95, -cl + H * 0.9 + 2, -hw, -cl);
    c.closePath(); c.fillStyle = '#4a0f1c'; c.fill();
    c.save(); c.clip();
    if (M.teeth > 0.02) { c.fillStyle = '#fff'; c.fillRect(-hw, -cl - 2, hw * 2, 3 + M.teeth * Math.min(9, H * 0.5)); }
    if (M.tongue > 0.02 || H > 12) { c.fillStyle = '#ff8aa0'; c.beginPath(); c.ellipse(0, -cl + H * 0.95, hw * 0.55, Math.max(2, H * 0.32 * (0.6 + M.tongue)), 0, 0, 6.2832); c.fill(); }
    c.restore();
    c.lineWidth = 4; c.strokeStyle = ink; c.lineJoin = 'round'; c.stroke();
  }
  c.restore();
};

D.fx = function (c, S, ch) {
  var H = S.head, t = S.t;
  c.save(); c.translate(H.x, H.y);
  if (S.hearts > 0.02) {
    for (var i = 0; i < 3; i++) {
      var u = ((t * 0.55 + i / 3) % 1), a = Math.sin(u * Math.PI) * clamp(S.hearts, 0, 1);
      var hx = (i - 1) * 34 + Math.sin(t * 2 + i) * 6, hy = -88 - u * 60, sz = 13 + i % 2 * 4;
      c.globalAlpha = a; c.fillStyle = '#ff4d79'; c.strokeStyle = ch.look.ink; c.lineWidth = 3;
      c.beginPath(); c.moveTo(hx, hy + sz * 0.9); c.bezierCurveTo(hx - sz * 1.6, hy - sz * 0.3, hx - sz * 0.6, hy - sz * 1.3, hx, hy - sz * 0.45);
      c.bezierCurveTo(hx + sz * 0.6, hy - sz * 1.3, hx + sz * 1.6, hy - sz * 0.3, hx, hy + sz * 0.9); c.fill(); c.stroke();
    }
    c.globalAlpha = 1;
  }
  if (S.sweat > 0.02) { var sy = 20 + S.sweat * 14 + (t * 20 % 12); c.globalAlpha = clamp(S.sweat, 0, 1); c.fillStyle = '#8fd4ff'; c.strokeStyle = ch.look.ink; c.lineWidth = 3;
    c.beginPath(); c.moveTo(62, -34); c.quadraticCurveTo(76, -12, 62, -6); c.quadraticCurveTo(48, -12, 62, -34); c.fill(); c.stroke(); c.globalAlpha = 1; }
  if (S.tears > 0.02) { [-1, 1].forEach(function (s) { var u = (t * 0.9 + (s > 0 ? 0.4 : 0)) % 1, len = 12 + S.tears * 30;
    c.globalAlpha = clamp(S.tears, 0, 1) * 0.9; c.fillStyle = '#8fd4ff'; c.strokeStyle = ch.look.ink; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(s * 26 + S.yaw * 21, 22 + u * len, 4.5, 8, 0, 0, 6.2832); c.fill(); c.stroke();
    c.fillRect(s * 26 + S.yaw * 21 - 2.5, 14, 5, Math.max(0, u * len - 2)); c.globalAlpha = 1; }); }
  if (S.anger > 0.02) { c.globalAlpha = clamp(S.anger, 0, 1); c.strokeStyle = '#e03030'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(40, -58); c.lineTo(52, -58); c.moveTo(46, -64); c.lineTo(46, -52); c.moveTo(60, -62); c.lineTo(70, -68); c.stroke(); c.globalAlpha = 1; }
  if (S.sparkle > 0.02) { for (var j = 0; j < 3; j++) { var q = (t * 1.3 + j * 0.37) % 1, a2 = Math.sin(q * Math.PI) * clamp(S.sparkle, 0, 1), sx = (j - 1) * 52, sy2 = -70 - (j % 2) * 20, r = 9 * a2 + 2;
    c.globalAlpha = a2; c.fillStyle = '#ffe36a'; c.beginPath(); c.moveTo(sx, sy2 - r); c.lineTo(sx + r * 0.3, sy2 - r * 0.3); c.lineTo(sx + r, sy2); c.lineTo(sx + r * 0.3, sy2 + r * 0.3); c.lineTo(sx, sy2 + r); c.lineTo(sx - r * 0.3, sy2 + r * 0.3); c.lineTo(sx - r, sy2); c.lineTo(sx - r * 0.3, sy2 - r * 0.3); c.closePath(); c.fill(); } c.globalAlpha = 1; }
  c.restore();
};

/* ---- passes de dessin ---- */
function enter(c, S) { c.save(); c.translate(S.X, S.Y + S.bob); c.scale(S.S, S.S); }
D.character = function (c, S, ch) {
  enter(c, S);
  D.hairBack(c, S, ch); D.armsZ(c, S, ch, 0); D.legs(c, S, ch); D.torso(c, S, ch); D.armsZ(c, S, ch, 1); D.head(c, S, ch);
  c.restore();
};
D.armsZ = function (c, S, ch, z) {
  ['L', 'R'].forEach(function (s) { if ((S.arms[s].z >= 0.5 ? 1 : 0) === z) D.arm(c, S, ch, s); });
};
D.shadow = function (c, S) {
  c.save(); c.translate(S.X, S.GY); c.scale(S.S, S.S); c.fillStyle = 'rgba(0,0,0,0.16)'; c.beginPath(); c.ellipse(0, 4, 78, 13, 0, 0, 6.2832); c.fill(); c.restore();
};

A.World.prototype.draw = function (c, t, opts) {
  opts = opts || {};
  var P = this.solve(t), list = this.list.map(function (ch) { return { ch: ch, S: P[ch.id] }; });
  if (this.background && opts.background !== false) this.background(c, t, this);
  list.sort(function (a, b) { return (a.S.zo - b.S.zo) || (a.S.Y - b.S.Y); });
  var contact = list.filter(function (o) { return o.S._contact; }), free = list.filter(function (o) { return !o.S._contact; });
  free.forEach(function (o) { D.shadow(c, o.S); });
  contact.forEach(function (o) { D.shadow(c, o.S); });
  free.forEach(function (o) { D.character(c, o.S, o.ch); });
  if (contact.length) {
    contact.forEach(function (o) { enter(c, o.S); D.hairBack(c, o.S, o.ch); D.armsZ(c, o.S, o.ch, 0); c.restore(); });
    contact.forEach(function (o) { enter(c, o.S); D.legs(c, o.S, o.ch); D.torso(c, o.S, o.ch); c.restore(); });
    contact.forEach(function (o) { enter(c, o.S); D.armsZ(c, o.S, o.ch, 1); c.restore(); });
    contact.forEach(function (o) { enter(c, o.S); D.head(c, o.S, o.ch); c.restore(); });
  }
  if (this.foreground && opts.background !== false) this.foreground(c, t, this);
  return P;
};
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== 40-lipsync.js ===== */
/* Lip-sync : visèmes + durées → bouche. Aucune boucle fixe : la bouche suit la progression réelle du dialogue. */
(function (root) {
'use strict';
var A = root.AnimPy, clamp = A.math.clamp, lerp = A.math.lerp, smooth = A.math.smooth;

/* formes de bouche : open (0..1), w (-1 étroit … +1 large), round (0..1), teeth, tongue, press (lèvres serrées), lipF (lèvre mordue : F/V) */
A.VISEMES = {
  X:  null,  // repos : reprend l'expression courante
  M:  { open: 0,    w: 0,    round: 0,   teeth: 0,   tongue: 0,   press: 1, lipF: 0 },   // M B P : lèvres pressées
  A:  { open: 0.95, w: 0.3,  round: 0,   teeth: 0.3, tongue: 0.4, press: 0, lipF: 0 },
  E:  { open: 0.5,  w: 0.8,  round: 0,   teeth: 0.7, tongue: 0.2, press: 0, lipF: 0 },
  I:  { open: 0.26, w: 1,    round: 0,   teeth: 1,   tongue: 0,   press: 0, lipF: 0 },
  O:  { open: 0.68, w: -0.4, round: 0.9, teeth: 0,   tongue: 0.2, press: 0, lipF: 0 },
  U:  { open: 0.3,  w: -0.7, round: 1,   teeth: 0,   tongue: 0,   press: 0, lipF: 0 },
  F:  { open: 0.25, w: 0.3,  round: 0,   teeth: 1,   tongue: 0,   press: 0, lipF: 1 },   // F V : dents sur la lèvre
  L:  { open: 0.42, w: 0.3,  round: 0,   teeth: 0.6, tongue: 1,   press: 0, lipF: 0 },   // L T D N R K G
  S:  { open: 0.16, w: 0.6,  round: 0,   teeth: 1,   tongue: 0,   press: 0, lipF: 0 },   // S Z : dents serrées
  CH: { open: 0.26, w: -0.3, round: 0.6, teeth: 0.5, tongue: 0,   press: 0, lipF: 0 }    // CH J
};
/* style de parole (émotion) : multiplicateurs/biais appliqués aux visèmes */
A.SPEECH_STYLES = {
  neutral:  { open: 1,    smile: 0,     teeth: 0,   w: 0 },
  joy:      { open: 1.12, smile: 0.4,   teeth: 0.2, w: 0.15 },
  sad:      { open: 0.78, smile: -0.4,  teeth: -0.1, w: -0.1 },
  surprise: { open: 1.3,  smile: 0,     teeth: 0,   w: -0.1 },
  angry:    { open: 0.95, smile: -0.25, teeth: 0.35, w: 0.1 },
  shy:      { open: 0.7,  smile: 0.12,  teeth: -0.1, w: -0.05 },
  whisper:  { open: 0.5,  smile: 0,     teeth: 0,   w: 0 },
  smile:    { open: 1,    smile: 0.45,  teeth: 0.15, w: 0.2 }
};

/* tables phonèmes → visèmes (ARPAbet, IPA/français, noms directs) */
var PH = {};
function reg(v, list) { list.split(' ').forEach(function (p) { PH[p] = v; }); }
reg('A', 'AA AH AY a ɑ ɑ̃ ã aa A'); reg('E', 'AE EH ER EY e ɛ ə œ ø ɛ̃ ẽ E EU'); reg('I', 'IH IY i y j Y I');
reg('O', 'AO AW OW OY o ɔ ɔ̃ õ O ON'); reg('U', 'UH UW u w ɥ W U OU');
reg('M', 'B M P b m p'); reg('F', 'F V f v'); reg('L', 'L N T D R K G NG HH l n t d ʁ r k g ŋ h N');
reg('S', 'S Z TH DH s z θ ð'); reg('CH', 'SH CH JH ZH ʃ ʒ tʃ dʒ J');
reg('X', 'SIL SP sil sp pause _ X');
A.phonemeToViseme = function (p) { if (p == null) return 'X'; var v = PH[p] || PH[String(p)] || PH[String(p).toUpperCase()]; return v || (A.VISEMES.hasOwnProperty(p) ? p : 'X'); };

/* ---- texte français → visèmes avec durées proportionnelles ---- */
A.visemesFromText = function (text, opts) {
  opts = opts || {};
  var s = String(text).toLowerCase().replace(/œ/g, 'oe').replace(/[’']/g, "'");
  var toks = [], i = 0, n = s.length;
  function isV(ch) { return 'aeiouyàâäéèêëîïôöùûüÿ'.indexOf(ch) >= 0; }
  while (i < n) {
    var c = s[i], c2 = s.substr(i, 2), c3 = s.substr(i, 3);
    if (c === ' ') { toks.push({ v: 'X', w: 0.12, gap: 1 }); i++; continue; }
    if (/[,;:]/.test(c)) { toks.push({ v: 'X', w: 2.2, gap: 1 }); i++; continue; }
    if (/[.!?]/.test(c)) { toks.push({ v: 'X', w: 3.2, gap: 1 }); i++; continue; }
    if (c === '…') { toks.push({ v: 'X', w: 3.5, gap: 1 }); i++; continue; }
    if (c3 === 'eau') { toks.push({ v: 'O', w: 1.1 }); i += 3; continue; }
    if (c2 === 'ou') { toks.push({ v: 'U', w: 1 }); i += 2; continue; }
    if (c2 === 'oi') { toks.push({ v: 'U', w: .5 }); toks.push({ v: 'A', w: 1 }); i += 2; continue; }
    if (c2 === 'au') { toks.push({ v: 'O', w: 1 }); i += 2; continue; }
    if (c2 === 'ai' || c2 === 'ei' || c2 === 'et' && (i + 2 >= n || s[i + 2] === ' ')) { toks.push({ v: 'E', w: 1 }); i += 2; continue; }
    if (c2 === 'eu' || c2 === 'oe') { toks.push({ v: 'E', w: 1 }); i += 2; continue; }
    if (c2 === 'ch') { toks.push({ v: 'CH', w: .6 }); i += 2; continue; }
    if (c2 === 'ph') { toks.push({ v: 'F', w: .6 }); i += 2; continue; }
    if (c2 === 'qu' || c2 === 'gu') { toks.push({ v: 'L', w: .45 }); i += 2; continue; }
    if ((c2 === 'an' || c2 === 'am' || c2 === 'en' || c2 === 'em') && !isV(s[i + 2] || ' ') && !(s[i + 2] === c2[1])) { toks.push({ v: 'A', w: 1.05 }); i += 2; continue; }
    if ((c2 === 'on' || c2 === 'om') && !isV(s[i + 2] || ' ')) { toks.push({ v: 'O', w: 1.05 }); i += 2; continue; }
    if ((c2 === 'in' || c2 === 'im' || c2 === 'ym') && !isV(s[i + 2] || ' ')) { toks.push({ v: 'E', w: 1 }); i += 2; continue; }
    if (c === 'e') {  // e muet en fin de mot
      var nx = s[i + 1] || ' ', nx2 = s[i + 2] || ' ';
      if ((nx === ' ' || /[.,!?;:…]/.test(nx) || (nx === 's' && (nx2 === ' ' || /[.,!?;:…]/.test(nx2)))) && i > 0 && !isV(s[i - 1])) { i++; continue; }
      toks.push({ v: 'E', w: .85 }); i++; continue;
    }
    if ('aàâä'.indexOf(c) >= 0) toks.push({ v: 'A', w: 1 });
    else if ('éèêë'.indexOf(c) >= 0) toks.push({ v: 'E', w: 1 });
    else if ('iîïy'.indexOf(c) >= 0) toks.push({ v: 'I', w: .9 });
    else if ('oô'.indexOf(c) >= 0 || c === 'ö') toks.push({ v: 'O', w: 1 });
    else if ('uùûü'.indexOf(c) >= 0) toks.push({ v: 'U', w: .9 });
    else if ('mbp'.indexOf(c) >= 0) toks.push({ v: 'M', w: .55 });
    else if ('fv'.indexOf(c) >= 0) toks.push({ v: 'F', w: .55 });
    else if ('szcç'.indexOf(c) >= 0) toks.push({ v: 'S', w: .5 });
    else if (c === 'j' || c === 'x') toks.push({ v: 'CH', w: .5 });
    else if ('ltdnrkgq'.indexOf(c) >= 0) toks.push({ v: 'L', w: .45 });
    else if (c === 'h') { /* muet */ }
    else if (c === 'w') toks.push({ v: 'U', w: .6 });
    i++;
  }
  // fusion des doublons consécutifs et pauses multiples
  var m = [];
  toks.forEach(function (k) {
    var l = m[m.length - 1];
    if (l && l.v === k.v && !k.gap) l.w += k.w * 0.5;
    else if (l && l.gap && k.gap) l.w = Math.max(l.w, k.w);
    else m.push({ v: k.v, w: k.w, gap: k.gap });
  });
  while (m.length && m[0].gap) m.shift(); while (m.length && m[m.length - 1].gap) m.pop();
  var tot = m.reduce(function (a, k) { return a + k.w; }, 0) || 1;
  var dur = opts.duration != null ? opts.duration : Math.max(0.4, String(text).length / 14);
  var t = opts.start || 0, items = [];
  m.forEach(function (k) {
    var d = dur * k.w / tot;
    if (!k.gap) items.push({ v: k.v, s: t, e: t + d });
    t += d;
  });
  return items;
};

/* ---- enregistrement d'une piste ---- */
function normalize(data, opts) {
  var out = [], t = opts.start || 0, off = opts.start || 0, sp = opts.speed || 1;
  var abs = data.some(function (d) { return d.start != null || d.t != null || d.s != null; });
  data.forEach(function (d) {
    var v = A.phonemeToViseme(d.viseme != null ? d.viseme : (d.v != null ? d.v : (d.ph != null ? d.ph : d.phoneme)));
    var s = d.start != null ? d.start : (d.t != null ? d.t : d.s);
    var dur = d.dur != null ? d.dur : (d.d != null ? d.d : (d.duration != null ? d.duration : null));
    var e = d.end != null ? d.end : (d.e != null ? d.e : null);
    if (s == null) s = t; else s = (abs && !opts.absolute ? off : 0) + s / sp;
    if (e == null) e = s + (dur != null ? dur / sp : 0.1);
    if (!(e > s)) e = s + 0.05;
    out.push({ v: v, s: s, e: e }); t = e;
  });
  out.sort(function (a, b) { return a.s - b.s; });
  return out;
}
A.lipsync = function (ch, data, opts) {
  opts = opts || {};
  var items = normalize(data, opts);
  var track = { items: items, style: opts.style || 'neutral', start: items.length ? items[0].s : 0, end: items.length ? items[items.length - 1].e : 0,
    amp: opts.amplitude || null, seed: A.hashString(ch.id + ':' + (items.length ? items[0].s : 0)), strength: opts.strength != null ? opts.strength : 1 };
  ch.lip.push(track);
  return track;
};
A.lipsyncText = function (ch, text, opts) {
  opts = opts || {};
  var items = A.visemesFromText(text, { start: 0, duration: opts.duration });
  return A.lipsync(ch, items.map(function (k) { return { v: k.v, s: k.s, e: k.e }; }), Object.assign({}, opts, { absolute: false, start: opts.start || 0 }));
};
/* Secours si on n'a que l'enveloppe audio : {fps, values:[0..1]} → visèmes de voyelles variés (non cycliques) */
A.lipsyncFromAmplitude = function (ch, amp, opts) {
  opts = opts || {}; var fps = amp.fps, v = amp.values, items = [], seed = A.hashString(ch.id + 'amp'), i = 0, st = opts.start || 0;
  var voy = ['A', 'E', 'O', 'I', 'U', 'A', 'E', 'O'];
  while (i < v.length) {
    while (i < v.length && v[i] < 0.08) i++;
    var j = i; while (j < v.length && v[j] >= 0.08) j++;
    var a = i, k = 0;
    while (a < j) { var seg = Math.max(2, Math.round(fps * (0.07 + A.rand(seed, a) * 0.1))), b = Math.min(j, a + seg);
      items.push({ v: voy[Math.floor(A.rand(seed, a + 99) * voy.length)], s: st + a / fps, e: st + b / fps }); a = b; k++; }
    i = j;
  }
  return A.lipsync(ch, items, Object.assign({}, opts, { amplitude: amp, absolute: true, start: 0 }));
};
A.clearLipsync = function (ch) { ch.lip = []; };

/* ---- évaluation de la bouche à l'instant t (retourne null si personne ne parle) ---- */
function target(v, style, S, rest, jit) {
  var base = A.VISEMES[v];
  if (!base) return { open: rest.open, w: rest.w, round: rest.round, teeth: rest.teeth, tongue: 0, press: 0, lipF: 0, smileBias: 0 };
  var st = A.SPEECH_STYLES[style] || A.SPEECH_STYLES.neutral, ex = 1 + S.spOpen;
  return { open: base.open * st.open * ex * jit, w: clamp(base.w + st.w + S.spWide, -1, 1), round: base.round, teeth: clamp(base.teeth + st.teeth * (base.open > 0.1 ? 1 : 0), 0, 1),
    tongue: base.tongue, press: base.press, lipF: base.lipF, smileBias: st.smile * (v === 'U' || v === 'O' ? 0.3 : 1) };
}
function mix(a, b, k) {
  var o = {}; for (var key in a) o[key] = lerp(a[key], b[key], k); return o;
}
function ampAt(tr, t) {
  if (!tr.amp) return 1;
  var f = (t - (tr.amp.start || 0)) * tr.amp.fps, i = Math.floor(f), v = tr.amp.values;
  if (i < 0 || i >= v.length - 1) return 0.7;
  return clamp(0.35 + lerp(v[i], v[i + 1], f - i) * 1.1, 0.3, 1.25);
}
A.lipAt = function (ch, t, S) {
  var rest = { open: S.mOpen0, w: S.mW0, round: S.mRound0, teeth: S.mTeeth0 };
  for (var q = 0; q < ch.lip.length; q++) {
    var tr = ch.lip[q], it = tr.items;
    if (!it.length || t < tr.start - 0.08 || t > tr.end + 0.1) continue;
    var lo = 0, hi = it.length - 1;
    while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (it[mid].s <= t) lo = mid; else hi = mid - 1; }
    var cur = it[lo], idx = lo;
    var jit = function (k) { return 0.88 + 0.24 * A.rand(tr.seed, k); };
    var out;
    if (t < cur.s) { // avant le premier visème
      out = mix(target('X', tr.style, S, rest, 1), target(cur.v, tr.style, S, rest, jit(idx)), smooth((t - (cur.s - 0.08)) / 0.08));
    } else if (t <= cur.e) {
      var prev = it[idx - 1], from = (prev && cur.s - prev.e < 0.1) ? target(prev.v, tr.style, S, rest, jit(idx - 1)) : target('X', tr.style, S, rest, 1);
      var att = Math.min(0.075, (cur.e - cur.s) * 0.6);
      out = mix(from, target(cur.v, tr.style, S, rest, jit(idx)), smooth((t - cur.s) / att));
    } else {
      var next = it[idx + 1];
      if (next && next.s - cur.e < 0.1) out = mix(target(cur.v, tr.style, S, rest, jit(idx)), target(next.v, tr.style, S, rest, jit(idx + 1)), smooth((t - cur.e) / Math.max(0.01, next.s - cur.e)));
      else { var k = (t - cur.e) / 0.09; if (k >= 1) continue; out = mix(target(cur.v, tr.style, S, rest, jit(idx)), target('X', tr.style, S, rest, 1), smooth(k)); }
    }
    var amp = ampAt(tr, t);
    out.open *= amp; out.smileBias = out.smileBias * tr.strength;
    return out;
  }
  return null;
};
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== 50-face.js ===== */
/* Visage : expressions, regard, sourcils, rougeur, yeux fermés (justifiés uniquement). */
(function (root) {
'use strict';
var A = root.AnimPy, clamp = A.math.clamp, lerp = A.math.lerp, smooth = A.math.smooth, ease = A.ease;

var KEYS = { brL: 0, brR: 0, brAL: 0, brAR: 0, eyeO: 1, eyeSq: 0, mSmile: 0, mOpen0: 0, mW0: 0, mRound0: 0, mTeeth0: 0, blush: 0, tears: 0, sweat: 0, hearts: 0, anger: 0, sparkle: 0, spOpen: 0, hroll: 0, hpitch: 0, gx: 0, gy: 0 };
function X(o) { return o; }
A.expressions = {
  neutral:      X({}),
  smile:        X({ mSmile: .35, brL: .05, brR: .05, blush: .1 }),
  happy:        X({ mSmile: .55, brL: .2, brR: .2, eyeSq: .1, blush: .18 }),
  bigsmile:     X({ mSmile: 1, mOpen0: .35, mTeeth0: .9, eyeSq: .25, brL: .3, brR: .3, blush: .28 }),
  joy:          X({ mSmile: 1, mOpen0: .5, mTeeth0: 1, eyeSq: .3, brL: .45, brR: .45, blush: .3, sparkle: .5, spOpen: .1 }),
  laugh:        X({ mSmile: 1, mOpen0: .8, mTeeth0: 1, eyeSq: .5, brL: .3, brR: .3, blush: .4, spOpen: .15 }),
  shy:          X({ brAL: .35, brAR: .35, brL: .15, brR: .15, mSmile: .2, blush: 1, hroll: 6, hpitch: .45, gy: .55, gx: .4, eyeO: .92 }),
  love:         X({ brL: .3, brR: .3, mSmile: .65, blush: 1.15, hroll: 5, eyeSq: .08, hearts: .9, sparkle: .4, gy: .1, eyeO: 1.04 }),
  embarrassed:  X({ blush: 1.5, sweat: .8, brAL: .5, brAR: .5, mSmile: -.05, gy: .6, gx: -.4, eyeSq: .2, hpitch: .4 }),
  surprised:    X({ brL: .9, brR: .9, eyeO: 1.22, mOpen0: .55, mRound0: .8, mW0: -.4, spOpen: .3 }),
  shock:        X({ brL: 1, brR: 1, eyeO: 1.25, mOpen0: .8, mRound0: .5, mW0: -.2, hpitch: -.4, spOpen: .35 }),
  disappointed: X({ brAL: .5, brAR: .5, brL: -.1, brR: -.1, mSmile: -.5, gy: .5, hpitch: .6, eyeO: .86 }),
  jealous:      X({ brL: -.5, brR: -.5, brAL: -.55, brAR: -.55, mSmile: -.35, eyeSq: .35, gx: .7, anger: .15, eyeO: .9 }),
  nervous:      X({ brAL: .4, brAR: .4, brL: .3, brR: .3, mSmile: -.1, sweat: .55, eyeO: 1.1 }),
  fear:         X({ brL: .8, brR: .8, brAL: .7, brAR: .7, eyeO: 1.2, mOpen0: .3, mSmile: -.4, sweat: .6 }),
  angry:        X({ brAL: -.85, brAR: -.85, brL: -.3, brR: -.3, mSmile: -.6, mTeeth0: .6, mOpen0: .15, eyeSq: .3, anger: .9, spOpen: .1 }),
  sad:          X({ brAL: .7, brAR: .7, brL: -.1, brR: -.1, mSmile: -.7, eyeO: .82, gy: .5, hpitch: .5, tears: .25 }),
  cry:          X({ brAL: .85, brAR: .85, mSmile: -.85, mOpen0: .35, eyeO: .75, tears: 1, hpitch: .5, gy: .5 }),
  relief:       X({ brL: .1, brR: .1, mSmile: .6, eyeSq: .35, eyeO: .82, blush: .3 }),
  excited:      X({ brL: .6, brR: .6, eyeO: 1.15, mSmile: 1, mOpen0: .5, mTeeth0: .8, sparkle: .6, blush: .3 }),
  worried:      X({ brAL: .6, brAR: .6, brL: .15, brR: .15, mSmile: -.25, eyeO: 1.05 }),
  sly:          X({ brR: .5, brL: -.2, brAL: -.4, mSmile: .6, eyeSq: .3 }),
  curious:      X({ brL: .5, brR: .1, mSmile: .15, hroll: 5 }),
  tired:        X({ eyeO: .55, brL: -.2, brR: -.2, mSmile: -.1, hpitch: .3 }),
  skeptic:      X({ brL: -.1, brR: .6, mSmile: -.15, eyeSq: .2 })
};

function exprOut(name, k, extra) {
  var e = A.expressions[name] || A.expressions.neutral, out = {};
  for (var key in KEYS) {
    var v = e[key] != null ? e[key] : KEYS[key];
    if ((key === 'gx' || key === 'gy') && e[key] == null) continue;
    out[key] = KEYS[key] + (v - KEYS[key]) * k;
  }
  if (extra) for (var q in extra) out[q] = extra[q];
  return out;
}
A.exprOut = exprOut;

/* expression (maintenue si hold:true jusqu'à la suivante) — progression douce, intensité réglable */
A.defineClip('expression', {
  category: 'visage', desc: "Expression faciale (neutral, smile, happy, bigsmile, joy, laugh, shy, love, embarrassed, surprised, shock, disappointed, jealous, nervous, fear, angry, sad, cry, relief, excited, worried, sly, curious, tired, skeptic).",
  duration: 2, parallel: true, priority: 1,
  fn: function (n, s, p, ctx) { return exprOut(p.name || 'neutral', ctx.intensity); }
});
A.expression = function (ch, name, opts) {
  if (!A.expressions[name]) throw new Error('AnimPy: expression inconnue "' + name + '" — ' + Object.keys(A.expressions).join(', '));
  return A.play(ch, 'expression', Object.assign({ parallel: true }, opts, { name: name }));
};
A.defineExpression = function (name, table) { A.expressions[name] = table; };

/* rougeur progressive : monte (rise), tient, redescend (fall) */
A.defineClip('blush', {
  category: 'visage', desc: 'Rougeur progressive des joues (to : 0..1, >1 = tête toute rouge).',
  duration: 3, parallel: true, priority: 2, fadeIn: 0, fadeOut: 0,
  fn: function (n, s, p, ctx) {
    var d = ctx.clip.duration, rise = p.rise != null ? p.rise : d * 0.35, fall = p.fall != null ? p.fall : d * 0.35, to = (p.to != null ? p.to : 1) * ctx.intensity;
    var el = n * d, k = smooth(el / rise) * smooth((d - el) / fall);
    return { '+blush': to * k };
  }
});

/* ---- regard ---- */
function worldHead(P) { return { x: P.X + P.pts.head.x * P.S, y: P.Y + P.pts.head.y * P.S }; }
A.worldHead = worldHead;
function targetPoint(p, ctx, t) {
  var tg = p.target;
  if (tg == null) return null;
  if (tg === 'camera') return { x: ctx.self.X, y: ctx.self.Y - 360 * ctx.self.S, camera: true };
  if (typeof tg === 'object' && tg.id && tg.clips) {
    var O = t === ctx.t ? ctx.other(tg.id) : ctx.world.bodyAt(tg.id, t);
    var w = worldHead(O); if (p.at === 'hands') { w.y += 120 * O.S; } return w;
  }
  return { x: tg.x, y: tg.y };
}
A.defineClip('lookAt', {
  category: 'regard', desc: "Les yeux suivent une personne (target: personnage, {x,y} ou 'camera'). Les yeux précèdent la tête (lag), turnBody:true tourne aussi le corps.",
  duration: 2, parallel: true, priority: 3,
  fn: function (n, s, p, ctx) { return { gazeLock: 1 }; },
  fn2: function (n, s, p, ctx) {
    var me = worldHead(ctx.self), lag = p.lag != null ? p.lag : 0.14, hf = p.headFollow != null ? p.headFollow : 0.65;
    var tp = targetPoint(p, ctx, ctx.t), tl = targetPoint(p, ctx, ctx.t - lag);
    if (!tp) return null;
    var dx = tp.x - me.x, dy = tp.y - me.y, dxl = tl.x - me.x;
    var yawWant = clamp(dxl / 320, -1, 1) * 0.95;
    var k = ctx.intensity, out = {};
    out.hyaw = (yawWant - ctx.self.face * 0.62) * hf * k;
    if (p.turnBody) out['+twist'] = clamp(dxl / 400, -1, 1) * 0.35 * k;
    var eyeX = clamp(dx / 240, -1, 1) - yawWant * hf * 0.6;
    out.gx = clamp(eyeX, -1, 1) * k; out.gy = clamp(dy / 200 + (p.gyBias || 0), -1, 1) * k;
    out.gazeLock = 1;
    return out;
  }
});
A.lookAt = function (ch, target, opts) { return A.play(ch, 'lookAt', Object.assign({ parallel: true }, opts, { target: target })); };

/* regard fixe : bas, côté, haut, ailleurs — avec glissement des yeux puis tête */
A.defineClip('gaze', {
  category: 'regard', desc: 'Direction du regard : gx (-1 gauche … 1 droite), gy (-1 haut … 1 bas). Aliases : lookDown, lookSide, lookUp, lookAway.',
  duration: 1.5, parallel: true, priority: 3,
  fn: function (n, s, p, ctx) {
    var k = ctx.intensity, hf = p.headFollow != null ? p.headFollow : 0.35;
    return { gx: (p.gx || 0) * k, gy: (p.gy || 0) * k, gazeLock: 0.85, '+hyaw': (p.gx || 0) * 0.4 * hf * k, '+hpitch': (p.gy || 0) * 0.5 * hf * k };
  }
});
A.gaze = function (ch, gx, gy, opts) { return A.play(ch, 'gaze', Object.assign({ parallel: true }, opts, { gx: gx, gy: gy })); };
[['lookDown', 0, 0.85], ['lookUp', 0, -0.7], ['lookLeft', -0.9, 0], ['lookRight', 0.9, 0], ['lookAway', 0.8, 0.35]].forEach(function (a) {
  A.defineClip(a[0], { category: 'regard', desc: 'Regard ' + a[0], duration: 1.5, parallel: true, priority: 3,
    fn: function (n, s, p, ctx) { var k = ctx.intensity, sg = p.side != null ? p.side : 1; var gx = (a[0] === 'lookAway' ? a[1] * sg : a[1]) * k;
      return { gx: gx, gy: a[2] * k, gazeLock: .85, '+hyaw': gx * 0.15, '+hpitch': a[2] * 0.4 * k }; } });
});
/* coup d'œil : va vers la cible puis revient */
A.defineClip('glance', {
  category: 'regard', desc: "Coup d'œil furtif (gx, gy) qui revient seul.", duration: 0.9, parallel: true, priority: 3, fadeIn: 0.12, fadeOut: 0.25,
  fn: function (n, s, p, ctx) { var k = ctx.intensity; return { gx: (p.gx != null ? p.gx : 0.8) * k, gy: (p.gy || 0) * k, gazeLock: .9 }; }
});
/* yeux fermés : UNIQUEMENT justifiés (câlin tendre, baiser, rire, soulagement). Durée plafonnée. */
A.defineClip('closeEyes', {
  category: 'regard', desc: "Ferme les yeux avec une raison (reason: 'tender'|'kiss'|'laugh'|'relief'|'pain'). Plafonné à 4 s sauf force:true.",
  duration: function (o) { return Math.min(o.force ? 99 : 4, 1.2); }, parallel: true, priority: 4, fadeIn: 0.18, fadeOut: 0.22,
  init: function (clip, ch, o) { if (!o.force && clip.duration > 4) clip.duration = 4; clip.params = Object.assign({ reason: 'tender' }, o); },
  fn: function (n, s, p, ctx) { return { eyeClose: clamp(ctx.intensity, 0, 1) }; }
});
/* sourcils */
A.defineClip('browRaise', { category: 'visage', desc: 'Sourcils qui se lèvent (surprise/interrogation).', duration: 0.9, parallel: true, priority: 3,
  fn: function (n, s, p, ctx) { var k = ctx.intensity, side = p.side || 'both'; return { '+brL': (side === 'R' ? 0 : .9) * k, '+brR': (side === 'L' ? 0 : .9) * k }; } });
A.defineClip('browFrown', { category: 'visage', desc: 'Sourcils froncés.', duration: 1.2, parallel: true, priority: 3,
  fn: function (n, s, p, ctx) { var k = ctx.intensity; return { '+brAL': -.7 * k, '+brAR': -.7 * k, '+brL': -.2 * k, '+brR': -.2 * k }; } });
A.defineClip('browWiggle', { category: 'visage', desc: 'Sourcils qui dansent (malicieux).', duration: 1.2, parallel: true, priority: 3,
  fn: function (n, s, p, ctx) { var w = Math.sin(s * 14) * .5 + .5, k = ctx.intensity; return { '+brL': .5 * k * w, '+brR': .5 * k * (1 - w) }; } });
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== 60-body.js ===== */
/* Animations de corps (solo) : marche, course, arrêt progressif, assis/debout, tourner, pencher, gestes, respiration… */
(function (root) {
'use strict';
var A = root.AnimPy, clamp = A.math.clamp, lerp = A.math.lerp, smooth = A.math.smooth, ease = A.ease, easeFn = A.easeFn;

function arm(side, x, y, o) {
  o = o || {}; var r = {};
  r['a' + side + 'w'] = 1; r['a' + side + 'x'] = x; r['a' + side + 'y'] = y; r['a' + side + 'z'] = o.z != null ? o.z : 1;
  r['a' + side + 'h'] = o.h || 0; r['a' + side + 'b'] = o.b != null ? o.b : 1; return r;
}
function merge() { var o = {}; for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; if (a) for (var k in a) { if (k.charAt(0) === '+' && o[k] != null) o[k] += a[k]; else o[k] = a[k]; } } return o; }
function sg(side) { return side === 'L' ? -1 : 1; }
function sides(p, def) { var s = p.side || def || 'R'; return s === 'both' ? ['L', 'R'] : [s]; }
A.armHelper = arm; A.mergeChannels = merge;
function body(name, def) { def.category = def.category || 'corps'; def.priority = def.priority != null ? def.priority : 2; return A.defineClip(name, def); }

/* ---------- déplacements ---------- */
body('walk', {
  desc: 'Marche : déplacement horizontal (distance px, signe = direction), pieds posés sans glisser, bras qui balancent.',
  duration: 2.5, persist: { ox: 'add', face: 'set' }, moves: true, priority: 2, fadeIn: 0.35, fadeOut: 0.3,
  init: function (clip, ch, o) { clip.setFade = 0.35; },
  fn: function (n, s, p, ctx) {
    var d = (p.distance != null ? p.distance : 420) * ctx.intensity, e = easeFn(p.ease || 'inOut');
    var out = { ox: d * e(n) }; if (d !== 0) out.face = Math.sign(d) * (p.yaw != null ? p.yaw : 0.85);
    return out;
  }
});
body('run', {
  desc: 'Course : foulée plus ample, buste penché, bras fléchis.', duration: 2.0, persist: { ox: 'add', face: 'set' }, moves: true, fadeIn: 0.3, fadeOut: 0.3,
  init: function (clip, ch, o) { clip.setFade = 0.3; },
  fn: function (n, s, p, ctx) {
    var d = (p.distance != null ? p.distance : 900) * ctx.intensity, e = easeFn(p.ease || 'inOut');
    var out = { ox: d * e(n), '+gait': 1 }; if (d !== 0) out.face = Math.sign(d) * 0.9; return out;
  }
});
body('stopGradually', {
  desc: "Arrêt progressif : décélère depuis la vitesse courante jusqu'à l'immobilité (pas d'arrêt sec).", duration: 1.1, persist: { ox: 'add' }, moves: true,
  init: function (clip, ch, o) { var t = clip.start, v = (A.oxAt(ch, t + 0.02) - A.oxAt(ch, t - 0.02)) / 0.04; clip.params = Object.assign({}, o, { v0: v }); },
  fn: function (n, s, p, ctx) { var D = ctx.clip.duration; return { ox: (p.v0 || 0) * D * (n - n * n / 2) }; }
});
body('step', {
  desc: 'Petit pas (distance px signée) — reculer, se rapprocher doucement.', duration: 0.7, persist: { ox: 'add' }, moves: true,
  fn: function (n, s, p, ctx) { return { ox: (p.distance != null ? p.distance : -40) * ctx.intensity * ease.inOut(n) }; }
});
body('hop', {
  desc: 'Petit saut sur place (joie).', duration: 0.7, parallel: false,
  fn: function (n, s, p, ctx) { var k = ctx.intensity, h = Math.sin(Math.PI * n); return merge({ '+bounce': 44 * k * h, '+fwd': -0.1 * k * h }, arm('L', -50, 40, { b: 1 }), arm('R', 50, 40, { b: 1 })); }
});

/* ---------- assis / debout ---------- */
body('sit', { desc: "S'asseoir (hanches qui descendent, jambes fléchies). À poser devant une chaise/banc (A.props.bench).", duration: 1.1, persist: { sit: 'set' },
  init: function (clip) { clip.setFade = clip.duration; }, fn: function (n, s, p, ctx) { return { sit: 1, '+fwd': 0.25 * Math.sin(Math.PI * n) }; } });
body('standUp', { desc: 'Se lever.', duration: 1.0, persist: { sit: 'set' },
  init: function (clip) { clip.setFade = clip.duration; }, fn: function (n, s, p, ctx) { return { sit: 0, '+fwd': 0.3 * Math.sin(Math.PI * n) }; } });

/* ---------- tourner ---------- */
body('turnToward', {
  desc: "Se tourne vers une personne (target), un angle (yaw -1..1), 'camera' (0) — la tête précède le corps.", duration: 0.9, persist: { face: 'set' },
  init: function (clip, ch, o) {
    var yaw = 0;
    if (o.yaw != null) yaw = o.yaw;
    else if (o.target === 'camera') yaw = 0;
    else if (o.target && o.target.clips) yaw = (A.positionAt(o.target, clip.start + clip.duration) >= A.positionAt(ch, clip.start) ? 1 : -1) * (o.amount != null ? o.amount : 0.85);
    clip.params = Object.assign({}, o, { yawT: yaw }); clip.setFade = clip.duration;
  },
  fn: function (n, s, p, ctx) { var lead = Math.sin(Math.PI * clamp(n * 1.6, 0, 1)) * 0.25; return { face: p.yawT, '+hyaw': Math.sign(p.yawT - 0 || 1) * lead * 0.6 * (n < 1 ? 1 : 0) }; }
});

/* ---------- pencher / tête ---------- */
body('leanForward', { desc: 'Se penche vers l\'avant (vers la direction regardée).', duration: 1.4, fn: function (n, s, p, ctx) { var k = ctx.intensity, e = ease.plateau(n, 0.3, 0.3); return { '+fwd': 1.2 * k * e, '+hpitch': -0.1 * k * e }; } });
body('leanBack', { desc: 'Se penche en arrière (recul, surprise douce).', duration: 1.4, fn: function (n, s, p, ctx) { var k = ctx.intensity, e = ease.plateau(n, 0.3, 0.3); return { '+fwd': -1.0 * k * e, '+hpitch': -0.12 * k * e }; } });
body('headTilt', { desc: 'Inclinaison de tête (angle en degrés, side +1/-1).', duration: 1.4, fn: function (n, s, p, ctx) { var k = ctx.intensity, e = ease.plateau(n, 0.3, 0.3); return { '+hroll': (p.angle != null ? p.angle : 11) * (p.side || 1) * k * e }; } });
body('nod', { desc: 'Hochement de tête (oui).', duration: 1.1, fadeIn: 0.1, fadeOut: 0.15, fn: function (n, s, p, ctx) { var k = ctx.intensity, e = ease.plateau(n, 0.15, 0.25); return { '+hpitch': 0.55 * k * e * Math.sin(s * 6.283 * 2.2) }; } });
body('shakeHead', { desc: 'Secoue la tête (non).', duration: 1.2, fadeIn: 0.1, fadeOut: 0.15, fn: function (n, s, p, ctx) { var k = ctx.intensity, e = ease.plateau(n, 0.15, 0.25); return { '+hyaw': 0.38 * k * e * Math.sin(s * 6.283 * 2.0) }; } });

/* ---------- bras / mains ---------- */
body('shrug', {
  desc: "Haussement d'épaules, mains ouvertes, tête penchée.", duration: 1.6,
  fn: function (n, s, p, ctx) { var k = ctx.intensity, e = ease.plateau(n, 0.3, 0.35);
    return merge({ '+shrug': 1 * k * e, '+hroll': 7 * k * e, '+hpitch': 0.1 * k * e, '+fwd': -0.1 * k * e }, arm('L', -78 * k, 72, { h: 2 }), arm('R', 78 * k, 72, { h: 2 })); } });
body('armMove', {
  desc: 'Bras vers une cible locale (x,y px relatifs à l\'épaule), side L|R|both, shape 0 relâchée/1 poing/2 ouverte/3 pointe.', duration: 1.2,
  fn: function (n, s, p, ctx) { var o = {}; sides(p, 'R').forEach(function (sd) { o = merge(o, arm(sd, (p.x != null ? p.x : sg(sd) * 70), p.y != null ? p.y : 40, { h: p.shape || 0 })); }); return o; } });
body('crossArms', {
  desc: 'Bras croisés devant la poitrine (maintenable avec hold:true).', duration: 2.0,
  fn: function (n, s, p, ctx) { var k = ctx.intensity; return merge(arm('L', 40, 62, { b: 1, h: 1 }), arm('R', -40, 78, { b: 1, h: 1 }), { '+hunch': 0.15 * k }); } });
body('handsInPockets', {
  desc: 'Mains dans les poches (la main disparaît dans le vêtement).', duration: 2.0,
  fn: function (n, s, p, ctx) { return merge(arm('L', -22, 128, { h: 4 }), arm('R', 22, 128, { h: 4 }), { '+shrug': 0.1, '+hunch': 0.2 }); } });
body('point', {
  desc: "Pointer du doigt (dir -1/1, angle en degrés vers le haut, side L|R) — la tête suit la direction.", duration: 1.6,
  fn: function (n, s, p, ctx) { var dir = p.dir != null ? p.dir : 1, a = (p.angle != null ? p.angle : 8) * Math.PI / 180, sd = p.side || (dir > 0 ? 'R' : 'L'), r = 138 * ctx.intensity;
    return merge(arm(sd, dir * r * Math.cos(a), -r * Math.sin(a), { h: 3 }), { '+hyaw': dir * 0.25 * ctx.intensity, '+fwd': 0.12 }); } });
body('wave', {
  desc: 'Salut de la main (oscillation continue, side L|R).', duration: 2.0,
  fn: function (n, s, p, ctx) { var sd = p.side || 'R', k = ctx.intensity, osc = Math.sin(s * 6.283 * 1.9) * 24 * k;
    return merge(arm(sd, sg(sd) * (68 + osc * 0.0) + osc, -82 + Math.abs(osc) * -0.1, { h: 2 }), { '+hroll': 4 * sg(sd) * k, '+hyaw': 0.0 }); } });
body('scratchHead', {
  desc: 'Se gratte la tête (gêne, hésitation).', duration: 2.0,
  fn: function (n, s, p, ctx) { var sd = p.side || 'R', k = ctx.intensity, rx = Math.sin(s * 6.283 * 2.4) * 6, ry = Math.sin(s * 6.283 * 1.7) * 4;
    return merge(arm(sd, sg(sd) * -2 + rx, -78 + ry, { h: 2 }), { '+hroll': -5 * sg(sd) * k, '+shrug': 0.15 * k, '+hpitch': 0.1 * k }); } });
var TOUCH = { cheek: [0, 0, -30], chin: [0, 44, -8], mouth: [0, 44, -24], nose: [0, 44, -34], forehead: [0, 30, -78], neck: [0, 28, 10] };
body('touchFace', {
  desc: "Main sur le visage (where: cheek|chin|mouth|nose|forehead|neck).", duration: 1.8,
  fn: function (n, s, p, ctx) { var sd = p.side || 'R', w = TOUCH[p.where || 'cheek'] || TOUCH.cheek, cx = sg(sd) * -1 * (w[1] === 0 ? 0 : 0);
    var tx = (p.where === 'cheek' || !p.where) ? sg(sd) * -0 + (sd === 'L' ? 12 : -12) : (sd === 'L' ? w[1] : -w[1]);
    var f = Math.sin(s * 6.283 * 0.8) * 1.5; return merge(arm(sd, tx + f, w[2], { h: 0 }), { '+hroll': 4 * sg(sd) * ctx.intensity, '+hpitch': 0.1 }); } });

/* ---------- respiration / posture ---------- */
body('deepBreath', {
  desc: 'Grande respiration : inspire (épaules/poitrine) puis expire (affaissement).', duration: 2.8,
  fn: function (n, s, p, ctx) { var k = ctx.intensity, inh = smooth(n / 0.4) * (1 - smooth((n - 0.4) / 0.15)), exh = smooth((n - 0.45) / 0.2) * (1 - smooth((n - 0.8) / 0.2));
    return { '+shrug': 0.5 * k * inh - 0.15 * k * exh, '+hpitch': -0.15 * k * inh + 0.12 * k * exh, '+fwd': -0.25 * k * inh + 0.12 * k * exh, '+hunch': 0.3 * k * exh }; } });
body('postureChange', {
  desc: "Changement de posture : type 'straighten' | 'slump' | 'shiftWeight' | 'relax'.", duration: 2.0,
  fn: function (n, s, p, ctx) { var k = ctx.intensity, e = ease.plateau(n, 0.3, 0.3), ty = p.type || 'shiftWeight';
    if (ty === 'slump') return { '+hunch': 0.9 * k * e, '+hpitch': 0.3 * k * e, '+shrug': -0.1 * k * e };
    if (ty === 'straighten') return { '+hunch': -0.5 * k * e, '+fwd': -0.15 * k * e, '+shrug': 0.15 * k * e };
    if (ty === 'relax') return { '+shrug': -0.12 * k * e, '+hroll': 3 * k * e, '+sway': 5 * k * e };
    return { '+sway': 12 * (p.side || 1) * k * e, '+lean': 2.5 * (p.side || 1) * k * e }; } });

/* ---------- réactions corporelles ---------- */
body('surpriseReaction', {
  desc: 'Réaction de surprise : sursaut en arrière, bras relevés, yeux écarquillés.', duration: 1.8,
  fn: function (n, s, p, ctx) { var k = ctx.intensity, e = ease.plateau(n, 0.12, 0.4), jump = Math.sin(Math.PI * clamp(n * 4, 0, 1)) * (n < 0.25 ? 1 : 0), dir = p.away != null ? p.away : -1;
    return merge(A.exprOut('surprised', ctx.intensity * e), { '+bounce': 24 * k * jump, '+sway': 14 * dir * k * e, '+fwd': -0.7 * k * e, '+shrug': 0.5 * k * e },
      arm('L', -64 * k, 10, { h: 2 }), arm('R', 64 * k, 10, { h: 2 })); } });
body('laughBody', {
  desc: "Rire du corps : secousses, main sur le ventre, yeux plissés (se ferment brièvement au pic du rire seulement).", duration: 3.0,
  fn: function (n, s, p, ctx) { var k = ctx.intensity, e = ease.plateau(n, 0.15, 0.25), w = Math.abs(Math.sin(s * 6.283 * 3.2));
    var burst = smooth((Math.sin(s * 6.283 * 0.9) - 0.5) / 0.4) * 0.9;
    return merge(A.exprOut('laugh', k * e), { '+bounce': 5 * k * e * w, '+fwd': 0.28 * k * e + 0.1 * k * e * w, '+hroll': Math.sin(s * 6.283 * 0.7) * 5 * k * e, '+hpitch': -0.15 * k * e, '+eyeClose': burst * e * (p.closeEyes === false ? 0 : 1),
      '+mOpen0': 0.2 * w * k * e }, arm('L', 28, 78, { h: 0 })); } });
body('cryBody', {
  desc: 'Pleurer : épaules qui sursautent, tête basse, main qui essuie les yeux.', duration: 3.2,
  fn: function (n, s, p, ctx) { var k = ctx.intensity, e = ease.plateau(n, 0.2, 0.25), sob = Math.pow(Math.abs(Math.sin(s * 6.283 * 0.9)), 3), wipe = Math.sin(s * 6.283 * 2.2) * 5;
    return merge(A.exprOut('cry', k * e), { '+shrug': 0.55 * k * e * sob, '+hunch': 0.7 * k * e, '+hpitch': 0.2 * k * e, '+bounce': 3 * sob * k * e },
      arm('R', -16 + wipe, -48, { h: 0 })); } });

/* ---------- gestes de parole variés (évite le même mouvement en boucle) ---------- */
var TALK = {
  explain: function (k, s) { return merge(arm('R', 58, 58 - Math.sin(s * 3.1) * 8, { h: 2 }), arm('L', -52, 82, { h: 2 })); },
  open:    function (k, s) { return merge(arm('L', -76, 62 + Math.sin(s * 3) * 5, { h: 2 }), arm('R', 76, 62 + Math.sin(s * 3.4) * 5, { h: 2 })); },
  emphasis:function (k, s) { return arm('R', 44, 36 + Math.abs(Math.sin(s * 4.2)) * 34, { h: 1 }); },
  count:   function (k, s) { return arm('R', 56, 24 - Math.sin(s * 2.2) * 8, { h: 3 }); },
  small:   function (k, s) { return arm('L', -40, 70 + Math.sin(s * 5) * 4, { h: 2 }); },
  chest:   function (k, s) { return arm('R', -16, 14, { h: 2 }); }
};
body('talkGesture', {
  desc: 'Geste de parole ponctuel : kind explain|open|emphasis|count|small|chest (voir A.autoGestures pour une distribution variée).', duration: 1.4, fadeIn: 0.25, fadeOut: 0.3,
  fn: function (n, s, p, ctx) { var f = TALK[p.kind || 'explain'] || TALK.explain; return merge(f(ctx.intensity, s), { '+hroll': 2 * ctx.intensity * ease.bell(n) }); } });
/* Planifie des gestes irréguliers sur [start,end] : density 0..1 = part du temps où l'on gesticule (beaucoup de pauses). */
A.autoGestures = function (ch, o) {
  o = o || {}; var t = o.start || 0, end = o.end, dens = o.density != null ? o.density : 0.35, seed = A.hashString((o.seed != null ? o.seed : ch.id) + 'g'), kinds = Object.keys(TALK), i = 0, last = null, out = [];
  while (t < end - 0.8 && i < 400) {
    var r = A.rand(seed, i * 3), dur = 0.9 + A.rand(seed, i * 3 + 1) * 1.0;
    if (r < dens) {
      var kd = kinds[Math.floor(A.rand(seed, i * 3 + 2) * kinds.length)]; if (kd === last) kd = kinds[(kinds.indexOf(kd) + 1) % kinds.length]; last = kd;
      out.push(A.play(ch, 'talkGesture', { start: t, duration: Math.min(dur, end - t), kind: kd, intensity: (o.intensity || 1) * (0.7 + 0.4 * A.rand(seed, i)), parallel: true }));
      t += dur + 0.35 + A.rand(seed, i + 77) * 0.8;
    } else t += 0.8 + A.rand(seed, i + 55) * 1.4;
    i++;
  }
  return out;
};
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== 70-emotions.js ===== */
/* Animations émotionnelles : visage + regard + posture + bras + tête + corps combinés. */
(function (root) {
'use strict';
var A = root.AnimPy, clamp = A.math.clamp, smooth = A.math.smooth, ease = A.ease, arm = A.armHelper, merge = A.mergeChannels, E = A.exprOut;
function emo(name, desc, dur, fn) {
  A.defineClip(name, { category: 'émotions', desc: desc, duration: dur, priority: 2, fadeIn: 0.35, fadeOut: 0.4, fn: fn });
}
function plat(n, a, b) { return ease.plateau(n, a || 0.3, b || 0.3); }

emo('shy', 'Timidité : tête basse, regard fuyant, rougeur qui monte, épaules rentrées, main qui frotte le bras.', 3.2, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n), sd = p.side || 1, blush = smooth(n / 0.5) * (1 - smooth((n - 0.85) / 0.15));
  return merge(E('shy', k * e), { blush: 1.05 * k * blush, '+hunch': 0.45 * k * e, '+shrug': 0.2 * k * e, '+hroll': 4 * sd * k * e, '+sway': -3 * sd * k * e },
    arm('L', 30, 58 + Math.sin(s * 3) * 2, { h: 0 }), arm('R', 8, 84 + Math.sin(s * 3.1) * 3, { h: 0 }));
});
emo('love', 'Amour : regard doux, joues rouges, petits cœurs, balancement léger, main près du cœur.', 3.2, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n);
  return merge(E('love', k * e), { '+sway': Math.sin(s * 2) * 4 * k * e, '+hroll': 6 * k * e + Math.sin(s * 1.6) * 1.5 * e, '+fwd': 0.15 * k * e, '+bounce': 2 * k * e * Math.abs(Math.sin(s * 3)) },
    arm('R', -18, 6, { h: 0 }), arm('L', 24, 66, { h: 0 }));
});
emo('joy', 'Joie : grand sourire, petits sauts, bras légèrement levés.', 2.6, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n, 0.2, 0.3), hop = Math.abs(Math.sin(s * 6.283 * 1.6));
  return merge(E('joy', k * e), { '+bounce': 18 * k * e * hop, '+hroll': Math.sin(s * 6.283 * 0.8) * 4 * k * e, '+shrug': 0.2 * k * e },
    arm('L', -58, 34 - hop * 14, { h: 2 }), arm('R', 58, 34 - hop * 14, { h: 2 }));
});
emo('embarrassment', "Gêne : tête toute rouge, goutte de sueur, regard ailleurs, main qui touche le cou/la tête.", 3.0, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n), sd = p.side || 'R', sgn = sd === 'L' ? -1 : 1;
  return merge(E('embarrassed', k * e), { '+hunch': 0.4 * k * e, '+shrug': 0.2 * k * e, '+hroll': -5 * sgn * k * e, '+sway': Math.sin(s * 2.3) * 3 * e },
    arm(sd, -sgn * 20 + Math.sin(s * 5) * 3, -20 + Math.sin(s * 4) * 2, { h: 0 }));
});
emo('disappointment', 'Déception : affaissement, regard vers le bas, soupir.', 2.8, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n, 0.3, 0.35), sigh = smooth((n - 0.25) / 0.2) * (1 - smooth((n - 0.55) / 0.3));
  return merge(E('disappointed', k * e), { '+hunch': 0.8 * k * e, '+shrug': -0.1 * k * e + 0.3 * k * sigh, '+fwd': 0.15 * k * e, '+hpitch': 0.2 * k * e });
});
emo('jealousy', 'Jalousie : bras croisés, regard de travers, sourcils froncés, moue.', 3.0, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n);
  return merge(E('jealous', k * e), { '+hroll': -4 * k * e, '+hyaw': (p.look || 0.35) * k * e, '+fwd': 0.05 * k * e },
    arm('L', 40, 62, { h: 1 }), arm('R', -40, 78, { h: 1 }));
});
emo('nervousness', 'Nervosité : agitation des mains, appui qui change, coups d\'œil, sueur.', 3.0, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n, 0.2, 0.3), fid = Math.sin(s * 6.283 * 2.1) * 6, sh = Math.sin(s * 6.283 * 0.55);
  var look = Math.sin(s * 6.283 * 0.7) > 0.3 ? 0.7 : -0.5;
  return merge(E('nervous', k * e), { '+sway': sh * 6 * k * e, '+shrug': 0.2 * k * e, gx: look * k * e * 0.0, '+gx': look * 0.55 * k * e, gazeLock: 0 },
    arm('L', 30 + fid, 64 + fid * 0.5, { h: 0 }), arm('R', -30 - fid, 68 - fid * 0.5, { h: 0 }));
});
emo('sadness', 'Tristesse : tête basse, respiration lente, épaules tombantes, larme.', 3.6, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n, 0.35, 0.35);
  return merge(E('sad', k * e), { '+hunch': 0.9 * k * e, '+shrug': -0.15 * k * e, '+fwd': 0.2 * k * e, '+hpitch': 0.2 * k * e, '+sway': Math.sin(s * 1.2) * 1.5 * e });
});
emo('relief', 'Soulagement : grande expiration, épaules qui se relâchent, sourire.', 2.6, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n, 0.25, 0.35), ex = smooth((n - 0.1) / 0.25) * (1 - smooth((n - 0.5) / 0.3));
  return merge(E('relief', k * e), { '+shrug': 0.5 * k * smooth(n / 0.12) * (1 - smooth((n - 0.12) / 0.2)) - 0.18 * k * ex, '+hunch': 0.25 * k * ex, '+fwd': 0.15 * k * ex, '+hpitch': 0.12 * k * ex, '+hroll': 4 * k * e });
});
emo('excitement', 'Excitation : rebonds, poings serrés, yeux grands ouverts.', 2.6, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n, 0.15, 0.3), hop = Math.abs(Math.sin(s * 6.283 * 2));
  return merge(E('excited', k * e), { '+bounce': 14 * k * e * hop, '+fwd': 0.2 * k * e, '+hroll': Math.sin(s * 6.283) * 3 * e },
    arm('L', -34, 30 - hop * 10, { h: 1 }), arm('R', 34, 30 - hop * 10, { h: 1 }));
});
emo('uncontrollableLaugh', "Fou rire incontrôlable : secousses, plié en deux, main sur la bouche/ventre ; les yeux ne se ferment qu'aux pics.", 3.6, function (n, s, p, ctx) {
  var k = ctx.intensity, e = plat(n, 0.15, 0.3), w = Math.abs(Math.sin(s * 6.283 * 3.4)), burst = smooth((Math.sin(s * 6.283 * 1.0) - 0.45) / 0.4) * 0.9;
  return merge(E('laugh', k * e), { '+bounce': 6 * k * e * w, '+fwd': 0.55 * k * e + 0.15 * k * e * w, '+hunch': 0.3 * k * e, '+hroll': Math.sin(s * 6.283 * 0.8) * 6 * k * e, '+hpitch': 0.1 * k * e,
    '+eyeClose': burst * e, '+mOpen0': 0.25 * w * k * e, '+shrug': 0.25 * k * e * w, '+sway': Math.sin(s * 6.283 * 1.5) * 4 * e },
    arm('R', -12, -20, { h: 0 }), arm('L', 30, 76, { h: 0 }));
});
emo('loveDeclarationReaction', "Après une déclaration : choc, puis rougeur, yeux qui brillent, main sur le cœur, sourire qui s'installe.", 4.2, function (n, s, p, ctx) {
  var k = ctx.intensity, shock = smooth(n / 0.1) * (1 - smooth((n - 0.2) / 0.12)), warm = smooth((n - 0.18) / 0.3) * (1 - smooth((n - 0.88) / 0.12));
  var ex = merge(E('shock', k * shock), {});
  var lv = E('love', k * warm); var o = {};
  Object.keys(ex).forEach(function (kk) { o['+' + kk] = (ex[kk] - (kk === 'eyeO' ? 1 : 0)) ; });
  Object.keys(lv).forEach(function (kk) { var base = (kk === 'eyeO' ? 1 : 0); o['+' + kk] = (o['+' + kk] || 0) + (lv[kk] - base); });
  o['+eyeO'] = (o['+eyeO'] || 0);
  o['+bounce'] = 12 * k * smooth(n / 0.06) * (1 - smooth((n - 0.06) / 0.1)); o['+fwd'] = -0.5 * k * shock + 0.2 * k * warm; o['+hunch'] = 0.2 * k * warm;
  o['+sway'] = Math.sin(s * 2) * 3 * warm;
  return merge(o, arm('R', -16, 8, { h: 0 }), arm('L', 24, 68, { h: 0 }));
});
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== 80-pair.js ===== */
/* Interactions à deux personnages : les bras s'enroulent réellement autour du corps de l'autre (cinématique inverse
 * vers des points d'ancrage du partenaire), les corps se rapprochent en marchant, aucun saut de position. */
(function (root) {
'use strict';
var A = root.AnimPy, clamp = A.math.clamp, lerp = A.math.lerp, smooth = A.math.smooth, ease = A.ease, arm = A.armHelper, merge = A.mergeChannels, E = A.exprOut;

/* ---------- aides ---------- */
function W(P, pt) { return { x: P.X + pt.x * P.S, y: P.Y + pt.y * P.S }; }
function localHand(P, side, wx, wy) { var sh = side === 'L' ? P.pts.shL : P.pts.shR; return { x: (wx - (P.X + sh.x * P.S)) / P.S, y: (wy - (P.Y + sh.y * P.S)) / P.S }; }
function dirOf(ctx) { var sh = ctx.pair.shared; return ctx.role === 'a' ? sh.d : -sh.d; }   // côté (écran) où se trouve le partenaire, au départ
function dirNow(ctx) { return ctx.other(ctx.pair.other).X >= ctx.self.X ? 1 : -1; }
function nearSide(dir) { return dir > 0 ? 'R' : 'L'; }
function farSide(dir) { return dir > 0 ? 'L' : 'R'; }
function ph(n, p) {
  var pa = p.pa, pr = p.pr, ap = clamp(n / pa, 0, 1);
  var app = p.approachEase === 'progressive' ? 1 - Math.pow(1 - ap, 2.3) : smooth(ap);
  var rel = pr > 0 ? smooth((n - (1 - pr)) / pr) : 0;
  return { app: app, rel: rel, ap: ap, h: smooth(ap) * (1 - rel) };
}
function xOf(role, n, p, sh) {
  var x0 = role === 'a' ? sh.xa0 : sh.xb0, xc = role === 'a' ? sh.xaC : sh.xbC, xs = role === 'a' ? sh.xaS : sh.xbS, q = ph(n, p);
  var x = lerp(x0, xc, q.app); if (p.pr > 0) x = lerp(x, xs, q.rel); return x;
}
function planX(sh, p) {
  var f = (sh.sa + sh.sb) / 2, d = sh.d, gap = p.gap * f, mid = sh.xa0 + (sh.xb0 - sh.xa0) * (p.split != null ? p.split : 0.5);
  var mover = p.mover || 'both';
  if (mover === 'a') { sh.xbC = sh.xb0; sh.xaC = sh.xb0 - d * gap; }
  else if (mover === 'b') { sh.xaC = sh.xa0; sh.xbC = sh.xa0 + d * gap; }
  else { sh.xaC = mid - d * gap / 2; sh.xbC = mid + d * gap / 2; }
  var c = (sh.xaC + sh.xbC) / 2, sg = (p.sepGap != null ? p.sepGap * f : gap);
  sh.xaS = c - d * sg / 2; sh.xbS = c + d * sg / 2;
}
function pairClipFade(ca, cb, p) { var fi = ca.duration * p.pa * 0.5, fo = p.pr > 0 ? ca.duration * p.pr * 0.85 : 0.3; ca.fadeIn = cb.fadeIn = fi; ca.fadeOut = cb.fadeOut = fo; ca.setFade = cb.setFade = Math.max(0.3, ca.duration * p.pa * 0.8); }
function basePair(name, def) {
  def.category = def.category || 'duo'; def.persist = { ox: 'add', face: 'set' }; def.moves = true; def.priority = 2;
  return A.definePair(name, def);
}
function otherId(ctx) { return ctx.pair.other; }
/* Écarte symétriquement les deux têtes jusqu'à une distance minimale (unités locales) : visages toujours lisibles, jamais superposés. */
function headSpread(me, ot, dir, need, k) {
  var cur = Math.abs((ot.X + ot.pts.head.x * ot.S) - (me.X + me.pts.head.x * me.S)), nd = need * (me.S + ot.S) / 2;
  return -dir * Math.max(0, nd - cur) / 2 / me.S * k;
}

/* ---------- approche progressive ---------- */
basePair('approach', {
  desc: "Les deux personnages se rapprochent progressivement en marchant (mover both|a|b), se tournent l'un vers l'autre et se regardent. style: normal|shy|eager.",
  duration: 3.2, defaults: { gap: 190, pa: 1, pr: 0, approachEase: 'progressive', style: 'normal', yaw: 0.8 },
  setup: function (sh, p, a, b, ca, cb) { planX(sh, p); ca.fadeIn = cb.fadeIn = 0.4; ca.fadeOut = cb.fadeOut = 0.4; ca.setFade = cb.setFade = 0.5; },
  fn: function (n, s, p, ctx) {
    var sh = ctx.pair.shared, dir = dirOf(ctx), x0 = ctx.role === 'a' ? sh.xa0 : sh.xb0, k = ctx.clip.intensity;
    var x = xOf(ctx.role, n, p, sh), out = { ox: x - x0, face: dir * p.yaw };
    if (p.style === 'shy') { var q = smooth(n); out['+hunch'] = 0.35 * q * k; out['+blush'] = 0.8 * q * k; out['+brAL'] = 0.3 * q; out['+brAR'] = 0.3 * q; out['+mSmile'] = 0.25 * q; }
    if (p.style === 'eager') { out['+fwd'] = 0.4 * k; out['+mSmile'] = 0.6; out['+brL'] = 0.3; out['+brR'] = 0.3; }
    out['+gait'] = p.style === 'eager' && n < 0.8 ? 0.4 : 0;
    return out;
  },
  fn2: function (n, s, p, ctx) { var o = ctx.other(otherId(ctx)), me = ctx.self, hm = A.worldHead(me), ho = A.worldHead(o), dir = dirNow(ctx);
    var dip = p.style === 'shy' ? Math.max(0, Math.sin(s * 1.7)) * 0.55 : 0;
    return { gx: clamp((ho.x - hm.x) / 240, -1, 1) * (1 - dip) , gy: clamp((ho.y - hm.y) / 200, -1, 1) + dip * 0.9, gazeLock: 1, hyaw: (clamp((ho.x - hm.x) / 320, -1, 1) * 0.9 - me.face * 0.62) * 0.65 * (1 - dip * 0.8) }; }
});

/* ---------- se tourner l'un vers l'autre en même temps ---------- */
basePair('turnTogether', {
  desc: "Les deux se tournent simultanément l'un vers l'autre (la tête part avant le corps).", duration: 0.9,
  defaults: { gap: 0, pa: 1, pr: 0, yaw: 0.85, approachEase: 'inOut' },
  setup: function (sh, p, a, b, ca, cb) { sh.xaC = sh.xa0; sh.xbC = sh.xb0; sh.xaS = sh.xa0; sh.xbS = sh.xb0; ca.setFade = cb.setFade = ca.duration; ca.fadeIn = cb.fadeIn = 0.15; ca.fadeOut = cb.fadeOut = 0.2; },
  fn: function (n, s, p, ctx) { var dir = dirOf(ctx), x0 = ctx.role === 'a' ? ctx.pair.shared.xa0 : ctx.pair.shared.xb0; return { ox: 0, face: dir * p.yaw, '+hyaw': dir * 0.3 * Math.sin(Math.PI * clamp(n * 1.5, 0, 1)) }; },
  fn2: function (n, s, p, ctx) { var o = ctx.other(otherId(ctx)), me = ctx.self, hm = A.worldHead(me), ho = A.worldHead(o); return { gx: clamp((ho.x - hm.x) / 240, -1, 1), gazeLock: 1 }; }
});

/* ---------- regarder dans les yeux ---------- */
basePair('lookIntoEyes', {
  desc: "Contact visuel appuyé : les regards se verrouillent, légère inclinaison vers l'autre, sourcils doux, rougeur (blush).", duration: 2.8,
  defaults: { gap: 0, pa: 0.25, pr: 0.2, blush: 0.5, approachEase: 'inOut', yaw: 0.8 },
  setup: function (sh, p, a, b, ca, cb) { sh.xaC = sh.xaS = sh.xa0; sh.xbC = sh.xbS = sh.xb0; pairClipFade(ca, cb, p); },
  fn: function (n, s, p, ctx) { var q = ph(n, p), dir = dirOf(ctx), k = ctx.clip.intensity; return { ox: 0, face: dir * p.yaw, '+fwd': 0.2 * q.h * k, '+blush': p.blush * q.h * k, '+brL': 0.15 * q.h, '+brR': 0.15 * q.h, '+mSmile': 0.3 * q.h, '+hroll': dir * 4 * q.h }; },
  fn2: function (n, s, p, ctx) { var q = ph(n, p), o = ctx.other(otherId(ctx)), me = ctx.self, hm = A.worldHead(me), ho = A.worldHead(o);
    return { gx: clamp((ho.x - hm.x) / 200, -1, 1), gy: clamp((ho.y - hm.y) / 160, -1, 1), gazeLock: 1, '+hyaw': (clamp((ho.x - hm.x) / 320, -1, 1) * 0.9 - me.face * 0.62) * 0.7 * q.h }; }
});

/* ---------- visages proches ---------- */
basePair('facesClose', {
  desc: "Les visages se rapprochent (front à front / presque nez à nez), regards verrouillés, rougeur ; se rétracte à la fin.", duration: 3.4,
  defaults: { gap: 138, pa: 0.3, pr: 0.25, approachEase: 'inOut', yaw: 0.9, blush: 0.9 },
  setup: function (sh, p, a, b, ca, cb) { planX(sh, p);  pairClipFade(ca, cb, p); },
  fn: function (n, s, p, ctx) { var sh = ctx.pair.shared, q = ph(n, p), dir = dirOf(ctx), k = ctx.clip.intensity, x0 = ctx.role === 'a' ? sh.xa0 : sh.xb0;
    return { ox: xOf(ctx.role, n, p, sh) - x0, face: dir * p.yaw, '+lean': dir * 7 * q.h * k, '+hx': dir * 16 * q.h * k, '+hy': 6 * q.h, '+hroll': dir * 9 * q.h * k, '+blush': p.blush * q.h * k, '+mSmile': 0.25 * q.h, '+brAL': 0.2 * q.h, '+brAR': 0.2 * q.h,
      '+eyeO': -0.12 * q.h, zo: ctx.role === 'a' ? 0 : 1, _contact: q.h > 0.5 ? otherId(ctx) : undefined }; },
  fn2: function (n, s, p, ctx) { var q = ph(n, p), o = ctx.other(otherId(ctx)), me = ctx.self, hm = A.worldHead(me), ho = A.worldHead(o);
    return { gx: clamp((ho.x - hm.x) / 120, -1, 1), gy: clamp((ho.y - hm.y) / 100, -1, 1), gazeLock: 1, '+hx': headSpread(me, o, dirNow(ctx), p.headGap || 104, q.h) }; }
});

/* ---------- réaction quand quelqu'un s'approche (solo, dépend de la distance en temps réel du film) ---------- */
A.defineClip('reactToApproach', {
  category: 'duo', desc: "Réagit à quelqu'un qui s'approche (target: personnage). type: shy|welcome|surprised|nervous. L'intensité suit la distance réelle.", duration: 3, parallel: true, priority: 3, fadeIn: 0.3, fadeOut: 0.4,
  fn: function (n, s, p, ctx) { return { gazeLock: 1 }; },
  fn2: function (n, s, p, ctx) {
    var tg = p.target, o = ctx.other(tg.id), me = ctx.self, near = p.near != null ? p.near : 150, far = p.far != null ? p.far : 520;
    var dist = Math.abs(o.X - me.X), k = smooth((far - dist) / (far - near)) * ctx.intensity, dir = o.X >= me.X ? 1 : -1, ty = p.type || 'shy';
    var hm = A.worldHead(me), ho = A.worldHead(o), out = { gazeLock: 1, gx: clamp((ho.x - hm.x) / 240, -1, 1), gy: clamp((ho.y - hm.y) / 200, -1, 1), '+hyaw': (clamp((ho.x - hm.x) / 320, -1, 1) * 0.9 - me.face * 0.62) * 0.55 };
    if (ty === 'shy') { out['+hunch'] = 0.5 * k; out['+blush'] = 1.0 * k; out['+sway'] = -dir * 6 * k; out['+brAL'] = 0.4 * k; out['+brAR'] = 0.4 * k; out['+mSmile'] = 0.2 * k; out['+shrug'] = 0.2 * k; out.gy = out.gy * (1 - k * 0.5) + k * 0.5; }
    else if (ty === 'welcome') { out['+mSmile'] = 0.7 * k; out['+fwd'] = 0.3 * k; out['+brL'] = 0.3 * k; out['+brR'] = 0.3 * k; Object.assign(out, arm(nearSide(dir), dir * 70 * k, 30, { h: 2 })); }
    else if (ty === 'surprised') { out['+eyeO'] = 0.22 * k; out['+brL'] = 0.8 * k; out['+brR'] = 0.8 * k; out['+sway'] = -dir * 14 * k; out['+fwd'] = -0.6 * k; out['+mOpen0'] = 0.4 * k; }
    else { out['+sweat'] = 0.6 * k; out['+shrug'] = 0.25 * k; out['+brAL'] = 0.5 * k; out['+brAR'] = 0.5 * k; out['+sway'] = Math.sin(s * 3) * 3 * k; }
    return out;
  }
});

/* ---------- CÂLINS ---------- */
var HUGS = {
  tender:  { desc: 'Câlin tendre : approche lente, bras ouverts puis enroulés, tête contre tête, léger balancement.', duration: 6.5, pa: 0.28, pr: 0.2, gap: 84, sepGap: 170, lean: 5, headOut: 12, roll: 9, sway: 5, pat: 0, closeEyes: 0.4, headMode: 'rest', blush: 0.9, wrapH: 92, yaw: 0.8, smile: 0.55 },
  long:    { desc: 'Câlin prolongé (après une révélation) : très lent, bras qui se resserrent, yeux mi-clos.', duration: 10, pa: 0.2, pr: 0.15, gap: 80, sepGap: 175, lean: 6, headOut: 12, roll: 10, sway: 7, pat: 0.5, closeEyes: 0.35, headMode: 'rest', blush: 1.1, wrapH: 90, yaw: 0.8, smile: 0.5, squeeze: 0.35 },
  afterRevelation: { desc: 'Câlin après une révélation : hésitation, regards qui se croisent, bras qui s\'ouvrent, étreinte longue et émue.', duration: 11, pa: 0.28, pr: 0.15, gap: 80, sepGap: 175, lean: 6, headOut: 12, roll: 10, sway: 6, pat: 0.5, closeEyes: 0.3, headMode: 'rest', blush: 1.2, wrapH: 90, yaw: 0.8, smile: 0.45, squeeze: 0.4, hesitate: true, approachEase: 'inOut' },
  quick:   { desc: 'Câlin rapide et amical (accolade).', duration: 2.4, pa: 0.32, pr: 0.3, gap: 94, sepGap: 190, lean: 4, headOut: 16, roll: 6, sway: 0, pat: 1, closeEyes: 0, headMode: 'cheek', blush: 0.3, wrapH: 98, yaw: 0.7, smile: 0.7, squeeze: 0.6 },
  tight:   { desc: 'Gros câlin serré avec petite élévation du plus petit.', duration: 4.2, pa: 0.28, pr: 0.22, gap: 70, sepGap: 175, lean: 6, headOut: 14, roll: 8, sway: 0, pat: 0, closeEyes: 0.3, headMode: 'rest', blush: 0.6, wrapH: 104, yaw: 0.8, smile: 0.8, squeeze: 1, lift: 14 },
  comfort: { desc: 'Câlin de réconfort : l\'un pleure, l\'autre le serre et lui tapote le dos.', duration: 8, pa: 0.25, pr: 0.2, gap: 78, sepGap: 170, lean: 6, headOut: 10, roll: 9, sway: 3, pat: 1, closeEyes: 0.3, headMode: 'rest', blush: 0.2, wrapH: 94, yaw: 0.8, smile: -0.1, cry: true, wrapDelay: 0 },
  reunion: { desc: 'Retrouvailles : ils courent l\'un vers l\'autre, le choc est amorti, petit saut de joie.', duration: 4.2, pa: 0.3, pr: 0.22, gap: 78, sepGap: 170, lean: 6, headOut: 14, roll: 8, sway: 8, pat: 0.5, closeEyes: 0.2, headMode: 'cheek', blush: 0.5, wrapH: 94, yaw: 0.85, smile: 1, run: true, hop: true, lift: 10, approachEase: 'progressive' },
  side:    { desc: 'Câlin de côté : un bras autour des épaules, têtes qui se rapprochent, regard vers l\'avant.', duration: 5, pa: 0.28, pr: 0.2, gap: 108, sepGap: 170, lean: 5, headOut: 4, roll: 9, sway: 2, pat: 0, closeEyes: 0, headMode: 'cheek', blush: 0.5, wrapH: 40, yaw: 0.22, smile: 0.6, side: true },
  behind:  { desc: 'Câlin par derrière : bras qui enlacent la taille (devant le corps), l\'autre sursaute puis pose ses mains sur les bras.', duration: 6, pa: 0.3, pr: 0.2, gap: 58, sepGap: 170, lean: 0, headOut: 0, roll: 7, sway: 3, pat: 0, closeEyes: 0.3, headMode: 'behind', blush: 1.0, wrapH: 118, yaw: 0.25, smile: 0.5, behind: true, mover: 'a' }
};
A.HUG_TYPES = Object.keys(HUGS);

function hugBodyFace(n, p, ctx, q, dir, role) {
  var k = ctx.clip.intensity, f = {}, rest = (role === (p.restRole || 'b'));
  var hx = -dir * p.headOut * q.h, hy = 0, roll = dir * p.roll * q.h, hp = 0;
  if (p.headMode === 'rest') { if (rest) { hy = 24 * q.h; hx = dir * 8 * q.h - dir * 4 * q.h; roll = dir * 14 * q.h; } else { hy = 8 * q.h; roll = dir * 5 * q.h; hp = 0.3 * q.h; hx = -dir * 4 * q.h; } }
  if (p.headMode === 'behind') { if (role === 'a') { hy = 10 * q.h; roll = -dir * 6 * q.h; hx = -dir * 10 * q.h; } else { hy = 2 * q.h; roll = dir * 6 * q.h; hp = 0.1 * q.h; } }
  f['+lean'] = dir * p.lean * q.h * k; f['+hx'] = hx * k; f['+hy'] = hy * k; f['+hroll'] = roll * k; f['+hpitch'] = hp * k;
  f['+eyeO'] = -0.4 * q.h; f['+blush'] = p.blush * q.h * k; f['+mSmile'] = p.smile * q.h; f['+brAL'] = 0.15 * q.h; f['+brAR'] = 0.15 * q.h;
  if (p.cry && role === (p.cryRole || 'b')) { var cx = E('cry', 0.75 * q.h * k), kk; for (kk in cx) f['+' + kk] = (kk === 'eyeO' ? cx[kk] - 1 : cx[kk]); f['+eyeO'] = -0.35 * q.h; f['+shrug'] = 0.3 * q.h * Math.pow(Math.abs(Math.sin(ctx.t * 5.6)), 3); }
  if (p.closeEyes > 0) {   // yeux fermés seulement au cœur de l'étreinte, jamais tout le long
    var a0 = 0.5 - p.closeEyes / 2, a1 = 0.5 + p.closeEyes / 2, u = clamp((n - (p.pa + (1 - p.pa - p.pr) * a0)) / ((1 - p.pa - p.pr) * (a1 - a0)), 0, 1);
    f['+eyeClose'] = (smooth(u / 0.2) * smooth((1 - u) / 0.2)) * 0.95 * q.h;
  }
  f['+gazeLock'] = 0.5 * q.h; if (p.sway) f['+sway'] = Math.sin(ctx.t * 1.5) * p.sway * q.h * (ctx.role === 'a' ? 1 : 1);
  return f;
}
Object.keys(HUGS).forEach(function (name) {
  var H = HUGS[name];
  basePair(name === 'tender' ? 'hug' : 'hug_' + name, {
    desc: H.desc, hugType: name, duration: H.duration,
    defaults: Object.assign({ approachEase: 'inOut', restRole: 'b', mover: 'both', pr: 0.2 }, H),
    setup: function (sh, p, a, b, ca, cb) {
      if (p.type && HUGS[p.type] && p.type !== name) Object.assign(p, HUGS[p.type]); // hug avec {type:'long'} etc.
      if (p.behind) { // A se place juste derrière B, légèrement décalé
        planX(sh, p); sh.xaC = sh.xbC - sh.d * p.gap * sh.sa; sh.xaS = sh.xaC - sh.d * 70 * sh.sa; sh.xbS = sh.xbC + sh.d * 70 * sh.sa;
      } else planX(sh, p);
      if (p.hold) { p.pr = 0; sh.xaS = sh.xaC; sh.xbS = sh.xbC; ca.hold = cb.hold = true; }
      pairClipFade(ca, cb, p);
      if (p.hesitate) { ca.fadeIn = cb.fadeIn = 0.8; }
    },
    fn: function (n, s, p, ctx) {
      var sh = ctx.pair.shared, role = ctx.role, dir = dirOf(ctx), q = ph(n, p), x0 = role === 'a' ? sh.xa0 : sh.xb0, k = ctx.clip.intensity;
      var out = { ox: xOf(role, n, p, sh) - x0 };
      var face = p.behind ? (role === 'a' ? dir : dir) * p.yaw * -1 : dir * p.yaw;
      if (p.behind) face = sh.d * -0.25 * (role === 'a' ? -1 : -1);
      out.face = face;
      Object.assign(out, hugBodyFace(n, p, ctx, q, dir, role));
      out.zo = p.behind ? (role === 'a' ? 0 : 1) : (role === 'a' ? 0 : 1);
      if (p.run) out['+gait'] = (1 - smooth(q.ap * 1.15)) * 1;
      if (p.lift && role === (p.liftRole || 'b')) out['+oy'] = -p.lift * q.h * (0.6 + 0.4 * Math.sin(s * 2.4)) * k;
      if (p.hop) out['+bounce'] = 8 * Math.sin(Math.PI * clamp((n - p.pa) / 0.12, 0, 1)) * (n > p.pa ? 1 : 0);
      if (q.h > 0.5 && n >= p.pa) out._contact = otherId(ctx);
      if (p.squeeze) out['+fwd'] = 0.15 * p.squeeze * q.h * (0.5 + 0.5 * Math.sin(s * 3.2));
      return out;
    },
    fn2: function (n, s, p, ctx) {
      var res = hugArms(n, s, p, ctx);
      if (p.behind) return res;
      var me = ctx.self, ot = ctx.other(otherId(ctx)), dir = dirNow(ctx), q = ph(n, p);
      var need = (p.headGap != null ? p.headGap : (p.headMode === 'rest' ? 100 : 112)) * (me.S + ot.S) / 2;
      var cur = Math.abs((ot.X + ot.pts.head.x * ot.S) - (me.X + me.pts.head.x * me.S)), def = Math.max(0, need - cur);
      res['+hx'] = -dir * def / 2 / me.S * q.h; return res;
    },
    fn2arms: function () {}
  });
  function hugArms(n, s, p, ctx) {
      var me = ctx.self, ot = ctx.other(otherId(ctx)), dir = dirNow(ctx), q = ph(n, p), role = ctx.role;
      var near = nearSide(dir), far = farSide(dir), os = ot.S;
      var wrap = smooth((n - p.pa * (p.hesitate ? 0.65 : 0.45)) / (p.pa * (p.hesitate ? 0.35 : 0.5))), un = smooth(q.rel * 1.7);
      var outerSh = W(ot, dir > 0 ? ot.pts.shR : ot.pts.shL);
      var openN = { x: dir * 80, y: 16 }, openF = { x: -dir * 70, y: 24 };
      var osc = Math.sin(s * 6.283 * 1.25) * 4 * (p.pat || 0) * q.h, sq = (p.squeeze || 0) * Math.sin(s * 3.2) * 3 * q.h;
      var nearT, farT, nL, fL;
      if (p.behind) {   // bras de A (derrière) enlacent la taille de B ; B pose ses mains sur les avant-bras de A
        if (role === 'a') {
          var bw = W(ot, { x: 0, y: ot.pts.shL.y + p.wrapH }), bx = ot.X;
          nL = localHand(me, near, bx - dir * 8 * os + 0, bw.y); fL = localHand(me, far, bx + dir * 8 * os, bw.y + 10 * os);
          nL.x += dir * 0; var wn = {}; nearT = lerp(0, 1, wrap);
          var o1 = arm(near, lerp(openN.x, nL.x, wrap), lerp(openN.y, nL.y, wrap) + osc, { z: 1, h: 0 }), o2 = arm(far, lerp(openF.x, fL.x, wrap), lerp(openF.y, fL.y, wrap), { z: 1, h: 0 });
          return merge(o1, o2);
        } else {   // B : mains sur les avant-bras de A
          var aw = ctx.other(otherId(ctx)); var hl = localHand(me, 'L', me.X - 20 * me.S, ot.Y + (ot.pts.shL.y + 100) * ot.S * 0 + me.Y + (me.pts.shL.y + p.wrapH - 4) * me.S - me.Y), hr = localHand(me, 'R', me.X + 20 * me.S, me.Y + (me.pts.shL.y + p.wrapH - 4) * me.S);
          return merge(arm('L', lerp(0, hl.x, wrap) , lerp(110, hl.y, wrap), { z: 1, h: 0 }), arm('R', lerp(0, hr.x, wrap), lerp(110, hr.y, wrap), { z: 1, h: 0 }));
        }
      }
      if (p.side) {     // bras autour des épaules / de la taille
        var oSh = W(ot, dir > 0 ? ot.pts.shR : ot.pts.shL), oHip = W(ot, { x: dir > 0 ? ot.pts.hip.x + 30 : ot.pts.hip.x - 30, y: ot.pts.hip.y - 18 });
        var tgt = role === 'a' ? { x: oSh.x - dir * 6 * os, y: oSh.y + 6 * os } : { x: oHip.x - dir * 4 * os, y: oHip.y };
        nL = localHand(me, near, tgt.x, tgt.y);
        var fo = arm(far, -dir * 14, 128, { z: 0 });
        return merge(arm(near, lerp(openN.x, nL.x, wrap), lerp(openN.y, nL.y, wrap) + osc, { z: 1, h: 0 }), fo);
      }
      nearT = { x: outerSh.x - dir * 5 * os, y: outerSh.y + (p.wrapH + osc) * os };
      farT = { x: ot.X - dir * 10 * os, y: outerSh.y + (p.wrapH - 6) * os };
      nL = localHand(me, near, nearT.x, nearT.y); fL = localHand(me, far, farT.x, farT.y);
      nL.x -= dir * sq;
      var shT = localHand(me, near, ot.X - dir * 8 * os, outerSh.y - 4 * os);   // à la sortie : mains sur les épaules du partenaire
      var nx = lerp(lerp(openN.x, nL.x, wrap), shT.x, un), ny = lerp(lerp(openN.y, nL.y, wrap), shT.y, un);
      var fx = lerp(openF.x, fL.x, wrap), fy = lerp(openF.y, fL.y, wrap);
      var shF = localHand(me, far, ot.X + dir * 30 * os, outerSh.y + 20 * os);
      fx = lerp(fx, shF.x, un * 0.8); fy = lerp(fy, shF.y, un * 0.8);
      return merge(arm(near, nx, ny, { z: 1, h: 0 }), arm(far, fx, fy, { z: un > 0.5 ? 1 : 0, h: 0 }));
  }
});

/* ---------- mains ---------- */
basePair('holdHands', {
  desc: "Se donner la main puis la tenir : A tend la main, B la prend, les mains se joignent à hauteur de hanche (balancement léger). facing: 'each'|'forward'.",
  duration: 6, defaults: { gap: 150, pa: 0.25, pr: 0.15, sepGap: 165, approachEase: 'inOut', facing: 'each', who: 'a' },
  setup: function (sh, p, a, b, ca, cb) { planX(sh, p); pairClipFade(ca, cb, p); },
  fn: function (n, s, p, ctx) { var sh = ctx.pair.shared, q = ph(n, p), dir = dirOf(ctx), x0 = ctx.role === 'a' ? sh.xa0 : sh.xb0, k = ctx.clip.intensity;
    return { ox: xOf(ctx.role, n, p, sh) - x0, face: dir * (p.facing === 'forward' ? 0.25 : 0.55), '+hroll': dir * 4 * q.h, '+blush': 0.6 * q.h * k, '+mSmile': 0.45 * q.h, '+brL': 0.1 * q.h, '+brR': 0.1 * q.h, '+sway': 0, zo: ctx.role === p.who ? 1 : 0, _contact: q.h > 0.4 ? otherId(ctx) : undefined }; },
  fn2: function (n, s, p, ctx) {
    var me = ctx.self, ot = ctx.other(otherId(ctx)), dir = dirNow(ctx), q = ph(n, p), role = ctx.role, near = nearSide(dir), os = ot.S;
    var giver = (p.who === 'a' ? 'a' : 'b') === role;
    var shM = W(me, dir > 0 ? me.pts.shR : me.pts.shL), shO = W(ot, dir > 0 ? ot.pts.shL : ot.pts.shR);
    var swing = Math.sin(s * 1.8) * 5 * q.h;
    var mid = { x: (shM.x + shO.x) / 2, y: (shM.y + shO.y) / 2 + 126 * me.S + swing };
    var offer = smooth((n - 0.04) / (p.pa * 0.5)), meet = smooth((n - p.pa * 0.45) / (p.pa * 0.55)), un = smooth(q.rel * 1.5);
    var take = giver ? offer : smooth((n - 0.1) / (p.pa * 0.6));
    var open = { x: dir * 66, y: 70 };   // main tendue, paume ouverte
    var tgt = localHand(me, near, mid.x + dir * (role === 'a' ? -3 : 3), mid.y);
    var x = lerp(lerp(0, open.x, take), tgt.x, meet), y = lerp(lerp(112, open.y, take), tgt.y, meet);
    var o = arm(near, x, y, { z: 1, h: meet > 0.7 ? 5 : 2 });
    var back = arm(farSide(dir), 0, 0, {}); back['a' + farSide(dir) + 'w'] = 0;
    var w = 1 - un; o['a' + near + 'w'] = Math.max(0, w);
    return o;
  }
});
basePair('handOnShoulder', {
  desc: "A pose la main sur l'épaule de B (B réagit : épaule qui se lève, tête qui s'incline, rougeur).", duration: 3.4,
  defaults: { gap: 140, pa: 0.28, pr: 0.25, approachEase: 'inOut', who: 'a', yaw: 0.35, mover: 'both' },
  setup: function (sh, p, a, b, ca, cb) { planX(sh, p); sh.xaS = sh.xaC; sh.xbS = sh.xbC; pairClipFade(ca, cb, p); },
  fn: function (n, s, p, ctx) { var sh = ctx.pair.shared, q = ph(n, p), dir = dirOf(ctx), x0 = ctx.role === 'a' ? sh.xa0 : sh.xb0, k = ctx.clip.intensity, tou = ctx.role === p.who;
    var o = { ox: xOf(ctx.role, n, p, sh) - x0, face: dir * p.yaw, zo: tou ? 1 : 0, _contact: q.h > 0.4 ? otherId(ctx) : undefined };
    if (!tou) { o['+hroll'] = dir * 7 * q.h * k; o['+shrug'] = 0.2 * q.h; o['+blush'] = 0.7 * q.h * k; o['+mSmile'] = 0.3 * q.h; o['+hyaw'] = dir * 0.2 * q.h; }
    else { o['+fwd'] = 0.2 * q.h; o['+mSmile'] = 0.35 * q.h; }
    return o; },
  fn2: function (n, s, p, ctx) {
    var me = ctx.self, ot = ctx.other(otherId(ctx)), dir = dirNow(ctx), q = ph(n, p), tou = ctx.role === p.who, hm = A.worldHead(me), ho = A.worldHead(ot);
    var out = { gx: clamp((ho.x - hm.x) / 240, -1, 1), gazeLock: 1 };
    if (!tou) return out;
    var near = nearSide(dir), tgt = W(ot, { x: ot.pts.shL.x * 0.5 + ot.pts.shR.x * 0.5 - dir * 24, y: ot.pts.shL.y - 3 }), L = localHand(me, near, tgt.x, tgt.y);
    var reach = smooth(q.ap) * (1 - q.rel);
    return merge(out, { ['a' + near + 'w']: reach, ['a' + near + 'x']: L.x * reach, ['a' + near + 'y']: L.y * reach, ['a' + near + 'z']: 1, ['a' + near + 'h']: 2, ['a' + near + 'b']: 1 });
  }
});
basePair('handOnBack', {
  desc: "A pose la main dans le dos de B (réconfort, tape douce). B penche la tête vers A.", duration: 4,
  defaults: { gap: 104, pa: 0.28, pr: 0.25, approachEase: 'inOut', who: 'a', yaw: 0.3, pat: 1, mover: 'both' },
  setup: function (sh, p, a, b, ca, cb) { planX(sh, p); sh.xaS = sh.xaC; sh.xbS = sh.xbC; pairClipFade(ca, cb, p); },
  fn: function (n, s, p, ctx) { var sh = ctx.pair.shared, q = ph(n, p), dir = dirOf(ctx), x0 = ctx.role === 'a' ? sh.xa0 : sh.xb0, tou = ctx.role === p.who, k = ctx.clip.intensity;
    var o = { ox: xOf(ctx.role, n, p, sh) - x0, face: dir * p.yaw, zo: tou ? 1 : 0, _contact: q.h > 0.4 ? otherId(ctx) : undefined };
    if (!tou) { o['+hroll'] = dir * 6 * q.h; o['+hunch'] = 0.2 * q.h; o['+mSmile'] = 0.2 * q.h; o['+blush'] = 0.5 * q.h * k; o['+eyeO'] = -0.15 * q.h; } else { o['+lean'] = dir * 3 * q.h; o['+mSmile'] = 0.3 * q.h; }
    return o; },
  fn2: function (n, s, p, ctx) {
    var me = ctx.self, ot = ctx.other(otherId(ctx)), dir = dirNow(ctx), q = ph(n, p), tou = ctx.role === p.who, hm = A.worldHead(me), ho = A.worldHead(ot);
    var out = { gx: clamp((ho.x - hm.x) / 240, -1, 1), gazeLock: 1 }; if (!tou) return out;
    var near = nearSide(dir), outer = W(ot, dir > 0 ? ot.pts.shR : ot.pts.shL), osc = Math.sin(s * 6.283 * 1.3) * 5 * p.pat * q.h;
    var L = localHand(me, near, outer.x - dir * 6 * ot.S, outer.y + (54 + osc) * ot.S), reach = smooth(q.ap) * (1 - q.rel);
    return merge(out, { ['a' + near + 'w']: reach, ['a' + near + 'x']: L.x * reach, ['a' + near + 'y']: L.y * reach, ['a' + near + 'z']: 1, ['a' + near + 'h']: 0, ['a' + near + 'b']: 1 });
  }
});

/* ---------- séparation douce ---------- */
basePair('separateGently', {
  desc: "Sépare doucement après un câlin tenu (hug avec hold:true) ou une proximité : les mains glissent sur les épaules, les regards se croisent, sourire, rougeur.", duration: 2.6,
  defaults: { gap: 170, pa: 0.001, pr: 0.5, approachEase: 'inOut', yaw: 0.8 },
  setup: function (sh, p, a, b, ca, cb) {
    var f = (sh.sa + sh.sb) / 2; sh.xaC = sh.xa0; sh.xbC = sh.xb0; var c = (sh.xa0 + sh.xb0) / 2; sh.xaS = c - sh.d * p.gap * f / 2; sh.xbS = c + sh.d * p.gap * f / 2;
    [a, b].forEach(function (ch) { ch.clips.forEach(function (k) { if (k.hold && k.holdEnd == null && k.pair && k.start < sh.xa0 + 1e9 && k.def.hugType && k.start <= ca.start) { k.holdEnd = ca.start + 0.45; k.fadeOut = 0.45; } }); });
    ca.fadeIn = cb.fadeIn = 0.001; ca.fadeOut = cb.fadeOut = ca.duration * 0.5; ca.setFade = cb.setFade = 0.3;
  },
  fn: function (n, s, p, ctx) { var sh = ctx.pair.shared, role = ctx.role, x0 = role === 'a' ? sh.xa0 : sh.xb0, xs = role === 'a' ? sh.xaS : sh.xbS, dir = dirOf(ctx), e = smooth((n - 0.08) / 0.6), k = ctx.clip.intensity;
    var hold = 1 - smooth((n - 0.5) / 0.5), eyeC = 0;
    return { ox: (xs - x0) * e, face: dir * p.yaw, '+lean': dir * 6 * hold, '+hx': -dir * 8 * hold, '+hy': 6 * hold, '+hroll': dir * 8 * hold, '+blush': 1.0 * k * smooth(n / 0.3), '+mSmile': 0.6 * smooth(n / 0.3), '+eyeO': -0.2 * hold,
      zo: role === 'a' ? 0 : 1, _contact: hold > 0.3 ? otherId(ctx) : undefined }; },
  fn2: function (n, s, p, ctx) {
    var me = ctx.self, ot = ctx.other(otherId(ctx)), dir = dirNow(ctx), near = nearSide(dir), hm = A.worldHead(me), ho = A.worldHead(ot), os = ot.S;
    var slide = smooth(n / 0.35), un = smooth((n - 0.35) / 0.6);
    var outer = W(ot, dir > 0 ? ot.pts.shR : ot.pts.shL), back = localHand(me, near, outer.x - dir * 5 * os, outer.y + (p.wrapH || 92) * os), sh1 = localHand(me, near, ot.X - dir * 4 * os, outer.y - 2 * os);
    var low = localHand(me, near, ot.X - dir * 10 * os, outer.y + 70 * os);
    var x = lerp(lerp(back.x, sh1.x, slide), low.x, un), y = lerp(lerp(back.y, sh1.y, slide), low.y, un);
    var o = arm(near, x, y, { z: 1 }); o['a' + near + 'w'] = 1 - un * 0.9;
    var far = farSide(dir), shF = localHand(me, far, ot.X + dir * 26 * os, outer.y + 18 * os), f0 = localHand(me, far, ot.X - dir * 10 * os, outer.y + ((p.wrapH || 92) - 6) * os);
    var o2 = arm(far, lerp(f0.x, shF.x, slide), lerp(f0.y, shF.y, slide), { z: slide > 0.5 ? 1 : 0 }); o2['a' + far + 'w'] = 1 - smooth((n - 0.2) / 0.5);
    return merge(o, o2, { gx: clamp((ho.x - hm.x) / 160, -1, 1), gy: clamp((ho.y - hm.y) / 120, -1, 1), gazeLock: 1 });
  }
});

/* ---------- bisou sur la joue ---------- */
basePair('cheekKiss', {
  desc: "Bisou sur la joue (A embrasse B) : A se penche, B rougit et plisse les yeux ; bref, chaste, stylisé.", duration: 3.0,
  defaults: { gap: 112, pa: 0.34, pr: 0.3, approachEase: 'inOut', yaw: 0.6, giver: 'a', sepGap: 170, mover: 'both' },
  setup: function (sh, p, a, b, ca, cb) { planX(sh, p); pairClipFade(ca, cb, p); },
  fn: function (n, s, p, ctx) { var sh = ctx.pair.shared, q = ph(n, p), dir = dirOf(ctx), x0 = ctx.role === 'a' ? sh.xa0 : sh.xb0, giv = ctx.role === p.giver, k = ctx.clip.intensity;
    var touch = ease.plateau((n - p.pa) / (1 - p.pa - p.pr), 0.25, 0.25) * q.h;
    var o = { ox: xOf(ctx.role, n, p, sh) - x0, face: giv ? dir * 0.85 : dir * 0.15, zo: giv ? 0 : 1 };
    if (giv) { o['+lean'] = dir * 8 * q.h; o['+hx'] = dir * 22 * q.h * k; o['+hroll'] = dir * 10 * q.h; o['+eyeClose'] = touch * 0.9; o['+mRound0'] = 0.7 * touch; o['+mOpen0'] = 0.1 * touch; o['+hearts'] = touch; }
    else { o['+hroll'] = -dir * 6 * q.h; o['+hx'] = -dir * 10 * q.h; o['+blush'] = 1.5 * smooth((n - p.pa * 0.8) / 0.2) * (1 - 0.4 * q.rel) * k; o['+eyeSq'] = 0.5 * touch; o['+mSmile'] = 0.6 * q.h; o['+shrug'] = 0.3 * touch; o['+sparkle'] = 0.6 * touch; o['+eyeClose'] = 0 }
    return o; },
  fn2: function (n, s, p, ctx) { var me = ctx.self, ot = ctx.other(otherId(ctx)), q = ph(n, p), giv = ctx.role === p.giver, hm = A.worldHead(me), ho = A.worldHead(ot);
    var out = { gazeLock: 1, gx: clamp((ho.x - hm.x) / 200, -1, 1) * (giv ? 0.3 : 1), gy: 0.3 * (giv ? 1 : 0) };
    if (giv) { var d = Math.sign(ho.x - hm.x) || 1; out['+hx'] = (ho.x - hm.x - d * (p.kissDist || 124) * (me.S + ot.S) / 2) * q.h * 0.9 / me.S; out['+hy'] = (ho.y - hm.y + 12) * q.h * 0.9 / me.S; out['+hyaw'] = d * 0.5 * q.h; }
    return out; }
});

/* ---------- baiser tendre (bref, chaste, uniquement si la scène l'exige) ---------- */
basePair('tenderKiss', {
  desc: "Baiser tendre, bref et chaste (stylisé) — à n'utiliser que lorsque la scène l'exige. Têtes inclinées, yeux fermés seulement au contact, cœur et rougeur ensuite.", duration: 4.2,
  defaults: { gap: 96, pa: 0.35, pr: 0.3, approachEase: 'inOut', yaw: 0.95, sepGap: 150, mover: 'both' },
  setup: function (sh, p, a, b, ca, cb) { planX(sh, p); pairClipFade(ca, cb, p); },
  fn: function (n, s, p, ctx) { var sh = ctx.pair.shared, q = ph(n, p), dir = dirOf(ctx), x0 = ctx.role === 'a' ? sh.xa0 : sh.xb0, k = ctx.clip.intensity;
    var mid = (n - p.pa) / (1 - p.pa - p.pr), touch = ease.plateau(mid, 0.3, 0.3) * q.h, after = smooth((n - (1 - p.pr)) / p.pr);
    return { ox: xOf(ctx.role, n, p, sh) - x0, face: dir * p.yaw, zo: ctx.role === 'a' ? 0 : 1, '+lean': dir * 7 * q.h, '+hx': dir * 4 * q.h, '+hroll': dir * 12 * q.h, '+hy': 4 * q.h, '+eyeClose': touch * 0.95, '+eyeO': -0.25 * q.h * (1 - touch),
      '+blush': 1.2 * q.h * k, '+hearts': touch * 0.9 + 0.5 * after * 0, '+mRound0': 0.25 * touch, '+mSmile': 0.3 * q.h + 0.4 * after, '+sparkle': 0.5 * after, _contact: q.h > 0.5 ? otherId(ctx) : undefined }; },
  fn2: function (n, s, p, ctx) { var me = ctx.self, ot = ctx.other(otherId(ctx)), q = ph(n, p), hm = A.worldHead(me), ho = A.worldHead(ot), d = Math.sign(ho.x - hm.x) || 1;
    var out = { gazeLock: 1, gx: clamp((ho.x - hm.x) / 140, -1, 1), gy: clamp((ho.y - hm.y) / 100, -1, 1) };
    out['+hx'] = headSpread(me, ot, d, p.headGap || 100, q.h);
    var nearA = nearSide(d), shO = W(ot, d > 0 ? ot.pts.shL : ot.pts.shR), L = localHand(me, nearA, ot.X - d * 20 * ot.S, shO.y + 12 * ot.S);
    var reach = smooth(q.ap) * (1 - q.rel) * 0.9; // une main se pose doucement sur le bras/épaule de l'autre
    out['a' + nearA + 'w'] = reach; out['a' + nearA + 'x'] = L.x * reach; out['a' + nearA + 'y'] = L.y * reach; out['a' + nearA + 'z'] = 1;
    return out; }
});
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== 90-api.js ===== */
/* API de confort : dialogue, accessoires, export/import de timelines JSON, pont vers le moteur claude-engine. */
(function (root) {
'use strict';
var A = root.AnimPy;

/* Dialogue : lip-sync du texte + (option) expression + gestes variés. Retourne l'instant de fin. */
A.say = function (ch, text, o) {
  o = o || {};
  var start = o.start != null ? o.start : ch.cursor, dur = o.duration != null ? o.duration : Math.max(0.5, String(text).length / 14);
  A.lipsyncText(ch, text, { start: start, duration: dur, style: o.style || 'neutral' });
  if (o.expression) A.expression(ch, o.expression, { start: start, duration: dur + 0.2, intensity: o.intensity != null ? o.intensity : 1, hold: !!o.hold });
  if (o.gestures !== false && dur > 1.2) A.autoGestures(ch, { start: start + 0.2, end: start + dur, density: o.gestureDensity != null ? o.gestureDensity : 0.3, seed: o.seed != null ? o.seed : (ch.id + start) });
  ch.cursor = Math.max(ch.cursor, start + dur); return start + dur;
};

/* Accessoires simples à dessiner dans le décor (banc, chaise) */
A.props = {
  bench: function (c, x, y, s) { s = s || 1; c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#9a6038'; c.strokeStyle = '#111'; c.lineWidth = 5; c.lineJoin = 'round';
    c.beginPath(); c.roundRect(-150, -88, 300, 22, 8); c.fill(); c.stroke();
    c.fillStyle = '#bd8050'; c.beginPath(); c.roundRect(-140, -66, 280, 16, 6); c.fill(); c.stroke();
    c.fillStyle = '#76503a'; [-122, 108].forEach(function (px) { c.beginPath(); c.roundRect(px, -50, 14, 50, 4); c.fill(); c.stroke(); });
    c.restore(); }
};

/* Export / import (JSON) — pour rejouer un même montage côté Python/Node ou le versionner. */
function safe(v) {
  if (v && typeof v === 'object') {
    if (v.clips && v.id) return { __char: v.id };
    if (Array.isArray(v)) return v.map(safe);
    var o = {}; for (var k in v) o[k] = safe(v[k]); return o;
  }
  return v;
}
function unsafe(v, w) {
  if (v && typeof v === 'object') {
    if (v.__char) return w.chars[v.__char];
    if (Array.isArray(v)) return v.map(function (x) { return unsafe(x, w); });
    var o = {}; for (var k in v) o[k] = unsafe(v[k], w); return o;
  }
  return v;
}
A.exportTimeline = function (world) {
  return JSON.stringify({ version: A.version, chars: world.list.map(function (ch) {
    return { id: ch.id, x: ch.x, y: ch.y, scale: ch.scale, facing: ch.facing, look: ch.look,
      clips: ch.clips.map(function (c) { return { name: c.name, kind: c.def.kind, start: c.start, duration: c.duration, intensity: c.intensity, speed: c.speed, priority: c.priority, fadeIn: c.fadeIn, fadeOut: c.fadeOut, hold: c.hold, holdEnd: c.holdEnd, cut: c.cut, cutFade: c.cutFade, setFade: c.setFade, params: safe(c.params), pair: c.pair ? { role: c.pair.role, other: c.pair.other, shared: c.pair.shared, p: safe(c.pair.p) } : null }; }),
      lip: ch.lip.map(function (l) { return { items: l.items, style: l.style, amp: l.amp, strength: l.strength }; }) };
  }) });
};
A.importTimeline = function (json, world) {
  var d = typeof json === 'string' ? JSON.parse(json) : json; world = world || A.createWorld();
  d.chars.forEach(function (c) { var ch = A.character({ id: c.id, x: c.x, y: c.y, scale: c.scale, facing: c.facing, look: c.look }); world.add(ch); });
  d.chars.forEach(function (c) {
    var ch = world.chars[c.id];
    c.clips.forEach(function (k) {
      var def = k.kind === 'pair' ? A.pairs[k.name] : A.clips[k.name];
      var clip = { id: ch._cid++, name: k.name, def: def, start: k.start, duration: k.duration, intensity: k.intensity, speed: k.speed, priority: k.priority, fadeIn: k.fadeIn, fadeOut: k.fadeOut,
        params: unsafe(k.params, world), cut: k.cut, cutFade: k.cutFade, hold: k.hold, holdEnd: k.holdEnd, setFade: k.setFade, pair: k.pair ? { role: k.pair.role, other: k.pair.other, shared: k.pair.shared, p: unsafe(k.pair.p, world) } : null };
      ch.clips.push(clip);
    });
    c.lip.forEach(function (l) { ch.lip.push({ items: l.items, style: l.style, amp: l.amp, strength: l.strength, start: l.items.length ? l.items[0].s : 0, end: l.items.length ? l.items[l.items.length - 1].e : 0, seed: A.hashString(ch.id + ':' + (l.items.length ? l.items[0].s : 0)) }); });
    ch._dirty = true;
  });
  return world;
};

/* Pont expérimental vers person(id,o) de claude-engine (p3.html) : convertit une pose AnimPy en paramètres approchants.
 * Non garanti identique : le rig AnimPy est la référence ; ceci sert à migrer progressivement une scène existante. */
A.toPersonParams = function (S) {
  var mood = S.blush > 0.9 ? 'shy' : (S.mSmile < -0.4 ? 'worry' : '');
  return { x: S.X, y: S.GY, s: S.S, look: Math.max(-1, Math.min(1, S.face)), mood: mood, blush: Math.min(1, S.blush), sit: S.sit, lean: S.rot * 57.3, hrot: S.head.roll, hdx: S.head.x, hdy: S.head.y + 355,
    walk: Math.min(1, Math.abs(S.v) / 160), closed: S.eyes.open < 0.15, talk: S.mouth && S.mouth.open > 0.2 ? 1 : 0 };
};
})(typeof window !== 'undefined' ? window : globalThis);
