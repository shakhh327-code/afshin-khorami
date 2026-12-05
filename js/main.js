/* Afshin Khorami — site interactions */
(function () {
  "use strict";

  var faDigits = "۰۱۲۳۴۵۶۷۸۹";
  function toFa(n) { return String(n).replace(/\d/g, function (d) { return faDigits[d]; }); }

  /* ---------- Year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = toFa(new Date().getFullYear());

  /* ---------- Nav: scrolled state + mobile menu ---------- */
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");

  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 30); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    links.classList.remove("is-open");
    nav.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle.addEventListener("click", function () {
    var open = links.classList.toggle("is-open");
    nav.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });

  /* ---------- Active nav link on scroll ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navMap = {};
  links.querySelectorAll("a").forEach(function (a) { navMap[a.getAttribute("href").slice(1)] = a; });

  /* ---------- Reveal + counters + active link ---------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        var c = e.target.querySelector("[data-count]");
        if (c) countUp(c);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(navMap).forEach(function (k) { navMap[k].classList.remove("is-active"); });
        if (navMap[e.target.id]) navMap[e.target.id].classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
    document.querySelectorAll("[data-count]").forEach(function (c) { c.textContent = toFa(c.dataset.count); });
  }

  function countUp(el) {
    var target = parseInt(el.dataset.count, 10), start = null, dur = 1400;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = toFa(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Gallery filters ---------- */
  var filters = document.querySelectorAll(".filter");
  var tiles = document.querySelectorAll(".tile");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.dataset.filter;
      filters.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      tiles.forEach(function (t) {
        t.classList.toggle("is-hidden", f !== "all" && t.dataset.cat !== f);
      });
    });
  });

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCap = document.getElementById("lbCap");
  var current = [], idx = 0, lastFocus = null;

  function visibleItems() {
    return Array.prototype.slice.call(document.querySelectorAll("img[data-lightbox]"))
      .filter(function (img) { return img.offsetParent !== null; });
  }
  function show(i) {
    idx = (i + current.length) % current.length;
    var img = current[idx];
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
  }
  function openLb(img) {
    lastFocus = document.activeElement;
    current = visibleItems();
    var i = current.indexOf(img);
    if (i < 0) { current = [img]; i = 0; }
    show(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("lbClose").focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-lightbox], .tile, .press__paper, .medal--photo");
    if (t && !lb.contains(t)) {
      var img = t.matches("img") ? t : t.querySelector("img[data-lightbox]");
      if (img) { e.preventDefault(); openLb(img); return; }
    }
    var o = e.target.closest("[data-open]");
    if (o) {
      var src = o.getAttribute("data-open");
      var match = document.querySelector('img[data-lightbox][src="' + src + '"]');
      if (match) openLb(match);
    }
  });
  document.getElementById("lbClose").addEventListener("click", closeLb);
  document.getElementById("lbPrev").addEventListener("click", function () { show(idx - 1); });
  document.getElementById("lbNext").addEventListener("click", function () { show(idx + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(idx + 1);
    if (e.key === "ArrowRight") show(idx - 1);
  });

  /* touch swipe */
  var sx = null;
  lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(dx > 0 ? idx + 1 : idx - 1);
    sx = null;
  });
})();
