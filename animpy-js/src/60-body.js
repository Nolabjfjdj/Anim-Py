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
