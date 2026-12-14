# FISIOEXERCISE – Schede esercizi di NC Fisioterapia

Web app statica (HTML + CSS + JavaScript, nessuna installazione) per creare schede esercizi.

- `index.html` – interfaccia e stile (anche il layout di stampa/PDF)
- `esercizi.js` + `esercizi-anca.js` – esercizi dell'anca (`esercizi.js` è il file principale, va caricato per primo); campo facoltativo `metriche` per test e valori di riferimento
- `esercizi-<distretto>.js` – un file per distretto (cervicale, toracico, lombare, spalla, gomito, polso-mano, ginocchio, piede-caviglia, core), ognuno aggiunge i suoi esercizi a `window.ESERCIZI` con un prefisso negli id
- Valori ammessi per i distretti: Cervicale, Toracico, Lombare, Core, Spalla, Gomito, Polso e mano, Anca, Adduttori, Ischiocrurali, Ginocchio, Piede e caviglia
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – app installabile (PWA) e uso offline; aggiungere ogni nuovo file `esercizi-*.js` anche all'elenco `CORE` in `sw.js` e incrementare `CACHE`
- `app.js` – logica: filtri, scheda paziente, tabella di progressione, archivio, backup
- `img/` – foto da free-exercise-db (Unlicense, pubblico dominio)
- `ill/<id>/0.svg`, `1.svg` + `illustrazioni.js` – illustrazioni originali (posizione iniziale/finale) per gli esercizi senza foto libere; sono generate da `tools/illustrazioni/` (pose in `pose-*.js`, motore in `motore.js`). Per rigenerarle: `node tools/illustrazioni/build.js`
- `avatar.js` (modello 3D a giunti: bacino, rachide lombare e toracico, cingolo scapolare, capo e arti indipendenti, proiettato in SVG nello stesso stile dei disegni), `avatar-editor.js` (editor: angoli per segmento, viste frontale/posteriore/laterali/dall'alto/tre quarti, attrezzi, 2 fasi) e `avatar-pose.js` (pose di partenza ricavate dai disegni, rigenerabili con `node tools/avatar/converti.js`). Gli avatar modificati si salvano nel browser (`localStorage`, chiave `ncf:avatar`) ed entrano nel backup JSON. Priorità immagini: foto caricate > avatar modificato > foto free-exercise-db > immagini libere > disegno.

I dati (schede, foto caricate, logo) restano nel browser del dispositivo. Usa "Archivio > Esporta backup" per salvarli o spostarli.
