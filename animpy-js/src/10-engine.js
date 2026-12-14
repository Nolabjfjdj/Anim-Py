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
