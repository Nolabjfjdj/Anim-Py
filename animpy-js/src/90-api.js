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
