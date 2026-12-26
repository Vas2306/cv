
      /* =====================================
   НАЛАШТУВАННЯ ПРЕЗЕНТАЦІЇ
   Змінюйте true / false для незалежних функцій.
   ===================================== */
      const PRESENTATION_CONFIG = {
        autoDeviceScroll: true,
        scrollOnReload: true,
        loopDeviceScroll: false,
        scrollDuration: 25000,
        scrollStartDelay: 1500,
        interactiveRegistration: true,
        revealAnimations: false,
        showScrollControls: true,
        recordingMode: false,
        respectReducedMotion: true,
        imageZoom: true,
      };
    


(() => {
  document.documentElement.classList.add("js-enabled");
  const details = document.querySelector(".nav details");
  document.querySelectorAll(".nav nav a").forEach(a => {
    a.addEventListener("click", () => { details.open = false; });
  });
  window.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      document.body.classList.remove("recording");
      details.open = false;
    }
  });
})();


/* 02. Автоматична прокрутка пристроїв — лише у видимій області. */
(() => {
  const cfg = PRESENTATION_CONFIG,
    demo = document.querySelector("#device-demo"),
    screens = [...demo.querySelectorAll(".device-scroll")],
    screenImages = screens.map(s => s.querySelector("img")),
    controls = document.getElementById("scroll-controls"),
    toggle = document.getElementById("scroll-toggle"),
    replay = document.getElementById("scroll-replay"),
    status = document.getElementById("scroll-status");
  const reduce = cfg.respectReducedMotion && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0, timer = 0, elapsed = 0, start = 0, running = false,
      started = false, finished = false, pending = false, intent = false, token = 0;
  const max = s => Math.max(0, s.scrollHeight - s.clientHeight);
  const visible = () => {
    const r = demo.getBoundingClientRect();
    return !document.hidden && Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > 0;
  };
  if (!cfg.showScrollControls) controls.style.setProperty("display", "none", "important");
  if (!cfg.autoDeviceScroll) {
    toggle.hidden = true; replay.hidden = true;
    status.textContent = "Ручна прокрутка";
  }
  const state = () => {
    toggle.textContent = running || pending ? "Пауза" : finished ? "Повторити" : "Продовжити";
    toggle.setAttribute("aria-label", toggle.textContent);
  };
  function stop() {
    ++token;
    clearTimeout(timer); timer = 0;
    cancelAnimationFrame(raf); raf = 0;
    pending = false;
    if (running) {
      elapsed = Math.min(cfg.scrollDuration, performance.now() - start);
      running = false;
    }
    state();
  }
  function tick(now) {
    if (!running) return;
    if (!visible()) {
      stop(); status.textContent = "Пауза поза областю перегляду";
      return;
    }
    elapsed = Math.min(cfg.scrollDuration, now - start);
    const progress = elapsed / Math.max(1, cfg.scrollDuration);
    const ease = progress * progress * (3 - 2 * progress);
    screens.forEach(s => s.scrollTop = Math.round(max(s) * Math.max(0, Math.min(1, ease))));
    if (progress >= 1) {
      running = false; finished = true;
      screens.forEach(s => s.scrollTop = max(s));
      status.textContent = "Демонстрацію завершено";
      state();
      if (cfg.loopDeviceScroll && intent) {
        pending = true;
        timer = setTimeout(() => begin(true), 1800);
      } else intent = false;
      return;
    }
    raf = requestAnimationFrame(tick);
  }
  async function begin(reset = false) {
    if (!cfg.autoDeviceScroll) return;
    stop();
    if (reset || finished) {
      elapsed = 0; finished = false;
      screens.forEach(s => s.scrollTop = 0);
    }
    started = true; intent = true;
    if (!visible()) return;
    pending = true; state();
    status.textContent = "Завантаження макетів";
    const generation = ++token;
    // Native lazy loading stays active until the device demo enters the viewport.
    await Promise.allSettled(screenImages.filter(Boolean).map(img => {
      img.loading = "eager";
      return img.decode ? img.decode() : Promise.resolve();
    }));
    if (generation !== token || !intent || !visible()) {
      if (generation === token) { pending = false; state(); }
      return;
    }
    pending = false; running = true;
    start = performance.now() - elapsed;
    status.textContent = "Автоматична прокрутка";
    state();
    raf = requestAnimationFrame(tick);
  }
  function schedule(reset = true) {
    if (!cfg.autoDeviceScroll || !visible()) return;
    stop(); intent = true; started = true; pending = true;
    timer = setTimeout(() => begin(reset), cfg.scrollStartDelay);
    status.textContent = "Автопрокрутка розпочнеться за мить";
    state();
  }
  function visibilityChanged() {
    if (!visible()) {
      if (running || pending) {
        stop(); status.textContent = "Пауза поза областю перегляду";
      }
      return;
    }
    if (!started && cfg.autoDeviceScroll && cfg.scrollOnReload && !reduce) {
      schedule(true);
    } else if (intent && !running && !pending && (!finished || cfg.loopDeviceScroll)) {
      begin(finished);
    }
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(visibilityChanged, {threshold: [0, 0.01, 0.1]});
    observer.observe(demo);
  } else {
    window.addEventListener("scroll", visibilityChanged, {passive: true});
    window.addEventListener("resize", visibilityChanged, {passive: true});
    visibilityChanged();
  }
  document.addEventListener("visibilitychange", visibilityChanged);
  if (reduce) status.textContent = "Зменшений рух · ручне керування";
  toggle.addEventListener("click", () => {
    if (running || pending || intent) {
      intent = false; started = true; stop(); status.textContent = "Пауза";
    } else begin(finished || !started);
  });
  replay.addEventListener("click", () => begin(true));
  screens.forEach(s => {
    ["wheel","touchstart","pointerdown","keydown"].forEach(event =>
      s.addEventListener(event, () => {
        intent = false; started = true; stop(); status.textContent = "Ручна прокрутка";
      }, {passive: true})
    );
  });
  function record() {
    started = true;
    document.body.classList.add("recording");
    demo.scrollIntoView({block: "center", behavior: "instant"});
    if (cfg.autoDeviceScroll) {
      stop(); intent = true; elapsed = 0; finished = false;
      screens.forEach(s => s.scrollTop = 0);
      schedule(true);
    }
  }
  document.getElementById("record-toggle").addEventListener("click", record);
  if (cfg.recordingMode || new URLSearchParams(location.search).get("recording") === "1") {
    // Deferred script may execute before or after the load event.
    if (document.readyState === "complete") record();
    else window.addEventListener("load", record, {once: true});
  }
  state();
})();



      (() => {
        const cfg = PRESENTATION_CONFIG,
          root = document.getElementById("registration");
        if (!cfg.interactiveRegistration) {
          root.hidden = true;
          return;
        }
        let step = 0;
        const next = document.getElementById("reg-next"),
          reset = document.getElementById("reg-reset"),
          status = document.getElementById("reg-status"),
          frame = document.getElementById("reg-frame");
        function render(n) {
          step = n;
          frame.dataset.step = String(step);
          root
            .querySelectorAll(".reg-screen")
            .forEach((el, i) => (el.hidden = i !== step));
          root.querySelectorAll("[data-step-marker]").forEach((el, i) => {
            el.classList.toggle("current", i === step);
            if (i === step) el.setAttribute("aria-current", "step");
            else el.removeAttribute("aria-current");
          });
          next.textContent = [
            "Приєднатися",
            "Імітувати надсилання анкети",
            "Повернутися на головну",
          ][step];
          reset.hidden = step === 0;
          status.textContent = [
            "Лендинг",
            "Анкета вступу",
            "Підтвердження участі",
          ][step];
        }
        root
          .querySelectorAll("[data-next]")
          .forEach((btn) =>
            btn.addEventListener("click", () =>
              render(Number(btn.dataset.next)),
            ),
          );
        next.addEventListener("click", () => render((step + 1) % 3));
        reset.addEventListener("click", () => render(0));
        render(0);
      })();
    


