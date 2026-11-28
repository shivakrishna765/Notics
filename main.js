/**
 * NOCTIS — Main Application Script
 * Plain vanilla JS: sequence preloading, pinned canvas scrollytelling,
 * film grain, headlight cursor, word-by-word statement, dismantle callouts,
 * lineup accordion, and allocation form.
 */

(() => {
  "use strict";

  const cfg = window.NOCTIS_CONFIG;
  if (!cfg) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ========================================================================
     1. FILM GRAIN OVERLAY
     ======================================================================== */
  const filmGrainEl = document.getElementById("film-grain");
  let lastGrainTime = 0;
  const grainIntervalMs = 1000 / cfg.sections.grainFps;

  function initFilmGrain() {
    if (!filmGrainEl || prefersReducedMotion) return;
    const size = 160;
    const tile = document.createElement("canvas");
    tile.width = size;
    tile.height = size;
    const ctx = tile.getContext("2d");
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const v = Math.floor(Math.random() * 255);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }

    ctx.putImageData(imgData, 0, 0);
    filmGrainEl.style.backgroundImage = `url(${tile.toDataURL("image/png")})`;
  }

  function tickFilmGrain(now) {
    if (!filmGrainEl || prefersReducedMotion) return;
    if (now - lastGrainTime >= grainIntervalMs) {
      lastGrainTime = now;
      const rx = Math.round((Math.random() - 0.5) * 96);
      const ry = Math.round((Math.random() - 0.5) * 96);
      filmGrainEl.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    }
  }

  /* ========================================================================
     2. CUSTOM HEADLIGHT CURSOR (Desktop Fine Pointer Only)
     ======================================================================== */
  const cursorEl = document.getElementById("cursor");
  const cursorLabelEl = document.getElementById("cursor-label");
  const cursorState = {
    x: -100,
    y: -100,
    tx: -100,
    ty: -100,
    active: false,
    pressTimer: null,
  };

  function initCursor() {
    if (!cursorEl || !isFinePointer || prefersReducedMotion) return;

    window.addEventListener("mousemove", (e) => {
      cursorState.tx = e.clientX;
      cursorState.ty = e.clientY;
      if (!cursorState.active) {
        cursorState.x = e.clientX;
        cursorState.y = e.clientY;
        cursorState.active = true;
        cursorEl.classList.add("is-active");
      }

      const target = e.target;
      const slide = target.closest(".lineup-slide");
      const interactive = target.closest("a, button, select, input, [role='button']");

      if (slide) {
        cursorEl.classList.add("is-bar");
        if (target.closest(".slide-configure")) {
          cursorLabelEl.textContent = "CONFIGURE";
        } else if (slide.classList.contains("is-open")) {
          cursorLabelEl.textContent = "CONFIGURE";
        } else {
          cursorLabelEl.textContent = "OPEN";
        }
      } else if (interactive) {
        cursorEl.classList.add("is-bar");
        cursorLabelEl.textContent = interactive.dataset.cursorLabel || "VIEW";
      } else {
        cursorEl.classList.remove("is-bar");
        cursorLabelEl.textContent = "";
      }
    });

    window.addEventListener("mousedown", () => {
      cursorEl.classList.add("is-pressed");
      clearTimeout(cursorState.pressTimer);
      cursorState.pressTimer = setTimeout(() => {
        cursorEl.classList.remove("is-pressed");
      }, 120);
    });

    document.addEventListener("mouseleave", () => {
      cursorState.active = false;
      cursorEl.classList.remove("is-active");
    });
  }

  function tickCursor() {
    if (!cursorState.active || !cursorEl) return;
    cursorState.x = lerp(cursorState.x, cursorState.tx, cfg.sections.cursorLerp);
    cursorState.y = lerp(cursorState.y, cursorState.ty, cfg.sections.cursorLerp);
    cursorEl.style.transform = `translate3d(${cursorState.x}px, ${cursorState.y}px, 0)`;
  }

  /* ========================================================================
     3. NAVIGATION (Hide on scroll down, show on scroll up)
     ======================================================================== */
  const navEl = document.getElementById("site-nav");
  let lastScrollY = window.scrollY;

  function initNav() {
    if (!navEl) return;
    window.addEventListener(
      "scroll",
      () => {
        const currentY = window.scrollY;
        if (currentY > 120 && currentY > lastScrollY + 6) {
          navEl.classList.add("is-hidden");
        } else if (currentY < lastScrollY - 6 || currentY <= 80) {
          navEl.classList.remove("is-hidden");
        }
        lastScrollY = currentY;
      },
      { passive: true }
    );
  }

  /* ========================================================================
     4. INTERSECTION REVEALS (Headlines & Lineup Entrance)
     ======================================================================== */
  function initRevealObservers() {
    const revealEls = document.querySelectorAll(".reveal-lines");
    const lineupTrack = document.getElementById("lineup-track");

    if (prefersReducedMotion) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      if (lineupTrack) lineupTrack.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    revealEls.forEach((el) => observer.observe(el));
    if (lineupTrack) observer.observe(lineupTrack);
  }

  /* ========================================================================
     5. SECTION 2 — WORD-BY-WORD STATEMENT REVEAL
     ======================================================================== */
  const statementSection = document.getElementById("statement");
  const statementQuote = document.getElementById("statement-quote");
  let statementWords = [];

  function initStatement() {
    if (!statementQuote) return;
    const raw = statementQuote.textContent.trim();
    const words = raw.split(/\s+/);
    statementQuote.innerHTML = "";
    words.forEach((word, idx) => {
      const span = document.createElement("span");
      span.className = "statement-word";
      span.textContent = word;
      statementQuote.appendChild(span);
      if (idx < words.length - 1) {
        statementQuote.appendChild(document.createTextNode(" "));
      }
      statementWords.push(span);
    });
  }

  function updateStatement() {
    if (!statementSection || statementWords.length === 0 || prefersReducedMotion) return;
    const rect = statementSection.getBoundingClientRect();
    const vh = window.innerHeight;
    // Progress 0 as section top hits 85% vh, 1 as top reaches 10% vh
    const progress = clamp((vh * 0.85 - rect.top) / (vh * 0.75), 0, 1);
    const total = statementWords.length;

    for (let i = 0; i < total; i++) {
      const wordStart = (i / total) * 0.82;
      const wordEnd = wordStart + 0.18;
      const t = clamp((progress - wordStart) / (wordEnd - wordStart), 0, 1);
      const opacity = 0.15 + t * 0.85;
      statementWords[i].style.opacity = opacity.toFixed(3);
    }
  }

  /* ========================================================================
     6. PINNED SEQUENCE SYSTEM (Hero + Dismantle)
     ======================================================================== */
  const heroSection = document.getElementById("hero");
  const heroCanvas = document.getElementById("hero-canvas");
  const heroProgressEl = document.getElementById("hero-progress");
  const hudChapterEl = document.getElementById("hud-chapter-index");
  const hudSpeedEl = document.getElementById("hud-speed");
  const hudDistanceEl = document.getElementById("hud-distance");

  const dismantleSection = document.getElementById("dismantle");
  const dismantleCanvas = document.getElementById("dismantle-canvas");
  const dismantleProgressEl = document.getElementById("dismantle-progress");
  const calloutLayerEl = document.getElementById("callout-layer");

  const isMobileViewport = () => window.innerWidth < cfg.sections.mobileBreakpointPx;

  function createSequenceController(name, wrapperEl, canvasEl, seqConfig) {
    const ctx = canvasEl ? canvasEl.getContext("2d", { alpha: false }) : null;
    const useMobile = isMobileViewport();
    const pathFn = useMobile ? seqConfig.mobilePath : seqConfig.desktopPath;

    return {
      name,
      wrapperEl,
      canvasEl,
      ctx,
      frameCount: seqConfig.frameCount,
      pathFn,
      images: new Array(seqConfig.frameCount),
      loaded: new Array(seqConfig.frameCount).fill(false),
      targetFrame: 0,
      currentFrame: 0,
      lastDrawnFrame: -1,
      dirty: true,
      lastRect: { dx: 0, dy: 0, dw: 1, dh: 1 },
      startedBackground: false,
    };
  }

  const heroCtrl = createSequenceController("hero", heroSection, heroCanvas, cfg.sequences.hero);
  const dismantleCtrl = createSequenceController(
    "dismantle",
    dismantleSection,
    dismantleCanvas,
    cfg.sequences.dismantle
  );

  // Store hero chapter DOM elements
  const heroChapterEls = cfg.heroChapters.map((ch) => ({
    ...ch,
    el: document.getElementById(ch.id),
  }));

  function loadSingleFrame(ctrl, index) {
    if (index < 0 || index >= ctrl.frameCount) return Promise.resolve();
    if (ctrl.images[index]) return Promise.resolve();

    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.src = ctrl.pathFn(index + 1);
      ctrl.images[index] = img;

      const markLoaded = () => {
        ctrl.loaded[index] = true;
        if (Math.abs(Math.round(ctrl.currentFrame) - index) <= 2) {
          ctrl.dirty = true;
        }
        resolve();
      };

      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(markLoaded).catch(markLoaded);
        } else {
          markLoaded();
        }
      };

      img.onerror = () => resolve();
    });
  }

  async function loadRangeSequential(ctrl, startIdx, endIdx, concurrency = 5, onStep = null) {
    let cursor = startIdx;

    async function worker() {
      while (cursor <= endIdx) {
        const i = cursor++;
        await loadSingleFrame(ctrl, i);
        if (onStep) onStep(i);
      }
    }

    const workers = [];
    for (let w = 0; w < concurrency; w++) {
      workers.push(worker());
    }
    await Promise.all(workers);
  }

  function getNearestLoadedImage(ctrl, targetIdx) {
    if (ctrl.loaded[targetIdx]) return ctrl.images[targetIdx];
    for (let offset = 1; offset < ctrl.frameCount; offset++) {
      const right = targetIdx + offset;
      if (right < ctrl.frameCount && ctrl.loaded[right]) return ctrl.images[right];
      const left = targetIdx - offset;
      if (left >= 0 && ctrl.loaded[left]) return ctrl.images[left];
    }
    return null;
  }

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    [heroCtrl, dismantleCtrl].forEach((ctrl) => {
      if (!ctrl.canvasEl) return;
      const stage = ctrl.canvasEl.parentElement;
      const w = Math.max(1, stage.clientWidth);
      const h = Math.max(1, stage.clientHeight);
      ctrl.canvasEl.width = Math.round(w * dpr);
      ctrl.canvasEl.height = Math.round(h * dpr);
      ctrl.dirty = true;
    });
  }

  function drawFrame(ctrl, frameIdx) {
    if (!ctrl.ctx || !ctrl.canvasEl) return;
    const img = getNearestLoadedImage(ctrl, frameIdx);
    const cw = ctrl.canvasEl.width;
    const ch = ctrl.canvasEl.height;

    ctrl.ctx.fillStyle = "#07080A";
    ctrl.ctx.fillRect(0, 0, cw, ch);

    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const isLandscape = cw >= ch;

    // Landscape: cover-fit; Portrait: contain-fit vertically centered on --asphalt
    const scale = isLandscape ? Math.max(cw / iw, ch / ih) : Math.min(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;

    ctrl.ctx.drawImage(img, dx, dy, dw, dh);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctrl.lastRect = {
      dx: dx / dpr,
      dy: dy / dpr,
      dw: dw / dpr,
      dh: dh / dpr,
    };

    if (ctrl.name === "dismantle") {
      positionDismantleCallouts();
    }
  }

  /* ========================================================================
     7. DISMANTLE CALLOUTS
     ======================================================================== */
  const calloutNodes = [];

  function initDismantleCallouts() {
    if (!calloutLayerEl) return;
    calloutLayerEl.innerHTML = "";

    cfg.dismantleCallouts.forEach((item) => {
      const wrap = document.createElement("div");
      wrap.className = "callout";
      wrap.dataset.id = item.id;

      const dot = document.createElement("span");
      dot.className = "callout-dot";

      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "callout-svg");
      const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      line.setAttribute("class", "callout-line");
      svg.appendChild(line);

      const card = document.createElement("div");
      card.className = "callout-card";
      card.innerHTML = `
        <span class="mono-type callout-card-label">${item.label}</span>
        <p class="callout-card-text">${item.text}</p>
      `;

      wrap.appendChild(svg);
      wrap.appendChild(dot);
      wrap.appendChild(card);
      calloutLayerEl.appendChild(wrap);

      calloutNodes.push({ item, wrap, dot, line, card });
    });

    positionDismantleCallouts();
  }

  function positionDismantleCallouts() {
    if (!calloutLayerEl || prefersReducedMotion) return;
    const stageW = calloutLayerEl.clientWidth || window.innerWidth;
    const stageH = calloutLayerEl.clientHeight || window.innerHeight;
    const rect = dismantleCtrl.lastRect;
    const usePortraitStack = stageW < cfg.sections.mobileBreakpointPx;

    calloutNodes.forEach((node, idx) => {
      const { item, wrap, dot, line, card } = node;
      const baseX = rect.dw > 10 ? rect.dx + (item.x / 100) * rect.dw : (item.x / 100) * stageW;
      const baseY = rect.dh > 10 ? rect.dy + (item.y / 100) * rect.dh : (item.y / 100) * stageH;

      dot.style.left = `${baseX}px`;
      dot.style.top = `${baseY}px`;

      if (usePortraitStack) {
        // Place cards neatly above/below the contain-fit car on mobile
        const cardW = Math.min(220, stageW - 40);
        const cardX = idx % 2 === 0 ? 20 : stageW - cardW - 20;
        const cardY = idx < 2 ? Math.max(130, rect.dy - 140 + idx * 70) : Math.min(stageH - 110, rect.dy + rect.dh + 20 + (idx - 2) * 74);
        card.style.left = `${cardX}px`;
        card.style.top = `${cardY}px`;
        card.style.width = `${cardW}px`;
        const anchorX = cardX + cardW * 0.5;
        const anchorY = idx < 2 ? cardY + 54 : cardY;
        line.setAttribute("points", `${baseX},${baseY} ${anchorX},${anchorY}`);
      } else {
        const offsetX = (item.dx / 100) * stageW;
        const offsetY = (item.dy / 100) * stageH;
        const elbowX = clamp(baseX + offsetX, 40, stageW - 260);
        const elbowY = clamp(baseY + offsetY, 100, stageH - 100);
        const cardLeft = item.align === "right" ? Math.max(24, elbowX - 220) : Math.min(stageW - 244, elbowX);
        const cardTop = elbowY - 22;

        card.style.left = `${cardLeft}px`;
        card.style.top = `${cardTop}px`;
        card.style.width = "";

        const attachX = item.align === "right" ? cardLeft + 220 : cardLeft;
        line.setAttribute("points", `${baseX},${baseY} ${elbowX},${elbowY} ${attachX},${elbowY}`);
      }

      wrap.style.inset = "0";
    });
  }

  /* ========================================================================
     8. HERO & DISMANTLE SCROLL UPDATE
     ======================================================================== */
  function getSectionProgress(wrapperEl) {
    if (!wrapperEl) return 0;
    const rect = wrapperEl.getBoundingClientRect();
    const distance = Math.max(1, wrapperEl.offsetHeight - window.innerHeight);
    return clamp(-rect.top / distance, 0, 1);
  }

  function updateHeroOverlays(progress) {
    if (heroProgressEl) {
      heroProgressEl.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    // Canvas fades to solid black over the last 5% of hero scroll
    if (heroCanvas) {
      const fadeStart = cfg.sections.canvasFadeStart;
      if (progress >= fadeStart) {
        const fadeT = clamp((progress - fadeStart) / (1 - fadeStart), 0, 1);
        heroCanvas.style.opacity = (1 - fadeT).toFixed(3);
      } else {
        heroCanvas.style.opacity = "1";
      }
    }

    // Telemetry HUD
    if (hudSpeedEl) {
      const speed = Math.round(progress * cfg.heroTelemetry.maxSpeedKmh);
      hudSpeedEl.textContent = `${String(speed).padStart(3, "0")} KM/H`;
    }
    if (hudDistanceEl) {
      const dist = (progress * cfg.heroTelemetry.maxDistanceKm).toFixed(1);
      hudDistanceEl.textContent = `${dist} KM`;
    }

    // Chapters fade + line reveal
    let activeChapterIndex = "01/04";
    heroChapterEls.forEach((ch) => {
      if (!ch.el) return;
      let opacity = 0;

      if (progress >= ch.start && progress <= ch.end) {
        if (progress < ch.fadeInEnd) {
          opacity = (progress - ch.start) / Math.max(0.001, ch.fadeInEnd - ch.start);
        } else if (progress > ch.fadeOutStart) {
          opacity = 1 - (progress - ch.fadeOutStart) / Math.max(0.001, ch.end - ch.fadeOutStart);
        } else {
          opacity = 1;
        }
        activeChapterIndex = ch.hudIndex;
      } else if (progress > ch.end) {
        activeChapterIndex = ch.hudIndex;
      }

      opacity = clamp(opacity, 0, 1);
      ch.el.style.opacity = opacity.toFixed(3);
      ch.el.classList.toggle("is-revealed", opacity > 0.08);
      ch.el.classList.toggle("is-active", opacity > 0.15);
    });

    if (hudChapterEl) {
      hudChapterEl.textContent = activeChapterIndex;
    }
  }

  function updateDismantleOverlays(progress) {
    if (dismantleProgressEl) {
      dismantleProgressEl.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    calloutNodes.forEach(({ item, wrap }) => {
      wrap.classList.toggle("is-visible", progress >= item.threshold);
    });
  }

  /* ========================================================================
     9. PRELOADER + BACKGROUND STREAMING
     ======================================================================== */
  const preloaderEl = document.getElementById("preloader");
  const preloaderLineEl = document.getElementById("preloader-line");
  const preloaderCounterEl = document.getElementById("preloader-counter");

  async function runPreloader() {
    if (prefersReducedMotion) {
      if (preloaderEl) preloaderEl.classList.add("is-done");
      document.body.classList.remove("is-loading");
      return;
    }

    document.body.classList.add("is-loading");
    const initialCount = Math.min(cfg.sequences.hero.preloadInitial, heroCtrl.frameCount);
    let completed = 0;

    await loadRangeSequential(heroCtrl, 0, initialCount - 1, 6, () => {
      completed++;
      const pct = Math.round((completed / initialCount) * 100);
      if (preloaderLineEl) preloaderLineEl.style.transform = `scaleX(${(pct / 100).toFixed(3)})`;
      if (preloaderCounterEl) preloaderCounterEl.textContent = String(pct).padStart(3, "0");
    });

    // Draw initial frame before reveal
    drawFrame(heroCtrl, 0);
    heroCtrl.lastDrawnFrame = 0;
    updateHeroOverlays(0);

    // Flash bright line briefly, then fade out preloader
    if (preloaderEl) {
      preloaderEl.classList.add("is-flash");
      setTimeout(() => {
        preloaderEl.classList.add("is-done");
        document.body.classList.remove("is-loading");
      }, 180);
    } else {
      document.body.classList.remove("is-loading");
    }

    // Background-load remaining hero frames, then dismantle frames in order
    loadRangeSequential(heroCtrl, initialCount, heroCtrl.frameCount - 1, 5).then(() => {
      if (!dismantleCtrl.startedBackground) {
        dismantleCtrl.startedBackground = true;
        loadRangeSequential(dismantleCtrl, 0, dismantleCtrl.frameCount - 1, 5);
      }
    });
  }

  /* ========================================================================
     10. SECTION 4 — LINEUP ACCORDION
     ======================================================================== */
  const lineupTrackEl = document.getElementById("lineup-track");
  let slideEls = [];
  let hoverDebounceTimer = null;

  function openLineupSlide(modelId, focusToggle = false) {
    slideEls.forEach(({ el, toggle, id }) => {
      const isTarget = id === modelId;
      el.classList.toggle("is-open", isTarget);
      toggle.setAttribute("aria-expanded", String(isTarget));
      if (isTarget && focusToggle) {
        toggle.focus();
      }
    });
  }

  function initLineup() {
    if (!lineupTrackEl) return;
    lineupTrackEl.innerHTML = "";
    slideEls = [];

    cfg.lineupModels.forEach((model, index) => {
      const isDefaultOpen = index === 0;
      const slide = document.createElement("div");
      slide.className = `lineup-slide${isDefaultOpen ? " is-open" : ""}`;
      slide.dataset.model = model.id;

      // Accessible toggle button for slide
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "slide-toggle";
      toggle.setAttribute("aria-expanded", String(isDefaultOpen));
      toggle.setAttribute("aria-label", `${model.number} ${model.name} — ${model.tagline}`);
      toggle.dataset.cursorLabel = "OPEN";
      toggle.innerHTML = `
        <span class="mono-type slide-num-closed">${model.number}</span>
        <span class="mono-type slide-name-closed">${model.name}</span>
      `;

      // Media layer
      const media = document.createElement("div");
      media.className = "slide-media";
      const img = document.createElement("img");
      img.className = "slide-img";
      img.src = model.image;
      img.alt = model.alt;
      img.decoding = "async";
      if (!isDefaultOpen) {
        img.loading = "lazy";
      }
      media.appendChild(img);

      // Shared floor line at 72% height
      const floorLine = document.createElement("div");
      floorLine.className = "slide-floor-line";
      floorLine.setAttribute("aria-hidden", "true");

      // Open UI layer
      const openUi = document.createElement("div");
      openUi.className = "slide-open-ui";

      const swatchesHtml = model.swatches
        .map(
          (sw, sIdx) => `
          <button
            type="button"
            class="swatch-btn${sIdx === 0 ? " is-active" : ""}"
            style="background-color: ${sw.hex};"
            aria-label="${model.name} finish: ${sw.name}"
            title="${sw.name}"
            data-swatch-idx="${sIdx}"
          ></button>
        `
        )
        .join("");

      openUi.innerHTML = `
        <div class="slide-open-top">
          <div>
            <span class="mono-type slide-open-num reveal-item">${model.number}</span>
            <h3 class="display-type slide-open-name reveal-item">${model.name}</h3>
          </div>
        </div>
        <div class="slide-open-bottom">
          <p class="slide-open-tagline reveal-item">${model.tagline}</p>
          <div class="slide-specs-grid reveal-item">
            <div>
              <span class="mono-type slide-spec-label">RANGE</span>
              <span class="mono-type slide-spec-value">${model.range}</span>
            </div>
            <div>
              <span class="mono-type slide-spec-label">0–100 KM/H</span>
              <span class="mono-type slide-spec-value">${model.acceleration}</span>
            </div>
            <div>
              <span class="mono-type slide-spec-label">POWER</span>
              <span class="mono-type slide-spec-value">${model.power}</span>
            </div>
          </div>
          <div class="slide-actions-row reveal-item">
            <div class="slide-swatches" role="group" aria-label="${model.name} exterior finishes">
              ${swatchesHtml}
            </div>
            <a href="#reserve" class="mono-type slide-configure" data-configure-model="${model.name}" data-cursor-label="CONFIGURE">
              Configure →
            </a>
          </div>
        </div>
      `;

      slide.appendChild(media);
      slide.appendChild(floorLine);
      slide.appendChild(toggle);
      slide.appendChild(openUi);
      lineupTrackEl.appendChild(slide);

      slideEls.push({ el: slide, toggle, id: model.id, index });

      // Hover activation on fine pointer devices (debounced 80ms)
      slide.addEventListener("mouseenter", () => {
        if (!isFinePointer || isMobileViewport()) return;
        clearTimeout(hoverDebounceTimer);
        hoverDebounceTimer = setTimeout(() => {
          openLineupSlide(model.id);
        }, cfg.sections.hoverDebounceMs);
      });

      // Click/Tap activation
      toggle.addEventListener("click", () => {
        openLineupSlide(model.id);
      });

      // Keyboard Arrow navigation across slides
      slide.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          const next = slideEls[(index + 1) % slideEls.length];
          openLineupSlide(next.id, true);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          const prev = slideEls[(index - 1 + slideEls.length) % slideEls.length];
          openLineupSlide(prev.id, true);
        } else if (e.key === "Home") {
          e.preventDefault();
          openLineupSlide(slideEls[0].id, true);
        } else if (e.key === "End") {
          e.preventDefault();
          openLineupSlide(slideEls[slideEls.length - 1].id, true);
        }
      });

      // Swatch selection
      openUi.querySelectorAll(".swatch-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          openUi.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
        });
      });

      // Configure -> link pre-selects model in Reserve section
      const configLink = openUi.querySelector(".slide-configure");
      if (configLink) {
        configLink.addEventListener("click", () => {
          openReserveWithModel(model.name);
        });
      }
    });

    // Clear pending hover debounce when leaving the track
    lineupTrackEl.addEventListener("mouseleave", () => {
      clearTimeout(hoverDebounceTimer);
    });

    // Wire Hero "Discover the GT-E" and Footer model links
    const discoverGte = document.getElementById("discover-gte");
    if (discoverGte) {
      discoverGte.addEventListener("click", () => openLineupSlide("gt-e"));
    }

    document.querySelectorAll("[data-select-model]").forEach((link) => {
      link.addEventListener("click", () => {
        openLineupSlide(link.dataset.selectModel);
      });
    });
  }

  /* ========================================================================
     11. SECTION 5 — RESERVE PANEL
     ======================================================================== */
  const reserveTrigger = document.getElementById("reserve-trigger");
  const reservePanel = document.getElementById("reserve-panel");
  const reserveModelSelect = document.getElementById("reserve-model");
  const reserveEmailInput = document.getElementById("reserve-email");
  const reserveStatus = document.getElementById("reserve-status");

  function openReserveWithModel(modelName) {
    if (!reservePanel || !reserveTrigger) return;
    reservePanel.hidden = false;
    reserveTrigger.setAttribute("aria-expanded", "true");
    if (reserveModelSelect && modelName) {
      reserveModelSelect.value = modelName;
    }
  }

  function initReserve() {
    if (!reserveTrigger || !reservePanel) return;

    reserveTrigger.addEventListener("click", () => {
      const isExpanded = reserveTrigger.getAttribute("aria-expanded") === "true";
      reserveTrigger.setAttribute("aria-expanded", String(!isExpanded));
      reservePanel.hidden = isExpanded;
      if (!isExpanded && reserveEmailInput) {
        reserveEmailInput.focus();
      }
    });

    reservePanel.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = reserveEmailInput ? reserveEmailInput.value.trim() : "";
      const model = reserveModelSelect ? reserveModelSelect.value : "GT-E";

      if (!email || !email.includes("@")) {
        if (reserveStatus) reserveStatus.textContent = "ENTER A VALID EMAIL ADDRESS.";
        return;
      }

      if (reserveStatus) {
        reserveStatus.textContent = `ALLOCATION REGISTERED — NOCTIS ${model} · ${email.toUpperCase()}`;
      }
      reservePanel.reset();
    });
  }

  /* ========================================================================
     12. REDUCED MOTION STATIC RENDERING
     ======================================================================== */
  function initReducedMotion() {
    const heroStrip = document.getElementById("hero-reduced");
    const dismantleStrip = document.getElementById("dismantle-reduced");
    const useMobile = isMobileViewport();

    if (heroStrip) {
      heroStrip.innerHTML = "";
      cfg.sequences.hero.reducedMotionProgress.forEach((p, idx) => {
        const frameNum = Math.round(p * (cfg.sequences.hero.frameCount - 1)) + 1;
        const src = useMobile
          ? cfg.sequences.hero.mobilePath(frameNum)
          : cfg.sequences.hero.desktopPath(frameNum);
        const card = document.createElement("div");
        card.className = "reduced-frame-card";
        card.innerHTML = `
          <span class="mono-type section-eyebrow">CHAPTER 0${idx + 1}/04</span>
          <img src="${src}" alt="NOCTIS GT-E Hero Chapter ${idx + 1}" loading="lazy" />
        `;
        heroStrip.appendChild(card);
      });
    }

    if (dismantleStrip) {
      dismantleStrip.innerHTML = "";
      cfg.sequences.dismantle.reducedMotionProgress.forEach((p, idx) => {
        const frameNum = Math.round(p * (cfg.sequences.dismantle.frameCount - 1)) + 1;
        const src = useMobile
          ? cfg.sequences.dismantle.mobilePath(frameNum)
          : cfg.sequences.dismantle.desktopPath(frameNum);
        const card = document.createElement("div");
        card.className = "reduced-frame-card";
        card.innerHTML = `
          <span class="mono-type section-eyebrow">${idx === 0 ? "ASSEMBLED" : "DISMANTLED"}</span>
          <img src="${src}" alt="NOCTIS GT-E Architecture ${idx === 0 ? "Assembled" : "Dismantled"}" loading="lazy" />
        `;
        dismantleStrip.appendChild(card);
      });
    }
  }

  /* ========================================================================
     13. SINGLE MAIN REQUESTANIMATIONFRAME LOOP
     ======================================================================== */
  function startAnimationLoop() {
    if (prefersReducedMotion) return;

    function tick(now) {
      tickFilmGrain(now);
      tickCursor();
      updateStatement();

      // Hero sequence
      const heroProgress = getSectionProgress(heroCtrl.wrapperEl);
      heroCtrl.targetFrame = Math.round(heroProgress * (heroCtrl.frameCount - 1));
      heroCtrl.currentFrame = lerp(
        heroCtrl.currentFrame,
        heroCtrl.targetFrame,
        cfg.sections.scrollLerp
      );
      const heroRounded = clamp(Math.round(heroCtrl.currentFrame), 0, heroCtrl.frameCount - 1);
      const heroSmoothProgress = heroCtrl.currentFrame / Math.max(1, heroCtrl.frameCount - 1);

      if (heroRounded !== heroCtrl.lastDrawnFrame || heroCtrl.dirty) {
        drawFrame(heroCtrl, heroRounded);
        heroCtrl.lastDrawnFrame = heroRounded;
        heroCtrl.dirty = false;
      }
      updateHeroOverlays(heroSmoothProgress);

      // Dismantle sequence (start loading early if user scrolls near it before hero finishes)
      if (!dismantleCtrl.startedBackground && dismantleCtrl.wrapperEl) {
        const dRect = dismantleCtrl.wrapperEl.getBoundingClientRect();
        if (dRect.top < window.innerHeight * 2) {
          dismantleCtrl.startedBackground = true;
          loadRangeSequential(dismantleCtrl, 0, dismantleCtrl.frameCount - 1, 5);
        }
      }

      const dismantleProgress = getSectionProgress(dismantleCtrl.wrapperEl);
      dismantleCtrl.targetFrame = Math.round(dismantleProgress * (dismantleCtrl.frameCount - 1));
      dismantleCtrl.currentFrame = lerp(
        dismantleCtrl.currentFrame,
        dismantleCtrl.targetFrame,
        cfg.sections.scrollLerp
      );
      const dismantleRounded = clamp(
        Math.round(dismantleCtrl.currentFrame),
        0,
        dismantleCtrl.frameCount - 1
      );
      const dismantleSmoothProgress =
        dismantleCtrl.currentFrame / Math.max(1, dismantleCtrl.frameCount - 1);

      if (dismantleRounded !== dismantleCtrl.lastDrawnFrame || dismantleCtrl.dirty) {
        drawFrame(dismantleCtrl, dismantleRounded);
        dismantleCtrl.lastDrawnFrame = dismantleRounded;
        dismantleCtrl.dirty = false;
      }
      updateDismantleOverlays(dismantleSmoothProgress);

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* ========================================================================
     14. INITIALIZATION
     ======================================================================== */
  function applyConfigHeights() {
    if (heroSection) heroSection.style.height = `${cfg.sections.heroHeightVh}vh`;
    if (dismantleSection) dismantleSection.style.height = `${cfg.sections.dismantleHeightVh}vh`;
  }

  function init() {
    applyConfigHeights();
    initFilmGrain();
    initCursor();
    initNav();
    initStatement();
    initDismantleCallouts();
    initLineup();
    initReserve();
    initRevealObservers();

    if (prefersReducedMotion) {
      initReducedMotion();
      runPreloader();
      return;
    }

    resizeCanvases();
    window.addEventListener("resize", () => {
      resizeCanvases();
      positionDismantleCallouts();
    });

    runPreloader();
    startAnimationLoop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
