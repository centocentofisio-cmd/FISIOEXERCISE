/*
  FISIOEXERCISE – classificazione Fondamentali / Complementari
  ------------------------------------------------------------
  Fondamentale = esercizio di forza "completo" (compound / main lift), che soddisfa TUTTI i criteri:
   1. multiarticolare: almeno 2 grandi articolazioni lavorano insieme nel movimento principale
      (pattern Squat, Hinge, Affondo/split, Spinta orizzontale-verticale, Trazione orizzontale-verticale);
   2. obiettivo primario forza/ipertrofia, con carico esterno progressivo e quantificabile in kg
      (bilanciere, manubri, kettlebell, landmine, cavo, Smith) oppure corpo libero zavorrabile (trazioni, piegamenti);
   3. eseguito a ROM completo e a velocità controllata (non balistico/pliometrico, non solo isometrico);
   4. non è una variante didattica, di controllo motorio o riabilitativa specifica (RNT, perturbazioni,
      Pallof, step-down, isometrie tendinee, raggiungimenti, mobilità).
  Tutti gli altri esercizi sono Complementari (accessori, analitici, controllo motorio, mobilità, pliometria, carry, core).
  Riferimento per la distinzione core/compound vs assistance/accessory: NSCA, Haff & Triplett (eds.),
  Essentials of Strength Training and Conditioning, 4th ed., 2016, cap. 17 (Program design: exercise selection).
  Per spostare un esercizio basta aggiungere o togliere il suo id qui, oppure cambiare "Classe" da Modifica testi e filtri.
*/
window.FONDAMENTALI = [
  // Squat
  "back-squat", "gin-front-squat", "squat-smith", "goblet-squat", "box-squat", "anca-squat-sumo",
  "anca-landmine-squat", "gin-landmine-squat", "bst-squat", "gin-cyclist-squat", "gin-pistol",
  // Hinge (stacco e hip thrust)
  "stacco-convenzionale", "stacco-sumo", "lomb-stacco-kb", "lomb-rack-pull", "rdl", "rdl-mono", "anca-rdl-bstance", "bst-stacco-kb",
  "hip-thrust", "hip-thrust-mono", "bst-hip-thrust", "anca-glute-bridge-bilanciere",
  // Affondo / split / step-up
  "split-squat", "bulgaro", "affondo-indietro", "affondo-laterale", "anca-affondo-avanti", "gin-affondo-avanti",
  "gin-affondo-camminato", "landmine-affondo", "step-up",
  // Spinta orizzontale
  "sp-panca-manubri", "gom-panca-presa-stretta", "sp-floor-press", "sp-push-up", "pm-piegamenti",
  // Spinta verticale
  "sp-military-press", "sp-press-kb-mono", "sp-landmine-press", "tor-landmine-press",
  // Trazione verticale
  "tor-trazioni", "sp-trazioni-assistite",
  // Trazione orizzontale (rematori)
  "tor-rematore-bilanciere", "tor-rematore-manubrio", "cerv-rematore-manubrio", "sp-rematore-manubrio",
  "tor-rematore-petto-appoggiato", "tor-rematore-landmine", "tor-rematore-cavo-seduto", "tor-rematore-inverso", "sp-rematore-inverso",
];
