const YEAR = 2026;
const MONTH = 11; // 11 = Diciembre
let currentSimulatedDay = "real";
let countdownInterval;

const $ = id => document.getElementById(id);

/* ---------- Efectos visuales ---------- */
function confetti(list = ["💖", "✨", "🩵", "☁️", "🎉"], n = 30) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "confetti";
    s.textContent = list[Math.floor(Math.random() * list.length)];
    s.style.left = Math.random() * 100 + "vw";
    s.style.fontSize = 16 + Math.random() * 18 + "px";
    s.style.animationDuration = 2.2 + Math.random() * 2 + "s";
    s.style.animationDelay = Math.random() * 0.6 + "s";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 5500);
  }
}

function hearts(x, y, list = ["💖", "💗", "💕"]) {
  for (let i = 0; i < 6; i++) {
    const s = document.createElement("span");
    s.className = "rise";
    s.textContent = list[i % list.length];
    s.style.left = x + "px";
    s.style.top = y + "px";
    s.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1500);
  }
}

/* ---------- Arranque de la página ---------- */
document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  initPlaylist();
  initScratchCard();
  initGift();
  initDay3Secret();
  initMemoryGame();
  initCatchGame();
  initTriviaGame();
  initTicket();
  initReasons();

  updateNavLocks();
  openDay(todayIndex());
});

function todayIndex() {
  const d = getEffectiveDate();
  if (d.getFullYear() === YEAR && d.getMonth() === MONTH && d.getDate() >= 1 && d.getDate() <= 7) {
    return d.getDate();
  }
  return (d.getFullYear() === YEAR && d.getMonth() === MONTH && d.getDate() > 7) ? 7 : 1;
}

function setSimulatedDay(v) {
  currentSimulatedDay = String(v);
  updateNavLocks();
  openDay(currentSimulatedDay === "real" ? todayIndex() : parseInt(currentSimulatedDay, 10));
}

function getEffectiveDate() {
  if (currentSimulatedDay !== "real") {
    return new Date(YEAR, MONTH, parseInt(currentSimulatedDay, 10), 12, 0, 0);
  }
  return new Date();
}

