/* FISIOEXERCISE – avatar 3D modificabile (scheletro a giunti proiettato in SVG, stile "da scheda").
   Funziona nel browser (window.AVATAR) e in Node (require) per la conversione delle pose esistenti.

   Sistema di riferimento (mondo): X = avanti del paziente in posizione anatomica, Y = in alto, Z = destra del paziente.
   Pavimento: piano Y = 0. Unità = pixel dei disegni esistenti (statura circa 170).

   Catena: bacino (orientamento nello spazio) → rachide lombare → rachide toracico (cingolo scapolare) → capo;
   bacino → anche → ginocchia → caviglie; torace → clavicole (cingolo) → spalle → gomiti → polsi.
   Bacino e cingolo scapolare sono quindi svincolati: la rotazione del lombare + toracico è la torsione
   "a vite" del cingolo sul bacino nel piano trasverso.

   Angoli in gradi, convenzioni cliniche (0 = posizione anatomica, avambraccio in posizione neutra), sequenze di rotazione
   flessione → abduzione → rotazione assiale come nelle raccomandazioni ISB (Wu G et al., J Biomech 2002;35:543-8 e 2005;38:981-92):
     bac  [inclinazione avanti +, inclinazione laterale dx +, rotazione verso dx +]  (rispetto al mondo)
     lomb, tor, cerv [flessione +, inclinazione laterale dx +, rotazione dx +]        (rispetto al segmento sotto)
     cingD/S [elevazione +, protrazione +]
     ancaD/S, spallaD/S [flessione +, abduzione +, rotazione interna +]
     ginD/S [flessione +], gomD/S [flessione +, pronazione + / supinazione −]
     cavD/S [flessione dorsale +, inversione +], polsoD/S [flessione palmare +, deviazione radiale +] */
