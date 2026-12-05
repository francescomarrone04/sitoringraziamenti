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

  busta.setAttribute("aria-label", "Lettera aperta");
  busta.setAttribute("aria-disabled", "true");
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
  }, 1500);
}

busta.addEventListener("click", apri);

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
