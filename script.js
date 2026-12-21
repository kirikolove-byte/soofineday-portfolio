/* ============================================================
   SOOFINEDAY — ONLINE OFFICE / motion core
   One rAF loop drives: inertia scroll · section colour crossfade ·
   reveals · parallax · progress bar.
   Only transform / opacity / backgroundColor are written.
   ============================================================ */
(function () {
  "use strict";

  var doc = document, root = doc.documentElement;
  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqCoarse = window.matchMedia("(pointer: coarse)");
  var reduce = mqReduce.matches;
  var coarse = mqCoarse.matches;

  var wrapper = doc.getElementById("smooth");
  var stage = doc.querySelector(".stage");
  var bar = doc.querySelector(".progress i");
  var hdr = doc.querySelector(".hdr");
  var idxLinks = [].slice.call(doc.querySelectorAll(".idx a"));

  /* section background per theme */
  var BG = { paper: "--paper", paper2: "--paper-2", noir: "--field-noir", cognac: "--field-cognac", earth: "--field-cognac", white: "--paper-white" };

  /* ---------- 1. split the hero wordmark ---------- */
  doc.querySelectorAll("[data-split]").forEach(function (el) {
    var text = (el.textContent || "").trim(), html = "";
    for (var i = 0; i < text.length; i++) {
      html += '<span class="ch" style="transition-delay:' + (140 + i * 90) + 'ms">' + text.charAt(i) + "</span>";
    }
    el.innerHTML = html;
  });

  /* ---------- 2. measure ---------- */
  var smooth = false, cur = 0, maxScroll = 0, vh = window.innerHeight, vw = window.innerWidth;
  var pItems = [], rItems = [], secs = [];
  var lastBodyH = 0;

  function offsetTopOf(el) {
    var top = 0, n = el;
    while (n && n !== wrapper.parentNode) { top += n.offsetTop || 0; n = n.offsetParent; }
    return top;
  }

  function enableSmooth() {
    var want = !coarse && !reduce;
    if (want === smooth && lastBodyH) return;
    smooth = want;
    if (smooth) {
      root.classList.add("smooth");
      cur = window.scrollY || window.pageYOffset || 0;
      wrapper.style.transform = "translate3d(0," + (-cur) + "px,0)";
    } else {
      root.classList.remove("smooth");
      wrapper.style.transform = "";
      doc.body.style.height = "";
    }
  }

  function measure() {
    enableSmooth();
    if (smooth) {
      var h = Math.round(wrapper.getBoundingClientRect().height);
      if (Math.abs(h - lastBodyH) > 1) {
        lastBodyH = h;
        doc.body.style.height = h + "px";
      }
      maxScroll = Math.max(0, h - vh);
    } else {
      maxScroll = Math.max(0, doc.documentElement.scrollHeight - vh);
    }
  }

  function cache() {
    /* sections */
    secs = [].slice.call(doc.querySelectorAll("[data-bg]")).filter(function (s) {
      return s.tagName === "SECTION" || s.classList.contains("field") || s.classList.contains("row-work");
    }).map(function (s) {
      return { el: s, top: offsetTopOf(s), h: s.offsetHeight, bg: s.getAttribute("data-bg"), dark: s.getAttribute("data-fg") === "dark" };
    }).sort(function (a, b) { return a.top - b.top; });

    /* parallax */
    pItems = [].slice.call(doc.querySelectorAll("[data-parallax]")).map(function (el) {
      var cs = getComputedStyle(el);
      var rot = parseFloat(cs.getPropertyValue("--rot")) || parseFloat(el.dataset.rot) || 0;
      return {
        el: el,
        top: offsetTopOf(el),
        h: el.offsetHeight,
        speed: parseFloat(el.getAttribute("data-speed")) || 0,
        rot: rot
      };
    });

    /* reveals */
    rItems = [].slice.call(doc.querySelectorAll(".rv, .ln, [data-rv]")).map(function (el) {
      return { el: el, top: offsetTopOf(el), h: el.offsetHeight, done: el.classList.contains("in") };
    });
  }

  /* ---------- 3. colour sampling (robin's section crossfade) ---------- */
  var lastStage = "", lastHdr = "", lastHdrBg = "", solid = false;
  function sectionAt(y) {
    var pick = secs[0];
    for (var i = 0; i < secs.length; i++) {
      if (y >= secs[i].top) pick = secs[i]; else break;
    }
    /* gaps keep the colour of the section above */
    return pick;
  }
  function paintColor() {
    if (!secs.length) return;
    var y = (smooth ? cur : window.scrollY) + vh * 0.45;
    var s = sectionAt(y);
    if (!s) return;
    var token = BG[s.bg] || "--paper";
    if (token !== lastStage) {
      stage.style.backgroundColor = "var(" + token + ")";
      lastStage = token;
    }
    /* the header takes the colour of the section under it */
    var hs = sectionAt((smooth ? cur : window.scrollY) + (hdr ? hdr.offsetHeight * 0.6 : 40));
    var fg = hs && hs.dark ? "var(--on-dark)" : (hs && hs.bg === "white" ? "var(--ink-on-accent)" : "var(--ink)");
    if (fg !== lastHdr) {
      root.style.setProperty("--hdr-fg", fg);
      lastHdr = fg;
    }
    var hb = hs ? "var(" + (BG[hs.bg] || "--paper") + ")" : "var(--paper)";
    if (hb !== lastHdrBg) {
      root.style.setProperty("--hdr-bg", hb);
      lastHdrBg = hb;
    }
    var yy = smooth ? cur : window.scrollY;
    var wantSolid = yy > 24;
    if (wantSolid !== solid) { solid = wantSolid; if (hdr) hdr.classList.toggle("solid", solid); }
  }

  /* ---------- 4. progress bar · floor index ---------- */
  var anchors = [].slice.call(doc.querySelectorAll(".idx a")).map(function (a) {
    var el = doc.getElementById(a.getAttribute("data-go"));
    return { a: a, el: el, top: el ? offsetTopOf(el) : 0 };
  });
  function paintProgress() {
    var y = smooth ? cur : window.scrollY;
    var p = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
    bar.style.transform = "scaleY(" + p.toFixed(4) + ")";
  }
  function paintIndex() {
    var y = (smooth ? cur : window.scrollY) + vh * 0.5, best = null;
    for (var i = 0; i < anchors.length; i++) if (anchors[i].el && y >= anchors[i].top) best = anchors[i];
    for (var j = 0; j < anchors.length; j++) anchors[j].a.classList.toggle("on", anchors[j] === best);
  }

  /* ---------- 5. frame ---------- */
  var pending = false, lastT = 0;
  function frame(t) {
    pending = false;
    var dt = Math.min(64, t - lastT || 16); lastT = t;
    var target = window.scrollY || window.pageYOffset || 0;

    if (smooth) {
      var k = 1 - Math.pow(1 - 0.105, dt / 16.67);
      cur += (target - cur) * k;
      if (Math.abs(target - cur) < 0.12) cur = target;
      wrapper.style.transform = "translate3d(0," + (-cur).toFixed(2) + "px,0)";
    } else {
      cur = target;
    }

    var y = smooth ? cur : window.scrollY;
    var centerY = y + vh / 2;

    /* reveals */
    var guardTop = y + vh * 0.92;
    for (var i = 0; i < rItems.length; i++) {
      var r = rItems[i];
      if (!r.done && r.top < guardTop) { r.el.classList.add("in"); r.done = true; }
    }

    /* parallax */
    var damp = coarse ? 0.55 : 1;
    for (var j = 0; j < pItems.length; j++) {
      var p = pItems[j];
      if (p.top > y + vh * 1.25 || p.top + p.h < y - vh * 0.25) continue;
      var d = (p.top + p.h / 2 - centerY) * p.speed * damp;
      if (d > 90) d = 90; else if (d < -90) d = -90;
      p.el.style.transform = "translate3d(0," + d.toFixed(2) + "px,0)" + (p.rot ? " rotate(" + p.rot + "deg)" : "");
    }

    paintProgress(); paintIndex(); paintColor();

    if (smooth && Math.abs(target - cur) > 0.25) request();
  }
  function request() { if (!pending) { pending = true; requestAnimationFrame(frame); } }

  window.addEventListener("scroll", function () { request(); }, { passive: true });
  window.addEventListener("resize", function () {
    vh = window.innerHeight; vw = window.innerWidth;
    measure(); cache(); request();
  }, { passive: true });
  window.addEventListener("orientationchange", function () {
    setTimeout(function () { vh = window.innerHeight; measure(); cache(); request(); }, 280);
  });

  /* ---------- 6. anchors ---------- */
  function goTo(id) {
    var el = doc.getElementById(id);
    if (!el) return;
    var top = offsetTopOf(el);
    if (id !== "lobby") top -= Math.min(hdr ? hdr.offsetHeight * 0.5 : 0, 60);
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
    if (smooth) { /* virtual scroll: the lerp follows the native scrollTo */ request(); }
  }
  doc.querySelectorAll("[data-go]").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      ev.preventDefault();
      goTo(a.getAttribute("data-go"));
      closeMenu();
    });
  });

  /* ---------- 7. theme toggle ---------- */
  var themeBtns = [].slice.call(doc.querySelectorAll("[data-theme-set]"));
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    themeBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === t));
    });
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "noir" ? "#091C30" : "#F7F3EC");
    try { localStorage.setItem("sfd-theme", t); } catch (e) {}
    lastStage = ""; lastHdr = ""; lastHdrBg = "";
    measure(); cache(); request();
  }
  themeBtns.forEach(function (b) {
    b.addEventListener("click", function () { setTheme(b.getAttribute("data-theme-set")); });
  });

  /* ---------- 8. mobile menu ---------- */
  var menu = doc.getElementById("menu"), burger = doc.querySelector(".burger");
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    if (burger) burger.setAttribute("aria-expanded", "false");
    doc.body.style.overflow = "";
  }
  if (burger) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      menu.setAttribute("aria-hidden", String(!open));
      burger.setAttribute("aria-expanded", String(open));
      doc.body.style.overflow = open ? "hidden" : "";
    });
  }
  var mClose = doc.querySelector(".menu-close");
  if (mClose) mClose.addEventListener("click", closeMenu);
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- 8c. showroom film strips: lightbox ---------- */
  var lb = doc.getElementById("lightbox");
  if (lb) {
    var lbStage = lb.querySelector(".lb-stage");
    function closeLb() {
      lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true");
      lbStage.innerHTML = ""; doc.body.style.overflow = "";
    }
    doc.querySelectorAll(".strip figure, [data-lb]").forEach(function (fig) {
      fig.addEventListener("click", function () {
        var media = fig.querySelector("img, video");
        if (!media) return;
        lbStage.innerHTML = "";
        var clone = media.cloneNode(true);
        if (clone.tagName === "VIDEO") { clone.muted = true; clone.loop = true; clone.autoplay = true; clone.play(); }
        lbStage.appendChild(clone);
        lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
        doc.body.style.overflow = "hidden";
      });
    });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-close")) closeLb(); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && lb.classList.contains("open")) closeLb(); });
  }

  /* ---------- 8d. showroom film strips: slow continuous marquee + arrow steps ---------- */
  /* A constant drift so the strip never looks stalled. It pauses while the pointer or
     focus rests on the strip — a frame can then be read and clicked — and picks up again
     the moment the pointer leaves. The markup repeats its cards, so one loop is the
     distance to the first repeated card. The glass arrows at either end step one card at
     a time and keep working while the drift is held by a hover. */
  var stripEls = [].slice.call(doc.querySelectorAll(".strip[data-strip]"));
  var stripState = [];
  var STRIP_SPEED = 54;   /* px per second */
  var STRIP_STEP = 336;   /* px travelled by one arrow press — about one wide card */

  var ARROW_PREV = '<svg viewBox="0 0 24 24"><path d="M14.6 5.6 8.2 12l6.4 6.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ARROW_NEXT = '<svg viewBox="0 0 24 24"><path d="M9.4 5.6 15.8 12l-6.4 6.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* the strip is edge-masked, so its arrows sit in an unmasked frame around it */
  function buildStripNav(strip) {
    var holder = strip.parentNode;
    if (!holder) return null;
    var frame = doc.createElement("div");
    frame.className = "strip-wrap";
    holder.insertBefore(frame, strip);
    frame.appendChild(strip);
    var nav = doc.createElement("div");
    nav.className = "strip-nav";
    nav.innerHTML =
      '<button type="button" class="strip-arrow prev" aria-label="앞 이미지 보기">' + ARROW_PREV + '</button>' +
      '<button type="button" class="strip-arrow next" aria-label="다음 이미지 보기">' + ARROW_NEXT + '</button>';
    frame.appendChild(nav);
    return nav;
  }

  function stripNavClick(strip, onStep) {
    var nav = buildStripNav(strip);
    if (!nav) return;
    nav.addEventListener("click", function (ev) {
      var btn = ev.target.closest ? ev.target.closest(".strip-arrow") : null;
      if (!btn) return;
      /* the arrow must not fall through to the lightbox or the page */
      ev.preventDefault();
      ev.stopPropagation();
      onStep(btn.classList.contains("next") ? 1 : -1);
    });
  }

  function stripLoopWidth(figs, track) {
    for (var i = 1; i < figs.length; i++) {
      if (figs[i].getAttribute("aria-hidden") === "true") {
        var d = figs[i].offsetLeft - figs[0].offsetLeft;
        if (d > 20) return d;
      }
    }
    var half = track.scrollWidth / 2;
    return half > 20 ? half : 0;
  }

  function measureStrips() {
    stripState.forEach(function (st) {
      st.half = stripLoopWidth(st.figs, st.track);
      if (!st.half) return;
      st.pos = st.pos % st.half;
      st.track.style.transform = "translate3d(" + (-st.pos).toFixed(2) + "px,0,0)";
    });
  }

  function stripStep(st, dir) {
    if (!st.half) return;
    var to = st.pos + dir * STRIP_STEP;
    /* folding both ends into one loop keeps the travel continuous across the seam */
    while (to >= st.half) { to -= st.half; st.pos -= st.half; }
    while (to < 0) { to += st.half; st.pos += st.half; }
    st.nav = { from: st.pos, to: to, t0: 0, dur: 560 };
  }

  if (stripEls.length && !reduce) {
    stripEls.forEach(function (strip) {
      var track = strip.querySelector(".strip-track");
      if (!track || track.children.length < 2) return;
      var st = {
        el: strip, track: track,
        figs: [].slice.call(track.children),
        pos: 0, half: 0, paused: false, visible: true, last: 0, nav: null
      };
      stripState.push(st);

      stripNavClick(strip, function (dir) { stripStep(st, dir); });

      strip.addEventListener("pointerenter", function () { st.paused = true; });
      strip.addEventListener("pointerleave", function () { st.paused = false; st.last = 0; });
      strip.addEventListener("focusin", function () { st.paused = true; });
      strip.addEventListener("focusout", function () { st.paused = false; st.last = 0; });

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { st.visible = en.isIntersecting; st.last = 0; });
        }, { rootMargin: "200px 0px" }).observe(strip);
      }
    });

    measureStrips();

    function tickStrips(now) {
      var lbOpen = lb && lb.classList.contains("open");
      for (var i = 0; i < stripState.length; i++) {
        var st = stripState[i];
        if (!st.half) continue;
        if (!st.last) { st.last = now; continue; }
        var dt = Math.min(64, now - st.last);
        st.last = now;
        if (st.nav) {                     /* arrow press eases even while a hover holds the drift */
          if (!st.nav.t0) st.nav.t0 = now;
          var p = Math.min(1, (now - st.nav.t0) / st.nav.dur);
          var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          st.pos = st.nav.from + (st.nav.to - st.nav.from) * e;
          if (p >= 1) { st.pos = st.nav.to; st.nav = null; }
          st.track.style.transform = "translate3d(" + (-st.pos).toFixed(2) + "px,0,0)";
          continue;
        }
        if (st.paused || !st.visible || lbOpen || doc.hidden) continue;
        st.pos += (STRIP_SPEED * dt) / 1000;
        if (st.pos >= st.half) st.pos -= st.half;
        st.track.style.transform = "translate3d(" + (-st.pos).toFixed(2) + "px,0,0)";
      }
      requestAnimationFrame(tickStrips);
    }
    requestAnimationFrame(tickStrips);

    var rsT;
    window.addEventListener("resize", function () {
      clearTimeout(rsT);
      rsT = setTimeout(measureStrips, 160);
    });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measureStrips);
    window.addEventListener("load", measureStrips);
  } else if (stripEls.length) {
    /* reduced motion: no drift, but the arrows still step through the strip */
    stripEls.forEach(function (el) {
      el.classList.add("is-static");
      var pos = 0;
      stripNavClick(el, function (dir) {
        var track = el.querySelector(".strip-track");
        if (!track) return;
        var half = Math.round(track.scrollWidth / 2);
        if (!half) return;
        pos = ((pos + dir * STRIP_STEP) % half + half) % half;
        track.style.setProperty("transform", "translate3d(" + (-pos) + "px,0,0)", "important");
      });
    });
  }

  /* ---------- 8e. showroom inline videos: play as they come into view ---------- */
  /* Chrome defers muted autoplay for media that has never been on screen, so nudge
     each inline video when it approaches the viewport (Case 01 reels, LEO loop). */
  var inlineVideos = [].slice.call(doc.querySelectorAll(".c01-reels video, .c02-film video, .strip video"));
  function playInline(v) {
    if (!v || !v.paused) return;
    var pr = v.play();
    if (pr && pr.catch) pr.catch(function () {});
  }
  if (inlineVideos.length) {
    if ("IntersectionObserver" in window) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) playInline(en.target); });
      }, { rootMargin: "260px 0px" });
      inlineVideos.forEach(function (v) { vio.observe(v); });
    }
    window.addEventListener("load", function () { inlineVideos.forEach(playInline); });
  }

  /* ---------- 9. boot ---------- */
  function boot() {
    measure(); cache();
    /* reflect the restored theme in the toggle's pressed state */
    themeBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === root.getAttribute("data-theme")));
    });
    cur = window.scrollY || 0;
    if (smooth) wrapper.style.transform = "translate3d(0," + (-cur).toFixed(2) + "px,0)";
    paintProgress(); paintIndex(); paintColor(); request();

    setTimeout(function () {
      doc.querySelectorAll(".hero-name .ch").forEach(function (c) {
        c.style.transform = "none"; c.style.opacity = "1";
      });
    }, 80);

    doc.querySelectorAll("img").forEach(function (img) {
      if (img.complete) return;
      img.addEventListener("load", function () { measure(); cache(); request(); });
    });

    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(function () {
        requestAnimationFrame(function () { measure(); cache(); request(); });
      });
      ro.observe(wrapper);
    }
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { measure(); cache(); request(); });
  }

  if (doc.readyState === "complete") boot();
  else window.addEventListener("load", boot);

  mqReduce.addEventListener && mqReduce.addEventListener("change", function () { reduce = mqReduce.matches; measure(); cache(); request(); });
  mqCoarse.addEventListener && mqCoarse.addEventListener("change", function () { coarse = mqCoarse.matches; measure(); cache(); request(); });
})();

