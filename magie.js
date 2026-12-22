// Données reprises du game design document de Sylphara. Chaque texte : [français, anglais].
const ELEMENTS = {
  eau: ["Eau", "Water"], air: ["Air", "Air"], feu: ["Feu", "Fire"], terre: ["Terre", "Earth"]
};
const STATES = { up: ["Favorisé", "Favoured"], mix: ["Nuancé", "Mixed"], down: ["Pénalisé", "Hindered"] };

const SEASONS = {
  printemps: { name: ["Printemps", "Spring"], fx: {
    terre: ["up", "Fatigue réduite au minage, chance de minerai rare", "Less fatigue when mining, chance of rare ore"],
    eau: ["up", "L'arrosage tient deux jours, chance de pêche rare", "Watering lasts two days, chance of a rare catch"],
    air: ["up", "Déplacements légèrement plus rapides", "Slightly faster movement"],
    feu: ["mix", "Machines un peu plus rapides, mais la nourriture rend moins de mana et de PV", "Machines run a little faster, but food restores less mana and HP"] } },
  ete: { name: ["Été", "Summer"], fx: {
    feu: ["up", "Plus de dégâts sur les monstres, nourriture plus énergétique, machines plus rapides", "More damage to monsters, more energy from food, faster machines"],
    eau: ["mix", "La nourriture rend plus de mana et de PV, mais arroser coûte plus de mana", "Food restores more mana and HP, but watering costs more mana"],
    terre: ["mix", "Un rocher peut en faire apparaître un autre, mais l'arrosage prend plus de temps", "Mining a rock can spawn another, but watering takes longer"],
    air: ["down", "Chaque action peut échouer en consommant quand même le mana", "Any action can fail and still use up its mana"] } },
  automne: { name: ["Automne", "Autumn"], fx: {
    air: ["up", "Déplacements beaucoup plus rapides, attaques à plus longue portée", "Much faster movement, longer attack range"],
    eau: ["mix", "Un peu plus de butin à la pêche, mais minage et bûcheronnage plus coûteux en mana", "Slightly more fishing loot, but mining and woodcutting cost more mana"],
    feu: ["mix", "Les machines consomment moins de carburant, mais attaquer coûte un peu plus de mana", "Machines burn less fuel, but attacking costs slightly more mana"],
    terre: ["mix", "Déplacements plus rapides, mais les récoltes peuvent être abîmées", "Faster movement, but crops can be damaged"] } },
  hiver: { name: ["Hiver", "Winter"], fx: {
    eau: ["up", "Déplacements plus rapides, plus de dégâts sur les monstres", "Faster movement, more damage to monsters"],
    air: ["mix", "Un peu plus rapide en mine, mais bûcheronnage et pêche ralentis", "Slightly faster in mines, but slower woodcutting and fishing"],
    terre: ["mix", "Un peu plus de butin en mine, mais les récoltes peuvent être abîmées", "Slightly more mining loot, but crops can be damaged"],
    feu: ["down", "Attaquer et arroser coûtent plus de mana", "Attacking and watering cost more mana"] } }
};

