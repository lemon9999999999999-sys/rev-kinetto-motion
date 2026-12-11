/* "Distort anything": a poster texture warped on the GPU by an Amount slider (smooth, bilinear). */
(function () {
  var cv = document.getElementById("dist-canvas"), rng = document.getElementById("dist-range"), out = document.getElementById("dist-out");
  if (!cv) return;
  var src = document.createElement("canvas"), amt = 0, target = 0, t = 0, vis = false, W = 0, H = 0, last = 0, demoDone = false;
  var ptr = { x: .5, y: .5, tx: .5, ty: .5 }, gl = null, prog, loc = {}, tex;
  cv.style.borderRadius = "clamp(22px,4vw,36px)"; cv.style.background = "#ff9a3c";

  function poster(w, h) {
    src.width = w; src.height = h; var c = src.getContext("2d"), F = "'Inter Tight',system-ui,sans-serif", m = Math.min(w, h);
    var g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#ff4f1f"); g.addColorStop(.55, "#ff9a3c"); g.addColorStop(1, "#ffe3a1");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    var cx = w - m * .27, cy = m * .27, R = m * .19;
    c.fillStyle = "#0a0a0b"; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(cx, cy, R * .6, 0, 7); c.fill();
    c.fillStyle = "#ff4f1f"; c.beginPath(); c.arc(cx, cy, R * .24, 0, 7); c.fill();
    c.fillStyle = "#fff"; for (var i = 0; i < 6; i++) c.fillRect(w * .06 + i * m * .06, m * .09, m * .035, m * .035);
    c.fillStyle = "#0a0a0b"; c.textBaseline = "alphabetic";
    var s = m * .24; c.font = "800 " + s + "px " + F;
    var wide = Math.max(c.measureText("Make it").width, c.measureText("yours.").width);
    if (wide > w * .88) { s *= w * .88 / wide; c.font = "800 " + s + "px " + F; }
    c.fillText("Make it", w * .06, h * .66 - s * .05); c.fillText("yours.", w * .06, h * .66 + s * .9);
    c.font = "600 " + m * .042 + "px " + F; c.fillText("KINETTO \u2014 MOTION STUDIO \u00b7 2026", w * .06, h * .95);
  }

  var VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  var FS = "precision highp float;varying vec2 v;uniform sampler2D tx;uniform float a,t,asp;uniform vec2 m;" +
    "void main(){vec2 u=v;float P=3.14159;" +
    "u.x+=sin(u.y*P*(2.+a*4.)+t*1.5)*.05*a*(1.+(m.x-.5));" +
    "u.y+=sin(u.x*P*(2.+a*3.)+t*1.2+m.y*3.)*.04*a;" +
    "vec2 d=(u-vec2(m.x,1.-m.y))*vec2(asp,1.);u+=(u-vec2(m.x,1.-m.y))*exp(-dot(d,d)*7.)*.12*a;" +
    "u=1.-abs(1.-abs(u));" +
    "gl_FragColor=texture2D(tx,u);}";
  function sh(type, s) { var o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); return o; }

  function initGL() {
    gl = cv.getContext("webgl", { antialias: true, alpha: false, premultipliedAlpha: false }) || cv.getContext("experimental-webgl");
    if (!gl) return false;
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(prog);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var p = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    ["tx", "a", "t", "asp", "m"].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
    tex = gl.createTexture(); return true;
  }
  function upload() {
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  function resize() {
    var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
    if (w === W && h === H) return; W = cv.width = w; H = cv.height = h; poster(W, H);
    if (gl) { upload(); gl.viewport(0, 0, W, H); } else { cv.getContext("2d").drawImage(src, 0, 0); }
  }
  function draw() {
    if (!gl) return;
    gl.uniform1i(loc.tx, 0); gl.uniform1f(loc.a, amt / 100); gl.uniform1f(loc.t, t); gl.uniform1f(loc.asp, W / H); gl.uniform2f(loc.m, ptr.x, ptr.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function loop(now) {
    if (!vis) return; var dt = Math.min(.05, (now - (last || now)) / 1000); last = now; t += dt;
    var k = 1 - Math.pow(.0009, dt); amt += (target - amt) * k; ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k;
    rng.style.setProperty("--v", amt + "%"); draw(); requestAnimationFrame(loop);
  }
  rng.addEventListener("input", function () { target = +rng.value; out.textContent = rng.value + "%"; demoDone = true; });
  cv.style.touchAction = "pan-y";
  cv.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); ptr.tx = (e.clientX - r.left) / r.width; ptr.ty = (e.clientY - r.top) / r.height; });
  cv.addEventListener("pointerleave", function () { ptr.tx = .5; ptr.ty = .5; });
  initGL();
  new IntersectionObserver(function (e) {
    var was = vis; vis = e[0].isIntersecting;
    if (vis && !was) {
      last = 0; requestAnimationFrame(loop);
      if (!demoDone) setTimeout(function () { if (!demoDone) { target = 55; out.textContent = "55%"; rng.value = 55; } }, 900);
    }
  }, { threshold: .25 }).observe(cv);
  window.addEventListener("resize", resize);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { W = 0; resize(); });
  resize();
})();
