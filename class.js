/* ============================================================
   SOOFINEDAY CLASS — class.html 전용 스크립트
   ============================================================

   ▶▶ 네이버 스마트스토어 상품 URL 설정 (바꾸는 곳은 여기 한 곳뿐) ◀◀

   스마트스토어에 상품을 등록하면 아래 두 변수에 "상품 페이지 전체 URL"을 넣고
   저장 → 커밋 → 푸시하면, 이 페이지의 모든 신청 버튼이 즉시 그 상품으로 연결됩니다.

     예) window.SMARTSTORE_URL_PRO      = "https://smartstore.naver.com/soofineday/products/1234567890";
         window.SMARTSTORE_URL_BEGINNER = "https://smartstore.naver.com/soofineday/products/0987654321";

   · 두 값이 비어 있는 지금은 모든 신청 버튼이 "스마트스토어 상품 준비 중" 안내 모달을 엽니다.
     (버튼의 기본 링크는 https://smartstore.naver.com — 죽은 404 링크 없음)
   · 한 트랙만 URL을 넣으면 그 트랙만 실제 결제 페이지로 연결되고, 나머지는 안내 모달로 남습니다.
   ============================================================ */
window.SMARTSTORE_URL_PRO = "";       /* Track 01 · AI 영상·콘텐츠 제작 실무 클래스 */
window.SMARTSTORE_URL_BEGINNER = "";  /* Track 02 · 완전 생초보·기계치 AI 입문 클래스 */
window.SMARTSTORE_HOME = "https://smartstore.naver.com";