const ACTIVITIES = [
  [["Agriculture", "Farming"], {
    eau: ["Récoltes de meilleure qualité", "Better quality crops"], air: ["Chance de double récolte", "Chance of a double harvest"],
    feu: ["Pousse plus rapide", "Faster growth"], terre: ["Légers bonus partout", "Small bonuses across the board"] }],
  [["Minage", "Mining"], {
    eau: ["Lent", "Slow"], air: ["En zone", "Hits an area"], feu: ["Rapide", "Fast"], terre: ["Équilibré", "Balanced"] }],
  [["Pêche", "Fishing"], {
    eau: ["Rapide", "Fast"], air: ["Prises de meilleure qualité", "Better quality catches"],
    feu: ["Plus lente", "Slower"], terre: ["Chance de plusieurs prises à la fois", "Chance of several catches at once"] }],
  [["Cueillette", "Foraging"], {
    eau: ["Objets de meilleure qualité", "Better quality items"], air: ["Chance de double butin", "Chance of double loot"],
    feu: ["Geste plus rapide", "Quicker gathering"], terre: ["Légers bonus partout", "Small bonuses across the board"] }],
  [["Bûcheronnage", "Woodcutting"], {
    eau: ["Moins efficace, mais parfois des matériaux rares", "Less efficient, but sometimes rare materials"],
    air: ["Abat plusieurs arbres fins d'un coup", "Fells several thin trees at once"],
    feu: ["Abattage rapide, plus coûteux en énergie", "Fast felling, costs more energy"],
    terre: ["Stable, moins coûteux en mana", "Steady, costs less mana"] }],
  [["Combat", "Combat"], {
    eau: ["Dash défensif et meilleure esquive", "Defensive dash and better dodging"], air: ["Dégâts plus bas", "Lower damage"],
    feu: ["Dégâts qui augmentent vite", "Damage that ramps up fast"], terre: ["Dégâts équilibrés", "Balanced damage"] }]
];

const root = document.documentElement;
const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};

let lang = store.get("lang") || (navigator.language.startsWith("fr") ? "fr" : "en");
let element = ELEMENTS[store.get("element")] ? store.get("element") : "air";
let season = "printemps";

function render() {
  const n = lang === "fr" ? 0 : 1;
  root.lang = lang;
  root.dataset.element = element;
  document.title = document.body.dataset[lang];
  document.querySelector(`[name=el][value=${element}]`).checked = true;
  soundLabel();
  renderBugs();
  if ($("cvpdf")) { // page CV : le PDF téléchargé prend les couleurs de l'élément
    const en = n ? "-en" : "";
    $("cvpdf").href = element === "air" ? `CV-Erwann-Tomaz${en.toUpperCase()}.pdf` : `assets/cv-${element}${en}.pdf`;
    $("cvpdf").download = `CV-Erwann-Tomaz${en.toUpperCase()}.pdf`;
    return;
  }
  root.dataset.season = season; // couleurs du petit paysage
  for (const b of $("seasons").children) {
    b.textContent = SEASONS[b.value].name[n];
    b.setAttribute("aria-pressed", b.value === season);
  }
  $("effects").innerHTML = Object.entries(SEASONS[season].fx).map(([el, fx]) =>
    `<button type="button" class="row${el === element ? " me" : ""}" value="${el}" aria-pressed="${el === element}"><img src="assets/${el}-tete.svg" alt=""><b>${ELEMENTS[el][n]}</b><span class="state">${STATES[fx[0]][n]}</span><span>${fx[1 + n]}</span></button>`).join("");
  $("acttitle").textContent = n
    ? `Playing as ${ELEMENTS[element][1]}, activity by activity`
    : `Jouer ${ELEMENTS[element][0]}, activité par activité`;
  $("acts").innerHTML = ACTIVITIES.map(([name, by]) => `<div><dt>${name[n]}</dt><dd>${by[element][n]}</dd></div>`).join("");
}

if ($("seasons")) {
  $("seasons").innerHTML = Object.keys(SEASONS).map(s => `<button type="button" value="${s}"></button>`).join("");
  $("seasons").addEventListener("click", e => { if (e.target.value) { season = e.target.value; render(); } });}
