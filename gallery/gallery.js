/* SOOFINEDAY — Project Gallery / case pages (v2)
   1. photo viewer: main frame + prev/next + counter + centered thumbnails
      (click, keyboard arrows, touch swipe, lightbox zoom, subtle thumb parallax)
   2. copy prompt block
   3. reveal on scroll (progressive enhancement) */
(function () {
  "use strict";
  var doc = document;
  var root = doc.documentElement;
  root.classList.add("js");

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. reveal ---------- */
  var items = [].slice.call(doc.querySelectorAll("[data-rv]"));
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 2. photo viewer ---------- */
  [].slice.call(doc.querySelectorAll("[data-viewer]")).forEach(function (viewer) {
    var thumbs = [].slice.call(viewer.querySelectorAll(".v-thumb"));
    if (!thumbs.length) return;

    var slides = thumbs.map(function (t) {
      return {
        src: t.getAttribute("data-src") || (t.querySelector("img") ? t.querySelector("img").src : ""),
        alt: t.getAttribute("data-alt") || "",
        cap: t.getAttribute("data-cap") || ""
      };
    });

    var imgs = [].slice.call(viewer.querySelectorAll(".v-img"));
    var frame = viewer.querySelector("[data-frame]");
    var capEl = viewer.querySelector("[data-caption]");
    var curEl = viewer.querySelector("[data-cur]");
    var totalEl = viewer.querySelector("[data-total]");
    var scroller = viewer.querySelector("[data-thumbs]");
    var prevBtn = viewer.querySelector("[data-prev]");
    var nextBtn = viewer.querySelector("[data-next]");
    var total = slides.length;
    var cur = 0;
    var flip = 0;           /* imgs[flip] is currently visible */
    var token = 0;
    var dir = "next";
    var stage = viewer.querySelector(".v-stage");
    var peekPrev = doc.createElement("div"); peekPrev.className = "v-peek v-peek--prev"; peekPrev.setAttribute("aria-hidden", "true");
    var peekNext = doc.createElement("div"); peekNext.className = "v-peek v-peek--next"; peekNext.setAttribute("aria-hidden", "true");
    if (stage) { stage.insertBefore(peekPrev, stage.firstChild); stage.appendChild(peekNext); }
    function setPeek(el, slide) {
      if (!el) return;
      var im = el.querySelector("img");
      if (!im) { im = doc.createElement("img"); im.alt = ""; im.setAttribute("aria-hidden", "true"); el.appendChild(im); }
      if (slide && slide.src && im.getAttribute("src") !== slide.src) im.src = slide.src;
    }

    if (totalEl) totalEl.textContent = String(total);
    if (total < 2) { if (prevBtn) prevBtn.hidden = true; if (nextBtn) nextBtn.hidden = true; }

    /* lightbox (one per page, shared by the single viewer) */
    var lb = doc.querySelector("[data-lb]");
    var lbImg = lb ? lb.querySelector("[data-lb-img]") : null;
    var lbCap = lb ? lb.querySelector("[data-lb-cap]") : null;
    var lbCur = lb ? lb.querySelector("[data-lb-cur]") : null;
    var lbTotal = lb ? lb.querySelector("[data-lb-total]") : null;
    var lbClose = lb ? lb.querySelector("[data-lb-close]") : null;
    var lastFocus = null;
    if (lbTotal) lbTotal.textContent = String(total);

    function preload(i) {
      var s = slides[((i % total) + total) % total];
      if (!s) return;
      var im = new Image();
      im.src = s.src;
    }

    function swap(i) {
      var nextImg = imgs[(flip + 1) % 2];
      var oldImg = imgs[flip];
      if (!nextImg) return;
      var t = ++token;
      var done = function () {
        if (t !== token) return;
        nextImg.classList.add("is-on");
        oldImg.classList.remove("is-on");
        flip = (flip + 1) % 2;
      };
      nextImg.onload = done;
      nextImg.src = slides[i].src;
      nextImg.alt = slides[i].alt;
      if (nextImg.complete && nextImg.naturalWidth > 0) { nextImg.onload = null; done(); }
    }

    function centerThumb(t) {
      if (!scroller) return;
      if (scroller.scrollWidth <= scroller.clientWidth + 2) return;
      var left = t.offsetLeft - (scroller.clientWidth - t.offsetWidth) / 2;
      if (scroller.scrollTo) scroller.scrollTo({ left: Math.max(0, left), behavior: reduce ? "auto" : "smooth" });
      else scroller.scrollLeft = Math.max(0, left);
    }

    function syncLightbox() {
      if (!lb || lb.hidden) return;
      lbImg.src = slides[cur].src;
      lbImg.alt = slides[cur].alt;
      if (lbCap) lbCap.textContent = slides[cur].cap;
      if (lbCur) lbCur.textContent = String(cur + 1);
    }

    function paint() {
      if (capEl) capEl.textContent = slides[cur].cap;
      if (curEl) curEl.textContent = String(cur + 1);
      thumbs.forEach(function (t, i) {
        var on = i === cur;
        t.classList.toggle("is-active", on);
        if (on) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
      });
      if (stage) {
        stage.classList.remove("dir-next", "dir-prev");
        void stage.offsetWidth;
        stage.classList.add(dir === "prev" ? "dir-prev" : "dir-next");
        setPeek(peekPrev, total > 1 ? slides[(cur - 1 + total) % total] : null);
        setPeek(peekNext, total > 1 ? slides[(cur + 1) % total] : null);
      }
      if (frame) frame.setAttribute("aria-label", "사진 " + (cur + 1) + " / " + total + " — 누르면 크게 보기");
      centerThumb(thumbs[cur]);
      syncLightbox();
    }

    function show(idx) {
      idx = ((idx % total) + total) % total;
      if (idx === cur) return;
      dir = idx > cur ? "next" : "prev";
      cur = idx;
      swap(cur);
      paint();
      preload(cur + 1);
      preload(cur - 1);
    }

    /* thumbnails */
    thumbs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i); });
    });

    /* arrows */
    if (prevBtn) prevBtn.addEventListener("click", function () { show(cur - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { show(cur + 1); });

    /* keyboard — only while focus is inside the viewer (page scroll keys stay free) */
    viewer.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(cur + 1); }
    });
    /* keyboard — page-level ← / → while the showroom viewer is on screen */
    doc.addEventListener("keydown", function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (lb && !lb.hidden) return;
      var tg = e.target;
      if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      var r = viewer.getBoundingClientRect();
      if (r.bottom < 90 || r.top > window.innerHeight - 90) return;
      e.preventDefault();
      show(e.key === "ArrowLeft" ? cur - 1 : cur + 1);
    });

    /* lightbox */
    var swiped = false;
    function openLb() {
      if (!lb) return;
      lastFocus = doc.activeElement;
      lb.hidden = false;
      doc.body.style.overflow = "hidden";
      syncLightbox();
      if (lbClose) lbClose.focus();
    }
    function closeLb() {
      if (!lb) return;
      lb.hidden = true;
      doc.body.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    if (frame) {
      frame.addEventListener("click", function () { if (!swiped) openLb(); });
      frame.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(); }
      });
      /* touch swipe on the main photo */
      var sx = 0, sy = 0;
      frame.addEventListener("touchstart", function (e) {
        if (e.touches.length !== 1) return;
        sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiped = false;
      }, { passive: true });
      frame.addEventListener("touchend", function (e) {
        if (!e.changedTouches || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - sx;
        var dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.1) {
          swiped = true;
          show(cur + (dx < 0 ? 1 : -1));
          setTimeout(function () { swiped = false; }, 380);
        }
      }, { passive: true });
    }
    if (lb) {
      lb.addEventListener("click", function (e) {
        if (e.target === lb) closeLb();
      });
      if (lbClose) lbClose.addEventListener("click", closeLb);
      var lbPrev = lb.querySelector("[data-lb-prev]");
      var lbNext = lb.querySelector("[data-lb-next]");
      if (lbPrev) lbPrev.addEventListener("click", function () { show(cur - 1); });
      if (lbNext) lbNext.addEventListener("click", function () { show(cur + 1); });
      doc.addEventListener("keydown", function (e) {
        if (lb.hidden) return;
        if (e.key === "Escape") closeLb();
        else if (e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); show(cur + 1); }
      });
      /* touch swipe inside lightbox */
      var lx = 0, ly = 0;
      lb.addEventListener("touchstart", function (e) {
        if (e.touches.length !== 1) return;
        lx = e.touches[0].clientX; ly = e.touches[0].clientY;
      }, { passive: true });
      lb.addEventListener("touchend", function (e) {
        if (!e.changedTouches || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - lx;
        var dy = e.changedTouches[0].clientY - ly;
        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.1) show(cur + (dx < 0 ? 1 : -1));
      }, { passive: true });
    }

    /* subtle parallax on the centered thumbnail strip (pointer + scroll) */
    if (!reduce) {
      var px = 0, py = 0, sk = 0, raf = null;
      var mid = (thumbs.length - 1) / 2;
      function apply() {
        raf = null;
        for (var i = 0; i < thumbs.length; i++) {
          var depth = i - mid;
          var tx = -px * depth * 2.6;
          var ty = -py * 4 + sk * ((i % 2) ? 9 : -9);
          thumbs[i].style.setProperty("--px", tx.toFixed(2) + "px");
          thumbs[i].style.setProperty("--py", ty.toFixed(2) + "px");
        }
      }
      function schedule() { if (!raf) raf = requestAnimationFrame(apply); }
      viewer.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var r = viewer.getBoundingClientRect();
        px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
        schedule();
      });
      viewer.addEventListener("pointerleave", function () { px = 0; py = 0; schedule(); });
      var onScroll = function () {
        var r = viewer.getBoundingClientRect();
        sk = Math.max(-1, Math.min(1, (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight));
        schedule();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    /* initial state (HTML already marks the first image/thumb) */
    paint();
    preload(1);
    preload(total - 1);

    /* expose for debugging / tests */
    viewer.__go = show;
  });

  /* ---------- 3. copy prompt ---------- */
  function fallbackCopy(text, done) {
    var ta = doc.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.top = "-9999px"; ta.style.opacity = "0";
    doc.body.appendChild(ta);
    ta.select();
    try { doc.execCommand("copy"); done(); } catch (err) { /* noop */ }
    doc.body.removeChild(ta);
  }

  [].slice.call(doc.querySelectorAll("[data-copy]")).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = doc.querySelector(btn.getAttribute("data-copy"));
      if (!target) return;
      var text = (target.innerText || target.textContent || "").replace(/\s+$/, "");
      var label = btn.getAttribute("data-label") || btn.textContent;
      var done = function () {
        btn.textContent = "복사됨";
        btn.classList.add("ok");
        setTimeout(function () { btn.textContent = label; btn.classList.remove("ok"); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
      } else {
        fallbackCopy(text, done);
      }
    });
  });
})();
