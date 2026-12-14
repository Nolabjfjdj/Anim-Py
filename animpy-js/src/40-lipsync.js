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
