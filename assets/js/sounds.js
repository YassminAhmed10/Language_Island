/* =========================================================
   Fun sound effects system for kids - COMPLETE VERSION
   (repaired: single guarded declaration, working page-turn sound)
   ========================================================= */

/* Guard against this file being included twice on the same page.
   If Sound already exists (e.g. the script tag got duplicated in
   the HTML), we skip redefining it instead of creating a second,
   conflicting copy that silently breaks calls like Sound.pageTurn(). */
if (typeof window !== "undefined" && window.Sound && window.Sound.__soundSystemLoaded) {
  console.log("🎵 Sound system already loaded — skipping duplicate init.");
} else {

(function () {
  "use strict";

  const Sound = {
    __soundSystemLoaded: true,

    _enabled: true,
    _ctx: null,
    _initialized: false,

    // ---- page-turn specific state (kept independent from other sfx) ----
    _pageTurnVolume: 0.5,
    _pageTurnAudioSrc: "page-turn.mp3", // change with Sound.setPageTurnAudioSrc('path/to/file.mp3')
    _pageTurnAudioPool: [],
    _pageTurnAudioPoolSize: 3, // lets rapid flips overlap instead of cutting each other off
    _pageTurnAudioFailed: false,
    _pageTurnWired: false,

    _init() {
      if (this._initialized) return;

      try {
        this._ctx = new (window.AudioContext || window.webkitAudioContext)();

        // Browsers start the AudioContext "suspended" until a real user
        // gesture happens. Resume it on the first click/touch/key, and
        // also resume-then-play from inside each sound call so nothing
        // gets silently dropped while we're waiting for that gesture.
        const resumeAudio = () => {
          if (this._ctx && this._ctx.state === "suspended") {
            this._ctx.resume().catch((err) => {
              console.log("⚠️ Could not resume audio:", err);
            });
          }
          document.removeEventListener("click", resumeAudio);
          document.removeEventListener("touchstart", resumeAudio);
          document.removeEventListener("keydown", resumeAudio);
        };

        document.addEventListener("click", resumeAudio);
        document.addEventListener("touchstart", resumeAudio);
        document.addEventListener("keydown", resumeAudio);

        this._initialized = true;
        console.log("🎵 Sound system initialized!");
      } catch (e) {
        console.log("⚠️ Web Audio not supported - using silent mode");
        this._initialized = true;
      }

      this._preloadPageTurnAudio();
    },

    // ---------------------------------------------------------------
    // Page-turn sound (rewritten)
    // ---------------------------------------------------------------

    // Preloads a small pool of <audio> elements pointing at the real
    // page-turn.mp3 file. If the file 404s / errors, we permanently
    // fall back to the synthesized Web Audio swish below, without
    // spamming failed play() attempts on every flip.
    _preloadPageTurnAudio() {
      if (this._pageTurnAudioPool.length || typeof Audio === "undefined") return;
      for (let i = 0; i < this._pageTurnAudioPoolSize; i++) {
        const audio = new Audio();
        audio.src = this._pageTurnAudioSrc;
        audio.preload = "auto";
        audio.volume = this._pageTurnVolume;
        audio.addEventListener(
          "error",
          () => {
            this._pageTurnAudioFailed = true;
          },
          { once: true }
        );
        this._pageTurnAudioPool.push(audio);
      }
      this._pageTurnAudioIndex = 0;
    },

    // Swap in a different page-turn audio file at runtime, e.g.
    // Sound.setPageTurnAudioSrc('assets/audio/page-turn.mp3')
    setPageTurnAudioSrc(path) {
      this._pageTurnAudioSrc = path;
      this._pageTurnAudioFailed = false;
      if (!this._pageTurnAudioPool.length) this._preloadPageTurnAudio();
      this._pageTurnAudioPool.forEach((a) => {
        a.src = path;
      });
    },

    // Independent volume control for just the page-turn sound (0–1),
    // separate from the other sfx so it can be tuned on its own.
    setPageTurnVolume(v) {
      this._pageTurnVolume = Math.max(0, Math.min(1, v));
      this._pageTurnAudioPool.forEach((a) => {
        a.volume = this._pageTurnVolume;
      });
    },

    // The synthesized fallback: two quick descending "swish" tones,
    // built with fresh oscillator/gain nodes each call so overlapping
    // rapid flips never cut each other off.
    _synthPageTurn() {
      if (!this._ctx) return;
      const ctx = this._ctx;
      const now = ctx.currentTime;
      const vol = this._pageTurnVolume;

      const swish = (freq, startOffset, dur, peak) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = "sine";
        const startTime = now + startOffset;
        gain.gain.setValueAtTime(peak * vol, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
        osc.start(startTime);
        osc.stop(startTime + dur);
      };

      swish(900 + Math.random() * 200, 0, 0.06, 0.4);
      swish(700 + Math.random() * 200, 0.06, 0.05, 0.3);
      swish(500 + Math.random() * 150, 0.11, 0.07, 0.18);
    },

    // Public entry point — call this on every page-changing action.
    pageTurn() {
      if (!this._enabled) return;
      this._init();

      const playSynthFallback = () => {
        if (!this._ctx) return;
        if (this._ctx.state === "suspended") {
          this._ctx.resume().then(() => this._synthPageTurn()).catch(() => {});
        } else {
          this._synthPageTurn();
        }
      };

      // Prefer the real audio file if it loaded successfully.
      if (!this._pageTurnAudioFailed && this._pageTurnAudioPool.length) {
        try {
          const audio = this._pageTurnAudioPool[this._pageTurnAudioIndex];
          this._pageTurnAudioIndex = (this._pageTurnAudioIndex + 1) % this._pageTurnAudioPool.length;
          audio.currentTime = 0;
          audio.volume = this._pageTurnVolume;
          const playPromise = audio.play();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(() => playSynthFallback());
          }
        } catch (e) {
          playSynthFallback();
        }
      } else {
        playSynthFallback();
      }
    },

    // ---------------------------------------------------------------
    // Other sound effects (unchanged behavior)
    // ---------------------------------------------------------------

    pop() {
      if (!this._enabled) return;
      this._init();

      try {
        if (!this._ctx || this._ctx.state === "suspended") {
          if (this._ctx && this._ctx.state === "suspended") this._ctx.resume();
          return;
        }

        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.connect(gain);
        gain.connect(this._ctx.destination);

        osc.frequency.value = 600 + Math.random() * 300;
        osc.type = "sine";

        const now = this._ctx.currentTime;
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

        osc.start(now);
        osc.stop(now + 0.15);
      } catch (e) {
        // Silent fail
      }
    },

    match() {
      if (!this._enabled) return;
      this._init();

      try {
        if (!this._ctx || this._ctx.state === "suspended") {
          if (this._ctx) this._ctx.resume();
          return;
        }

        const notes = [659, 523];
        const now = this._ctx.currentTime;

        notes.forEach(
          function (freq, i) {
            const osc = this._ctx.createOscillator();
            const gain = this._ctx.createGain();
            osc.connect(gain);
            gain.connect(this._ctx.destination);

            osc.frequency.value = freq;
            osc.type = "sine";

            const startTime = now + i * 0.08;
            gain.gain.setValueAtTime(0.15, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);

            osc.start(startTime);
            osc.stop(startTime + 0.12);
          }.bind(this)
        );
      } catch (e) {
        // Silent fail
      }
    },

    navGo() {
      if (!this._enabled) return;
      this._init();

      try {
        if (!this._ctx || this._ctx.state === "suspended") {
          if (this._ctx) this._ctx.resume();
          return;
        }

        const notes = [523, 659, 784];
        const now = this._ctx.currentTime;

        notes.forEach(
          function (freq, i) {
            const osc = this._ctx.createOscillator();
            const gain = this._ctx.createGain();
            osc.connect(gain);
            gain.connect(this._ctx.destination);

            osc.frequency.value = freq;
            osc.type = "sine";

            const startTime = now + i * 0.06;
            gain.gain.setValueAtTime(0.12, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);

            osc.start(startTime);
            osc.stop(startTime + 0.1);
          }.bind(this)
        );
      } catch (e) {
        // Silent fail
      }
    },

    unlock() {
      if (!this._enabled) return;
      this._init();

      try {
        if (!this._ctx || this._ctx.state === "suspended") {
          if (this._ctx) this._ctx.resume();
          return;
        }

        const notes = [523, 659, 784, 1047];
        const now = this._ctx.currentTime;

        notes.forEach(
          function (freq, i) {
            const osc = this._ctx.createOscillator();
            const gain = this._ctx.createGain();
            osc.connect(gain);
            gain.connect(this._ctx.destination);

            osc.frequency.value = freq;
            osc.type = "sine";

            const startTime = now + i * 0.15;
            gain.gain.setValueAtTime(0.15, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2);

            osc.start(startTime);
            osc.stop(startTime + 0.2);
          }.bind(this)
        );
      } catch (e) {
        // Silent fail
      }
    },

    locked() {
      if (!this._enabled) return;
      this._init();

      try {
        if (!this._ctx || this._ctx.state === "suspended") {
          if (this._ctx) this._ctx.resume();
          return;
        }

        const now = this._ctx.currentTime;

        const osc1 = this._ctx.createOscillator();
        const gain1 = this._ctx.createGain();
        osc1.connect(gain1);
        gain1.connect(this._ctx.destination);
        osc1.frequency.value = 300;
        osc1.type = "square";
        gain1.gain.setValueAtTime(0.1, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc1.start(now);
        osc1.stop(now + 0.15);

        const osc2 = this._ctx.createOscillator();
        const gain2 = this._ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(this._ctx.destination);
        osc2.frequency.value = 200;
        osc2.type = "square";
        gain2.gain.setValueAtTime(0.08, now + 0.15);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc2.start(now + 0.15);
        osc2.stop(now + 0.3);
      } catch (e) {
        // Silent fail
      }
    },

    win() {
      if (!this._enabled) return;
      this._init();

      try {
        if (!this._ctx || this._ctx.state === "suspended") {
          if (this._ctx) this._ctx.resume();
          return;
        }

        const melody = [523, 587, 659, 784, 880, 784, 880, 1047];
        const now = this._ctx.currentTime;

        melody.forEach(
          function (freq, i) {
            const osc = this._ctx.createOscillator();
            const gain = this._ctx.createGain();
            osc.connect(gain);
            gain.connect(this._ctx.destination);

            osc.frequency.value = freq;
            osc.type = "sine";

            const startTime = now + i * 0.1;
            gain.gain.setValueAtTime(0.12, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);

            osc.start(startTime);
            osc.stop(startTime + 0.15);
          }.bind(this)
        );
      } catch (e) {
        // Silent fail
      }
    },

    hover() {
      if (!this._enabled) return;
      this._init();

      try {
        if (!this._ctx || this._ctx.state === "suspended") {
          if (this._ctx) this._ctx.resume();
          return;
        }

        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.connect(gain);
        gain.connect(this._ctx.destination);

        osc.frequency.value = 1200 + Math.random() * 300;
        osc.type = "sine";

        const now = this._ctx.currentTime;
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.start(now);
        osc.stop(now + 0.05);
      } catch (e) {
        // Silent fail
      }
    },

    chime() {
      if (!this._enabled) return;
      this._init();

      try {
        if (!this._ctx || this._ctx.state === "suspended") {
          if (this._ctx) this._ctx.resume();
          return;
        }

        const notes = [523, 659];
        const now = this._ctx.currentTime;

        notes.forEach(
          function (freq, i) {
            const osc = this._ctx.createOscillator();
            const gain = this._ctx.createGain();
            osc.connect(gain);
            gain.connect(this._ctx.destination);
            osc.frequency.value = freq;
            osc.type = "sine";
            const startTime = now + i * 0.1;
            gain.gain.setValueAtTime(0.1, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
            osc.start(startTime);
            osc.stop(startTime + 0.15);
          }.bind(this)
        );
      } catch (e) {
        // Silent fail
      }
    },

    // Master mute toggle — also governs the page-turn sound.
    toggle() {
      this._enabled = !this._enabled;
      return this._enabled;
    },
  };

  window.Sound = Sound;

  // ---------------------------------------------------------------
  // Auto-wire the page-turn sound to common book navigation patterns.
  // This runs once and is safe even if book.html loads its own page
  // logic after this script — it uses event delegation, so buttons
  // added later still work, and it won't double-bind itself.
  //
  // Covered out of the box:
  //   - Click on a "next page" control matching common id/class/data patterns
  //   - Click on a "previous page" control matching common id/class/data patterns
  //   - Swipe/drag left-right on a book/flipbook container
  //   - A custom 'book:pageChange' event, for automatic/programmatic
  //     transitions — any other script can trigger the sound with:
  //       document.dispatchEvent(new CustomEvent('book:pageChange'));
  //
  // If your actual buttons use different selectors, either add a
  // matching id/class from the lists below, or just call
  // Sound.pageTurn() directly from your existing next/prev handlers.
  // ---------------------------------------------------------------
  function wirePageTurnEvents() {
    if (Sound._pageTurnWired) return;
    Sound._pageTurnWired = true;

    const NAV_SELECTOR = [
      "#nextPage",
      "#prevPage",
      "#next-page",
      "#prev-page",
      "#btnNext",
      "#btnPrev",
      ".next-btn",
      ".prev-btn",
      ".next-page",
      ".prev-page",
      ".page-nav-next",
      ".page-nav-prev",
      '[data-action="next-page"]',
      '[data-action="prev-page"]',
      '[data-page-nav="next"]',
      '[data-page-nav="prev"]',
    ].join(", ");

    document.addEventListener(
      "click",
      (e) => {
        const target = e.target && e.target.closest ? e.target.closest(NAV_SELECTOR) : null;
        if (target) Sound.pageTurn();
      },
      true
    );

    const SWIPE_CONTAINER_SELECTOR = [
      ".book",
      ".flipbook",
      ".book-container",
      ".page-flip",
      "#book",
      "[data-swipe-pages]",
    ].join(", ");

    let touchStartX = null;
    let touchStartY = null;

    document.addEventListener(
      "touchstart",
      (e) => {
        const container = e.target && e.target.closest ? e.target.closest(SWIPE_CONTAINER_SELECTOR) : null;
        if (!container || !e.touches || !e.touches[0]) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    document.addEventListener(
      "touchend",
      (e) => {
        if (touchStartX === null) return;
        const touch = e.changedTouches && e.changedTouches[0];
        if (!touch) {
          touchStartX = null;
          touchStartY = null;
          return;
        }
        const dx = touch.clientX - touchStartX;
        const dy = touch.clientY - touchStartY;
        touchStartX = null;
        touchStartY = null;
        const SWIPE_THRESHOLD = 40;
        if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
          Sound.pageTurn();
        }
      },
      { passive: true }
    );

    document.addEventListener("book:pageChange", () => Sound.pageTurn());
  }

  function boot() {
    Sound._init();
    wirePageTurnEvents();
  }

  document.addEventListener("DOMContentLoaded", boot);
  if (document.readyState === "complete" || document.readyState === "interactive") {
    boot();
  }
})();

} // end duplicate-load guard