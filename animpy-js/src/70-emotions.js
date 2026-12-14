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