$("effects")?.addEventListener("click", e => {
  const el = e.target.closest(".row")?.value;
  if (!el || el === element) return;
  element = el; store.set("element", el); render();
  const row = document.querySelector(`.row[value=${el}]`);
  row.focus({ preventScroll: true });
  burst(row.querySelector("img"));
  elementSound();
});
$("picker").addEventListener("change", e => { element = e.target.value; store.set("element", element); render(); burst(e.target); elementSound(); });
$("lang").addEventListener("click", () => { lang = lang === "fr" ? "en" : "fr"; store.set("lang", lang); render(); });
// ---------- Easter eggs ----------
// Chasse aux bugs : trois bestioles cachées, trois rapports. Chaque texte : [français, anglais].
const BUGS = [
  { title: ["Le sylphe de feu arrose ses plantes avec des flammes", "The fire sylph waters its plants with flames"],
    severity: ["Mineure (critique pour les plantes)", "Minor (critical for the plants)"],
    steps: [["Choisir l'élément Feu.", "Choose the Fire element."], ["Regarder ce que le sylphe fait à son potager.", "Watch what the sylph does to its vegetable patch."], ["Attendre la récolte.", "Wait for the harvest."]],
    expected: ["Un potager en cendres.", "A vegetable patch in ashes."],
    actual: ["Les récoltes poussent plus vite.", "The crops grow faster."],
    status: ["Pas un bug : c'est écrit dans le GDD.", "Not a bug: it's in the GDD."] },
  { title: ["La maison de Sylphara tient debout", "The house in Sylphara is still standing"],
    severity: ["Cosmétique", "Cosmetic"],
    steps: [["Aller à « Quatre éléments, quatre saisons ».", "Go to “Four elements, four seasons”."], ["Observer l'angle des murs.", "Look at the angle of the walls."], ["Cliquer sur la maison.", "Click the house."]],
    expected: ["Elle s'écroule.", "It collapses."],
    actual: ["Quelqu'un éteint la lumière et vous regarde.", "Someone turns off the light and looks at you."],
    status: ["Ne sera pas corrigé : elle a du charme.", "Won't fix: it has charm."] },
  { title: ["Le visiteur cherche des bugs au lieu d'écrire à Erwann", "Visitor hunts bugs instead of writing to Erwann"],
    severity: ["Bloquante", "Blocker"],
    steps: [["Arriver en bas de la page.", "Reach the bottom of the page."], ["Voir l'adresse mail en très grand.", "See the very large email address."], ["Cliquer sur l'insecte juste à côté.", "Click the insect right next to it."]],
    expected: ["Un mail est envoyé.", "An email is sent."],
    actual: ["Un rapport de bug est ouvert.", "A bug report is opened."],
    status: ["À corriger par le visiteur.", "Assigned to the visitor."] }
];
const caught = new Set();
let openBug = null;

function renderBugs() {
  if (!$("bugs-left")) return;
  const n = lang === "fr" ? 0 : 1, left = BUGS.length - caught.size;
  for (const b of document.querySelectorAll(".bug")) {
    b.classList.toggle("caught", caught.has(+b.dataset.bug));
    b.setAttribute("aria-label", n ? "A bug!" : "Un bug !");
  }
  $("bugs-left").innerHTML = left
    ? (n ? `Rumour has it there ${left > 1 ? `are ${left} bugs` : "is 1 bug"} left on this site.` : `Il paraît qu'il reste ${left} bug${left > 1 ? "s" : ""} sur ce site.`)
    : (n ? 'All bugs found. <button type="button" id="again">Release them again</button>' : 'Tous les bugs sont trouvés. <button type="button" id="again">Les relâcher</button>');
}

function showReport(id) {
  const n = lang === "fr" ? 0 : 1, b = BUGS[id], row = (t, d) => `<dt>${t}</dt><dd>${d}</dd>`;
  const done = caught.size === BUGS.length;
  $("report").innerHTML = `<h2 id="report-title">${b.title[n]}</h2>
    <dl>${row(n ? "Bugs found" : "Bugs trouvés", `${caught.size} ${n ? "of" : "sur"} ${BUGS.length}`)}
    ${row(n ? "Severity" : "Gravité", b.severity[n])}
    ${row(n ? "Environment" : "Environnement", `${n ? "Screen" : "Écran"} ${innerWidth} × ${innerHeight}, ${ELEMENTS[element][n]}, ${SEASONS[season].name[n]}`)}
    ${row(n ? "Steps to reproduce" : "Étapes", `<ol>${b.steps.map(s => `<li>${s[n]}</li>`).join("")}</ol>`)}
    ${row(n ? "Expected result" : "Résultat attendu", b.expected[n])}
    ${row(n ? "Actual result" : "Résultat obtenu", b.actual[n])}
    ${row(n ? "Status" : "Statut", b.status[n])}</dl>
    ${done ? `<div class="end"><h3>${n ? "Build approved" : "Build validé"}</h3><p>${n ? "Three bugs out of three: you have a good eye. If you're looking for a tester who has one too, write to me." : "Trois bugs sur trois : vous avez l'œil. Si vous cherchez un testeur qui l'a aussi, écrivez-moi."}</p></div>` : ""}
    <p class="actions">${done ? `<a class="btn" href="mailto:ettomaz7@gmail.com">${n ? "Email me" : "M'écrire"}</a>` : ""}<button type="button" class="btn${done ? " alt" : ""}" id="close">${n ? "Close the report" : "Fermer le rapport"}</button></p>`;
}

