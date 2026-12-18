/* ============================================================
   Malk Younis — portfolio
   Vanilla JS. No dependencies.
   ============================================================ */

(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── footer year ──────────────────────────────────────── */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── theme toggle ─────────────────────────────────────── */
  var root = document.documentElement;
  var themeBtn = document.getElementById("theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function paintMeta() {
    if (!themeMeta) return;
    themeMeta.setAttribute(
      "content",
      root.getAttribute("data-theme") === "light" ? "#F6F7F9" : "#0B0F14"
    );
  }
  paintMeta();

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      paintMeta();
    });
  }

  /* ── nav: border once scrolled ────────────────────────── */
  var nav = document.getElementById("nav");
  function onScrollNav() {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScrollNav();
  window.addEventListener("scroll", onScrollNav, { passive: true });

  /* ── mobile menu ──────────────────────────────────────── */
  var menuBtn = document.getElementById("menu-toggle");
  var menu = document.getElementById("mobile-menu");

  function closeMenu() {
    if (!menu || !menuBtn) return;
    menu.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open;
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") closeMenu();
    });
    // must match the CSS breakpoint that brings .nav-links back
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1000) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ── headline line reveal ─────────────────────────────── */
  // Each heading is split into its own lines, every line masked, then raised.
  function splitLines(el) {
    var text = el.textContent.replace(/\s+/g, " ").trim();
    var words = text.split(" ");
    el.textContent = "";

    var probe = document.createElement("span");
    words.forEach(function (w, i) {
      var s = document.createElement("span");
      s.textContent = w + (i < words.length - 1 ? " " : "");
      probe.appendChild(s);
    });
    el.appendChild(probe);

    // group the word spans by their vertical offset
    var lines = [];
    var current = null;
    var lastTop = null;
    Array.prototype.forEach.call(probe.children, function (s) {
      var top = s.offsetTop;
      if (lastTop === null || Math.abs(top - lastTop) > 2) {
        current = [];
        lines.push(current);
        lastTop = top;
      }
      current.push(s.textContent);
    });

    el.textContent = "";
    lines.forEach(function (words, i) {
      var mask = document.createElement("span");
      mask.className = "line-mask";
      var inner = document.createElement("span");
      inner.className = "line-inner";
      inner.style.setProperty("--d", i * 90 + "ms");
      inner.textContent = words.join("");
      mask.appendChild(inner);
      el.appendChild(mask);
    });
  }

  var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (!reduced && "IntersectionObserver" in window) {
    reveals.forEach(splitLines);

    var revealObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-revealed");
            revealObs.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    reveals.forEach(function (el) { revealObs.observe(el); });

    // a resize changes where the lines break, so rebuild them
    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        reveals.forEach(function (el) {
          if (!el.classList.contains("is-revealed")) return;
          var text = el.textContent.replace(/\s+/g, " ").trim();
          el.classList.remove("is-revealed");
          el.textContent = text;
          splitLines(el);
          el.classList.add("is-revealed");
        });
      }, 220);
    });
  }

  /* ── stat count-up ────────────────────────────────────── */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var suffix = el.getAttribute("data-suffix") || "";
    if (isNaN(target)) return;

    var start = performance.now();
    var dur = 1100;

    function frame(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      var v = target * eased;
      el.textContent = v.toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(frame);
      else el.textContent = target.toFixed(decimals) + suffix;
    }
    requestAnimationFrame(frame);
  }

  var stats = document.querySelectorAll(".stat-n");
  if (!reduced && "IntersectionObserver" in window) {
    var statObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.intersectionRatio >= 0.6) {
            countUp(en.target);
            statObs.unobserve(en.target);
          }
        });
      },
      { threshold: [0.6] }
    );
    Array.prototype.forEach.call(stats, function (el) { statObs.observe(el); });
  }

  /* ── scroll stories: the step crossing the middle wins ── */
  var stories = document.querySelectorAll(".story");
  if ("IntersectionObserver" in window) {
    Array.prototype.forEach.call(stories, function (story) {
      var steps = story.querySelectorAll(".step");
      var stage = story.querySelector(".stage");
      if (!steps.length) return;

      // first step is active before any scrolling happens
      steps[0].classList.add("is-active");

      var stepObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (!en.isIntersecting) return;
            Array.prototype.forEach.call(steps, function (s) {
              s.classList.remove("is-active");
            });
            en.target.classList.add("is-active");
            if (stage) stage.setAttribute("data-step", en.target.getAttribute("data-step"));
          });
        },
        { rootMargin: "-45% 0px -45% 0px" }
      );
      Array.prototype.forEach.call(steps, function (s) { stepObs.observe(s); });
    });
  }

  /* ── experience timeline rail ─────────────────────────── */
  var timeline = document.getElementById("timeline");
  if (timeline) {
    var items = timeline.querySelectorAll(".tl-item");

    function railProgress() {
      var r = timeline.getBoundingClientRect();
      var mid = window.innerHeight * 0.62;
      var p = (mid - r.top) / r.height;
      timeline.style.setProperty("--p", String(Math.max(0, Math.min(1, p))));

      Array.prototype.forEach.call(items, function (it) {
        var d = it.querySelector(".tl-dot");
        if (!d) return;
        it.classList.toggle("is-on", d.getBoundingClientRect().top < mid);
      });
    }
    railProgress();
    window.addEventListener("scroll", railProgress, { passive: true });
    window.addEventListener("resize", railProgress);
  }

  /* ── hero diagram: pulses travel the wires ────────────── */
  var heroSvg = document.getElementById("hero-diagram");
  if (heroSvg && !reduced) {
    var stagesEls = heroSvg.querySelectorAll(".d-stage");
    var inEls = heroSvg.querySelectorAll(".d-node[data-in]");
    var outEls = heroSvg.querySelectorAll(".d-node[data-out]");
    var wires = heroSvg.querySelectorAll(".d-wire");
    var pulseLayer = document.getElementById("hero-pulses");
    var ns = "http://www.w3.org/2000/svg";
    var beat = 0;
    var timer = null;

    function travel(path, done) {
      var len = path.getTotalLength();
      var dot = document.createElementNS(ns, "circle");
      dot.setAttribute("r", "3.4");
      pulseLayer.appendChild(dot);

      var t0 = performance.now();
      var dur = 900;

      function step(now) {
        var t = Math.min(1, (now - t0) / dur);
        var pt = path.getPointAtLength(len * t);
        dot.setAttribute("cx", pt.x);
        dot.setAttribute("cy", pt.y);
        if (t < 1) requestAnimationFrame(step);
        else {
          dot.remove();
          if (done) done();
        }
      }
      requestAnimationFrame(step);
    }

    function tick() {
      var i = beat % 4;
      beat++;

      inEls[i].classList.add("is-lit");
      travel(wires[i], function () {
        inEls[i].classList.remove("is-lit");

        // walk the four stages, then light the matching output
        var s = 0;
        (function nextStage() {
          if (s > 0) stagesEls[s - 1].classList.remove("is-on");
          if (s === stagesEls.length) {
            travel(wires[4 + i], function () {
              outEls[i].classList.add("is-lit");
              setTimeout(function () { outEls[i].classList.remove("is-lit"); }, 1600);
            });
            return;
          }
          stagesEls[s].classList.add("is-on");
          s++;
          setTimeout(nextStage, 420);
        })();
      });
    }

    var heroObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !timer) {
          tick();
          timer = setInterval(tick, 4200);
        } else if (!en.isIntersecting && timer) {
          clearInterval(timer);
          timer = null;
        }
      });
    }, { threshold: 0.2 });
    heroObs.observe(heroSvg);
  }

  /* ── lightbox for the field screenshots ───────────────── */
  var lb      = document.getElementById("lightbox");
  var lbImg   = document.getElementById("lb-img");
  var lbCap   = document.getElementById("lb-cap");
  var lbClose = document.getElementById("lb-close");
  var lastShot = null;

  function closeLightbox() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    document.body.classList.remove("lb-open");
    lbImg.src = "";
    // send focus back to the thumbnail that opened it, not to the top of the page
    if (lastShot) { lastShot.focus(); lastShot = null; }
  }

  function openLightbox(btn) {
    if (!lb) return;
    var img = btn.querySelector("img");
    lbImg.src = btn.getAttribute("data-src");
    lbImg.alt = img ? img.alt : "";
    lbCap.textContent = btn.getAttribute("data-cap") || "";
    lastShot = btn;
    lb.hidden = false;
    document.body.classList.add("lb-open");
    lbClose.focus();
  }

  if (lb) {
    Array.prototype.forEach.call(document.querySelectorAll(".shot"), function (btn) {
      btn.addEventListener("click", function () { openLightbox(btn); });
    });
    lbClose.addEventListener("click", closeLightbox);
    // a click on the backdrop closes; a click on the picture itself does not
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lb-figure")) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeLightbox(); return; }
      // the dialog holds one focusable thing; keep Tab inside it rather than
      // letting focus wander the page behind the backdrop
      if (e.key === "Tab" && !lb.hidden) { e.preventDefault(); lbClose.focus(); }
    });
  }

  /* ── contact form ─────────────────────────────────────── */
  // Leave FORM_ENDPOINT empty and Send opens the visitor's mail client.
  // Paste a Formspree / web3forms URL here to POST instead.
  var FORM_ENDPOINT = "";
  var EMAIL = "malkyounes71@gmail.com";

  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");

  function say(msg, bad) {
    if (!status) return;
    status.textContent = msg;
    status.classList.toggle("is-err", !!bad);
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();

      if (!name || !email || !message) {
        say("Please fill in all three fields.", true);
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        say("That email address does not look right.", true);
        return;
      }

      if (!FORM_ENDPOINT) {
        var subject = encodeURIComponent("Portfolio message from " + name);
        var body = encodeURIComponent(message + "\n\n— " + name + " (" + email + ")");
        window.location.href = "mailto:" + EMAIL + "?subject=" + subject + "&body=" + body;
        say("Opening your mail app…");
        return;
      }

      say("Sending…");
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form)
      })
        .then(function (r) {
          if (!r.ok) throw new Error("bad status");
          form.reset();
          say("Thank you — I will get back to you.");
        })
        .catch(function () {
          say("Something went wrong. Email me directly at " + EMAIL + ".", true);
        });
    });
  }
})();
