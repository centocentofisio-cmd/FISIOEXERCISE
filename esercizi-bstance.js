/*
  Database esercizi – VARIANTI IN B-STANCE (kickstand / staggered stance)
  ------------------------------------------------
  Stesso formato di esercizi.js (vedi intestazione lì). Gli id hanno prefisso "bst-".
  B-stance: un arto avanti porta la maggior parte del carico, l'altro è arretrato (o avanzato nel caso
  di ponte e hip thrust) e appoggia solo il tallone o l'avampiede come "cavalletto" di equilibrio.
  È il gradino intermedio tra esercizio bilaterale e monopodalico: carica un arto alla volta con meno
  richiesta di equilibrio, quindi permette carichi più alti del monopodalico.
  Cerca "B-stance" o "kickstand" nella ricerca per vederli tutti, insieme a anca-rdl-bstance
  (stacco rumeno in B-stance, in esercizi-anca.js).

  Nota sulle evidenze: la ripartizione del carico tra i due arti in B-stance (indicata nella pratica
  come circa 70-80% sull'arto anteriore) NON è stata misurata in studi pubblicati indicizzati
  (ricerca Europe PMC, dicembre 2026). Le fonti citate riguardano l'esercizio di partenza (bilaterale
  o monopodalico) e i test usati come metrica. Per quantificarla in studio: due bilance pesapersone
  sotto i piedi in posizione iniziale, % = peso sull'arto anteriore / somma delle due letture.

  Fonti verificate su Europe PMC (autori, rivista, anno, volume, pagine), dicembre 2026.
  Testi: originali, scritti per NC Fisioterapia.
*/
window.ESERCIZI = (window.ESERCIZI || []).concat((function () {

const R = {
  zourdos: "Zourdos MC et al. Novel resistance training-specific rating of perceived exertion scale measuring repetitions in reserve. J Strength Cond Res 2016;30(1):267-275",
  neto: "Neto WK et al. Gluteus maximus activation during common strength and hypertrophy exercises: a systematic review. J Sports Sci Med 2020;19(1):195-203",
  collazo: "Collazo García CL, Rueda J, Suárez Luginick B, Navarro E. Differences in the electromyographic activity of lower-body muscles in hip thrust variations. J Strength Cond Res 2020;34(9):2449-2455",
  bourne: "Bourne MN et al. Impact of exercise selection on hamstring muscle activation. Br J Sports Med 2017;51(13):1021-1028",
  eliassen: "Eliassen W, Saeterbakken AH, van den Tillaar R. Comparison of bilateral and unilateral squat exercises on barbell kinematics and muscle activation. Int J Sports Phys Ther 2018;13(5):871-881",
  speirs: "Speirs DE, Bennett MA, Finn CV, Turner AP. Unilateral vs. bilateral squat training for strength, sprints, and agility in academy rugby players. J Strength Cond Res 2016;30(2):386-392",
  freckleton: "Freckleton G, Cook J, Pizzari T. The predictive validity of a single leg bridge test for hamstring injuries in Australian Rules Football players. Br J Sports Med 2014;48(8):713-717",
  heelRise: "Hébert-Losier K, Wessman C, Alricsson M, Svantesson U. Updated reliability and normative values for the standing heel-rise test in healthy adults. Physiotherapy 2017;103(4):446-452",
  calfReview: "Hébert-Losier K, Newsham-West RJ, Schneiders AG, Sullivan SJ. Raising the standards of the calf-raise test: a systematic review. J Sci Med Sport 2009;12(6):594-602",
};
const M = {
  rir: "Carico per 6-10 ripetizioni a RPE 7-8 (RIR 2-3), registrato per lato: progressione nel tempo e differenza tra lati (Zourdos 2016)",
  lsi: "Indice di simmetria tra arti (LSI) = lato operato o debole / lato sano × 100 sullo stesso carico e numero di ripetizioni; obiettivo usato in riabilitazione ≥ 90%",
  bilance: "Ripartizione del carico in posizione iniziale con due bilance pesapersone (% sull'arto anteriore): utile per standardizzare la posizione tra sedute",
};

return [
{
  id: "bst-hip-thrust",
  nome: "Hip thrust in B-stance",
  alias: "B-stance hip thrust, kickstand hip thrust, staggered stance hip thrust",
  muscoli: "Grande gluteo e ischiocrurali dell'arto di lavoro; gluteo medio per la stabilità del bacino",
  primario: "Anca", secondari: ["Ischiocrurali"],
  pattern: ["Hinge"], catena: "Chiusa", carico: "In scarico", lateralita: "Split stance",
  attrezzatura: ["Bilanciere", "Manubri", "Smith"],
  regime: ["Concentrico", "Isometrico"], obiettivo: ["Forza", "Ipertrofia"],
  fase: ["Intermedia", "Avanzata"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "Spalle appoggiate al bordo della panca, carico sulle anche. Il piede dell'arto di lavoro è piantato con ginocchio a circa 90° in alto; l'altro piede è avanzato di mezzo passo e appoggia solo il tallone con la punta sollevata, come cavalletto. Si estendono le anche fino ad allineare spalle, anche e ginocchio di lavoro e si scende controllando. Permette di caricare un arto alla volta con carichi più alti dell'hip thrust monopodalico e senza la rotazione del bacino tipica del monopodalico.",
  cue: ["Il tallone avanti appoggia appena: spingi con il piede dietro", "Coste giù, muovi solo le anche", "Bacino orizzontale: non ruota verso il lato scarico", "Pausa di 1 s in alto"],
  errori: ["Spingere con il tallone di appoggio (diventa un hip thrust bilaterale)", "Iperestensione lombare in alto", "Rotazione o caduta del bacino dal lato scarico", "Ginocchio di lavoro che cade verso l'interno"],
  progressioni: ["hip-thrust-mono", "Carico maggiore", "Isometria in alto 3-5 × 20-30 s"],
  regressioni: ["hip-thrust", "bst-ponte-gluteo"],
  metriche: [M.rir, M.lsi],
  rif: [R.neto, R.collazo, R.zourdos]
},
{
  id: "bst-ponte-gluteo",
  nome: "Ponte gluteo in B-stance",
  alias: "B-stance glute bridge, kickstand glute bridge",
  muscoli: "Grande gluteo e ischiocrurali dell'arto di lavoro; gluteo medio",
  primario: "Anca", secondari: ["Ischiocrurali", "Core"],
  pattern: ["Hinge"], catena: "Chiusa", carico: "In scarico", lateralita: "Split stance",
  attrezzatura: ["Corpo libero", "Manubri", "Bilanciere", "Elastico"],
  regime: ["Concentrico", "Isometrico"], obiettivo: ["Controllo motorio", "Forza"],
  fase: ["Precoce", "Intermedia"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "Supino a terra, piede di lavoro appoggiato con ginocchio flesso a circa 90°, l'altro piede avanzato di mezzo passo con solo il tallone a terra e la punta sollevata. Si solleva il bacino fino ad allineare spalle, anche e ginocchio di lavoro, si tiene 1-2 s e si scende. È il passaggio tra ponte bilaterale e monopodalico: adatto alle fasi precoci per iniziare a caricare un lato alla volta senza la richiesta di stabilità del monopodalico.",
  cue: ["Spingi il pavimento con il piede piantato", "Il tallone avanti è solo un appoggio", "Bacino orizzontale, non ruota", "Sali finché ginocchio, anca e spalla sono in linea"],
  errori: ["Spinta dal tallone avanzato", "Iperestensione lombare al posto dell'estensione d'anca", "Bacino che cade dal lato scarico"],
  progressioni: ["ponte-gluteo-mono", "bst-hip-thrust", "Manubrio o bilanciere sulle anche"],
  regressioni: ["ponte-gluteo"],
  metriche: ["Ripetizioni a esaurimento o tenuta isometrica in alto (s) per lato, confronto tra lati", M.lsi],
  rif: [R.neto]
},
{
  id: "bst-squat",
  nome: "Squat in B-stance (kickstand squat)",
  alias: "B-stance squat, kickstand squat, staggered stance squat",
  muscoli: "Quadricipite e grande gluteo dell'arto anteriore; adduttori; gluteo medio",
  primario: "Ginocchio", secondari: ["Anca"],
  pattern: ["Squat"], catena: "Chiusa", carico: "In carico", lateralita: "Split stance",
  attrezzatura: ["Manubri", "Kettlebell", "Bilanciere", "Landmine"],
  regime: ["Eccentrico", "Concentrico"], obiettivo: ["Forza", "Ipertrofia"],
  fase: ["Intermedia", "Avanzata"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "In piedi, piede anteriore piantato, piede posteriore arretrato di mezzo passo con il tallone sollevato e la punta all'altezza del tallone anteriore. Carico in goblet, ai fianchi o in front rack. Si scende in squat portando il peso sull'arto anteriore fino a coscia circa parallela, con il ginocchio che avanza sopra il piede, e si risale spingendo con tutto il piede anteriore. Differisce dallo split squat perché il piede dietro è vicino e scarico: il movimento resta uno squat, non un affondo.",
  cue: ["Il piede dietro è un cavalletto, non spinge", "Ginocchio anteriore in linea con il secondo dito", "Busto alto, scendi in verticale", "Spingi con tutto il piede anteriore"],
  errori: ["Spostare il carico sull'arto posteriore in salita", "Valgo del ginocchio anteriore", "Bacino che ruota verso il lato arretrato", "Tallone anteriore che si stacca"],
  progressioni: ["gin-squat-mono-box", "bulgaro", "Carico maggiore"],
  regressioni: ["goblet-squat", "box-squat"],
  metriche: [M.rir, M.lsi, M.bilance],
  rif: [R.eliassen, R.speirs, R.zourdos]
},
{
  id: "bst-stacco-kb",
  nome: "Stacco da terra in B-stance",
  alias: "B-stance / kickstand deadlift (kettlebell, trap bar, manubri)",
  muscoli: "Grande gluteo, ischiocrurali e quadricipite dell'arto anteriore; erettori spinali in isometria",
  primario: "Anca", secondari: ["Lombare", "Ischiocrurali", "Ginocchio"],
  pattern: ["Hinge"], catena: "Chiusa", carico: "In carico", lateralita: "Split stance",
  attrezzatura: ["Kettlebell", "Manubri", "Bilanciere"],
  regime: ["Eccentrico", "Concentrico"], obiettivo: ["Forza", "Ipertrofia"],
  fase: ["Intermedia", "Avanzata"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "Kettlebell (o due manubri, o trap bar) a terra all'altezza del mezzo piede anteriore. Piede posteriore arretrato con tallone sollevato. Si afferra il carico con anche indietro e ginocchio anteriore flesso più che nello stacco rumeno, schiena neutra, e ci si alza estendendo insieme anca e ginocchio dell'arto anteriore. Rispetto al B-stance RDL parte ogni ripetizione da terra e coinvolge di più il quadricipite: utile come primo stacco monolaterale caricato e per chi non controlla ancora la fase eccentrica lunga dell'RDL.",
  cue: ["Peso sul tallone anteriore", "Petto alto, schiena lunga prima di tirare", "Spingi il pavimento e porta le anche avanti", "Riappoggia il carico a ogni ripetizione"],
  errori: ["Flessione lombare in partenza", "Carico che si sposta sull'arto posteriore", "Rotazione del bacino", "Ginocchio anteriore che cede in valgo"],
  progressioni: ["anca-rdl-bstance", "rdl-mono", "Trap bar con carico maggiore"],
  regressioni: ["lomb-stacco-kb", "anca-hinge-bastone"],
  metriche: [M.rir, M.lsi],
  rif: [R.bourne, R.zourdos]
},
{
  id: "bst-good-morning",
  nome: "Good morning in B-stance",
  alias: "B-stance / kickstand good morning",
  muscoli: "Ischiocrurali e grande gluteo dell'arto anteriore; erettori spinali in isometria",
  primario: "Ischiocrurali", secondari: ["Anca", "Lombare"],
  pattern: ["Hinge"], catena: "Chiusa", carico: "In carico", lateralita: "Split stance",
  attrezzatura: ["Bilanciere", "Elastico", "Smith"],
  regime: ["Eccentrico", "Concentrico"], obiettivo: ["Forza", "Ipertrofia"],
  fase: ["Intermedia", "Avanzata"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "Bilanciere sulle spalle (o elastico sotto il piede anteriore e dietro al collo), piede posteriore arretrato con tallone sollevato. Ginocchio anteriore leggermente flesso e fisso, si porta il bacino indietro inclinando il tronco con schiena neutra fino a sentire allungamento degli ischiocrurali anteriori, poi si torna su. Il carico sulle spalle allunga il braccio di leva: sviluppa gli ischiocrurali in allungamento con carichi più bassi dell'RDL.",
  cue: ["Gomiti sotto il bilanciere, schiena lunga", "Anche indietro, ginocchio fermo", "Fermati quando il bacino inizia a ruotare o la schiena a curvarsi", "Torna su spingendo le anche avanti"],
  errori: ["Flessione lombare", "Ginocchio anteriore che si estende o si flette durante il movimento", "Carico sull'arto posteriore"],
  progressioni: ["Carico maggiore", "Eccentrica lenta 3-4 s"],
  regressioni: ["good-morning-elastico", "good-morning"],
  metriche: [M.rir],
  rif: [R.bourne, R.zourdos]
},
{
  id: "bst-ponte-ischio",
  nome: "Ponte ischiocrurali in B-stance su rialzo",
  alias: "B-stance hamstring bridge, kickstand single leg hamstring bridge",
  muscoli: "Ischiocrurali (in accorciamento, a ginocchio quasi esteso) e grande gluteo dell'arto di lavoro",
  primario: "Ischiocrurali", secondari: ["Anca"],
  pattern: ["Hinge"], catena: "Chiusa", carico: "In scarico", lateralita: "Split stance",
  attrezzatura: ["Corpo libero", "Manubri"],
  regime: ["Concentrico", "Isometrico"], obiettivo: ["Forza", "Resistenza"],
  fase: ["Precoce", "Intermedia"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "Supino, tallone dell'arto di lavoro su una panca o un rialzo di circa 50-60 cm con ginocchio flesso di circa 20°. L'altro tallone appoggia sul rialzo poco più vicino al corpo, con ginocchio più flesso, e serve solo da cavalletto. Si spinge con il tallone di lavoro sollevando il bacino e si torna giù. È la regressione del ponte monopodalico su rialzo (single leg hamstring bridge), utile per accumulare volume sugli ischiocrurali prima del test monopodalico.",
  cue: ["Spingi giù con il tallone di lavoro", "L'altro tallone appoggia appena", "Bacino orizzontale", "Sali e scendi con lo stesso ritmo"],
  errori: ["Spinta dall'arto di appoggio", "Iperestensione lombare", "Crampo: fermarsi e ridurre l'escursione o accorciare la serie"],
  progressioni: ["anca-ponte-ischio-mono", "Manubrio sulle anche"],
  regressioni: ["ponte-gluteo"],
  metriche: ["Ripetizioni a esaurimento per lato (stesso protocollo del single leg hamstring bridge: tallone su rialzo di ~60 cm, ginocchio flesso ~20°) e differenza tra lati; nel test monopodalico un punteggio pre-stagionale più basso si associa a successivo infortunio agli ischiocrurali (Freckleton 2014)", M.lsi],
  rif: [R.freckleton]
},
{
  id: "bst-calf-raise",
  nome: "Calf raise in B-stance",
  alias: "B-stance / kickstand / staggered stance calf raise",
  muscoli: "Tricipite surale (gastrocnemio e soleo) dell'arto anteriore",
  primario: "Piede e caviglia", secondari: [],
  pattern: ["Analitico"], catena: "Chiusa", carico: "In carico", lateralita: "Split stance",
  attrezzatura: ["Corpo libero", "Manubri", "Kettlebell", "Smith"],
  regime: ["Concentrico", "Eccentrico", "Isometrico"], obiettivo: ["Forza", "Ipertrofia", "Resistenza"],
  fase: ["Precoce", "Intermedia"], specificita: "Generale", gesto: "",
  img: null,
  descrizione: "In piedi, avampiede dell'arto di lavoro a terra o su un rialzo, l'altro piede arretrato di mezzo passo con solo la punta appoggiata. Manubrio nella mano del lato di lavoro o mani al muro. Si sale sulle punte dell'arto anteriore il più in alto possibile e si scende in 2-3 s. Passaggio tra calf raise bilaterale e monopodalico: permette di caricare un lato alla volta quando l'equilibrio o la forza non bastano ancora per il monopodalico.",
  cue: ["Sali dritto sopra l'alluce e il secondo dito", "La punta dietro serve solo per l'equilibrio", "Sali il più in alto possibile, scendi lento", "Ginocchio esteso per il gastrocnemio, flesso per il soleo"],
  errori: ["Spingere con il piede posteriore", "Inversione della caviglia in salita (peso sul bordo esterno)", "Escursione incompleta"],
  progressioni: ["pc-calf-raise-mono", "Manubrio più pesante", "Avampiede su rialzo per l'escursione completa"],
  regressioni: ["pc-calf-raise"],
  metriche: ["Heel-rise test monopodalico a esaurimento come riferimento del monopodalico: mediana 24 ripetizioni nei maschi e 21 nelle femmine sani, differenza tra giorni ±6 ripetizioni (Hébert-Losier 2017)", M.lsi],
  rif: [R.heelRise, R.calfReview]
},
];
})());
