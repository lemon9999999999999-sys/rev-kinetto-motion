/* K.Stage: a self-running canvas that plays one preset (or a sequence of them). */
window.K = window.K || {};
K.Stage = function (canvas, o) {
  var s = this;
  s.cv = canvas; s.ctx = canvas.getContext("2d");
  s.o = Object.assign({ preset: "ring", palette: "studio", speed: 1, bg: null, title: null, hoverOnly: false, t0: 0, pointer: true, cardsW: 300, cardsH: 400 }, o || {});
  s.t = s.o.t0; s.m = { x: 0, y: 0, tx: 0, ty: 0 }; s.trans = null; s.vis = false; s.hover = false; s.raf = 0; s.last = 0; s.titleAt = 0;
  var tick = function (now) {
    s.raf = 0; if (!s.vis || (s.o.hoverOnly && !s.hover)) return;
    var dt = Math.min(.05, (now - (s.last || now)) / 1000); s.last = now; s.t += dt * s.o.speed;
    s.m.x += (s.m.tx - s.m.x) * .06; s.m.y += (s.m.ty - s.m.y) * .06;
    if (!s.o.pointer || !s.pointerOn) { s.m.tx = Math.sin(s.t * .4) * .5; s.m.ty = Math.cos(s.t * .3) * .25; }
    if (s.o.onTick) s.o.onTick(s);
    s.draw(); s.kick();
  };
  s.kick = function () { if (!s.raf) s.raf = requestAnimationFrame(tick); };
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { s.vis = e[0].isIntersecting; s.last = 0; if (s.vis) { s.draw(); s.kick(); } }, { rootMargin: "80px" }).observe(canvas);
  else s.vis = true;
  if ("ResizeObserver" in window) new ResizeObserver(function () { s.draw(); }).observe(canvas);
  if (s.o.pointer) {
    var host = canvas.parentElement;
    var mv = function (e) { var r = canvas.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; s.m.tx = ((p.clientX - r.left) / r.width - .5) * 2; s.m.ty = ((p.clientY - r.top) / r.height - .5) * 2; s.pointerOn = true; };
    host.addEventListener("pointermove", mv); host.addEventListener("pointerleave", function () { s.pointerOn = false; });
  }
  if (s.o.hoverOnly) {
    var host2 = canvas.closest(".tile") || canvas;
    host2.addEventListener("pointerenter", function () { s.hover = true; s.last = 0; s.kick(); });
    host2.addEventListener("pointerleave", function () { s.hover = false; });
  }
  s.draw();
};
K.Stage.prototype.items = function (id, alpha) {
  var n = K.COUNT[id], tex = K.set(this.o.palette, 8, this.o.cardsW, this.o.cardsH);
  return K.LAYOUT[id](this.t, n, this.m).map(function (it, i) { it.tex = tex[i % tex.length]; it.alpha = (it.alpha == null ? 1 : it.alpha) * alpha; return it; });
};
K.Stage.prototype.layer = function (id, alpha, dx, sc, u, f) {
  var ctx = this.ctx, w = f.w, h = f.h, cam = (K.PRESETS.filter(function (p) { return p.id === id; })[0] || {}).cam || 700;
  ctx.setTransform(u * sc, 0, 0, u * sc, w / 2 * (1 - sc) + dx, h / 2 * (1 - sc));
  K.drawItems(ctx, this.items(id, alpha), { cx: w / (2 * u), cy: h / (2 * u), cam: cam, slices: 9 });
};
K.Stage.prototype.setPreset = function (id, kind) {
  if (id === this.o.preset) return;
  this.trans = kind === "cut" ? null : { from: this.o.preset, kind: kind || "fade", t0: this.t, dur: .9 };
  this.o.preset = id; this.draw(); this.kick();
};
K.Stage.prototype.setTitle = function (txt) { this.o.title = txt; this.titleAt = this.t; this.draw(); };
K.Stage.prototype.draw = function () {
  var f = K.fit(this.cv), ctx = this.ctx, w = f.w, h = f.h, u = Math.min(w / 1150, h / 680), tr = this.trans;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
  if (this.o.bg) this.o.bg(ctx, w, h, this.t);
  if (tr) {
    var p = K.ease.io(K.ease.clamp((this.t - tr.t0) / tr.dur, 0, 1));
    if (p >= 1) this.trans = null;
    else if (tr.kind === "push") { this.layer(tr.from, 1, -p * w, 1, u, f); this.layer(this.o.preset, 1, (1 - p) * w, 1, u, f); }
    else if (tr.kind === "zoom") { this.layer(tr.from, 1 - p, 0, 1 + p * .7, u, f); this.layer(this.o.preset, p, 0, .6 + .4 * p, u, f); }
    else { this.layer(tr.from, 1 - p, 0, 1, u, f); this.layer(this.o.preset, p, 0, 1, u, f); }
    if (p < 1) return this.overlay(ctx, w, h);
  }
  this.layer(this.o.preset, 1, 0, 1, u, f);
  this.overlay(ctx, w, h);
};
K.Stage.prototype.overlay = function (ctx, w, h) {
  var txt = this.o.title; ctx.setTransform(1, 0, 0, 1, 0, 0); if (!txt) return;
  var size = Math.min(w * .17, h * .22), x = w / 2, a = this.t - this.titleAt;
  ctx.font = "700 " + size + "px 'Inter Tight',system-ui,sans-serif"; ctx.textBaseline = "middle";
  var total = ctx.measureText(txt).width, cx = x - total / 2;
  ctx.fillStyle = this.o.titleColor || "#fff";
  for (var i = 0; i < txt.length; i++) {
    var ch = txt[i], p = K.ease.out(K.ease.clamp(a * 1.6 - i * .07, 0, 1));
    ctx.globalAlpha = p; ctx.fillText(ch, cx, h * .5 + (1 - p) * size * .6); cx += ctx.measureText(ch).width;
  }
  ctx.globalAlpha = 1;
};