document.addEventListener("click", e => {
  const bug = e.target.closest(".bug");
  if (bug) {
    openBug = +bug.dataset.bug;
    caught.add(openBug);
    burst(bug);
    popSound();
    renderBugs();
    showReport(openBug);
    $("report").showModal();
    $("report").scrollTop = 0;
  } else if (e.target.id === "close" || e.target.id === "report" || e.target.closest("#report a")) {
    $("report").close();
  } else if (e.target.id === "again") {
    caught.clear();
    renderBugs();
  }
  // Paysage : la maison, les arbres, les champignons, le soleil... réagissent au clic
  const fun = e.target.closest(".scene [data-fun]");
  if (!fun) return;
  if (fun.querySelector(":scope > .in")) {
    fun.classList.remove("on");
    fun.getBoundingClientRect(); // relance l'animation
    fun.classList.add("on");
  } else fun.classList.toggle("on");
});

// ---------- Ambiance sonore ----------
// Aucun fichier audio : le navigateur fabrique les sons. Tout est coupé tant que le visiteur ne clique pas sur le bouton.
const VOLUME = .8; // volume général, de 0 à 1
let audio = null, master, echo, noise, ambience = null, soundOn = false;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.random() * list.length | 0];

function setupAudio() {
  audio = new (window.AudioContext || window.webkitAudioContext)();
  const limiter = audio.createDynamicsCompressor();
  master = audio.createGain();
  master.gain.value = 0;
  master.connect(limiter).connect(audio.destination);
  // Écho doux, pour les carillons et les gouttes
  const size = audio.sampleRate * 2.4 | 0, room = audio.createBuffer(2, size, audio.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = room.getChannelData(c);
    for (let i = 0; i < size; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / size) ** 3;
  }
  echo = audio.createConvolver();
  echo.buffer = room;
  echo.connect(gain(.35, master));
  // Bruit rose : la matière du vent, du ruisseau, du feu et des feuilles. Le début et la fin se fondent.
  const n = audio.sampleRate * 6, fade = audio.sampleRate, raw = new Float32Array(n + fade);
  let a = 0, b = 0, c = 0;
  for (let i = 0; i < raw.length; i++) {
    const w = Math.random() * 2 - 1;
    a = .99765 * a + w * .099; b = .963 * b + w * .2965; c = .57 * c + w * 1.0527;
    raw[i] = (a + b + c + w * .1848) * .16;
  }
  noise = audio.createBuffer(1, n, audio.sampleRate);
  const out = noise.getChannelData(0);
  for (let i = 0; i < n; i++) {
    const k = i / fade;
    out[i] = k < 1 ? raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k) : raw[i];
  }
}

function gain(value, to) {
  const g = audio.createGain();
  g.gain.value = value;
  g.connect(to);
  return g;
}

