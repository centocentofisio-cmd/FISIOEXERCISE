/* Converte le pose 2D dei disegni (tools/illustrazioni/pose-*.js) nelle pose di partenza dell'avatar 3D.
   Uso (dalla cartella del progetto):  node tools/avatar/converti.js
   Scrive avatar-pose.js (window.AVATAR_POSE: id esercizio → avatar predefinito). */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const A = require(path.join(ROOT, "avatar.js"));
const M = require(path.join(ROOT, "tools/illustrazioni/motore.js"));
const B = require(path.join(ROOT, "tools/illustrazioni/build.js"));
const FL = M.FLOOR;

const NOMI = { pelvis: "P", mid: "mid", shoulder: "chest", neck: "neck", head: "head", headTop: "headTop" };
const ARTI = { hip: "hip", knee: "knee", ankle: "ankle", heel: "heel", toe: "toe", shoulder: "sho", elbow: "elb", wrist: "wri", hand: "hand", fingers: "fing" };
let SCAMBIA = false; // vista dall'alto di un paziente prono: lo schermo mostra la schiena, destra e sinistra si invertono
function nome(k) {
  if (NOMI[k]) return NOMI[k];
  const m = k.match(/^(hip|knee|ankle|heel|toe|shoulder|elbow|wrist|hand|fingers)([ab])$/);
  return m ? ARTI[m[1]] + ((m[2] === "a") !== SCAMBIA ? "D" : "S") : null;
}
// segmento il cui movimento sposta quel punto (per le frecce)
const SEG = { P: "corpo", mid: "lomb", chest: "tor", neck: "cerv", head: "cerv", headTop: "cerv", hip: "corpo", knee: "anca", ankle: "gin", heel: "cav", toe: "cav", sho: "cing", elb: "spalla", wri: "gom", hand: "polso", fing: "polso" };
function segDi(j) { const m = j.match(/^(.*?)([DS])?$/); const s = SEG[m[1]]; return s ? (["corpo", "lomb", "tor", "cerv"].includes(s) ? s : s + (m[2] || "D")) : null; }

const r1 = (x) => Math.round(x * 10) / 10;
function trasforma(vista) {
  if (vista === "top") return (p) => [p[1] - 100, 10, -(p[0] - 150)];
  if (vista === "front") return (p) => [0, FL - p[1], -(p[0] - 150)];
  return (p) => [p[0] - 150, FL - p[1], 0];
}
function ris(J, ref) {
  if (typeof ref === "string") return J[ref];
  if (Array.isArray(ref) && typeof ref[0] === "string") { const b = J[ref[0]]; return b && [b[0] + (ref[1] || 0), b[1] + (ref[2] || 0)]; }
  return ref;
}
const refNome = (ref) => nome(typeof ref === "string" ? ref : Array.isArray(ref) && typeof ref[0] === "string" ? ref[0] : "");

function attrezzi(props, J, T, vista) {
  const out = [];
  const lato = vista === "side";
  const box = (x0, x1, top, tipo, prof) => {
    const c = T([(x0 + x1) / 2, FL]); const h = Math.max(1, FL - top); const w = Math.abs(x1 - x0);
    out.push({ tipo, c: [r1(c[0]), 0, r1(c[2])], s: lato ? [r1(w), r1(h), prof] : [prof, r1(h), r1(w)] });
  };
  for (const pr of props) {
    try {
      const PX = pr.x == null ? 0 : typeof pr.x === "number" ? pr.x + (pr.dx || 0) : ris(J, pr.x)[0] + (pr.dx || 0);
      const TOP = pr.top == null ? null : typeof pr.top === "number" ? pr.top : ris(J, pr.top)[1] + (pr.dy || 0);
      switch (pr.type) {
        case "bench": { const y = TOP != null ? TOP : ris(J, pr.under)[1] + (pr.off || 11); box(PX, PX + pr.w, y, "panca", 30); break; }
        case "box": { const y = TOP != null ? TOP : ris(J, pr.under)[1] + 2; box(PX, PX + pr.w, y, "step", 40); break; }
        case "chair": { const c = ris(J, pr.under || "pelvis"); box(c[0] - 16, c[0] + 18, c[1] + 11, "sedia", 36); break; }
        case "wall": box(PX, PX + (pr.w || 8), 0, "parete", 120); break;
        case "wallL": box(PX - (pr.w || 8), PX, 0, "parete", 120); break;
        case "ballFloor": { const r = pr.r || 22; out.push({ tipo: "palla", c: T([PX, FL - r]).map(r1), r }); break; }
        case "ball": { if ((pr.r || 22) < 12) break; out.push({ tipo: "palla", c: T(ris(J, pr.at)).map(r1), r: pr.r || 22 }); break; }
        case "db": case "kb": { const n = refNome(pr.at); if (!n) break; const m = n.slice(-1); if (m !== "D" && m !== "S") break;
          if (!out.some((a) => a.tipo === (pr.type === "db" ? "manubrio" : "kettlebell") && a.mano === m)) out.push(pr.type === "db" ? { tipo: "manubrio", mano: m } : { tipo: "kettlebell", mano: m, su: !!pr.up }); break; }
        case "bar": case "dowel": { const a = refNome(pr.from), b = refNome(pr.to); if (a && b && /^(hand|wri|fing)/.test(a) && /^(hand|wri|fing)/.test(b)) out.push({ tipo: pr.type === "bar" ? "bilanciere" : "bastone" }); break; }
        case "band": { const n = refNome(pr.to); const f = ris(J, pr.from); if (!n || typeof pr.from === "string") break; out.push({ tipo: "elastico", punti: [{ c: T(f).map(r1) }, { j: n.replace(/^hand/, "mano") }] }); break; }
        case "cable": { const n = refNome(pr.to); if (!n) break; out.push({ tipo: "cavo", punti: [{ c: T([pr.x, pr.y]).map(r1) }, { j: n.replace(/^hand/, "mano") }] }); break; }
      }
    } catch (e) { /* attrezzo non convertibile: si ignora */ }
  }
  return out;
}