(function () {
  "use strict";

  var doc = document;
  var CFG = {
    pro: String(window.SMARTSTORE_URL_PRO || "").trim(),
    beginner: String(window.SMARTSTORE_URL_BEGINNER || "").trim()
  };
  var HOME = String(window.SMARTSTORE_HOME || "https://smartstore.naver.com");
  var TRACK = {
    pro: {
      name: "Track 01 · AI 영상·콘텐츠 제작 실무 클래스",
      short: "실무 클래스",
      msg: "AI 영상·콘텐츠 제작 실무 클래스의 스마트스토어 상품 페이지를 지금 준비하고 있습니다. 페이지가 열리면 이 버튼이 곧바로 스마트스토어 결제 화면으로 연결됩니다."
    },
    beginner: {
      name: "Track 02 · 완전 생초보·기계치 AI 입문 클래스",
      short: "생초보 입문 클래스",
      msg: "완전 생초보·기계치 AI 입문 클래스의 스마트스토어 상품 페이지를 지금 준비하고 있습니다. 페이지가 열리면 이 버튼이 곧바로 스마트스토어 결제 화면으로 연결됩니다."
    }
  };

  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fineMQ = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ---------- 1. SmartStore 링크 연결 ---------- */
  function wireSmartStore() {
    ["pro", "beginner"].forEach(function (key) {
      var url = CFG[key];
      var links = doc.querySelectorAll('[data-ss="' + key + '"]');
      Array.prototype.forEach.call(links, function (a) {
        a.setAttribute("href", url || HOME);
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
        a.classList.toggle("is-pending", !url);
        if (url) a.removeAttribute("aria-describedby");
        else a.setAttribute("aria-describedby", "ss-pending-note-" + key);
      });
      var notes = doc.querySelectorAll('[data-ss-status="' + key + '"]');
      Array.prototype.forEach.call(notes, function (n) {
        n.hidden = !!url;
      });
    });

    /* 설정 전에는 클릭 시 준비 안내 모달 / 설정 후에는 새 창으로 상품 페이지 이동 */
    doc.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest('[data-ss]') : null;
      if (!a) return;
      var key = a.getAttribute("data-ss");
      if (CFG[key]) return; /* 실제 URL — 기본 동작(target=_blank) 유지 */
      e.preventDefault();
      openModal(key);
    });
  }

  /* ---------- 2. 준비 안내 모달 ---------- */
  var modal = doc.getElementById("ss-modal");
  var modalCard = modal ? modal.querySelector(".modal-card") : null;
  var modalTitle = doc.getElementById("ss-modal-title");
  var modalMsg = doc.getElementById("ss-modal-msg");
  var lastFocus = null;

  function openModal(key) {
    if (!modal) return;
    var t = TRACK[key] || TRACK.pro;
    if (modalTitle) modalTitle.textContent = "스마트스토어 상품 준비 중";
    if (modalMsg) modalMsg.textContent = t.name + "의 스마트스토어 상품 페이지를 지금 준비하고 있습니다. 페이지가 열리면 이 버튼이 곧바로 스마트스토어 결제 화면으로 연결됩니다.";
    lastFocus = doc.activeElement;
    modal.hidden = false;
    var first = modal.querySelector(".modal-x, .btn");
    if (first) first.focus();
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("[data-close]")) closeModal();
    });
    doc.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") { closeModal(); return; }
      if (e.key === "Tab") {
        var items = modalCard.querySelectorAll('a[href], button:not([disabled])');
        if (!items.length) return;
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- 3. 트랙 탭 전환 ---------- */
  var tabs = Array.prototype.slice.call(doc.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return doc.getElementById(t.getAttribute("aria-controls")); });
  var TAB_KEYS = ["pro", "beginner"];

  function selectTab(idx, opts) {
    opts = opts || {};
    tabs.forEach(function (t, i) {
      var on = i === idx;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.setAttribute("tabindex", on ? "0" : "-1");
      if (panels[i]) panels[i].hidden = !on;
    });
    if (opts.focus) tabs[idx].focus();
    if (panels[idx]) {
      requestAnimationFrame(function () { revealInView(panels[idx]); });
    }
    var key = TAB_KEYS[idx];
    if (tabs[idx] && tabs[idx].id) {
      try { history.replaceState(null, "", "#" + tabs[idx].id); } catch (e) {}
    }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectTab(i); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, next = null;
      if (k === "ArrowRight" || k === "ArrowDown") next = (i + 1) % tabs.length;
      else if (k === "ArrowLeft" || k === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
      else if (k === "Home") next = 0;
      else if (k === "End") next = tabs.length - 1;
      if (next !== null) { e.preventDefault(); selectTab(next, { focus: true }); }
    });
  });

  /* "자세히 보기" · 히어로 버튼 → 탭 전환 + 해당 섹션으로 스크롤 */
  Array.prototype.forEach.call(doc.querySelectorAll("[data-goto-tab]"), function (btn) {
    btn.addEventListener("click", function (e) {
      var key = btn.getAttribute("data-goto-tab");
      var idx = TAB_KEYS.indexOf(key);
      if (idx < 0) return;
      e.preventDefault();
      selectTab(idx);
      var target = doc.getElementById(btn.getAttribute("data-scroll") || "details");
      if (target) {
        var y = target.getBoundingClientRect().top + window.pageYOffset - 78;
        try { window.scrollTo({ top: y, behavior: reduceMQ.matches ? "auto" : "smooth" }); }
        catch (err) { window.scrollTo(0, y); }
      }
    });
  });

  /* 해시로 들어온 경우 (#tab-beginner 등) 해당 탭 열기 */
  function tabFromHash() {
    var h = (location.hash || "").replace("#", "");
    var idx = tabs.findIndex(function (t) { return t.id === h; });
    if (idx >= 0) selectTab(idx);
  }
  window.addEventListener("hashchange", tabFromHash);

  /* ---------- 4. 스크롤 리빌 ---------- */
  var rvEls = Array.prototype.slice.call(doc.querySelectorAll(".rv"));
  var rvIO = null;
  function revealInView(scope) {
    var list = (scope || doc).querySelectorAll(".rv:not(.in)");
    Array.prototype.forEach.call(list, function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.94 && r.bottom > 0) el.classList.add("in");
    });
  }
  if ("IntersectionObserver" in window && !reduceMQ.matches) {
    rvIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); rvIO.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    rvEls.forEach(function (el) { rvIO.observe(el); });
  } else {
    rvEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 5. 헤더 상태 · 하단 고정 도크 ---------- */
  var hdr = doc.querySelector(".hdr");
  var dock = doc.getElementById("dock");
  var enroll = doc.getElementById("enroll");
  var enrollVisible = false;

  function onScrollUI() {
    var y = window.pageYOffset || doc.documentElement.scrollTop;
    if (hdr) hdr.classList.toggle("scrolled", y > 24);
    if (dock) {
      var show = y > window.innerHeight * 0.55 && !enrollVisible;
      dock.classList.toggle("show", show);
      dock.setAttribute("aria-hidden", show ? "false" : "true");
    }
  }
  if ("IntersectionObserver" in window && enroll) {
    new IntersectionObserver(function (entries) {
      enrollVisible = entries[0].isIntersecting;
      onScrollUI();
    }, { threshold: 0.25 }).observe(enroll);
  }
  window.addEventListener("scroll", onScrollUI, { passive: true });
  window.addEventListener("resize", onScrollUI);
  onScrollUI();

  /* ---------- 6. 패럴랙스 (스크롤 + 마우스 + 카드 틸트) ---------- */
  var layers = Array.prototype.slice.call(doc.querySelectorAll("[data-depth],[data-mouse],[data-tilt]")).map(function (el) {
    return {
      el: el,
      depth: parseFloat(el.getAttribute("data-depth")) || 0,
      mouse: parseFloat(el.getAttribute("data-mouse")) || 0,
      tilt: el.hasAttribute("data-tilt"),
      mobileOff: el.getAttribute("data-mobile") === "off",
      x: 0, y: 0, rx: 0, ry: 0,
      tx: 0, ty: 0, trx: 0, tryy: 0,
      hover: false,
      last: ""
    };
  });

  var nx = 0, ny = 0, raf = 0;
  var vw = window.innerWidth, vh = window.innerHeight;

  function applyTransform(o) {
    var t;
    if (o.tilt) {
      t = "translate3d(" + o.x.toFixed(2) + "px," + o.y.toFixed(2) + "px,0) perspective(1200px) rotateX(" + o.rx.toFixed(3) + "deg) rotateY(" + o.ry.toFixed(3) + "deg)";
    } else {
      t = "translate3d(" + o.x.toFixed(2) + "px," + o.y.toFixed(2) + "px,0)";
    }
    if (t !== o.last) { o.el.style.transform = t; o.last = t; }
  }

  function clearTransforms() {
    layers.forEach(function (o) {
      o.x = o.y = o.rx = o.ry = o.tx = o.ty = o.trx = o.tryy = 0;
      o.last = "";
      o.el.style.transform = "";
    });
  }

  function computeTargets() {
    vw = window.innerWidth; vh = window.innerHeight;
    var small = vw <= 900;
    var scale = small ? 0.55 : 1;
    var fine = fineMQ.matches;

    var i, o, r, p;
    var rects = new Array(layers.length);
    for (i = 0; i < layers.length; i++) {
      o = layers[i];
      rects[i] = (o.mobileOff && small) ? null : o.el.getBoundingClientRect();
    }
    for (i = 0; i < layers.length; i++) {
      o = layers[i];
      o.tx = 0; o.ty = 0;
      r = rects[i];
      if (r && (r.width || r.height)) {
        var center = r.top + r.height / 2;
        p = (vh / 2 - center) / (vh / 2 + r.height / 2 + 1);
        p = p < -1 ? -1 : p > 1 ? 1 : p;
        if (o.depth) o.ty += -p * o.depth * scale;
        if (o.mouse && fine) {
          o.tx += nx * o.mouse;
          o.ty += ny * o.mouse;
        }
      }
      if (fine && o.hover) {
        /* trx · tryy 는 pointer 핸들러가 설정 */
      } else if (!o.hover) {
        o.trx = 0; o.tryy = 0;
      }
    }
  }

  function frame() {
    raf = 0;
    if (reduceMQ.matches) return;
    computeTargets();
    var moving = false;
    for (var i = 0; i < layers.length; i++) {
      var o = layers[i];
      o.x += (o.tx - o.x) * 0.16;
      o.y += (o.ty - o.y) * 0.16;
      o.rx += (o.trx - o.rx) * 0.16;
      o.ry += (o.tryy - o.ry) * 0.16;
      if (Math.abs(o.tx - o.x) < 0.05) o.x = o.tx;
      if (Math.abs(o.ty - o.y) < 0.05) o.y = o.ty;
      if (Math.abs(o.trx - o.rx) < 0.02) o.rx = o.trx;
      if (Math.abs(o.tryy - o.ry) < 0.02) o.ry = o.tryy;
      applyTransform(o);
      if (o.x !== o.tx || o.y !== o.ty || o.rx !== o.trx || o.ry !== o.tryy) moving = true;
    }
    if (moving) raf = requestAnimationFrame(frame);
  }
  function schedule() {
    if (raf || reduceMQ.matches) return;
    raf = requestAnimationFrame(frame);
  }
  function snap() {
    if (reduceMQ.matches) return;
    computeTargets();
    layers.forEach(function (o) {
      o.x = o.tx; o.y = o.ty; o.rx = o.trx; o.ry = o.tryy;
      applyTransform(o);
    });
  }

  function initParallax() {
    if (reduceMQ.matches) { clearTransforms(); return; }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", function () { snap(); }, { passive: true });

    window.addEventListener("pointermove", function (e) {
      if (!fineMQ.matches) return;
      nx = (e.clientX / window.innerWidth - 0.5) * 2;
      ny = (e.clientY / window.innerHeight - 0.5) * 2;
      nx = Math.max(-1, Math.min(1, nx));
      ny = Math.max(-1, Math.min(1, ny));
      schedule();
    }, { passive: true });

    if (fineMQ.matches) {
      layers.forEach(function (o) {
        if (!o.tilt) return;
        var el = o.el;
        el.addEventListener("pointerenter", function () { o.hover = true; });
        el.addEventListener("pointerleave", function () { o.hover = false; o.trx = 0; o.tryy = 0; schedule(); });
        el.addEventListener("pointermove", function (e) {
          var r = el.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2 || 1);
          var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2 || 1);
          dx = Math.max(-1, Math.min(1, dx));
          dy = Math.max(-1, Math.min(1, dy));
          o.hover = true;
          o.trx = -dy * 2.6;
          o.tryy = dx * 3.2;
          schedule();
        }, { passive: true });
      });
    }
    snap();
  }

  if (reduceMQ.addEventListener) {
    reduceMQ.addEventListener("change", function () {
      if (reduceMQ.matches) clearTransforms();
      else { snap(); }
    });
  }

  /* ---------- 7. 부트 ---------- */
  function boot() {
    wireSmartStore();
    initParallax();
    tabFromHash();
    revealInView();
    onScrollUI();
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
