/* Interactive 3D Hero Stage — Zero-dependency hardware-friendly 3D projection */
(function () {
  'use strict';
  var canvas = document.getElementById('labo3d');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 4 parametric 3D wireframe shapes: Icosahedron, Chess Rook/Crown Prism, Maths Torus, Studio Cube */
  function makeIco() {
    var t = (1 + Math.sqrt(5)) / 2;
    var pts = [
      [-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],
      [0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],
      [t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]
    ].map(function (p) {
      var l = Math.hypot(p[0], p[1], p[2]);
      return [p[0]/l, p[1]/l, p[2]/l];
    });
    var edges = [];
    for (var i = 0; i < pts.length; i++) {
      for (var j = i + 1; j < pts.length; j++) {
        var d = Math.hypot(pts[i][0]-pts[j][0], pts[i][1]-pts[j][1], pts[i][2]-pts[j][2]);
        if (d < 1.15) edges.push([i, j]);
      }
    }
    return { pts: pts, edges: edges, color: '#38f2ff', accent: '#ffb830' };
  }

  function makeChess() {
    var pts = [], edges = [];
    var rings = [
      { y: 0.95, r: 0.78 },
      { y: 0.65, r: 0.56 },
      { y: 0.15, r: 0.42 },
      { y: -0.45, r: 0.48 },
      { y: -0.75, r: 0.66 },
      { y: -0.98, r: 0.66 }
    ];
    var seg = 8;
    for (var r = 0; r < rings.length; r++) {
      for (var s = 0; s < seg; s++) {
        var a = (s / seg) * Math.PI * 2;
        var rad = rings[r].r * (r === 5 && s % 2 === 1 ? 0.82 : 1);
        pts.push([Math.cos(a) * rad, rings[r].y, Math.sin(a) * rad]);
      }
    }
    for (var r2 = 0; r2 < rings.length; r2++) {
      for (var s2 = 0; s2 < seg; s2++) {
        var idx = r2 * seg + s2;
        edges.push([idx, r2 * seg + ((s2 + 1) % seg)]);
        if (r2 < rings.length - 1) edges.push([idx, (r2 + 1) * seg + s2]);
      }
    }
    return { pts: pts, edges: edges, color: '#ffb830', accent: '#38f2ff' };
  }

  function makeTorus() {
    var pts = [], edges = [];
    var R = 0.68, r = 0.28, U = 12, V = 6;
    for (var i = 0; i < U; i++) {
      var u = (i / U) * Math.PI * 2;
      for (var j = 0; j < V; j++) {
        var v = (j / V) * Math.PI * 2;
        pts.push([
          (R + r * Math.cos(v)) * Math.cos(u),
          r * Math.sin(v) * 1.15,
          (R + r * Math.cos(v)) * Math.sin(u)
        ]);
      }
    }
    for (var i2 = 0; i2 < U; i2++) {
      for (var j2 = 0; j2 < V; j2++) {
        var idx = i2 * V + j2;
        edges.push([idx, i2 * V + ((j2 + 1) % V)]);
        edges.push([idx, ((i2 + 1) % U) * V + j2]);
      }
    }
    return { pts: pts, edges: edges, color: '#53f29a', accent: '#38f2ff' };
  }

  function makeStudioCube() {
    var pts = [], edges = [];
    var s1 = 0.72, s2 = 0.36;
    [s1, s2].forEach(function (s, k) {
      var base = k * 8;
      [-s, s].forEach(function (x) {
        [-s, s].forEach(function (y) {
          [-s, s].forEach(function (z) { pts.push([x, y, z]); });
        });
      });
      var e = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
      e.forEach(function (pair) { edges.push([base + pair[0], base + pair[1]]); });
    });
    for (var i = 0; i < 8; i++) edges.push([i, i + 8]);
    return { pts: pts, edges: edges, color: '#ff5c7c', accent: '#38f2ff' };
  }

  var shapes = {
    ico: makeIco(),
    chess: makeChess(),
    maths: makeTorus(),
    studio: makeStudioCube()
  };

  var currentKey = 'ico';
  var rotX = 0.42, rotY = 0.65, velX = 0.004, velY = 0.009;
  var dragging = false, lastX = 0, lastY = 0;
  var visible = false, raf = 0, W = 320, H = 240, dpr = 1;
  var interactedOnce = false;

  /* Orbiting background stars */
  var stars = [];
  for (var s = 0; s < 36; s++) {
    stars.push([
      (Math.random() - 0.5) * 3.4,
      (Math.random() - 0.5) * 2.6,
      (Math.random() - 0.5) * 3.0
    ]);
  }

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    W = Math.max(240, Math.round(rect.width));
    H = Math.max(180, Math.round(rect.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function project(p, cx, cy, scale) {
    var x = p[0], y = p[1], z = p[2];
    var cy1 = Math.cos(rotY), sy1 = Math.sin(rotY);
    var x1 = x * cy1 - z * sy1;
    var z1 = x * sy1 + z * cy1;
    var cx1 = Math.cos(rotX), sx1 = Math.sin(rotX);
    var y2 = y * cx1 - z1 * sx1;
    var z2 = y * sx1 + z1 * cx1;
    var fov = 3.1 / (3.1 + z2);
    return [cx + x1 * scale * fov, cy + y2 * scale * fov, z2, fov];
  }

  function draw() {
    var shape = shapes[currentKey];
    ctx.clearRect(0, 0, W, H);

    /* Subtle perspective floor grid */
    ctx.strokeStyle = 'rgba(56,242,255,0.08)';
    ctx.lineWidth = 1;
    var gy = H * 0.82;
    for (var g = -4; g <= 4; g++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + g * (W * 0.06), gy - 26);
      ctx.lineTo(W * 0.5 + g * (W * 0.16), H);
      ctx.stroke();
    }

    var cx = W * 0.5, cy = H * 0.48, scale = Math.min(W, H) * 0.34;

    /* Background floating nodes */
    for (var k = 0; k < stars.length; k++) {
      var sp = project(stars[k], cx, cy, scale);
      ctx.fillStyle = k % 3 === 0 ? 'rgba(255,184,48,0.45)' : 'rgba(56,242,255,0.35)';
      ctx.beginPath();
      ctx.arc(sp[0], sp[1], Math.max(1, 1.8 * sp[3]), 0, Math.PI * 2);
      ctx.fill();
    }

    var proj = shape.pts.map(function (p) { return project(p, cx, cy, scale); });

    /* Glowing wireframe edges */
    ctx.lineCap = 'round';
    for (var e = 0; e < shape.edges.length; e++) {
      var a = proj[shape.edges[e][0]], b = proj[shape.edges[e][1]];
      var depth = (a[2] + b[2]) * 0.5;
      var alpha = Math.max(0.18, Math.min(0.95, 0.62 - depth * 0.35));
      ctx.strokeStyle = shape.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = depth < 0 ? 2.1 : 1.1;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }

    /* Vertex nodes */
    for (var v = 0; v < proj.length; v++) {
      var pt = proj[v];
      ctx.globalAlpha = Math.max(0.25, Math.min(1, 0.78 - pt[2] * 0.3));
      ctx.fillStyle = v % 4 === 0 ? shape.accent : '#ffffff';
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], Math.max(1.8, 3.2 * pt[3]), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    if (!visible || document.hidden || reduce) { raf = 0; return; }
    if (!dragging) {
      rotY += velY;
      rotX += velX;
      velY = velY * 0.96 + 0.0085 * 0.04;
      velX = velX * 0.96 + 0.0032 * 0.04;
    }
    draw();
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (!raf && visible && !document.hidden && !reduce) raf = requestAnimationFrame(loop);
  }

  /* Pointer / touch drag */
  function down(x, y) { dragging = true; lastX = x; lastY = y; }
  function move(x, y) {
    if (!dragging) return;
    var dx = x - lastX, dy = y - lastY;
    rotY += dx * 0.012;
    rotX += dy * 0.012;
    velY = dx * 0.004;
    velX = dy * 0.004;
    lastX = x; lastY = y;
    draw();
    if (!interactedOnce) {
      interactedOnce = true;
      if (window.LABO_ADD_XP) window.LABO_ADD_XP(15, 'Artefact 3D exploré', '3D Artifact explored');
    }
  }
  function up() { dragging = false; }

  canvas.addEventListener('pointerdown', function (e) { down(e.clientX, e.clientY); });
  window.addEventListener('pointermove', function (e) { move(e.clientX, e.clientY); });
  window.addEventListener('pointerup', up);

  /* Mode switcher buttons */
  var btns = document.querySelectorAll('.stage-mode-btn[data-shape]');
  for (var b = 0; b < btns.length; b++) {
    btns[b].addEventListener('click', function () {
      var k = this.getAttribute('data-shape');
      if (!shapes[k]) return;
      currentKey = k;
      for (var j = 0; j < btns.length; j++) {
        btns[j].setAttribute('aria-pressed', btns[j] === this ? 'true' : 'false');
      }
      velY = 0.035;
      draw();
    });
  }

  /* Lazy initialize & pause off-screen */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0] && entries[0].isIntersecting;
      if (visible) { resize(); start(); }
    }, { threshold: 0.05 });
    io.observe(canvas);
  } else {
    visible = true;
    resize();
    start();
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && visible) start();
  });
  window.addEventListener('resize', resize, { passive: true });
})();