/* ---------- 6. partners wall: soft banded parallax ---------- */
(function () {
  "use strict";
  var wall = document.querySelector("[data-pt-wall]");
  if (!wall) return;
  var marks = [].slice.call(wall.querySelectorAll(".pmark img"));
  if (!marks.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* amplitude per slot — repeats every 5 cells, so desktop columns keep a band */
  var AMP = [-10, 6, -4, 9, -7];
  marks.forEach(function (m, i) {
    m.setAttribute("data-py", String(AMP[i % AMP.length]));
  });

  var raf = 0, vh = window.innerHeight || 1;
  function tick() {
    raf = 0;
    var r = wall.getBoundingClientRect();
    var mid = r.top + r.height * 0.5;
    var p = (vh * 0.5 - mid) / (vh * 0.5 + r.height * 0.5);
    p = p < -1 ? -1 : p > 1 ? 1 : p;
    for (var i = 0; i < marks.length; i++) {
      var f = parseFloat(marks[i].getAttribute("data-py")) || 0;
      marks[i].style.transform = "translate3d(0," + (f * p).toFixed(2) + "px,0)";
    }
  }
  function onScroll() { if (!raf) raf = requestAnimationFrame(tick); }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { vh = window.innerHeight || 1; onScroll(); });
  onScroll();
})();

