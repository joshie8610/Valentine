// Si algo falla, lo verás en consola. Pero esto evita que “se muera” todo.
(function () {
  // ---------- Util ----------
  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
  }

  // ---------- Corazones ----------
  const heartsLayer = document.getElementById("hearts-layer");
  const heartEmojis = ["💖", "💘", "💕", "💗", "💓", "💞"];

  function spawnHeart() {
    if (!heartsLayer) return;
    const el = document.createElement("div");
    el.className = "heart";
    el.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];

    const left = Math.random() * 100; // vw
    const size = 14 + Math.random() * 18; // px
    const duration = 4 + Math.random() * 4; // s
    const drift = (Math.random() * 2 - 1) * 80 + "px"; // -80..80

    el.style.left = left + "vw";
    el.style.fontSize = size + "px";
    el.style.animationDuration = duration + "s";
    el.style.setProperty("--drift", drift);

    heartsLayer.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000 + 200);
  }

  setInterval(spawnHeart, 450);

  // ---------- Confetti ----------
  const canvas = document.getElementById("confetti");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let confettiRunning = false;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function launchConfetti(ms = 1400) {
    if (!canvas || !ctx) return;

    const confetti = Array.from({ length: 180 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.2,
      r: 2 + Math.random() * 4,
      vy: 2 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 3,
      a: Math.random() * Math.PI * 2,
      va: (Math.random() - 0.5) * 0.2,
    }));

    confettiRunning = true;
    const start = performance.now();

    function frame(t) {
      if (!confettiRunning) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of confetti) {
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.va;

        const hue = (p.x + p.y) % 360;
        ctx.fillStyle = `hsl(${hue} 85% 60%)`;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillRect(-p.r, -p.r, p.r * 2.2, p.r * 1.2);
        ctx.restore();
      }

      if (t - start < ms) requestAnimationFrame(frame);
      else {
        confettiRunning = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    requestAnimationFrame(frame);
  }

  // ---------- Audio (m4a) ----------
  const music = document.getElementById("music");
  const btnMusic = document.getElementById("btn-music");
  let musicOn = false;

  function setMusicLabel() {
    if (!btnMusic) return;
    btnMusic.textContent = musicOn ? "🔊 Música: On" : "🔈 Música: Off";
  }
  setMusicLabel();

  async function playMusicWithFade() {
    if (!music) return;
    try {
      music.volume = 0;
      await music.play();
      musicOn = true;
      setMusicLabel();

      let vol = 0;
      const fade = setInterval(() => {
        vol = Math.min(1, vol + 0.05);
        music.volume = vol;
        if (vol >= 1) clearInterval(fade);
      }, 80);
    } catch (e) {
      // Si falla, normalmente es por “no user gesture” o archivo no encontrado
      console.log("Audio play error:", e);
      alert("No se pudo reproducir el audio. Verifica que exista 'music.m4a' en la carpeta.");
    }
  }

  if (btnMusic) {
    btnMusic.addEventListener("click", async () => {
      if (!music) return alert("No encuentro el elemento de audio.");
      try {
        if (!musicOn) {
          await playMusicWithFade();
        } else {
          music.pause();
          music.currentTime = 0;
          musicOn = false;
          setMusicLabel();
        }
      } catch (e) {
        console.log(e);
      }
    });
  }

  // ---------- Foto toggle + auto-hide si no existe ----------
  const photoWrap = document.getElementById("photoWrap");
  const btnPhoto = document.getElementById("btn-photo");
  const photo = document.getElementById("photo");
  let photoOn = true;

  function setPhotoLabel() {
    if (!btnPhoto) return;
    btnPhoto.textContent = photoOn ? "🖼️ Foto: On" : "🖼️ Foto: Off";
  }
  setPhotoLabel();

  if (btnPhoto) {
    btnPhoto.addEventListener("click", () => {
      photoOn = !photoOn;
      if (photoWrap) photoWrap.classList.toggle("hidden", !photoOn);
      setPhotoLabel();
    });
  }

  if (photo) {
    photo.addEventListener("error", () => {
      // Si no existe photo.jpg, escondemos sin romper nada
      photoOn = false;
      if (photoWrap) photoWrap.classList.add("hidden");
      setPhotoLabel();
    });
  }

  // ---------- Botón NO escapista ----------
  const btnNo = document.getElementById("btn-no");
  let dodgeCount = 0;
  const maxDodges = 6;

  function dodge() {
    if (!btnNo) return;
    if (dodgeCount >= maxDodges) return;

    dodgeCount += 1;

    const card = document.querySelector(".card");
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const pad = 14;
    const maxX = Math.max(0, rect.width - btnNo.offsetWidth - pad);
    const maxY = Math.max(0, rect.height - btnNo.offsetHeight - pad);

    const x = pad + Math.random() * maxX;
    const y = pad + Math.random() * maxY;

    btnNo.style.position = "absolute";
    btnNo.style.left = x + "px";
    btnNo.style.top = y + "px";
  }

  if (btnNo) {
    btnNo.addEventListener("mouseenter", dodge);
    btnNo.addEventListener("touchstart", (e) => {
      e.preventDefault();
      dodge();
    });
    btnNo.addEventListener("click", () => show("screen-no"));
  }

  // ---------- Flujo botones ----------
  const btnYes = document.getElementById("btn-yes");
  const btnSurprise = document.getElementById("btn-surprise");
  const btnOkay = document.getElementById("btn-okay");
  const btnStillNo = document.getElementById("btn-stillno");
  const btnFinalYes = document.getElementById("btn-final-yes");
  const btnBack = document.getElementById("btn-back");
  const btnRestart = document.getElementById("btn-restart");

  if (btnYes) {
    btnYes.addEventListener("click", async () => {
      launchConfetti(1600);
      show("screen-yes");
      // Si quieres que la voz suene cuando diga “Sí”, lo activamos aquí:
      await playMusicWithFade();
    });
  }

  if (btnSurprise) btnSurprise.addEventListener("click", () => show("screen-surprise"));

  if (btnOkay) {
    btnOkay.addEventListener("click", async () => {
      launchConfetti(1400);
      show("screen-yes");
      await playMusicWithFade();
    });
  }

  if (btnStillNo) btnStillNo.addEventListener("click", () => show("screen-stillno"));
  if (btnFinalYes) {
    btnFinalYes.addEventListener("click", async () => {
      launchConfetti(1600);
      show("screen-yes");
      await playMusicWithFade();
    });
  }
  if (btnBack) btnBack.addEventListener("click", () => show("screen-no"));

  if (btnRestart) {
    btnRestart.addEventListener("click", () => {
      dodgeCount = 0;
      if (btnNo) {
        btnNo.style.position = "relative";
        btnNo.style.left = "";
        btnNo.style.top = "";
      }
      // detener audio
      if (music) {
        music.pause();
        music.currentTime = 0;
      }
      musicOn = false;
      setMusicLabel();

      show("screen-main");
    });
  }
})();