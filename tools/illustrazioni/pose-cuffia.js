/* Cuffia dei rotatori (esercizi-cuffia.js): elastico ai polsi, flessione crociata, extrarotazione a 90°. */
"use strict";
const { R, o, STAND, FSTAND, HOOK, PRONE } = require("./libreria");

// per l'avatar 3D (tools/avatar/converti.js): elastico tra i polsi o tra le mani
const POLSI = [{ tipo: "elastico", punti: [{ j: "wriD" }, { j: "wriS" }] }];
const MANI = [{ tipo: "elastico", punti: [{ j: "manoD" }, { j: "manoS" }] }];
const T = (x, y, t, s) => ({ type: "text", x, y, text: t, size: s || 10 });
// anello elastico ai polsi visto di lato: ellisse perpendicolare all'avambraccio
const anello = (a) => ({ type: "ring", at: "wrista", rx: 3, ry: 8, rot: a });
const benchUnder = (J) => ({ type: "bench", x: Math.min(J.anklea[0], J.headTop[0]) - 6, w: Math.abs(J.shoulder[0] - J.anklea[0]) + 20, top: J.pelvis[1] + 11 });
const wallAt = (J) => ({ type: "wall", x: J.fingersa[0] + 1, w: 10 });
// elastico incrociato a X tra le mani (vista frontale)
const ics = (J) => [{ type: "line", from: [J.handa[0], J.handa[1] - 5], to: [J.handb[0], J.handb[1] + 5], w: 2.6, col: "#C2477A" },
  { type: "line", from: [J.handa[0], J.handa[1] + 5], to: [J.handb[0], J.handb[1] - 5], w: 2.6, col: "#C2477A" }];

