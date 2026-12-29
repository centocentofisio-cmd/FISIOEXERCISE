/*
  Database esercizi – CUFFIA DEI ROTATORI (elastico ai polsi, flessione crociata, extrarotazione a 90°)
  ------------------------------------------------
  Stesso formato di esercizi.js (vedi intestazione lì). Gli id hanno prefisso "cuf-"; distretto Spalla.
  Cerca "cuffia" o "elastico ai polsi" nella ricerca per vederli tutti insieme a quelli di esercizi-spalla.js
  (sp-er-decubito, sp-er-elastico, sp-er-90-90, sp-full-can, sp-wall-slide, sp-diagonale-d2...).

  Principio dell'elastico teso tra i polsi: l'anello intorno ai polsi va tenuto in tensione spingendo
  le mani in fuori (abduzione orizzontale ed extrarotazione isometriche) mentre si esegue il movimento
  principale. Negli studi EMG l'aggiunta di questa spinta isometrica aumenta l'attività di infraspinato,
  dentato anteriore e trapezio inferiore e riduce quella del grande pettorale (Kim 2023; Uysal 2022).
  Gli studi misurano wall slide e wall push-up plus: per la flessione in piedi senza muro non ci sono
  dati EMG pubblicati indicizzati (ricerca Europe PMC, dicembre 2026) e il razionale è per analogia.

  Fonti verificate su Europe PMC (autori, rivista, anno, volume, pagine), dicembre 2026.
  Testi: originali, scritti per NC Fisioterapia.
*/
window.ESERCIZI = (window.ESERCIZI || []).concat((function () {

const R = {
  uysal: "Uysal Ö, Akoğlu AS, Kara D, Sezik AÇ, Çalık M, Düzgün İ. Theraband applications for improved upper extremity wall-slide exercises. J Athl Train 2022;57(8):795-803",
  kim: "Kim SH, Cynn HS, Yi CH, Lee JH, Baik SM. Comparison of the effects of isometric horizontal abduction on shoulder muscle activity during wall push-up plus and wall slide in individuals with scapular winging. J Sport Rehabil 2023;32(4):395-401",
  reinold04: "Reinold MM, Wilk KE, Fleisig GS et al. Electromyographic analysis of the rotator cuff and deltoid musculature during common shoulder external rotation exercises. J Orthop Sports Phys Ther 2004;34(7):385-394",
  sung: "Sung JH, Kim GT, Shin H, Lee D, Wang J. The effects of shoulder abduction angle and elastic band resistance on shoulder muscle activity during external rotation exercises. Sci Rep 2026;16(1):4707",
  wilk: "Wilk KE, Meister K, Andrews JR. Current concepts in the rehabilitation of the overhead throwing athlete. Am J Sports Med 2002;30(1):136-151",
  higgins: "Higgins M, Greer C. Proprioceptive neuromuscular facilitation for the upper extremity and scapula: review and update on rehabilitation of shoulder pathology. Int J Sports Phys Ther 2025;20(9):1407-1419",
  escamilla: "Escamilla RF, Yamashiro K, Paulos L, Andrews JR. Shoulder muscle activity and function in common shoulder rehabilitation exercises. Sports Med 2009;39(8):663-685",
  byram: "Byram IR, Bushnell BD, Dugger K et al. Preseason shoulder strength measurements in professional baseball pitchers: identifying players at risk for injury. Am J Sports Med 2010;38(7):1375-1382",
  ellenbecker: "Ellenbecker TS, Davies GJ. The application of isokinetics in testing and rehabilitation of the shoulder complex. J Athl Train 2000;35(3):338-350",
  cools: "Ellenbecker TS, Cools A. Rehabilitation of shoulder impingement syndrome and rotator cuff injuries: an evidence-based review. Br J Sports Med 2010;44(5):319-327",
  kimPark: "Kim D, Park S. Selective activation of the subscapularis muscle: a cross-sectional observational study. Healthcare (Basel) 2025;13(11):1349",
  mendez: "Mendez-Rebolledo G, Araya-Quintanilla F, Guzmán-Muñoz E et al. Comparative electromyographic study of scapular stabilizing muscles during five main rehabilitation exercises. Am J Phys Med Rehabil 2024;103(6):502-509",
  zourdos: "Zourdos MC et al. Novel resistance training-specific rating of perceived exertion scale measuring repetitions in reserve. J Strength Cond Res 2016;30(1):267-275",
};
const M = {
  dolore: "Dolore durante l'esercizio su NPRS 0-10: accettabile fino a 3-4/10 se torna ai valori di base entro 24 ore",
  rir: "Resistenza dell'elastico (colore) o kg e ripetizioni a RPE 7-8 (RIR 2-3), registrati per seduta (Zourdos 2016)",
  erir: "Forza isometrica con dinamometro manuale (kg o N) di extrarotazione e intrarotazione, stessa posizione a ogni test: rapporto ER/IR (riferimento isocinetico circa 0,66-0,75 nella spalla sana; Ellenbecker 2000) e differenza tra lati",
  er90: "Forza isometrica di extrarotazione da prono a 90° di abduzione con dinamometro manuale, per lato: negli atleti overhead una forza ER pre-stagionale più bassa e un rapporto ER prona/IR più basso si associano a infortuni del lancio (Byram 2010)",
  rom: "Escursione attiva in flessione o extrarotazione con goniometro o inclinometro da smartphone (gradi), confronto con il lato sano",
};

return [
/* ===================== ELASTICO TESO TRA I POLSI ===================== */
{
  id: "cuf-flessione-elastico-polsi",
  nome: "Flessione di spalla con elastico teso tra i polsi",
  alias: "Shoulder flexion with wrist band, banded overhead raise, flessione con miniband ai polsi, elastico ai polsi",
  muscoli: "Infraspinato e piccolo rotondo (isometria in extrarotazione), deltoide anteriore e posteriore, dentato anteriore, trapezio inferiore",
  primario: "Spalla", secondari: ["Toracico"],
  pattern: ["Analitico"], catena: "Aperta", carico: "In scarico", lateralita: "Bilaterale",
  attrezzatura: ["Elastico"],
  regime: ["Concentrico", "Eccentrico", "Isometrico"], obiettivo: ["Controllo motorio", "Forza"],
  fase: ["Intermedia", "Avanzata"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "In piedi, un elastico ad anello (miniband) intorno ai polsi, gomiti estesi, palmi uno di fronte all'altro e mani distanziate quanto le spalle. Si mette in tensione l'elastico spingendo i polsi in fuori e la si mantiene per tutta la serie; da lì si sollevano le braccia in avanti fino sopra la testa e si scende lentamente. La cuffia lavora in isometria di extrarotazione mentre il deltoide solleva il braccio, cioè nella sua funzione di centratura della testa omerale durante l'elevazione.",
  cue: ["Prima allarga i polsi e tendi l'elastico, poi sali", "L'elastico non si deve mai allentare", "Coste giù: non inarcare la schiena per salire", "Spalle lontane dalle orecchie", "Scendi in 3 secondi"],
  errori: ["Elastico che si allenta in alto (si perde il lavoro della cuffia)", "Iperestensione lombare per guadagnare gradi", "Elevazione della spalla (trapezio superiore dominante)", "Gomiti flessi o mani che si avvicinano in salita"],
  progressioni: ["cuf-flessione-crociata", "Elastico più resistente", "Manubri leggeri in mano con elastico ai polsi", "cuf-wall-walk-elastico"],
  regressioni: ["cuf-wall-slide-elastico-polsi", "sp-flessione-bastone", "Escursione fino a 90°"],
  metriche: [M.rom, M.dolore, M.rir],
  rif: [R.kim, R.uysal, R.escamilla]
},
{
  id: "cuf-wall-slide-elastico-polsi",
  nome: "Wall slide con elastico ai polsi",
  alias: "Wall slide with Theraband at wrist, banded wall slide, scivolamento al muro con elastico, elastico ai polsi",
  muscoli: "Dentato anteriore, infraspinato, trapezio medio e inferiore; trapezio superiore poco attivo",
  primario: "Spalla", secondari: ["Toracico"],
  pattern: ["Spinta"], catena: "Chiusa", carico: "In scarico", lateralita: "Bilaterale",
  attrezzatura: ["Elastico"],
  regime: ["Concentrico", "Eccentrico", "Isometrico"], obiettivo: ["Controllo motorio"],
  fase: ["Precoce", "Intermedia"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "In piedi di fronte al muro, avambracci appoggiati con il bordo ulnare, elastico ad anello intorno ai polsi tenuto in tensione spingendo i polsi in fuori. Si fanno scivolare gli avambracci verso l'alto lungo il muro mantenendo la tensione e una leggera spinta nel muro, poi si torna lentamente. Rispetto al wall slide semplice, l'elastico ai polsi ha prodotto rapporti più favorevoli tra trapezio superiore e trapezio medio, inferiore e dentato anteriore (dentato circa 34% MVIC, trapezio superiore 0-15% MVIC; Uysal 2022). La spinta isometrica in abduzione orizzontale aumenta anche infraspinato, dentato e trapezio inferiore e riduce il grande pettorale (Kim 2023).",
  cue: ["Allarga i polsi e tieni l'elastico teso", "Spingi leggermente nel muro con gli avambracci", "Sali facendo ruotare le scapole in fuori", "Coste giù, collo rilassato"],
  errori: ["Elastico che si allenta salendo", "Iperestensione lombare", "Spalle alle orecchie", "Avambracci che si staccano dal muro"],
  progressioni: ["cuf-wall-walk-elastico", "Lift-off: in alto staccare le mani dal muro di 2-3 cm per 3 s", "cuf-flessione-elastico-polsi"],
  regressioni: ["sp-wall-slide", "Escursione fino a 90°"],
  metriche: ["Rapporti EMG di riferimento in soggetti sani (Uysal 2022): dentato anteriore ~34% MVIC, trapezio superiore 0-15% MVIC con elastico ai polsi", M.rom, M.dolore],
  rif: [R.uysal, R.kim]
},
{
  id: "cuf-wall-walk-elastico",
  nome: "Camminata al muro con elastico ai polsi",
  alias: "Banded wall walk, wall walk with wrist band, elastico ai polsi",
  muscoli: "Infraspinato, piccolo rotondo, dentato anteriore, trapezio inferiore, deltoide",
  primario: "Spalla", secondari: ["Toracico"],
  pattern: ["Analitico"], catena: "Chiusa", carico: "In scarico", lateralita: "Bilaterale",
  attrezzatura: ["Elastico"],
  regime: ["Isometrico", "Concentrico", "Eccentrico"], obiettivo: ["Controllo motorio", "Resistenza"],
  fase: ["Intermedia", "Avanzata"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "In piedi di fronte al muro, mani appoggiate all'altezza delle spalle e elastico ad anello intorno ai polsi in tensione. Si 'cammina' con le mani sul muro verso l'alto con piccoli passi alternati laterali e verticali, mantenendo l'elastico sempre teso, fino alla massima elevazione tollerata, e si torna giù allo stesso modo. Ogni passo lascia per un istante una sola mano a sostenere la tensione: aumenta il lavoro isometrico della cuffia e il controllo scapolare in elevazione.",
  cue: ["Passi piccoli: 5-10 cm", "L'elastico resta teso a ogni passo", "Spingi leggermente nel muro", "Coste giù, non inarcare"],
  errori: ["Mani che si avvicinano e allentano l'elastico", "Iperestensione lombare in alto", "Spalle che salgono verso le orecchie", "Passi troppo ampi"],
  progressioni: ["Elastico più resistente", "cuf-flessione-elastico-polsi", "Camminata in diagonale (alto-fuori)"],
  regressioni: ["cuf-wall-slide-elastico-polsi"],
  metriche: ["Tempo sotto tensione per serie (s) o numero di passi completati senza perdere la tensione", M.dolore],
  rif: [R.kim, R.uysal]
},
{
  id: "cuf-push-up-plus-elastico-polsi",
  nome: "Push-up plus al muro con elastico ai polsi",
  alias: "Wall push-up plus with isometric horizontal abduction, banded wall push-up plus, elastico ai polsi",
  muscoli: "Dentato anteriore, infraspinato, trapezio inferiore; meno grande pettorale",
  primario: "Spalla", secondari: [],
  pattern: ["Spinta"], catena: "Chiusa", carico: "In carico", lateralita: "Bilaterale",
  attrezzatura: ["Elastico"],
  regime: ["Concentrico", "Eccentrico", "Isometrico"], obiettivo: ["Controllo motorio", "Forza"],
  fase: ["Precoce", "Intermedia"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "In piedi di fronte al muro, mani appoggiate all'altezza e alla larghezza delle spalle, elastico ad anello intorno ai polsi tenuto in tensione spingendo i polsi in fuori. Si esegue un piegamento al muro e, a braccia tese, si aggiunge la fase 'plus' spingendo il muro lontano e protraendo le scapole. Nei soggetti con scapola alata l'aggiunta della spinta isometrica in fuori ha aumentato dentato anteriore, infraspinato e trapezio inferiore e ridotto il grande pettorale (Kim 2023).",
  cue: ["Polsi in fuori: l'elastico resta teso", "In fondo spingi il muro lontano con le scapole", "Corpo in linea dalla testa ai talloni", "Gomiti a 45° dal corpo"],
  errori: ["Elastico allentato durante il piegamento", "Fase plus assente", "Bacino che cede in avanti", "Scapole che si alzano verso le orecchie"],
  progressioni: ["sp-push-up-plus", "Push-up plus su rialzo con elastico ai polsi", "sp-push-up-plank-laterale"],
  regressioni: ["sp-wall-slide", "Solo fase plus al muro"],
  metriche: [M.rir, M.dolore],
  rif: [R.kim]
},

/* ===================== FLESSIONE CROCIATA E DIAGONALI ===================== */
{
  id: "cuf-flessione-crociata",
  nome: "Flessione con elastico incrociato tra le mani",
  alias: "Crossed band shoulder flexion, flessione crociata con elastico, elastico a X, banded cross flexion",
  muscoli: "Infraspinato, piccolo rotondo, deltoide posteriore e anteriore, trapezio medio e inferiore",
  primario: "Spalla", secondari: ["Toracico"],
  pattern: ["Analitico"], catena: "Aperta", carico: "In scarico", lateralita: "Bilaterale",
  attrezzatura: ["Elastico"],
  regime: ["Concentrico", "Eccentrico", "Isometrico"], obiettivo: ["Controllo motorio", "Forza"],
  fase: ["Intermedia", "Avanzata"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "In piedi, un elastico lungo incrociato a X davanti al corpo: la mano destra impugna il capo che parte da sinistra e viceversa, pollici in fuori. L'incrocio fa sì che l'elastico tiri le mani verso il centro e in rotazione interna; si apre leggermente (mani alla larghezza delle spalle, avambracci ruotati in fuori) e si sale in flessione fino sopra la testa mantenendo l'apertura, poi si scende lentamente. Rispetto all'anello ai polsi la tensione cresce di più salendo e si regola accorciando i capi. Il razionale (spinta isometrica in extrarotazione e abduzione orizzontale durante l'elevazione) deriva da studi su wall slide e push-up plus con elastico (Kim 2023; Uysal 2022): per questa variante non ci sono dati EMG specifici.",
  cue: ["Pollici in fuori, apri l'elastico prima di salire", "Le mani restano alla larghezza delle spalle", "Coste giù", "Scendi lento contrastando l'elastico"],
  errori: ["Mani che si avvicinano in alto", "Iperestensione lombare", "Spalle alle orecchie", "Elastico troppo duro: perdita della traiettoria"],
  progressioni: ["Elastico più resistente o capi più corti", "Flessione crociata in semi-inginocchio o in appoggio monopodalico", "cuf-diagonale-d1"],
  regressioni: ["cuf-flessione-elastico-polsi", "cuf-wall-slide-elastico-polsi"],
  metriche: [M.rom, M.rir, M.dolore],
  rif: [R.kim, R.uysal]
},
{
  id: "cuf-diagonale-d1",
  nome: "Diagonale PNF D1 in flessione con elastico",
  alias: "PNF D1 flexion, flessione crociata in diagonale, cross-body diagonal raise",
  muscoli: "Deltoide anteriore, grande pettorale capo clavicolare, sottoscapolare, bicipite; dentato anteriore",
  primario: "Spalla", secondari: ["Toracico"],
  pattern: ["Rotazione/anti-rotazione"], catena: "Aperta", carico: "In scarico", lateralita: "Unilaterale",
  attrezzatura: ["Elastico", "Cavo"],
  regime: ["Concentrico", "Eccentrico"], obiettivo: ["Controllo motorio", "Forza"],
  fase: ["Intermedia", "Avanzata", "Ritorno allo sport"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "In piedi, elastico ancorato in basso dietro e di lato rispetto al braccio da trattare. Si parte con braccio esteso, abdotto e intraruotato accanto all'anca omolaterale, palmo verso dietro; si porta la mano in diagonale verso l'alto davanti al viso fino sopra la spalla opposta (flessione, adduzione ed extrarotazione), come per pettinarsi dal lato opposto, e si torna lentamente. Completa la diagonale D2 (sp-diagonale-d2): insieme coprono le due diagonali funzionali dell'arto superiore.",
  cue: ["Parti dall'anca, arriva sopra la spalla opposta", "Ruota il pollice verso l'alto mentre sali", "Busto fermo: non ruotare il tronco", "Ritorno lento in 3 secondi"],
  errori: ["Rotazione del tronco al posto della spalla", "Elevazione della scapola a fine movimento", "Gomito che si flette molto (diventa un curl)"],
  progressioni: ["Elastico più resistente", "Esecuzione in semi-inginocchio o monopodalico", "Diagonale con fase veloce concentrica e lenta eccentrica"],
  regressioni: ["Diagonale D1 da supino senza resistenza", "Escursione ridotta fino all'altezza della spalla"],
  metriche: [M.rir, M.dolore],
  rif: [R.higgins]
},

/* ===================== EXTRAROTAZIONE A 90° ===================== */
{
  id: "cuf-er-90-prono",
  nome: "Extrarotazione prona a 90° di abduzione con manubrio",
  alias: "Prone external rotation at 90° abduction, prone ER 90, ER a 90 gradi prono",
  muscoli: "Infraspinato, piccolo rotondo, sovraspinato, deltoide posteriore; trapezio medio e inferiore",
  primario: "Spalla", secondari: [],
  pattern: ["Analitico"], catena: "Aperta", carico: "In scarico", lateralita: "Unilaterale",
  attrezzatura: ["Manubri"],
  regime: ["Concentrico", "Eccentrico", "Isometrico"], obiettivo: ["Forza", "Ipertrofia"],
  fase: ["Intermedia", "Avanzata", "Ritorno allo sport"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "Prono sul lettino, braccio abdotto a 90° con il gomito appoggiato al bordo del lettino (o su un asciugamano arrotolato) e flesso a 90°, avambraccio che pende verso il pavimento con un manubrio leggero. Si ruota esternamente portando l'avambraccio in avanti e in alto fino all'orizzontale, si tiene 1 s e si torna lentamente. È uno degli esercizi di extrarotazione studiati con EMG intramuscolare (Reinold 2004) e la stessa posizione è usata per il test di forza ER prona negli atleti overhead (Byram 2010).",
  cue: ["Gomito fermo sul bordo del lettino", "Ruota come una porta che si apre: il gomito è il cardine", "Scapola indietro e in basso prima di partire", "Scendi in 3 secondi"],
  errori: ["Gomito che scende o si sposta durante la rotazione", "Spalla che si solleva in protrazione dal lettino", "Carico eccessivo con compenso in estensione del gomito", "Dolore anteriore a fine extrarotazione"],
  progressioni: ["sp-er-90-90", "Carico maggiore (RPE 7-8)", "Isometria a fine escursione 5 × 10 s"],
  regressioni: ["sp-er-decubito", "Extrarotazione prona a 45° di abduzione", "Escursione ridotta"],
  metriche: [M.er90, M.erir, M.rir],
  rif: [R.reinold04, R.byram, R.ellenbecker]
},
{
  id: "cuf-er-90-supino",
  nome: "Extrarotazione a 90° da supino con elastico",
  alias: "Supine 90/90 external rotation with band, ER a 90 gradi supino",
  muscoli: "Infraspinato, piccolo rotondo, sovraspinato; scapola stabilizzata dal lettino",
  primario: "Spalla", secondari: [],
  pattern: ["Analitico"], catena: "Aperta", carico: "In scarico", lateralita: "Unilaterale",
  attrezzatura: ["Elastico"],
  regime: ["Concentrico", "Eccentrico", "Isometrico"], obiettivo: ["Controllo motorio", "Forza"],
  fase: ["Intermedia", "Avanzata"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "Supino, braccio abdotto a 90° appoggiato sul lettino con un asciugamano sotto il gomito, gomito flesso a 90°; l'elastico è ancorato in basso verso i piedi (o tenuto dall'altra mano) e tira l'avambraccio in rotazione interna. Si ruota esternamente portando il dorso della mano verso il lettino accanto alla testa e si torna lentamente. Il lettino stabilizza la scapola: è il passaggio intermedio tra extrarotazione a 0° e 90/90 in piedi. A 90° di abduzione aumentano sovraspinato, trapezio superiore e dentato rispetto a 0°, e con elastico più resistente aumentano sovraspinato e infraspinato (Sung 2026).",
  cue: ["Gomito appoggiato e fermo", "Spalla schiacciata sul lettino", "Ruota fino a dove non senti pizzicare davanti", "Ritorno lento"],
  errori: ["Spalla che si stacca dal lettino in avanti", "Gomito che scivola verso il fianco", "Iperestensione lombare a fine escursione"],
  progressioni: ["sp-er-90-90", "cuf-er-90-prono", "Elastico più resistente"],
  regressioni: ["sp-extrarotazione-bastone", "Extrarotazione supina a 45° di abduzione"],
  metriche: [M.erir, M.rom, M.dolore],
  rif: [R.sung, R.reinold04]
},
{
  id: "cuf-er-90-stabilizzazione-ritmica",
  nome: "Stabilizzazione ritmica a 90/90",
  alias: "Rhythmic stabilization 90/90, perturbazioni a 90 gradi, isometria ritmica ER a 90",
  muscoli: "Cuffia dei rotatori (co-contrazione di extra e intrarotatori), deltoide, stabilizzatori scapolari",
  primario: "Spalla", secondari: [],
  pattern: ["Analitico"], catena: "Aperta", carico: "In scarico", lateralita: "Unilaterale",
  attrezzatura: ["Corpo libero", "Elastico"],
  regime: ["Isometrico"], obiettivo: ["Controllo motorio"],
  fase: ["Intermedia", "Avanzata", "Ritorno allo sport"], specificita: "Gesto-specifico", gesto: "Lancio, pallavolo, tennis: posizione di caricamento",
  img: null,
  descrizione: "Supino o in piedi, braccio in posizione 90/90 (abduzione 90°, extrarotazione 90°, gomito 90°). Il terapista applica spinte brevi e imprevedibili in rotazione interna ed esterna sull'avambraccio (e poi anche in flessione ed estensione) e il paziente mantiene ferma la posizione senza cedere. In autonomia: elastico teso tenuto in posizione 90/90 mentre un compagno lo pizzica o lo tira a scatti. Allena la co-contrazione dinamica della cuffia nella posizione di caricamento degli sport overhead.",
  cue: ["Non lasciarti spostare: tieni la posizione", "Respira, non trattenere il fiato", "Gomito all'altezza della spalla", "Serie brevi: 3-5 × 15-30 s"],
  errori: ["Gomito che scende sotto la spalla", "Compenso di tronco", "Perturbazioni troppo forti all'inizio (si perde la posizione)"],
  progressioni: ["Da supino a in piedi", "A occhi chiusi", "In appoggio monopodalico o su superficie instabile", "sp-er-pliometrica"],
  regressioni: ["Stabilizzazione ritmica a 90° di flessione da supino", "sp-isometrie-cuffia"],
  metriche: ["Tempo di mantenimento senza perdere la posizione (s) per serie", M.dolore],
  rif: [R.wilk]
},
{
  id: "cuf-er-bilaterale-elastico",
  nome: "Extrarotazione bilaterale con elastico tra le mani",
  alias: "Bilateral external rotation with band, no money drill, ER bilaterale, elastico tra le mani",
  muscoli: "Infraspinato, piccolo rotondo, deltoide posteriore; trapezio medio e romboidi",
  primario: "Spalla", secondari: ["Toracico"],
  pattern: ["Analitico"], catena: "Aperta", carico: "In scarico", lateralita: "Bilaterale",
  attrezzatura: ["Elastico"],
  regime: ["Concentrico", "Eccentrico", "Isometrico"], obiettivo: ["Controllo motorio", "Forza", "Resistenza"],
  fase: ["Precoce", "Intermedia"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "In piedi, gomiti flessi a 90° e appoggiati ai fianchi (eventualmente con un asciugamano arrotolato tra gomito e fianco), palmi in alto, un elastico teso tra le mani. Si ruotano entrambi gli avambracci in fuori allontanando le mani, avvicinando leggermente le scapole, e si torna lentamente. Non richiede ancoraggi e lavora i due lati insieme. L'esecuzione a 0° con e senza asciugamano è tra quelle confrontate con EMG intramuscolare da Reinold 2004, che per infraspinato e piccolo rotondo indica come più efficace il decubito laterale (62% e 67% MVIC): questa variante è quindi soprattutto di controllo e volume, non di carico massimo.",
  cue: ["Gomiti incollati ai fianchi", "Apri le mani come un libro", "Petto alto, scapole leggermente indietro", "Ritorno lento"],
  errori: ["Gomiti che si staccano dal corpo", "Estensione lombare o spinta in avanti del bacino", "Polsi che si flettono al posto della rotazione"],
  progressioni: ["Elastico più resistente", "sp-er-elastico", "sp-band-pull-apart"],
  regressioni: ["sp-isometrie-cuffia", "sp-extrarotazione-bastone"],
  metriche: [M.erir, M.rir],
  rif: [R.reinold04, R.cools]
},
{
  id: "cuf-belly-press",
  nome: "Belly press isometrico (sottoscapolare)",
  alias: "Belly press, isometria del sottoscapolare, intrarotazione isometrica",
  muscoli: "Sottoscapolare; grande pettorale e deltoide come sinergici",
  primario: "Spalla", secondari: [],
  pattern: ["Analitico"], catena: "Aperta", carico: "In scarico", lateralita: "Unilaterale",
  attrezzatura: ["Corpo libero", "Piccoli attrezzi"],
  regime: ["Isometrico"], obiettivo: ["Controllo motorio", "Forza"],
  fase: ["Precoce", "Intermedia"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "In piedi o seduto, palmo della mano appoggiato sull'addome sotto le coste, polso dritto e gomito portato in avanti davanti al corpo. Si spinge la mano contro l'addome (intrarotazione) senza far arretrare il gomito, tenendo 5-10 s. Si può mettere una pallina morbida o un dinamometro a pressione tra mano e addome per dosare e misurare la spinta. Tra belly press, lift-off e prone wiper è risultato quello che attiva il sottoscapolare in modo più selettivo mantenendo stabile il centro di rotazione della testa omerale (Kim & Park 2025).",
  cue: ["Gomito avanti, davanti al corpo", "Polso dritto: spingi con la spalla, non con il polso", "Spinta progressiva, poi tieni", "Spalla bassa"],
  errori: ["Gomito che arretra dietro il piano del corpo (lavora il gran dorsale)", "Polso flesso", "Spalla che sale"],
  progressioni: ["sp-ir-elastico", "Intrarotazione isometrica a 45° e 90° di abduzione al muro"],
  regressioni: ["sp-isometrie-cuffia"],
  metriche: ["Forza di intrarotazione con dinamometro manuale o pressione su pallina/biofeedback (mmHg), per lato", M.erir],
  rif: [R.kimPark]
},
];
})());