// Bruit continu, filtré, dont le réglage ondule lentement
function bed(out, stops, { type, freq, q = .7, level, sway = 0, breath = 0, speed = .08 }) {
  const src = audio.createBufferSource(), filter = audio.createBiquadFilter(), g = gain(level, out);
  src.buffer = noise; src.loop = true;
  filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
  src.connect(filter).connect(g);
  src.start(0, Math.random() * 5);
  stops.push(src);
  for (const [amount, target, rate] of [[sway, filter.frequency, speed], [level * breath, g.gain, speed * 1.7]]) {
    if (!amount) continue;
    const lfo = audio.createOscillator();
    lfo.frequency.value = rate;
    lfo.connect(gain(amount, target));
    lfo.start();
    stops.push(lfo);
  }
}

// Une note : elle peut glisser de from à to, puis s'éteint
function note(out, { from, to = from, glide = .05, length, level, attack = .005, type = "sine", pan = 0, wet = 0, at = 0 }) {
  const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + glide);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + attack);
  g.gain.exponentialRampToValueAtTime(.0001, t + attack + length);
  let last = o.connect(g);
  if (audio.createStereoPanner) {
    const p = audio.createStereoPanner();
    p.pan.value = pan;
    last = last.connect(p);
  }
  last.connect(out);
  if (wet) last.connect(gain(wet, echo));
  o.start(t);
  o.stop(t + attack + length + .05);
}

function crackle(out) {
  const t = audio.currentTime, src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = gain(0, out), length = rnd(.006, .03);
  src.buffer = noise;
  f.type = "bandpass"; f.frequency.value = rnd(900, 4200); f.Q.value = rnd(1, 4);
  g.gain.setValueAtTime(rnd(.15, .95), t);
  g.gain.exponentialRampToValueAtTime(.0001, t + length);
  src.connect(f).connect(g);
  src.start(t, rnd(0, 5), length + .02);
}

const chime = (out, f, at = 0, level = .07) => {
  note(out, { from: f, length: 2.6, level, wet: .8, at, pan: rnd(-.6, .6) });
  note(out, { from: f * 2.76, length: .9, level: level * .3, wet: .5, at });
};
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];

// Un bruissement : une petite vague de bruit qui passe, puis le silence revient
function rustle(out, { freq, level, length, pan = 0 }) {
  const t = audio.currentTime, src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  src.buffer = noise; src.loop = true;
  f.type = "bandpass"; f.frequency.value = freq; f.Q.value = .9;
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + length * .4);
  g.gain.exponentialRampToValueAtTime(.0001, t + length);
  let last = src.connect(f).connect(g);
  if (audio.createStereoPanner) { const p = audio.createStereoPanner(); p.pan.value = pan; last = last.connect(p); }
  last.connect(out);
  src.start(t, rnd(0, 5));
  src.stop(t + length + .05);
}

// wait : temps entre deux sons, en millisecondes. beds : fond continu (seul l'air a un vrai souffle).
const SOUNDS = {
  air: { wait: [900, 3200],
    beds(o, s) { bed(o, s, { type: "bandpass", freq: 520, q: 1.4, level: .16, sway: 240, breath: .85, speed: .09 }); },
    play(o) {
      const n = pick([1, 2, 2, 3]), start = Math.random() * (SCALE.length - 3) | 0;
      for (let i = 0; i < n; i++) chime(o, SCALE[start + i], i * rnd(.14, .3), .075);
    } },
  eau: { wait: [18, 120],
    beds(o, s) { bed(o, s, { type: "bandpass", freq: 900, q: 1.2, level: .022, sway: 250, breath: .4, speed: .23 }); },
    play(o) {
      // Le ruisseau : une foule de bulles minuscules. De temps en temps, une vraie goutte qui résonne.
      const f = rnd(420, 1500);
      note(o, { from: f, to: f * rnd(1.15, 1.7), glide: .04, length: rnd(.025, .07), level: rnd(.014, .055), pan: rnd(-.7, .7), wet: .15 });
      if (Math.random() < .07) {
        const d = rnd(420, 820);
        note(o, { from: d, to: d * rnd(2, 2.7), glide: .08, length: .16, level: .15, pan: rnd(-.6, .6), wet: .9 });
      }
    } },
  feu: { wait: [30, 260],
    beds(o, s) { bed(o, s, { type: "lowpass", freq: 150, level: .13, sway: 40, breath: .5, speed: .35 }); },
    play(o) {
      for (let i = rnd(1, 5) | 0; i--;) setTimeout(() => ambience && crackle(o), rnd(0, 110));
      if (Math.random() < .06) note(o, { from: 190, to: 70, glide: .06, length: .12, level: .2, wet: .2 }); // une bûche
    } },
  terre: { wait: [700, 2600],
    beds() {},
    play(o) {
      if (Math.random() < .3) return rustle(o, { freq: rnd(2200, 4200), level: .13, length: rnd(1.1, 2.4), pan: rnd(-.7, .7) });
      const base = rnd(1900, 3300), pan = rnd(-.8, .8), up = Math.random() < .5, gap = rnd(.11, .2);
      for (let i = 0, n = rnd(2, 6) | 0; i < n; i++) {
        const f = base * rnd(.94, 1.08);
        note(o, { from: f, to: f * (up ? 1.3 : .76), glide: .07, attack: .012, length: .09, level: .13, pan, wet: .5, at: i * gap });
      }
    } }
};

