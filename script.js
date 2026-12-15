(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var root = document.documentElement;
  var body = document.body;

  /* ---------- Loader ---------- */
  body.classList.add("loading");
  function finishLoad() {
    var l = document.getElementById("loader");
    if (l) l.classList.add("done");
    body.classList.remove("loading");
    body.classList.add("ready");
    startTyping();
    revealCheck();
  }
  window.addEventListener("load", function () { setTimeout(finishLoad, reduce ? 0 : 900); });
  setTimeout(function () { if (!body.classList.contains("ready")) finishLoad(); }, 3500);

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Theme ---------- */
  document.getElementById("themeToggle").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var navLinks = document.getElementById("navLinks");
  menuBtn.addEventListener("click", function () {
    var open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  navLinks.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Typing ---------- */
  var words = ["full stack web apps", "real-time systems", "Spring Boot backends", "Django REST APIs", "LangGraph AI agents", "things people use"];
  var typedEl = document.getElementById("typed");
  var typingStarted = false;
  function startTyping() {
    if (typingStarted || reduce) return;
    typingStarted = true;
    var wi = 0, ci = words[0].length, del = true;
    setTimeout(function tick() {
      var w = words[wi];
      if (del) {
        ci--;
        if (ci <= 0) { del = false; wi = (wi + 1) % words.length; }
      } else {
        ci++;
        if (ci >= words[wi].length) { del = true; typedEl.textContent = words[wi]; setTimeout(tick, 1700); return; }
      }
      typedEl.textContent = words[wi].slice(0, Math.max(ci, 0));
      setTimeout(tick, del ? 38 : 75);
    }, 2200);
  }

  /* ---------- Scroll: progress, nav hide, active link ---------- */
  var progress = document.getElementById("progress");
  var nav = document.getElementById("nav");
  var lastY = 0;
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var links = document.querySelectorAll("[data-link]");
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    nav.classList.toggle("scrolled", y > 20);
    if (!navLinks.classList.contains("open")) nav.classList.toggle("hide", y > lastY && y > 400);
    lastY = y;
    var current = "";
    sections.forEach(function (s) { if (s.getBoundingClientRect().top < window.innerHeight * 0.4) current = s.id; });
    links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + current); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal + counters ---------- */
  var reveals = document.querySelectorAll(".reveal");
  // stagger siblings
  document.querySelectorAll(".projects, .about-cards, .skills-grid, .small-projects, .ach-grid, .courses").forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--d", (i % 3) * 0.1 + "s"); });
  });
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting && body.classList.contains("ready")) {
        e.target.classList.add("in");
        e.target.querySelectorAll("[data-count]").forEach(countUp);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }) : null;
  function revealCheck() {
    reveals.forEach(function (r) {
      if (io) { io.unobserve(r); io.observe(r); } else { r.classList.add("in"); }
    });
  }
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    var target = +el.dataset.count, suffix = el.dataset.suffix || "", t0 = null, dur = 1400;
    if (reduce) { el.textContent = target + suffix; return; }
    requestAnimationFrame(function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    });
  }

  /* ---------- Cursor glow ---------- */
  var glow = document.getElementById("cursorGlow");
  if (fine && !reduce) {
    var gx = -500, gy = -500, tx = -500, ty = -500;
    window.addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; });
    (function loop() {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.left = gx + "px"; glow.style.top = gy + "px";
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Tilt + spotlight ---------- */
  if (fine && !reduce) {
    document.querySelectorAll(".tilt, .project").forEach(function (el) {
      var strength = el.classList.contains("project") ? 6 : 9;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * strength) + "deg) rotateY(" + ((x - 0.5) * strength) + "deg) translateY(-6px)";
        el.style.setProperty("--mx", x * 100 + "%");
        el.style.setProperty("--my", y * 100 + "%");
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });

    /* Magnetic buttons */
    document.querySelectorAll(".magnetic").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.25 + "px," + (e.clientY - r.top - r.height / 2) * 0.35 + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* ---------- Project filter ---------- */
  var filters = document.querySelectorAll(".filter");
  var projects = document.querySelectorAll(".project");
  filters.forEach(function (f) {
    f.addEventListener("click", function () {
      filters.forEach(function (x) { x.classList.remove("active"); });
      f.classList.add("active");
      var cat = f.dataset.filter;
      projects.forEach(function (p) {
        var show = cat === "all" || p.dataset.cat.split(" ").indexOf(cat) !== -1;
        p.classList.toggle("hidden", !show);
        if (show) {
          p.classList.remove("in");
          void p.offsetWidth;
          p.classList.add("in");
        }
      });
    });
  });

  /* ---------- Copy demo login ---------- */
  var toast = document.getElementById("toast"), toastT;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove("show"); }, 1800);
  }
  document.querySelectorAll(".copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var txt = b.dataset.copy;
      var done = function () { showToast("Demo login copied: " + txt); b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = "Copy"; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { showToast(txt); });
      else showToast(txt);
    });
  });

  /* ---------- Background particles ---------- */
  var canvas = document.getElementById("bg");
  var ctx = canvas.getContext("2d");
  var dots = [], W, H, mouse = { x: -9999, y: -9999 };
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(Math.floor((W * H) / 16000), 90);
    dots = [];
    for (var i = 0; i < n; i++) dots.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: Math.random() * 1.6 + 0.6 });
  }
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  resize();
  function draw() {
    ctx.clearRect(0, 0, W, H);
    var light = root.getAttribute("data-theme") === "light";
    var col = light ? "80,60,200" : "170,160,255";
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > W) d.vx *= -1;
      if (d.y < 0 || d.y > H) d.vy *= -1;
      var mdx = d.x - mouse.x, mdy = d.y - mouse.y, md = Math.sqrt(mdx * mdx + mdy * mdy);
      if (md < 120) { d.x += mdx / md * 1.2; d.y += mdy / md * 1.2; }
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + col + ",0.55)"; ctx.fill();
      for (var j = i + 1; j < dots.length; j++) {
        var e = dots[j], dx = d.x - e.x, dy = d.y - e.y, dist = dx * dx + dy * dy;
        if (dist < 13000) {
          ctx.strokeStyle = "rgba(" + col + "," + (0.16 * (1 - dist / 13000)) + ")";
          ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(e.x, e.y); ctx.stroke();
        }
      }
    }
    if (!document.hidden) requestAnimationFrame(draw); else setTimeout(function () { requestAnimationFrame(draw); }, 500);
  }
  if (!reduce) draw();
})();
