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