function stopAmbience() {
  if (!ambience) return;
  const old = ambience;
  ambience = null;
  clearTimeout(old.timer);
  old.out.gain.setTargetAtTime(0, audio.currentTime, .35);
  setTimeout(() => { old.stops.forEach(s => s.stop()); old.out.disconnect(); }, 2500);
}

function playAmbience() {
  stopAmbience();
  const sound = SOUNDS[element], now = ambience = { out: gain(0, master), stops: [], timer: 0 };
  now.out.gain.setTargetAtTime(1, audio.currentTime, .5);
  sound.beds(now.out, now.stops);
  const next = () => {
    now.timer = setTimeout(() => {
      if (ambience !== now) return;
      if (audio.state === "running") sound.play(now.out);
      next();
    }, rnd(...sound.wait));
  };
  next();
}

// Petits sons d'interface, seulement si le son est activé
const ding = { air: [659, 988, 1319], eau: [523, 659, 880], feu: [392, 523, 659], terre: [440, 554, 659] };
function elementSound() {
  if (!soundOn) return;
  playAmbience();
  ding[element].forEach((f, i) => chime(master, f, i * .09, .07));
}
function popSound() {
  if (!soundOn) return;
  note(master, { from: 260, to: 900, glide: .06, length: .09, level: .25 });
  chime(master, 1046.5, .09, .07);
  chime(master, 1568, .18, .06);
}

function setSound(on) {
  if (on && !audio) setupAudio();
  soundOn = on;
  try { sessionStorage.setItem("sound", on ? "1" : ""); } catch {}
  if (on) {
    audio.resume();
    master.gain.setTargetAtTime(VOLUME, audio.currentTime, .3);
    playAmbience();
  } else {
    master.gain.setTargetAtTime(0, audio.currentTime, .15);
    stopAmbience();
  }
  soundLabel();
}
function soundLabel() {
  const text = lang === "fr" ? (soundOn ? "Couper le son" : "Activer le son") : (soundOn ? "Turn sound off" : "Turn sound on");
  $("sound").setAttribute("aria-pressed", soundOn);
  $("sound").setAttribute("aria-label", text);
  $("sound").title = text;
}
$("sound").addEventListener("click", () => setSound(!soundOn));
// Le son se met en pause quand on change d'onglet
document.addEventListener("visibilitychange", () => { if (audio && soundOn) document.hidden ? audio.suspend() : audio.resume(); });
// S'il était activé sur l'autre page, il reprend au premier clic (les navigateurs interdisent de le lancer tout seul)
try {
  if (sessionStorage.getItem("sound")) addEventListener("click", e => { if (!soundOn && !e.target.closest("#sound, a")) setSound(true); }, { once: true });
} catch {}

render();

