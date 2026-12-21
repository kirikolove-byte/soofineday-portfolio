/*!
 * sfd-stats.js — soofineday.com 비공개 방문 통계 비콘 v1.0 (2026-12-21)
 * ---------------------------------------------------------------------------
 * 무엇을 하나요
 *   - 방문할 때 페이지 경로·유입 경로·기기/브라우저·화면 크기·익명 방문자ID를
 *     Google 설문(응답 전용)으로 한 줄씩 보냅니다. IP·쿠키·이메일은 수집하지 않습니다.
 *   - 수집된 응답은 krystalssoossoo@gmail.com 계정에만 있고,
 *     대시보드는 Pickle 앱 안의 미니앱 "soofineday 방문 통계"에서만 열립니다.
 *
 * 붙이는 법 (페이지마다 </body> 바로 앞에 한 줄)
 *   <script src="/sfd-stats.js" defer></script>
 *   (gallery/case-*.html 처럼 하위 폴더 페이지에서도 앞에 "/" 가 붙은 절대경로 사용)
 *
 * 동작하지 않는 곳: soofineday.com / *.github.io 가 아닌 호스트(로컬 미리보기 등)
 * 테스트: 페이지에서 window.SFD_STATS_ALLOW_LOCAL = true 를 먼저 지정하면 로컬에서도 전송
 */
