/* Varianti in B-stance (esercizi-bstance.js): arto di lavoro in primo piano (la, evidenziato),
   arto "cavalletto" sullo sfondo (lb) appoggiato solo in punta o sul tallone. */
"use strict";
const { R, HOOK } = require("./libreria");

const benchSh = { type: "bench", x: "shoulder", dx: -48, w: 58, top: "shoulder", dy: 9 };
const plateHip = { type: "plate", at: ["pelvis", 0, -9] };
// bilanciere sul trapezio, dietro al collo (vista laterale = disco)
const barBack = (t) => (J) => { const v = R(t, [-11, 3]); return [{ type: "plate", at: [J.shoulder[0] + v[0], J.shoulder[1] + v[1]] }]; };
const KICK = { ik: [-16, 80], pf: 45 }; // piede dietro in punta, mezzo passo indietro

module.exports = [
  { id: "bst-hip-thrust", anchor: "shoulder", move: [{ j: "pelvis", bend: -6 }], frames: [
    { pose: { t: 236, h: 28, la: { ik: [46, 6], ft: 90 }, lb: { ik: [64, 10], ft: 135 }, aa: { ua: -70, fa: -75 }, groundOn: ["heela"], hl: ["la"] }, props: [benchSh, plateHip] },
    { pose: { t: 270, h: 40, la: { stay: true }, lb: { stay: true, ft: 135 }, aa: { ua: -70, fa: -75 }, hl: ["la"] }, props: [benchSh, plateHip] }] },

  { id: "bst-ponte-gluteo", anchor: "shoulder", move: [{ j: "pelvis", bend: -6 }], frames: [
    { pose: Object.assign({}, HOOK, { la: { ik: [48, 4], ft: 90 }, lb: { ik: [64, 6], ft: 135 }, hl: ["la"] }) },
    { pose: Object.assign({}, HOOK, { t: 292, la: { stay: true }, lb: { stay: true, ft: 135 }, aa: { ua: 70, fa: 70 }, hl: ["la"] }) }] },

  { id: "bst-squat", anchor: "anklea", move: [{ j: "pelvis", bend: 6 }], frames: [
    { pose: { t: 180, la: {}, lb: KICK, aa: { ik: R(180, [16, 14]) }, ab: { ik: R(180, [16, 16]) }, hl: ["la"] }, props: [{ type: "kb", at: "handa", up: true }] },
    { pose: { t: 160, la: { ik: [30, 42] }, lb: { stay: true, pf: 50 }, aa: { ik: R(160, [16, 14]) }, ab: { ik: R(160, [16, 16]) }, hl: ["la"] }, props: [{ type: "kb", at: "handa", up: true }] }] },

  { id: "bst-stacco-kb", anchor: "anklea", move: [{ j: "pelvis", bend: -6 }], frames: [
    { pose: { t: 128, la: { ik: [26, 68] }, lb: { ik: [-12, 70], pf: 50 }, aa: { ua: 2, fa: 2 }, ab: { ua: 2, fa: 2 }, hl: ["la"] }, props: [{ type: "kb", at: "handa" }] },
    { pose: { t: 180, la: {}, lb: { stay: true, pf: 45 }, aa: { ua: 4, fa: 4 }, ab: { ua: 4, fa: 4 }, hl: ["la"] }, props: [{ type: "kb", at: "handa" }] }] },

  { id: "bst-good-morning", anchor: "anklea", move: [{ j: "head", bend: -10 }], frames: [
    { pose: { t: 180, la: { ik: [4, 83] }, lb: KICK, aa: { ik: R(180, [-6, 6]), bend: 1 }, ab: { ik: R(180, [-6, 6]), bend: 1 }, hl: ["la"] }, props: barBack(180) },
    { pose: { t: 110, la: { ik: [20, 82] }, lb: { stay: true, pf: 45 }, aa: { ik: R(110, [-6, 6]), bend: 1 }, ab: { ik: R(110, [-6, 6]), bend: 1 }, hl: ["la"] }, props: barBack(110) }] },

  { id: "bst-ponte-ischio", anchor: "shoulder", move: [{ j: "pelvis", bend: -6 }], frames: [
    { pose: { t: 270, la: { ik: [74, -40], ft: 160 }, lb: { ik: [60, -40], ft: 150 }, aa: { ua: 88, fa: 88 }, groundOn: ["pelvis"], hl: ["la"] }, props: [{ type: "box", x: "heelb", dx: -16, w: 48, top: "heela", dy: 1 }] },
    { pose: { t: 290, h: 20, la: { stay: true, ft: 165 }, lb: { stay: true, ft: 155 }, aa: { ua: 70, fa: 70 }, hl: ["la"] }, props: [{ type: "box", x: "heelb", dx: -16, w: 48, top: "heela", dy: 1 }] }] },

  { id: "bst-calf-raise", anchor: "toea", move: [{ j: "head", bend: 0, off: [16, 0] }], frames: [
    { pose: { t: 180, la: {}, lb: { ik: [-14, 82], pf: 40 }, aa: { ua: 2, fa: 2 }, ab: { ua: 2, fa: 2 }, hl: ["la"] }, props: [{ type: "db", at: "handa" }] },
    { pose: { t: 180, la: { pf: 45 }, lb: { stay: true, pf: 70 }, aa: { ua: 2, fa: 2 }, ab: { ua: 2, fa: 2 }, groundOn: ["toea"], hl: ["la"] }, props: [{ type: "db", at: "handa" }] }] },
];