/* GALLERY — 01~06 index tabs: staggered unfold when the gallery enters the viewport */
(function () {
  var tabs = document.querySelector("[data-idxtabs]");
  if (!tabs) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) { tabs.classList.add("in"); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { tabs.classList.add("in"); io.disconnect(); }
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  io.observe(tabs);
})();

/* HERO FILM — default muted 16:9 loop + tactile sound switch & volume slider */
(function () {
  var video = document.querySelector("[data-hero-video]");
  var box = document.querySelector("[data-hero-sound]");
  var hero = document.getElementById("lobby");
  if (!video || !box) return;
  var toggle = box.querySelector("[data-hs-toggle]");
  var range = box.querySelector("[data-hs-range]");
  var valOut = box.querySelector("[data-hs-val]");
  var stateOut = box.querySelector("[data-hs-state]");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var savedVol = 0.65;

  function safePlay() { var p = video.play(); if (p && p.catch) p.catch(function () {}); }

  function paint() {
    var v = Math.max(0, Math.min(1, parseFloat(range.value) || 0));
    var on = !video.muted && v > 0;
    toggle.setAttribute("aria-pressed", on ? "true" : "false");
    toggle.setAttribute("aria-label", on ? "히어로 영상 소리 끄기" : "히어로 영상 소리 켜기");
    box.classList.toggle("is-muted", !on);
    range.style.setProperty("--fill", Math.round(v * 100) + "%");
    range.setAttribute("aria-valuetext", Math.round(v * 100) + "퍼센트");
    if (valOut) valOut.textContent = String(Math.round(v * 100));
    if (stateOut) stateOut.textContent = on ? "ON" : "OFF";
  }

  function applyVolume() {
    var v = Math.max(0, Math.min(1, parseFloat(range.value) || 0));
    try { video.volume = v; } catch (e) {}
  }

  function setSoundOn() {
    var v = parseFloat(range.value) || 0;
    if (v <= 0) { range.value = String(savedVol || 0.65); }
    applyVolume();
    video.muted = false;
    if (video.paused) safePlay();
    paint();
  }

  toggle.addEventListener("click", function () {
    if (video.muted || (parseFloat(range.value) || 0) <= 0) { setSoundOn(); }
    else { video.muted = true; paint(); }
  });

  range.addEventListener("input", function () {
    var v = parseFloat(range.value) || 0;
    if (v > 0) { savedVol = v; }
    applyVolume();
    if (v > 0) { if (video.muted) { video.muted = false; if (video.paused) safePlay(); } }
    else { video.muted = true; }
    paint();
  });

  /* default: muted loop — enforce even if the browser restored something */
  video.muted = true;
  applyVolume();
  paint();
  if (reduce) { try { video.pause(); } catch (e) {} }

  if ("IntersectionObserver" in window && hero) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { if (!reduce || !video.muted) safePlay(); }
        else { try { video.pause(); } catch (e) {} }
      });
    }, { threshold: 0.06 });
    io.observe(hero);
  }
  video.addEventListener("canplay", function () {
    if (video.muted && !reduce && video.paused) safePlay();
  }, { once: true });
})();
