/* "Distort anything": a poster rendered, then warped by an Amount slider. */
(function () {
  var cv = document.getElementById("dist-canvas"), rng = document.getElementById("dist-range"), out = document.getElementById("dist-out");
  if (!cv) return;
  var ctx = cv.getContext("2d"), src = document.createElement("canvas"), mid = document.createElement("canvas"), amt = 0, target = 0, t = 0, vis = false, W = 0, H = 0, ptr = { x: .5, y: .5 };
  function poster(w, h) {
    src.width = w; src.height = h; var c = src.getContext("2d"), F = "'Inter Tight',system-ui,sans-serif";
    var g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#ff4f1f"); g.addColorStop(.55, "#ff9a3c"); g.addColorStop(1, "#ffe3a1"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "#0a0a0b"; c.beginPath(); c.arc(w * .72, h * .45, h * .34, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(w * .72, h * .45, h * .2, 0, 7); c.fill();
    c.fillStyle = "#ff4f1f"; c.beginPath(); c.arc(w * .72, h * .45, h * .08, 0, 7); c.fill();
    c.fillStyle = "#0a0a0b"; c.font = "800 " + h * .27 + "px " + F; c.textBaseline = "alphabetic"; c.fillText("Make it", w * .05, h * .5); c.fillText("yours.", w * .05, h * .76);
    c.font = "600 " + h * .045 + "px " + F; c.fillText("KINETTO — MOTION STUDIO · 2026", w * .05, h * .94);
    c.fillStyle = "#fff"; for (var i = 0; i < 6; i++) c.fillRect(w * .05 + i * h * .06, h * .1, h * .035, h * .035);
  }
  function resize() {
    var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.width = Math.round(r.width * d); H = cv.height = Math.round(r.height * d); mid.width = W; mid.height = H; poster(W, H);
  }
  function draw() {
    var a = amt / 100, mc = mid.getContext("2d"), S = Math.max(2, Math.round(W / 220)), i;
    ctx.clearRect(0, 0, W, H); mc.clearRect(0, 0, W, H);
    var ax = a * H * .16, fx = 2 + a * 6;
    for (i = 0; i < H; i += S) { var off = Math.sin(i / H * Math.PI * fx + t * 2.2) * ax * (1 + (ptr.x - .5)); mc.drawImage(src, 0, i, W, S, off, i, W, S); }
    var ay = a * H * .12, fy = 2 + a * 5;
    for (i = 0; i < W; i += S) { var dy = Math.sin(i / W * Math.PI * fy + t * 1.7 + ptr.y * 3) * ay; ctx.drawImage(mid, i, 0, S, H, i, dy, S, H); }
  }
  function loop() {
    if (!vis) return; t += .016; amt += (target - amt) * .12; rng.style.setProperty("--v", amt + "%"); draw(); requestAnimationFrame(loop);
  }
  rng.addEventListener("input", function () { target = +rng.value; out.textContent = rng.value + "%"; rng.style.setProperty("--v", rng.value + "%"); demoDone = true; });
  cv.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); ptr.x = (e.clientX - r.left) / r.width; ptr.y = (e.clientY - r.top) / r.height; });
  var demoDone = false;
  new IntersectionObserver(function (e) {
    var was = vis; vis = e[0].isIntersecting; if (vis && !was) { loop(); if (!demoDone) { setTimeout(function () { if (!demoDone) { target = 55; out.textContent = "55%"; rng.value = 55; } }, 900); } }
  }, { threshold: .25 }).observe(cv);
  window.addEventListener("resize", resize); (document.fonts ? document.fonts.ready : Promise.resolve()).then(resize); resize();
})();
