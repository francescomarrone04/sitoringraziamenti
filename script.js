const scena = document.querySelector(".scena");
const posizione = document.getElementById("posizione");
const busta = document.getElementById("busta");
const lettera = document.getElementById("lettera");
const contenuto = document.getElementById("contenuto");
const pioggia = document.getElementById("pioggia");
const intro = document.getElementById("intro");
const suggerimento = document.getElementById("suggerimento");

let aperta = false;
let inLettura = false;

/* ---------- Pioggia di 0 e 1 ---------- */
function creaPioggia() {
  pioggia.innerHTML = "";
  const larghezza = window.innerWidth;
  const n = Math.max(10, Math.round(larghezza / 18));
  const passo = larghezza / n;

  for (let i = 0; i < n; i++) {
    const righe = 14 + Math.floor(Math.random() * 16);
    let testo = "";
    for (let r = 0; r < righe; r++) {
      testo += (Math.random() < 0.5 ? "0" : "1") + (r < righe - 1 ? "\n" : "");
    }

    const col = document.createElement("div");
    col.className = "colonna";
    col.textContent = testo;
    col.style.left = Math.round(i * passo + Math.random() * Math.max(0, passo - 14)) + "px";
    col.style.fontSize = 13 + Math.floor(Math.random() * 6) + "px";
    col.style.opacity = (0.35 + Math.random() * 0.55).toFixed(2);
    col.style.animationDuration = (4 + Math.random() * 5).toFixed(2) + "s";
    col.style.animationDelay = (-Math.random() * 8).toFixed(2) + "s";
    pioggia.appendChild(col);
  }
}

/* ---------- Posizioni ---------- */
// fa scendere la busta verso il basso per lasciare spazio alla lettera
function calcolaDiscesa() {
  // offsetTop ignora le trasformazioni: è la posizione "a riposo" della busta
  const top = posizione.offsetTop;
  const altezza = posizione.offsetHeight;
  const target = window.innerHeight - altezza - Math.max(40, window.innerHeight * 0.08);
  const scendi = Math.max(0, target - top);
  scena.style.setProperty("--scendi", scendi + "px");
  return top + scendi; // posizione finale (in alto) della busta
}

// dimensioni e posizione della lettera aperta, in base allo schermo
function calcolaLettera(bustaTop) {
  const vh = window.innerHeight;
  const altezzaTesto = contenuto.scrollHeight;
  const h = Math.min(altezzaTesto, vh - 32);
  const topSchermo = Math.max(16, Math.min((vh - h) / 2 - 30, vh - h - 16));
  lettera.style.setProperty("--lettera-h", h + "px");
  lettera.style.setProperty("--lettera-top", topSchermo - bustaTop + "px");
}

/* ---------- Apertura ---------- */
function apri() {
  if (aperta) return;
  aperta = true;

  // da qui in poi la busta non è più un pulsante
  busta.removeAttribute("role");
  busta.removeAttribute("tabindex");
  busta.removeAttribute("aria-label");
  intro.classList.add("nascosto");
  suggerimento.classList.add("nascosto");

  creaPioggia();
  const bustaTop = calcolaDiscesa();
  scena.classList.add("aperta");
  requestAnimationFrame(() => pioggia.classList.add("attiva"));

  setTimeout(() => scena.classList.add("uscita"), 650);
  setTimeout(() => {
    calcolaLettera(bustaTop);
    scena.classList.add("lettura");
    inLettura = true;
    document.getElementById("apriFoto").tabIndex = 0;
  }, 1500);
}

busta.addEventListener("click", apri);
busta.addEventListener("keydown", (e) => {
  if (!aperta && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    apri();
  }
});

/* ---------- Percorso fotografico ---------- */
// Ogni capitolo: prima la scritta, poi le sue foto una alla volta.
const CAPITOLI = [
  {
    scritta: "Eri partito bene....",
    foto: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13"]
  },
  {
    scritta: "Poi nel percorso qualcosa deve essere successo...",
    foto: ["14", "15", "16", "17", "18", "19", "20"]
  }
];