(function () {
  'use strict';

  /* ── 수집 엔드포인트 (Google Form · 응답 받기 전용) ───────────────────── */
  var ENDPOINT = 'https://docs.google.com/forms/d/e/1FAIpQLSc2H0WUYObJiqnKeB-4RVrWU1-zmwz5IVsOSn__dZsUbFr7fA/formResponse';
  var ENTRY = {
    ev: 'entry.1398345926',      // 이벤트 view | leave | click
    page: 'entry.817399483',    // 경로(+해시)
    title: 'entry.997925726',   // 페이지 제목
    ref: 'entry.351945257',     // 유입 URL (document.referrer)
    refsrc: 'entry.1404784104', // 유입 경로 분류(표시용)
    device: 'entry.1009079265', // mobile | pc | tablet
    os: 'entry.2013275353',     // iOS | Android | Windows | macOS ...
    browser: 'entry.47816022',  // Safari | Chrome | ...
    screen: 'entry.1373383626', // 390x844
    lang: 'entry.76514916',     // ko-KR
    vid: 'entry.1157018502',    // 익명 방문자 ID (localStorage)
    sid: 'entry.2038222857',    // 세션 ID (sessionStorage)
    dwell: 'entry.734244798',   // 체류(초) — leave/click 이벤트에 실림
    target: 'entry.1687204167', // 클릭한 외부 링크 이름
    utm: 'entry.854459261',     // utm_source=...&utm_medium=...
    ua: 'entry.2009055731'      // User-Agent (봇/브라우저 확인용, 200자)
  };

  if (window.__sfdStatsLoaded) return;
  window.__sfdStatsLoaded = true;

  try {
    var host = (location.hostname || '').toLowerCase();
    var isSite = /(^|\.)soofineday\.com$/.test(host) || /\.github\.io$/.test(host);
    if (!isSite && !window.SFD_STATS_ALLOW_LOCAL) return;
    if (!navigator || !navigator.sendBeacon && !window.fetch) return;

    var ua = navigator.userAgent || '';
    if (!window.SFD_STATS_ALLOW_LOCAL && /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|kakaotalk-scrap|daumoa/i.test(ua)) return;

    /* ── 익명 ID ─────────────────────────────────────────────────────────── */
    function rnd() {
      var s = '', c = window.crypto || window.msCrypto;
      if (c && c.getRandomValues) {
        var a = new Uint8Array(8); c.getRandomValues(a);
        for (var i = 0; i < a.length; i++) s += ('0' + a[i].toString(36)).slice(-2);
        return s.slice(0, 12);
      }
      return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
    }
    function store(get, set, key, val) {
      try { if (get) return window[get].getItem(key); window[set].setItem(key, val); } catch (e) {}
      return null;
    }
    var vid = store('localStorage', 'localStorage', 'sfd_vid', null);
    if (!vid) { vid = rnd(); store(null, 'localStorage', 'sfd_vid', vid); }
    var sid = store('sessionStorage', 'sessionStorage', 'sfd_sid', null);
    if (!sid) { sid = rnd(); store(null, 'sessionStorage', 'sfd_sid', sid); }

    /* ── 기기·브라우저 판별 ─────────────────────────────────────────────── */
    var isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
    var device = isTablet ? 'tablet' : (/Mobi|iPhone|iPod|Android/i.test(ua) ? 'mobile' : 'pc');
    var os = /iPhone|iPad|iPod/i.test(ua) ? 'iOS'
      : (/Android/i.test(ua) ? 'Android'
        : (/Windows/i.test(ua) ? 'Windows'
          : (/Mac OS X|Macintosh/i.test(ua) ? 'macOS'
            : (/CrOS/i.test(ua) ? 'ChromeOS'
              : (/Linux/i.test(ua) ? 'Linux' : '기타')))));
    var browser = /SamsungBrowser/i.test(ua) ? 'Samsung Internet'
      : (/KAKAOTALK/i.test(ua) ? '카카오톡 인앱'
        : (/Instagram/i.test(ua) ? '인스타그램 인앱'
          : (/NAVER/i.test(ua) ? '네이버 인앱'
            : (/Edg\//i.test(ua) ? 'Edge'
              : (/OPR\//i.test(ua) ? 'Opera'
                : (/Firefox\//i.test(ua) ? 'Firefox'
                  : (/Chrome\//i.test(ua) ? 'Chrome'
                    : (/Safari\//i.test(ua) ? 'Safari' : '기타'))))))));
    var screenStr = (window.screen ? (screen.width || 0) + 'x' + (screen.height || 0) : '');
    var lang = (navigator.language || '').slice(0, 12);

    /* ── 현재 페이지 정보 ───────────────────────────────────────────────── */
    var path = location.pathname || '/';
    var hash = (location.hash || '').replace(/[^\w#가-힣-]/g, '').slice(0, 24);
    var page = path + hash;
    var title = (document.title || '').slice(0, 90);

    /* ── 유입 경로 분류 (표시용 — 집계는 서버에서 다시 계산) ─────────────── */
    var utm = '';
    try {
      var q = new URLSearchParams(location.search || '');
      var ups = [];
      ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) {
        var v = q.get(k); if (v) ups.push(k.replace('utm_', '') + '=' + v.slice(0, 30));
      });
      utm = ups.join('&').slice(0, 120);
    } catch (e) {}
    function classifyRef(refUrl, utmStr) {
      var h = '';
      try { h = refUrl ? new URL(refUrl).hostname.toLowerCase() : ''; } catch (e) {}
      var src = (utmStr || '').toLowerCase();
      if (/insta/.test(src) || /instagram/.test(h)) return '인스타그램';
      if (/threads/.test(src) || /threads\.(net|com)/.test(h)) return '스레드';
      if (/naver/.test(src) || /(^|\.)naver\.(com|me)$/.test(h)) return '네이버';
      if (/youtu/.test(src) || /(youtube\.com|youtu\.be)$/.test(h)) return '유튜브';
      if (/google/.test(src) || /(^|\.)google\.[a-z.]+$/.test(h)) return '구글';
      if (/kakao/.test(src) || /(kko\.to|kakao\.com|kakaotalk\.com)$/.test(h)) return '카카오톡';
      if (/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(h) || /twitter|(^|_)x$/.test(src)) return 'X(트위터)';
      if (/(^|\.)daum\.net$/.test(h)) return '다음';
      if (/(^|\.)linkedin\.com$/.test(h)) return '링크드인';
      if (/(^|\.)soofineday\.com$/.test(h) || /\.github\.io$/.test(h)) return '사이트 내 이동';
      if (!h) return '직접 유입';
      return '기타';
    }
    var ref = (document.referrer || '').slice(0, 300);
    var refsrc = classifyRef(ref, utm);

    /* ── 전송 ───────────────────────────────────────────────────────────── */
    var fired = {};
    function encode(p) {
      var out = [];
      for (var k in ENTRY) {
        if (p[k] === undefined || p[k] === null || p[k] === '') continue;
        out.push(ENTRY[k] + '=' + encodeURIComponent(String(p[k]).slice(0, 240)));
      }
      return out.join('&');
    }
    function transmit(body) {
      try {
        if (navigator.sendBeacon) {
          var blob = new Blob([body], { type: 'application/x-www-form-urlencoded' });
          if (navigator.sendBeacon(ENDPOINT, blob)) return;
        }
      } catch (e) {}
      try {
        fetch(ENDPOINT, {
          method: 'POST', mode: 'no-cors', keepalive: true,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: body
        });
      } catch (e) {}
    }
    function send(ev, extra) {
      try {
        var p = {
          ev: ev, page: page, title: title, ref: ref, refsrc: refsrc,
          device: device, os: os, browser: browser, screen: screenStr, lang: lang,
          vid: vid, sid: sid, utm: utm, ua: ua.slice(0, 200)
        };
        if (extra) for (var k in extra) p[k] = extra[k];
        transmit(encode(p));
      } catch (e) {}
    }

    /* ── 체류 시간 (화면에 보이는 동안) ──────────────────────────────────── */
    var accMs = 0, shownAt = (document.visibilityState === 'hidden') ? 0 : Date.now(), leaveSent = false;
    function visibleSec() {
      var ms = accMs + (shownAt ? Date.now() - shownAt : 0);
      return Math.max(0, Math.min(7200, Math.round(ms / 1000)));
    }
    function sendLeave() {
      if (leaveSent) return;
      var sec = visibleSec();
      if (sec < 1) return;
      leaveSent = true;
      send('leave', { dwell: sec });
    }

    /* ── 1) 페이지뷰 ─────────────────────────────────────────────────────── */
    if (!fired.view) { fired.view = true; send('view'); }

    /* ── 2) 이탈 (체류 시간) ─────────────────────────────────────────────── */
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        if (shownAt) { accMs += Date.now() - shownAt; shownAt = 0; }
        sendLeave();
      } else if (!shownAt && !leaveSent) {
        shownAt = Date.now();
      }
    });
    window.addEventListener('pagehide', function () {
      if (shownAt) { accMs += Date.now() - shownAt; shownAt = 0; }
      sendLeave();
    });
    window.addEventListener('beforeunload', function () {
      if (shownAt) { accMs += Date.now() - shownAt; shownAt = 0; }
      sendLeave();
    });
    // iOS Safari 등: 탭 복귀 시(bfcache) 다시 보이면 timer 재개
    window.addEventListener('pageshow', function (e) {
      if (e.persisted && !shownAt && !leaveSent) shownAt = Date.now();
    });

    /* ── 3) 외부 링크 클릭 ───────────────────────────────────────────────── */
    function clickTarget(a) {
      var h = '';
      try { h = a.href || ''; } catch (e) { return ''; }
      if (/^mailto:/i.test(h)) return '이메일';
      if (/^tel:/i.test(h)) return '전화';
      var u;
      try { u = new URL(h, location.href); } catch (e) { return ''; }
      var hn = (u.hostname || '').toLowerCase();
      if (/(^|\.)soofineday\.com$/.test(hn) || /\.github\.io$/.test(hn)) return '';
      if (/blog\.naver\.com|m\.blog\.naver\.com|in\.naver\.com/.test(hn)) return '네이버블로그';
      if (/smartstore\.naver\.com/.test(hn)) return '스마트스토어';
      if (/naver\.com/.test(hn)) return '네이버';
      if (/instagram\.com/.test(hn)) return '인스타그램';
      if (/youtube\.com|youtu\.be/.test(hn)) return '유튜브';
      if (/threads\.(net|com)/.test(hn)) return '스레드';
      if (/(^|\.)(x\.com|twitter\.com)$/.test(hn)) return 'X';
      if (/drive\.google\.com|docs\.google\.com|notion\.(so|site)/.test(hn)) return '문서·노션';
      if (/kakao|kko\.to/.test(hn)) return '카카오';
      return '기타:' + hn.replace(/^www\./, '');
    }
    document.addEventListener('click', function (e) {
      try {
        var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        var target = clickTarget(a);
        if (!target) return;
        send('click', { target: target, dwell: visibleSec() });
      } catch (err) {}
    }, true);
  } catch (e) { /* 통계가 사이트 동작을 막지 않도록 조용히 끝냄 */ }
})();
