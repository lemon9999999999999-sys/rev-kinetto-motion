/* Each preset is a layout function: (t seconds, n cards, mouse) -> items without textures. */
window.K = window.K || {};
K.LAYOUT = {
  carousel: function (t, n, m) {
    var gap = 190, out = [], sc = (t * .55) % n;
    for (var i = 0; i < n; i++) {
      var d = ((i - sc + n * 1.5) % n) - n / 2, ad = Math.abs(d);
      out.push({ x: d * gap + (d > 0 ? 70 : d < 0 ? -70 : 0) * Math.min(ad, 1), y: 0, z: ad < 1 ? -ad * 0 : ad * 40 + 80, ry: K.ease.clamp(-d, -1, 1) * 1.05, w: 250, h: 340 });
    }
    return out;
  },
  ring: function (t, n, m) {
    var R = 520, out = [], rot = t * .35 + m.x * .6;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2 + rot;
      out.push({ x: Math.sin(a) * R, y: Math.sin(a * 2 + t) * 14 - m.y * 40, z: Math.cos(a) * R + R * .85, ry: Math.PI - a, w: 230, h: 310 });
    }
    return out;
  },
  grid: function (t, n, m) {
    var cols = 5, rows = Math.ceil(n / cols), out = [];
    for (var i = 0; i < n; i++) {
      var c = i % cols, r = Math.floor(i / cols), x = (c - (cols - 1) / 2) * 250, y = (r - (rows - 1) / 2) * 330;
      var w = Math.sin(t * 1.2 + c * .8 + r * .6);
      out.push({ x: x, y: y, z: w * 90 + 140, ry: w * .35 + m.x * .4, w: 220, h: 300 });
    }
    return out;
  },
  roll: function (t, n, m) {
    var out = [], rot = t * .5 + m.x * .5;
    for (var i = 0; i < n; i++) {
      var a = i * .62 + rot, yy = ((i / n) - .5) * 520 + Math.sin(t * .6) * 20;
      out.push({ x: Math.sin(a) * 340, y: yy, z: Math.cos(a) * 340 + 300, ry: Math.PI - a, w: 190, h: 250 });
    }
    return out;
  },
  field: function (t, n, m) {
    var out = [], depth = 1900, sp = 210;
    for (var i = 0; i < n; i++) {
      var s1 = Math.sin(i * 91.7) * 43758.5453, r1 = s1 - Math.floor(s1), s2 = Math.sin(i * 12.9) * 9999, r2 = s2 - Math.floor(s2);
      var z = ((i / n) * depth - t * sp) % depth; if (z < 0) z += depth; z -= 400;
      out.push({ x: (r1 - .5) * 1500 - m.x * 120, y: (r2 - .5) * 900 - m.y * 80, z: z, ry: (r1 - .5) * 1.2 + t * .15, w: 200, h: 270, alpha: K.ease.clamp((z + 400) / 300, 0, 1) });
    }
    return out;
  },
  reveal: function (t, n, m) {
    var cols = 4, out = [], rows = Math.ceil(n / cols), cyc = 7;
    for (var i = 0; i < n; i++) {
      var c = i % cols, r = Math.floor(i / cols), ph = (t % cyc) / cyc * 1.6 - (c + r) * .09;
      var k = K.ease.io(K.ease.clamp(ph * 1.4, 0, 1)) * (1 - K.ease.io(K.ease.clamp((ph - .8) * 2.4, 0, 1)));
      out.push({ x: (c - 1.5) * 260, y: (r - (rows - 1) / 2) * 340, z: 120 - k * 120, ry: (1 - k) * 1.5 * (c % 2 ? 1 : -1) + m.x * .2, w: 230, h: 310, alpha: .05 + k * .95 });
    }
    return out;
  },
  trail: function (t, n, m) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var tt = t * .9 - i * .13;
      out.push({ x: Math.cos(tt) * 420, y: Math.sin(tt * 2) * 160 + m.y * 40, z: Math.sin(tt) * 300 + 120, ry: Math.cos(tt) * .9, w: 220, h: 300, alpha: K.ease.clamp(1 - i / n * .95, .06, 1) });
    }
    return out;
  }
};
K.COUNT = { carousel: 9, ring: 12, grid: 15, roll: 14, field: 22, reveal: 12, trail: 14 };