const TEMPO_FOTO = 1500;    // ogni quanto entra una nuova foto (ms)
const TEMPO_SCRITTA = 1600; // pausa dopo che compare la scritta (ms)

const apriFoto = document.getElementById("apriFoto");
const galleria = document.getElementById("galleria");
const chiudiFoto = document.getElementById("chiudiFoto");
const didascalia = document.getElementById("didascalia");
const pista = document.getElementById("pista");
const rivedi = document.getElementById("rivedi");
const finaleScorri = document.querySelector(".finale-scorri");

let giro = 0; // cambia a ogni avvio/chiusura per fermare la sequenza in corso

// precarica le foto così non "saltano" durante l'animazione
CAPITOLI.forEach((c) => c.foto.forEach((n) => { new Image().src = `foto/${n}.jpg`; }));

const attendi = (ms) => new Promise((ok) => setTimeout(ok, ms));
const doppioFrame = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));

async function avviaSequenza() {
  const mio = ++giro;
  const attivo = () => mio === giro;

  galleria.classList.remove("alla-fine");
  pista.innerHTML = "";
  didascalia.classList.remove("vista");
  let precedente = null;

  for (const capitolo of CAPITOLI) {
    // 1) la scritta (prima esce l'ultima foto del capitolo precedente)
    if (precedente) {
      const vecchia = precedente;
      vecchia.classList.replace("centro", "esce");
      setTimeout(() => vecchia.remove(), 1000);
      precedente = null;
    }
    didascalia.classList.remove("vista");
    await attendi(800);
    if (!attivo()) return;
    didascalia.textContent = capitolo.scritta;
    didascalia.classList.add("vista");
    await attendi(TEMPO_SCRITTA);
    if (!attivo()) return;

    // 2) le foto, una alla volta, da destra a sinistra
    for (const n of capitolo.foto) {
      const p = document.createElement("div");
      p.className = "polaroid entra";
      p.style.setProperty("--r", (Math.random() * 8 - 4).toFixed(1) + "deg");
      const img = document.createElement("img");
      img.src = `foto/${n}.jpg`;
      img.alt = "";
      p.appendChild(img);
      pista.appendChild(p);

      await doppioFrame();
      if (!attivo()) return;
      p.classList.replace("entra", "centro");
      if (precedente) {
        const vecchia = precedente;
        vecchia.classList.replace("centro", "esce");
        setTimeout(() => vecchia.remove(), 1000);
      }
      precedente = p;
      await attendi(TEMPO_FOTO);
      if (!attivo()) return;
    }
  }

  // 3) l'ultima foto esce e compare il collage completo
  if (precedente) precedente.classList.replace("centro", "esce");
  await attendi(700);
  if (!attivo()) return;
  finaleScorri.scrollLeft = 0;
  galleria.classList.add("alla-fine");
}

function mostraFoto(e) {
  e.stopPropagation();
  galleria.classList.add("visibile");
  chiudiFoto.focus();
  avviaSequenza();
}

function nascondiFoto() {
  giro++; // ferma la sequenza
  galleria.classList.remove("visibile", "alla-fine");
  setTimeout(() => { pista.innerHTML = ""; didascalia.classList.remove("vista"); }, 400);
  apriFoto.focus();
}

apriFoto.addEventListener("click", mostraFoto);
chiudiFoto.addEventListener("click", nascondiFoto);
rivedi.addEventListener("click", avviaSequenza);
galleria.addEventListener("keydown", (e) => {
  if (e.key === "Escape") nascondiFoto();
});

// se si ruota il telefono o si ridimensiona la finestra
let ritardo;
window.addEventListener("resize", () => {
  if (!aperta) return;
  clearTimeout(ritardo);
  ritardo = setTimeout(() => {
    creaPioggia();
    const bustaTop = calcolaDiscesa();
    if (inLettura) calcolaLettera(bustaTop);
  }, 200);
});