function setupTabs() {
  document.querySelectorAll(".day-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      openDay(parseInt(tab.dataset.day, 10));
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function updateNavLocks() {
  const now = getEffectiveDate();
  document.querySelectorAll(".day-tab").forEach(tab => {
    const unlockDate = new Date(YEAR, MONTH, parseInt(tab.dataset.day, 10), 0, 0, 0);
    tab.classList.toggle("locked", now < unlockDate);
  });
}

function openDay(day) {
  document.querySelectorAll(".day-tab").forEach(t => {
    t.classList.toggle("active", parseInt(t.dataset.day, 10) === day);
  });

  document.querySelectorAll(".day-content").forEach(sec => sec.classList.add("hidden"));
  const lockedScreen = $("locked-screen");
  lockedScreen.classList.add("hidden");
  clearInterval(countdownInterval);

  const player = $("audio-player");
  if (day !== 1 && player) {
    player.pause();
    resetPlayButtons();
  }

  const section = $(`day-${day}`);
  if (!section) return;

  document.body.className = section.dataset.theme || "theme-day1";
  const unlockDate = new Date(YEAR, MONTH, day, 0, 0, 0);

  if (getEffectiveDate() < unlockDate) {
    lockedScreen.classList.remove("hidden");
    $("unlock-date-text").textContent = `${day} de Diciembre`;
    startCountdown(unlockDate);
  } else {
    section.classList.remove("hidden");
    if (day === 7) confetti(["⭐", "✨", "🌙"], 25);
  }
}

function startCountdown(target) {
  $("countdown-timer").classList.remove("hidden");
  $("cd-ready").classList.add("hidden");
  const pad = n => String(n).padStart(2, "0");

  const tick = () => {
    const diff = target - getEffectiveDate();
    if (diff <= 0) {
      clearInterval(countdownInterval);
      $("countdown-timer").classList.add("hidden");
      $("cd-ready").classList.remove("hidden");
      return;
    }
    $("cd-d").textContent = pad(Math.floor(diff / 864e5));
    $("cd-h").textContent = pad(Math.floor(diff / 36e5) % 24);
    $("cd-m").textContent = pad(Math.floor(diff / 6e4) % 60);
    $("cd-s").textContent = pad(Math.floor(diff / 1e3) % 60);
  };

  tick();
  countdownInterval = setInterval(tick, 1000);
}

/* ---------- DÍA 1: Playlist (NewJeans y LE SSERAFIM desde carpeta canciones/) ---------- */
const sp = s => "https://open.spotify.com/search/" + encodeURIComponent(s);

const groups = [
  {
    name: "NewJeans",
    emoji: "🍬",
    tracks: [
      { title: "How Sweet", artist: "NewJeans", audio: "canciones/how-sweet.mp3", url: sp("How Sweet NewJeans") },
      { title: "ETA", artist: "NewJeans", audio: "canciones/eta.mp3", url: sp("ETA NewJeans") },
      { title: "Supernatural", artist: "NewJeans", audio: "canciones/supernatural.mp3", url: sp("Supernatural NewJeans") }
    ]
  },
  {
    name: "LE SSERAFIM",
    emoji: "🌸",
    tracks: [
      { title: "Perfect Night", artist: "LE SSERAFIM", audio: "canciones/perfect-night.mp3", url: sp("Perfect Night LE SSERAFIM") },
      { title: "Boompala", artist: "LE SSERAFIM", audio: "canciones/boompala.mp3", url: sp("Boompala LE SSERAFIM") },
      { title: "CRAZY", artist: "LE SSERAFIM", audio: "canciones/crazy.mp3", url: sp("CRAZY LE SSERAFIM") }
    ]
  }
];

let currentPlayingKey = null;

function initPlaylist() {
  const tabsEl = $("artist-tabs");
  const player = $("audio-player");
  if (!tabsEl || !player) return;

  tabsEl.innerHTML = groups.map((g, idx) =>
    `<button type="button" class="artist-tab ${idx === 0 ? "active" : ""}" data-g="${idx}" role="tab">${g.emoji} ${g.name}</button>`
  ).join("");

  tabsEl.querySelectorAll(".artist-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      tabsEl.querySelectorAll(".artist-tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderTracks(parseInt(btn.dataset.g, 10));
    });
  });

  player.addEventListener("ended", resetPlayButtons);
  renderTracks(0);
}

function resetPlayButtons() {
  currentPlayingKey = null;
  document.querySelectorAll(".track-row").forEach(r => r.classList.remove("playing"));
  document.querySelectorAll(".pl-play").forEach(b => {
    b.textContent = "▶";
    b.setAttribute("aria-label", "Reproducir");
  });
}

function renderTracks(groupIndex) {
  const group = groups[groupIndex];
  const listEl = $("playlist");
  if (!group || !listEl) return;

  listEl.innerHTML = group.tracks.map((t, idx) => {
    const key = `${groupIndex}-${idx}`;
    const isPlaying = currentPlayingKey === key;
    return `
      <li class="track-row ${isPlaying ? "playing" : ""}">
        <span class="pl-emoji">${group.emoji}</span>
        <span class="pl-text"><b>${t.title}</b><small>${t.artist}</small></span>
        <span class="pl-actions">
          <button type="button" class="pl-play" data-key="${key}" data-src="${t.audio}" aria-label="${isPlaying ? "Pausar" : "Reproducir"} ${t.title}">${isPlaying ? "⏸" : "▶"}</button>
          <a class="pl-ext" href="${t.url}" target="_blank" rel="noopener" title="Abrir en Spotify" aria-label="Abrir ${t.title} en Spotify">↗</a>
        </span>
      </li>`;
  }).join("");

  listEl.querySelectorAll(".pl-play").forEach(btn => {
    btn.addEventListener("click", () => {
      const player = $("audio-player");
      const key = btn.dataset.key;
      const src = btn.dataset.src;

      if (currentPlayingKey === key && !player.paused) {
        player.pause();
        resetPlayButtons();
        return;
      }

      resetPlayButtons();
      currentPlayingKey = key;
      btn.textContent = "⏸";
      btn.closest(".track-row").classList.add("playing");

      player.src = src;
      player.play().catch(() => {
        $("quiz-msg").textContent = `No se encontró ${src} en tu carpeta canciones.`;
        resetPlayButtons();
      });
    });
  });
}

