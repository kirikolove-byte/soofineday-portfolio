/* ============================================================
   SOOFINEDAY — andreebel.de 구조 기반 새 메인 미리보기 (PREVIEW ONLY)
   Vanilla JS (no dependencies): i18n(KR/EN) · 히어로 파티클 웨이브(마우스 반응) ·
   고정 프로젝트 갤러리 스크럽/픽셀리빌/틸트/마퀴 · 스택 카드 · 스텝 슬라이드 · 리스트 호버 프리뷰
   ============================================================ */
(function () {
  'use strict';
  var html = document.documentElement;
  html.classList.add('js');

  var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileMq = window.matchMedia('(max-width: 600px)');
  var fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduce = reduceMq.matches;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function expoOut(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function smoothstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function bounceOut(n) {
    if (n < 1 / 2.75) return 7.5625 * n * n;
    if (n < 2 / 2.75) { n -= 1.5 / 2.75; return 7.5625 * n * n + 0.75; }
    if (n < 2.5 / 2.75) { n -= 2.25 / 2.75; return 7.5625 * n * n + 0.9375; }
    n -= 2.625 / 2.75; return 7.5625 * n * n + 0.984375;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  /* ------------------------------------------------------------------
     i18n (KR ⇄ EN) — [data-kr]/[data-en] 텍스트를 innerHTML로 치환
     ------------------------------------------------------------------ */
  var lang = 'ko';
  try { if (localStorage.getItem('sfd-preview-lang') === 'en') lang = 'en'; } catch (e) {}
  var META = {
    ko: {
      title: '수파인데이 Soofineday — AI·브랜드 작업과 실무 특강, 클로드 협업 웹 | 부산',
      desc: '부산 기반 수파인데이(구수정). AI 영상, 브랜드 콘텐츠, 대학·기관 실무 특강, 클로드 협업 웹 제작, 인쇄·편집 디자인을 기획부터 완성까지 한 사람이 책임집니다.'
    },
    en: {
      title: 'Soofineday — AI & brand work, hands-on lectures, websites with Claude | Busan',
      desc: 'Soofineday (Krystal Soo), based in Busan. AI video, brand content, hands-on workshops, websites built with Claude and print design — planned and finished by one person.'
    }
  };
  var NEXT = { ko: { next: '다음', send: '메일 보내기' }, en: { next: 'Next', send: 'Send with email' } };
  var ready = false;

  function applyLang(l) {
    lang = (l === 'en') ? 'en' : 'ko';
    var lk = lang === 'en' ? 'en' : 'kr';
    html.setAttribute('lang', lang === 'en' ? 'en' : 'ko');
    html.setAttribute('data-lang', lang);
    document.title = META[lang].title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', META[lang].desc);

    document.querySelectorAll('[data-kr]').forEach(function (el) {
      var v = el.getAttribute('data-' + lk);
      if (v !== null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-kr-label]').forEach(function (el) {
      var v = el.getAttribute('data-' + lk + '-label');
      if (v !== null) el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-kr-alt]').forEach(function (el) {
      var v = el.getAttribute('data-' + lk + '-alt');
      if (v !== null) el.setAttribute('alt', v);
    });
    document.querySelectorAll('[data-kr-ph]').forEach(function (el) {
      var v = el.getAttribute('data-' + lk + '-ph');
      if (v !== null) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      var isOn = (b.getAttribute('data-set-lang') === lk);
      b.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    });
    try { localStorage.setItem('sfd-preview-lang', lang); } catch (e) {}

    if (ready) {
      setProjNames();
      refreshTextMotion();
      updateNextLabel();
    }
  }

  /* ------------------------------------------------------------------
     상태
     ------------------------------------------------------------------ */
  var hero, projects = [], projEls = [], curActive = null;
  var wordEls = [], riseIOs = [];
  var stackEl = null, stackCards = [];
  var stepsList = null, stepItems = [];
  var peekEl = null, peekOn = false, peekTx = 0, peekTy = 0, peekX = 0, peekY = 0, peekScale = 0.9, peekScaleT = 0.9;
  var formEl = null, formSteps = [], formCur = 0, formBar = null, formBack = null, formNext = null, formNextLabel = null;
  var footEl = null, mainEl = null, topEl = null, footKids = [], lastFootY = '';

  /* ==================================================================
     텍스트 모션 — 단어 스크럽 리빌(.reveal / .statement .big) + 헤딩 라인 라이즈(.h2 / .proj-meta h3)
     ================================================================== */
  function plainOf(el) {
    var lines = el.querySelectorAll(':scope > .line > span');
    if (lines.length) {
      return Array.prototype.map.call(lines, function (sp) { return sp.textContent; }).join(' ').replace(/\s+/g, ' ').trim();
    }
    var ws = el.querySelectorAll(':scope > .sw, :scope > .w');
    if (ws.length) {
      return Array.prototype.map.call(ws, function (sp) { return sp.textContent; }).join(' ').replace(/\s+/g, ' ').trim();
    }
    return el.textContent.replace(/\s+/g, ' ').trim();
  }

  function refreshTextMotion() {
    riseIOs.forEach(function (io) { io.disconnect(); });
    riseIOs = [];
    wordEls = [];
    if (reduce) return;

    // 1) 단어별 opacity 스크럽 (.reveal / .statement .big)
    document.querySelectorAll('.reveal, .statement .big').forEach(function (el) {
      var isBig = el.classList.contains('big');
      var words = plainOf(el).split(/\s+/).filter(Boolean);
      if (!words.length) return;
      el.innerHTML = words.map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ');
      var spans = Array.prototype.slice.call(el.querySelectorAll('.w'));
      spans.forEach(function (sp) { sp.style.opacity = String(isBig ? 0.18 : 0.15); });
      wordEls.push({
        el: el, words: spans,
        base: isBig ? 0.18 : 0.15,
        st: isBig ? 0.08 : 0.1,
        startF: isBig ? 0.70 : 0.85,
        endF: isBig ? 0.60 : 0.55
      });
    });

    // 2) h2 / proj-meta h3 라인 라이즈
    document.querySelectorAll('.h2, .proj-meta h3').forEach(function (el) {
      var plain = plainOf(el);
      if (!plain) return;
      el._riseToken = (el._riseToken || 0) + 1;
      var myToken = el._riseToken;
      var orig = esc(plain);
      var w = plain.split(/\s+/);
      el.innerHTML = w.map(function (x) { return '<span class="sw">' + esc(x) + '</span>'; }).join(' ');
      var groups = [], lastTop = -9999;
      el.querySelectorAll('.sw').forEach(function (sw) {
        if (sw.offsetTop !== lastTop) { lastTop = sw.offsetTop; groups.push([]); }
        groups[groups.length - 1].push(sw.textContent);
      });
      el.innerHTML = groups.map(function (g) { return '<span class="line"><span>' + esc(g.join(' ')) + '</span></span>'; }).join('');
      var lineSpans = Array.prototype.slice.call(el.querySelectorAll('.line > span'));
      lineSpans.forEach(function (sp) { sp.style.transform = 'translateY(115%)'; });

      var run = function () {
        var anims = lineSpans.map(function (sp, i) {
          return sp.animate(
            [{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }],
            { duration: 1150, delay: i * 100, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }
          );
        });
        var last = anims[anims.length - 1];
        var done = function () {
          if (el._riseToken !== myToken || !el.isConnected) return;
          if (el.querySelector('.line')) el.innerHTML = orig;
        };
        if (last) { last.onfinish = done; last.oncancel = done; } else { done(); }
      };
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { io.unobserve(el); run(); }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
      io.observe(el);
      riseIOs.push(io);
    });
  }

  function updateWordReveals(vh) {
    for (var k = 0; k < wordEls.length; k++) {
      var it = wordEls[k];
      var r = it.el.getBoundingClientRect();
      if (r.bottom < -vh * 0.1 || r.top > vh * 1.1) continue;
      var denom = r.height + vh * (it.startF - it.endF);
      var p = denom > 0 ? clamp((vh * it.startF - r.top) / denom, 0, 1) : 1;
      var n = it.words.length;
      var tot = 1 + it.st * (n - 1);
      for (var i = 0; i < n; i++) {
        var local = clamp(p * tot - i * it.st, 0, 1);
        var op = it.base + (1 - it.base) * local;
        var q = Math.round(op * 100);
        if (it.words[i]._op !== q) { it.words[i].style.opacity = String(q / 100); it.words[i]._op = q; }
      }
    }
  }

  /* ==================================================================
     프로젝트 갤러리 (고정 스크럽 · 픽셀 리빌 · 클립 리빌 · 패럴랙스 · 틸트/시인 · 모바일 마퀴)
     ================================================================== */
  function setProjNames() {
    var mob = mobileMq.matches;
    projects.forEach(function (pr) {
      var nm = pr.name.getAttribute('data-name-' + (lang === 'en' ? 'en' : 'kr')) || '';
      pr.name.textContent = mob ? (nm + '\u00a0·\u00a0').repeat(4) : (nm + ' · ' + nm);
    });
  }

  function makePixelLayer(pr) {
    if (reduce) return;
    var cv = document.createElement('canvas');
    cv.className = 'proj-pix';
    cv.setAttribute('aria-hidden', 'true');
    pr.media.appendChild(cv);
    pr.pix = { cv: cv, ctx: cv.getContext('2d'), off: document.createElement('canvas'), octx: null, step: -1, w: 0, h: 0 };
    pr.pix.octx = pr.pix.off.getContext('2d');
  }

  var PIX_STEPS = [6, 10, 16, 26, 40, 64, 100];
  function updatePixel(pr, rect, vh) {
    if (!pr.pix) return;
    var q = clamp((vh * 0.85 - rect.top) / (vh * 0.70), 0, 1);
    var i = Math.min(PIX_STEPS.length, Math.floor(q * (PIX_STEPS.length + 1)));
    var img = pr.img, px = pr.pix, box = pr.box;
    if (!img.complete || !img.naturalWidth) return;
    var cw = box.clientWidth, ch = box.clientHeight;
    if (!cw) return;
    if (i >= PIX_STEPS.length) {
      if (px.step !== i) { px.cv.style.opacity = '0'; img.style.opacity = ''; px.step = i; }
      return;
    }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.max(1, Math.round(cw * dpr)), H = Math.max(1, Math.round(ch * dpr));
    if (px.step === i && px.w === W && px.h === H) return;
    px.step = i; px.w = W; px.h = H;
    if (px.cv.width !== W || px.cv.height !== H) { px.cv.width = W; px.cv.height = H; }
    var cols = PIX_STEPS[i], rows = Math.max(1, Math.round(cols * 3 / 4));
    // img의 object-position을 반영해 4:3 상자에 cover crop
    var pos = (window.getComputedStyle(img).objectPosition || '50% 50%').split(' ');
    var posX = parseFloat(pos[0]) / 100; if (isNaN(posX)) posX = 0.5;
    var posY = parseFloat(pos[1]) / 100; if (isNaN(posY)) posY = 0.5;
    var nw = img.naturalWidth, nh = img.naturalHeight, target = 4 / 3;
    var sw = nw, sh = nh, sx = 0, sy = 0;
    if (nw / nh > target) { sw = nh * target; sx = (nw - sw) * posX; }
    else { sh = nw / target; sy = (nh - sh) * posY; }
    px.off.width = cols; px.off.height = rows;
    px.octx.imageSmoothingEnabled = true;
    px.octx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
    px.ctx.imageSmoothingEnabled = false;
    px.ctx.drawImage(px.off, 0, 0, W, H);
    px.cv.style.opacity = '1';
    img.style.opacity = '0';
  }

  function setupProjects() {
    projEls = Array.prototype.slice.call(document.querySelectorAll('.proj'));
    projects = projEls.map(function (el) {
      var pr = {
        el: el,
        name: el.querySelector('.proj-name'),
        box: el.querySelector('.proj-img'),
        media: el.querySelector('.proj-media'),
        img: el.querySelector('.proj-media img'),
        sheen: el.querySelector('.proj-sheen'),
        rx: 0, ry: 0, trx: 0, tryv: 0,
        in: false, t0: 0, live: false, pix: null
      };
      if (reduce) {
        el.classList.add('is-in');
        pr.in = true;
      } else {
        makePixelLayer(pr);
        if (!mobileMq.matches) pr.name.style.transform = 'translate3d(5%,-50%,0)';
        pr.box.style.transform = 'scale(.82) rotate(-2deg)';
        pr.media.style.transform = 'translate3d(0,-5%,0) perspective(900px) rotateX(0deg) rotateY(0deg) scale(1.35)';
        // 마우스: 틸트 + sheen (데스크톱 hover 기기만)
        if (fineMq.matches) {
          pr.box.addEventListener('pointermove', function (e) {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            var r = pr.box.getBoundingClientRect();
            var x = clamp((e.clientX - r.left) / r.width, 0, 1);
            var y = clamp((e.clientY - r.top) / r.height, 0, 1);
            pr.trx = (0.5 - y) * 6;
            pr.tryv = (x - 0.5) * 8;
            pr.sheen.style.setProperty('--sx', (x * 100).toFixed(1) + '%');
            pr.sheen.style.setProperty('--sy', (y * 100).toFixed(1) + '%');
            pr.sheen.style.opacity = '1';
          });
          pr.box.addEventListener('pointerleave', function () {
            pr.trx = 0; pr.tryv = 0; pr.sheen.style.opacity = '0';
          });
        }
      }
      return pr;
    });
    if (reduce) html.classList.add('proj-reduce');
  }

  function updateProjects(vh, now) {
    var mid = vh * 0.5;
    var active = null;
    for (var k = 0; k < projects.length; k++) {
      var pr = projects[k];
      var r = pr.el.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) active = pr;
      var near = r.bottom > -vh * 0.3 && r.top < vh * 1.3;
      if (!near) continue;
      // 모바일 마퀴 on/off
      var live = r.top < vh && r.bottom > 0;
      if (live !== pr.live) { pr.live = live; pr.el.classList.toggle('is-live', live); }

      if (reduce) continue;

      var pinLen = r.height - vh;
      var p = pinLen > 0 ? clamp(-r.top / pinLen, 0, 1) : 0;

      // 클립 리빌 트리거 (top 75%)
      if (!pr.in && r.top <= vh * 0.75) { pr.in = true; pr.t0 = now; pr.el.classList.add('is-in'); }

      var mob = mobileMq.matches;
      // 1) 거대 프로젝트 이름: 데스크톱 xPercent 5 → -55 / 모바일은 CSS 마퀴
      if (mob) {
        if (pr.name.style.transform) pr.name.style.transform = '';
      } else {
        var nx = 5 - 60 * p;
        pr.name.style.transform = 'translate3d(' + nx.toFixed(2) + '%,-50%,0)';
      }
      // 2) 이미지 박스: scale .82→1, rotate -2→0 (power2.out)
      var bp = 1 - Math.pow(1 - p, 2);
      pr.box.style.transform = 'scale(' + lerp(0.82, 1, bp).toFixed(4) + ') rotate(' + lerp(-2, 0, bp).toFixed(3) + 'deg)';
      // 3) 미디어 레이어: yPercent -5→5 패럴랙스 + 리빌 scale 1.35→1.12 + 틸트
      var rs;
      if (!pr.in) rs = 1.35;
      else {
        var e = expoOut(clamp((now - pr.t0) / 1600, 0, 1));
        rs = lerp(1.35, 1.12, e);
      }
      pr.rx += (pr.trx - pr.rx) * 0.14;
      pr.ry += (pr.tryv - pr.ry) * 0.14;
      var ypc = lerp(-5, 5, p);
      var tf = 'translate3d(0,' + ypc.toFixed(2) + '%,0) perspective(900px) rotateX(' + pr.rx.toFixed(2) + 'deg) rotateY(' + pr.ry.toFixed(2) + 'deg) scale(' + rs.toFixed(4) + ')';
      if (tf !== pr.lastMedia) { pr.media.style.transform = tf; pr.lastMedia = tf; }
      // 4) 픽셀 리빌
      updatePixel(pr, r, vh);
    }

    // 배경색: 뷰포트 중앙을 지나는 프로젝트의 배경으로 (andreebel: data-bg)
    if (active !== curActive) {
      curActive = active;
      if (active) {
        document.body.style.backgroundColor = active.el.getAttribute('data-bg') || '';
        document.body.classList.toggle('dark', active.el.getAttribute('data-dark') === 'true');
      } else {
        document.body.style.backgroundColor = '';
        document.body.classList.remove('dark');
      }
    }
  }

  /* ==================================================================
     서비스 스택 카드 (스크롤에 따라 위→아래로 떨어져 쌓임)
     ================================================================== */
  function setupStack() {
    stackEl = document.querySelector('.stack');
    if (!stackEl) return;
    stackCards = Array.prototype.slice.call(stackEl.querySelectorAll('.layer'));
    if (reduce) { stackEl.classList.add('static'); return; }
    var vh = window.innerHeight, cardH = stackCards[0].offsetHeight;
    var rot = [-4, 3, -2, 1.5];
    stackCards.forEach(function (c, i) {
      c.style.transform = 'translate3d(0,' + (1.6 * cardH + 0.6 * vh).toFixed(1) + 'px,0) rotate(' + (rot[i] * 3).toFixed(2) + 'deg)';
    });
  }

  function updateStack(vh) {
    if (!stackEl || stackEl.classList.contains('static')) return;
    var r = stackEl.getBoundingClientRect();
    if (r.bottom < -vh * 0.2 || r.top > vh * 1.35) return;
    var p = clamp(-r.top / (r.height - vh), 0, 1);
    var t = p * 4.6;
    var cardH = stackCards[0].offsetHeight;
    var rot = [-4, 3, -2, 1.5];
    var yStart = 1.6 * cardH + 0.6 * vh;
    for (var i = 0; i < stackCards.length; i++) {
      var local = clamp(t - i, 0, 1);
      var e = bounceOut(local);
      var y = yStart * (1 - e) - i * 14 * e;
      var rotD = rot[i] * (1 + 2 * (1 - e));
      var scale = 1, bright = 1;
      for (var k = i + 1; k < stackCards.length; k++) {
        var kk = clamp((t - (k + 0.6)) / 0.35, 0, 1);
        if (kk > 0) { scale = 1 - (k - i) * 0.04 * kk; bright = 1 - (k - i) * 0.06 * kk; }
      }
      var tf = 'translate3d(0,' + y.toFixed(1) + 'px,0) rotate(' + rotD.toFixed(3) + 'deg) scale(' + scale.toFixed(4) + ')';
      var c = stackCards[i];
      if (c._tf !== tf) {
        c.style.transform = tf;
        c.style.filter = bright < 1 ? 'brightness(' + bright.toFixed(3) + ')' : '';
        c._tf = tf;
      }
    }
  }

  /* ==================================================================
     프로세스 4단계 — 오른쪽에서 회전하며 슬라이드 인 + 아이콘 스트로크 드로잉
     ================================================================== */
  function setupSteps() {
    stepsList = document.getElementById('steps');
    if (!stepsList) return;
    stepItems = Array.prototype.slice.call(stepsList.querySelectorAll('li'));
    if (reduce) return;
    var single = mobileMq.matches;
    stepItems.forEach(function (li) {
      var lr = li.getBoundingClientRect();
      var dx = window.innerWidth - lr.left + 80;
      li.style.transformOrigin = '0% 100%';
      li.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,0,0) rotate(' + (single ? 4 : 9) + 'deg)';
      li._armed = true; li._launched = false;
      li.querySelectorAll('.step-ic *').forEach(function (p) {
        p.setAttribute('pathLength', '1');
        p.style.strokeDasharray = '1 1';
        p.style.strokeDashoffset = '1';
        p.style.opacity = '0';
      });
    });
  }

  function runStep(li, delay) {
    var start = li.style.transform || 'translate3d(600px,0,0) rotate(9deg)';
    var lines = Array.prototype.slice.call(li.querySelectorAll('.step-ic *'));
    li.style.transform = '';
    var anim = li.animate(
      [
        { transform: start, offset: 0 },
        { transform: 'translate3d(0,0,0) rotate(-1.4deg)', offset: 0.78 },
        { transform: 'translate3d(0,0,0) rotate(0deg)', offset: 1 }
      ],
      { duration: 1250, delay: delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }
    );
    anim.onfinish = function () { li.style.transform = ''; try { anim.cancel(); } catch (e) {} };
    lines.forEach(function (p, idx) {
      p.style.opacity = '1';
      var a = p.animate(
        [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        { duration: 900, delay: delay + 620 + idx * 110, easing: 'cubic-bezier(.33,0,.2,1)', fill: 'both' }
      );
      a.onfinish = function () {
        p.style.strokeDashoffset = '0';
        p.style.strokeDasharray = '';
        try { a.cancel(); } catch (e) {}
      };
    });
  }

  function updateSteps(vh) {
    if (reduce || !stepsList) return;
    if (mobileMq.matches) {
      stepItems.forEach(function (li) {
        if (!li._launched && li.getBoundingClientRect().top < vh * 0.88) { li._launched = true; runStep(li, 0); }
      });
    } else if (!stepsList._go && stepsList.getBoundingClientRect().top < vh * 0.78) {
      stepsList._go = true;
      stepItems.forEach(function (li, i) { li._launched = true; runStep(li, i * 220); });
    }
  }

  /* ==================================================================
     '더 많은 작업' 리스트 호버 프리뷰(.peek)
     ================================================================== */
  function setupPeek() {
    peekEl = document.getElementById('peek');
    if (!peekEl || reduce || !fineMq.matches) return;
    document.querySelectorAll('.more-list a[data-img]').forEach(function (a) {
      a.addEventListener('mouseenter', function () {
        peekEl.src = a.getAttribute('data-img');
        peekOn = true; peekScaleT = 1;
        peekEl.style.opacity = '1';
      });
      a.addEventListener('mouseleave', function () {
        peekOn = false; peekScaleT = 0.9;
        peekEl.style.opacity = '0';
      });
    });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      peekTx = e.clientX + 24; peekTy = e.clientY - 120;
      if (!peekX && !peekY) { peekX = peekTx; peekY = peekTy; }
    }, { passive: true });
  }

  function updatePeek() {
    if (!peekEl || reduce || !fineMq.matches) return;
    peekX += (peekTx - peekX) * 0.18;
    peekY += (peekTy - peekY) * 0.18;
    peekScale += (peekScaleT - peekScale) * 0.2;
    peekEl.style.transform = 'translate3d(' + peekX.toFixed(1) + 'px,' + peekY.toFixed(1) + 'px,0) scale(' + peekScale.toFixed(3) + ')';
  }

  /* ==================================================================
     문의 폼 (3단계 → mailto)
     ================================================================== */
  function updateNextLabel() {
    if (!formNextLabel) return;
    formNextLabel.textContent = formCur === 2 ? NEXT[lang].send : NEXT[lang].next;
  }

  function formShow(n) {
    formCur = n;
    formSteps.forEach(function (f, i) { f.classList.toggle('is-on', i === n); });
    if (formBar) formBar.style.width = Math.min(100, (n + 1) / 3 * 100) + '%';
    if (formBack) formBack.style.visibility = (n > 0 && n < 3) ? 'visible' : 'hidden';
    if (formNext) formNext.style.display = n === 3 ? 'none' : '';
    updateNextLabel();
  }

  function setupForm() {
    formEl = document.getElementById('form');
    if (!formEl) return;
    formSteps = Array.prototype.slice.call(formEl.querySelectorAll('[data-step]'));
    formBar = document.getElementById('bar');
    formBack = document.getElementById('back');
    formNext = document.getElementById('next');
    formNextLabel = document.getElementById('nextLabel');

    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      if (formCur === 2) {
        var nameEl = formEl.elements['name'], mailEl = formEl.elements['mail'];
        nameEl.classList.add('touched'); mailEl.classList.add('touched');
        var err = document.getElementById('formError');
        var ok = nameEl.value.trim().length > 0 && mailEl.value.trim().length > 0 && mailEl.checkValidity();
        if (!ok) { if (err) err.hidden = true; (nameEl.value.trim() ? mailEl : nameEl).focus(); return; }
        if (err) err.hidden = true;
        var lkey = lang === 'en' ? 'en' : 'kr';
        var needs = Array.prototype.slice.call(formEl.querySelectorAll('input[name="need"]:checked')).map(function (i) { return i.getAttribute('data-' + lkey + '-label') || i.value; });
        var whenEl = formEl.querySelector('input[name="when"]:checked');
        var when = whenEl ? (whenEl.getAttribute('data-' + lkey + '-label') || whenEl.value) : '';
        var msg = (formEl.elements['msg'].value || '').trim();
        var subject = lang === 'en' ? ('Project inquiry — ' + (needs.join(', ') || 'General')) : ('[문의] ' + (needs.join(', ') || '일반 문의'));
        var body = lang === 'en'
          ? ('Hello,\n\nWhat I need: ' + (needs.join(', ') || '-') + '\nTimeline: ' + (when || '-') + '\nMessage: ' + (msg || '-') + '\n\nName: ' + nameEl.value.trim() + '\nEmail: ' + mailEl.value.trim() + '\n')
          : ('안녕하세요,\n\n어떤 작업: ' + (needs.join(', ') || '-') + '\n일정: ' + (when || '-') + '\n내용: ' + (msg || '-') + '\n\n성함: ' + nameEl.value.trim() + '\n이메일: ' + mailEl.value.trim() + '\n');
        var href = 'mailto:krystalssoo@naver.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        window.__lastMailto = href; // 검수용
        try { window.location.href = href; } catch (err2) {}
        formShow(3);
        return;
      }
      formShow(formCur + 1);
    });
    if (formBack) formBack.addEventListener('click', function () { formShow(Math.max(0, formCur - 1)); });
    formShow(0);
  }

  /* ==================================================================
     헤더 · 메뉴 · 푸터 리빌 · 시계
     ================================================================== */
  function setupHeader() {
    topEl = document.querySelector('.top');
    var menuBtn = document.querySelector('.menu-btn');
    var panel = document.getElementById('menuPanel');
    if (menuBtn && panel) {
      menuBtn.addEventListener('click', function () {
        var open = panel.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      panel.addEventListener('click', function (e) {
        if (e.target.closest('a')) { panel.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
      });
    }
    var toTop = document.getElementById('toTop');
    if (toTop) toTop.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  }

  function setupFooter() {
    mainEl = document.querySelector('main');
    footEl = document.querySelector('.foot');
    if (!mainEl || !footEl) return;
    footKids = Array.prototype.slice.call(footEl.children);
    var fit = function () { mainEl.style.marginBottom = footEl.offsetHeight + 'px'; };
    fit();
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { fit(); }).observe(footEl);
    }
    window.addEventListener('resize', fit);
  }

  function updateFooter(vh) {
    if (!mainEl || !footEl) return;
    var mr = mainEl.getBoundingClientRect();
    document.body.classList.toggle('foot-dark', mr.bottom < (topEl ? topEl.offsetHeight : 70));
    if (reduce) return;
    var footH = footEl.offsetHeight || 1;
    var prog = clamp((vh - mr.bottom) / footH, 0, 1);
    var yp = (-35 * (1 - prog)).toFixed(2) + '%';
    if (yp !== lastFootY) {
      lastFootY = yp;
      footKids.forEach(function (c) { c.style.transform = 'translate3d(0,' + yp + ',0)'; });
    }
  }

  function setupClock() {
    var el = document.getElementById('clock');
    if (!el) return;
    var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    var last = '';
    var tick = function () {
      var parts = {};
      fmt.formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      var s = 'Busan · ' + parts.year + '.' + parts.month + '.' + parts.day + ' · ' + parts.hour + ':' + parts.minute + ':' + parts.second + ' KST';
      if (s !== last) { el.textContent = s; last = s; }
    };
    tick();
    window.setInterval(tick, 1000);
  }

  /* ==================================================================
     히어로 배경 — 파티클 웨이브 그리드 (andreebel hero-p1: 마우스가 만드는 링 웨이브 + 미세 회전)
     Three.js 대신 Canvas 2D로 가볍게 구현. 터치에서는 은은한 오토 드리프트, reduced-motion은 정적 1프레임.
     ================================================================== */
  function setupHeroCanvas() {
    var canvas = document.getElementById('ribbon');
    hero = document.querySelector('.hero');
    if (!canvas || !hero || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1, cols = 0, rows = 0, N = 0, pts = null, aspect = 1;
    var isMob = false, isFine = fineMq.matches;
    var cam = { x: 0, y: 6, z: 13 }, tgt = { x: 0, y: -1, z: 0 };
    var fwd = { x: 0, y: 0, z: -1 }, right = { x: 1, y: 0, z: 0 }, up = { x: 0, y: 1, z: 0 };
    var fpx = 1 / Math.tan(38 * Math.PI / 180 / 2);
    var mouse = { x: 0, y: 0 }, sm = { x: 0, y: 0 }, mouseActive = false;
    var visible = true, hidden = false, raf = 0, t0 = performance.now(), introStart = t0, frameCount = 0;

    // 카메라 기저 (위치 (0,6,13) → (0,-1,0), fov 38°)
    (function initBasis() {
      var fx = tgt.x - cam.x, fy = tgt.y - cam.y, fz = tgt.z - cam.z, l = Math.hypot(fx, fy, fz);
      fx /= l; fy /= l; fz /= l;
      var rx = -fz, rz = fx; l = Math.hypot(rx, rz); rx /= l; rz /= l;
      var ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
      fwd = { x: fx, y: fy, z: fz }; right = { x: rx, y: 0, z: rz }; up = { x: ux, y: uy, z: uz };
    })();

    function build() {
      isMob = window.matchMedia('(max-width:600px)').matches;
      W = canvas.clientWidth || hero.clientWidth || window.innerWidth;
      H = canvas.clientHeight || hero.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, isMob ? 1.5 : 2);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      cols = isMob ? 64 : 140;
      rows = isMob ? 46 : 100;
      N = cols * rows;
      pts = new Float32Array(N * 3);
      var spanX = isMob ? 14 : 30, spanZ = isMob ? 40 : 24;
      var i = 0;
      for (var cz = 0; cz < rows; cz++) {
        for (var cx = 0; cx < cols; cx++, i++) {
          pts[i * 3] = (cx / cols - 0.5) * spanX;       // x
          pts[i * 3 + 1] = Math.random();                // rnd
          pts[i * 3 + 2] = (cz / rows - 0.5) * spanZ + (isMob ? -4 : 3); // z
        }
      }
      aspect = W / H;
    }

    var inkBuckets = [[], [], [], []], accArr = [];

    function draw(now) {
      var t = (now - t0) / 1000;
      var intro = reduce ? 1 : expoOut(clamp((now - introStart) / 2400, 0, 1));
      var scrollP = reduce ? 0 : clamp((window.scrollY || 0) / (hero.offsetHeight || 1), 0, 1);
      // 마우스 (없으면 터치 오토 드리프트)
      var tx = 0, ty = 0, ringOn = false, ringAmp = 0.5;
      if (!reduce) {
        if (isFine && mouseActive) { tx = mouse.x; ty = mouse.y; ringOn = true; }
        else if (!isFine) { tx = Math.sin(t * 0.3) * 0.24; ty = Math.cos(t * 0.23) * 0.2; ringOn = true; ringAmp = 0.34; }
      }
      sm.x += (tx - sm.x) * 0.06; sm.y += (ty - sm.y) * 0.06;
      var rotY = sm.x * 0.15, cr = Math.cos(rotY), sr = Math.sin(rotY);
      var gy0 = isMob ? 1.6 : 1.2, gz0 = -2;
      var mwx = sm.x * 15, mwz = -sm.y * 9;
      var halfW = W * 0.5, halfH = H * 0.5, pr = dpr;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var b = 0; b < 4; b++) inkBuckets[b].length = 0;
      accArr.length = 0;

      for (var i = 0; i < N; i++) {
        var x0 = pts[i * 3], rnd = pts[i * 3 + 1], z0 = pts[i * 3 + 2];
        var y;
        if (reduce) {
          y = Math.sin(x0 * 0.45 + 1.8) * 0.55 + Math.cos(z0 * 0.6 + 1.4) * 0.45;
        } else {
          y = Math.sin(x0 * 0.45 + t * 0.9) * 0.55 + Math.cos(z0 * 0.6 + t * 0.7) * 0.45;
          if (ringOn) {
            var dxm = x0 - mwx, dzm = z0 - mwz;
            var d = Math.sqrt(dxm * dxm + dzm * dzm);
            y += Math.sin(d * 1.6 - t * 4) * ringAmp * Math.exp(-d * 0.25);
          }
          y += scrollP * Math.sin(x0 * 0.8 + rnd * 6) * 3;
          y *= intro;
        }
        // group: translate(0, gy0, gz0) + rotateY(rotY)
        var gx = x0 * cr + z0 * sr;
        var gz = -x0 * sr + z0 * cr + gz0;
        var wy = y + gy0;
        // view
        var dx = gx - cam.x, dy = wy - cam.y, dz = gz - cam.z;
        var vx = dx * right.x + dy * right.y + dz * right.z;
        var vy = dx * up.x + dy * up.y + dz * up.z;
        var depth = dx * fwd.x + dy * fwd.y + dz * fwd.z;
        if (depth < 4.5) continue;
        var ndcX = (vx / depth) * (fpx / aspect);
        var ndcY = (vy / depth) * fpx;
        if (ndcX < -1.06 || ndcX > 1.06 || ndcY < -1.1 || ndcY > 1.06) continue;
        var sx = (ndcX * 0.5 + 0.5) * W * pr;
        var sy = (0.5 - ndcY * 0.5) * H * pr;
        var big = rnd > 0.965;
        var sizePx = (1.4 + (big ? 2.2 : 0) + rnd * 1) * (14 / depth) * pr;
        var a = clamp(1.1 - (depth - 10) / 22, 0.15, 1) * (1 - scrollP * 0.6) * smoothstep(5, 10, depth);
        if (a < 0.03) continue;
        var sz = Math.max(1, sizePx);
        if (big) accArr.push(sx, sy, sz);
        else {
          var bk = Math.min(3, Math.floor(a * 4));
          inkBuckets[bk].push(sx, sy, sz);
        }
      }
      // 잉크 점
      var inkAlpha = [0.25, 0.45, 0.7, 0.95];
      for (var bi = 0; bi < 4; bi++) {
        var arr = inkBuckets[bi];
        if (!arr.length) continue;
        ctx.globalAlpha = inkAlpha[bi];
        ctx.fillStyle = '#111110';
        for (var k = 0; k < arr.length; k += 3) {
          var s = arr[k + 2];
          if (s >= 3) { ctx.beginPath(); ctx.arc(arr[k], arr[k + 1], s * 0.5, 0, 6.2832); ctx.fill(); }
          else ctx.fillRect(arr[k] - s * 0.5, arr[k + 1] - s * 0.5, s, s);
        }
      }
      // 포인트(약 3.5%) — andreebel 원본의 zinnober 강조점 → 우리 테라코타
      if (accArr.length) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#c9482b';
        for (var k2 = 0; k2 < accArr.length; k2 += 3) {
          var s2 = accArr[k2 + 2];
          ctx.beginPath(); ctx.arc(accArr[k2], accArr[k2 + 1], s2 * 0.5, 0, 6.2832); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      raf = window.requestAnimationFrame(loop);
      if (hidden || !visible) return;
      if (isMob && (++frameCount & 1)) return; // 모바일 ~30fps
      draw(now);
    }

    if (isFine && !reduce) {
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        mouse.x = e.clientX / window.innerWidth - 0.5;
        mouse.y = e.clientY / window.innerHeight - 0.5;
        mouseActive = true;
      }, { passive: true });
      document.addEventListener('pointerleave', function () { mouseActive = false; });
      window.addEventListener('blur', function () { mouseActive = false; });
    }

    build();
    introStart = performance.now();
    if (reduce) { draw(performance.now()); }
    else raf = window.requestAnimationFrame(loop);

    if ('ResizeObserver' in window) {
      new ResizeObserver(function () {
        if (canvas.clientWidth !== W || canvas.clientHeight !== H) {
          build();
          if (reduce) draw(performance.now());
        }
      }).observe(canvas);
    }
    window.addEventListener('resize', function () {
      if (canvas.clientWidth !== W || canvas.clientHeight !== H) build();
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
      }).observe(canvas);
    }
    document.addEventListener('visibilitychange', function () { hidden = document.hidden; });
  }

  /* ==================================================================
     필름 영상 (잼아저씨 9:16 루프 — 히어로에서 아래 '필름' 섹션으로 이동)
     화면에 들어올 때만 재생. 데이터 절약·reduced-motion이면 포스터만 표시.
     ================================================================== */
  function setupReelVideo() {
    var v = document.getElementById('reelVideo');
    if (!v) return;
    var conn = navigator.connection || {};
    var save = conn.saveData === true || /(^|\s)(slow-2g|2g)$/.test(conn.effectiveType || '');
    if (reduce || save) {
      v.autoplay = false;
      v.removeAttribute('autoplay');
      try { v.pause(); } catch (e) {}
      return; // 포스터만 표시
    }
    v.muted = true; v.setAttribute('muted', '');
    var play = function () { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} };
    var pause = function () { try { v.pause(); } catch (e) {} };
    var inView = true;
    var sync = function () { if (document.hidden || !inView) pause(); else play(); };
    play();
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[entries.length - 1].isIntersecting;
        sync();
      }, { threshold: 0.15 }).observe(v);
    }
    window.addEventListener('pointerdown', function once() { sync(); window.removeEventListener('pointerdown', once); }, { passive: true });
  }

  /* ==================================================================
     메인 스크롤/애니메이션 루프
     ================================================================== */
  function frame(now) {
    window.requestAnimationFrame(frame);
    if (document.hidden) return;
    var vh = window.innerHeight;
    updateWordReveals(vh);
    updateProjects(vh, now);
    updateStack(vh);
    updateSteps(vh);
    updateFooter(vh);
    updatePeek();
  }

  /* ==================================================================
     init
     ================================================================== */
  function init() {
    applyLang(lang);
    ready = true;

    setupProjects();
    setupStack();
    setupSteps();
    setupPeek();
    setupForm();
    setupHeader();
    setupFooter();
    setupHeroCanvas();
    setupReelVideo();
    setupClock();

    refreshTextMotion();
    setProjNames();
    updateNextLabel();

    window.requestAnimationFrame(function () {
      if (hero) hero.classList.add('is-in');
      if (topEl) topEl.classList.add('is-in');
    });
    window.requestAnimationFrame(frame);

    // 언어 토글 버튼
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.addEventListener('click', function () {
        var l = b.getAttribute('data-set-lang') === 'en' ? 'en' : 'ko';
        if (l !== lang) applyLang(l);
      });
    });

    // 브레이크포인트 변경 시 프로젝트 이름 형태 갱신
    var onMq = function () { setProjNames(); };
    if (mobileMq.addEventListener) mobileMq.addEventListener('change', onMq);
    else if (mobileMq.addListener) mobileMq.addListener(onMq);

    // 한글 폰트(Pretendard) 로딩 후 레이아웃 측정 갱신 (h2 라인 분할)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { if (!reduce) refreshTextMotion(); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
