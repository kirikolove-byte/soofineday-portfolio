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
  var BG = { paper: "--paper", paper2: "--paper-2", noir: "--field-noir", cognac: "--field-cognac", earth: "--field-cognac" };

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
    var fg = hs && hs.dark ? "#F4EEE2" : "var(--ink)";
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
    if (meta) meta.setAttribute("content", t === "noir" ? "#14110D" : "#F4EFE4");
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

  /* ---------- 8b. awards keycap cluster: pointer tilt ---------- */
  var amStage = doc.querySelector(".am-stage");
  var amCluster = doc.querySelector(".am-cluster");
  if (amStage && amCluster && !coarse && !reduce) {
    var tRX = 10, tRY = -14, cRX = 10, cRY = -14, tiltOn = false, tiltId = 0;
    function tiltFrame() {
      cRX += (tRX - cRX) * 0.09;
      cRY += (tRY - cRY) * 0.09;
      amCluster.style.transform = "rotateX(" + cRX.toFixed(2) + "deg) rotateY(" + cRY.toFixed(2) + "deg)";
      if (Math.abs(tRX - cRX) > 0.06 || Math.abs(tRY - cRY) > 0.06 || tiltOn) tiltId = requestAnimationFrame(tiltFrame);
      else { tiltId = 0; amCluster.style.transform = ""; }
    }
    function startTilt() { if (!tiltId) tiltId = requestAnimationFrame(tiltFrame); }
    amStage.addEventListener("pointermove", function (e) {
      var r = amStage.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      tRX = 10 - ny * 5;
      tRY = -14 + nx * 6;
      tiltOn = true; startTilt();
    }, { passive: true });
    amStage.addEventListener("pointerleave", function () {
      tRX = 10; tRY = -14; tiltOn = false; startTilt();
    });
  }

  /* ---------- 8c. showroom film strips: lightbox ---------- */
  var lb = doc.getElementById("lightbox");
  if (lb) {
    var lbStage = lb.querySelector(".lb-stage");
    function closeLb() {
      lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true");
      lbStage.innerHTML = ""; doc.body.style.overflow = "";
    }
    doc.querySelectorAll(".strip figure").forEach(function (fig) {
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