function checkQuiz(btn, ok) {
  if (ok) {
    btn.classList.add("right");
    $("quiz-msg").textContent = "";
    $("quiz-reward").classList.remove("hidden");
    confetti();
  } else {
    btn.classList.add("wrong");
    $("quiz-msg").textContent = "¡Casi! Intenta con otra opción 😉";
  }
}

/* ---------- DÍA 2: Raspa y gana ---------- */
function initScratchCard() {
  const canvas = $("scratch-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, "#bde0fe");
  grad.addColorStop(1, "#a2d2ff");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#3a6ea5";
  ctx.font = "600 18px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("☁️ Raspa aquí ☁️", canvas.width / 2, canvas.height / 2 + 6);

  let drawing = false;
  let done = false;

  const pos = e => {
    const r = canvas.getBoundingClientRect();
    const p = e.touches && e.touches[0] ? e.touches[0] : e;
    return [
      ((p.clientX - r.left) * canvas.width) / r.width,
      ((p.clientY - r.top) * canvas.height) / r.height
    ];
  };

  const scratch = e => {
    if (!drawing || done) return;
    if (e.cancelable) e.preventDefault();
    const [x, y] = pos(e);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
  };

  const end = () => {
    drawing = false;
    if (done) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    for (let i = 3; i < data.length; i += 40) {
      if (data[i] === 0) clear++;
    }
    if (clear / (data.length / 40) > 0.45) {
      done = true;
      canvas.style.transition = "opacity .5s";
      canvas.style.opacity = 0;
      confetti(["🍫", "☕", "✨"], 24);
    }
  };

  canvas.addEventListener("pointerdown", e => { drawing = true; scratch(e); });
  canvas.addEventListener("pointermove", scratch);
  window.addEventListener("pointerup", end);
  canvas.addEventListener("touchstart", e => { drawing = true; scratch(e); }, { passive: false });
  canvas.addEventListener("touchmove", scratch, { passive: false });
  canvas.addEventListener("touchend", end);
}

/* ---------- DÍA 3: Caja sorpresa + Misión secundaria de contraseña ---------- */
function initGift() {
  const giftBox = $("gift-box");
  if (!giftBox) return;
  const msgs = ["shhh, es sorpresa 🤫", "ni lo intentes, no te diré nada 😌", "búscame, te estoy esperando 💝"];
  let i = 0;

  giftBox.addEventListener("click", e => {
    hearts(e.clientX, e.clientY, ["🎁", "💖", "✨"]);
    $("gift-hint").textContent = msgs[i++ % msgs.length];
  });
}

function initDay3Secret() {
  const SECRET_PASS = "143branye";
  const SECRET_NOTE = "Me importas mucho, recuerdo cuando fuimos a comprarlo, se suponia que iba a comprar solo ropa para mi pero me es imposible no consentirte. Desde entonces nos ha acompañado a todos lados, tiene muchisimo valor sentimental para mí, espero que tambien puedas valorarlo tanto. Y que estes donde estes, sin importar la distancia, cada que lo uses sientas su calidez, como un abrazo de mi parte a la distancia..❤️‍🩹";

  const input = $("day3-pass-input");
  const btn = $("day3-pass-btn");
  const msg = $("day3-pass-msg");
  const noteBox = $("day3-secret-note");
  const noteText = $("day3-note-text");
  if (!input || !btn) return;

  if (noteText) noteText.textContent = SECRET_NOTE;

  const unlock = () => {
    const attempt = input.value.trim().toLowerCase();
    if (!attempt) {
      msg.textContent = "Escribe la contraseña primero 😉";
      return;
    }
    if (attempt === SECRET_PASS.toLowerCase()) {
      msg.textContent = "¡Contraseña correcta! ✨";
      noteBox.classList.remove("hidden");
      confetti(["🔐", "💌", "✨", "🩵"], 25);
    } else {
      msg.textContent = "Esa no es la contraseña, intenta de nuevo ☁️";
      input.style.animation = "shake .4s";
      setTimeout(() => { input.style.animation = ""; }, 400);
    }
  };

  btn.addEventListener("click", unlock);
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") unlock();
  });
}

/* ---------- DÍA 4: Mini juegos ---------- */
const notes = { memory: false, catch: false, word: false };

