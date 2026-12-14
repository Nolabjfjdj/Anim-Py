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
