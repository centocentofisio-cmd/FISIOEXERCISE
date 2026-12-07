/* Drill di corsa e pliometria (esercizi-pliometria.js) */
"use strict";
const { VB, o, FSTAND, M } = require("./libreria");
const H = require("./mani");
const { C } = M;

const T = (x, y, t, s) => ({ type: "text", x, y, text: t, size: s || 10 });
// braccia in opposizione per la corsa: "avanti" = gomito avanti e mano in alto, "dietro" = gomito dietro
const ARM_F = { ua: 40, fa: 140 }, ARM_B = { ua: -40, fa: 40 };
const RUN_A = { aa: ARM_F, ab: ARM_B }; // braccio vicino avanti
const RUN_B = { aa: ARM_B, ab: ARM_F }; // braccio vicino dietro
const UP = { aa: { ua: 165, fa: 175 }, ab: { ua: 155, fa: 170 } }; // braccia in alto (salto)
const BACK = { aa: { ua: -45, fa: -30 }, ab: { ua: -50, fa: -35 } }; // braccia indietro (caricamento)
const HIPS = { aa: { ik: [-6, 40], bend: -1 }, ab: { ik: [-4, 40], bend: -1 } }; // mani sui fianchi
const TIPTOE = { th: 0, sh: 0, pf: 30 };
const HELD = { th: 25, sh: -70 }; // arto libero flesso dietro (salti monopodalici)
// linea a terra vista di lato e ostacolo basso
const floorMark = (x) => ({ type: "raw", svg: `<rect x="${x - 2}" y="${M.FLOOR - 1}" width="4" height="4" fill="${C.hl}"/>` });
const hurdle = (x, h) => ({ type: "raw", svg: `<rect x="${x - 2}" y="${M.FLOOR - (h || 16)}" width="3" height="${h || 16}" fill="${C.eqLight}"/><rect x="${x - 4}" y="${M.FLOOR - (h || 16) - 2}" width="8" height="3" rx="1" fill="${C.hl}"/>` });