// (() => {
//   if (!PRESENTATION_CONFIG.imageZoom) return;
//   const dialog = document.getElementById("zoom-dialog"),
//     target = document.getElementById("zoom-image"),
//     image = document.createElement("img"),
//     label = document.getElementById("zoom-label"),
//     scroll = document.getElementById("zoom-scroll");
//   image.className = "asset-image";
//   image.id = "zoom-original";
//   image.decoding = "async";
//   target.appendChild(image);
//   document.addEventListener("click", e => {
//     const button = e.target.closest("[data-zoom]");
//     if (!button) return;
//     const preview = button.querySelector("img");
//     if (!preview || !button.dataset.original) return;
//     target.className = "visual a-" + button.dataset.zoom;
//     const ratio = getComputedStyle(button).aspectRatio.split("/").map(Number);
//     target.style.width = ratio[0] / ratio[1] < 0.6 ? "min(100%, 700px)" : "100%";
//     label.textContent = button.getAttribute("aria-label").replace("Збільшити: ", "");
//     image.alt = preview.alt;
//     image.width = Number(preview.dataset.originalWidth);
//     image.height = Number(preview.dataset.originalHeight);
//     image.src = button.dataset.original;
//     dialog.showModal();
//     scroll.scrollTop = 0;
//   });
//   document.getElementById("zoom-close").onclick = () => dialog.close();
//   dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
//   dialog.addEventListener("close", () => { image.removeAttribute("src"); });
// })();

