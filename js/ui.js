(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* loader: counts to 100 while fonts load, then lifts */
  var ldn = $("#ldn"), n = 0, fontsOk = false;
  document.body.classList.add("lock");
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { fontsOk = true; });
  var ld = setInterval(function () {
    n += n < 80 ? 4 : (fontsOk ? 5 : .4); if (n > 100) n = 100; ldn.textContent = Math.floor(n);
    if (n >= 100) { clearInterval(ld); setTimeout(function () { $("#loader").classList.add("done"); document.body.classList.remove("lock"); revealAll(); }, 250); }
  }, 30);

  /* nav */
  var nav = $("#nav"), burger = $("#burger"), links = $("#navlinks");
  window.addEventListener("scroll", function () { nav.classList.toggle("scrolled", scrollY > 20); }, { passive: true });
  burger.addEventListener("click", function () { burger.classList.toggle("on"); links.classList.toggle("open"); });
  $$("a", links).forEach(function (a) { a.addEventListener("click", function () { burger.classList.remove("on"); links.classList.remove("open"); }); });

  /* reveal on scroll */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12 });
  function revealAll() { $$(".rv").forEach(function (el, i) { el.style.transitionDelay = (el.closest(".hero") ? i * 90 : 0) + "ms"; io.observe(el); }); }

  /* marquee + export + faq (content from config) */
  var words = K.WORDS.map(function (w) { return "<span>" + w + "</span>"; }).join("");
  $("#mq").innerHTML = words + words;
  $("#exp").innerHTML = K.FORMATS.map(function (f) { return "<div class='fmt'><b>" + f[0] + "</b><span>" + f[1] + "</span></div>"; }).join("");
  $("#faq-list").innerHTML = K.FAQ.map(function (q) { return "<div class='qa'><button>" + q[0] + "</button><div><p>" + q[1] + "</p></div></div>"; }).join("");
  $$(".qa").forEach(function (qa) { qa.firstChild.addEventListener("click", function () {
    var open = qa.classList.contains("on"); $$(".qa.on").forEach(function (o) { o.classList.remove("on"); o.lastChild.style.maxHeight = 0; });
    if (!open) { qa.classList.add("on"); qa.lastChild.style.maxHeight = qa.lastChild.scrollHeight + "px"; } }); });

  /* pricing toggle */
  var price = $("#pro-price"), note = $("#pro-note");
  $$("#seg button").forEach(function (b) { b.addEventListener("click", function () {
    $$("#seg button").forEach(function (x) { x.classList.toggle("on", x === b); });
    var y = b.dataset.b === "y", from = +price.textContent, to = y ? 10 : 15, st = performance.now();
    note.textContent = y ? "Billed yearly · $120" : "Billed monthly";
    (function step(now) { var p = Math.min(1, (now - st) / 450); price.textContent = Math.round(from + (to - from) * K.ease.out(p)); if (p < 1) requestAnimationFrame(step); })(st);
  }); });

  /* hero */
  new K.Stage($("#hero-canvas"), { preset: "ring", palette: "studio", speed: 1 });

  /* presets explorer */
  var pre = new K.Stage($("#pre-canvas"), { preset: "carousel", palette: "studio" }), tiles = $("#pre-tiles");
  K.PRESETS.forEach(function (p, i) {
    var b = document.createElement("button"); b.className = "tile" + (i ? "" : " on"); b.setAttribute("role", "tab"); b.innerHTML = "<canvas></canvas><span>" + p.name + "</span>";
    tiles.appendChild(b);
    new K.Stage(b.firstChild, { preset: p.id, palette: ["studio", "sunset", "ocean", "mono"][i % 4], hoverOnly: true, t0: 3 + i, pointer: false, cardsW: 150, cardsH: 200 });
    b.addEventListener("click", function () {
      $$(".tile", tiles).forEach(function (t) { t.classList.toggle("on", t === b); });
      pre.setPreset(p.id, "push"); $("#pre-name").textContent = p.name; $("#pre-count").textContent = p.count + " presets";
    });
  });

  /* editor: four steps, each changes the live stage */
  var bgs = {
    solid: function (c, w, h) { c.fillStyle = "#16161a"; c.fillRect(0, 0, w, h); },
    grad: function (c, w, h) { var g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#ff4f1f"); g.addColorStop(.6, "#7a1fff"); g.addColorStop(1, "#0a0a2e"); c.fillStyle = g; c.fillRect(0, 0, w, h); },
    photo: function (c, w, h, t) { var g = c.createRadialGradient(w * (.3 + Math.sin(t * .3) * .1), h * .3, 10, w * .5, h * .6, w); g.addColorStop(0, "#ffd9a8"); g.addColorStop(.5, "#ff7a50"); g.addColorStop(1, "#2a0d3a"); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  };
  var ed = new K.Stage($("#ed-canvas"), { preset: "ring", palette: "mono", bg: bgs.solid, pointer: true }), chips = $("#ed-chips"), prog = $("#ed-prog"), cur = 0, seqT = 0, seq = ["carousel", "reveal", "field"], seqI = 0, kinds = ["push", "zoom", "fade"];
  var sets = [
    [["Mono", "mono"], ["Studio", "studio"], ["Sunset", "sunset"], ["Ocean", "ocean"]],
    [["Aurora", 1], ["Hello", 1], ["Motion", 1], ["No title", 0]],
    [["Solid", "solid"], ["Gradient", "grad"], ["Picture", "photo"]],
    [["Push", "push"], ["Zoom", "zoom"], ["Fade", "fade"]]
  ];
  function show(i) {
    cur = i; $$(".ed-step").forEach(function (s, k) { s.classList.toggle("on", k === i); });
    chips.innerHTML = ""; ed.o.onTick = null; prog.style.width = 0;
    sets[i].forEach(function (c, k) {
      var b = document.createElement("button"); b.className = "chip" + (k ? "" : " on"); b.textContent = c[0]; chips.appendChild(b);
      b.addEventListener("click", function () { $$(".chip", chips).forEach(function (x) { x.classList.toggle("on", x === b); }); apply(i, c); });
    });
    if (i === 1) { ed.setTitle("Aurora"); } else ed.o.title = null;
    if (i === 3) { ed.o.onTick = function (s) { var p = ((s.t - seqT) % 3.2) / 3.2; prog.style.width = p * 100 + "%"; if (s.t - seqT > 3.2) { seqT = s.t; seqI = (seqI + 1) % seq.length; s.setPreset(seq[seqI], kinds[seqI % 3]); } }; seqT = ed.t; }
  }
  function apply(i, c) {
    if (i === 0) { ed.o.palette = c[1]; ed.draw(); }
    if (i === 1) { c[1] ? ed.setTitle(c[0]) : (ed.o.title = null, ed.draw()); }
    if (i === 2) { ed.o.bg = bgs[c[1]]; ed.draw(); }
    if (i === 3) { kinds.unshift(c[1]); kinds.length = 3; ed.setPreset(seq[++seqI % seq.length], c[1]); seqT = ed.t; }
  }
  $$(".ed-step").forEach(function (b) { b.addEventListener("click", function () { show(+b.dataset.s); }); });
  show(0);
  var auto = setInterval(function () { if (!document.hidden && !ed.userTouched && ed.vis) show((cur + 1) % 4); }, 7000);
  $("#ed-steps").addEventListener("click", function () { ed.userTouched = true; clearInterval(auto); });

  /* MCP terminal typing */
  var term = $("#term"), started = false;
  function type() {
    var li = 0, html = "";
    (function line() {
      if (li >= K.MCP_LINES.length) { setTimeout(function () { term.innerHTML = ""; type(); }, 4500); return; }
      var L = K.MCP_LINES[li++], ci = 0, txt = L[1];
      (function ch() {
        ci += 2; term.innerHTML = html + "<span class='" + L[0] + "'>" + txt.slice(0, ci).replace(/</g, "&lt;") + "</span><span class='d'>▍</span>";
        if (ci < txt.length) setTimeout(ch, L[0] === "ok" ? 8 : 18);
        else { html += "<span class='" + L[0] + "'>" + txt.replace(/</g, "&lt;") + "</span>\n"; setTimeout(line, 420); }
      })();
    })();
  }
  new IntersectionObserver(function (e) { if (e[0].isIntersecting && !started) { started = true; type(); } }, { threshold: .3 }).observe(term);
})();
