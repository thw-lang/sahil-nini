/* PROJECT ARMAN — frontend interactions only. */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toastEl = $("#toast");
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("show"), 2500);
  };

  // Progressive reveal cards
  $$(".reveal-trigger").forEach((button) => {
    button.addEventListener("click", () => {
      const panelId = button.getAttribute("aria-controls");
      const panel = document.getElementById(panelId);
      if (!panel) return;
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      button.setAttribute("aria-expanded", String(willOpen));
      button.innerHTML = willOpen
        ? 'Close this little bit <span>−</span>'
        : 'Open this little bit <span>↗</span>';
      if (willOpen) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      if (!willOpen) $$("video", panel).forEach((video) => video.pause());
    });
  });

  // Birthday letter modal
  const letterDialog = $("#letter-dialog");
  $("#letter-open")?.addEventListener("click", () => {
    if (typeof letterDialog.showModal === "function") letterDialog.showModal();
    else letterDialog.setAttribute("open", "");
  });
  $("#letter-close")?.addEventListener("click", () => letterDialog.close());
  letterDialog?.addEventListener("click", (event) => {
    if (event.target === letterDialog) letterDialog.close();
  });

  // Photo lightbox
  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightbox-image");
  $$(".photo-open").forEach((button) => {
    button.addEventListener("click", () => {
      const imagePath = button.dataset.full;
      if (!imagePath) return;
      lightboxImage.src = imagePath;
      if (typeof lightbox.showModal === "function") lightbox.showModal();
      else lightbox.setAttribute("open", "");
    });
  });
  $("#lightbox-close")?.addEventListener("click", () => lightbox.close());
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox?.addEventListener("close", () => { lightboxImage.src = ""; });

  // Small surprise reveal
  $("#surprise-trigger")?.addEventListener("click", (event) => {
    const note = $("#surprise-note");
    note.hidden = !note.hidden;
    event.currentTarget.innerHTML = note.hidden
      ? 'One last little thing <span>♡</span>'
      : 'That was the little thing <span>✓</span>';
  });

  // Gentle ambient petals. The page remains usable if animation is disabled.
  const petalLayer = $("#petal-layer");
  if (!reduceMotion && petalLayer) {
    const makePetal = () => {
      const petal = document.createElement("span");
      petal.className = "falling-petal";
      petal.textContent = Math.random() > 0.5 ? "✿" : "·";
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.fontSize = `${10 + Math.random() * 12}px`;
      petal.style.setProperty("--drift", `${-60 + Math.random() * 120}px`);
      petal.style.animationDuration = `${9 + Math.random() * 9}s`;
      petalLayer.appendChild(petal);
      window.setTimeout(() => petal.remove(), 19000);
    };
    window.setInterval(makePetal, 1450);
  }

  // Celebration burst on winning the mini-game
  const launchPetalBurst = () => {
    if (reduceMotion) return;
    const symbols = ["✿", "♡", "✧", "✿"];
    const originX = window.innerWidth / 2;
    const originY = window.innerHeight / 2;
    for (let i = 0; i < 18; i += 1) {
      const el = document.createElement("span");
      el.className = "burst-petal";
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${originX}px`;
      el.style.top = `${originY}px`;
      const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
      const dist = 110 + Math.random() * 170;
      el.style.setProperty("--bx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--by", `${Math.sin(angle) * dist}px`);
      el.style.setProperty("--br", `${-180 + Math.random() * 360}deg`);
      document.body.appendChild(el);
      window.setTimeout(() => el.remove(), 1450);
    }
  };

  // Lily-catching mini-game: tap/click five lilies before 20 seconds.
  const board = $("#game-board");
  const startButton = $("#game-start");
  const scoreDisplay = $("#score");
  const timeDisplay = $("#time-left");
  const statusDisplay = $("#game-status");
  const hint = $("#game-hint");
  let score = 0;
  let timeLeft = 20;
  let gameTimer = null;
  let spawnTimer = null;
  let gameActive = false;

  const updateStats = () => {
    scoreDisplay.innerHTML = `${score} <span>/ 5</span>`;
    timeDisplay.textContent = `${timeLeft}s`;
  };

  const clearTargets = () => $$(".lily-target", board).forEach((target) => target.remove());

  const finishGame = (won) => {
    gameActive = false;
    window.clearInterval(gameTimer);
    window.clearInterval(spawnTimer);
    clearTargets();
    board.classList.remove("is-active");
    hint.hidden = false;
    hint.innerHTML = won
      ? '<span>✿</span><br>you did it! a little garden for you ♡'
      : '<span>☾</span><br>the lilies are taking a nap. try again?';
    statusDisplay.textContent = won
      ? "Five lilies collected. Birthday mission accomplished!"
      : "Time is up — no pressure. You can give it another go.";
    startButton.textContent = won ? "Play again" : "Try again";
    startButton.disabled = false;
    if (won) {
      launchPetalBurst();
      showToast("Five lilies collected! Happy Birthday ♡");
    }
  };

  const spawnTarget = () => {
    if (!gameActive || board.clientWidth === 0) return;
    const target = document.createElement("button");
    target.type = "button";
    target.className = "lily-target";
    target.textContent = "✿";
    target.setAttribute("aria-label", "Catch this lily");
    const maxX = Math.max(8, board.clientWidth - 62);
    const maxY = Math.max(8, board.clientHeight - 62);
    target.style.left = `${8 + Math.random() * (maxX - 8)}px`;
    target.style.top = `${8 + Math.random() * (maxY - 8)}px`;
    target.addEventListener("click", () => {
      if (!gameActive) return;
      score += 1;
      updateStats();
      target.remove();
      if (score >= 5) finishGame(true);
      else if ($$(".lily-target", board).length === 0) spawnTarget();
    }, { once: true });
    board.appendChild(target);
  };

  const startGame = () => {
    window.clearInterval(gameTimer);
    window.clearInterval(spawnTimer);
    clearTargets();
    score = 0;
    timeLeft = 20;
    gameActive = true;
    updateStats();
    hint.hidden = true;
    board.classList.add("is-active");
    statusDisplay.textContent = "Go go go — catch those lilies!";
    startButton.textContent = "Game in progress…";
    startButton.disabled = true;
    spawnTarget();
    spawnTimer = window.setInterval(() => {
      if ($$(".lily-target", board).length < 2) spawnTarget();
    }, 900);
    gameTimer = window.setInterval(() => {
      timeLeft -= 1;
      updateStats();
      if (timeLeft <= 0) finishGame(score >= 5);
    }, 1000);
  };

  startButton?.addEventListener("click", startGame);
  // Background song: smooth fade-out on pause/video play, fade-in on start
  const bgMusic = $("#bg-music");
  const musicToggle = $("#music-toggle");
  const musicIcon = $("#music-icon");
  const musicLabel = $("#music-label");
  let userPausedMusic = false;
  let fadeTimer = null;
  const targetVolume = 1;

  const stopFade = () => {
    if (fadeTimer !== null) {
      window.clearInterval(fadeTimer);
      fadeTimer = null;
    }
  };

  const syncMusicButton = (playing) => {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    if (musicIcon) musicIcon.textContent = playing ? "♫" : "♪";
    if (musicLabel) musicLabel.textContent = playing ? "Song on" : "Play song";
  };

  const fadeToVolume = (endVolume, durationMs = 450, onDone = null) => {
    if (!bgMusic) return;
    stopFade();

    const startVolume = bgMusic.volume;
    const delta = endVolume - startVolume;
    if (Math.abs(delta) < 0.01 || durationMs <= 0) {
      bgMusic.volume = Math.max(0, Math.min(1, endVolume));
      if (typeof onDone === "function") onDone();
      return;
    }

    const stepMs = 30;
    const steps = Math.max(1, Math.round(durationMs / stepMs));
    let currentStep = 0;

    fadeTimer = window.setInterval(() => {
      currentStep += 1;
      const progress = Math.min(1, currentStep / steps);
      bgMusic.volume = Math.max(0, Math.min(1, startVolume + delta * progress));

      if (progress >= 1) {
        stopFade();
        if (typeof onDone === "function") onDone();
      }
    }, stepMs);
  };

  const playMusicSmooth = () => {
    if (!bgMusic || userPausedMusic) return;
    stopFade();
    if (bgMusic.paused) {
      bgMusic.volume = 0.05;
    }
    const promise = bgMusic.play();
    const startFadeIn = () => {
      syncMusicButton(true);
      fadeToVolume(targetVolume, 500);
    };

    if (promise && typeof promise.then === "function") {
      promise.then(startFadeIn).catch(() => syncMusicButton(false));
    } else {
      startFadeIn();
    }
  };

  const pauseMusicSmooth = (durationMs = 450) => {
    if (!bgMusic) return;
    syncMusicButton(false);
    if (bgMusic.paused) {
      stopFade();
      bgMusic.volume = targetVolume;
      return;
    }
    fadeToVolume(0, durationMs, () => {
      bgMusic.pause();
      bgMusic.volume = targetVolume;
    });
  };

  bgMusic?.addEventListener("play", () => syncMusicButton(true));
  bgMusic?.addEventListener("pause", () => syncMusicButton(false));

  $$("video").forEach((video) => {
    video.addEventListener("play", () => {
      if (bgMusic && !bgMusic.paused) {
        pauseMusicSmooth(400);
      }
    });
  });

  musicToggle?.addEventListener("click", (event) => {
    event.stopPropagation();
    if (!bgMusic) return;
    if (bgMusic.paused || (fadeTimer !== null && bgMusic.volume === 0)) {
      userPausedMusic = false;
      playMusicSmooth();
    } else {
      userPausedMusic = true;
      pauseMusicSmooth(450);
    }
  });

  playMusicSmooth();

  const unlockOnInteraction = () => {
    if (!userPausedMusic && bgMusic && bgMusic.paused) {
      playMusicSmooth();
    }
  };
  document.addEventListener("pointerdown", unlockOnInteraction, { once: true });
  document.addEventListener("keydown", unlockOnInteraction, { once: true });
})();