(() => {
  if (!PRESENTATION_CONFIG.imageZoom) return;
  const dialog = document.getElementById("zoom-dialog"),
    target = document.getElementById("zoom-image"),
    image = document.createElement("img"),
    label = document.getElementById("zoom-label"),
    scroll = document.getElementById("zoom-scroll");
  image.className = "asset-image";
  image.id = "zoom-original";
  image.decoding = "async";
  target.appendChild(image);

  function getBestImageSrc(preview, fallback) {
    if (preview.srcset) {
      const candidates = preview.srcset
        .split(",")
        .map(item => item.trim().split(/\s+/))
        .map(([url, descriptor]) => ({
          url,
          width: descriptor ? parseInt(descriptor, 10) : 0,
        }))
        .filter(item => item.url)
        .sort((a, b) => b.width - a.width);
      if (candidates.length > 0) return candidates[0].url;
    }
    return preview.getAttribute("src") || fallback;
  }

  document.addEventListener("click", e => {
    const button = e.target.closest("[data-zoom]");
    if (!button) return;
    const preview = button.querySelector("img");
    if (!preview) return;
    const src = getBestImageSrc(preview, button.dataset.original);
    if (!src) return;
    target.className = "visual a-" + button.dataset.zoom;
    const ratio = getComputedStyle(button).aspectRatio.split("/").map(Number);
    target.style.width = ratio[0] / ratio[1] < 0.6 ? "min(100%, 700px)" : "100%";
    label.textContent = (button.getAttribute("aria-label") || "").replace("Збільшити: ", "");
    image.alt = preview.alt;
    image.width = Number(preview.dataset.originalWidth) || preview.naturalWidth;
    image.height = Number(preview.dataset.originalHeight) || preview.naturalHeight;
    image.src = src;
    dialog.showModal();
    scroll.scrollTop = 0;
  });

  document.getElementById("zoom-close").onclick = () => dialog.close();
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { image.removeAttribute("src"); });
})();

      (() => {
        const cfg = PRESENTATION_CONFIG;
        if (
          !cfg.revealAnimations || !("IntersectionObserver" in window) ||
          (cfg.respectReducedMotion &&
            matchMedia("(prefers-reduced-motion: reduce)").matches)
        )
          return;
        const observer = new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => {
              if (e.isIntersecting) {
                e.target.classList.add("visible");
                observer.unobserve(e.target);
              }
            }),
          { threshold: 0.03 },
        );
        document.querySelectorAll(".chapter-head").forEach((el) => {
          el.classList.add("reveal");
          observer.observe(el);
        });
      })();
    