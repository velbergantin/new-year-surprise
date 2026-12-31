(function () {
  "use strict";

  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  const screens = Array.from(document.querySelectorAll(".screen"));
  const totalScreens = screens.length;
  let currentScreen = 0;

  /* =========================================================
     AMBIENT CANVAS: PETALS, STARDUST, TAP HEARTS, FIREWORKS
  ========================================================= */
  const canvas = document.getElementById("ambient-canvas");
  const ctx = canvas.getContext("2d");
  const petals = [];
  const sparkles = [];
  const bursts = [];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbient() {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const petalCount = window.innerWidth < 768 ? 12 : 20;
    for (let i = 0; i < petalCount; i++) {
      petals.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 4 + Math.random() * 5,
        vy: 0.35 + Math.random() * 0.55,
        vx: -0.25 + Math.random() * 0.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.025,
        alpha: 0.16 + Math.random() * 0.28,
        color: Math.random() > 0.45 ? "#f4b8a8" : "#d84b5c"
      });
    }

    for (let i = 0; i < 26; i++) {
      sparkles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.025
      });
    }

    requestAnimationFrame(renderAmbient);
  }

  function spawnHeartBurst(x, y, count) {
    const n = count || 7;
    for (let i = 0; i < n; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
      const speed = 1.4 + Math.random() * 2.4;
      bursts.push({
        type: "heart",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        size: 6 + Math.random() * 6,
        life: 1,
        decay: 0.016 + Math.random() * 0.012,
        color: ["#ff9eb0", "#f6d59c", "#faf3ee", "#e65c73"][i % 4]
      });
    }
  }

  function spawnPetalShower(x, y) {
    for (let i = 0; i < 18; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.4;
      bursts.push({
        type: "petal",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        life: 1,
        decay: 0.012 + Math.random() * 0.008,
        color: i % 2 === 0 ? "#e63950" : "#f4b8a8"
      });
    }
  }

  function spawnFirework(x, y) {
    const colors = ["#ffe5b4", "#f4b8a8", "#ffffff", "#ffb3c1", "#ffd166"];
    const baseColor = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.12;
      const speed = 1.8 + Math.random() * 3.2;
      bursts.push({
        type: "spark",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 2,
        life: 1,
        decay: 0.018 + Math.random() * 0.01,
        color: i % 3 === 0 ? "#ffffff" : baseColor
      });
    }
  }

  function drawHeart(x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.8, 0, s * 1.5);
    ctx.bezierCurveTo(s * 1.1, s * 0.8, s, -s * 0.4, 0, s * 0.4);
    ctx.fill();
    ctx.restore();
  }

  function renderAmbient() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (const s of sparkles) {
      s.phase += s.speed;
      const a = 0.12 + (Math.sin(s.phase) + 1) * 0.22;
      ctx.fillStyle = `rgba(246, 213, 156, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of petals) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.015) * 0.25;
      p.rot += p.vrot;
      if (p.y > h + 16) {
        p.y = -16;
        p.x = Math.random() * w;
      }
      if (p.x < -16) p.x = w + 16;
      if (p.x > w + 16) p.x = -16;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.life -= b.decay;
      if (b.type === "spark") {
        b.vy += 0.045;
        b.vx *= 0.985;
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (b.type === "petal") {
        b.vy += 0.06;
        b.rot += 0.08;
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.size, b.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        b.vy -= 0.02;
        drawHeart(b.x, b.y, b.size, b.color, b.life);
      }

      if (b.life <= 0) bursts.splice(i, 1);
    }

    requestAnimationFrame(renderAmbient);
  }

  /* =========================================================
     HYDRATE TEXT, PHOTOS & FINAL VIDEO FROM config.js
  ========================================================= */
  const lightboxMap = {};

  function hydrateContent() {
    document.getElementById("cd-heading").textContent = cfg.countdown.heading;
    document.getElementById("cd-subtitle").textContent = cfg.countdown.subtitle;
    document.getElementById("btn-open-surprise").textContent = cfg.countdown.buttonText;
    document.getElementById("cd-zero-msg").textContent = cfg.countdown.zeroMessage;

    document.getElementById("hero-line1").textContent = cfg.hero.line1;
    document.getElementById("hero-line2").textContent = cfg.hero.line2;
    document.getElementById("hero-hint").textContent = cfg.hero.hintText;
    document.getElementById("hero-next").textContent = cfg.hero.nextText;
    document.getElementById("hero-img").src = cfg.hero.photo;

    document.getElementById("envelope-prompt").textContent = cfg.letter.envelopePrompt;
    document.getElementById("letter-heading").textContent = cfg.letter.heading;
    document.getElementById("hug-text").textContent = cfg.letter.hugButtonText;
    document.getElementById("letter-next").textContent = cfg.letter.nextText;
    document.getElementById("letter-img-1").src = cfg.letter.photos[0];
    document.getElementById("letter-img-2").src = cfg.letter.photos[1];
    lightboxMap.letter1 = { src: cfg.letter.photos[0], note: (cfg.letter.photoNotes || [])[0] || "" };
    lightboxMap.letter2 = { src: cfg.letter.photos[1], note: (cfg.letter.photoNotes || [])[1] || "" };

    const letterBody = document.getElementById("letter-body");
    letterBody.innerHTML = "";
    cfg.letter.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });

    document.getElementById("moments-heading").textContent = cfg.moments.heading;
    document.getElementById("moments-subtitle").textContent = cfg.moments.subtitle;
    document.getElementById("moments-hint").textContent = cfg.moments.hintText;
    document.getElementById("moments-caption").textContent = cfg.moments.caption;
    document.getElementById("moments-next").textContent = cfg.moments.nextText;
    for (let i = 0; i < 3; i++) {
      document.getElementById(`moments-img-${i + 1}`).src = cfg.moments.photos[i];
      lightboxMap[`moments${i + 1}`] = {
        src: cfg.moments.photos[i],
        note: (cfg.moments.photoNotes || [])[i] || ""
      };
    }

    document.getElementById("more-heading").textContent = cfg.moreMemories.heading;
    document.getElementById("more-subtitle").textContent = cfg.moreMemories.subtitle;
    document.getElementById("more-hint").textContent = cfg.moreMemories.hintText;
    document.getElementById("more-caption").textContent = cfg.moreMemories.caption;
    document.getElementById("more-next").textContent = cfg.moreMemories.nextText;
    for (let i = 0; i < 4; i++) {
      document.getElementById(`more-img-${i + 1}`).src = cfg.moreMemories.photos[i];
      document.getElementById(`more-back-${i + 1}`).textContent = (cfg.moreMemories.backNotes || [])[i] || "more memories with you ♡";
    }

    document.getElementById("wishes-heading").textContent = cfg.wishes.heading;
    document.getElementById("wishes-hint").textContent = cfg.wishes.hintText;
    document.getElementById("wishes-next").textContent = cfg.wishes.nextText;
    renderWishList("wishes-left", cfg.wishes.left);
    renderWishList("wishes-right", cfg.wishes.right);
    updateWishCounter();

    const finalVid = document.getElementById("final-video");
    finalVid.src = cfg.final.video;
    if (cfg.final.poster) finalVid.poster = cfg.final.poster;
    document.getElementById("final-caption").textContent = (cfg.final.caption || "This is my favorite day of my life") + " ♡";
    document.getElementById("btn-celebrate").textContent = cfg.final.celebrateText;
    document.getElementById("btn-replay").textContent = cfg.final.replayText;

    const dotsWrap = document.getElementById("progress-dots");
    dotsWrap.innerHTML = "";
    for (let i = 0; i < totalScreens; i++) {
      const dot = document.createElement("span");
      dot.className = "progress-dot" + (i === 0 ? " active" : "");
      dotsWrap.appendChild(dot);
    }
  }

  function updateWishCounter() {
    const total = document.querySelectorAll(".wish-strip").length;
    const sealed = document.querySelectorAll(".wish-strip.is-sealed").length;
    const el = document.getElementById("wishes-counter");
    if (sealed === total && total > 0) {
      el.textContent = `all ${total} wishes sealed with love ♡`;
    } else {
      el.textContent = `${sealed} / ${total} wishes sealed ♡`;
    }
  }

  function renderWishList(containerId, items) {
    const el = document.getElementById(containerId);
    el.innerHTML = "";
    items.forEach((text) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wish-strip";
      btn.innerHTML = `<span></span><span class="wish-seal" aria-hidden="true">♡</span>`;
      btn.firstElementChild.textContent = text;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        btn.classList.toggle("is-sealed");
        const rect = btn.getBoundingClientRect();
        spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
        updateWishCounter();
      });
      el.appendChild(btn);
    });
  }

  /* =========================================================
     LIVE COUNTDOWN
  ========================================================= */
  function startCountdown() {
    const targetMs = new Date(cfg.countdown.targetDate).getTime();
    const gridEl = document.getElementById("cd-grid");
    const zeroEl = document.getElementById("cd-zero-msg");
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-minutes");
    const sEl = document.getElementById("cd-seconds");

    function tick() {
      const diff = targetMs - Date.now();
      if (isNaN(targetMs) || diff <= 0) {
        gridEl.classList.add("hidden");
        zeroEl.classList.remove("hidden");
        return;
      }
      gridEl.classList.remove("hidden");
      zeroEl.classList.add("hidden");
      const totalSec = Math.floor(diff / 1000);
      dEl.textContent = String(Math.floor(totalSec / 86400));
      hEl.textContent = String(Math.floor((totalSec % 86400) / 3600)).padStart(2, "0");
      mEl.textContent = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
      sEl.textContent = String(totalSec % 60).padStart(2, "0");
    }

    tick();
    setInterval(tick, 1000);
  }

  /* =========================================================
     BACKGROUND MUSIC LOOP (2:32 -> 4:04) + VIDEO VOLUME DUCKING
  ========================================================= */
  const musicPill = document.getElementById("music-pill");
  const musicLabel = document.getElementById("music-label");
  const localAudio = document.getElementById("local-audio");

  const LOOP_START = typeof cfg.music.startSeconds === "number" ? cfg.music.startSeconds : 152;
  const LOOP_END = typeof cfg.music.endSeconds === "number" ? cfg.music.endSeconds : 244;
  const FULL_VOL = typeof cfg.music.autoplayVolume === "number" ? cfg.music.autoplayVolume : 85;
  const DUCK_VOL = typeof cfg.music.videoDuckVolume === "number" ? cfg.music.videoDuckVolume : 20;

  let ytPlayer = null;
  let ytReady = false;
  let userPaused = false;
  let unlocked = false;
  let siteUnlocked = !(cfg.password && cfg.password.enabled);
  let pendingPlayOnReady = false;
  let loopInterval = null;
  let musicFadeTimer = null;
  let currentMusicVol = FULL_VOL;

  function updateMusicUI(playing) {
    musicPill.classList.toggle("is-playing", playing);
    musicLabel.textContent = playing
      ? `${cfg.music.title} ♪`
      : `Tap for ${cfg.music.title}`;
  }

  function fadeMusicTo(targetVol, durationMs) {
    if (musicFadeTimer) {
      clearInterval(musicFadeTimer);
      musicFadeTimer = null;
    }
    const steps = Math.max(1, Math.round((durationMs || 700) / 50));
    const startVol = currentMusicVol;
    let step = 0;

    musicFadeTimer = setInterval(() => {
      step++;
      const next = Math.round(startVol + ((targetVol - startVol) * step) / steps);
      currentMusicVol = Math.max(0, Math.min(100, next));
      if (cfg.music.localAudioPath) {
        localAudio.volume = currentMusicVol / 100;
      } else if (ytPlayer && ytReady && typeof ytPlayer.setVolume === "function") {
        try { ytPlayer.setVolume(currentMusicVol); } catch (_) {}
      }
      if (step >= steps) {
        clearInterval(musicFadeTimer);
        musicFadeTimer = null;
      }
    }, 50);
  }

  function startLoopWatcher() {
    if (loopInterval) clearInterval(loopInterval);
    loopInterval = setInterval(() => {
      if (userPaused) return;
      if (cfg.music.localAudioPath) {
        if (!localAudio.paused && localAudio.currentTime >= LOOP_END) {
          localAudio.currentTime = LOOP_START;
          localAudio.play().catch(() => {});
        }
        return;
      }
      if (ytPlayer && ytReady && typeof ytPlayer.getCurrentTime === "function") {
        const state = ytPlayer.getPlayerState();
        if (state === 1) {
          const t = ytPlayer.getCurrentTime();
          if (t >= LOOP_END || t < LOOP_START - 1) {
            ytPlayer.seekTo(LOOP_START, true);
          }
        }
      }
    }, 250);
  }

  function getTargetMusicVolume() {
    const finalVid = document.getElementById("final-video");
    const vidActiveWithSound = currentScreen === 6 && finalVid && !finalVid.paused && !finalVid.muted;
    return vidActiveWithSound ? DUCK_VOL : FULL_VOL;
  }

  function startMusic(fromUserGesture, forceSeekStart) {
    if (userPaused && !fromUserGesture) return;

    const targetVol = getTargetMusicVolume();
    if (cfg.music.localAudioPath) {
      if (forceSeekStart || localAudio.currentTime < LOOP_START || localAudio.currentTime >= LOOP_END) {
        try { localAudio.currentTime = LOOP_START; } catch (_) {}
      }
      currentMusicVol = 0;
      localAudio.volume = 0;
      localAudio
        .play()
        .then(() => {
          unlocked = true;
          updateMusicUI(true);
          fadeMusicTo(targetVol, 800);
          startLoopWatcher();
        })
        .catch(() => updateMusicUI(false));
      return;
    }

    if (!ytPlayer || !ytReady) {
      pendingPlayOnReady = true;
      return;
    }
    try {
      const t = typeof ytPlayer.getCurrentTime === "function" ? ytPlayer.getCurrentTime() : 0;
      if (forceSeekStart || t < LOOP_START || t >= LOOP_END) {
        ytPlayer.seekTo(LOOP_START, true);
      }
      ytPlayer.unMute();
      currentMusicVol = 0;
      ytPlayer.setVolume(0);
      ytPlayer.playVideo();
      fadeMusicTo(targetVol, 850);
      startLoopWatcher();
      if (fromUserGesture) unlocked = true;
    } catch (_) {
      updateMusicUI(false);
    }
  }

  function toggleMusic() {
    if (cfg.music.localAudioPath) {
      if (localAudio.paused) {
        userPaused = false;
        startMusic(true, false);
      } else {
        userPaused = true;
        localAudio.pause();
        updateMusicUI(false);
      }
      return;
    }

    if (!ytPlayer || !ytReady) return;
    if (ytPlayer.getPlayerState() === 1) {
      userPaused = true;
      ytPlayer.pauseVideo();
      updateMusicUI(false);
    } else {
      userPaused = false;
      startMusic(true, false);
    }
  }

  function initMusic() {
    updateMusicUI(false);

    if (cfg.music.localAudioPath) {
      localAudio.src = cfg.music.localAudioPath;
      localAudio.addEventListener("loadedmetadata", () => {
        try { localAudio.currentTime = LOOP_START; } catch (_) {}
      });
      localAudio.addEventListener("ended", () => {
        if (!userPaused) startMusic(false, true);
      });
      if (siteUnlocked) startMusic(false, true);
      return;
    }

    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);

    window.onYouTubeIframeAPIReady = function () {
      ytPlayer = new window.YT.Player("yt-player", {
        videoId: cfg.music.youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          playsinline: 1,
          rel: 0,
          start: LOOP_START
        },
        events: {
          onReady: function () {
            ytReady = true;
            if (siteUnlocked || pendingPlayOnReady) {
              startMusic(pendingPlayOnReady, true);
              pendingPlayOnReady = false;
            }
          },
          onStateChange: function (event) {
            if (event.data === 1) {
              unlocked = true;
              updateMusicUI(true);
              startLoopWatcher();
            } else if (event.data === 2) {
              updateMusicUI(false);
            } else if (event.data === 0 && !userPaused) {
              ytPlayer.seekTo(LOOP_START, true);
              ytPlayer.playVideo();
            }
          }
        }
      });
    };
  }

  /* =========================================================
     FINAL VIDEO CONTROLLER + SYNCHRONIZED VOLUME DUCKING
  ========================================================= */
  const finalVideo = document.getElementById("final-video");
  const videoSoundBadge = document.getElementById("video-sound-badge");
  const videoPlayBtn = document.getElementById("video-play-btn");
  const videoMuteBtn = document.getElementById("video-mute-btn");
  const TARGET_VID_VOL = typeof cfg.final.videoVolume === "number" ? cfg.final.videoVolume : 0.9;
  let videoFadeTimer = null;

  function fadeVideoVolumeTo(targetVol, durationMs) {
    if (videoFadeTimer) {
      clearInterval(videoFadeTimer);
      videoFadeTimer = null;
    }
    const steps = Math.max(1, Math.round((durationMs || 650) / 50));
    const startVol = finalVideo.volume;
    let step = 0;
    videoFadeTimer = setInterval(() => {
      step++;
      const next = startVol + ((targetVol - startVol) * step) / steps;
      finalVideo.volume = Math.max(0, Math.min(1, next));
      if (step >= steps) {
        clearInterval(videoFadeTimer);
        videoFadeTimer = null;
      }
    }, 50);
  }

  function syncVideoButtons() {
    videoPlayBtn.textContent = finalVideo.paused ? "▶" : "❚❚";
    videoMuteBtn.textContent = finalVideo.muted ? "🔇" : "🔊";
  }

  function syncBackgroundDucking() {
    if (userPaused) return;
    const shouldDuck = currentScreen === 6 && !finalVideo.paused && !finalVideo.muted;
    fadeMusicTo(shouldDuck ? DUCK_VOL : FULL_VOL, 750);
  }

  function startFinalVideo() {
    finalVideo.currentTime = 0;
    finalVideo.muted = false;
    finalVideo.volume = 0;
    videoSoundBadge.classList.add("hidden");

    const p = finalVideo.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        fadeVideoVolumeTo(TARGET_VID_VOL, 750);
        syncVideoButtons();
        syncBackgroundDucking();
      }).catch(() => {
        // Fallback if browser blocks unmuted video autoplay
        finalVideo.muted = true;
        finalVideo.volume = TARGET_VID_VOL;
        finalVideo.play().catch(() => {});
        videoSoundBadge.classList.remove("hidden");
        syncVideoButtons();
        syncBackgroundDucking();
      });
    }
  }

  function stopFinalVideo() {
    if (videoFadeTimer) {
      clearInterval(videoFadeTimer);
      videoFadeTimer = null;
    }
    finalVideo.pause();
    finalVideo.currentTime = 0;
    videoSoundBadge.classList.add("hidden");
    syncVideoButtons();
    if (!userPaused) fadeMusicTo(FULL_VOL, 750);
  }

  /* =========================================================
     NAVIGATION
  ========================================================= */
  const backBtn = document.getElementById("btn-back");

  function goToScreen(index) {
    if (index < 0 || index >= totalScreens) return;
    const prevScreen = currentScreen;
    screens[currentScreen].classList.remove("active");
    currentScreen = index;
    screens[currentScreen].scrollTop = 0;
    screens[currentScreen].classList.add("active");

    backBtn.classList.toggle("hidden", currentScreen === 0);
    document.querySelectorAll(".progress-dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === currentScreen);
    });

    if (currentScreen === 6) {
      startFinalVideo();
    } else if (prevScreen === 6) {
      stopFinalVideo();
    }
  }

  /* =========================================================
     INTERACTIVE WIDGETS
  ========================================================= */
  function setupInteractions() {
    document.querySelectorAll("[data-next]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rect = btn.getBoundingClientRect();
        if (btn.id === "btn-open-surprise") {
          spawnFirework(rect.left + rect.width / 2, rect.top);
          if (!userPaused) startMusic(true, !unlocked);
        } else {
          spawnHeartBurst(rect.left + rect.width / 2, rect.top, 6);
          if (!unlocked && !userPaused) startMusic(true, true);
        }
        goToScreen(currentScreen + 1);
      });
    });

    backBtn.addEventListener("click", () => goToScreen(currentScreen - 1));

    document.getElementById("btn-replay").addEventListener("click", () => {
      document.getElementById("envelope-stage").classList.remove("hidden");
      document.getElementById("btn-open-envelope").classList.remove("is-opening");
      document.getElementById("letter-content").classList.add("hidden");
      goToScreen(0);
    });

    musicPill.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMusic();
    });

    // Final video controls
    function toggleVideoPlay(e) {
      e.stopPropagation();
      if (finalVideo.paused) {
        finalVideo.play().then(() => {
          syncVideoButtons();
          syncBackgroundDucking();
        }).catch(() => {});
      } else {
        finalVideo.pause();
        syncVideoButtons();
        syncBackgroundDucking();
      }
    }

    function toggleVideoMute(e) {
      e.stopPropagation();
      finalVideo.muted = !finalVideo.muted;
      if (!finalVideo.muted) {
        videoSoundBadge.classList.add("hidden");
        finalVideo.volume = TARGET_VID_VOL;
      }
      syncVideoButtons();
      syncBackgroundDucking();
    }

    document.getElementById("final-video-wrap").addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      if (finalVideo.muted) {
        toggleVideoMute(e);
      } else {
        toggleVideoPlay(e);
      }
    });
    videoPlayBtn.addEventListener("click", toggleVideoPlay);
    videoMuteBtn.addEventListener("click", toggleVideoMute);
    videoSoundBadge.addEventListener("click", (e) => {
      e.stopPropagation();
      finalVideo.muted = false;
      finalVideo.volume = 0;
      videoSoundBadge.classList.add("hidden");
      finalVideo.play().then(() => {
        fadeVideoVolumeTo(TARGET_VID_VOL, 600);
        syncVideoButtons();
        syncBackgroundDucking();
      }).catch(() => {});
    });

    // Wax-sealed envelope open
    const envBtn = document.getElementById("btn-open-envelope");
    envBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const rect = envBtn.getBoundingClientRect();
      envBtn.classList.add("is-opening");
      spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
      setTimeout(() => {
        document.getElementById("envelope-stage").classList.add("hidden");
        document.getElementById("letter-content").classList.remove("hidden");
      }, 520);
    });

    // Hold-to-send-a-hug widget
    const hugBtn = document.getElementById("hug-btn");
    const hugFill = document.getElementById("hug-fill");
    const hugStatus = document.getElementById("hug-status");
    let hugProgress = 0;
    let hugTimer = null;

    function startHug(e) {
      e.stopPropagation();
      if (hugTimer) return;
      hugTimer = setInterval(() => {
        hugProgress = Math.min(100, hugProgress + 6);
        hugFill.style.width = hugProgress + "%";
        if (hugProgress >= 100) {
          clearInterval(hugTimer);
          hugTimer = null;
          hugStatus.textContent = cfg.letter.hugCompleteText;
          const rect = hugBtn.getBoundingClientRect();
          spawnHeartBurst(rect.left + rect.width / 2, rect.top, 20);
          spawnFirework(rect.left + rect.width / 2, rect.top - 40);
        }
      }, 45);
    }

    function stopHug() {
      if (hugTimer) {
        clearInterval(hugTimer);
        hugTimer = null;
      }
      if (hugProgress < 100) {
        hugProgress = 0;
        hugFill.style.width = "0%";
      }
    }

    hugBtn.addEventListener("pointerdown", startHug);
    window.addEventListener("pointerup", stopHug);
    window.addEventListener("pointercancel", stopHug);

    // Flippable Polaroids on Screen 5
    document.querySelectorAll(".flip-polaroid").forEach((card) => {
      const flip = (e) => {
        e.stopPropagation();
        card.classList.toggle("is-flipped");
        const rect = card.getBoundingClientRect();
        spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);
      };
      card.addEventListener("click", flip);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          flip(e);
        }
      });
    });

    // Interactive bouquet petal shower on Screen 6
    const bouquetBtn = document.getElementById("bouquet-btn");
    bouquetBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      bouquetBtn.classList.remove("is-bouncing");
      void bouquetBtn.offsetWidth;
      bouquetBtn.classList.add("is-bouncing");
      const rect = bouquetBtn.getBoundingClientRect();
      spawnPetalShower(rect.left + rect.width / 2, rect.top + rect.height * 0.38);
    });

    // Interactive teddy bear on Screen 7
    const teddyBtn = document.getElementById("teddy-btn");
    const teddyBubble = document.getElementById("teddy-bubble");
    let teddyIdx = 0;
    teddyBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const msgs = cfg.final.teddyMessages || ["i love you ♡"];
      teddyBubble.textContent = msgs[teddyIdx % msgs.length];
      teddyIdx++;
      teddyBtn.classList.remove("is-bouncing");
      void teddyBtn.offsetWidth;
      teddyBtn.classList.add("is-bouncing");
      const rect = teddyBtn.getBoundingClientRect();
      spawnHeartBurst(rect.left + rect.width / 2, rect.top + 30, 14);
    });

    // Celebrate button on Screen 7
    document.getElementById("btn-celebrate").addEventListener("click", (e) => {
      e.stopPropagation();
      const w = window.innerWidth;
      const h = window.innerHeight;
      spawnFirework(w * 0.25, h * 0.28);
      setTimeout(() => spawnFirework(w * 0.75, h * 0.25), 220);
      setTimeout(() => spawnFirework(w * 0.5, h * 0.2), 450);
      spawnPetalShower(w * 0.5, h * 0.45);
      spawnHeartBurst(w * 0.5, h * 0.5, 18);
    });

    // Lightbox modal for clickable photos
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbNote = document.getElementById("lightbox-note");

    document.querySelectorAll(".clickable-photo").forEach((el) => {
      const open = (e) => {
        e.stopPropagation();
        const item = lightboxMap[el.dataset.lightboxKey];
        if (!item) return;
        lbImg.src = item.src;
        lbNote.textContent = item.note || "";
        lightbox.classList.remove("hidden");
      };
      el.addEventListener("click", open);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(e);
        }
      });
    });

    document.getElementById("lightbox-close").addEventListener("click", () => lightbox.classList.add("hidden"));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.classList.add("hidden");
    });

    // Global tap heart burst + Screen 5 tap-sky fireworks + music unlock
    window.addEventListener("pointerdown", (e) => {
      if (siteUnlocked && !unlocked && !userPaused) startMusic(true, true);
      if (
        e.target.closest("button") ||
        e.target.closest(".flip-polaroid") ||
        e.target.closest(".clickable-photo") ||
        e.target.closest(".final-video-wrap")
      ) {
        return;
      }
      if (currentScreen === 4) {
        spawnFirework(e.clientX, e.clientY);
      } else {
        spawnHeartBurst(e.clientX, e.clientY, 6);
      }
    }, { passive: true });

    window.addEventListener("keydown", (e) => {
      if (!siteUnlocked) return;
      if (!unlocked && !userPaused) startMusic(true, true);
      if (e.key === "Escape") lightbox.classList.add("hidden");
      if (e.key === "ArrowRight") goToScreen(currentScreen + 1);
      if (e.key === "ArrowLeft") goToScreen(currentScreen - 1);
    });
  }

  /* =========================================================
     CUTE MONTHSARY PASSWORD GATE (013126 -> UNLOCKS + STARTS MUSIC)
  ========================================================= */
  function setupPasswordGate() {
    const overlay = document.getElementById("lock-overlay");
    if (!cfg.password || !cfg.password.enabled) {
      if (overlay) overlay.classList.add("is-unlocked");
      siteUnlocked = true;
      return;
    }

    const expected = String(cfg.password.code || "013126").replace(/\D/g, "");
    const card = document.getElementById("lock-card");
    const iconWrap = document.getElementById("lock-icon-wrap");
    const statusEl = document.getElementById("lock-status");
    const dots = Array.from(document.querySelectorAll("#pin-dots .pin-dot"));
    document.getElementById("lock-title").textContent = cfg.password.title;
    document.getElementById("lock-prompt").textContent = cfg.password.prompt;
    document.getElementById("lock-hint").textContent = cfg.password.hint;

    let entered = "";
    let busy = false;

    function syncDots() {
      dots.forEach((d, i) => d.classList.toggle("filled", i < entered.length));
    }

    function submitPin() {
      if (entered === expected) {
        busy = true;
        siteUnlocked = true;
        iconWrap.classList.add("is-open");
        statusEl.textContent = cfg.password.welcomeMessage || "welcome, my babi ♡";
        const rect = card.getBoundingClientRect();
        spawnFirework(rect.left + rect.width * 0.25, rect.top + 40);
        spawnFirework(rect.left + rect.width * 0.75, rect.top + 40);
        spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
        userPaused = false;
        startMusic(true, true);
        setTimeout(() => {
          overlay.classList.add("is-unlocked");
        }, 650);
      } else {
        busy = true;
        statusEl.textContent = cfg.password.wrongMessage || "try again, babi ♡";
        card.classList.remove("is-shaking");
        void card.offsetWidth;
        card.classList.add("is-shaking");
        setTimeout(() => {
          entered = "";
          syncDots();
          busy = false;
        }, 550);
      }
    }

    function pushDigit(d) {
      if (busy || siteUnlocked) return;
      if (entered.length < expected.length) {
        entered += d;
        statusEl.textContent = "";
        syncDots();
        if (entered.length === expected.length) {
          submitPin();
        }
      }
    }

    document.querySelectorAll("#pin-keypad .key-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (busy || siteUnlocked) return;
        const k = btn.dataset.key;
        if (k === "clear") {
          entered = "";
          statusEl.textContent = "";
          syncDots();
          const rect = btn.getBoundingClientRect();
          spawnHeartBurst(rect.left + rect.width / 2, rect.top, 5);
        } else if (k === "back") {
          entered = entered.slice(0, -1);
          syncDots();
        } else {
          pushDigit(k);
        }
      });
    });

    window.addEventListener("keydown", (e) => {
      if (siteUnlocked || busy) return;
      if (/^[0-9]$/.test(e.key)) {
        pushDigit(e.key);
      } else if (e.key === "Backspace") {
        entered = entered.slice(0, -1);
        syncDots();
      }
    });
  }

  hydrateContent();
  initAmbient();
  setupPasswordGate();
  startCountdown();
  setupInteractions();
  initMusic();
})();