module.exports = [
  /* ---------- DRILL DI CORSA ---------- */
  { id: "plio-ankling", ghost: false, frames: [
    { pose: o(RUN_A, { t: 182, la: { th: 0, sh: 0, pf: 25 }, lb: { th: 14, sh: 4, pf: -10 }, hl: ["la"] }), props: [T(150, -30, "appoggio sull'avampiede sotto il bacino")] },
    { pose: o(RUN_B, { t: 182, la: { th: 14, sh: 4, pf: -10 }, lb: { th: 0, sh: 0, pf: 25 }, hl: ["la"] }), props: (J) => [{ type: "arrow", from: ["toea", 4, 2], to: ["toea", 4, -14] }] }] },

  { id: "plio-a-march", ghost: false, frames: [
    { pose: o(RUN_A, { t: 182, la: TIPTOE, lb: { th: 92, sh: 0, pf: -10 }, hl: ["lb"] }) },
    { pose: o(RUN_A, { t: 182, la: TIPTOE, lb: { th: 20, sh: 4, pf: 5 }, hl: ["lb"] }), props: [{ type: "arrow", from: ["ankleb", 26, -40], to: ["ankleb", 6, -6], bend: 10 }] }] },

  { id: "plio-a-skip", ghost: false, frames: [
    { pose: o(RUN_A, { lift: 6, t: 182, la: { th: 0, sh: 0, pf: 40 }, lb: { th: 95, sh: 0, pf: -10 }, hl: ["lb"] }), props: [T(150, -30, "ginocchio su, punta su")] },
    { pose: o(RUN_A, { t: 182, la: { th: 0, sh: 0, pf: 30 }, lb: { th: 16, sh: 4, pf: 5 }, hl: ["lb"] }), props: [{ type: "arrow", from: ["ankleb", 30, -46], to: ["ankleb", 4, -6], bend: 10 }, T(150, -30, "saltello sull'appoggio, il piede scende sotto il bacino")] }] },

  { id: "plio-b-skip", ghost: false, frames: [
    { pose: o(RUN_A, { t: 182, la: TIPTOE, lb: { th: 88, sh: 72, pf: 0 }, hl: ["lb"] }), props: [T(150, -30, "apri la gamba")] },
    { pose: o(RUN_A, { t: 182, la: TIPTOE, lb: { th: 12, sh: 4, pf: 10 }, hl: ["lb"] }), props: [{ type: "arrow", from: ["ankleb", 60, -60], to: ["ankleb", 8, -4], bend: -18 }, T(150, -30, "artiglia giù e indietro")] }] },

  { id: "plio-calciata", ghost: false, frames: [
    { pose: o(RUN_A, { t: 184, la: TIPTOE, lb: { th: 8, sh: -160, pf: 30 }, hl: ["lb"] }) },
    { pose: o(RUN_B, { t: 184, la: { th: 8, sh: -160, pf: 30 }, lb: TIPTOE, hl: ["la"] }), props: [{ type: "arrow", from: ["anklea", -10, 46], to: ["anklea", -8, 8], bend: -14 }] }] },

  { id: "plio-skip-alto", ghost: false, frames: [
    { pose: o(RUN_A, { t: 182, la: TIPTOE, lb: { th: 95, sh: 2, pf: -5 }, hl: ["lb"] }) },
    { pose: o(RUN_B, { t: 182, la: { th: 95, sh: 2, pf: -5 }, lb: TIPTOE, hl: ["la"] }), props: [T(150, -30, "ginocchia all'altezza delle anche, appoggi rapidi")] }] },

  { id: "plio-gambe-tese", ghost: false, frames: [
    { pose: o(RUN_A, { t: 184, la: { th: 0, sh: 0, pf: 25 }, lb: { th: 50, sh: 50, pf: 0 }, hl: ["lb"] }) },
    { pose: o(RUN_B, { t: 184, la: { th: -20, sh: -20, pf: 25 }, lb: { th: 4, sh: 4, pf: 20 }, hl: ["lb"] }), props: [{ type: "arrow", from: ["ankleb", 52, -40], to: ["ankleb", 8, -6], bend: -10 }, T(150, -30, "gamba tesa: tira il suolo verso di te")] }] },

  { id: "plio-carioca", ghost: false, frames: [
    { pose: o(FSTAND, { t: 178, la: { K: [-6, 30], A: [-10, 66] }, lb: { K: [-16, 26], A: [-26, 62] }, aa: { E: [-14, 20], Wr: [-4, 34] }, ab: { E: [14, 20], Wr: [4, 34] }, hl: ["lb"] }), props: [T(150, -30, "incrocia davanti"), { type: "arrow", from: [210, 150], to: [250, 150] }] },
    { pose: o(FSTAND, { t: 182, la: { K: [-6, 30], A: [-10, 66] }, lb: { K: [14, 30], A: [24, 66] }, aa: { E: [-14, 20], Wr: [-4, 34] }, ab: { E: [14, 20], Wr: [4, 34] }, hl: ["lb"] }), props: [T(150, -30, "apri e poi incrocia dietro"), { type: "arrow", from: [210, 150], to: [250, 150] }] }] },

  { id: "plio-power-skip", ghost: false, vb: VB, frames: [
    { pose: o(RUN_B, { dx: -40, t: 172, la: { ik: [8, 76], pf: 10 }, lb: { th: -10, sh: -60, pf: 20 }, hl: ["la"] }) },
    { pose: { free: true, dx: 40, lift: 40, t: 182, la: { th: -6, sh: -6, pf: 50 }, lb: { th: 100, sh: 4, pf: -5 }, aa: { ua: -30, fa: 30 }, ab: { ua: 160, fa: 170 }, hl: ["la"] }, props: [{ type: "arrow", from: [100, 120], to: [140, 60], bend: -10 }] }] },

  /* ---------- PLIOMETRIA ESTENSIVA ---------- */
  { id: "plio-pogo-avanti", ghost: false, frames: [
    { pose: { dx: -30, t: 182, la: { th: 4, sh: 0, pf: 30 }, lb: { th: 0, sh: 0, pf: 30 }, aa: { ua: 20, fa: 80 }, ab: { ua: 14, fa: 76 }, hl: ["la", "lb"] }, props: [T(150, -30, "rimbalza sull'avampiede")] },
    { pose: { dx: 30, lift: 16, t: 182, la: { th: 4, sh: 0, pf: 45 }, lb: { th: 0, sh: 0, pf: 45 }, aa: { ua: 20, fa: 80 }, ab: { ua: 14, fa: 76 }, hl: ["la", "lb"] }, props: [{ type: "arrow", from: [120, 170], to: [170, 170], bend: -14 }, T(150, -30, "avanza di poco, contatti brevi")] }] },

  { id: "plio-pogo-mono-avanti", ghost: false, frames: [
    { pose: { dx: -30, t: 182, la: { th: 2, sh: 0, pf: 30 }, lb: HELD, aa: { ua: 20, fa: 80 }, ab: { ua: 14, fa: 76 }, hl: ["la"] } },
    { pose: { dx: 30, lift: 14, t: 182, la: { th: 2, sh: 0, pf: 45 }, lb: HELD, aa: { ua: 20, fa: 80 }, ab: { ua: 14, fa: 76 }, hl: ["la"] }, props: [{ type: "arrow", from: [120, 172], to: [170, 172], bend: -14 }, T(150, -30, "su un piede: bacino fermo")] }] },

  { id: "plio-line-hop-avanti", ghost: false, frames: [
    { pose: { dx: -26, t: 182, la: { th: 4, sh: 0, pf: 30 }, lb: { th: 0, sh: 0, pf: 30 }, aa: { ua: 20, fa: 80 }, ab: { ua: 14, fa: 76 }, hl: ["la", "lb"] }, props: [floorMark(150), T(150, -30, "linea a terra")] },
    { pose: { dx: 26, lift: 10, t: 182, la: { th: 4, sh: 0, pf: 45 }, lb: { th: 0, sh: 0, pf: 45 }, aa: { ua: 20, fa: 80 }, ab: { ua: 14, fa: 76 }, hl: ["la", "lb"] }, props: [floorMark(150), { type: "arrow", from: [126, 160], to: [172, 160], bend: -12 }, { type: "arrow", from: [172, 176], to: [126, 176], bend: -12 }, T(150, -30, "avanti-indietro, veloce")] }] },

  { id: "plio-line-hop-laterale", ghost: false, frames: [
    { pose: o(FSTAND, { dx: -28, la: { K: [-3, 30], A: [-4, 66] }, lb: { K: [3, 30], A: [4, 66] }, aa: { E: [-12, 22], Wr: [-2, 34] }, ab: { E: [12, 22], Wr: [2, 34] }, hl: ["la", "lb"] }), props: [floorMark(150)] },
    { pose: o(FSTAND, { dx: 28, lift: 12, la: { K: [-3, 30], A: [-4, 66] }, lb: { K: [3, 30], A: [4, 66] }, aa: { E: [-12, 22], Wr: [-2, 34] }, ab: { E: [12, 22], Wr: [2, 34] }, hl: ["la", "lb"] }), props: [floorMark(150), { type: "arrow", from: [124, 164], to: [176, 164], bend: -14 }, { type: "arrow", from: [176, 178], to: [124, 178], bend: -14 }, T(150, -30, "da un lato all'altro della linea")] }] },

  { id: "plio-line-hop-mono", vb: [0, 0, 300, 200], custom: () => {
    let s = H.bg() + `<rect x="40" y="16" width="220" height="154" rx="8" fill="#D9E6E3"/>`;
    s += `<line x1="150" y1="28" x2="150" y2="158" stroke="${C.eqLight}" stroke-width="3"/><line x1="56" y1="93" x2="244" y2="93" stroke="${C.eqLight}" stroke-width="3"/>`;
    const dot = (x, y, t) => `<circle cx="${x}" cy="${y}" r="12" fill="${C.hl}"/><text x="${x}" y="${y + 4}" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`;
    s += dot(110, 130, "1") + dot(110, 56, "2") + dot(190, 56, "3") + dot(190, 130, "4");
    s += M.arrowPath([110, 116], [110, 70], 0) + M.arrowPath([124, 56], [176, 56], 0) + M.arrowPath([190, 70], [190, 116], 0) + M.arrowPath([176, 130], [124, 130], 0);
    s += H.label(150, 190, "su un piede: 1-2-3-4 e ritorno (vista dall'alto)", 11);
    return [s]; } },

  /* ---------- PLIOMETRIA INTENSIVA ---------- */
  { id: "plio-cmj-mono", ghost: false, vb: VB, frames: [
    { pose: o(BACK, { t: 150, la: { ik: [22, 66] }, lb: HELD, hl: ["la"] }), props: [T(150, -72, "scendi veloce...", 12)] },
    { pose: o(UP, { free: true, lift: 46, t: 182, la: { th: 0, sh: 0, pf: 50 }, lb: HELD, hl: ["la"] }), props: [{ type: "arrow", from: [204, 150], to: [204, 90] }, T(150, -72, "...e salta al massimo su un piede", 12)] }] },

  { id: "plio-drop-jump-mono", ghost: false, vb: VB, frames: [
    { pose: { dx: -60, lift: 24, t: 180, la: { th: 2, sh: 0 }, lb: HELD, aa: { ua: 10, fa: 10 }, ab: { ua: 10, fa: 10 }, hl: ["la"] }, props: [{ type: "box", x: "anklea", dx: -26, w: 46, top: 162 }, T(150, -72, "scendi dal box su un piede", 12)] },
    { pose: o(UP, { free: true, dx: 50, lift: 44, t: 182, la: { th: 0, sh: 0, pf: 50 }, lb: HELD, hl: ["la"] }), props: [{ type: "box", x: 34, w: 46, top: 162 }, { type: "arrow", from: [236, 176], to: [236, 110] }, T(150, -72, "tocca e rimbalza subito (contatto &lt; 250 ms)", 12)] }] },

  { id: "plio-bound-alternato", ghost: false, vb: VB, frames: [
    { pose: o(RUN_A, { dx: -40, t: 168, la: { th: -28, sh: -28, pf: 35 }, lb: { th: 85, sh: 10, pf: -5 }, hl: ["la"] }), props: [T(150, -72, "spingi lungo e in alto", 12)] },
    { pose: o(RUN_A, { free: true, dx: 50, lift: 40, t: 172, la: { th: -35, sh: -70, pf: 30 }, lb: { th: 70, sh: 40, pf: 0 }, hl: ["la"] }), props: [{ type: "arrow", from: [80, 110], to: [190, 90], bend: -24 }, T(150, -72, "lunga fase di volo, atterra sotto il bacino", 12)] }] },

  { id: "plio-hurdle-hop-mono", ghost: false, vb: VB, frames: [
    { pose: { dx: -60, t: 172, la: { ik: [10, 78], pf: 10 }, lb: HELD, aa: { ua: -40, fa: -20 }, ab: { ua: -45, fa: -25 }, hl: ["la"] }, props: [hurdle(160), hurdle(240)] },
    { pose: { free: true, dx: 10, lift: 40, t: 176, la: { th: 60, sh: -10, pf: 20 }, lb: HELD, aa: { ua: 60, fa: 100 }, ab: { ua: 50, fa: 90 }, hl: ["la"] }, props: [hurdle(160), hurdle(240), { type: "arrow", from: [100, 170], to: [200, 170], bend: -40 }, T(150, -72, "hop su un piede sopra ogni ostacolo, contatti brevi", 12)] }] },

  { id: "plio-rebound-jump-test", ghost: false, vb: VB, frames: [
    { pose: o(HIPS, { t: 182, la: { th: 4, sh: 0, pf: 25 }, lb: { th: 0, sh: 0, pf: 25 }, hl: ["la", "lb"] }), props: [T(150, -72, "contatto brevissimo, ginocchia quasi tese", 12)] },
    { pose: o(HIPS, { lift: 48, t: 182, la: { th: 4, sh: 0, pf: 45 }, lb: { th: 0, sh: 0, pf: 45 }, hl: ["la", "lb"] }), props: [{ type: "arrow", from: [210, 170], to: [210, 110] }, T(150, -72, "10 salti massimali: RSI = altezza / tempo di contatto", 12)] }] },
];
