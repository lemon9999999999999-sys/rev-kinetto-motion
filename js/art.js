/* Procedural "finished design" cards, so the demos work without any image files. */
window.K = window.K || {};
K._cache = {};
K.rr = function (c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
};
K.card = function (pal, i, w, h) {
  var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  var c = cv.getContext("2d"), a = pal[0], b = pal[1], ink = pal[2], v = i % 6, F = "'Inter Tight',system-ui,sans-serif";
  K.rr(c, 0, 0, w, h, w * .07); c.clip();
  var g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = ink; c.strokeStyle = ink;
  if (v === 0) { c.globalAlpha = .9; c.beginPath(); c.arc(w * .62, h * .38, w * .3, 0, 7); c.fillStyle = b; c.fill(); c.globalAlpha = 1; c.fillStyle = ink; c.beginPath(); c.arc(w * .38, h * .5, w * .12, 0, 7); c.fill(); }
  if (v === 1) { c.globalAlpha = .85; for (var k = 0; k < 9; k++) { c.fillStyle = k % 2 ? ink : b; c.fillRect(0, h * (.1 + k * .09), w, h * .05); } c.globalAlpha = 1; }
  if (v === 2) { c.font = "800 " + w * .95 + "px " + F; c.textAlign = "center"; c.globalAlpha = .9; c.fillText(String((i % 9) + 1), w * .5, h * .72); c.globalAlpha = 1; }
  if (v === 3) { c.lineWidth = w * .035; for (var r = 1; r < 6; r++) { c.globalAlpha = 1 - r * .13; c.beginPath(); c.arc(w * .5, h * .46, r * w * .1, 0, 7); c.stroke(); } c.globalAlpha = 1; }
  if (v === 4) { c.globalAlpha = .8; for (var n = 0; n < 4; n++) { c.fillStyle = n % 2 ? b : ink; c.beginPath(); c.ellipse(w * (.25 + n * .16), h * (.3 + (n % 2) * .3), w * .22, h * .16, n, 0, 7); c.fill(); } c.globalAlpha = 1; }
  if (v === 5) { c.globalAlpha = .75; for (var y = 0; y < 8; y++) for (var x = 0; x < 6; x++) { c.beginPath(); c.arc(w * (.12 + x * .15), h * (.1 + y * .075), w * (.015 + ((x + y) % 4) * .012), 0, 7); c.fill(); } c.globalAlpha = 1; }
  c.fillStyle = ink; c.textAlign = "left"; c.font = "600 " + w * .075 + "px " + F;
  c.fillText(["Aurora","Nordic","Halo","Pulse","Studio","Mono","Bloom","Vector","Orbit"][i % 9], w * .08, h * .92);
  c.font = "500 " + w * .05 + "px " + F; c.globalAlpha = .7; c.textAlign = "right"; c.fillText("No." + (10 + i), w * .92, h * .92); c.globalAlpha = 1;
  return cv;
};
K.set = function (name, n, w, h) {
  var key = name + n + w + h; if (K._cache[key]) return K._cache[key];
  var pal = K.PALETTES[name] || K.PALETTES.studio, out = [];
  for (var i = 0; i < n; i++) out.push(K.card(pal[i % pal.length], i, w, h));
  return (K._cache[key] = out);
};