const RISULTATO = {}, errori = [];
for (const def of B.DEFS) {
  if (def.custom || !def.frames) continue;
  let lays; try { lays = B.layouts(def); } catch (e) { continue; }
  const v0 = lays[0].p.view === "front" ? (def.noFloor ? "top" : "front") : "side";
  const T = trasforma(v0);
  SCAMBIA = v0 === "top" && /pron|quadrup/.test(def.id);
  const fasi = [];
  let maxErr = 0;
  lays.forEach((lay) => {
    const V = {};
    for (const k of Object.keys(lay.J)) { const n = nome(k); if (n && Array.isArray(lay.J[k])) V[n] = T(lay.J[k]); }
    const f = A.fit(V, v0 === "side" ? "side" : "front");
    const p = { pos: V.P.map(r1), a: f.a };
    // evidenziati
    const hl = [];
    const D = SCAMBIA ? "S" : "D", Sx = SCAMBIA ? "D" : "S";
    const HLM = { la: ["anca" + D, "gin" + D], lb: ["anca" + Sx, "gin" + Sx], aa: ["spalla" + D, "gom" + D], ab: ["spalla" + Sx, "gom" + Sx], head: ["cerv"] };
    for (const h of lay.p.hl || []) (HLM[h] || []).forEach((x) => hl.push(x));
    if (hl.length) p.hl = hl;
    // appoggio: a terra se il punto più basso tocca il pavimento
    const S = A.fk(Object.assign({}, p, { terra: false }));
    const q = A.quotaMin(S.J);
    p.terra = Math.abs(q) < 5 || v0 === "top";
    if (v0 === "top") p.terra = true;
    for (const j of ["knee", "ankle", "elb", "wri"]) for (const s of ["D", "S"]) if (V[j + s]) {
      const a = S.J[j + s], b = V[j + s];
      const e = v0 === "side" ? Math.hypot(a[0] - b[0], a[1] - b[1]) : v0 === "front" ? Math.hypot(a[1] - b[1], a[2] - b[2]) : Math.hypot(a[0] - b[0], a[2] - b[2]);
      maxErr = Math.max(maxErr, e);
    }
    fasi.push(p);
  });
  const fr = def.frames;
  const props = (typeof fr[0].props === "function" ? fr[0].props(lays[0].J) : fr[0].props || []);
  const att = attrezzi(props, lays[0].J, T, v0);
  // attrezzi in mano presenti solo nella seconda fase
  if (fr[1]) { const p1 = typeof fr[1].props === "function" ? fr[1].props(lays[1].J) : fr[1].props || []; attrezzi(p1, lays[1].J, T, v0).filter((a) => /manubrio|kettlebell|bilanciere/.test(a.tipo) && !att.some((b) => b.tipo === a.tipo && b.mano === a.mano)).forEach((a) => att.push(a)); }
  // attrezzi dichiarati a mano nel disegno (es. elastico ad anello tra i polsi, che il disegno 2D non può collegare ai giunti)
  (def.avatarAtt || []).forEach((x) => att.push(JSON.parse(JSON.stringify(x))));
  const frecce = [];
  for (const m of fr[1] && (fr[1].move || def.move) || []) { const n = nome(typeof m === "string" ? m : m.j); const s = n && segDi(n); if (s && !frecce.includes(s)) frecce.push(s); }
  const av = { v: 1, vista: v0 === "side" ? { az: 90, el: 0 } : v0 === "front" ? { az: 0, el: 0 } : { az: 0, el: 90 }, fasi };
  if (att.length) av.att = att;
  if (frecce.length) av.frecce = frecce;
  if (fr.length > 1 && (fr[1].ghost != null ? fr[1].ghost : def.ghost === true)) av.fantasma = true;
  RISULTATO[def.id] = av;
  errori.push([maxErr, def.id, v0]);
}
errori.sort((a, b) => b[0] - a[0]);
if (process.argv.includes("-v")) console.log(errori.slice(0, 25).map((e) => e[0].toFixed(1) + " " + e[1] + " " + e[2]).join("\n"));
fs.writeFileSync(path.join(ROOT, "avatar-pose.js"),
  "/* Generato da tools/avatar/converti.js – non modificare a mano.\n   Pose di partenza dell'avatar 3D, ricavate dai disegni originali: id esercizio → { vista, fasi, attrezzi, frecce }. */\n" +
  "window.AVATAR_POSE = " + JSON.stringify(RISULTATO) + ";\n");
console.log("pose avatar convertite:", Object.keys(RISULTATO).length, "– errore medio", (errori.reduce((s, e) => s + e[0], 0) / errori.length).toFixed(2), "px");