function noteDone(key) {
  if (notes[key]) return;
  notes[key] = true;
  $(key + "-reward").classList.remove("hidden");
  const count = Object.values(notes).filter(Boolean).length;
  $("notes-count").textContent = count;
  confetti(["💜", "✨", "🎵"], 20);
  if (count === 3) {
    $("final-note").classList.remove("hidden");
    setTimeout(() => confetti(["💌", "💖", "✨", "🌟"], 45), 400);
  }
}

// Juego 1: Memoria
let flipped = [];
let matched = 0;
let moves = 0;

function initMemoryGame() {
  const grid = $("memory-grid");
  if (!grid) return;
  const set = ["❤️", "🎵", "✨", "🐶", "☁️", "🌙"];

  [...set, ...set].sort(() => Math.random() - 0.5).forEach(emoji => {
    const card = document.createElement("div");
    card.className = "memory-card";
    card.textContent = "?";

    card.addEventListener("click", () => {
      if (card.classList.contains("flipped") || card.classList.contains("matched") || flipped.length === 2) return;
      card.classList.add("flipped");
      card.textContent = emoji;
      flipped.push([card, emoji]);

      if (flipped.length === 2) {
        $("moves").textContent = ++moves;
        setTimeout(() => {
          const [[a, ea], [b, eb]] = flipped;
          if (ea === eb) {
            [a, b].forEach(x => {
              x.classList.remove("flipped");
              x.classList.add("matched");
            });
            if (++matched === set.length) noteDone("memory");
          } else {
            [a, b].forEach(x => {
              x.classList.remove("flipped");
              x.textContent = "?";
            });
          }
          flipped = [];
        }, 650);
      }
    });

    grid.appendChild(card);
  });
}

// Juego 2: Atrapa corazones
function initCatchGame() {
  const area = $("catch-area");
  const btn = $("catch-start");
  if (!area || !btn) return;

  let score = 0;
  let time = 15;
  let spawn;
  let clock;

  btn.addEventListener("click", () => {
    score = 0;
    time = 15;
    $("catch-score").textContent = 0;
    $("catch-time").textContent = 15;
    btn.classList.add("hidden");

    spawn = setInterval(() => {
      const h = document.createElement("button");
      h.type = "button";
      h.className = "catch-heart";
      h.textContent = ["💖", "💗", "💕", "💜"][Math.floor(Math.random() * 4)];
      h.style.left = Math.random() * Math.max(20, area.clientWidth - 56) + "px";
      h.style.top = Math.random() * Math.max(20, area.clientHeight - 56) + "px";

      h.addEventListener("pointerdown", e => {
        e.preventDefault();
        h.classList.add("gone");
        $("catch-score").textContent = ++score;
        setTimeout(() => h.remove(), 300);
        if (score >= 12) finish(true);
      });

      area.appendChild(h);
      setTimeout(() => h.remove(), 1100);
    }, 550);

    clock = setInterval(() => {
      $("catch-time").textContent = --time;
      if (time <= 0) finish(false);
    }, 1000);
  });

  function finish(win) {
    clearInterval(spawn);
    clearInterval(clock);
    area.querySelectorAll(".catch-heart").forEach(h => h.remove());
    btn.classList.remove("hidden");
    btn.textContent = win ? "¡Otra vez! 💖" : "Casi… ¡intenta de nuevo!";
    if (win) noteDone("catch");
  }
}

// Juego 3: Trivia de 3 preguntas
const triviaQuestions = [
  {
    q: "¿Cuándo inició todo?",
    options: [
      { label: "07/12/22", ok: true },
      { label: "14/02/23", ok: false },
      { label: "01/01/22", ok: false }
    ]
  },
  {
    q: "¿Cuál de estos personajes son nuestros favoritos?",
    options: [
      { label: "Kuromi y Pochacco", ok: false },
      { label: "Cinnamoroll y MyMelody", ok: true },
      { label: "Pompompurin y la hola demonio", ok: false }
    ]
  },
  {
    q: "¿te amo?",
    options: [
      { label: "no.", ok: false },
      { label: "obvio siii!!", ok: true },
      { label: "tal vez..", ok: false }
    ]
  }
];

