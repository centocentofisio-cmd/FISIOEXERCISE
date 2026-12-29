/*
  FISIOEXERCISE – classificazione Compound / Accessori
  ----------------------------------------------------
  Compound = i grandi esercizi multiarticolari di forza scelti da NC Fisioterapia:
  squat, stacco rumeno (RDL), stacco da terra (deadlift), split squat, squat bulgaro,
  stacco rumeno monopodalico (SL-RDL), panca, military press.
  Ogni altro esercizio è Accessorio.
  Anche le varianti in B-stance (squat, stacco, hip thrust, ecc.) sono Accessori, come le altre varianti fuori elenco.
  Per spostare un esercizio basta aggiungere o togliere il suo id qui,
  oppure cambiare "Compound / accessorio" da Modifica testi e filtri.
*/
window.COMPOUND = [
  // Squat
  "back-squat", "gin-front-squat", "squat-smith", "goblet-squat",
  // RDL
  "rdl",
  // Deadlift
  "stacco-convenzionale", "stacco-sumo",
  // Split squat e squat bulgaro
  "split-squat", "bulgaro",
  // Single-leg RDL
  "rdl-mono",
  // Panca
  "sp-panca-manubri", "gom-panca-presa-stretta",
  // Military press
  "sp-military-press",
];
