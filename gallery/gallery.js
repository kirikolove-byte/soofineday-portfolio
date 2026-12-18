/* SOOFINEDAY — Mockup Gallery / case pages
   reveal on scroll + copy prompt block (progressive enhancement) */
(function () {
  "use strict";
  var doc = document;
  var root = doc.documentElement;
  root.classList.add("js");

  /* 1. reveal */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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

  /* 2. copy prompt */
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