function initTriviaGame() {
  const qEl = $("trivia-question");
  const progEl = $("trivia-progress");
  const optsEl = $("trivia-options");
  const msgEl = $("trivia-msg");
  if (!qEl || !progEl || !optsEl) return;

  let step = 0;

  function renderStep() {
    const item = triviaQuestions[step];
    progEl.textContent = `Pregunta ${step + 1} de ${triviaQuestions.length}`;
    qEl.textContent = item.q;
    msgEl.textContent = "";
    optsEl.innerHTML = "";

    item.options.forEach(opt => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = opt.label;
      b.addEventListener("click", () => {
        if (opt.ok) {
          b.classList.add("right");
          optsEl.querySelectorAll("button").forEach(x => { x.disabled = true; });
          if (step < triviaQuestions.length - 1) {
            msgEl.textContent = "¡Correcto! Pasando a la siguiente...";
            step++;
            setTimeout(renderStep, 650);
          } else {
            msgEl.textContent = "¡Respondiste las 3 bien! 💖";
            noteDone("word");
          }
        } else {
          b.classList.add("wrong");
          msgEl.textContent = "Mmm no era esa, intenta de nuevo 😉";
        }
      });
      optsEl.appendChild(b);
    });
  }

  renderStep();
}

/* ---------- DÍA 5: Pase VIP (1 cupón sin poder negarse) ---------- */
function initTicket() {
  const btn = $("stamp-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    $("stamp").classList.add("on");
    btn.textContent = "¡Cupón sellado! 👑";
    confetti(["🎟️", "💖", "✨", "🍬"], 30);
  });
}

/* ---------- DÍA 6: 10 razones ---------- */
const reasons = [
  "La forma en que te brillan los ojos cuando hablas de algo que te emociona.",
  "Tus ocurrencias o las cosas graciosas que haces sin querer y me arregla cualquier mal día.",
  "Lo cómoda y segura que se sentia la vida cuando estaba a tu lado.",
  "Lo sumisa y lasciva que te ponias conmigo a pesar de lo seria y segura que te veias siempre",
  "Cómo cambiaba tu forma de ser y la voz para pedirme las cosas",
  "La capacidad de poder conversar sobre cualquier cosa sin aburrirnos.",
  "Tu sentido del humor y nuestras bromas internas.",
  "La forma en que me abrazabas y besabas.",
  "Tu corazón tan grande y precioso y esa belleza incomparable que te hace resaltar sea donde sea.",
  "Simplemente porque estar contigo hace que todo sea mejor."
];

let ri = 0;
const seen = new Set([0]);

function initReasons() {
  const card = $("reason-card");
  if (!card) return;

  $("reason-dots").innerHTML = reasons.map(() => "<i></i>").join("");

  const show = (dir, ev) => {
    ri = (ri + dir + reasons.length) % reasons.length;
    seen.add(ri);
    $("reason-number").textContent = `${ri + 1} / ${reasons.length}`;
    $("reason-text").textContent = reasons[ri];
    $("reason-hint").style.visibility = ri === reasons.length - 1 ? "hidden" : "visible";

    card.classList.remove("in-next", "in-prev");
    void card.offsetWidth;
    card.classList.add(dir > 0 ? "in-next" : "in-prev");

    [...$("reason-dots").children].forEach((d, i) => {
      d.className = i === ri ? "cur" : seen.has(i) ? "seen" : "";
    });

    const r = card.getBoundingClientRect();
    hearts(ev ? ev.clientX : r.left + r.width / 2, ev ? ev.clientY : r.top + r.height / 2);

    if (seen.size === reasons.length) {
      $("reason-final").classList.remove("hidden");
      if (ri === reasons.length - 1) confetti(["💚", "🌿", "✨", "💖"], 40);
    }
  };

  card.addEventListener("click", e => show(1, e));
  card.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      show(1);
    }
  });
  $("reason-next").addEventListener("click", e => show(1, e));
  $("reason-prev").addEventListener("click", e => show(-1, e));

  let sx = null;
  card.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  card.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) {
      card.dataset.swiped = "1";
      show(dx < 0 ? 1 : -1);
    }
    sx = null;
  });
  card.addEventListener("click", e => {
    if (card.dataset.swiped) {
      delete card.dataset.swiped;
      e.stopImmediatePropagation();
    }
  }, true);

  $("reason-text").textContent = reasons[0];
  $("reason-dots").children[0].className = "cur";
}