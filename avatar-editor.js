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
.av-att select{width:auto;flex:1 1 170px;padding:5px 8px;min-width:0}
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
  st = { o, av: AV.clone(AV.normalizza(o.iniziale || o.predefinito())), f: 0, sel: { k: "anca", lato: "D" }, gambeFerme: true, mod: false, selAtt: -1 };
  // elastici/cavi nel vecchio formato (ancoraggio + un punto) → percorso di punti
  st.av.att.forEach((a) => { if ((a.tipo === "elastico" || a.tipo === "cavo") && !a.punti) { a.punti = [{ c: a.da || [60, 60, 0] }, { j: a.a || "wriD" }]; delete a.da; delete a.a; } });
  const d = dlg();
  d.innerHTML = `<div class="dlg">
    <div class="dlg-h"><div><h2>Avatar · ${esc(o.nome)}</h2><div class="alias">Tocca un segmento per selezionarlo: trascina il segmento o i suoi anelli colorati (uno per asse) per muoverlo; trascina lo sfondo per ruotare la vista</div></div><button class="btn ghost sm x" data-av="chiudi" aria-label="Chiudi">✕</button></div>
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
  const key = keySel(), cam = AV.camera(st.av.vista);
  const rings = st.sel.k === "corpo" ? [] : AV.anelli(st.av, st.f, key, cam);
  st.rings = rings;
  const man = maniglie(cam);
  p.innerHTML = AV.svgFase(st.av, st.f, { sel: key, num: st.av.fasi.length > 1 ? st.f + 1 : 0, w: "100%", h: "100%", vb: st.vb || null, anelli: man.length ? [] : rings, maniglie: man });
  const v = st.av.vista;
  document.getElementById("av-az").value = norm180(v.az); document.getElementById("av-el").value = v.el;
  document.getElementById("av-az-v").textContent = Math.round(norm180(v.az)) + "°"; document.getElementById("av-el-v").textContent = Math.round(v.el) + "°";
  document.querySelectorAll("#av-viste [data-vista]").forEach((b) => { const q = AV.VISTE.find((x) => x.k === b.dataset.vista); b.classList.toggle("av-on", Math.abs(norm180(q.az - v.az)) < 1 && Math.abs(q.el - v.el) < 1); });
}
// maniglie dell'attrezzo selezionato con "Sposta sul disegno": centro di box e palla, punti fissi di elastici e cavi
function maniglie(cam) {
  const a = st.av.att[st.selAtt]; if (!a) return [];
  if (a.c) return [{ id: st.selAtt + ":c", p: cam.d(a.s ? [a.c[0], a.c[1] + a.s[1], a.c[2]] : a.c) }];
  if (a.punti) return a.punti.map((q, k) => (q.c ? { id: st.selAtt + ":" + k, p: cam.d(q.c) } : null)).filter(Boolean);
  return [];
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
function slider(id, lab, min, max, val, step, col) {
  return `<div class="av-sl"><label for="${id}">${col ? `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${col};margin-right:6px;vertical-align:0"></span>` : ""}${esc(lab)}</label><input type="range" id="${id}" data-sl="${id}" min="${min}" max="${max}" step="${step || 1}" value="${val}"><input type="number" data-sl="${id}" min="${min}" max="${max}" step="${step || 1}" value="${r1(val)}" aria-label="${esc(lab)}"></div>`;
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
    g.g.forEach((d, i) => (sl += slider("g" + i, d[0], d[1], d[2], a[i] || 0, 1, AV.COL_ASSI[i])));
    sl += `<p class="av-note">Sul disegno: trascina un anello colorato per ruotare attorno a quell'asse, oppure trascina direttamente il segmento.</p>`;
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
function num(i, j, lab, val, min, max) { return `<label class="av-chk" style="gap:4px">${lab}<input type="number" data-att="${i}" data-j="${j}" value="${r1(val)}" min="${min}" max="${max}" step="1"></label>`; }
function selPunto(i, k, q) {
  const voci = AV.PUNTI_CORPO.map((x) => [x[0], x[1]]);
  if (q.j && !voci.some((v) => v[0] === q.j)) voci.push([q.j, q.j]);
  return `<select data-att="${i}" data-pk="${k}"><option value="__fisso" ${q.c ? "selected" : ""}>Ancoraggio fisso (palo, spalliera…)</option>${voci.map(([v, n]) => `<option value="${v}" ${q.j === v ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
}
function attrezziHTML() {
  const l = st.av.att.map((a, i) => {
    const t = AV.ATTREZZI.find((x) => x.tipo === a.tipo) || { nome: a.tipo };
    let c = "";
    const spost = a.c || a.punti ? `<button class="btn sm ${st.selAtt === i ? "av-on" : ""}" data-av="sposta-att" data-i="${i}" title="Mostra le maniglie sul disegno">✥ Sposta sul disegno</button>` : "";
    if (a.c && a.s) c = `<div class="av-row">${num(i, "c0", "avanti", a.c[0], -300, 300) + num(i, "c2", "a dx", a.c[2], -300, 300) + num(i, "c1", "da terra", a.c[1], 0, 250) + num(i, "rot", "rotazione°", a.rot || 0, -180, 180)}</div><div class="av-row">${num(i, "s1", "altezza", a.s[1], 1, 250) + num(i, "s0", "lunghezza", a.s[0], 2, 300) + num(i, "s2", "larghezza", a.s[2], 2, 300)}</div>`;
    else if (a.tipo === "palla") c = `<div class="av-row">${num(i, "c0", "avanti", a.c[0], -300, 300) + num(i, "c1", "altezza centro", a.c[1], 0, 250) + num(i, "c2", "a dx", a.c[2], -300, 300) + num(i, "r", "raggio", a.r || 22, 5, 60)}</div>`;
    else if (a.tipo === "manubrio" || a.tipo === "kettlebell") c = `<div class="av-row"><select data-att="${i}" data-j="mano"><option value="D" ${a.mano !== "S" ? "selected" : ""}>mano destra</option><option value="S" ${a.mano === "S" ? "selected" : ""}>mano sinistra</option></select>${a.tipo === "kettlebell" ? `<label class="av-chk"><input type="checkbox" data-att="${i}" data-j="su" ${a.su ? "checked" : ""}> bottom-up</label>` : ""}</div>`;
    else if (a.tipo === "bilanciere" || a.tipo === "bastone") c = `<div class="av-row"><select data-att="${i}" data-j="pos"><option value="mani">tra le mani</option><option value="spalle" ${a.pos === "spalle" ? "selected" : ""}>sulle spalle, dietro (back squat)</option><option value="front" ${a.pos === "front" ? "selected" : ""}>davanti sulle spalle (front rack)</option></select></div>`;
    else if (a.punti) {
      c = `<p class="av-note">Percorso dal primo all'ultimo punto: ogni tratto passa davanti o dietro al corpo secondo i punti scelti (es. mano dx → dietro la schiena → mano sx).</p>` + a.punti.map((q, k) => `<div class="av-row"><b style="font-size:12px;min-width:16px">${k + 1}.</b>${selPunto(i, k, q)}${q.c ? num(i, "p" + k + "_0", "avanti", q.c[0], -300, 300) + num(i, "p" + k + "_1", "altezza", q.c[1], 0, 250) + num(i, "p" + k + "_2", "a dx", q.c[2], -300, 300) : ""}${a.punti.length > 2 ? `<button class="btn sm ghost danger" data-av="del-punto" data-i="${i}" data-k="${k}" aria-label="Togli punto">✕</button>` : ""}</div>`).join("") +
        `<div class="av-row"><button class="btn sm" data-av="add-punto" data-i="${i}">+ Aggiungi punto</button><select data-att="${i}" data-percorso="1"><option value="">Percorso pronto…</option>${AV.PERCORSI.map((x, n) => `<option value="${n}">${esc(x[0])}</option>`).join("")}</select></div>`;
    }
    return `<div class="av-att"><div class="av-row"><b style="font-size:13.5px">${esc(t.nome)}</b>${spost}<button class="btn sm ghost danger" data-av="del-att" data-i="${i}" aria-label="Rimuovi">✕</button></div>${c}</div>`;
  }).join("");
  return (l || `<p class="av-note">Nessun attrezzo.</p>`) + `<div class="av-row"><select id="av-new-att">${AV.ATTREZZI.map((a) => `<option value="${a.tipo}">${esc(a.nome)}</option>`).join("")}</select><button class="btn sm" data-av="add-att">+ Aggiungi</button></div>
    <p class="av-note">Misure in unità del disegno (statura ≈ 170, quindi 1 unità ≈ 1 cm per una persona di 170 cm). Con “✥ Sposta sul disegno” compaiono maniglie arancioni da trascinare (si muovono nel piano della vista: cambia vista per spostarle in profondità).</p>`;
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
    if (j === "r") a.r = v; else if (j === "rot") a.rot = v; else if (j[0] === "c") a.c[+j[1]] = v; else if (j[0] === "s") a.s[+j[1]] = v;
    else if (j[0] === "p") { const m = j.match(/^p(\d+)_(\d)$/); const q = a.punti[+m[1]]; if (q.c) q.c[+m[2]] = v; }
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
  if (t.dataset.percorso && t.value !== "") {
    const a = st.av.att[+t.dataset.att], S = AV.solve(fase()), pr = AV.PERCORSI[+t.value][1];
    // ancoraggio davanti alla figura, all'altezza dei punti del corpo a cui è collegato
    const corpo = pr.filter((k) => k !== "*").map((k) => AV.puntoCorpo(S, k)).filter(Boolean);
    const h = corpo.reduce((m, q) => m + q[1], 0) / (corpo.length || 1), z = corpo.reduce((m, q) => m + q[2], 0) / (corpo.length || 1);
    a.punti = pr.map((k) => (k === "*" ? { c: [r1(S.J.P[0] + 75), r1(h), r1(z)] } : { j: k }));
    st.mod = true; controlli(); anteprima(); return;
  }
  if (t.dataset.att != null && t.dataset.pk != null) {
    const a = st.av.att[+t.dataset.att], k = +t.dataset.pk;
    if (t.value === "__fisso") { const S = AV.solve(fase()); const pp = AV.percorso(a, S)[k]; a.punti[k] = { c: (pp ? pp.p : [60, 80, 0]).map((x) => r1(x + 0)) }; if (pp && !a.punti[k].c[0]) a.punti[k].c[0] += 40; }
    else a.punti[k] = { j: t.value };
    st.mod = true; controlli(); anteprima(); return;
  }
  if (t.dataset.att != null && t.type === "checkbox") { st.av.att[+t.dataset.att][t.dataset.j] = t.checked; st.mod = true; anteprima(); return; }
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
    case "del-att": st.av.att.splice(+b.dataset.i, 1); st.selAtt = -1; st.mod = true; controlli(); anteprima(); break;
    case "sposta-att": st.selAtt = st.selAtt === +b.dataset.i ? -1 : +b.dataset.i; controlli(); anteprima(); break;
    case "add-punto": { const a = st.av.att[+b.dataset.i]; const S = AV.solve(fase()); const last = AV.percorso(a, S).pop(); a.punti.push({ c: last ? [r1(last.p[0] + 30), r1(last.p[1]), r1(last.p[2])] : [60, 80, 0] }); st.mod = true; controlli(); anteprima(); break; }
    case "del-punto": st.av.att[+b.dataset.i].punti.splice(+b.dataset.k, 1); st.mod = true; controlli(); anteprima(); break;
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
  else if (tipo === "elastico" || tipo === "cavo") st.av.att.push({ tipo, punti: [{ c: [r1(P[0] + 70), r1(S.J.wriD[1]), r1(S.J.wriD[2])] }, { j: "manoD" }] });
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

/* ---------- interazione diretta sul disegno ----------
   - anello colorato: rotazione attorno a quell'asse (lo spostamento del puntatore lungo l'anello diventa gradi)
   - segmento: lo si "prende" e lo si trascina; gli angoli del giunto si adattano (cinematica inversa numerica)
   - sfondo: ruota la vista */
const ESTREMO = { corpo: "P", bac: "chest", lomb: "chest", tor: "chest", cerv: "head" };
function dofs(key) {
  const g = giunto(segno(key).k);
  if (g.pos) return fase().terra === false ? [0, 1, 2] : [0, 2];
  return g.g.map((_, i) => i);
}
function leggi(p, key, d) { return giunto(segno(key).k).pos ? (p.pos || [0, 95, 0])[d] : ((p.a && p.a[key]) || [])[d] || 0; }
function limita(key, d, v) { const g = giunto(segno(key).k); if (g.pos) return d === 1 ? Math.max(0, Math.min(250, v)) : Math.max(-300, Math.min(300, v)); return Math.max(g.g[d][1], Math.min(g.g[d][2], v)); }
function scrivi(p, key, d, v) {
  const g = giunto(segno(key).k); v = limita(key, d, v);
  if (g.pos) { const q = AV.clone(p); q.pos = (q.pos || [0, 95, 0]).slice(); q.pos[d] = v; return q; }
  if (g.k === "bac" && st.gambeFerme) { const a = AV.clone(((p.a && p.a.bac) || [0, 0, 0])); while (a.length < 3) a.push(0); a[d] = v; return AV.bacinoGambeFerme(p, a); }
  return AV.conAngolo(p, key, d, v);
}
function estremo(p, key, cam) { const s = segno(key); const j = ESTREMO[s.k] || AV.puntoSeg(key); return cam.d(AV.solve(p).J[j]); }
function puntoSvg(e) {
  const svg = document.querySelector("#av-prev svg"); if (!svg || !svg.getScreenCTM) return null;
  const q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; const m = svg.getScreenCTM(); if (!m) return null;
  const r = q.matrixTransform(m.inverse()); return [r.x, r.y];
}
function aggiornaCursori() {
  const p = fase(), key = keySel();
  dofs(key).forEach((d) => { const id = giunto(st.sel.k).pos ? "pos" + d : "g" + d; const v = r1(leggi(p, key, d)); document.querySelectorAll(`#av-ctrl [data-sl="${id}"]`).forEach((x) => (x.value = v)); });
}
function bindPrev() {
  const el = document.getElementById("av-prev");
  let dr = null;
  el.addEventListener("pointerdown", (e) => {
    const pS = puntoSvg(e);
    const ring = e.target.closest && e.target.closest("[data-ring]");
    const seg = e.target.closest && e.target.closest("[data-seg]");
    dr = { x: e.clientX, y: e.clientY, p0: pS, last: pS, az: st.av.vista.az, el: st.av.vista.el, moved: false, seg: seg && seg.dataset.seg };
    const ah = e.target.closest && e.target.closest("[data-ah]");
    if (ah && pS) { dr.tipo = "maniglia"; dr.ah = ah.dataset.ah; }
    else if (ring && pS) { dr.tipo = "anello"; dr.i = +ring.dataset.ring; }
    else if (seg && pS) dr.tipo = "segmento";
    else dr.tipo = "vista";
    if (dr.tipo !== "vista") st.vb = AV.vbDi(st.av); // inquadratura ferma durante il trascinamento
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    e.preventDefault();
  });
  el.addEventListener("pointermove", (e) => {
    if (!dr) return; const dx = e.clientX - dr.x, dy = e.clientY - dr.y;
    if (!dr.moved && Math.hypot(dx, dy) < 4) return;
    if (!dr.moved) {
      dr.moved = true; el.style.cursor = "grabbing";
      if (dr.tipo === "segmento" && dr.seg !== keySel()) { st.sel = segno(dr.seg); controlli(); }
      if (dr.tipo === "segmento") { dr.key = keySel(); dr.e0 = estremo(fase(), dr.key, AV.camera(st.av.vista)); }
    }
    const pS = puntoSvg(e); const cam = AV.camera(st.av.vista);
    if (dr.tipo === "vista") { st.av.vista = { az: dr.az - dx * 0.6, el: Math.max(-20, Math.min(90, dr.el + dy * 0.5)) }; st.mod = true; anteprima(); return; }
    if (!pS) return;
    const key = keySel();
    if (dr.tipo === "maniglia") {
      // spostamento nel piano della vista: destra dello schermo = cam.r, alto = cam.u
      const d = [pS[0] - dr.last[0], pS[1] - dr.last[1]], w = [cam.r[0] * d[0] - cam.u[0] * d[1], cam.r[1] * d[0] - cam.u[1] * d[1], cam.r[2] * d[0] - cam.u[2] * d[1]];
      const [ia, k] = dr.ah.split(":"); const a = st.av.att[+ia];
      const c = k === "c" ? a.c : a.punti[+k].c;
      c[0] = r1(c[0] + w[0]); c[2] = r1(c[2] + w[2]);
      if (!a.s) c[1] = r1(Math.max(0, c[1] + w[1])); // box e parete restano appoggiati a terra
      dr.last = pS; st.mod = true; anteprima(); return;
    }
    if (dr.tipo === "anello") {
      const g = (st.rings || []).find((x) => x.i === dr.i); if (!g) return;
      // tangente dell'anello nel punto più vicino al puntatore: gradi = spostamento lungo la tangente / raggio proiettato
      let k = 0, best = Infinity; g.pts.forEach((q, n) => { const d2 = (q[0] - pS[0]) ** 2 + (q[1] - pS[1]) ** 2; if (d2 < best) { best = d2; k = n; } });
      let t = g.tan[k]; let l2 = t[0] * t[0] + t[1] * t[1]; const min = (0.35 * g.r) ** 2;
      if (l2 < min) { const l = Math.sqrt(l2) || 1; t = l2 > 1e-6 ? [t[0] / l * 0.35 * g.r, t[1] / l * 0.35 * g.r] : [0.35 * g.r, 0]; l2 = min; }
      const dth = ((pS[0] - dr.last[0]) * t[0] + (pS[1] - dr.last[1]) * t[1]) / l2 * 180 / Math.PI;
      const v = leggi(fase(), key, dr.i) + dth;
      st.av.fasi[st.f] = scrivi(fase(), key, dr.i, Math.round(v * 10) / 10);
    } else {
      // cinematica inversa: porta l'estremo del segmento sotto il puntatore (minimi quadrati smorzati, 2D)
      const tgt = [dr.e0[0] + pS[0] - dr.p0[0], dr.e0[1] + pS[1] - dr.p0[1]];
      const ds = dofs(key);
      for (let it = 0; it < 4; it++) {
        const p = fase(); const e0 = estremo(p, key, cam); const err = [tgt[0] - e0[0], tgt[1] - e0[1]];
        if (Math.hypot(err[0], err[1]) < 0.4) break;
        const Jc = ds.map((d) => { const e1 = estremo(scrivi(p, key, d, leggi(p, key, d) + 1), key, cam); return [e1[0] - e0[0], e1[1] - e0[1]]; });
        let a = 0.25, b = 0, c = 0.25; Jc.forEach((j) => { a += j[0] * j[0]; b += j[0] * j[1]; c += j[1] * j[1]; });
        const det = a * c - b * b; if (Math.abs(det) < 1e-9) break;
        const y = [(c * err[0] - b * err[1]) / det, (-b * err[0] + a * err[1]) / det];
        let q = p;
        ds.forEach((d, n) => { let dq = Jc[n][0] * y[0] + Jc[n][1] * y[1]; dq = Math.max(-12, Math.min(12, dq)); q = scrivi(q, key, d, Math.round((leggi(q, key, d) + dq) * 10) / 10); });
        st.av.fasi[st.f] = q;
      }
    }
    dr.last = pS; st.mod = true; aggiornaCursori(); anteprima();
  });
  const up = () => {
    if (!dr) return; el.style.cursor = "";
    if (!dr.moved && dr.tipo !== "vista" && dr.seg) { st.sel = segno(dr.seg); controlli(); }
    const fine = dr.tipo !== "vista"; dr = null; st.vb = null;
    if (fine) { controlli(); } anteprima();
  };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
}

window.AvatarEditor = { apri };
})();
