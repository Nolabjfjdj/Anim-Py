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