// Mail : le lien ouvre le logiciel de mail, et l'adresse est copiée au cas où il n'y en a pas.
let toastTimer;
document.addEventListener("click", async e => {
  const link = e.target.closest('a[href^="mailto:"]');
  if (!link) return;
  const mail = link.href.slice(7), fr = lang === "fr";
  let copied = true;
  try { await navigator.clipboard.writeText(mail); } catch { copied = false; }
  $("toast").innerHTML = `<span>${copied ? (fr ? "Adresse copiée : " : "Address copied: ") : ""}${mail}</span>
    <a href="https://mail.google.com/mail/?view=cm&to=${mail}" target="_blank" rel="noopener">${fr ? "Écrire avec Gmail" : "Write with Gmail"}</a>`;
  $("toast").classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("on"), 12000);
});

// Étincelles : elles suivent la souris et bougent selon l'élément choisi.
// gravity > 0 : elles tombent ; < 0 : elles montent. sway : balancement. gap : pixels entre deux étincelles.
const MAGIC = {
  eau: { gravity: .05, sway: .1, colors: ["#74c8d2", "#d8fbff"], dark: "#17598a" },
  air: { gravity: -.004, sway: .9, colors: ["#b7afe8", "#ffffff"], dark: "#5743a6" },
  feu: { gravity: -.045, sway: .25, colors: ["#ff8a3c", "#ffd66b"], dark: "#d14a1c" },
  terre: { gravity: .018, sway: .7, colors: ["#a8d05a", "#ffd66b"], dark: "#4d8f2c" }
};
const GAP = 12, MAX = 110;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const canvas = $("sparks"), ctx = canvas.getContext("2d");
let sparks = [], last = null, running = false;

function resize() {
  const r = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * r; canvas.height = innerHeight * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
}
addEventListener("resize", resize);
resize();

function spark(x, y, power, onDark) {
  if (calm.matches || sparks.length >= MAX) return;
  const m = MAGIC[element], a = Math.random() * Math.PI * 2, v = Math.random() * power;
  const color = onDark ? (Math.random() < .3 ? "#ffd66b" : m.colors[Math.random() * 2 | 0]) : m.dark;
  sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: 4 + Math.random() * 7, age: 0,
    life: 35 + Math.random() * 35, phase: Math.random() * 6, color, m });
  if (!running) { running = true; requestAnimationFrame(tick); }
}

function burst(input) {
  const r = (input.closest("label") || input).getBoundingClientRect();
  for (let i = 0; i < 26; i++) spark(r.left + r.width / 2, r.top + r.width / 2, 4, true);
}

let before = 0;
function tick(now) {
  const dt = Math.min((now - before) / 16.7, 3) || 1;
  before = now;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  sparks = sparks.filter(s => (s.age += dt) < s.life);
  for (const s of sparks) {
    s.vy += s.m.gravity * dt; s.vx *= .97; s.vy *= .98;
    s.x += (s.vx + Math.sin(s.age / 9 + s.phase) * s.m.sway) * dt; s.y += s.vy * dt;
    const t = s.age / s.life, r = s.size * Math.sin(Math.PI * Math.min(t + .25, 1)), k = r * .14;
    ctx.globalAlpha = 1 - t * t;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - r);
    ctx.quadraticCurveTo(s.x + k, s.y - k, s.x + r, s.y); ctx.quadraticCurveTo(s.x + k, s.y + k, s.x, s.y + r);
    ctx.quadraticCurveTo(s.x - k, s.y + k, s.x - r, s.y); ctx.quadraticCurveTo(s.x - k, s.y - k, s.x, s.y - r);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  running = sparks.length > 0;
  if (running) requestAnimationFrame(tick);
}

addEventListener("pointermove", e => {
  if (e.pointerType === "touch") return;
  if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < GAP) return;
  last = { x: e.clientX, y: e.clientY };
  spark(e.clientX, e.clientY, .8, !!e.target.closest?.("[data-dark]"));
}, { passive: true });
addEventListener("pointerdown", e => {
  for (let i = 0; i < 9; i++) spark(e.clientX, e.clientY, 2.6, !!e.target.closest?.("[data-dark]"));
}, { passive: true });