module.exports = [
  { id: "cuf-flessione-elastico-polsi", avatarAtt: POLSI, anchor: "anklea", vb: [-10, -40, 320, 213], frames: [
    { pose: o(STAND, { aa: { ua: 8, fa: 8 }, ab: { ua: 6, fa: 6 }, hl: ["aa"] }), props: [anello(8), T(230, 120, "elastico teso ai polsi")] },
    { pose: o(STAND, { aa: { ua: 170, fa: 170 }, ab: { ua: 168, fa: 168 }, hl: ["aa"] }), props: [anello(170), { type: "arc", at: "shouldera", r: 50, a0: 100, a1: 170 }] }] },

  { id: "cuf-wall-slide-elastico-polsi", avatarAtt: POLSI, anchor: "anklea", vb: [-10, -20, 320, 213], frames: [
    { pose: { t: 180, la: {}, lb: {}, aa: { ua: 92, fa: 180 }, ab: { ua: 90, fa: 180 } }, props: (J) => [{ type: "wall", x: J.wrista[0] + 5, w: 10 }, anello(180)] },
    { pose: { t: 180, la: {}, lb: {}, aa: { ua: 152, fa: 176 }, ab: { ua: 150, fa: 176 }, hl: ["aa"] }, props: (J) => [{ type: "wall", x: J.wrista[0] + 5, w: 10 }, anello(176)] }] },

  { id: "cuf-wall-walk-elastico", avatarAtt: POLSI, vb: [-10, -40, 320, 213], frames: [
    { pose: { view: "front", t: 180, la: { th: 2, sh: 0 }, lb: { th: -2, sh: 0 }, aa: { ua: -80, fa: -172 }, ab: { ua: 80, fa: 172 } }, props: (J) => [{ type: "line", from: J.wrista, to: J.wristb, w: 2.6, col: "#C2477A" }, T(150, 194, "mani al muro (vista da dietro)")] },
    { pose: { view: "front", t: 180, la: { th: 2, sh: 0 }, lb: { th: -2, sh: 0 }, aa: { ua: -150, fa: -172 }, ab: { ua: 120, fa: 168 }, hl: ["aa", "ab"] }, props: (J) => [{ type: "line", from: J.wrista, to: J.wristb, w: 2.6, col: "#C2477A" }, { type: "arrow", from: ["wrista", -4, 14], to: ["wrista", -4, -2] }, T(150, 194, "passi piccoli, elastico sempre teso")] }] },

  { id: "cuf-push-up-plus-elastico-polsi", avatarAtt: POLSI, anchor: "anklea", frames: [
    { pose: { t: 150, la: { ik: [-26, 78] }, lb: { ik: [-26, 78] }, aa: { ik: [44, -4] }, ab: { ik: [42, -4] }, hl: ["aa"] }, props: (J) => [wallAt(J), anello(0)] },
    { pose: { t: 150, la: { ik: [-26, 78] }, lb: { ik: [-26, 78] }, aa: { ik: [54, -6], uaL: 1.04 }, ab: { ik: [52, -6] }, hl: ["aa"] }, props: (J) => [wallAt(J), anello(0), { type: "arrow", from: ["shoulder", -6, -16], to: ["shoulder", -20, -18] }, T(230, 30, "plus: spingi via il muro")] }] },

  { id: "cuf-flessione-crociata", avatarAtt: MANI, vb: [-10, -40, 320, 213], frames: [
    { pose: o(FSTAND, { aa: { ua: -8, fa: -4 }, ab: { ua: 8, fa: 4 } }), props: (J) => ics(J).concat([T(150, 196, "elastico incrociato a X, pollici in fuori")]) },
    { pose: o(FSTAND, { aa: { ua: -170, fa: -172 }, ab: { ua: 170, fa: 172 }, hl: ["aa", "ab"] }), props: (J) => ics(J).concat([{ type: "arrow", from: ["wrista", 14, 4], to: ["wrista", -2, 4] }, { type: "arrow", from: ["wristb", -14, 4], to: ["wristb", 2, 4] }]) }] },

  { id: "cuf-diagonale-d1", anchor: "anklea", vb: [-10, -40, 320, 213], frames: [
    { pose: o(FSTAND, { aa: { ua: -22, fa: -22 }, hl: ["aa"] }), props: [{ type: "post", x: "pelvis", dx: -90, y: 150 }, { type: "band", from: ["pelvis", -90, 30], to: "wrista" }] },
    { pose: o(FSTAND, { aa: { E: [12, -30], Wr: [40, -56] }, hl: ["aa"] }), props: [{ type: "post", x: "pelvis", dx: -90, y: 150 }, { type: "band", from: ["pelvis", -90, 30], to: "wrista" }, T(150, 196, "dall'anca alla spalla opposta")] }] },

  { id: "cuf-er-90-prono", anchor: "pelvis", frames: [
    { pose: o(PRONE, { aa: { ua: 0, uaL: 0.18, fa: 0 }, ab: { ua: -86, fa: -86 }, groundOn: ["pelvis"], lift: 62, hl: ["aa"] }), props: (J) => [benchUnder(J), { type: "db", at: "handa" }, T(150, 196, "braccio a 90° fuori dal lettino")] },
    { pose: o(PRONE, { aa: { ua: 0, uaL: 0.18, fa: 90 }, ab: { ua: -86, fa: -86 }, hl: ["aa"] }), props: (J) => [benchUnder(J), { type: "db", at: "handa" }, { type: "arc", at: "elbowa", r: 24, a0: 0, a1: 90 }] }] },

  { id: "cuf-er-90-supino", anchor: "pelvis", frames: [
    { pose: o(HOOK, { aa: { ua: 180, uaL: 0.18, fa: 180 }, groundOn: ["pelvis"], hl: ["aa"] }), props: [{ type: "post", x: "pelvis", dx: 110, y: 130 }, { type: "band", from: ["pelvis", 110, 4], to: "handa" }, { type: "towel", at: ["elbowa", 0, 4], w: 12 }] },
    { pose: o(HOOK, { aa: { ua: 180, uaL: 0.18, fa: 268 }, hl: ["aa"] }), props: [{ type: "post", x: "pelvis", dx: 110, y: 130 }, { type: "band", from: ["pelvis", 110, 4], to: "handa" }, { type: "towel", at: ["elbowa", 0, 4], w: 12 }, { type: "arc", at: "elbowa", r: 22, a0: 180, a1: 268 }] }] },

  { id: "cuf-er-90-stabilizzazione-ritmica", anchor: "anklea", frames: [
    { pose: o(STAND, { aa: { E: [3, 2], fa: 180 }, hl: ["aa"] }), props: [{ type: "arrow", from: ["wrista", 26, -4], to: ["wrista", 8, -4] }, { type: "arrow", from: ["wrista", -26, 4], to: ["wrista", -8, 4] }, T(230, 30, "spinte brevi e imprevedibili")] }] },

  { id: "cuf-er-bilaterale-elastico", avatarAtt: MANI, frames: [
    { pose: o(FSTAND, { aa: { E: [-2, 28], Wr: [-6, 34], faL: 0.3 }, ab: { E: [2, 28], Wr: [6, 34], faL: 0.3 } }), props: (J) => [{ type: "line", from: J.handa, to: J.handb, w: 2.6, col: "#C2477A" }] },
    { pose: o(FSTAND, { aa: { E: [-2, 28], Wr: [-30, 32] }, ab: { E: [2, 28], Wr: [30, 32] }, hl: ["aa", "ab"] }), props: (J) => [{ type: "line", from: J.handa, to: J.handb, w: 2.6, col: "#C2477A" }, { type: "arrow", from: ["wrista", 12, -8], to: ["wrista", -2, -8] }, { type: "arrow", from: ["wristb", -12, -8], to: ["wristb", 2, -8] }] }] },

  { id: "cuf-belly-press", anchor: "anklea", frames: [
    { pose: o(STAND, { aa: { E: [16, 22], Wr: [8, 42] }, hl: ["aa"] }), props: [{ type: "arrow", from: ["wrista", 22, 0], to: ["wrista", 8, 0] }, T(240, 60, "gomito avanti,"), T(240, 74, "spingi sull'addome")] }] },
];
