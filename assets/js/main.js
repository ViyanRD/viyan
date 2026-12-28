/* Renders content from SITE (data.js) and handles theme, language, menu, dialog and form. */
(function () {
  "use strict";
  var D = SITE, root = document.documentElement;
  var lang = root.lang === "fa" ? "fa" : "en";
  var current = null, opener = null;

  function $(s) { return document.querySelector(s); }
  function L(o) { return o && typeof o === "object" ? o[lang] : o; }
  function U(k) { return D.ui[k][lang]; }
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function link(href, txt) {
    var a = h("a", "", txt);
    a.href = href;
    if (/^https?:/.test(href)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    return a;
  }
  function chips(items) {
    var ul = h("ul", "chips");
    items.forEach(function (i) { ul.appendChild(h("li", "", L(i))); });
    return ul;
  }
  function titleParts(m) { return [].concat(m.title).map(L); }
  function memberLinks(m) {
    var out = [];
    if (m.website) out.push(["Website", m.website]);
    if (m.github) out.push(["GitHub", "https://github.com/" + m.github]);
    if (m.linkedin) out.push(["LinkedIn", "https://www.linkedin.com/in/" + m.linkedin]);
    if (m.email) out.push([m.email, "mailto:" + m.email]);
    return out;
  }

  /* Language and static strings */
  function applyLang() {
    root.lang = lang;
    root.dir = lang === "fa" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (n) { n.textContent = U(n.getAttribute("data-i18n")); });
    var lb = $("#lang-btn");
    lb.textContent = lang === "fa" ? "EN" : "فا";
    lb.setAttribute("aria-label", lang === "fa" ? "English" : "فارسی");
    $("#rd-close").setAttribute("aria-label", U("close"));
    $("#film-close").setAttribute("aria-label", U("close"));
    $("#theme-btn").setAttribute("aria-label", U("theme"));
    $("#menu-btn").setAttribute("aria-label", U("menu"));
    var f = $("#focus"); f.replaceChildren();
    D.team.focus.forEach(function (x) { f.appendChild(h("li", "", L(x))); });
    renderProjects(); renderMembers(); renderContact(); renderFooter();
    if (current && $("#resume-dialog").open) fillResume(current);
  }

  /* Fetch the project thumbnail only when its card approaches the viewport. */
  const projectImages = "IntersectionObserver" in window
    ? new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.src = entry.target.dataset.src;
          projectImages.unobserve(entry.target);
        }
      }, { rootMargin: "240px" })
    : null;

  /* Team projects */
  function renderProjects() {
    if (projectImages) projectImages.disconnect();
    var box = $("#project-list"); box.replaceChildren();
    D.projects.forEach(function (p) {
      var c = h("article", "proj" + (p.status === "active" ? " proj-active" : ""));
      c.appendChild(h("p", "status", U(p.status === "active" ? "st_active" : "st_done")));
      c.appendChild(h("h3", "", L(p.name)));
      c.appendChild(h("p", "bio", L(p.desc)));
      c.appendChild(chips(p.tags));
      if (p.film) {
        var preview = h("button", "preview");
        preview.type = "button";
        preview.dataset.play = "";
        preview.setAttribute("aria-haspopup", "dialog");
        var board = h("img");
        board.alt = "";
        board.width = 1146;
        board.height = 623;
        board.decoding = "async";
        board.dataset.src = "assets/img/pcb.webp";
        if (projectImages) projectImages.observe(board);
        else board.src = board.dataset.src;
        preview.appendChild(board);
        preview.appendChild(h("strong", "", p.film));
        preview.appendChild(h("span", "", U("play")));
        c.appendChild(preview);
      }
      box.appendChild(c);
    });
  }

  /* Members */
  function renderMembers() {
    var grid = $("#member-grid"); grid.replaceChildren();
    D.members.forEach(function (m) {
      var c = h("article", "card");
      if (m.photo) {
        var im = h("img", "avatar avatar-img");
        im.src = m.photo; im.alt = L(m.name); im.width = 72; im.height = 72; im.loading = "lazy";
        c.appendChild(im);
      } else { c.appendChild(h("div", "avatar", m.initials)); }
      c.appendChild(h("h3", "", L(m.name)));
      var role = h("p", "role");
      titleParts(m).forEach(function (x) { role.appendChild(h("span", "", x)); });
      c.appendChild(role);
      c.appendChild(h("p", "bio", L(m.bio)));
      c.appendChild(chips(m.core));
      var links = h("div", "links");
      memberLinks(m).forEach(function (l) { links.appendChild(link(l[1], l[0])); });
      c.appendChild(links);
      var b = h("button", "btn", U("view_resume"));
      b.type = "button";
      b.setAttribute("aria-haspopup", "dialog");
      b.addEventListener("click", function () { opener = b; current = m; fillResume(m); $("#resume-dialog").showModal(); });
      c.appendChild(b);
      grid.appendChild(c);
    });
  }

  /* Resume dialog */
  function sec(title, node) {
    var s = h("section", "rd-sec");
    s.appendChild(h("h3", "", title)); s.appendChild(node);
    return s;
  }
  function items(list) {
    var box = h("div");
    list.forEach(function (e) {
      var d = h("div", "item");
      d.appendChild(h("h4", "", L(e.role || e.name)));
      var meta = [e.org && L(e.org), e.period && L(e.period)].filter(Boolean).join(" | ");
      if (meta) d.appendChild(h("p", "meta", meta));
      if (e.desc) d.appendChild(h("p", "meta", L(e.desc)));
      if (e.points && e.points.length) {
        var ul = h("ul");
        e.points.forEach(function (p) { ul.appendChild(h("li", "", L(p))); });
        d.appendChild(ul);
      }
      box.appendChild(d);
    });
    return box;
  }
  function fillResume(m) {
    var r = m.resume, body = $("#rd-body");
    $("#rd-title").textContent = L(m.name);
    $("#rd-sub").textContent = titleParts(m).join(" | ");
    body.replaceChildren();
    body.appendChild(sec(U("summary"), h("p", "muted", L(m.bio))));
    var cl = h("div", "links");
    memberLinks(m).forEach(function (l) { cl.appendChild(link(l[1], l[0])); });
    body.appendChild(sec(U("contact"), cl));
    if (r.experience && r.experience.length) body.appendChild(sec(U("experience"), items(r.experience)));
    if (r.education && r.education.length) body.appendChild(sec(U("education"), items(r.education)));
    if (r.projects && r.projects.length) body.appendChild(sec(U("projects"), items(r.projects)));
    if (r.skills && r.skills.length) {
      var wrap = h("div");
      r.skills.forEach(function (g) { wrap.appendChild(h("p", "meta muted", L(g.label))); wrap.appendChild(chips(g.items)); });
      body.appendChild(sec(U("skills"), wrap));
    }
    (r.extras || []).forEach(function (x) {
      var ul = h("ul", "meta");
      x.items.forEach(function (i) { ul.appendChild(h("li", "", L(i))); });
      ul.style.cssText = "list-style:disc;padding-inline-start:18px";
      body.appendChild(sec(L(x.title), ul));
    });
  }
  var dlg = $("#resume-dialog");
  $("#rd-close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); /* click on backdrop */
  dlg.addEventListener("close", function () { if (opener) opener.focus(); }); /* Esc closes natively; restore focus */

  /* Contact and footer */
  function renderContact() {
    var list = $("#contact-list"); list.replaceChildren();
    D.members.forEach(function (m) {
      var d = h("div");
      d.appendChild(h("strong", "", L(m.name)));
      memberLinks(m).forEach(function (l) { d.appendChild(link(l[1], l[0])); });
      list.appendChild(d);
    });
    $("#contact-form").hidden = !D.team.email;
  }
  function renderFooter() {
    var ul = $("#foot-links"); ul.replaceChildren();
    D.team.socials.forEach(function (s) { var li = h("li"); li.appendChild(link(s.url, s.label)); ul.appendChild(li); });
  }
  $("#contact-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, subject = "Message from " + f.name.value;
    var body = f.msg.value + "\n\n" + f.name.value + " <" + f.email.value + ">";
    location.href = "mailto:" + D.team.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  });

  /* Theme, language, menu */
  $("#theme-btn").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });
  $("#lang-btn").addEventListener("click", function () {
    lang = lang === "fa" ? "en" : "fa";
    try { localStorage.setItem("lang", lang); } catch (e) {}
    applyLang();
  });
  var menu = $("#menu-btn"), nav = $("#nav");
  menu.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
      menu.focus();
    }
  });

  /* Load the full film only on demand, from either entry point. */
  const film = $("#film");
  const video = film.querySelector("video");
  document.addEventListener("click", function (event) {
    if (event.target.closest("[data-play]")) {
      film.showModal();
      video.play().catch(() => {}); // Native playback controls remain available.
    }
  });
  film.addEventListener("click", function (event) {
    const chapter = event.target.closest("[data-time]");
    if (chapter) {
      video.currentTime = Number(chapter.dataset.time);
      video.play().catch(() => {});
    } else if (event.target === film || event.target.closest("#film-close")) {
      film.close();
    }
  });
  film.addEventListener("close", () => {
    video.pause();
    video.currentTime = 0;
  });

  const sections = [...document.querySelectorAll("main > section")];
  function highlightSection() {
    const bottom = window.scrollY + innerHeight >= root.scrollHeight - 2;
    let active = sections[0];
    for (const section of sections) {
      if (bottom || section.getBoundingClientRect().top < innerHeight * .36) active = section;
    }
    for (const item of nav.querySelectorAll("a")) {
      if (item.hash === "#" + active.id) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    }
  }
  window.addEventListener("scroll", highlightSection, { passive: true });
  window.addEventListener("resize", highlightSection);

  $("#year").textContent = new Date().getFullYear();
  applyLang();
  highlightSection();
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
    reveals.forEach(section => observer.observe(section));
  } else {
    reveals.forEach(section => section.classList.add("in"));
  }

  // Upgrade the inline preview only once the full image is ready. On a slow
  // or interrupted network the preview remains usable without a blank frame.
  function enhancePage() {
    const cover = document.querySelector("img[data-full]");
    const full = new Image();
    full.src = cover.dataset.full;
    full.decode().then(() => { cover.src = full.src; }).catch(() => {});
    root.classList.add("enhanced");
  }
  window.addEventListener("load", enhancePage, { once: true });

  /* Product viewer. The callouts travel with each photograph. */
  const stage = $(".stage");
  const views = [...document.querySelectorAll("[data-view]")];
  // Keep the current view visible until the next one has decoded. A second
  // tap or swipe supersedes any request still in flight on slow connections.
  let requestedView = "case";
  async function selectView(view) {
    requestedView = view;
    const target = stage.querySelector(`[data-scene="${view}"]`);
    const pending = [...target.querySelectorAll("img[data-src]")];
    const button = views.find(btn => btn.dataset.view === view);
    stage.setAttribute("aria-busy", String(pending.length > 0));
    views.forEach(btn => btn.removeAttribute("aria-busy"));
    if (pending.length) {
      button.setAttribute("aria-busy", "true");
      try {
        await Promise.all(pending.map(img => {
          img.src = img.dataset.src;
          return img.decode();
        }));
        pending.forEach(img => img.removeAttribute("data-src"));
      } catch (error) {
        // Leave data-src intact so the next click can retry the download.
        return;
      } finally {
        if (requestedView === view) {
          stage.removeAttribute("aria-busy");
          button.removeAttribute("aria-busy");
        }
      }
      if (requestedView !== view) return;
    }
    for (const btn of views) {
      btn.setAttribute("aria-pressed", String(btn.dataset.view === view));
    }
    for (const scene of stage.querySelectorAll(".scene")) {
      scene.classList.toggle("selected", scene.dataset.scene === view);
    }
  }
  views.forEach(btn => btn.addEventListener("click", () => selectView(btn.dataset.view)));
  let startX;
  stage.addEventListener("pointerdown", event => {
    startX = event.clientX;
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointerup", event => {
    const delta = (event.clientX - startX) * (root.dir === "rtl" ? -1 : 1);
    if (Math.abs(delta) < 45) return;
    const index = views.findIndex(btn => btn.getAttribute("aria-pressed") === "true");
    selectView(views[(index + views.length - Math.sign(delta)) % views.length].dataset.view);
  });

  /* A shared animation clock. A stopped clock still redraws on resize or input. */
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const motion = $("#motion");
  let paused = false;
  try { paused = localStorage.getItem("motion") === "off"; } catch (e) {}
  const reduced = () => paused || preference.matches;
  function syncMotion() {
    root.classList.toggle("still", reduced());
    motion.hidden = preference.matches;
    const label = motion.querySelector("span");
    label.dataset.i18n = paused ? "resume_motion" : "pause";
    label.textContent = U(label.dataset.i18n);
    motion.querySelector("path").setAttribute("d", paused ? "M2 1L11 6 2 11Z" : "M2 1h3v10H2zm5 0h3v10H7z");
    if (reduced()) stage.style.removeProperty("--tilt");
    redraw();
  }
  motion.addEventListener("click", () => {
    paused = !paused;
    try { localStorage.setItem("motion", paused ? "off" : "on"); } catch (e) {}
    syncMotion();
  });
  preference.addEventListener("change", syncMotion);
  stage.addEventListener("pointermove", event => {
    if (reduced() || event.pointerType !== "mouse") return;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    stage.style.setProperty("--tilt", `rotateY(${x * 18}deg) rotateX(${-y * 16}deg)`);
  });
  stage.addEventListener("pointerleave", () => stage.style.removeProperty("--tilt"));

  const field = $("#field"), scope = $("#ppg");
  const satellites = [...document.querySelectorAll("#satellites circle")];
  const stars = Array.from({length: 145}, () => ({
    x: Math.random(), y: Math.random(), size: Math.random() ** 3 * 1.6 + .4
  }));
  let filtered = true;
  document.querySelectorAll("[data-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      filtered = btn.dataset.filter === "smooth";
      document.querySelectorAll("[data-filter]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      redraw();
    });
  });

  function prepare(canvas) {
    const w = canvas.clientWidth, height = canvas.clientHeight;
    // Cap the large particle canvas, but keep the small signal chart sharp.
    const scale = Math.min(canvas === field ? 1.5 : 2, devicePixelRatio);
    const ctx = canvas.getContext("2d");
    if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(height * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }
    ctx.clearRect(0, 0, w, height);
    return { ctx, w, height };
  }

  // Two peaks per beat approximate a PPG trace; not a real patient signal.
  function pulse(phase) {
    const u = phase - Math.floor(phase);
    return Math.exp(-(((u - .23) / .061) ** 2)) + .39 * Math.exp(-(((u - .4) / .094) ** 2));
  }
  function dot(ctx, x, y, radius) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  let pulsePath, pathWidth, pathHeight;
  function drawField(time, color) {
    const { ctx, w, height } = prepare(field);
    ctx.fillStyle = color;
    for (const star of stars) {
      ctx.globalAlpha = .27 + .21 * Math.sin(time + star.x * 140);
      dot(ctx, star.x * w, (star.y * height + Math.sin(time * .45 + star.x * 18) * 10), star.size);
    }
    ctx.globalAlpha = 1;
    const period = Math.max(111, w / 7);
    const base = height - (w < 861 ? 58 : 82);
    const amplitude = w < 861 ? 24 : 44;
    const trace = x => base - amplitude * pulse(x / period);
    const head = ((time / 9 + .42) % 1) * (w + 195);
    const beam = ctx.createLinearGradient(head - 190, 0, head, 0);
    beam.addColorStop(0, color + "00");
    beam.addColorStop(.8, color + "aa");
    beam.addColorStop(1, color);
    // Only the beam moves. Reuse the full waveform until the size changes.
    if (pathWidth !== w || pathHeight !== height) {
      pulsePath = new Path2D();
      for (let x = 0; x <= w; x++) pulsePath.lineTo(x, trace(x));
      pathWidth = w;
      pathHeight = height;
    }
    ctx.strokeStyle = color + "59";
    ctx.lineWidth = 1.2;
    ctx.stroke(pulsePath);
    ctx.save();
    ctx.beginPath();
    for (let x = head - 190; x <= head; x++) ctx.lineTo(x, trace(x));
    ctx.strokeStyle = beam;
    ctx.lineWidth = 2;
    ctx.shadowBlur = 10;
    ctx.shadowColor = color;
    ctx.stroke();
    dot(ctx, head, trace(head), 3.5);
    ctx.restore();
    satellites.forEach((node, i) => {
      const angle = (.25 + time * .32) * (i === 2 ? -1 : 1) + i * 2.1;
      const radius = i === 2 ? 261 : 223;
      node.setAttribute("cx", 300 + radius * Math.cos(angle));
      node.setAttribute("cy", 268 + radius * .35 * Math.sin(angle));
    });
  }

  function drawScope(time, color) {
    const { ctx, w, height } = prepare(scope);
    if (!w) return;
    const raw = new Path2D(), clean = new Path2D();
    for (let x = 0; x <= w; x++) {
      const phase = x / w * 4 + time * .75;
      const y = height * (.79 - .6 * pulse(phase));
      const noise = Math.sin(phase * 144) + Math.sin(phase * 224) + Math.sin(phase * 311);
      raw.lineTo(x, y + noise * height * .033);
      clean.lineTo(x, y);
    }
    ctx.strokeStyle = color + (filtered ? "38" : "ed");
    ctx.lineWidth = 1.3;
    ctx.stroke(raw);
    if (filtered) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.3;
      ctx.stroke(clean);
    }
  }

  const visible = new Set();
  let elapsed = 0, frameId = 0, previous = 0;
  function tick(now) {
    frameId = 0;
    if (!visible.size || document.hidden || document.querySelector("dialog[open]")) return;
    const delta = now - previous;
    if (!previous || delta >= 30 || reduced()) {
      if (!reduced() && previous) elapsed += Math.min(delta, 60) / 1000;
      previous = now;
      const color = root.dataset.theme === "dark" ? "#61dbff" : "#007998";
      if (visible.has(field)) drawField(elapsed, color);
      if (visible.has(scope)) drawScope(elapsed, color);
    }
    if (!reduced()) frameId = requestAnimationFrame(tick);
  }
  function redraw() {
    previous = 0;
    if (!frameId) frameId = requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      $(".hero").classList.toggle("offscreen", !visible.has(field));
      redraw();
    });
    visibility.observe(field);
    visibility.observe(scope);
  } else {
    visible.add(field);
    visible.add(scope);
  }
  if ("ResizeObserver" in window) {
    const sizes = new ResizeObserver(redraw);
    sizes.observe(field);
    sizes.observe(scope);
  }
  window.addEventListener("resize", redraw);
  document.addEventListener("visibilitychange", redraw);
  document.addEventListener("close", redraw, true);
  $("#theme-btn").addEventListener("click", redraw);
  syncMotion();
})();
