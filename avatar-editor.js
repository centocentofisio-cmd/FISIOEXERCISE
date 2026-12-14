/* FISIOEXERCISE – editor dell'avatar 3D di un esercizio.
   Uso: AvatarEditor.apri({ nome, iniziale, predefinito, onSalva(av), onElimina() })
   - iniziale: avatar già salvato per l'esercizio (o null)
   - predefinito(): avatar di partenza (posa ricavata dal disegno originale, oppure in piedi) */
(function () {
"use strict";
const AV = window.AVATAR;
if (!AV) return;
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const r1 = (x) => Math.round(x * 10) / 10;

const CSS = `
#dlg-av{width:min(1180px,calc(100vw - 16px))}
.av-wrap{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(300px,1fr);gap:0;min-height:0;flex:1;overflow:hidden}
.av-left{padding:14px 16px;display:flex;flex-direction:column;gap:10px;border-right:1px solid var(--line);min-width:0;overflow:auto}
.av-right{padding:14px 16px;overflow:auto;display:flex;flex-direction:column;gap:14px;min-width:0}
.av-prev{background:#F2F6F5;border:1px solid var(--line);border-radius:10px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;aspect-ratio:3/2;overflow:hidden}
.av-prev svg{display:block;width:100%;height:100%}
.av-prev [data-seg]{cursor:pointer}
.av-prev [data-seg]:hover{filter:brightness(1.08)}
.av-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.av-row .lab{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin-right:4px}
.av-on{background:var(--accent)!important;border-color:var(--accent)!important;color:var(--accent-ink)!important}
.av-sec{border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:8px}
.av-sec h4{margin:0;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}
.av-segs{display:grid;grid-template-columns:auto 1fr 1fr;gap:4px 6px;align-items:center;font-size:13px}
.av-segs .btn{justify-content:center;padding:3px 8px;font-size:12.5px}
.av-sl{display:grid;grid-template-columns:minmax(0,1fr) 64px;gap:2px 8px;align-items:center}
.av-sl label{grid-column:1/-1;font-size:12.5px;font-weight:600}
.av-sl input[type=range]{width:100%;accent-color:var(--accent)}
.av-sl input[type=number]{padding:4px 6px}
.av-chk{display:flex;gap:6px;align-items:center;font-size:13.5px}
.av-att{display:flex;flex-direction:column;gap:6px;border-top:1px dashed var(--line);padding-top:6px}
.av-att .av-row input[type=number]{width:72px}
.av-note{font-size:12px;color:var(--muted);margin:0}
@media (max-width:820px){.av-wrap{display:flex;flex-direction:column;overflow:auto;padding:10px 12px;gap:10px}.av-left{display:contents}.av-right{padding:0;overflow:visible}
  .av-prev{position:sticky;top:0;z-index:2;aspect-ratio:auto;height:min(36vh,62vw);flex:none;box-shadow:0 6px 14px rgba(0,0,0,.14)}#dlg-av .alias{display:none}#dlg-av .dlg-h{padding:12px 14px}#dlg-av .dlg-h h2{font-size:18px}}
`;
let st = null;

function dlg() {
  let d = document.getElementById("dlg-av");
  if (!d) {
    const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
    d = document.createElement("dialog"); d.id = "dlg-av"; document.body.appendChild(d);
    d.addEventListener("click", onClick); d.addEventListener("input", onInput); d.addEventListener("change", onChange);
    d.addEventListener("cancel", (e) => { if (st && st.mod && !confirm("Chiudere senza salvare le modifiche all'avatar?")) e.preventDefault(); });
  }
  return d;
}
const fase = () => st.av.fasi[st.f];
const keySel = () => st.sel.k + (giunto(st.sel.k).lat ? st.sel.lato : "");
const giunto = (k) => AV.GIUNTI.find((g) => g.k === k);
const segno = (k) => { const m = String(k).match(/^(.*?)([DS])?$/); return { k: m[1], lato: m[2] || "D" }; };
const nomeSel = () => { const g = giunto(st.sel.k); return g.nome + (g.lat ? (st.sel.lato === "D" ? " destra" : " sinistra") : ""); };

function apri(o) {
  st = { o, av: AV.clone(AV.normalizza(o.iniziale || o.predefinito())), f: 0, sel: { k: "anca", lato: "D" }, gambeFerme: true, mod: false };
  const d = dlg();
  d.innerHTML = `<div class="dlg">
    <div class="dlg-h"><div><h2>Avatar · ${esc(o.nome)}</h2><div class="alias">Tocca un segmento del corpo per selezionarlo, trascina sul disegno per ruotare la vista</div></div><button class="btn ghost sm x" data-av="chiudi" aria-label="Chiudi">✕</button></div>
    <div class="av-wrap"><div class="av-left">
      <div class="av-row" id="av-fasi"></div>
      <div class="av-prev" id="av-prev"></div>
      <div class="av-row" id="av-viste"></div>
      <div class="av-sl"><label for="av-az">Rotazione della vista (azimut) <span id="av-az-v"></span></label><input type="range" id="av-az" min="-180" max="180" step="1"><span></span>
        <label for="av-el">Inclinazione della vista (elevazione) <span id="av-el-v"></span></label><input type="range" id="av-el" min="-20" max="90" step="1"><span></span></div>
      <p class="av-note">Proiezione ortografica: le misure angolari si leggono senza deformazione prospettica solo nel piano parallelo allo schermo (viste frontale, laterale, dall'alto).</p>
    </div><div class="av-right" id="av-ctrl"></div></div>
    <div class="dlg-f">
      ${o.iniziale ? `<button class="btn sm danger" data-av="elimina">Elimina avatar (torna all'immagine predefinita)</button>` : ""}
      <button class="btn sm" data-av="chiudi">Annulla</button>
      <button class="btn sm primary" data-av="salva">Salva avatar</button>
    </div></div>`;
  if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute("open", ""); } }
  bindPrev();
  tutto();
}

/* ---------- disegno ---------- */
function anteprima() {
  const p = document.getElementById("av-prev"); if (!p) return;
  p.innerHTML = AV.svgFase(st.av, st.f, { sel: keySel(), num: st.av.fasi.length > 1 ? st.f + 1 : 0, w: "100%", h: "100%" });
  const v = st.av.vista;
  document.getElementById("av-az").value = norm180(v.az); document.getElementById("av-el").value = v.el;
  document.getElementById("av-az-v").textContent = Math.round(norm180(v.az)) + "°"; document.getElementById("av-el-v").textContent = Math.round(v.el) + "°";
  document.querySelectorAll("#av-viste [data-vista]").forEach((b) => { const q = AV.VISTE.find((x) => x.k === b.dataset.vista); b.classList.toggle("av-on", Math.abs(norm180(q.az - v.az)) < 1 && Math.abs(q.el - v.el) < 1); });
}
const norm180 = (a) => { a = ((a % 360) + 360) % 360; return a > 180 ? a - 360 : a; };
function tutto() {
  const n = st.av.fasi.length;
  document.getElementById("av-fasi").innerHTML = `<span class="lab">Fase</span>` +
    st.av.fasi.map((_, i) => `<button class="btn sm ${i === st.f ? "av-on" : ""}" data-av="fase" data-i="${i}">${i + 1} · ${n > 1 ? (i ? "finale" : "iniziale") : "unica"}</button>`).join("") +
    (n < 2 ? `<button class="btn sm" data-av="add-fase">+ Aggiungi posizione finale</button>` : `<button class="btn sm" data-av="copia-fase">Copia questa fase nell'altra</button><button class="btn sm danger" data-av="del-fase">Rimuovi fase ${st.f + 1}</button>`);
  document.getElementById("av-viste").innerHTML = `<span class="lab">Vista</span>` + AV.VISTE.map((v) => `<button class="btn sm" data-av="vista" data-vista="${v.k}">${v.nome}</button>`).join("");
  controlli();
  anteprima();
}
function slider(id, lab, min, max, val, step) {
  return `<div class="av-sl"><label for="${id}">${esc(lab)}</label><input type="range" id="${id}" data-sl="${id}" min="${min}" max="${max}" step="${step || 1}" value="${val}"><input type="number" data-sl="${id}" min="${min}" max="${max}" step="${step || 1}" value="${r1(val)}" aria-label="${esc(lab)}"></div>`;
}
function controlli() {
  const p = fase(), g = giunto(st.sel.k), key = keySel();
  const segs = AV.GIUNTI.filter((x) => !x.lat).map((x) => `<button class="btn sm ${st.sel.k === x.k ? "av-on" : ""}" data-av="sel" data-k="${x.k}" style="grid-column:span 3">${esc(x.nome)}</button>`).join("");
  const segsLat = AV.GIUNTI.filter((x) => x.lat).map((x) => `<span>${esc(x.nome)}</span>` + ["D", "S"].map((l) => `<button class="btn sm ${st.sel.k === x.k && st.sel.lato === l ? "av-on" : ""}" data-av="sel" data-k="${x.k}" data-lato="${l}">${l === "D" ? "Destra" : "Sinistra"}</button>`).join("")).join("");
  let sl = "";
  if (g.pos) {
    const pos = p.pos || [0, 95, 0];
    sl += slider("pos0", "Spostamento avanti (+) / indietro (−)", -200, 200, pos[0]) + slider("pos2", "Spostamento verso destra (+) / sinistra (−)", -200, 200, pos[2]);
    sl += `<label class="av-chk"><input type="checkbox" data-av-chk="terra" ${p.terra !== false ? "checked" : ""}> Appoggio automatico a terra (il punto più basso tocca il pavimento)</label>`;
    if (p.terra === false) sl += slider("pos1", "Altezza del bacino da terra", 0, 250, pos[1]);
  } else {
    const a = (p.a && p.a[key]) || [];
    g.g.forEach((d, i) => (sl += slider("g" + i, d[0], d[1], d[2], a[i] || 0)));
  }
  if (["bac", "lomb", "tor"].includes(g.k)) {
    sl += slider("vite", "Torsione “a vite” del cingolo scapolare sul bacino, piano trasverso: cingolo verso dx (+) / sx (−)", -90, 90, p.vite || 0);
    sl += `<p class="av-note">Bacino e cingolo ruotano in senso opposto attorno all'asse longitudinale (metà ciascuno); la rotazione intervertebrale si ripartisce ~20% lombare e ~80% toracica (Fujii 2007; Fujimori 2012).</p>`;
  }
  if (g.k === "bac" || g.k === "lomb" || g.k === "tor" || g.pos) sl += `<label class="av-chk"><input type="checkbox" data-av-chk="gambe" ${st.gambeFerme ? "checked" : ""}> Cosce ferme nello spazio quando si muove il bacino (ricalcola le anche)</label>`;
  const hlOk = !["corpo", "bac", "lomb", "tor"].includes(g.k);
  const opz = `<div class="av-row">${hlOk ? `<label class="av-chk"><input type="checkbox" data-av-chk="hl" ${(p.hl || []).includes(key) ? "checked" : ""}> Evidenzia in arancio</label>` : ""}
    <label class="av-chk"><input type="checkbox" data-av-chk="freccia" ${st.av.frecce.includes(key) ? "checked" : ""}> Freccia del movimento in fase 2</label>
    ${g.pos ? "" : `<button class="btn sm" data-av="azzera">Azzera (0°)</button>`}</div>`;
  const pose = `<select id="av-posa"><option value="">Scegli una posa di partenza…</option>${st.o.haDisegno ? `<option value="__orig">Disegno originale dell'esercizio (tutte le fasi)</option>` : ""}${Object.keys(AV.NOMI_POSE).map((k) => `<option value="${k}">${esc(AV.NOMI_POSE[k])}</option>`).join("")}</select>`;
  document.getElementById("av-ctrl").innerHTML = `
    <div class="av-sec"><h4>Segmento corporeo</h4><div class="av-segs">${segs}${segsLat}</div></div>
    <div class="av-sec"><h4>${esc(nomeSel())} · fase ${st.f + 1}</h4>${sl}${opz}
      <p class="av-note">Gradi, 0 = posizione anatomica (avambraccio neutro); sequenza flessione → abduzione → rotazione come nelle raccomandazioni ISB (Wu et al., J Biomech 2002 e 2005).</p></div>
    <div class="av-sec"><h4>Posa</h4><div class="av-row">${pose}</div>
      <div class="av-row"><button class="btn sm" data-av="specchia">Specchia destra ↔ sinistra</button>
      ${st.av.fasi.length > 1 ? `<label class="av-chk"><input type="checkbox" data-av-chk="fantasma" ${st.av.fantasma ? "checked" : ""}> Mostra la fase 1 in trasparenza nella fase 2</label>` : ""}</div></div>
    <div class="av-sec"><h4>Attrezzi</h4>${attrezziHTML()}</div>`;
}
const VOCI_PUNTO = [["wriD", "Polso dx"], ["wriS", "Polso sx"], ["ankleD", "Caviglia dx"], ["ankleS", "Caviglia sx"], ["kneeD", "Ginocchio dx"], ["kneeS", "Ginocchio sx"], ["chest", "Torace"], ["P", "Bacino"]];
function num(i, j, lab, val, min, max) { return `<label class="av-chk" style="gap:4px">${lab}<input type="number" data-att="${i}" data-j="${j}" value="${r1(val)}" min="${min}" max="${max}" step="1"></label>`; }
function attrezziHTML() {
  const l = st.av.att.map((a, i) => {
    const t = AV.ATTREZZI.find((x) => x.tipo === a.tipo) || { nome: a.tipo };
    let c = "";
    if (a.c && a.s) c = num(i, "c0", "avanti", a.c[0], -300, 300) + num(i, "c2", "a dx", a.c[2], -300, 300) + num(i, "s1", "altezza", a.s[1], 1, 250) + num(i, "s0", "lunghezza", a.s[0], 2, 300) + num(i, "s2", "larghezza", a.s[2], 2, 300);
    else if (a.tipo === "palla") c = num(i, "c0", "avanti", a.c[0], -300, 300) + num(i, "c1", "altezza centro", a.c[1], 0, 250) + num(i, "c2", "a dx", a.c[2], -300, 300) + num(i, "r", "raggio", a.r || 22, 5, 60);
    else if (a.tipo === "manubrio" || a.tipo === "kettlebell") c = `<select data-att="${i}" data-j="mano"><option value="D" ${a.mano !== "S" ? "selected" : ""}>mano destra</option><option value="S" ${a.mano === "S" ? "selected" : ""}>mano sinistra</option></select>`;
    else if (a.tipo === "elastico" || a.tipo === "cavo") { const da = a.da || [60, 60, 0]; c = `<select data-att="${i}" data-j="a">${VOCI_PUNTO.map(([k, n]) => `<option value="${k}" ${a.a === k ? "selected" : ""}>${n}</option>`).join("")}</select>` + num(i, "d0", "ancoraggio avanti", da[0], -300, 300) + num(i, "d1", "altezza", da[1], 0, 250) + num(i, "d2", "a dx", da[2], -300, 300); }
    return `<div class="av-att"><div class="av-row"><b style="font-size:13.5px">${esc(t.nome)}</b><button class="btn sm ghost danger" data-av="del-att" data-i="${i}" aria-label="Rimuovi">✕</button></div>${c ? `<div class="av-row">${c}</div>` : ""}</div>`;
  }).join("");
  return (l || `<p class="av-note">Nessun attrezzo.</p>`) + `<div class="av-row"><select id="av-new-att">${AV.ATTREZZI.map((a) => `<option value="${a.tipo}">${esc(a.nome)}</option>`).join("")}</select><button class="btn sm" data-av="add-att">+ Aggiungi</button></div>
    <p class="av-note">Misure in unità del disegno (statura ≈ 170, quindi 1 unità ≈ 1 cm per una persona di 170 cm). Panca, box e parete restano fermi; manubri e bilanciere seguono le mani.</p>`;
}

/* ---------- modifica ---------- */
function setPose(q) { st.av.fasi[st.f] = q; st.mod = true; }
function valore(id, v) {
  const p = fase(); const key = keySel(); v = +v; if (!isFinite(v)) return;
  if (id.startsWith("pos")) { const pos = (p.pos || [0, 95, 0]).slice(); pos[+id[3]] = v; p.pos = pos; }
  else if (id === "vite") setPose(AV.vite(p, v, st.gambeFerme));
  else {
    const i = +id.slice(1); const g = giunto(st.sel.k);
    const a = ((p.a && p.a[key]) || []).slice(); while (a.length < g.g.length) a.push(0); a[i] = v;
    if (st.sel.k === "bac" && st.gambeFerme) setPose(AV.bacinoGambeFerme(p, a));
    else { p.a = p.a || {}; p.a[key] = a; }
  }
  st.mod = true;
  document.querySelectorAll(`#av-ctrl [data-sl="${id}"]`).forEach((x) => { if (+x.value !== v) x.value = v; });
  anteprima();
}
function onInput(e) {
  const t = e.target;
  if (t.id === "av-az" || t.id === "av-el") { st.av.vista = Object.assign({}, st.av.vista, { [t.id === "av-az" ? "az" : "el"]: +t.value }); st.mod = true; anteprima(); return; }
  if (t.dataset.sl) { valore(t.dataset.sl, t.value); return; }
  if (t.dataset.att != null && t.type === "number") {
    const a = st.av.att[+t.dataset.att], j = t.dataset.j, v = +t.value; if (!isFinite(v)) return;
    if (j === "r") a.r = v; else if (j[0] === "c") a.c[+j[1]] = v; else if (j[0] === "s") a.s[+j[1]] = v; else if (j[0] === "d") { a.da = a.da || [60, 60, 0]; a.da[+j[1]] = v; }
    st.mod = true; anteprima();
  }
}
function onChange(e) {
  const t = e.target;
  if (t.dataset.avChk) {
    const p = fase(), key = keySel(), on = t.checked;
    if (t.dataset.avChk === "terra") { if (!on) { const S = AV.solve(p); p.pos = S.J.P.map(r1); } p.terra = on; controlli(); }
    if (t.dataset.avChk === "gambe") st.gambeFerme = on;
    if (t.dataset.avChk === "hl") { p.hl = (p.hl || []).filter((x) => x !== key); if (on) p.hl.push(key); }
    if (t.dataset.avChk === "freccia") { st.av.frecce = st.av.frecce.filter((x) => x !== key); if (on) st.av.frecce.push(key); }
    if (t.dataset.avChk === "fantasma") st.av.fantasma = on;
    st.mod = true; anteprima(); return;
  }
  if (t.id === "av-posa" && t.value) {
    if (t.value === "__orig") { st.av = AV.clone(AV.normalizza(st.o.predefinito())); st.f = Math.min(st.f, st.av.fasi.length - 1); }
    else { setPose(AV.POSE[t.value]()); if (t.value === "seduto" && !st.av.att.some((a) => a.tipo === "sedia")) { const S = AV.solve(fase()); st.av.att.push({ tipo: "sedia", c: [r1(S.J.P[0] - 4), 0, r1(S.J.P[2])], s: [36, r1(S.J.P[1] - 10), 40] }); } }
    st.mod = true; tutto(); return;
  }
  if (t.dataset.att != null && t.tagName === "SELECT") { st.av.att[+t.dataset.att][t.dataset.j] = t.value; st.mod = true; anteprima(); }
}
function onClick(e) {
  const b = e.target.closest("[data-av]"); if (!b) return;
  const act = b.dataset.av;
  switch (act) {
    case "chiudi": if (st.mod && !confirm("Chiudere senza salvare le modifiche all'avatar?")) return; chiudi(); break;
    case "salva": { const av = pulisci(st.av); const o = st.o; chiudi(); o.onSalva(av); break; }
    case "elimina": if (!confirm("Eliminare l'avatar di questo esercizio? Tornerà l'immagine predefinita.")) return; { const o = st.o; chiudi(); o.onElimina(); } break;
    case "fase": st.f = +b.dataset.i; tutto(); break;
    case "add-fase": st.av.fasi.push(AV.clone(st.av.fasi[0])); st.f = 1; st.mod = true; tutto(); break;
    case "copia-fase": st.av.fasi[1 - st.f] = AV.clone(fase()); st.mod = true; tutto(); break;
    case "del-fase": st.av.fasi.splice(st.f, 1); st.f = 0; st.mod = true; tutto(); break;
    case "vista": { const v = AV.VISTE.find((x) => x.k === b.dataset.vista); st.av.vista = { az: v.az, el: v.el }; st.mod = true; anteprima(); break; }
    case "sel": st.sel = { k: b.dataset.k, lato: b.dataset.lato || st.sel.lato }; controlli(); anteprima(); break;
    case "azzera": { const p = fase(); if (p.a) delete p.a[keySel()]; st.mod = true; controlli(); anteprima(); break; }
    case "specchia": specchiaTutto(); st.mod = true; tutto(); break;
    case "add-att": aggiungiAttrezzo(document.getElementById("av-new-att").value); st.mod = true; controlli(); anteprima(); break;
    case "del-att": st.av.att.splice(+b.dataset.i, 1); st.mod = true; controlli(); anteprima(); break;
  }
}
function specchiaTutto() {
  const sw = (k) => String(k).replace(/([DS])$/, (x) => (x === "D" ? "S" : "D"));
  st.av.fasi = st.av.fasi.map(AV.specchia);
  st.av.frecce = st.av.frecce.map(sw);
  st.av.att.forEach((a) => { if (a.mano) a.mano = a.mano === "D" ? "S" : "D"; if (a.a) a.a = sw(a.a); if (a.c) a.c[2] = -a.c[2]; if (a.da) a.da[2] = -a.da[2]; });
}
function aggiungiAttrezzo(tipo) {
  const t = AV.ATTREZZI.find((x) => x.tipo === tipo); const S = AV.solve(fase()); const P = S.J.P;
  if (t.box) {
    const c = tipo === "parete" ? [r1(P[0] + 40), 0, 0] : tipo === "panca" ? [r1(P[0]), 0, 0] : tipo === "tappetino" ? [r1(P[0]), 0, 0] : [r1(P[0] + 30), 0, 0];
    st.av.att.push({ tipo, c, s: t.box.slice() });
  } else if (tipo === "palla") st.av.att.push({ tipo, c: [r1(P[0] - 25), 22, 0], r: 22 });
  else if (tipo === "manubrio" || tipo === "kettlebell") st.av.att.push({ tipo, mano: st.av.att.some((a) => a.tipo === tipo && a.mano === "D") ? "S" : "D" });
  else if (tipo === "elastico" || tipo === "cavo") st.av.att.push({ tipo, a: "wriD", da: [r1(P[0] + 70), r1(S.J.wriD[1]), r1(S.J.wriD[2])] });
  else st.av.att.push({ tipo });
}
// rimuove i campi vuoti prima di salvare
function pulisci(av) {
  const o = AV.clone(av);
  o.fasi.forEach((p) => { if (p.hl && !p.hl.length) delete p.hl; if (!p.vite) delete p.vite; });
  if (!o.att.length) delete o.att; if (!o.frecce.length) delete o.frecce; if (!o.fantasma) delete o.fantasma;
  o.vista = { az: r1(o.vista.az), el: r1(o.vista.el) };
  return o;
}
function chiudi() { const d = dlg(); if (d.open) d.close(); else d.removeAttribute("open"); st = null; }

/* trascinare sul disegno ruota la vista; un tocco seleziona il segmento */
function bindPrev() {
  const el = document.getElementById("av-prev");
  let down = null;
  el.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, az: st.av.vista.az, el: st.av.vista.el, moved: false, t: e.target }; try { el.setPointerCapture(e.pointerId); } catch (x) {} });
  el.addEventListener("pointermove", (e) => {
    if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) < 5) return;
    down.moved = true; el.style.cursor = "grabbing";
    st.av.vista = { az: down.az - dx * 0.6, el: Math.max(-20, Math.min(90, down.el + dy * 0.5)) }; st.mod = true; anteprima();
  });
  const up = () => {
    if (!down) return; el.style.cursor = "";
    if (!down.moved) { const s = down.t.closest && down.t.closest("[data-seg]"); if (s) { st.sel = segno(s.dataset.seg); controlli(); anteprima(); } }
    down = null;
  };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", () => { down = null; el.style.cursor = ""; });
}

window.AvatarEditor = { apri };
})();
