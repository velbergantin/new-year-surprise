(function () {
  "use strict";

  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  const screens = Array.from(document.querySelectorAll(".screen"));
  const totalScreens = screens.length;
  let currentScreen = 0;

  /* =========================================================
     HYDRATE TEXT & PHOTOS FROM config.js
  ========================================================= */
  function setImgWithFallback(el, src, fallbackSvg) {
    if (!el) return;
    el.dataset.fallback = fallbackSvg;
    el.onerror = function () {
      if (this.src && !this.src.endsWith(this.dataset.fallback)) {
        this.src = this.dataset.fallback;
      }
    };
    el.src = src || fallbackSvg;
  }

  function hydrateContent() {
    document.getElementById("cd-heading").textContent = cfg.countdown.heading;
    document.getElementById("cd-subtitle").textContent = cfg.countdown.subtitle;
    document.getElementById("btn-open-surprise").textContent = cfg.countdown.buttonText;
    document.getElementById("cd-zero-msg").textContent = cfg.countdown.zeroMessage;

    document.getElementById("hero-line1").textContent = cfg.hero.line1;
    document.getElementById("hero-line2").textContent = cfg.hero.line2;
    document.getElementById("hero-next").textContent = cfg.hero.nextText;
    setImgWithFallback(document.getElementById("hero-img"), cfg.hero.photo, "photos/hero.svg");

    document.getElementById("letter-heading").textContent = cfg.letter.heading;
    document.getElementById("letter-next").textContent = cfg.letter.nextText;
    setImgWithFallback(document.getElementById("letter-img-1"), cfg.letter.photos[0], "photos/letter-1.svg");
    setImgWithFallback(document.getElementById("letter-img-2"), cfg.letter.photos[1], "photos/letter-2.svg");

    const letterBody = document.getElementById("letter-body");
    letterBody.innerHTML = "";
    cfg.letter.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });

    document.getElementById("moments-heading").textContent = cfg.moments.heading;
    document.getElementById("moments-subtitle").textContent = cfg.moments.subtitle;
    document.getElementById("moments-caption").textContent = cfg.moments.caption;
    document.getElementById("moments-next").textContent = cfg.moments.nextText;
    setImgWithFallback(document.getElementById("moments-img-1"), cfg.moments.photos[0], "photos/moments-1.svg");
    setImgWithFallback(document.getElementById("moments-img-2"), cfg.moments.photos[1], "photos/moments-2.svg");
    setImgWithFallback(document.getElementById("moments-img-3"), cfg.moments.photos[2], "photos/moments-3.svg");

    document.getElementById("more-heading").textContent = cfg.moreMemories.heading;
    document.getElementById("more-subtitle").textContent = cfg.moreMemories.subtitle;
    document.getElementById("more-caption").textContent = cfg.moreMemories.caption;
    document.getElementById("more-next").textContent = cfg.moreMemories.nextText;
    setImgWithFallback(document.getElementById("more-img-1"), cfg.moreMemories.photos[0], "photos/more-1.svg");
    setImgWithFallback(document.getElementById("more-img-2"), cfg.moreMemories.photos[1], "photos/more-2.svg");
    setImgWithFallback(document.getElementById("more-img-3"), cfg.moreMemories.photos[2], "photos/more-3.svg");
    setImgWithFallback(document.getElementById("more-img-4"), cfg.moreMemories.photos[3], "photos/more-4.svg");

    document.getElementById("wishes-heading").textContent = cfg.wishes.heading;
    document.getElementById("wishes-next").textContent = cfg.wishes.nextText;
    renderWishList("wishes-left", cfg.wishes.left);
    renderWishList("wishes-right", cfg.wishes.right);

    document.getElementById("song-heading").textContent = cfg.song.heading;
    document.getElementById("song-next").textContent = cfg.song.nextText;
    setImgWithFallback(document.getElementById("song-polaroid-img"), cfg.song.polaroidPhoto, "photos/song-polaroid.svg");

    setImgWithFallback(document.getElementById("final-img"), cfg.final.photo, "photos/final.svg");
    document.getElementById("btn-replay").textContent = cfg.final.replayText;

    document.getElementById("local-song-title").textContent = cfg.music.title;
    document.getElementById("local-song-artist").textContent = cfg.music.artist;

    const dotsWrap = document.getElementById("progress-dots");
    dotsWrap.innerHTML = "";
    for (let i = 0; i < totalScreens; i++) {
      const dot = document.createElement("span");
      dot.className = "progress-dot" + (i === 0 ? " active" : "");
      dotsWrap.appendChild(dot);
    }
  }

  function renderWishList(containerId, items) {
    const el = document.getElementById(containerId);
    el.innerHTML = "";
    items.forEach((text) => {
      const div = document.createElement("div");
      div.className = "wish-strip";
      div.textContent = text;
      el.appendChild(div);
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
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      dEl.textContent = String(days);
      hEl.textContent = String(hours).padStart(2, "0");
      mEl.textContent = String(mins).padStart(2, "0");
      sEl.textContent = String(secs).padStart(2, "0");
    }

    tick();
    setInterval(tick, 1000);
  }

  /* =========================================================
     NAVIGATION & PERSISTENT YT PLAYER DOCKING
  ========================================================= */
  const ytHost = document.getElementById("yt-player-host");
  const ytSlot = document.getElementById("yt-slot");
  const backBtn = document.getElementById("btn-back");

  function syncPlayerDock() {
    if (cfg.music.localAudioPath) {
      ytHost.className = "yt-player-host is-hidden";
      return;
    }
    if (currentScreen === 6 && ytSlot) {
      const rect = ytSlot.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        ytHost.style.width = rect.width + "px";
        ytHost.style.height = rect.height + "px";
        ytHost.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
        ytHost.className = "yt-player-host is-docked";
        return;
      }
    }
    ytHost.style.width = "300px";
    ytHost.style.height = "169px";
    ytHost.style.transform = "translate3d(-9999px, -9999px, 0)";
    ytHost.className = "yt-player-host is-hidden";
  }

  function goToScreen(index) {
    if (index < 0 || index >= totalScreens) return;
    screens[currentScreen].classList.remove("active");
    currentScreen = index;
    screens[currentScreen].scrollTop = 0;
    screens[currentScreen].classList.add("active");

    backBtn.classList.toggle("hidden", currentScreen === 0);
    const dots = document.querySelectorAll(".progress-dot");
    dots.forEach((dot, i) => dot.classList.toggle("active", i === currentScreen));

    requestAnimationFrame(syncPlayerDock);
    setTimeout(syncPlayerDock, 300);
  }

  /* =========================================================
     MUSIC CONTROLLER (YouTube IFrame API + Local MP3 option)
  ========================================================= */
  const musicPill = document.getElementById("music-pill");
  const musicLabel = document.getElementById("music-label");
  const localAudio = document.getElementById("local-audio");
  const localCard = document.getElementById("local-audio-card");

  let ytPlayer = null;
  let ytReady = false;
  let isPlaying = false;
  let userPaused = false;
  let unlocked = false;

  function updateMusicUI(playing) {
    isPlaying = playing;
    musicPill.classList.toggle("is-playing", playing);
    musicLabel.textContent = playing
      ? `${cfg.music.title} • Playing`
      : `Tap for ${cfg.music.title}`;
  }

  function fadeYouTubeVolume(targetVol) {
    if (!ytPlayer || !ytReady) return;
    let vol = 0;
    ytPlayer.setVolume(0);
    const timer = setInterval(() => {
      vol += 10;
      if (vol >= targetVol) {
        ytPlayer.setVolume(targetVol);
        clearInterval(timer);
      } else {
        ytPlayer.setVolume(vol);
      }
    }, 110);
  }

  function startMusic(fromUserGesture) {
    if (userPaused && !fromUserGesture) return;

    if (cfg.music.localAudioPath) {
      localAudio.volume = (cfg.music.autoplayVolume || 85) / 100;
      localAudio
        .play()
        .then(() => {
          unlocked = true;
          updateMusicUI(true);
        })
        .catch(() => updateMusicUI(false));
      return;
    }

    if (!ytPlayer || !ytReady) return;
    try {
      ytPlayer.unMute();
      ytPlayer.playVideo();
      fadeYouTubeVolume(cfg.music.autoplayVolume || 85);
      if (fromUserGesture) unlocked = true;
    } catch (_) {
      updateMusicUI(false);
    }
  }

  function toggleMusic() {
    if (cfg.music.localAudioPath) {
      if (localAudio.paused) {
        userPaused = false;
        startMusic(true);
      } else {
        userPaused = true;
        localAudio.pause();
        updateMusicUI(false);
      }
      return;
    }

    if (!ytPlayer || !ytReady) return;
    const state = ytPlayer.getPlayerState();
    if (state === 1) {
      userPaused = true;
      ytPlayer.pauseVideo();
      updateMusicUI(false);
    } else {
      userPaused = false;
      startMusic(true);
    }
  }

  function initMusic() {
    updateMusicUI(false);

    if (cfg.music.localAudioPath) {
      localAudio.src = cfg.music.localAudioPath;
      localCard.classList.remove("hidden");
      document.getElementById("local-card-toggle").addEventListener("click", toggleMusic);
      startMusic(false);
      return;
    }

    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);

    window.onYouTubeIframeAPIReady = function () {
      ytPlayer = new window.YT.Player("yt-player", {
        videoId: cfg.music.youtubeId,
        playerVars: {
          autoplay: 1,
          controls: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          start: cfg.music.startSeconds || 142
        },
        events: {
          onReady: function () {
            ytReady = true;
            syncPlayerDock();
            startMusic(false);
          },
          onStateChange: function (event) {
            if (event.data === 1) {
              unlocked = true;
              updateMusicUI(true);
            } else if (event.data === 2) {
              updateMusicUI(false);
            } else if (event.data === 0) {
              ytPlayer.seekTo(cfg.music.startSeconds || 142, true);
              ytPlayer.playVideo();
            }
          }
        }
      });
    };
  }

  function setupEvents() {
    document.querySelectorAll("[data-next]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!unlocked && !userPaused) startMusic(true);
        goToScreen(currentScreen + 1);
      });
    });

    backBtn.addEventListener("click", () => goToScreen(currentScreen - 1));
    document.getElementById("btn-replay").addEventListener("click", () => goToScreen(0));
    musicPill.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMusic();
    });

    const unlockOnce = () => {
      if (!unlocked && !userPaused) startMusic(true);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", (e) => {
      unlockOnce();
      if (e.key === "ArrowRight") goToScreen(currentScreen + 1);
      if (e.key === "ArrowLeft") goToScreen(currentScreen - 1);
    });

    window.addEventListener("resize", syncPlayerDock);
    screens[6].addEventListener("scroll", syncPlayerDock, { passive: true });
  }

  hydrateContent();
  startCountdown();
  setupEvents();
  initMusic();
  syncPlayerDock();
})();
