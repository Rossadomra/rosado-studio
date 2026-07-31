/* =========================================================================
   ROSADO STUDIO — main.js (IIFE, classic scripts, robust)
   ========================================================================= */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover)").matches;

  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  /* ---------- i18n (EN default in HTML, ES from dict) ---------- */
  var LANG = "en";
  function initI18n() {
    var dict = (window.__I18N__ && window.__I18N__.es) || {};
    var nodes = document.querySelectorAll("[data-i18n]");
    // Capture English originals from the DOM once.
    nodes.forEach(function (el) { if (el.__en == null) el.__en = el.innerHTML; });
    var metaDesc = document.querySelector('meta[name="description"]');
    var enTitle = document.title;
    var enDesc = metaDesc ? metaDesc.getAttribute("content") : "";

    function apply(lang) {
      LANG = (lang === "es") ? "es" : "en";
      nodes.forEach(function (el) {
        var k = el.getAttribute("data-i18n");
        if (LANG === "es" && dict[k] != null) el.innerHTML = dict[k];
        else el.innerHTML = el.__en;
      });
      document.documentElement.setAttribute("lang", LANG);
      document.documentElement.setAttribute("data-lang", LANG);
      document.title = (LANG === "es" && dict._title) ? dict._title : enTitle;
      if (metaDesc) metaDesc.setAttribute("content", (LANG === "es" && dict._desc) ? dict._desc : enDesc);
      try { localStorage.setItem("rosado_lang", LANG); } catch (e) {}
    }

    var stored = null;
    try { stored = localStorage.getItem("rosado_lang"); } catch (e) {}
    apply(stored === "es" ? "es" : "en");

    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () { apply(LANG === "en" ? "es" : "en"); });
    });

    window.__getLang = function () { return LANG; };
  }

  /* ---------- Year ---------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ---------- Nav scroll + mobile toggle + smooth anchors ---------- */
  function initNav() {
    var nav = document.querySelector("[data-nav]");
    if (!nav) return;
    var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 20); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var toggle = document.querySelector("[data-nav-toggle]");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.querySelectorAll(".nav-links a").forEach(function (a) {
        a.addEventListener("click", function () {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  function initSmoothScroll() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#" || id === "#top") {
        if (id === "#top") { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); }
        return;
      }
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var navOffset = 84;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - navOffset,
        behavior: reduced ? "auto" : "smooth"
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveals() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          var sibs = Array.prototype.slice.call(el.parentElement ? el.parentElement.children : []);
          var idx = sibs.indexOf(el);
          el.style.transitionDelay = Math.min(idx, 6) * 70 + "ms";
          el.classList.add("is-visible");
          io.unobserve(el);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      document.querySelectorAll(".reveal:not(.is-visible)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-visible");
      });
    }, 6000);
  }

  /* ---------- Mouse-reactive gradient (signature) ---------- */
  function initMouseGradient() {
    var g = document.querySelector("[data-mouse-gradient]");
    if (!g || !canHover) return;
    var tx = 32, ty = 34, cx = 32, cy = 34, raf = null;
    function loop() {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      g.style.setProperty("--mx", cx.toFixed(2) + "%");
      g.style.setProperty("--my", cy.toFixed(2) + "%");
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) { raf = requestAnimationFrame(loop); }
      else { raf = null; }
    }
    var hero = document.querySelector(".hero");
    (hero || window).addEventListener("mousemove", function (e) {
      tx = (e.clientX / window.innerWidth) * 100;
      ty = (e.clientY / window.innerHeight) * 100;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  }

  /* ---------- Magnetic buttons ---------- */
  function initMagnetic() {
    if (!canHover) return;
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var strength = 0.28;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var mx = e.clientX - (r.left + r.width / 2);
        var my = e.clientY - (r.top + r.height / 2);
        el.style.transform = "translate(" + mx * strength + "px," + my * strength + "px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- Tilt cards ---------- */
  function initTilt() {
    if (!canHover) return;
    document.querySelectorAll("[data-tilt]").forEach(function (el) {
      var max = 6;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(900px) rotateY(" + (px * max) + "deg) rotateX(" + (-py * max) + "deg) translateY(-4px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- Count up ---------- */
  function initCountUp() {
    var nums = document.querySelectorAll("[data-count-to]");
    if (!nums.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; io.unobserve(el);
        var to = parseFloat(el.getAttribute("data-count-to")) || 0;
        if (reduced) { el.textContent = to; return; }
        var dur = 1400, start = null;
        function step(t) {
          if (!start) start = t;
          var p = Math.min((t - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(to * eased);
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ---------- Portfolio filters ---------- */
  function initFilters() {
    var wrap = document.querySelector("[data-filters]");
    var grid = document.querySelector("[data-work-grid]");
    if (!wrap || !grid) return;
    wrap.addEventListener("click", function (e) {
      var btn = e.target.closest(".chip");
      if (!btn) return;
      wrap.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("is-active"); });
      btn.classList.add("is-active");
      var f = btn.getAttribute("data-filter");
      grid.querySelectorAll(".work-card").forEach(function (card) {
        if (card.querySelector(".work-card-cta")) return; // keep CTA always
        var cat = card.getAttribute("data-cat");
        card.classList.toggle("is-hidden", !(f === "all" || cat === f));
      });
    });
  }

  /* ---------- Lightbox ---------- */
  function initLightbox() {
    var modal = document.querySelector("[data-lightbox-modal]");
    if (!modal) return;
    var img = modal.querySelector("[data-lightbox-img]");
    var titleEl = modal.querySelector("[data-lightbox-title]");
    var metaEl = modal.querySelector("[data-lightbox-meta]");
    var lastFocus = null;

    function open(card) {
      lastFocus = document.activeElement;
      img.src = card.getAttribute("data-img");
      var t = card.getAttribute("data-title") || "";
      img.alt = (LANG === "es" ? "Vista completa del proyecto " : "Full view of the project ") + t;
      titleEl.innerHTML = t;
      var metaEs = card.getAttribute("data-meta-es");
      metaEl.textContent = (LANG === "es" && metaEs) ? metaEs : (card.getAttribute("data-meta") || "");
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
    function close() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.querySelectorAll("[data-lightbox]").forEach(function (card) {
      if (card.querySelector(".work-card-cta")) return;
      var media = card.querySelector(".work-media");
      if (!media) return;
      media.setAttribute("tabindex", "0");
      media.setAttribute("role", "button");
      media.addEventListener("click", function () { open(card); });
      media.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(card); }
      });
    });

    modal.querySelector("[data-lightbox-close]").addEventListener("click", close);
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("is-open")) close(); });
  }

  /* ---------- Boot ---------- */
  function boot() {
    safe(initI18n, "i18n");
    safe(initYear, "year");
    safe(initNav, "nav");
    safe(initSmoothScroll, "smoothScroll");
    safe(initReveals, "reveals");
    safe(initMouseGradient, "mouseGradient");
    safe(initMagnetic, "magnetic");
    safe(initTilt, "tilt");
    safe(initCountUp, "countUp");
    safe(initFilters, "filters");
    safe(initLightbox, "lightbox");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else { boot(); }
})();
