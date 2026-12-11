/* Tiny pseudo-3D renderer: cards are drawn as vertical slices with perspective. */
window.K = window.K || {};
K.fit = function (canvas) {
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var r = canvas.getBoundingClientRect();
  var w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  return { w: w, h: h, dpr: dpr };
};
K.ease = {
  io: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
  out: function (t) { return 1 - Math.pow(1 - t, 3); },
  clamp: function (v, a, b) { return Math.max(a, Math.min(b, v)); }
};
/* items: [{x,y,z,ry,w,h,alpha,tex}] in a world where camera looks down +z */
K.drawItems = function (ctx, items, o) {
  var cx = o.cx, cy = o.cy, f = o.cam, N = o.slices || 10;
  var list = items.map(function (it) {
    var c = Math.cos(it.ry), s = Math.sin(it.ry), hw = it.w / 2;
    it._l = { x: it.x - c * hw, z: it.z + s * hw };
    it._r = { x: it.x + c * hw, z: it.z - s * hw };
    it._d = it.z; it._c = c; return it;
  }).filter(function (it) { return it._l.z + f > 40 && it._r.z + f > 40; });
  list.sort(function (a, b) { return b._d - a._d; });
  list.forEach(function (it) {
    var sl = f / (f + it._l.z), sr = f / (f + it._r.z);
    var xl = cx + it._l.x * sl, xr = cx + it._r.x * sr;
    var back = it._c < 0, tex = it.tex, tw = tex.width, th = tex.height;
    var fade = K.ease.clamp(1 - (it._d - 500) / 1100, .2, 1) * (it.alpha == null ? 1 : it.alpha);
    if (fade <= .01 || Math.abs(xr - xl) < .5) return;
    ctx.globalAlpha = fade;
    for (var i = 0; i < N; i++) {
      var t0 = i / N, t1 = (i + 1) / N;
      var a0 = xl + (xr - xl) * t0, a1 = xl + (xr - xl) * t1;
      var s0 = sl + (sr - sl) * t0, h0 = it.h * s0;
      var y = cy + it.y * s0 - h0 / 2;
      var sx = back ? (1 - t1) * tw : t0 * tw;
      var dw = Math.abs(a1 - a0) + 1;
      ctx.drawImage(tex, sx, 0, tw / N, th, Math.min(a0, a1), y, dw, h0);
    }
    var shade = (1 - Math.abs(it._c)) * .38;
    if (shade > .02) {
      ctx.globalAlpha = fade * shade; ctx.fillStyle = "#000";
      var hl = it.h * sl / 2, hr = it.h * sr / 2, yl = cy + it.y * sl, yr = cy + it.y * sr;
      ctx.beginPath(); ctx.moveTo(xl, yl - hl); ctx.lineTo(xr, yr - hr); ctx.lineTo(xr, yr + hr); ctx.lineTo(xl, yl + hl); ctx.closePath(); ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
};
