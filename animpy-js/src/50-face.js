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
