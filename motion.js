/* motion.js — the scroll behaviour of the deployed site, applied to this build.
   Loads after script.js and only adds classes, layers and listeners; it never
   rewrites another script's markup. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- mobile navigation ---------------- */
  var navbar = $(".m-home .navbar");
  var navToggle = navbar && $(".nav-toggle", navbar);
  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var open = navbar.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".nav-links a", navbar).forEach(function (a) {
      a.addEventListener("click", function () {
        navbar.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------------- header: solid state + light-band state ---------------- */
  var hero = $(".m-home .hero");
  var lightBands = $$(".m-about, .m-field");
  var heroImage = $("#heroImage");
  var heroContent = $(".hero-content");

  function headerState() {
    if (!navbar) return;
    var y = window.scrollY || window.pageYOffset || 0;
    navbar.classList.toggle("solid", y > (hero ? hero.offsetHeight - 96 : 80));
    var over = lightBands.some(function (band) {
      var r = band.getBoundingClientRect();
      return r.top <= 34 && r.bottom >= 34;
    });
    navbar.classList.toggle("on-light", over);
  }

  /* ---------------- hero parallax ---------------- */
  function heroParallax() {
    if (reduce || !hero || !heroImage) return;
    var y = window.scrollY || 0;
    var h = hero.offsetHeight || 1;
    if (y > h) return;
    heroImage.style.transform = "translate3d(0," + (y * 0.16).toFixed(1) + "px,0)";
    if (heroContent) {
      heroContent.style.transform = "translate3d(0," + (y * 0.06).toFixed(1) + "px,0)";
      heroContent.style.opacity = String(Math.max(0, 1 - y / (h * 0.75)));
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      headerState();
      heroParallax();
      revealPass();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  headerState();

  /* ---------------- hero slider: crossfade between slides ---------------- */
  if (heroImage) {
    var fade = document.createElement("div");
    fade.className = "hero-fade";
    fade.style.opacity = "0";
    heroImage.parentNode.insertBefore(fade, heroImage.nextSibling);
    var last = heroImage.style.backgroundImage || "";
    var fadeTimer = null;

    var sync = function () {
      var now = heroImage.style.backgroundImage || "";
      if (!now || now === last) return;
      if (reduce) { last = now; return; }
      fade.style.transition = "none";
      fade.style.backgroundImage = last;
      fade.style.opacity = "1";
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          fade.style.transition = "opacity .7s ease";
          fade.style.opacity = "0";
        });
      });
      window.clearTimeout(fadeTimer);
      fadeTimer = window.setTimeout(function () {
        fade.style.backgroundImage = "";
      }, 800);
      last = now;
    };
    new MutationObserver(sync).observe(heroImage, { attributes: true, attributeFilter: ["style"] });
  }

  /* ---------------- entrance of the hero copy ---------------- */
  var heroBits = [".hero .eyebrow", ".hero h1", ".hero .description", ".hero-buttons"];
  heroBits.forEach(function (sel, i) {
    var el = $(sel);
    if (!el) return;
    el.classList.add("reveal");
    el.style.setProperty("--i", String(i + 1));
  });
  window.requestAnimationFrame(function () {
    window.setTimeout(function () {
      heroBits.forEach(function (sel) {
        var el = $(sel);
        if (el) el.classList.add("in");
      });
    }, 120);
  });

  /* ---------------- scroll reveals ---------------- */
  function add(sel, cls, stagger) {
    $$(sel).forEach(function (el, i) {
      el.classList.add(cls);
      if (stagger) el.style.setProperty("--i", String(i));
    });
  }

  add(".main-head", "hcolor");
  add(".m-caps h1", "hcolor");
  add(".m-motion .title", "hcolor");
  add(".m-sees h2", "hcolor");
  add(".m-field .title", "hcolor");
  add(".m-process h2", "hcolor");
  add(".m-axiom h1", "hcolor");

  add(".about-section .eyebrow", "reveal");
  add(".about-section .image", "reveal-img");
  add(".about-section .paragraph", "reveal");
  add(".m-caps .small-title", "reveal");
  add(".m-caps .card", "reveal", true);
  add(".m-motion .left .label", "reveal");
  add(".m-motion .left .title", "reveal");
  add(".m-motion .left .list", "reveal");
  add(".m-motion .card", "reveal-veil");
  add(".m-sees small", "reveal");
  add(".m-sees h2", "reveal");
  add(".m-sees .compare", "reveal-img");
  add(".m-sees .columns", "reveal");
  add(".m-field .label", "reveal");
  add(".m-field .title", "reveal");
  add(".m-field .tabs", "reveal");
  add(".m-field .card", "reveal-veil");
  add(".process .intro", "reveal");
  add(".accordion .item", "reveal", true);
  add(".m-axiom h1", "reveal");
  add(".m-axiom .btn", "reveal");
  add(".m-axiom .art", "reveal");

  var targets = $$(".reveal, .reveal-img, .reveal-veil, .hcolor");
  var pending = targets.slice();

  function revealPass() {
    if (!pending.length) return;
    var limit = window.innerHeight * 0.92;
    var left = [];
    pending.forEach(function (el) {
      if (el.getBoundingClientRect().top < limit) {
        el.classList.add("in");
        if (el.classList.contains("compare")) sweep(el);
      } else {
        left.push(el);
      }
    });
    pending = left;
  }

  if (reduce) {
    targets.forEach(function (el) { el.classList.add("in"); });
    pending = [];
  } else {
    /* a scroll-position pass rather than an observer: nothing can be skipped
       by a fast flick, and every element above the fold is revealed at load */
    revealPass();
    window.addEventListener("scroll", revealPass, { passive: true });
    window.addEventListener("resize", revealPass);
  }

  /* ---------------- compare slider sweep on entry ---------------- */
  function sweep(box) {
    var input = $("input[type=range]", box);
    if (!input || reduce) return;
    var to = Number(input.value) || 51;
    var start = performance.now();
    var dur = 1100;
    function step(t) {
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      input.value = String(Math.round(to * eased));
      input.dispatchEvent(new Event("input"));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  /* ---------------- "In the field": six tabs ---------------- */
  var field = $(".m-field");
  if (field) {
    var fieldData = [
      { image: "images/manufacturing.jpg", text: "Check part alignment before assembly." },
      { image: "images/logistics.jpg", text: "Sort and move packages faster." },
      { image: "images/research.jpg", text: "Run lab experiments with precision." },
      { image: "images/healthcare.jpg", text: "Carry sterile supplies between departments." },
      { image: "images/education.jpg", text: "Hands-on platforms for teaching autonomy." },
      { image: "images/industrial-operations.jpg", text: "Inspect equipment where people cannot go." }
    ];
    var oldTabs = $(".tabs", field);
    if (oldTabs) {
      /* a clean copy drops script.js's three-item listeners, so the six-item
         handler below is the only one bound */
      var tabs = oldTabs.cloneNode(true);
      oldTabs.parentNode.replaceChild(tabs, oldTabs);
      var card = $("#card", field);
      var caption = $("#caption", field);
      var buttons = $$(".tab", tabs);

      var select = function (index) {
        var item = fieldData[index];
        if (!item) return;
        buttons.forEach(function (b) { b.classList.remove("active"); });
        if (buttons[index]) buttons[index].classList.add("active");
        if (caption) caption.textContent = item.text;
        if (card) {
          card.style.backgroundImage =
            "linear-gradient(to top, rgba(0,0,0,0.5), transparent), url(" + item.image + ")";
        }
        if (!reduce && card) {
          card.style.transition = "none";
          card.style.opacity = "0.35";
          window.requestAnimationFrame(function () {
            card.style.transition = "opacity .45s ease";
            card.style.opacity = "1";
          });
        }
      };

      buttons.forEach(function (button, index) {
        button.addEventListener("click", function () { select(index); });
      });
    }
  }

  var lightboxImg = $("#lightbox img");
  var aboutImg = $(".about-section .image");
  if (lightboxImg && aboutImg) lightboxImg.src = aboutImg.src;

  /* ---------------- lightbox close on Escape ---------------- */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var lb = $("#lightbox");
    if (lb) lb.classList.remove("open");
    if (navbar) navbar.classList.remove("open");
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
  });
})();