(function (root) {
"use strict";

/* ---------- algebra 3D (matrici 3x3 riga per riga) ---------- */
const RAD = Math.PI / 180;
const Rx = (d) => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const Ry = (d) => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const Rz = (d) => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
function mul(A, B) {
  const o = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  return o;
}
const mm = (...ms) => ms.reduce(mul);
const mv = (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
const tr = (A) => [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cols = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
const at = (F, p, v) => add(p, mv(F, v)); // punto p + vettore v espresso nel sistema F
const clampU = (x) => Math.max(-1, Math.min(1, x));
const deg = (r) => r / RAD;
// R = Rz(a)·Rx(b)·Ry(c) → [a,b,c] (con b = ±90°: c = 0)
function eulZXY(R) {
  if (Math.abs(R[7]) > 0.9999) return [deg(Math.atan2(R[3], R[0])), R[7] > 0 ? 90 : -90, 0];
  return [deg(Math.atan2(-R[1], R[4])), deg(Math.asin(clampU(R[7]))), deg(Math.atan2(-R[6], R[8]))];
}
// R = Ry(c)·Rx(b)·Rz(a) → [a,b,c] (con b = ±90°: a = 0)
function eulYXZ(R) {
  if (Math.abs(R[5]) > 0.9999) return [0, R[5] < 0 ? 90 : -90, deg(Math.atan2(-R[6], R[0]))];
  return [deg(Math.atan2(R[3], R[4])), deg(Math.asin(clampU(-R[5]))), deg(Math.atan2(R[2], R[8]))];
}
// orientamento del corpo nello spazio: prima inclinazione avanti/indietro, poi laterale (o rotolamento sul fianco), poi rotazione orizzontale
const matBac = (b) => mm(Ry(-b[2]), Rx(b[1]), Rz(-b[0]));
const angBac = (R) => { const e = eulYXZ(R); return [-e[0], e[1], -e[2]]; };

/* ---------- modello ---------- */
const L = { trunk: 54, neck: 9, head: 10, ua: 30, fa: 26, hand: 8, th: 43, sh: 41, hip: 9, clav: 16 };
// articolazioni modificabili: chiave, nome, gradi di libertà [etichetta, min, max]
const GIUNTI = [
  { k: "corpo", nome: "Posizione del corpo", pos: true },
  { k: "bac", nome: "Bacino (orientamento del corpo)", g: [["Inclinazione avanti (+) / indietro (−) · prono 90, supino −90", -180, 180], ["Inclinazione laterale / sul fianco dx (+) / sx (−)", -180, 180], ["Rotazione nel piano orizzontale dx (+) / sx (−)", -180, 180]] },
  { k: "lomb", nome: "Rachide lombare", g: [["Flessione (+) / estensione (−)", -40, 70], ["Inclinazione laterale dx (+) / sx (−)", -40, 40], ["Rotazione dx (+) / sx (−)", -25, 25]] },
  { k: "tor", nome: "Rachide toracico e cingolo scapolare", g: [["Flessione (+) / estensione (−)", -40, 60], ["Inclinazione laterale dx (+) / sx (−)", -40, 40], ["Rotazione dx (+) / sx (−)", -60, 60]] },
  { k: "cerv", nome: "Capo e rachide cervicale", g: [["Flessione (+) / estensione (−)", -75, 60], ["Inclinazione laterale dx (+) / sx (−)", -50, 50], ["Rotazione dx (+) / sx (−)", -85, 85]] },
  { k: "cing", nome: "Scapola (cingolo)", lat: true, g: [["Elevazione (+) / depressione (−)", -15, 40], ["Protrazione (+) / retrazione (−)", -25, 30]] },
  { k: "spalla", nome: "Spalla", lat: true, g: [["Flessione (+) / estensione (−)", -70, 180], ["Abduzione (+) / adduzione (−)", -45, 180], ["Rotazione interna (+) / esterna (−)", -100, 100]] },
  { k: "gom", nome: "Gomito e avambraccio", lat: true, g: [["Flessione", -5, 150], ["Pronazione (+) / supinazione (−)", -90, 90]] },
  { k: "polso", nome: "Polso", lat: true, g: [["Flessione palmare (+) / dorsale (−)", -80, 85], ["Deviazione radiale (+) / ulnare (−)", -35, 25]] },
  { k: "anca", nome: "Anca", lat: true, g: [["Flessione (+) / estensione (−)", -40, 140], ["Abduzione (+) / adduzione (−)", -40, 90], ["Rotazione interna (+) / esterna (−)", -70, 70]] },
  { k: "gin", nome: "Ginocchio", lat: true, g: [["Flessione", -5, 155]] },
  { k: "cav", nome: "Caviglia e piede", lat: true, g: [["Flessione dorsale (+) / plantare (−)", -60, 45], ["Inversione (+) / eversione (−)", -35, 25]] },
];
const NG = {}; GIUNTI.forEach((g) => (NG[g.k] = g.g ? g.g.length : 0));
const LATI = { D: 1, S: -1 };
function ang(p, k) { const a = p.a && p.a[k]; const n = NG[k.replace(/[DS]$/, "")]; const o = []; for (let i = 0; i < n; i++) o.push((a && +a[i]) || 0); return o; }

/* cinematica diretta: restituisce punti 3D (J) e sistemi di riferimento (F) */
function fk(p) {
  const J = {}, F = {};
  const pos = p.pos || [0, 95, 0];
  const b = ang(p, "bac");
  F.bac = matBac(b);
  const sp = (k) => { const a = ang(p, k); return mm(Rz(-a[0]), Rx(a[1]), Ry(-a[2])); };
  F.lomb = mul(F.bac, sp("lomb"));
  F.tor = mul(F.lomb, sp("tor"));
  F.cerv = mul(F.tor, sp("cerv"));
  J.P = pos.slice();
  J.mid = at(F.lomb, J.P, [0, L.trunk / 2, 0]);
  J.chest = at(F.tor, J.mid, [0, L.trunk / 2, 0]);
  J.neck = at(F.cerv, J.chest, [0, L.neck, 0]);
  J.head = at(F.cerv, J.neck, [0, L.head, 0]);
  J.headTop = at(F.cerv, J.head, [0, L.head, 0]);
  for (const S of ["D", "S"]) {
    const s = LATI[S];
    // arto inferiore
    const ha = ang(p, "anca" + S), kn = ang(p, "gin" + S)[0], ca = ang(p, "cav" + S);
    J["hip" + S] = at(F.bac, J.P, [0, 0, s * L.hip]);
    F["th" + S] = mm(F.bac, Rz(ha[0]), Rx(-s * ha[1]), Ry(s * ha[2]));
    J["knee" + S] = at(F["th" + S], J["hip" + S], [0, -L.th, 0]);
    F["sh" + S] = mul(F["th" + S], Rz(-kn));
    J["ankle" + S] = at(F["sh" + S], J["knee" + S], [0, -L.sh, 0]);
    F["ft" + S] = mm(F["sh" + S], Rz(ca[0]), Rx(s * ca[1]));
    J["heel" + S] = at(F["ft" + S], J["ankle" + S], [-5, -5, 0]);
    J["toe" + S] = at(F["ft" + S], J["ankle" + S], [15, -4, 0]);
    // cingolo scapolare e arto superiore
    const cg = ang(p, "cing" + S), sa = ang(p, "spalla" + S), go = ang(p, "gom" + S), po = ang(p, "polso" + S);
    F["cing" + S] = mm(F.tor, Ry(s * cg[1]), Rx(-s * cg[0]));
    J["sho" + S] = at(F["cing" + S], J.chest, [0, -1.5, s * L.clav]);
    F["ua" + S] = mm(F.tor, Rz(sa[0]), Rx(-s * sa[1]), Ry(s * sa[2]));
    J["elb" + S] = at(F["ua" + S], J["sho" + S], [0, -L.ua, 0]);
    F["fa" + S] = mul(F["ua" + S], Rz(go[0]));
    J["wri" + S] = at(F["fa" + S], J["elb" + S], [0, -L.fa, 0]);
    // palmo: Ry porta dalla posizione neutra (pollice avanti) a prono/supina; flessione verso il palmo
    F["hd" + S] = mm(F["fa" + S], Ry(s * (go[1] + 90)), Rz(po[0]), Rx(-s * po[1]));
    J["hand" + S] = at(F["hd" + S], J["wri" + S], [0, -L.hand * 0.6, 0]);
    J["fing" + S] = at(F["hd" + S], J["wri" + S], [0, -L.hand, 0]);
  }
  return { J, F };
}
// punti che possono toccare terra, con il loro "spessore"
const CONTATTI = [["heel", 2], ["toe", 2], ["knee", 5.5], ["fing", 3], ["elb", 4.5], ["P", 10], ["mid", 10], ["chest", 10], ["head", 9.6], ["ankle", 4], ["wri", 3]];
function quotaMin(J) {
  let m = Infinity;
  for (const [k, r] of CONTATTI) for (const key of [k, k + "D", k + "S"]) if (J[key]) m = Math.min(m, J[key][1] - r);
  return m;
}
// posa completa: cinematica + appoggio automatico a terra
function solve(p) {
  const r = fk(p);
  if (p.terra !== false) {
    const dy = -quotaMin(r.J);
    for (const k in r.J) r.J[k][1] += dy;
  }
  return r;
}

/* ---------- camera (proiezione ortografica) ---------- */
// az = 0 di fronte al paziente, 90 dal lato destro (figura rivolta verso destra), 180 da dietro, 270 dal lato sinistro; el = 90 dall'alto
function camera(v) {
  const az = ((v && v.az) || 0) * RAD, el = ((v && v.el) || 0) * RAD;
  const c = [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
  const r = [Math.sin(az), 0, -Math.cos(az)];
  const u = cross(c, r);
  return { c, r, u, az: (v && v.az) || 0, el: (v && v.el) || 0, p: (q) => [dot(q, r), -dot(q, u), dot(q, c)], d: (q) => [dot(q, r), -dot(q, u)] };
}
const VISTE = [
  { k: "front", nome: "Frontale", az: 0, el: 0 }, { k: "back", nome: "Posteriore", az: 180, el: 0 },
  { k: "dx", nome: "Laterale dx", az: 90, el: 0 }, { k: "sx", nome: "Laterale sx", az: 270, el: 0 },
  { k: "top", nome: "Dall'alto", az: 0, el: 90 }, { k: "34", nome: "Tre quarti", az: 50, el: 18 },
];

/* ---------- stile (identico alle illustrazioni approvate) ---------- */
const BG = "#F2F6F5", FLOORC = "#B9CBC6", OUT = "#1E2826", ARROW = "#E0703A";
const SKIN = { near: "#F2C8A2", far: "#D9A982" }, SHIRT = { near: "#2F6F64", far: "#5E8F86" },
  SHORTS = { near: "#45525E", far: "#7D8892" }, SHOE = { near: "#2B3130", far: "#5D6463" }, HAIR = "#5A3E2B";
const HL = { near: "#E8743B", far: "#F0A57C" };
const EQ = "#34413F", EQL = "#6E7F7B", WOOD = "#C9B79C", BALL = "#8FB8DE", BAND = "#C2477A";
const f1 = (n) => Math.round(n * 10) / 10;
const pt = (p) => `${f1(p[0])},${f1(p[1])}`;
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

function cap(a, b, r1, r2, fill, seg) { return { t: "cap", a, b, r1, r2, fill, seg }; }
function circ(c, r, fill, seg) { return { t: "c", c, r, fill, seg }; }
function poly(pts, fill, seg) { return { t: "poly", pts, fill, seg }; }
function shapeSvg(sh, stroke) {
  const st = stroke ? ` stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"` : sh.seg ? ` data-seg="${sh.seg}"` : "";
  if (sh.t === "c") return `<circle cx="${f1(sh.c[0])}" cy="${f1(sh.c[1])}" r="${f1(sh.r)}" fill="${sh.fill}"${st}/>`;
  if (sh.t === "poly") return `<path d="M${sh.pts.map(pt).join(" L")} Z" fill="${sh.fill}"${st}/>`;
  const dx = sh.b[0] - sh.a[0], dy = sh.b[1] - sh.a[1], l = Math.hypot(dx, dy);
  if (l < 0.5) return shapeSvg(circ(sh.a, Math.max(sh.r1, sh.r2), sh.fill, sh.seg), stroke);
  const nx = -dy / l, ny = dx / l;
  const p1 = [sh.a[0] + nx * sh.r1, sh.a[1] + ny * sh.r1], p2 = [sh.b[0] + nx * sh.r2, sh.b[1] + ny * sh.r2];
  const p3 = [sh.b[0] - nx * sh.r2, sh.b[1] - ny * sh.r2], p4 = [sh.a[0] - nx * sh.r1, sh.a[1] - ny * sh.r1];
  return `<path d="M${pt(p1)} L${pt(p2)} A${f1(sh.r2)} ${f1(sh.r2)} 0 0 0 ${pt(p3)} L${pt(p4)} A${f1(sh.r1)} ${f1(sh.r1)} 0 0 0 ${pt(p1)} Z" fill="${sh.fill}"${st}/>`;
}
// contorno unico per un pezzo del corpo: prima tutti i contorni, poi i riempimenti
function part(shapes) { return shapes.map((x) => shapeSvg(x, true)).join("") + shapes.map((x) => shapeSvg(x, false)).join(""); }

// ellisse 3D (centro c, semiassi vettoriali A e B) proiettata come poligono
function ellisse(cam, c, A, B, fill, seg, n) {
  const pts = []; n = n || 20;
  for (let i = 0; i < n; i++) { const t = (i / n) * 2 * Math.PI; pts.push(cam.d(add(c, add(scl(A, Math.cos(t)), scl(B, Math.sin(t)))))); }
  return poly(pts, fill, seg);
}
/* tubo a sezione ellittica lungo una linea 3D (tronco, pantaloncini): sagoma + sezioni */
function tubo(cam, centri, frames, lat, ap, fill, seg) {
  const out = [], sx = [], dx = [];
  const P2 = centri.map(cam.d);
  for (let i = 0; i < centri.length; i++) {
    const F = frames[i];
    const zs = cam.d(mv(F, [0, 0, 1])), xs = cam.d(mv(F, [1, 0, 0])), ys = cam.d(mv(F, [0, 1, 0]));
    let ax = i < centri.length - 1 ? [P2[i + 1][0] - P2[i][0], P2[i + 1][1] - P2[i][1]] : [P2[i][0] - P2[i - 1][0], P2[i][1] - P2[i - 1][1]];
    let la = Math.hypot(ax[0], ax[1]);
    if (la < 1e-3) { ax = ys; la = Math.hypot(ax[0], ax[1]) || 1; }
    const n = [-ax[1] / la, ax[0] / la];
    const w = Math.hypot(lat[i] * (zs[0] * n[0] + zs[1] * n[1]), ap[i] * (xs[0] * n[0] + xs[1] * n[1]));
    sx.push([P2[i][0] + n[0] * w, P2[i][1] + n[1] * w]); dx.push([P2[i][0] - n[0] * w, P2[i][1] - n[1] * w]);
  }
  out.push(poly(sx.concat(dx.reverse()), fill, seg));
  // sezioni: chiudono le estremità e riempiono la sagoma quando il tronco è visto di scorcio
  for (let i = 0; i < centri.length; i += 2) out.push(ellisse(cam, centri[i], scl(mv(frames[i], [0, 0, 1]), lat[i]), scl(mv(frames[i], [1, 0, 0]), ap[i]), fill, seg));
  out.push(ellisse(cam, centri[centri.length - 1], scl(mv(frames[centri.length - 1], [0, 0, 1]), lat[lat.length - 1]), scl(mv(frames[frames.length - 1], [1, 0, 0]), ap[ap.length - 1]), fill, seg));
  return out;
}
function bez(a, m, b, t) { const c = sub(scl(m, 2), scl(add(a, b), 0.5)); return add(add(scl(a, (1 - t) * (1 - t)), scl(c, 2 * (1 - t) * t)), scl(b, t * t)); }

/* ---------- parti del corpo ---------- */
function partiCorpo(S, cam, p, opt) {
  const { J, F } = S;
  const hl = new Set(p.hl || []);
  const P = (k) => cam.d(J[k]);
  const depth = (...ks) => ks.reduce((s, k) => s + cam.p(J[k])[2], 0) / ks.length;
  const parti = [];
  const dT = depth("P", "mid", "chest");
  const tono = (d) => (d < dT - 6 ? "far" : "near");
  // tronco
  {
    const N = 10, cen = [], fr = [], lat = [], ap = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N; const Fi = t < 0.5 ? F.lomb : F.tor;
      const c = bez(J.P, J.mid, J.chest, t);
      cen.push(add(c, mv(Fi, [1.3 * Math.exp(-Math.pow((t - 0.75) / 0.2, 2)), 0, 0]))); fr.push(Fi);
      lat.push(11.5 + 5 * t * t * t); ap.push(8.4 + 1.8 * Math.exp(-Math.pow((t - 0.75) / 0.22, 2)) - 0.8 * Math.exp(-Math.pow((t - 0.35) / 0.12, 2)));
    }
    let sh = tubo(cam, cen, fr, lat, ap, SHIRT.near, "tor");
    // fascia lombare selezionabile: ridisegno la metà bassa
    sh = sh.concat(tubo(cam, cen.slice(0, N / 2 + 1), fr.slice(0, N / 2 + 1), lat.slice(0, N / 2 + 1), ap.slice(0, N / 2 + 1), SHIRT.near, "lomb"));
    // pantaloncini (bacino)
    const pc = [-3, 2, 6, 10].map((y) => at(F.bac, J.P, [0, y, 0]));
    sh = sh.concat(tubo(cam, pc, pc.map(() => F.bac), [12.6, 12.8, 12.6, 12.2], [10, 10, 9.6, 9.2], SHORTS.near, "bac"));
    parti.push({ d: dT, svg: part(sh), k: "tronco" });
  }
  // capo e collo
  parti.push({ d: depth("neck", "head") + 0.3, svg: testa(J, F, cam, hl), k: "capo" });
  for (const L of ["D", "S"]) {
    // gamba
    const dg = depth("hip" + L, "knee" + L, "ankle" + L) - 0.5, tg = tono(dg);
    const H = P("hip" + L), K = P("knee" + L), A = P("ankle" + L);
    const skT = hl.has("anca" + L) ? HL[tg] : SKIN[tg], skG = hl.has("gin" + L) ? HL[tg] : SKIN[tg];
    const calf = lerp(K, A, 0.3);
    const g = [cap(H, K, 7, 4.9, skT, "anca" + L), cap(K, calf, 4.9, 4.7, skG, "gin" + L), cap(calf, A, 4.7, 3.3, skG, "gin" + L)];
    const he = P("heel" + L), to = P("toe" + L), shoe = hl.has("cav" + L) ? HL[tg] : SHOE[tg];
    const Ff = F["ft" + L], fx = mv(Ff, [1, 0, 0]), fz = mv(Ff, [0, 0, 1]);
    const suola = [-6.2, -3.6].map((y) => ellisse(cam, at(Ff, J["ankle" + L], [5, y, 0]), scl(fx, 10.5), scl(fz, 3.6), shoe, "cav" + L, 16));
    g.push(poly([lerp(A, he, 0.15), he, to, lerp(A, to, 0.35)], shoe, "cav" + L), cap(he, to, 2.6, 2.4, shoe, "cav" + L), circ(A, 3.4, shoe, "cav" + L), ...suola);
    g.push(circ(H, 7.8, SHORTS[tg], "anca" + L), cap(H, lerp(H, K, 0.42), 7.9, 7.4, SHORTS[tg], "anca" + L));
    parti.push({ d: dg, svg: part(g), k: "gamba" + L });
    // braccio
    const db = depth("sho" + L, "elb" + L, "wri" + L) + 0.5, tb = tono(db);
    const Sh = P("sho" + L), E = P("elb" + L), Wr = P("wri" + L), Fi = P("fing" + L);
    const skA = hl.has("spalla" + L) ? HL[tb] : SKIN[tb], skF = hl.has("gom" + L) ? HL[tb] : SKIN[tb], skH = hl.has("polso" + L) ? HL[tb] : SKIN[tb];
    const b = [cap(Sh, E, 4.4, 3.4, skA, "spalla" + L), cap(E, Wr, 3.4, 2.5, skF, "gom" + L), cap(Wr, Fi, 2.9, 2.3, skH, "polso" + L), circ(P("hand" + L), 3.1, skH, "polso" + L)];
    b.push(circ(Sh, 5.4, hl.has("cing" + L) ? HL[tb] : SHIRT[tb], "cing" + L), cap(Sh, lerp(Sh, E, 0.45), 5.2, 4.6, SHIRT[tb], "spalla" + L));
    parti.push({ d: db, svg: part(b), k: "braccio" + L });
  }
  return parti;
}
let clipN = 0;
function testa(J, F, cam, hl) {
  const Fh = F.cerv, h3 = J.head, h = cam.d(h3);
  const fx = mv(Fh, [1, 0, 0]), fy = mv(Fh, [0, 1, 0]), fz = mv(Fh, [0, 0, 1]);
  const vis = (v) => dot(norm(v), cam.c);
  const skin = SKIN.near;
  let o = part([cap(cam.d(J.chest), cam.d(J.neck), 3.6, 3.4, hl.has("cerv") ? HL.near : skin, "cerv")]);
  // naso (si vede di profilo, fuori dal contorno del capo)
  const nose = cam.d(add(h3, add(scl(fx, 11.2), scl(fy, -1))));
  const sh = [circ(h, 9.6, skin, "cerv")];
  if (Math.hypot(nose[0] - h[0], nose[1] - h[1]) > 9.8) {
    sh.push(poly([cam.d(add(h3, add(scl(fx, 8.4), scl(fy, 3)))), nose, cam.d(add(h3, add(scl(fx, 8.8), scl(fy, -3))))], skin, "cerv"));
  }
  const chin = add(h3, add(scl(fx, 6.5), scl(fy, -8.4)));
  if (vis(fx) < 0.85) sh.push(cap(cam.d(add(h3, scl(fy, -3))), cam.d(chin), 5, 3, skin, "cerv"));
  o += part(sh);
  // capelli: calotta in alto + nuca (visibile solo quando il capo non è di fronte), ritagliate sul contorno del capo
  const id = "avh" + (++clipN);
  const c1 = cam.d(add(h3, add(scl(fx, -1.5), scl(fy, 12.2))));
  const c2 = cam.d(add(h3, add(scl(fx, -7), scl(fy, 2.5))));
  const r2 = 9.8 * Math.max(0, Math.min(1.6, 1 - vis(fx) * 1.15));
  o += `<clipPath id="${id}"><circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="9.6"/></clipPath><g clip-path="url(#${id})" fill="${HAIR}" data-seg="cerv"><circle cx="${f1(c1[0])}" cy="${f1(c1[1])}" r="10"/>${r2 > 0.5 ? `<circle cx="${f1(c2[0])}" cy="${f1(c2[1])}" r="${f1(r2)}"/>` : ""}</g>`;
  o += `<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="9.6" fill="none" stroke="${OUT}" stroke-width="1.3"/>`;
  // orecchie, occhi, bocca secondo l'orientamento del capo
  for (const s of [1, -1]) {
    const e3 = add(h3, scl(fz, 8.6 * s));
    if (vis(scl(fz, s)) > 0.35 && vis(fx) < 0.75) { const e = cam.d(e3); o += `<ellipse cx="${f1(e[0])}" cy="${f1(e[1])}" rx="1.8" ry="2.6" fill="${SKIN.far}" stroke="${OUT}" stroke-width="0.8"/>`; }
    const ey = add(h3, add(add(scl(fx, 7.6), scl(fy, 1.6)), scl(fz, 3.4 * s)));
    if (vis(sub(ey, h3)) > 0.12) { const e = cam.d(ey); o += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="1.15" fill="${OUT}"/>`; }
  }
  if (vis(fx) > 0.55) {
    const m = add(h3, add(scl(fx, 8.4), scl(fy, -4.6)));
    const a = cam.d(add(m, scl(fz, 2.2))), b = cam.d(add(m, scl(fz, -2.2))), c = cam.d(add(m, scl(fy, -1.2)));
    o += `<path d="M${pt(a)} Q${pt(c)} ${pt(b)}" fill="none" stroke="${OUT}" stroke-width="0.9" stroke-linecap="round"/>`;
  }
  return o;
}

/* ---------- attrezzi ----------
   panca/box/parete/tappetino: { tipo:"box", c:[x,y,z] centro della base, s:[lx,ly,lz] }
   fitball: { tipo:"palla", c:[x,y,z], r }
   manubrio/kettlebell: { tipo, mano:"D"|"S" }   bilanciere / bastone: { tipo } tra le mani
   bilanciere: { tipo, pos: "mani" | "spalle" (dietro, back squat) | "front" (front rack) }
   elastico/cavo: { tipo, punti:[ {c:[x,y,z]} ancoraggio fisso | {j:"manoD"} punto del corpo, … ] } percorso libero
   (vecchio formato { da, a } ancora letto). Box: rot = rotazione attorno alla verticale in gradi. */
// punti del corpo a cui agganciare elastici e cavi: [nome, articolazione, sistema di riferimento, spostamento locale]
const PUNTI_CORPO = [
  ["manoD", "Mano dx", "handD"], ["manoS", "Mano sx", "handS"], ["wriD", "Polso dx", "wriD"], ["wriS", "Polso sx", "wriS"],
  ["elbD", "Gomito dx", "elbD"], ["elbS", "Gomito sx", "elbS"], ["shoD", "Spalla dx", "shoD"], ["shoS", "Spalla sx", "shoS"],
  ["schiena", "Dietro la schiena (dorso)", "chest", "tor", [-11.5, -9, 0]], ["scapolaD", "Dietro la scapola dx", "chest", "tor", [-11.5, -8, 9]], ["scapolaS", "Dietro la scapola sx", "chest", "tor", [-11.5, -8, -9]],
  ["ascellaD", "Sotto l'ascella dx (fianco)", "chest", "tor", [-4, -12, 15.5]], ["ascellaS", "Sotto l'ascella sx (fianco)", "chest", "tor", [-4, -12, -15.5]],
  ["nuca", "Dietro la nuca", "neck", "cerv", [-5, 0, 0]], ["torace", "Davanti al torace", "chest", "tor", [10, -9, 0]],
  ["vita", "Dietro la vita (lombare)", "mid", "lomb", [-10, 0, 0]], ["sacro", "Dietro il bacino (sacro)", "P", "bac", [-10, 3, 0]], ["ventre", "Davanti al bacino", "P", "bac", [10, 4, 0]],
  ["cosciaD", "Coscia dx (sopra il ginocchio, esterno)", "kneeD", "thD", [0, 7, 7]], ["cosciaS", "Coscia sx (sopra il ginocchio, esterno)", "kneeS", "thS", [0, 7, -7]],
  ["kneeD", "Ginocchio dx", "kneeD"], ["kneeS", "Ginocchio sx", "kneeS"],
  ["cavEstD", "Caviglia dx (esterno)", "ankleD", "shD", [0, 3, 5]], ["cavEstS", "Caviglia sx (esterno)", "ankleS", "shS", [0, 3, -5]],
  ["piantaD", "Sotto la pianta del piede dx", "ankleD", "ftD", [5, -8, 0]], ["piantaS", "Sotto la pianta del piede sx", "ankleS", "ftS", [5, -8, 0]],
  ["ankleD", "Caviglia dx", "ankleD"], ["ankleS", "Caviglia sx", "ankleS"], ["toeD", "Punta del piede dx", "toeD"], ["toeS", "Punta del piede sx", "toeS"],
];
// percorsi pronti per l'elastico
const PERCORSI = [
  ["Tra le mani", ["manoD", "manoS"]],
  ["Tra le mani, dietro la schiena", ["manoD", "ascellaD", "scapolaD", "scapolaS", "ascellaS", "manoS"]],
  ["Dietro la nuca, tra le mani", ["manoD", "nuca", "manoS"]],
  ["Da un ancoraggio alla mano dx", ["*", "manoD"]], ["Da un ancoraggio alla mano sx", ["*", "manoS"]],
  ["Da un ancoraggio a entrambe le mani", ["manoD", "*", "manoS"]],
  ["Sotto i piedi, alle mani", ["manoD", "piantaD", "piantaS", "manoS"]],
  ["Mini band sopra le ginocchia", ["cosciaD", "cosciaS"]], ["Mini band alle caviglie", ["cavEstD", "cavEstS"]],
  ["Da un ancoraggio alla caviglia dx", ["*", "ankleD"]], ["Da un ancoraggio al bacino (cintura)", ["*", "ventre"]],
];
const PCORPO = {}; PUNTI_CORPO.forEach((x) => (PCORPO[x[0]] = x));
function puntoCorpo(S, k) {
  const d = PCORPO[k]; if (!d) return S.J[k] || null;
  const base = S.J[d[2]]; if (!base) return null;
  return d[3] ? at(S.F[d[3]], base, d[4]) : base;
}
// percorso di un elastico/cavo come elenco di punti 3D (con indicazione dei punti fissi)
function percorso(a, S) {
  const P = a.punti || [{ c: a.da || [60, 60, 0] }, { j: a.a || "wriD" }];
  return P.map((q) => (q.c ? { p: q.c, fisso: true } : { p: puntoCorpo(S, q.j) })).filter((x) => x.p);
}
const ATTREZZI = [
  { tipo: "panca", nome: "Panca", box: [110, 42, 30] }, { tipo: "step", nome: "Step / box", box: [36, 25, 40] },
  { tipo: "sedia", nome: "Sedia / lettino alto", box: [36, 46, 36] }, { tipo: "parete", nome: "Parete", box: [6, 200, 120] },
  { tipo: "tappetino", nome: "Tappetino", box: [150, 1, 50] }, { tipo: "palla", nome: "Fitball" },
  { tipo: "manubrio", nome: "Manubrio" }, { tipo: "kettlebell", nome: "Kettlebell" }, { tipo: "bilanciere", nome: "Bilanciere" },
  { tipo: "bastone", nome: "Bastone" }, { tipo: "elastico", nome: "Elastico" }, { tipo: "cavo", nome: "Cavo" },
];
const BOX = new Set(["panca", "step", "sedia", "parete", "tappetino", "box"]);
function boxParts(a, cam) {
  const [lx, ly, lz] = a.s, c = a.c, out = [];
  const R = Ry(a.rot || 0);
  const V = (i, j, k) => add(c, mv(R, [(i - 0.5) * lx, j * ly, (k - 0.5) * lz]));
  const facce = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]],
    [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]]], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]]];
  const col = a.tipo === "tappetino" ? "#D9E6E3" : WOOD;
  for (const [n, vs] of facce) {
    const v = dot(mv(R, n), cam.c); if (v <= 0.02) continue;
    const sh = n[1] === 1 ? 1 : 0.86 + 0.1 * v;
    out.push(`<path d="M${vs.map((q) => pt(cam.d(V(...q)))).join(" L")} Z" fill="${col}" stroke="${shade(col, 0.78)}" stroke-width="0.8" stroke-linejoin="round"${sh < 1 ? ` style="filter:brightness(${f1(sh * 100) / 100})"` : ""}/>`);
  }
  return a.tipo === "parete" ? `<g opacity="0.6">${out.join("")}</g>` : out.join("");
}
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => Math.round(x * k)); return "#" + c.map((x) => x.toString(16).padStart(2, "0")).join(""); }
function disco(cam, c, axis, r, fill) { // disco (piastra) di raggio r perpendicolare ad axis
  const a = norm(axis); let u = cross(a, [0, 1, 0]); if (len(u) < 0.1) u = cross(a, [1, 0, 0]); u = norm(u); const w = cross(a, u);
  return shapeSvg(ellisse(cam, c, scl(u, r), scl(w, r), fill), false);
}
function attrezzoSvg(a, S, cam) {
  const J = S.J, F = S.F;
  switch (a.tipo) {
    case "palla": { const c = cam.d(a.c); return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(a.r || 22)}" fill="${BALL}" opacity="0.9"/>`; }
    case "manubrio": {
      const m = a.mano || "D", h = J["hand" + m], ax = mv(F["hd" + m], [1, 0, 0]);
      const e1 = add(h, scl(ax, -9)), e2 = add(h, scl(ax, 9));
      let o = `<line x1="${f1(cam.d(e1)[0])}" y1="${f1(cam.d(e1)[1])}" x2="${f1(cam.d(e2)[0])}" y2="${f1(cam.d(e2)[1])}" stroke="${EQ}" stroke-width="3" stroke-linecap="round"/>`;
      for (const k of [-1, 1]) for (const d of [7, 9.5, 11]) o += disco(cam, add(h, scl(ax, k * d)), ax, 6.5, d === 11 ? EQL : EQ);
      return o;
    }
    case "kettlebell": {
      const m = a.mano || "D", h = cam.d(J["hand" + m]); const s = a.su ? -1 : 1, b = [h[0], h[1] + s * 11];
      return `<path d="M${f1(h[0] - 5)},${f1(h[1] + s * 4)} Q${f1(h[0])},${f1(h[1] - s * 5)} ${f1(h[0] + 5)},${f1(h[1] + s * 4)}" fill="none" stroke="${EQ}" stroke-width="3"/><circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="8.5" fill="${EQ}"/>`;
    }
    case "bilanciere": case "bastone": {
      const a1 = J.handD, a2 = J.handS; let ax = sub(a2, a1); if (len(ax) < 4) ax = mv(F.hdD, [1, 0, 0]); ax = norm(ax);
      let m = scl(add(a1, a2), 0.5), half = Math.max(len(sub(a2, a1)) / 2 + (a.tipo === "bastone" ? 18 : 34), 30);
      if (a.pos === "spalle" || a.pos === "front") { ax = mv(F.tor, [0, 0, -1]); m = at(F.tor, J.chest, a.pos === "spalle" ? [-8, 3, 0] : [10, 1, 0]); half = a.tipo === "bastone" ? 50 : 62; }
      const e1 = cam.d(add(m, scl(ax, -half))), e2 = cam.d(add(m, scl(ax, half)));
      let o = `<line x1="${f1(e1[0])}" y1="${f1(e1[1])}" x2="${f1(e2[0])}" y2="${f1(e2[1])}" stroke="${a.tipo === "bastone" ? "#8C6B3E" : EQ}" stroke-width="3.5" stroke-linecap="round"/>`;
      if (a.tipo === "bilanciere") for (const k of [-1, 1]) for (const d of [-8, -4, 0]) o += disco(cam, add(m, scl(ax, k * (half + d))), ax, 17, d === 0 ? EQL : EQ);
      return o;
    }
    case "elastico": case "cavo": return elementiFune(a, S, cam).map((x) => x.svg).join("");
    default: return BOX.has(a.tipo) ? boxParts(a, cam) : "";
  }
}
// elastico/cavo spezzato in tratti, ognuno con la sua profondità: così può passare dietro la schiena o davanti al corpo
function elementiFune(a, S, cam) {
  const pts = percorso(a, S), out = [];
  const cavo = a.tipo === "cavo", col = cavo ? EQ : BAND, w = cavo ? 1.8 : 2.6;
  const fisso = pts.find((x) => x.fisso);
  if (cavo && fisso) { const f = fisso.p, base = cam.d([f[0], 0, f[2]]), top = cam.d([f[0], Math.max(f[1] + 20, 170), f[2]]);
    out.push({ d: cam.p(f)[2] - 0.5, svg: `<line x1="${f1(base[0])}" y1="${f1(base[1])}" x2="${f1(top[0])}" y2="${f1(top[1])}" stroke="${EQL}" stroke-width="10" opacity="0.6"/>` }); }
  for (let i = 0; i < pts.length - 1; i++) {
    // tratto diviso in pezzi corti: ciascuno è ordinato in profondità rispetto al corpo
    const A = pts[i].p, B = pts[i + 1].p, n = Math.max(1, Math.ceil(len(sub(B, A)) / 7));
    for (let k = 0; k < n; k++) {
      const P1 = lerp(A, B, k / n), P2 = lerp(A, B, (k + 1) / n), a2 = cam.d(P1), b2 = cam.d(P2);
      out.push({ d: (cam.p(P1)[2] + cam.p(P2)[2]) / 2 + 0.3, svg: `<line x1="${f1(a2[0])}" y1="${f1(a2[1])}" x2="${f1(b2[0])}" y2="${f1(b2[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` });
    }
  }
  pts.filter((x) => x.fisso).forEach((x) => { const c = cam.d(x.p);
    out.push({ d: cam.p(x.p)[2] + 0.4, svg: cavo ? `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="4" fill="${EQ}"/>` : `<rect x="${f1(c[0] - 3)}" y="${f1(c[1] - 3)}" width="6" height="6" rx="1" fill="${EQ}"/>` }); });
  return out;
}
const appoggio = (a) => BOX.has(a.tipo) || a.tipo === "palla";
function attrezzoDepth(a, S, cam) {
  const J = S.J;
  if (a.tipo === "manubrio" || a.tipo === "kettlebell") return cam.p(J["hand" + (a.mano || "D")])[2] + 0.2;
  if (a.tipo === "bilanciere" || a.tipo === "bastone") {
    if (a.pos === "spalle") return cam.p(at(S.F.tor, J.chest, [-8, 3, 0]))[2]; if (a.pos === "front") return cam.p(at(S.F.tor, J.chest, [10, 1, 0]))[2] + 0.2;
    return Math.max(cam.p(J.handD)[2], cam.p(J.handS)[2]) + 0.2;
  }
  if (a.tipo === "elastico" || a.tipo === "cavo") return cam.p(J[a.a || "wriD"] || J.wriD)[2] + 0.2;
  return -1e9;
}

/* ---------- frecce di movimento (fase 2) ---------- */
function freccia(a, b, col) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const end = [b[0] - ux * 4, b[1] - uy * 4];
  const h1 = [b[0] - ux * 8 - uy * 5, b[1] - uy * 8 + ux * 5], h2 = [b[0] - ux * 8 + uy * 5, b[1] - uy * 8 - ux * 5];
  return `<path d="M${pt(a)} L${pt(end)}" fill="none" stroke="${col || ARROW}" stroke-width="2.6" stroke-linecap="round"/><path d="M${pt(b)} L${pt(h1)} L${pt(h2)} Z" fill="${col || ARROW}"/>`;
}
// articolazione che si muove per ogni segmento (punto usato per la freccia)
const PUNTO = { corpo: "P", bac: "P", lomb: "mid", tor: "chest", cerv: "head", cing: "sho", spalla: "elb", gom: "wri", polso: "fing", anca: "knee", gin: "ankle", cav: "toe" };
function puntoSeg(k) { const m = k.match(/^(.*?)([DS])?$/); const b = PUNTO[m[1]] || "P"; return /^(P|mid|chest|head)$/.test(b) ? b : b + (m[2] || "D"); }

/* ---------- disegno di una fase ---------- */
function normalizza(av) {
  av = av || {};
  const fasi = (av.fasi && av.fasi.length ? av.fasi : [POSE.inPiedi()]).slice(0, 2);
  return { v: 1, vista: av.vista || { az: 90, el: 0 }, fasi, att: av.att || [], frecce: av.frecce || [], fantasma: !!av.fantasma };
}
function scena(av, i, cam) {
  const S = solve(av.fasi[i]);
  return { S, parti: partiCorpo(S, cam, av.fasi[i]) };
}
function inquadra(av, cam) {
  const pts = [];
  av.fasi.forEach((p) => { const S = solve(p); for (const k in S.J) pts.push(cam.d(S.J[k])); });
  av.att.forEach((a) => {
    if (a.tipo === "palla") { const c = cam.d(a.c), r = a.r || 22; pts.push([c[0] - r, c[1] - r], [c[0] + r, c[1] + r]); }
    else if (BOX.has(a.tipo) && a.tipo !== "parete" && a.tipo !== "tappetino") { const [lx, ly, lz] = a.s; for (const i of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) for (const j of [0, 1]) pts.push(cam.d([a.c[0] + i * lx, a.c[1] + j * ly, a.c[2] + k * lz])); }
    else if (a.tipo === "elastico" || a.tipo === "cavo") (a.punti || [{ c: a.da }]).forEach((q) => q.c && pts.push(cam.d(q.c)));
  });
  let x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
  x0 -= 18; x1 += 18; y0 -= 20; y1 += 12;
  if (Math.abs(cam.el) < 6) y1 = Math.max(y1, cam.d([0, 0, 0])[1] + 8);
  let w = x1 - x0, h = y1 - y0;
  if (w < 150) { x0 -= (150 - w) / 2; w = 150; }
  if (w / h < 1.5) { const nw = h * 1.5; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / 1.5; y0 -= (nh - h) / 2; h = nh; }
  return [Math.round(x0), Math.round(y0), Math.round(w), Math.round(h)];
}
function pavimento(cam, vb) {
  const big = 2000;
  if (Math.abs(cam.el) < 6) { const y = cam.d([0, 0, 0])[1]; return `<rect x="${vb[0] - 50}" y="${f1(y)}" width="${vb[2] + 100}" height="${vb[3] + 400}" fill="${FLOORC}" opacity="0.55"/>`; }
  const q = [[-big, 0, -big], [big, 0, -big], [big, 0, big], [-big, 0, big]].map((p) => cam.d(p));
  return `<path d="M${q.map(pt).join(" L")} Z" fill="${FLOORC}" opacity="${cam.el > 0 ? 0.4 : 0.2}"/>`;
}
/* SVG di una fase. opt: { sel: segmento selezionato (editor), num: numero di fase, vb } */
function svgFase(av0, i, opt) {
  opt = opt || {};
  const av = normalizza(av0);
  const cam = camera(av.vista);
  const vb = opt.vb || inquadra(av, cam);
  const sc = scena(av, i, cam);
  let o = `<rect x="${vb[0] - 50}" y="${vb[1] - 50}" width="${vb[2] + 100}" height="${vb[3] + 100}" fill="${BG}"/>` + pavimento(cam, vb);
  // appoggi (panca, box, parete, fitball) dietro alla figura, dal più lontano
  av.att.filter(appoggio).map((a) => ({ a, d: cam.p(a.c || [0, 0, 0])[2] })).sort((x, y) => x.d - y.d).forEach((x) => (o += attrezzoSvg(x.a, sc.S, cam)));
  if (i > 0 && av.fantasma) {
    const g = scena(av, 0, cam);
    o += `<g opacity="0.14" filter="grayscale(1)">${g.parti.sort((a, b) => a.d - b.d).map((x) => x.svg).join("")}</g>`;
  }
  const items = sc.parti.slice();
  av.att.filter((a) => !appoggio(a)).forEach((a) => {
    if (a.tipo === "elastico" || a.tipo === "cavo") elementiFune(a, sc.S, cam).forEach((x) => items.push(x));
    else items.push({ d: attrezzoDepth(a, sc.S, cam), svg: attrezzoSvg(a, sc.S, cam) });
  });
  if (opt.maniglie) opt.maniglie.forEach((m) => items.push({ d: 1e9, svg: `<rect x="${f1(m.p[0] - 4.5)}" y="${f1(m.p[1] - 4.5)}" width="9" height="9" rx="2" fill="#fff" stroke="#E0703A" stroke-width="2" data-ah="${m.id}" style="cursor:move"/>` }));
  items.sort((a, b) => a.d - b.d).forEach((x) => (o += x.svg));
  if (i > 0 && av.frecce.length) {
    const S0 = solve(av.fasi[0]);
    for (const k of av.frecce) {
      const j = puntoSeg(k); if (!S0.J[j]) continue;
      const a = cam.d(S0.J[j]), b = cam.d(sc.S.J[j]);
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 8) continue;
      o += freccia(lerp(a, b, 0.18), lerp(a, b, 0.89));
    }
  }
  if (opt.anelli) o += anelliSvg(opt.anelli);
  if (opt.sel) {
    const c = sc.S.J[giuntoPerno(opt.sel)];
    if (c) { const q = cam.d(c); o += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="6.5" fill="none" stroke="#E0703A" stroke-width="2.2" stroke-dasharray="3 2" pointer-events="none"/>`; }
  }
  const n = opt.num;
  if (n) { const k = vb[2] / 300, x = vb[0] + 13 * k, y = vb[1] + 13 * k;
    o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(9 * k)}" fill="${OUT}"/><text x="${f1(x)}" y="${f1(y + 4 * k)}" font-family="Public Sans,Segoe UI,Arial,sans-serif" font-size="${f1(11.5 * k)}" font-weight="800" fill="#fff" text-anchor="middle">${n}</text>`; }
  const t = opt.title ? `<title>${String(opt.title).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</title>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" width="${opt.w || 300}" height="${opt.h || 200}" role="img">${t}${o}</svg>`;
}
/* ---------- maniglie di rotazione (editor) ----------
   Per ogni grado di libertà del giunto selezionato: asse di rotazione nel mondo, ricavato numericamente
   (variazione di 1° dell'angolo → rotazione del segmento distale), e anello perpendicolare all'asse. */
const COL_ASSI = ["#D64545", "#2E9B5B", "#3B6FD6"];
const FRAME_DOF = { bac: ["bac"], lomb: ["lomb"], tor: ["tor"], cerv: ["cerv"], cing: ["cing"], spalla: ["ua"], gom: ["fa", "hd"], polso: ["hd"], anca: ["th"], gin: ["sh"], cav: ["ft"] };
function conAngolo(p, key, i, v) { const q = clone(p); q.a = q.a || {}; const a = ang(q, key); a[i] = v; q.a[key] = a; return q; }
function anelli(av0, f, key, cam) {
  const av = normalizza(av0); cam = cam || camera(av.vista);
  const m = key.match(/^(.*?)([DS])?$/), base = m[1], lato = m[2] || "";
  const fr = FRAME_DOF[base]; if (!fr) return [];
  const p = av.fasi[f]; const S0 = solve(p); const pivot = S0.J[giuntoPerno(key)];
  const n = NG[base], out = [];
  for (let i = 0; i < n; i++) {
    const fk1 = fk(conAngolo(p, key, i, ang(p, key)[i] + 1));
    const nm = (fr[i] || fr[0]) + lato;
    const R = mul(fk1.F[nm], tr(fk(p).F[nm]));
    let ax = [R[7] - R[5], R[2] - R[6], R[3] - R[1]]; if (len(ax) < 1e-6) continue; ax = norm(ax);
    let u = cross(ax, [0, 1, 0]); if (len(u) < 0.2) u = cross(ax, [1, 0, 0]); u = norm(u); const w = cross(ax, u);
    const r = 15 + i * 6.5, pts3 = [], pts = [], tan = [];
    for (let k = 0; k < 48; k++) {
      const t = (k / 48) * 2 * Math.PI, rv = add(scl(u, r * Math.cos(t)), scl(w, r * Math.sin(t)));
      pts3.push(add(pivot, rv)); pts.push(cam.d(add(pivot, rv)));
      const tv = cross(ax, rv); tan.push([dot(tv, cam.r), -dot(tv, cam.u)]);
    }
    out.push({ i, ax, pivot, r, pts, tan, col: COL_ASSI[i] });
  }
  return out;
}
function anelliSvg(rings) {
  let o = "";
  for (const g of rings) {
    const d = "M" + g.pts.map(pt).join(" L") + " Z";
    o += `<path d="${d}" fill="none" stroke="#fff" stroke-width="4.2" opacity="0.8" pointer-events="none"/><path d="${d}" fill="none" stroke="${g.col}" stroke-width="2.2"/>`;
    // freccia nel verso positivo, dove l'anello si vede meglio
    let best = 0; g.tan.forEach((t, k) => { if (Math.hypot(t[0], t[1]) > Math.hypot(g.tan[best][0], g.tan[best][1])) best = k; });
    const t = g.tan[best], l = Math.hypot(t[0], t[1]) || 1, ux = t[0] / l, uy = t[1] / l, c = g.pts[best];
    o += `<path d="M${pt([c[0] + ux * 5, c[1] + uy * 5])} L${pt([c[0] - ux * 2 - uy * 3.6, c[1] - uy * 2 + ux * 3.6])} L${pt([c[0] - ux * 2 + uy * 3.6, c[1] - uy * 2 - ux * 3.6])} Z" fill="${g.col}" stroke="#fff" stroke-width="0.8"/>`;
    o += `<path d="${d}" fill="none" stroke="transparent" stroke-width="11" data-ring="${g.i}" style="cursor:grab"/>`;
  }
  return o;
}
// perno dell'articolazione selezionata (dove si disegna il cerchio nell'editor)
const PERNO = { lomb: "P", tor: "mid", cerv: "chest", cing: "sho", spalla: "sho", gom: "elb", polso: "wri", anca: "hip", gin: "knee", cav: "ankle" };
function giuntoPerno(k) { const m = k.match(/^(.*?)([DS])?$/); const b = PERNO[m[1]]; if (!b) return "P"; return /^(P|mid|chest)$/.test(b) ? b : b + (m[2] || "D"); }
function vbDi(av0) { const av = normalizza(av0); return inquadra(av, camera(av.vista)); }
function svgTutte(av0, title) {
  const av = normalizza(av0); const cam = camera(av.vista); const vb = inquadra(av, cam);
  return av.fasi.map((_, i) => svgFase(av, i, { vb, num: av.fasi.length > 1 ? i + 1 : 0, title: title ? title + (av.fasi.length > 1 ? (i ? " – posizione finale" : " – posizione iniziale") : "") : "" }));
}
const dataUri = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

/* ---------- pose di partenza ---------- */
const P0 = (a, extra) => Object.assign({ pos: [0, 95, 0], terra: true, a: Object.assign({ spallaD: [0, 6, 0], spallaS: [0, 6, 0], gomD: [8, 0], gomS: [8, 0] }, a) }, extra || {});
const POSE = {
  inPiedi: () => P0({}),
  squat: () => P0({ bac: [38, 0, 0], lomb: [-6, 0, 0], tor: [0, 0, 0], cerv: [-20, 0, 0], ancaD: [100, 12, -10], ancaS: [100, 12, -10], ginD: [105], ginS: [105], cavD: [28, 0], cavS: [28, 0], spallaD: [85, 5, 0], spallaS: [85, 5, 0], gomD: [10, 0], gomS: [10, 0] }),
  affondo: () => P0({ ancaD: [85, 0, 0], ginD: [90], cavD: [8, 0], ancaS: [-15, 0, 0], ginS: [95], cavS: [-35, 0] }),
  hinge: () => P0({ bac: [65, 0, 0], cerv: [-35, 0, 0], ancaD: [65, 4, 0], ancaS: [65, 4, 0], ginD: [18], ginS: [18], cavD: [12, 0], cavS: [12, 0], spallaD: [62, 0, 0], spallaS: [62, 0, 0], gomD: [0, 0], gomS: [0, 0] }),
  seduto: () => P0({ ancaD: [90, 4, 0], ancaS: [90, 4, 0], ginD: [90], ginS: [90], spallaD: [10, 6, 0], spallaS: [10, 6, 0], gomD: [70, 0], gomS: [70, 0] }),
  supino: () => P0({ bac: [-90, 0, 0], spallaD: [0, 10, 0], spallaS: [0, 10, 0], gomD: [0, 0], gomS: [0, 0], cavD: [-25, 0], cavS: [-25, 0] }),
  supinoFlesso: () => P0({ bac: [-90, 0, 0], ancaD: [50, 0, 0], ancaS: [50, 0, 0], ginD: [95], ginS: [95], cavD: [0, 0], cavS: [0, 0], spallaD: [0, 10, 0], spallaS: [0, 10, 0], gomD: [0, 0], gomS: [0, 0] }),
  prono: () => P0({ bac: [90, 0, 0], cerv: [0, 0, 0], spallaD: [0, 10, 0], spallaS: [0, 10, 0], gomD: [0, 0], gomS: [0, 0], cavD: [-40, 0], cavS: [-40, 0] }),
  quadrupedia: () => P0({ bac: [90, 0, 0], cerv: [-10, 0, 0], ancaD: [90, 0, 0], ancaS: [90, 0, 0], ginD: [90], ginS: [90], cavD: [-40, 0], cavS: [-40, 0], spallaD: [90, 0, 0], spallaS: [90, 0, 0], gomD: [0, 0], gomS: [0, 0], polsoD: [-80, 0], polsoS: [-80, 0] }),
  plank: () => P0({ bac: [75, 0, 0], cerv: [-10, 0, 0], spallaD: [90, 0, 0], spallaS: [90, 0, 0], gomD: [90, 0], gomS: [90, 0], cavD: [10, 0], cavS: [10, 0] }),
  laterale: () => P0({ bac: [0, 90, 0], ancaD: [25, 0, 0], ancaS: [25, 0, 0], ginD: [40], ginS: [40], spallaS: [90, 0, 0], spallaD: [0, 0, 0], gomS: [0, 0], gomD: [30, 0] }),
  ginocchio: () => P0({ ginD: [90], ginS: [90], cavD: [-40, 0], cavS: [-40, 0] }),
};
const NOMI_POSE = { inPiedi: "In piedi", squat: "Squat", affondo: "Affondo", hinge: "Hip hinge", seduto: "Seduto", supino: "Supino", supinoFlesso: "Supino a ginocchia flesse", prono: "Prono", quadrupedia: "Quadrupedia", plank: "Plank", laterale: "Decubito laterale", ginocchio: "In ginocchio" };

/* ---------- strumenti di modifica ---------- */
const clone = (o) => JSON.parse(JSON.stringify(o));
// scambia destra e sinistra (e inverte inclinazioni/rotazioni del tronco)
function specchia(p) {
  const q = clone(p); const a = q.a || {}; const n = {};
  for (const k in a) {
    const m = k.match(/^(.*?)([DS])$/);
    if (m) n[m[1] + (m[2] === "D" ? "S" : "D")] = a[k].slice();
    else { n[k] = a[k].slice(); if (n[k].length === 3) { n[k][1] = -n[k][1]; n[k][2] = -n[k][2]; } }
  }
  q.a = n; if (q.pos) q.pos[2] = -q.pos[2];
  q.hl = (q.hl || []).map((k) => k.replace(/([DS])$/, (x) => (x === "D" ? "S" : "D")));
  return q;
}
// cambia l'orientamento del bacino tenendo cosce (e piedi) fermi nello spazio: ricalcola le anche
function bacinoGambeFerme(p, nuovo) {
  const q = clone(p); q.a = q.a || {};
  const S0 = fk(p);
  q.a.bac = nuovo.slice();
  const Fb = matBac(q.a.bac);
  for (const S of ["D", "S"]) {
    const s = LATI[S];
    const R = mul(tr(Fb), S0.F["th" + S]); // Rz(fl)·Rx(-s·abd)·Ry(s·rot)
    const e = eulZXY(R);
    q.a["anca" + S] = [e[0], -s * e[1], s * e[2]].map((x) => Math.round(x * 10) / 10);
  }
  // mantiene fermo il punto medio delle caviglie (se non c'è appoggio automatico)
  const S1 = fk(q); const m0 = scl(add(S0.J.ankleD, S0.J.ankleS), 0.5), m1 = scl(add(S1.J.ankleD, S1.J.ankleS), 0.5);
  q.pos = add(q.pos || [0, 95, 0], sub(m0, m1)).map((x) => Math.round(x * 10) / 10);
  return q;
}
/* torsione "a vite": il cingolo scapolare ruota sul bacino nel piano trasverso.
   v = gradi totali di torsione; il bacino ruota di −v/2 e il cingolo di +v/2 nello spazio,
   la rotazione intervertebrale si distribuisce circa 20% lombare e 80% toracico: in vivo ~1° per livello lombare
   (Fujii R et al., Eur Spine J 2007;16:1867-74) contro ~30° complessivi T1-T12 (Fujimori T et al., Spine 2012;37:E1318-28). */
function vite(p, v, gambeFerme) {
  const a = (p.a = p.a || {});
  const lomb = ang(p, "lomb"), tor = ang(p, "tor");
  const d = v - (p.vite || 0);
  // il bacino ruota attorno al proprio asse longitudinale di −d/2 (qualunque sia la posizione del corpo)
  const nb = angBac(mul(matBac(ang(p, "bac")), Ry(d / 2))).map((x) => Math.round(x * 10) / 10);
  const q = gambeFerme ? bacinoGambeFerme(p, nb) : Object.assign(clone(p), { a: Object.assign(clone(a), { bac: nb }) });
  q.a.lomb = [lomb[0], lomb[1], Math.round((lomb[2] + d * 0.2) * 10) / 10];
  q.a.tor = [tor[0], tor[1], Math.round((tor[2] + d * 0.8) * 10) / 10];
  q.vite = v;
  return q;
}

/* ---------- conversione dai disegni 2D (strumenti/illustrazioni) ----------
   V: punti 3D delle articolazioni ricavati dal disegno; restituisce gli angoli del modello. */
function fit(V, vista) {
  const a = {};
  const piano = vista === "side" ? [0, 0, 1] : null;
  const frame = (up, latRef) => { const y = norm(up); let z = sub(latRef, scl(y, dot(latRef, y))); if (len(z) < 1e-3) z = [0, 0, 1]; z = norm(z); return cols(cross(y, z), y, z); };
  const latH = piano || norm(sub(V.hipD, V.hipS)), latS = piano || norm(sub(V.shoD, V.shoS));
  const Fb = frame(sub(V.mid, V.P), len(latH) ? latH : [0, 0, 1]);
  a.bac = angBac(Fb);
  const Ft = frame(sub(V.chest, V.mid), len(latS) ? latS : [0, 0, 1]);
  const et = eulZXY(mul(tr(Fb), Ft)); a.tor = [-et[0], et[1], -et[2]]; a.lomb = [0, 0, 0];
  const Fh = frame(sub(V.head, V.chest), mv(Ft, [0, 0, 1]));
  const eh = eulZXY(mul(tr(Ft), Fh)); a.cerv = [-eh[0], eh[1], -eh[2]];
  const r = (x) => Math.round(x);
  const limb = (Fp, j0, j1, j2, s, avanti) => {
    const q1 = norm(mv(tr(Fp), sub(V[j1], V[j0]))), q2 = norm(mv(tr(Fp), sub(V[j2], V[j1])));
    const k = deg(Math.acos(clampU(dot(q1, q2))));
    if (k > 4) {
      let x = sub(q2, scl(q1, dot(q1, q2))); x = norm(avanti ? x : scl(x, -1));
      const y = scl(q1, -1), z = cross(x, y);
      const e = eulZXY(cols(x, y, z));
      return { g: [e[0], -s * e[1], s * e[2]], k };
    }
    return { g: [deg(Math.atan2(q1[0], -q1[1])), -s * deg(Math.asin(clampU(-q1[2]))), 0], k: 0 };
  };
  const out = {};
  for (const S of ["D", "S"]) {
    const s = LATI[S];
    const g = limb(Fb, "hip" + S, "knee" + S, "ankle" + S, s, false);
    a["anca" + S] = g.g.map(r); a["gin" + S] = [r(g.k)];
    if (vista === "side") {
      const p = { a: Object.assign({}, a), pos: V.P }; const S1 = fk(p);
      const f = norm(mv(tr(S1.F["sh" + S]), sub(V["toe" + S], V["heel" + S])));
      a["cav" + S] = [r(deg(Math.atan2(f[1], f[0])) - 2.9), 0];
    } else a["cav" + S] = [0, 0];
    const b = limb(Ft, "sho" + S, "elb" + S, "wri" + S, s, true);
    a["spalla" + S] = b.g.map(r); a["gom" + S] = [r(b.k), 0];
    const p2 = { a: Object.assign({}, a), pos: V.P }; const S2 = fk(p2);
    const h = norm(mv(tr(S2.F["hd" + S]), sub(V["fing" + S], V["wri" + S])));
    a["polso" + S] = [r(deg(Math.atan2(h[0], -h[1]))), r(-s * deg(Math.asin(clampU(-h[2]))))];
  }
  out.a = a;
  for (const k of ["bac", "tor", "cerv", "lomb"]) a[k] = a[k].map(r);
  return out;
}

const API = { PERCORSI, PUNTI_CORPO, puntoCorpo, percorso, anelli, conAngolo, vbDi, giuntoPerno, COL_ASSI, GIUNTI, VISTE, ATTREZZI, POSE, NOMI_POSE, L, fk, solve, camera, svgFase, svgTutte, dataUri, normalizza, specchia, bacinoGambeFerme, vite, fit, puntoSeg, quotaMin, clone,
  _m: { Rx, Ry, Rz, mul, mm, mv, tr, eulZXY, eulYXZ, matBac, angBac, norm, sub, add, scl, dot, cross, len } };
if (typeof module !== "undefined" && module.exports) module.exports = API;
else root.AVATAR = API;
})(typeof window !== "undefined" ? window : this);
