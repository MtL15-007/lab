// Moteur 3D WebGL autonome (zéro dépendance externe) pour « Ville des Maths 3D » · Le Labo
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const STRIDE = 13; // px,py,pz, nx,ny,nz, r,g,b,a, u,v, mat

  function hexRGB(hex, mul = 1) {
    if (!hex || hex[0] !== '#') return [0.75 * mul, 0.78 * mul, 0.84 * mul];
    const n = parseInt(hex.slice(1), 16);
    return [
      Math.min(1, ((n >> 16) & 255) / 255 * mul),
      Math.min(1, ((n >> 8) & 255) / 255 * mul),
      Math.min(1, (n & 255) / 255 * mul)
    ];
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  /* ---- Maths 4x4 (column-major) ---- */
  function perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }
  function lookAt(ex, ey, ez, tx, ty, tz, ux, uy, uz) {
    let fx = tx - ex, fy = ty - ey, fz = tz - ez;
    let fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;
    let sx = fy * uz - fz * uy, sy = fz * ux - fx * uz, sz = fx * uy - fy * ux;
    let sl = Math.hypot(sx, sy, sz) || 1;
    sx /= sl; sy /= sl; sz /= sl;
    const u2x = sy * fz - sz * fy, u2y = sz * fx - sx * fz, u2z = sx * fy - sy * fx;
    return new Float32Array([
      sx, u2x, -fx, 0,
      sy, u2y, -fy, 0,
      sz, u2z, -fz, 0,
      -(sx * ex + sy * ey + sz * ez),
      -(u2x * ex + u2y * ey + u2z * ez),
      fx * ex + fy * ey + fz * ez,
      1
    ]);
  }
  function mul4(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[r] * b[c * 4] +
          a[4 + r] * b[c * 4 + 1] +
          a[8 + r] * b[c * 4 + 2] +
          a[12 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  /* ---- Constructeur de géométrie dynamique ---- */
  class MeshBuilder {
    constructor(capVerts = 4096) {
      this.data = new Float32Array(capVerts * STRIDE);
      this.count = 0;
    }
    reset() { this.count = 0; }
    ensure(addVerts) {
      const need = (this.count + addVerts) * STRIDE;
      if (need <= this.data.length) return;
      let sz = this.data.length || 4096 * STRIDE;
      while (sz < need) sz *= 2;
      const next = new Float32Array(sz);
      next.set(this.data.subarray(0, this.count * STRIDE));
      this.data = next;
    }
    v(x, y, z, nx, ny, nz, r, g, b, a, u, v, mat) {
      const o = this.count * STRIDE;
      const d = this.data;
      d[o] = x; d[o + 1] = y; d[o + 2] = z;
      d[o + 3] = nx; d[o + 4] = ny; d[o + 5] = nz;
      d[o + 6] = r; d[o + 7] = g; d[o + 8] = b; d[o + 9] = a;
      d[o + 10] = u; d[o + 11] = v; d[o + 12] = mat;
      this.count++;
    }
    tri(ax, ay, az, bx, by, bz, cx, cy, cz, col, a = 1, mat = 0) {
      this.ensure(3);
      const ux = bx - ax, uy = by - ay, uz = bz - az;
      const vx = cx - ax, vy = cy - ay, vz = cz - az;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      this.v(ax, ay, az, nx, ny, nz, col[0], col[1], col[2], a, 0, 0, mat);
      this.v(bx, by, bz, nx, ny, nz, col[0], col[1], col[2], a, 1, 0, mat);
      this.v(cx, cy, cz, nx, ny, nz, col[0], col[1], col[2], a, 0.5, 1, mat);
    }
    quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz, col, a = 1, mat = 0, u1 = 1, v1 = 1) {
      this.ensure(6);
      this.v(ax, ay, az, nx, ny, nz, col[0], col[1], col[2], a, 0, 0, mat);
      this.v(bx, by, bz, nx, ny, nz, col[0], col[1], col[2], a, u1, 0, mat);
      this.v(cx, cy, cz, nx, ny, nz, col[0], col[1], col[2], a, u1, v1, mat);
      this.v(ax, ay, az, nx, ny, nz, col[0], col[1], col[2], a, 0, 0, mat);
      this.v(cx, cy, cz, nx, ny, nz, col[0], col[1], col[2], a, u1, v1, mat);
      this.v(dx, dy, dz, nx, ny, nz, col[0], col[1], col[2], a, 0, v1, mat);
    }
    // Boîte alignée sur les axes (x0..x1, y0..y1, z0..z1)
    box(x0, y0, z0, x1, y1, z1, wallCol, roofCol, wallMat = 0, roofMat = 0, a = 1, skipBottom = true) {
      const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
      const rc = roofCol || wallCol;
      // Top (+Y)
      this.quad(x0, y1, z0, x1, y1, z0, x1, y1, z1, x0, y1, z1, 0, 1, 0, rc, a, roofMat, w, d);
      // South (+Z)
      this.quad(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, 0, 0, 1, wallCol, a, wallMat, w, h);
      // North (-Z)
      this.quad(x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0, 0, 0, -1, wallCol, a, wallMat, w, h);
      // East (+X)
      this.quad(x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1, 1, 0, 0, wallCol, a, wallMat, d, h);
      // West (-X)
      this.quad(x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0, -1, 0, 0, wallCol, a, wallMat, d, h);
      if (!skipBottom) {
        this.quad(x0, y0, z1, x1, y0, z1, x1, y0, z0, x0, y0, z0, 0, -1, 0, wallCol, a, 0, w, d);
      }
    }
    // Boîte orientée autour d'un centre (cx, cz), angle yaw (a), roll & pitch légers
    rotBox(cx, cz, yaw, lx0, ly0, lz0, lx1, ly1, lz1, col, mat = 0, alpha = 1, roll = 0, pitch = 0, pivotY = 0) {
      const ca = Math.cos(yaw), sa = Math.sin(yaw);
      const cr = Math.cos(roll), sr = Math.sin(roll);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const pt = (lx, ly, lz) => {
        const y0 = ly - pivotY;
        const py = y0 * cp - lx * sp, px = lx * cp + y0 * sp;
        const ry = py * cr - lz * sr, rz = lz * cr + py * sr;
        return [cx + px * ca - rz * sa, ry + pivotY, cz + px * sa + rz * ca];
      };
      const nr = (nx, ny, nz) => {
        const py = ny * cp - nx * sp, px = nx * cp + ny * sp;
        const ry = py * cr - nz * sr, rz = nz * cr + py * sr;
        return [px * ca - rz * sa, ry, px * sa + rz * ca];
      };
      const p000 = pt(lx0, ly0, lz0), p100 = pt(lx1, ly0, lz0), p110 = pt(lx1, ly1, lz0), p010 = pt(lx0, ly1, lz0);
      const p001 = pt(lx0, ly0, lz1), p101 = pt(lx1, ly0, lz1), p111 = pt(lx1, ly1, lz1), p011 = pt(lx0, ly1, lz1);
      const nTop = nr(0, 1, 0), nFront = nr(1, 0, 0), nBack = nr(-1, 0, 0), nRight = nr(0, 0, 1), nLeft = nr(0, 0, -1);
      const topC = [Math.min(1, col[0] * 1.07), Math.min(1, col[1] * 1.07), Math.min(1, col[2] * 1.07)];
      this.quad(...p010, ...p110, ...p111, ...p011, ...nTop, topC, alpha, mat);
      this.quad(...p100, ...p101, ...p111, ...p110, ...nFront, col, alpha, mat);
      this.quad(...p001, ...p000, ...p010, ...p011, ...nBack, col, alpha, mat);
      this.quad(...p001, ...p101, ...p111, ...p011, ...nRight, col, alpha, mat);
      this.quad(...p100, ...p000, ...p010, ...p110, ...nLeft, col, alpha, mat);
    }
    cylinder(cx, y0, y1, cz, rBot, rTop, segs, col, mat = 0, alpha = 1, capTop = true) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const mx = Math.cos((a0 + a1) / 2), mz = Math.sin((a0 + a1) / 2);
        this.quad(
          cx + c0 * rBot, y0, cz + s0 * rBot,
          cx + c1 * rBot, y0, cz + s1 * rBot,
          cx + c1 * rTop, y1, cz + s1 * rTop,
          cx + c0 * rTop, y1, cz + s0 * rTop,
          mx, 0.15, mz, col, alpha, mat
        );
        if (capTop && rTop > 0.01) {
          this.ensure(3);
          const tc = [Math.min(1, col[0] * 1.08), Math.min(1, col[1] * 1.08), Math.min(1, col[2] * 1.08)];
          this.v(cx, y1, cz, 0, 1, 0, tc[0], tc[1], tc[2], alpha, 0.5, 0.5, mat);
          this.v(cx + c0 * rTop, y1, cz + s0 * rTop, 0, 1, 0, tc[0], tc[1], tc[2], alpha, 0, 0, mat);
          this.v(cx + c1 * rTop, y1, cz + s1 * rTop, 0, 1, 0, tc[0], tc[1], tc[2], alpha, 1, 0, mat);
        }
      }
    }
    cone(cx, y0, y1, cz, r, segs, col, mat = 0, alpha = 1) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
        this.tri(
          cx + Math.cos(a0) * r, y0, cz + Math.sin(a0) * r,
          cx + Math.cos(a1) * r, y0, cz + Math.sin(a1) * r,
          cx, y1, cz, col, alpha, mat
        );
      }
    }
    dome(cx, y0, cz, rx, ry, rz, segs, rings, col, mat = 3) {
      for (let r = 0; r < rings; r++) {
        const p0 = (r / rings) * (Math.PI / 2), p1 = ((r + 1) / rings) * (Math.PI / 2);
        const yA = y0 + Math.sin(p0) * ry, yB = y0 + Math.sin(p1) * ry;
        const cA = Math.cos(p0), cB = Math.cos(p1);
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
          const x00 = cx + Math.cos(a0) * rx * cA, z00 = cz + Math.sin(a0) * rz * cA;
          const x10 = cx + Math.cos(a1) * rx * cA, z10 = cz + Math.sin(a1) * rz * cA;
          const x11 = cx + Math.cos(a1) * rx * cB, z11 = cz + Math.sin(a1) * rz * cB;
          const x01 = cx + Math.cos(a0) * rx * cB, z01 = cz + Math.sin(a0) * rz * cB;
          const nx = Math.cos((a0 + a1) / 2) * (cA + cB) * 0.5;
          const ny = Math.sin((p0 + p1) / 2);
          const nz = Math.sin((a0 + a1) / 2) * (cA + cB) * 0.5;
          this.quad(x00, yA, z00, x10, yA, z10, x11, yB, z11, x01, yB, z01, nx, ny, nz, col, 1, mat);
        }
      }
    }
    ring(cx, y, cz, rIn, rOut, segs, col, mat = 2, alpha = 0.85) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        this.quad(
          cx + c0 * rIn, y, cz + s0 * rIn,
          cx + c0 * rOut, y, cz + s0 * rOut,
          cx + c1 * rOut, y, cz + s1 * rOut,
          cx + c1 * rIn, y, cz + s1 * rIn,
          0, 1, 0, col, alpha, mat
        );
      }
    }
    disc(cx, y, cz, r, segs, col, alpha = 0.25, mat = 0) {
      this.ensure(segs * 3);
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
        this.v(cx, y, cz, 0, 1, 0, col[0], col[1], col[2], alpha, 0.5, 0.5, mat);
        this.v(cx + Math.cos(a0) * r, y, cz + Math.sin(a0) * r, 0, 1, 0, col[0], col[1], col[2], alpha, 0, 0, mat);
        this.v(cx + Math.cos(a1) * r, y, cz + Math.sin(a1) * r, 0, 1, 0, col[0], col[1], col[2], alpha, 1, 0, mat);
      }
    }
  }

  /* ---- Shaders WebGL 1 ---- */
  const SKY_VS = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main(){
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.999, 1.0);
    }`;
  const SKY_FS = `
    precision mediump float;
    varying vec2 vUv;
    uniform vec3 uZenith;
    uniform vec3 uHorizon;
    uniform float uNight;
    uniform float uDusk;
    uniform float uTime;
    uniform float uYaw;
    uniform float uAspect;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      float h = clamp((vUv.y - 0.34) / 0.66, 0.0, 1.0);
      vec3 col = mix(uHorizon, uZenith, pow(h, 0.68));
      // Halo atmosphérique doux sur l'horizon
      float hBand = exp(-abs(vUv.y - 0.38) * 14.0);
      vec3 glowHor = mix(vec3(1.0, 0.96, 0.88), vec3(1.0, 0.56, 0.28), uDusk);
      glowHor = mix(glowHor, vec3(0.18, 0.28, 0.52), uNight);
      col += glowHor * hBand * (0.20 + 0.22 * uDusk) * (1.0 - 0.55 * uNight);
      // Nuages multicouches dérivants avec liseré doré au coucher du soleil
      float skyX = vUv.x + uYaw * 0.16;
      vec2 cu = vec2(skyX * 4.8 + uTime * 0.008, vUv.y * 8.5);
      float c1 = sin(cu.x * 2.1 + sin(cu.y * 1.4)) * cos(cu.y * 2.0 - cu.x * 0.7);
      float c2 = sin(cu.x * 4.3 - uTime * 0.012 + cos(cu.y * 3.1)) * 0.45;
      float cloud = smoothstep(0.36, 0.88, c1 + c2 * 0.45) * smoothstep(0.46, 0.76, vUv.y) * (1.0 - smoothstep(0.84, 0.99, vUv.y));
      vec3 cloudBase = mix(vec3(1.0, 1.0, 1.0), vec3(1.0, 0.72, 0.48), uDusk);
      vec3 cloudRim = mix(vec3(1.0, 0.98, 0.92), vec3(1.0, 0.86, 0.52), uDusk);
      vec3 cloudCol = mix(cloudBase, cloudRim, smoothstep(0.42, 0.75, c1));
      col = mix(col, cloudCol, cloud * (1.0 - uNight * 0.86) * 0.44);
      // Étoiles scintillantes + étoile filante périodique la nuit
      if (uNight > 0.08 && vUv.y > 0.48) {
        vec2 sg = vec2(skyX * 124.0, vUv.y * 84.0);
        vec2 sc = floor(sg);
        vec2 sf = fract(sg) - 0.5;
        float st = hash(sc);
        if (st > 0.974) {
          vec2 jitter = vec2(hash(sc + 19.3), hash(sc + 47.1)) * 0.45 - 0.225;
          float dStar = length(sf - jitter);
          float dotStar = smoothstep(0.24, 0.04, dStar);
          float tw = 0.55 + 0.45 * sin(uTime * 3.2 + st * 90.0);
          vec3 sTint = mix(vec3(0.92, 0.96, 1.0), vec3(1.0, 0.92, 0.78), fract(st * 13.7));
          col += sTint * dotStar * tw * uNight * smoothstep(0.48, 0.68, vUv.y);
        }
        // Étoile filante subtile toutes les ~9 secondes
        float cyc = fract(uTime * 0.11);
        if (cyc < 0.16) {
          float p = cyc / 0.16;
          vec2 head = vec2(fract(0.24 - uYaw * 0.16 + p * 0.34), 0.86 - p * 0.16);
          vec2 dir = normalize(vec2(0.34, -0.16));
          vec2 rel = vUv - head;
          float along = dot(rel, -dir);
          float perp = abs(rel.x * dir.y - rel.y * dir.x);
          float streak = smoothstep(0.005, 0.0, perp) * smoothstep(0.11, 0.0, along) * step(0.0, along);
          col += vec3(0.95, 0.98, 1.0) * streak * (1.0 - p) * uNight * 0.9;
        }
      }
      // Soleil / Lune + couronne lumineuse
      vec2 sunPos = vec2(fract(0.72 - uYaw * 0.16), mix(0.80, 0.56, uDusk));
      float dSun = length((vUv - sunPos) * vec2(uAspect, 1.0));
      vec3 orbCol = mix(vec3(1.0, 0.96, 0.80), vec3(1.0, 0.56, 0.24), uDusk);
      orbCol = mix(orbCol, vec3(0.88, 0.94, 1.0), uNight);
      col += orbCol * smoothstep(0.22, 0.04, dSun) * (0.28 + 0.22 * uDusk) * (1.0 - 0.65 * uNight);
      col += orbCol * smoothstep(0.095, 0.016, dSun) * (0.72 - 0.22 * uNight);
      gl_FragColor = vec4(col, 1.0);
    }`;

  const GROUND_VS = `
    attribute vec3 aPos;
    attribute vec2 aUv;
    uniform mat4 uVP;
    varying vec2 vUv;
    varying vec3 vWorld;
    void main(){
      vUv = aUv;
      vWorld = aPos;
      gl_Position = uVP * vec4(aPos, 1.0);
    }`;
  const GROUND_FS = `
    precision mediump float;
    varying vec2 vUv;
    varying vec3 vWorld;
    uniform sampler2D uTex;
    uniform vec3 uCamPos;
    uniform vec3 uFogCol;
    uniform vec3 uSunCol;
    uniform vec3 uAmbCol;
    uniform float uNight;
    uniform vec3 uCarPos;
    uniform vec2 uCarDir;
    uniform float uFogStart;
    uniform float uFogEnd;
    uniform vec3 uGrass;
    uniform float uGrassAmt;
    uniform float uTurbo;
    void main(){
      vec3 tex;
      if (vUv.x >= 0.0 && vUv.x <= 1.0 && vUv.y >= 0.0 && vUv.y <= 1.0) {
        tex = texture2D(uTex, vUv).rgb;
      } else {
        // Campagne verte autour de la ville
        float wave = 0.03 * sin(vWorld.x * 0.015) * cos(vWorld.z * 0.015);
        tex = vec3(0.35 + wave, 0.62 + wave, 0.30);
      }
      // Grain discret sur l'asphalte pour la sensation de vitesse
      float roadMask = 1.0 - smoothstep(0.08, 0.22, abs(tex.r - tex.g) + abs(tex.g - tex.b));
      float grain = (sin(vWorld.x * 0.45) * cos(vWorld.z * 0.45)) * 0.018 * roadMask;
      tex += vec3(grain);
      // Saison : l'herbe devient neige, sable ou herbe dorée
      float grassMask = smoothstep(0.05, 0.17, tex.g - max(tex.r, tex.b));
      tex = mix(tex, uGrass * (0.72 + 0.55 * tex.g), grassMask * uGrassAmt);
      vec3 light = uAmbCol + uSunCol * 0.66;
      // Double faisceau de phares réaliste sur l'asphalte la nuit
      vec2 toP = vWorld.xz - uCarPos.xz;
      float fwd = dot(toP, uCarDir);
      float side = toP.x * (-uCarDir.y) + toP.y * uCarDir.x;
      if (uNight > 0.05 && fwd > 6.0 && fwd < 360.0) {
        float coneW = 11.0 + fwd * 0.26;
        float nearFade = smoothstep(8.0, 32.0, fwd);
        float farFade = smoothstep(310.0, 38.0, fwd);
        float bL = smoothstep(coneW, coneW * 0.16, abs(side - 8.5));
        float bR = smoothstep(coneW, coneW * 0.16, abs(side + 8.5));
        float beam = clamp((bL + bR) * 0.72, 0.0, 1.15) * farFade * nearFade;
        light += vec3(1.0, 0.95, 0.76) * beam * uNight * 0.82;
      }
      // Reflet cyan/émeraude sous la voiture pendant le Turbo
      if (uTurbo > 0.05) {
        float dCar = length(toP);
        float glow = smoothstep(42.0, 6.0, dCar) * uTurbo;
        light += vec3(0.18, 0.85, 1.0) * glow * 0.42;
      }
      vec3 col = tex * light;
      float dist = length(vWorld - uCamPos);
      float fog = clamp((dist - uFogStart) / (uFogEnd - uFogStart), 0.0, 1.0);
      col = mix(col, uFogCol, fog * fog);
      gl_FragColor = vec4(col, 1.0);
    }`;

  const WORLD_VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec4 aCol;
    attribute vec2 aUv;
    attribute float aMat;
    uniform mat4 uVP;
    varying vec3 vWorld;
    varying vec3 vNorm;
    varying vec4 vCol;
    varying vec2 vUv;
    varying float vMat;
    void main(){
      vWorld = aPos;
      vNorm = aNorm;
      vCol = aCol;
      vUv = aUv;
      vMat = aMat;
      gl_Position = uVP * vec4(aPos, 1.0);
    }`;
  const WORLD_FS = `
    precision mediump float;
    varying vec3 vWorld;
    varying vec3 vNorm;
    varying vec4 vCol;
    varying vec2 vUv;
    varying float vMat;
    uniform vec3 uCamPos;
    uniform vec3 uSunDir;
    uniform vec3 uSunCol;
    uniform vec3 uAmbCol;
    uniform vec3 uFogCol;
    uniform float uNight;
    uniform float uDusk;
    uniform vec3 uCarPos;
    uniform vec2 uCarDir;
    uniform float uFogStart;
    uniform float uFogEnd;
    uniform vec3 uFoliage;
    uniform float uFolAmt;
    uniform vec3 uBlossom;
    uniform float uBlossomAmt;
    uniform float uSnow;

    float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

    void main(){
      vec3 N = normalize(vNorm);
      vec3 base = vCol.rgb;
      float alpha = vCol.a;
      vec3 col;

      // Saison : feuillage des arbres (mat 4)
      if (vMat > 3.5) {
        float h = hash2(floor(vWorld.xz / 37.0));
        vec3 fol = uFoliage * (0.78 + 0.5 * h) * (0.75 + 0.6 * base.g);
        base = mix(base, fol, uFolAmt);
        if (h > 0.55) base = mix(base, uBlossom * (0.85 + 0.3 * base.g), uBlossomAmt);
      }
      // Neige posée sur le dessus des toits et des arbres en hiver
      if (uSnow > 0.0 && vWorld.y > 5.0 && (vMat < 1.5 || vMat > 3.5) && (vMat < 2.5 || vMat > 3.5)) {
        base = mix(base, vec3(0.94, 0.96, 1.0), uSnow * smoothstep(0.55, 0.92, normalize(vNorm).y));
      }

      if (vMat > 1.5 && vMat < 2.5) {
        // Matériau émissif (phares, feux stop, balises GPS, lampadaires)
        col = base * (1.08 + 0.42 * uNight + 0.16 * uDusk);
      } else {
        float ndl = max(dot(N, uSunDir), 0.0);
        float hemi = N.y * 0.5 + 0.5;
        vec3 amb = mix(uAmbCol * 0.70, uAmbCol * 1.15, hemi);
        // Occlusion ambiante architecturale douce au pied des immeubles (ancrage au sol)
        float baseAO = mix(0.80, 1.0, smoothstep(0.0, 22.0, vWorld.y));
        vec3 lit = (amb + uSunCol * ndl) * (vMat > 0.5 && vMat < 1.5 ? baseAO : 1.0);

        // Fenêtres procédurales variées (jour / coucher / nuit) sur façades (mat == 1)
        float winGlow = 0.0;
        vec3 winTint = vec3(1.0, 0.86, 0.50);
        if (vMat > 0.5 && vMat < 1.5 && vUv.y > 7.0) {
          vec2 cell = vec2(vUv.x / 18.0, (vUv.y - 6.0) / 16.0);
          vec2 f = fract(cell);
          vec2 id = floor(cell);
          float inWin = step(0.20, f.x) * step(f.x, 0.80) * step(0.22, f.y) * step(f.y, 0.80);
          if (inWin > 0.5) {
            float seed = hash2(id + floor(vWorld.xz * 0.03));
            // Reflet ciel + meneau horizontal discret
            vec3 dayGlass = mix(vec3(0.28, 0.44, 0.64), vec3(0.58, 0.78, 0.95), f.y);
            dayGlass = mix(dayGlass, vec3(0.95, 0.68, 0.46), uDusk * 0.42 * f.y);
            float mullion = step(0.48, f.y) * step(f.y, 0.53);
            base = mix(base, mix(dayGlass, base * 0.65, mullion * 0.45), 0.80);
            float litAmt = max(uNight, uDusk * 0.55);
            if (litAmt > 0.08 && seed > 0.34) {
              winGlow = litAmt * (0.72 + 0.28 * seed);
              // Alternance de fenêtres ambre chaleureux et bureaux blanc-bleuté
              winTint = seed > 0.78 ? vec3(0.76, 0.92, 1.0) : vec3(1.0, 0.84, 0.46);
            }
          }
        }

        // Phares sur façades proches la nuit
        if (uNight > 0.05 && vWorld.y < 65.0) {
          vec2 toP = vWorld.xz - uCarPos.xz;
          float fwd = dot(toP, uCarDir);
          float lat = abs(toP.x * (-uCarDir.y) + toP.y * uCarDir.x);
          if (fwd > 6.0 && fwd < 250.0) {
            float coneW = 18.0 + fwd * 0.35;
            float beam = smoothstep(coneW, coneW * 0.2, lat) * smoothstep(250.0, 25.0, fwd);
            lit += vec3(0.95, 0.88, 0.68) * beam * uNight * 0.68;
          }
        }

        col = base * lit;

        // Reflet spéculaire + liseré Fresnel sur carrosserie / verre / panneaux solaires (mat == 3)
        if (vMat > 2.5 && vMat < 3.5) {
          vec3 V = normalize(uCamPos - vWorld);
          vec3 H = normalize(uSunDir + V);
          float spec = pow(max(dot(N, H), 0.0), 32.0);
          float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
          col += uSunCol * spec * 0.55 + mix(uFogCol, vec3(0.85, 0.95, 1.0), 0.5) * fres * 0.22;
        }
        if (winGlow > 0.0) {
          col = mix(col, winTint, winGlow * 0.90);
        }
      }

      float dist = length(vWorld - uCamPos);
      float fog = clamp((dist - uFogStart) / (uFogEnd - uFogStart), 0.0, 1.0);
      col = mix(col, uFogCol, fog * fog);
      gl_FragColor = vec4(col, alpha);
    }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }
  function linkProg(gl, vsSrc, fsSrc) {
    const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error('Program error:', gl.getProgramInfoLog(p));
      return null;
    }
    return p;
  }

  /* ---- Construction d'un véhicule 3D ---- */
  function addVehicle3D(mb, type, x, z, a, colHex, opts = {}) {
    const col = hexRGB(colHex, 1);
    const dark = [0.11, 0.14, 0.22];
    const glass = [0.16, 0.25, 0.39];
    const wheel = [0.09, 0.10, 0.13];
    const rim = [0.76, 0.80, 0.86];
    const roll = opts.roll || 0;
    const pitch = opts.pitch || 0;
    const brake = !!opts.brake;
    const rev = !!opts.rev;
    const night = !!opts.night;
    const turbo = !!opts.turbo;
    const hlCol = night ? [1.0, 0.98, 0.84] : [0.98, 0.95, 0.80];
    const blCol = brake ? [1.0, 0.14, 0.14] : [0.58, 0.08, 0.12];
    const hlMat = night ? 2 : 0;
    const blMat = brake ? 2 : 0;

    if (type === 'bus') {
      const hL = 41, hW = 15;
      // Double ombre douce au sol
      mb.rotBox(x, z, a, -hL - 4, 0.2, -hW - 4, hL + 4, 0.45, hW + 4, [0.05, 0.07, 0.12], 0, 0.18);
      mb.rotBox(x, z, a, -hL - 1, 0.35, -hW - 1, hL + 1, 0.65, hW + 1, [0.05, 0.07, 0.12], 0, 0.30);
      // Bas de caisse + carrosserie
      mb.rotBox(x, z, a, -hL, 5, -hW, hL, 14, hW, col, 3, 1, roll, pitch);
      mb.rotBox(x, z, a, -hL + 1, 14, -hW + 0.5, hL - 1, 27, hW - 0.5, [0.95, 0.97, 1.0], 3, 1, roll, pitch);
      // Bande vitrée continue + girouette lumineuse avant
      mb.rotBox(x, z, a, -hL + 4, 15, -hW - 0.3, hL - 3, 24, hW + 0.3, glass, 3, 1, roll, pitch);
      mb.rotBox(x, z, a, hL - 2, 13, -hW + 2, hL + 0.5, 25, hW - 2, glass, 3, 1, roll, pitch);
      mb.rotBox(x, z, a, hL - 0.4, 24.4, -hW + 4, hL + 0.8, 26.8, hW - 4, [1.0, 0.78, 0.20], 2, 1, roll, pitch);
      // Toit + clims + rétroviseurs
      mb.rotBox(x, z, a, -hL + 2, 27, -hW + 1, hL - 2, 29, hW - 1, col, 0, 1, roll, pitch);
      mb.rotBox(x, z, a, -16, 29, -8, 6, 31.5, 8, [0.85, 0.88, 0.92], 0, 1, roll, pitch);
      for (const wz of [-hW - 2.2, hW + 0.4]) {
        mb.rotBox(x, z, a, hL - 4, 15.5, wz, hL - 1.5, 19.5, wz + 1.8, dark, 0, 1, roll, pitch);
      }
      // 4 roues
      for (const wx of [-24, 24]) {
        for (const wz of [-hW - 0.5, hW - 2.5]) {
          mb.rotBox(x, z, a, wx - 6, 0.5, wz, wx + 6, 9, wz + 3, wheel, 0, 1);
          mb.rotBox(x, z, a, wx - 3, 3, wz - 0.2, wx + 3, 6.5, wz + 3.2, rim, 0, 1);
        }
      }
      // Phares & feux + turbo
      for (const wz of [-hW + 3, hW - 7]) {
        mb.rotBox(x, z, a, hL - 0.5, 7, wz, hL + 1.2, 11, wz + 4, hlCol, hlMat, 1, roll, pitch);
        mb.rotBox(x, z, a, -hL - 1.2, 7, wz, -hL + 0.5, 11, wz + 4, blCol, blMat, 1, roll, pitch);
      }
      if (turbo) {
        for (const wz of [-6, 3]) mb.rotBox(x, z, a, -hL - 5.5, 5.2, wz, -hL - 0.6, 8.2, wz + 3, [0.22, 0.94, 1.0], 2, 0.92, roll, pitch);
      }
      return;
    }

    if (type === 'labo') {
      const hL = 29, hW = 13;
      mb.rotBox(x, z, a, -hL - 4, 0.2, -hW - 4, hL + 4, 0.45, hW + 4, [0.05, 0.07, 0.12], 0, 0.18);
      mb.rotBox(x, z, a, -hL - 1, 0.35, -hW - 1, hL + 1, 0.65, hW + 1, [0.05, 0.07, 0.12], 0, 0.30);
      // Bas de caisse + carrosserie blanche scientifique
      mb.rotBox(x, z, a, -hL, 4.5, -hW, hL, 11, hW, col, 3, 1, roll, pitch);
      mb.rotBox(x, z, a, -hL + 1, 11, -hW + 0.5, hL - 4, 22, hW - 0.5, [0.95, 0.97, 1.0], 3, 1, roll, pitch);
      // Bande labo émeraude + barre LED avant DRL + pare-brise
      mb.rotBox(x, z, a, -hL + 2, 11.5, -hW - 0.25, hL - 5, 14.2, hW + 0.25, [0.10, 0.82, 0.68], 2, 1, roll, pitch);
      mb.rotBox(x, z, a, hL - 0.2, 10.6, -hW + 2.2, hL + 0.9, 11.8, hW - 2.2, [0.24, 0.96, 0.92], 2, 1, roll, pitch);
      mb.rotBox(x, z, a, hL - 6, 12, -hW + 1.8, hL - 2.5, 20.5, hW - 1.8, glass, 3, 1, roll, pitch);
      mb.rotBox(x, z, a, 2, 14.5, -hW - 0.2, hL - 6, 20, hW + 0.2, glass, 3, 1, roll, pitch);
      // Rétroviseurs latéraux
      for (const wz of [-hW - 2.0, hW + 0.2]) {
        mb.rotBox(x, z, a, hL - 9, 13.0, wz, hL - 6.5, 15.6, wz + 1.8, dark, 0, 1, roll, pitch);
      }
      // Capteur LiDAR rotatif + gyrophare scientifique sur le toit
      mb.rotBox(x, z, a, -6, 22, -7.5, 6, 24.4, 7.5, [0.22, 0.92, 0.85], 2, 1, roll, pitch);
      mb.rotBox(x, z, a, -20, 22, -5.5, -10, 25.2, 5.5, [0.58, 0.45, 0.96], 2, 1, roll, pitch);
      mb.rotBox(x, z, a, 7, 22, -3.2, 13.5, 25.4, 3.2, [0.15, 0.20, 0.30], 3, 1, roll, pitch);
      mb.rotBox(x, z, a, 7.6, 23.4, -3.5, 12.9, 24.4, 3.5, [0.24, 0.96, 0.92], 2, 1, roll, pitch);
      // 4 roues
      for (const wx of [-17, 17]) {
        for (const wz of [-hW - 0.5, hW - 2.4]) {
          mb.rotBox(x, z, a, wx - 5, 0.5, wz, wx + 5, 8.2, wz + 2.9, wheel, 0, 1);
          mb.rotBox(x, z, a, wx - 2.5, 2.6, wz - 0.2, wx + 2.5, 6.0, wz + 3.1, rim, 0, 1);
        }
      }
      for (const wz of [-hW + 2, hW - 5.8]) {
        mb.rotBox(x, z, a, hL - 0.5, 6.5, wz, hL + 1.1, 10, wz + 3.8, hlCol, hlMat, 1, roll, pitch);
        mb.rotBox(x, z, a, -hL - 1.1, 6.5, wz, -hL + 0.5, 10, wz + 3.8, blCol, blMat, 1, roll, pitch);
      }
      if (rev) {
        mb.rotBox(x, z, a, -hL - 1.2, 7.2, -3, -hL + 0.2, 9.6, 3, [1, 1, 1], 2, 1, roll, pitch);
      }
      if (turbo) {
        for (const wz of [-5.5, 2.5]) mb.rotBox(x, z, a, -hL - 6.0, 5.0, wz, -hL - 0.6, 8.0, wz + 3.0, [0.20, 0.96, 1.0], 2, 0.94, roll, pitch);
      }
      return;
    }

    // Taxi ou Voiture électrique
    const isEv = type === 'ev';
    const hL = isEv ? 22 : 24, hW = isEv ? 11.5 : 12;
    // Double ombre douce au sol (contact + pénombre)
    mb.rotBox(x, z, a, -hL - 4, 0.2, -hW - 4, hL + 4, 0.42, hW + 4, [0.05, 0.07, 0.12], 0, 0.17);
    mb.rotBox(x, z, a, -hL - 1.2, 0.35, -hW - 1.2, hL + 1.2, 0.62, hW + 1.2, [0.05, 0.07, 0.12], 0, 0.31);
    // Pare-chocs / châssis sombre + calandre avant
    mb.rotBox(x, z, a, -hL - 0.6, 3.5, -hW, hL + 0.8, 6.5, hW, dark, 0, 1, roll, pitch);
    mb.rotBox(x, z, a, hL + 0.2, 6.4, -hW + 4.4, hL + 1.0, 9.6, hW - 4.4, [0.16, 0.20, 0.28], 3, 1, roll, pitch);
    // Carrosserie principale + capot profilé + léger aileron arrière
    mb.rotBox(x, z, a, -hL, 6.5, -hW, hL, 12.5, hW, col, 3, 1, roll, pitch);
    mb.rotBox(x, z, a, -hL + 0.4, 12.5, -hW + 1.4, -hL + 3.4, 14.3, hW - 1.4, dark, 3, 1, roll, pitch);
    // Habitacle / toit
    const cabCol = isEv ? [0.14, 0.19, 0.28] : hexRGB(colHex, 1.12);
    mb.rotBox(x, z, a, -hL * 0.56, 12.5, -hW + 1.8, hL * 0.35, 19.5, hW - 1.8, cabCol, 3, 1, roll, pitch);
    // Pare-brise & vitres + rétroviseurs
    mb.rotBox(x, z, a, -hL * 0.45, 13.2, -hW + 1.3, hL * 0.30, 18.6, hW - 1.3, glass, 3, 1, roll, pitch);
    mb.rotBox(x, z, a, -hL * 0.58, 13.2, -hW + 2.5, hL * 0.39, 18.4, hW - 2.5, glass, 3, 1, roll, pitch);
    for (const wz of [-hW - 1.8, hW + 0.1]) {
      mb.rotBox(x, z, a, hL * 0.24, 12.6, wz, hL * 0.36, 14.8, wz + 1.7, col, 3, 1, roll, pitch);
    }
    // Détails distinctifs
    if (type === 'taxi') {
      mb.rotBox(x, z, a, -4.5, 19.5, -4.8, 4.5, 22.8, 4.8, [1.0, 0.94, 0.52], 2, 1, roll, pitch);
    } else if (isEv) {
      mb.rotBox(x, z, a, -hL * 0.42, 19.5, -2.5, hL * 0.26, 20.8, 2.5, [0.22, 0.96, 0.86], 2, 1, roll, pitch);
      // Barre lumineuse LED avant & arrière (signature EV moderne)
      mb.rotBox(x, z, a, hL + 0.1, 9.8, -hW + 2.0, hL + 1.0, 11.0, hW - 2.0, [0.35, 0.98, 0.95], 2, 1, roll, pitch);
      mb.rotBox(x, z, a, -hL - 1.0, 9.8, -hW + 2.0, -hL - 0.1, 11.0, hW - 2.0, brake ? [1.0, 0.18, 0.18] : [0.85, 0.16, 0.22], 2, 1, roll, pitch);
    }
    // 4 roues avec jantes métalliques
    for (const wx of [-hL * 0.58, hL * 0.56]) {
      for (const wz of [-hW - 0.6, hW - 2.2]) {
        mb.rotBox(x, z, a, wx - 4.5, 0.5, wz, wx + 4.5, 7.5, wz + 2.8, wheel, 0, 1);
        mb.rotBox(x, z, a, wx - 2.2, 2.3, wz - 0.2, wx + 2.2, 5.5, wz + 3.0, rim, 3, 1);
      }
    }
    // Phares avant & feux stop / recul
    for (const wz of [-hW + 1.6, hW - 5.2]) {
      mb.rotBox(x, z, a, hL - 0.4, 7.5, wz, hL + 1.0, 10.6, wz + 3.6, hlCol, hlMat, 1, roll, pitch);
      mb.rotBox(x, z, a, -hL - 1.0, 7.5, wz, -hL + 0.4, 10.6, wz + 3.6, blCol, blMat, 1, roll, pitch);
    }
    if (rev) {
      mb.rotBox(x, z, a, -hL - 1.1, 7.8, -3, -hL + 0.2, 10.2, 3, [1, 1, 1], 2, 1, roll, pitch);
    }
    if (turbo) {
      for (const wz of [-4.8, 2.2]) {
        mb.rotBox(x, z, a, -hL - 5.8, 4.8, wz, -hL - 0.6, 7.4, wz + 2.6, [0.22, 0.94, 1.0], 2, 0.94, roll, pitch);
      }
    }
  }

  /* ---- Construction de la ville 3D statique ---- */
  const night0 = () => 0;
  // Petit hasard déterministe par objet (même ville à chaque partie)
  function hseed(x, y, k) {
    let h = (Math.floor(x * 7.31) * 73856093) ^ (Math.floor(y * 3.17) * 19349663) ^ (k * 83492791);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const SIGNS = [[0.98, 0.36, 0.30], [0.10, 0.76, 0.65], [1.0, 0.72, 0.10], [0.27, 0.62, 1.0], [0.95, 0.40, 0.62], [0.62, 0.42, 1.0], [0.98, 0.55, 0.22]];

  function buildStaticCity(mb, world) {
    const { buildings, trees, lamps, statics } = world;
    const props = world.props || [];
    const shadowCol = [0.06, 0.08, 0.14];

    // 1. Bâtiments + monuments emblématiques
    for (const b of buildings) {
      const H = Math.max(16, b.ht * 1.15);
      const baseCol = hexRGB(b.col, 0.92);
      const roofCol = hexRGB(b.col, 1.04);
      const trimCol = hexRGB(b.col, 0.72);
      const isWindowed = b.ht > 26 && b.roof !== 'tower' && b.roof !== 'stadium' && b.roof !== 'awning';

      // Ombre au pied du bâtiment
      mb.quad(b.x - 4, 0.22, b.y - 4, b.x + b.w + 8, 0.22, b.y - 4, b.x + b.w + 8, 0.22, b.y + b.h + 8, b.x - 4, 0.22, b.y + b.h + 8, 0, 1, 0, shadowCol, 0.26, 0);

      if (b.roof === 'pitched') {
        // Maison des Jardins : murs clairs, toit à deux pentes en tuiles, porte et fenêtres
        const Hh = Math.max(16, b.ht * 1.0);
        mb.box(b.x, 0, b.y, b.x + b.w, Hh, b.y + b.h, baseCol, baseCol, 0, 0);
        const rc = hexRGB(b.rc || '#c0563a', 1), rcD = hexRGB(b.rc || '#c0563a', 0.82), o = 4;
        const R = Math.min(b.w, b.h) * 0.34, cx = b.x + b.w / 2, cz = b.y + b.h / 2;
        if (!b.rot) {
          const x0 = b.x - o, x1 = b.x + b.w + o, z0 = b.y - o, z1 = b.y + b.h + o;
          mb.quad(x0, Hh, z0, x1, Hh, z0, x1, Hh + R, cz, x0, Hh + R, cz, 0, 0.72, -0.69, rc, 1, 0);
          mb.quad(x0, Hh, z1, x1, Hh, z1, x1, Hh + R, cz, x0, Hh + R, cz, 0, 0.72, 0.69, rcD, 1, 0);
          mb.tri(b.x, Hh, b.y, b.x, Hh, b.y + b.h, b.x, Hh + R, cz, baseCol, 1, 0);
          mb.tri(b.x + b.w, Hh, b.y, b.x + b.w, Hh, b.y + b.h, b.x + b.w, Hh + R, cz, baseCol, 1, 0);
        } else {
          const x0 = b.x - o, x1 = b.x + b.w + o, z0 = b.y - o, z1 = b.y + b.h + o;
          mb.quad(x0, Hh, z0, x0, Hh, z1, cx, Hh + R, z1, cx, Hh + R, z0, -0.69, 0.72, 0, rc, 1, 0);
          mb.quad(x1, Hh, z0, x1, Hh, z1, cx, Hh + R, z1, cx, Hh + R, z0, 0.69, 0.72, 0, rcD, 1, 0);
          mb.tri(b.x, Hh, b.y, b.x + b.w, Hh, b.y, cx, Hh + R, b.y, baseCol, 1, 0);
          mb.tri(b.x, Hh, b.y + b.h, b.x + b.w, Hh, b.y + b.h, cx, Hh + R, b.y + b.h, baseCol, 1, 0);
        }
        // cheminée en briques et perron
        {
          const chx = b.rot ? (hseed(b.x, b.y, 3) < 0.5 ? cx - R * 0.55 : cx + R * 0.55) : b.x + b.w * (0.25 + 0.5 * hseed(b.x, b.y, 3));
          const chz = b.rot ? b.y + b.h * 0.3 : cz - R * 0.5;
          mb.box(chx - 3, Hh + R * 0.35, chz - 3, chx + 3, Hh + R + 5, chz + 3, [0.70, 0.40, 0.30], [0.35, 0.30, 0.28]);
        }
        mb.box(cx - 9, 0, b.y + b.h, cx + 9, 1.6, b.y + b.h + 5, [0.80, 0.78, 0.74], [0.86, 0.84, 0.80]);
        // porte et fenêtres sur la façade sud
        mb.box(cx - 5, 0, b.y + b.h, cx + 5, 13, b.y + b.h + 0.8, [0.42, 0.28, 0.18], [0.42, 0.28, 0.18]);
        for (const wx of [b.x + b.w * 0.22, b.x + b.w * 0.78]) mb.box(wx - 5, 8, b.y + b.h, wx + 5, 15, b.y + b.h + 0.6, [0.62, 0.80, 0.94], [0.62, 0.80, 0.94], night0(), 0);
        continue;
      }
      if (b.roof === 'container') {
        mb.box(b.x, 0, b.y, b.x + b.w, H, b.y + b.h, baseCol, roofCol, 0, 0);
        for (let rx = b.x + 6; rx < b.x + b.w - 3; rx += 9) {
          mb.box(rx, 1, b.y - 0.6, rx + 1.6, H - 1, b.y + b.h + 0.6, trimCol, trimCol, 0, 0);
        }
        continue;
      }
      if (b.roof === 'tower') {
        // Tour de la radio : base + flèche rayée rouge et blanc + balise clignotante
        const cx = b.x + b.w / 2, cz = b.y + b.h / 2;
        mb.box(b.x, 0, b.y, b.x + b.w, 34, b.y + b.h, [0.88, 0.90, 0.93], [0.76, 0.80, 0.85], 0, 0);
        const segs = 7, segH = (H - 34) / segs;
        for (let s = 0; s < segs; s++) {
          const r0 = 20 * (1 - s * 0.11), r1 = 20 * (1 - (s + 1) * 0.11);
          const c = s % 2 === 0 ? [0.90, 0.25, 0.22] : [0.97, 0.97, 0.99];
          mb.cylinder(cx, 34 + s * segH, 34 + (s + 1) * segH, cz, r0, r1, 8, c, 0);
        }
        mb.cylinder(cx, H, H + 34, cz, 3, 1, 6, [0.85, 0.88, 0.92], 0);
        mb.cylinder(cx, H + 34, H + 42, cz, 4.5, 4.5, 8, [1.0, 0.22, 0.20], 2);
        continue;
      }

      if (b.roof === 'stadium') {
        // Stade 3D avec gradins et projecteurs
        const cx = b.x + b.w / 2, cz = b.y + b.h / 2, T = 26;
        mb.box(b.x, 0, b.y, b.x + b.w, H + 12, b.y + T, [0.76, 0.79, 0.85], [0.84, 0.87, 0.92]);
        mb.box(b.x, 0, b.y + b.h - T, b.x + b.w, H + 12, b.y + b.h, [0.76, 0.79, 0.85], [0.84, 0.87, 0.92]);
        mb.box(b.x, 0, b.y + T, b.x + T, H + 12, b.y + b.h - T, [0.72, 0.76, 0.82], [0.84, 0.87, 0.92]);
        mb.box(b.x + b.w - T, 0, b.y + T, b.x + b.w, H + 12, b.y + b.h - T, [0.72, 0.76, 0.82], [0.84, 0.87, 0.92]);
        // Pelouse verte lumineuse au centre
        mb.quad(b.x + T, 2, b.y + T, b.x + b.w - T, 2, b.y + T, b.x + b.w - T, 2, b.y + b.h - T, b.x + T, 2, b.y + b.h - T, 0, 1, 0, [0.24, 0.68, 0.32], 1, 0);
        // 4 pylônes de projecteurs
        for (const [px, pz] of [[b.x + 12, b.y + 12], [b.x + b.w - 12, b.y + 12], [b.x + 12, b.y + b.h - 12], [b.x + b.w - 12, b.y + b.h - 12]]) {
          mb.cylinder(px, H + 12, H + 54, pz, 3, 2, 6, [0.35, 0.38, 0.45], 0);
          mb.box(px - 8, H + 52, pz - 4, px + 8, H + 60, pz + 4, [1.0, 0.97, 0.86], [1.0, 0.97, 0.86], 2, 2);
        }
        continue;
      }

      // Volume principal : rez-de-chaussée vitré avec auvent et enseignes, étages à fenêtres, bandeaux
      const shop = isWindowed && (!b.roof || b.roof === 'spire');
      if (shop) {
        const G = 13, sg = SIGNS[Math.floor(hseed(b.x, b.y, 1) * SIGNS.length)];
        const pil = hexRGB(b.col, 0.62);
        mb.box(b.x + 1.4, 0, b.y + 1.4, b.x + b.w - 1.4, G, b.y + b.h - 1.4, [0.15, 0.21, 0.29], [0.15, 0.21, 0.29], 3, 0);
        const nPx = Math.max(2, Math.round(b.w / 34)), nPz = Math.max(2, Math.round(b.h / 34));
        for (let k = 0; k <= nPx; k++) {
          const px = b.x + (b.w - 3) * k / nPx;
          mb.box(px, 0, b.y, px + 3, G, b.y + 2.2, pil, pil);
          mb.box(px, 0, b.y + b.h - 2.2, px + 3, G, b.y + b.h, pil, pil);
        }
        for (let k = 1; k < nPz; k++) {
          const pz = b.y + (b.h - 3) * k / nPz;
          mb.box(b.x, 0, pz, b.x + 2.2, G, pz + 3, pil, pil);
          mb.box(b.x + b.w - 2.2, 0, pz, b.x + b.w, G, pz + 3, pil, pil);
        }
        // auvent continu + bandeau d'enseigne lumineux
        mb.box(b.x - 4, G, b.y - 4, b.x + b.w + 4, G + 1.8, b.y + b.h + 4, [0.86, 0.87, 0.89], [0.78, 0.80, 0.83]);
        mb.box(b.x - 4.2, G - 3.4, b.y - 4.2, b.x + b.w + 4.2, G, b.y - 3.4, sg, sg, 2, 2);
        mb.box(b.x - 4.2, G - 3.4, b.y + b.h + 3.4, b.x + b.w + 4.2, G, b.y + b.h + 4.2, sg, sg, 2, 2);
        mb.box(b.x, G + 1.8, b.y, b.x + b.w, H, b.y + b.h, baseCol, roofCol, 1, 0);
        // bandeaux d'étage sur les tours
        if (H > 90) {
          const bc = hexRGB(b.col, 1.12);
          for (let y = G + 46; y < H - 20; y += 48) mb.box(b.x - 0.9, y, b.y - 0.9, b.x + b.w + 0.9, y + 1.8, b.y + b.h + 0.9, bc, bc);
        }
      } else {
        mb.box(b.x, 0, b.y, b.x + b.w, H, b.y + b.h, baseCol, roofCol, isWindowed ? 1 : 0, 0);
      }
      // Corniche / parapet sur le toit + liseré d'identité de quartier
      const accCol = b.accent ? hexRGB(b.accent, 0.92) : trimCol;
      mb.box(b.x - 1.5, H, b.y - 1.5, b.x + b.w + 1.5, H + 3.5, b.y + 3, trimCol, trimCol);
      mb.box(b.x - 1.5, H, b.y + b.h - 3, b.x + b.w + 1.5, H + 3.5, b.y + b.h + 1.5, trimCol, trimCol);
      mb.box(b.x - 1.5, H, b.y + 3, b.x + 3, H + 3.5, b.y + b.h - 3, trimCol, trimCol);
      mb.box(b.x + b.w - 3, H, b.y + 3, b.x + b.w + 1.5, H + 3.5, b.y + b.h - 3, trimCol, trimCol);
      if (b.accent && isWindowed) {
        mb.box(b.x - 1.8, H + 3.5, b.y - 1.8, b.x + b.w + 1.8, H + 5.2, b.y + 0.8, accCol, accCol, 2, 2);
        mb.box(b.x - 1.8, H + 3.5, b.y + b.h - 0.8, b.x + b.w + 1.8, H + 5.2, b.y + b.h + 1.8, accCol, accCol, 2, 2);
        mb.box(b.x - 1.8, H + 3.5, b.y + 0.8, b.x + 0.8, H + 5.2, b.y + b.h - 0.8, accCol, accCol, 2, 2);
        mb.box(b.x + b.w - 0.8, H + 3.5, b.y + 0.8, b.x + b.w + 1.8, H + 5.2, b.y + b.h - 0.8, accCol, accCol, 2, 2);
      }

      const cx = b.x + b.w / 2, cz = b.y + b.h / 2;
      switch (b.roof) {
        case 'dome': {
          // Hôtel de ville : coupole turquoise + drapeau
          const dr = Math.min(b.w, b.h) * 0.28;
          mb.cylinder(cx, H, H + 12, cz, dr * 1.06, dr * 1.02, 14, [0.93, 0.90, 0.82], 0);
          mb.dome(cx, H + 12, cz, dr, dr * 0.72, dr, 14, 5, [0.46, 0.76, 0.66], 3);
          mb.cylinder(cx, H + 12 + dr * 0.7, H + 12 + dr * 0.7 + 28, cz, 1.4, 1.0, 6, [0.85, 0.72, 0.24], 3);
          mb.box(cx + 1, H + 12 + dr * 0.7 + 16, cz - 1, cx + 22, H + 12 + dr * 0.7 + 28, cz + 1, [0.78, 0.14, 0.16], [0.78, 0.14, 0.16], 0, 0);
          break;
        }
        case 'glass': {
          // Musée des sciences : pyramide de verre turquoise
          const pr = Math.min(b.w, b.h) * 0.34;
          const gy = H + 2, peak = H + 48;
          const gc = [0.42, 0.80, 0.94];
          mb.tri(cx - pr, gy, cz - pr, cx + pr, gy, cz - pr, cx, peak, cz, gc, 1, 3);
          mb.tri(cx + pr, gy, cz - pr, cx + pr, gy, cz + pr, cx, peak, cz, gc, 1, 3);
          mb.tri(cx + pr, gy, cz + pr, cx - pr, gy, cz + pr, cx, peak, cz, gc, 1, 3);
          mb.tri(cx - pr, gy, cz + pr, cx - pr, gy, cz - pr, cx, peak, cz, gc, 1, 3);
          break;
        }
        case 'cols': {
          // Bibliothèque : colonnade blanche devant la façade sud
          for (let k = 0; k < 5; k++) {
            const lx = b.x + 18 + k * ((b.w - 36) / 4);
            mb.cylinder(lx, 0, H, b.y + b.h + 5, 4.5, 4.0, 8, [0.96, 0.95, 0.92], 0);
          }
          mb.box(b.x + 6, H - 5, b.y + b.h, b.x + b.w - 6, H + 4, b.y + b.h + 12, [0.94, 0.92, 0.86], [0.94, 0.92, 0.86]);
          break;
        }
        case 'cinema': {
          // Cinéma : marquise dorée lumineuse
          mb.box(b.x + 12, 18, b.y + b.h, b.x + b.w - 12, 27, b.y + b.h + 14, [0.98, 0.80, 0.22], [0.98, 0.80, 0.22], 2, 2);
          break;
        }
        case 'antenna': {
          // Bureau du trafic : antenne radar sur le toit
          mb.cylinder(cx, H, H + 44, cz, 3, 1.5, 6, [0.65, 0.70, 0.78], 0);
          mb.cylinder(cx - 22, H, H + 18, cz - 14, 16, 16, 10, [0.92, 0.94, 0.98], 3);
          mb.cylinder(cx, H + 44, H + 50, cz, 4, 4, 8, [0.25, 0.82, 1.0], 2);
          break;
        }
        case 'skylight': {
          for (let sx = b.x + 24; sx < b.x + b.w - 36; sx += 64) {
            mb.box(sx, H, b.y + 34, sx + 34, H + 10, b.y + b.h - 34, [0.58, 0.84, 0.98], [0.68, 0.90, 1.0], 3, 3);
          }
          break;
        }
        case 'spire': {
          // Gratte-ciel du centre : étage en retrait + flèche avec balise rouge
          mb.box(b.x + b.w * 0.18, H + 3.5, b.y + b.h * 0.18, b.x + b.w * 0.82, H + 32, b.y + b.h * 0.82, baseCol, roofCol, 1, 0);
          mb.cylinder(cx, H + 32, H + 100, cz, 3.2, 0.6, 6, [0.86, 0.89, 0.94], 3);
          mb.box(cx - 2.6, H + 98, cz - 2.6, cx + 2.6, H + 104, cz + 2.6, [1.0, 0.22, 0.20], [1.0, 0.22, 0.20], 2, 2);
          break;
        }
        case 'solarroof': {
          for (let px = b.x + 12; px < b.x + b.w - 40; px += 46) {
            mb.quad(px, H + 4, b.y + b.h - 14, px + 36, H + 4, b.y + b.h - 14, px + 36, H + 12, b.y + 14, px, H + 12, b.y + 14, 0, 0.96, 0.27, [0.14, 0.30, 0.58], 1, 3);
          }
          break;
        }
        case 'planetarium': {
          const dr = Math.min(b.w, b.h) * 0.42;
          mb.cylinder(cx, H, H + 6, cz, dr * 1.04, dr * 1.02, 18, [0.80, 0.84, 0.90], 0);
          mb.dome(cx, H + 6, cz, dr, dr * 0.82, dr, 18, 6, [0.88, 0.91, 0.96], 3);
          mb.box(cx - 5, H + 6, cz - dr * 0.9, cx + 5, H + 6 + dr * 0.86, cz - dr * 0.1, [0.20, 0.26, 0.42], [0.20, 0.26, 0.42], 0, 0);
          break;
        }
        case 'parking': {
          mb.box(cx - 22, H + 2, cz - 22, cx + 22, H + 10, cz + 22, [0.18, 0.48, 0.96], [0.18, 0.48, 0.96], 0, 2);
          break;
        }
        default: {
          if (shop) {
            const r1 = hseed(b.x, b.y, 2);
            if (H > 170) {
              // couronne en retrait + antenne
              const ix = b.w * 0.16, iz = b.h * 0.16;
              mb.box(b.x + ix, H + 3.5, b.y + iz, b.x + b.w - ix, H + 22, b.y + b.h - iz, baseCol, roofCol, 1, 0);
              mb.cylinder(cx + b.w * 0.18, H + 22, H + 60, cz, 1.3, 0.6, 4, [0.70, 0.73, 0.78], 0);
              mb.box(cx + b.w * 0.18 - 1.6, H + 58, cz - 1.6, cx + b.w * 0.18 + 1.6, H + 61, cz + 1.6, [1.0, 0.22, 0.20], [1.0, 0.22, 0.20], 2, 2);
            } else if (r1 < 0.6) {
              // château d'eau sur pieds
              const tx = b.x + b.w * (0.25 + 0.2 * r1), tz = b.y + b.h * 0.3;
              for (const [lx, lz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) mb.box(tx + lx - 0.6, H, tz + lz - 0.6, tx + lx + 0.6, H + 6, tz + lz + 0.6, [0.30, 0.28, 0.26], [0.30, 0.28, 0.26]);
              mb.cylinder(tx, H + 6, H + 17, tz, 6.5, 6.5, 8, [0.58, 0.42, 0.30], 0, 1, false);
              mb.cone(tx, H + 17, H + 22, tz, 7, 8, [0.40, 0.30, 0.24], 0);
            }
          }
          // Blocs techniques / clims sur les toits
          if (b.ac) {
            for (const a of b.ac) {
              mb.box(b.x + a.x, H, b.y + a.y, b.x + a.x + a.w, H + 7, b.y + a.y + a.h, [0.82, 0.85, 0.89], [0.90, 0.92, 0.95]);
            }
          }
        }
      }
    }

    // 2. Arbres 3D (tronc + feuillage étagé + ombre)
    for (const t of trees) {
      const r = t.r;
      if (t.k === 'round') {
        // arbre d'alignement feuillu dans sa fosse
        mb.quad(t.x - 4.5, 0.35, t.y - 4.5, t.x + 4.5, 0.35, t.y - 4.5, t.x + 4.5, 0.35, t.y + 4.5, t.x - 4.5, 0.35, t.y + 4.5, 0, 1, 0, [0.36, 0.29, 0.22], 1, 0);
        mb.cylinder(t.x, 0, r * 1.5, t.y, r * 0.16, r * 0.12, 5, [0.44, 0.30, 0.19], 0, 1, false);
        const g = hseed(t.x, t.y, 5), fc = [0.20 + 0.10 * g, 0.55 + 0.12 * g, 0.24];
        mb.cylinder(t.x, r * 1.25, r * 2.05, t.y, r * 0.55, r * 0.98, 6, fc, 4, 1, false);
        mb.dome(t.x, r * 2.05, t.y, r * 0.98, r * 1.05, r * 0.98, 6, 2, [fc[0] * 1.15, fc[1] * 1.12, fc[2] * 1.1], 4);
        continue;
      }
      mb.disc(t.x, 0.25, t.y, r * 1.15, 8, shadowCol, 0.24);
      mb.cylinder(t.x, 0, r * 1.1, t.y, r * 0.22, r * 0.16, 6, [0.46, 0.30, 0.18], 0);
      mb.cone(t.x, r * 0.85, r * 2.55, t.y, r * 1.05, 7, [0.18, 0.56, 0.29], 4);
      mb.cone(t.x, r * 1.65, r * 3.25, t.y, r * 0.78, 7, [0.27, 0.70, 0.38], 4);
    }

    // 2b. Feux tricolores : poteaux et boîtiers (les lampes allumées sont dynamiques)
    for (const L of (world.lights || [])) {
      for (const p of L.poles) {
        mb.cylinder(p.x, 0, 30, p.y, 1.7, 1.3, 6, [0.18, 0.20, 0.24], 0);
        mb.box(p.x - 3, 30, p.y - 3, p.x + 3, 50, p.y + 3, [0.11, 0.12, 0.15], [0.11, 0.12, 0.15], 0, 0);
      }
    }

    // 3. Lampadaires 3D
    for (const l of lamps) {
      mb.cylinder(l.x, 0, 32, l.y, 1.6, 1.1, 6, [0.20, 0.24, 0.30], 0);
      mb.box(l.x - 3.2, 31, l.y - 3.2, l.x + 3.2, 35, l.y + 3.2, [1.0, 0.90, 0.62], [1.0, 0.92, 0.68], 2, 2);
    }

    // 3b. Mobilier urbain : bancs, poubelles, bornes, abribus, terrasses, kiosques, jardinières, massifs
    const wood = [0.58, 0.40, 0.24], metal = [0.24, 0.27, 0.31];
    for (const q of props) {
      const x = q.x, z = q.y;
      switch (q.t) {
        case 'bench': {
          // assise parallèle au trottoir, dossier côté intérieur
          const L = 7, bx = q.nx * 1.8, bz = q.ny * 1.8;
          if (q.ax === 0) {
            mb.box(x - L, 0, z - 0.6, x - L + 1, 3, z + 0.6, metal, metal);
            mb.box(x + L - 1, 0, z - 0.6, x + L, 3, z + 0.6, metal, metal);
            mb.box(x - L, 3, z - 2, x + L, 3.9, z + 2, wood, wood);
            mb.box(x - L, 3.9, z - bz - 0.5, x + L, 8, z - bz + 0.5, wood, wood);
          } else {
            mb.box(x - 0.6, 0, z - L, x + 0.6, 3, z - L + 1, metal, metal);
            mb.box(x - 0.6, 0, z + L - 1, x + 0.6, 3, z + L, metal, metal);
            mb.box(x - 2, 3, z - L, x + 2, 3.9, z + L, wood, wood);
            mb.box(x - bx - 0.5, 3.9, z - L, x - bx + 0.5, 8, z + L, wood, wood);
          }
          break;
        }
        case 'bin':
          mb.cylinder(x, 0, 6.5, z, 2.2, 2.4, 6, [0.18, 0.40, 0.30], 0);
          break;
        case 'hydrant':
          mb.cylinder(x, 0, 5, z, 1.5, 1.4, 6, [0.86, 0.20, 0.16], 0);
          mb.dome(x, 5, z, 1.6, 1.4, 1.6, 6, 2, [0.92, 0.80, 0.20], 0);
          break;
        case 'planter':
          mb.box(x - 5, 0, z - 5, x + 5, 4, z + 5, [0.74, 0.71, 0.66], [0.44, 0.33, 0.24]);
          mb.dome(x, 4, z, 4.4, 5, 4.4, 6, 2, [0.27, 0.58, 0.28], 4);
          if (q.c) mb.dome(x + 1.5, 6.5, z - 1, 1.8, 2, 1.8, 5, 1, hexRGB(q.c, 1), 0);
          break;
        case 'flowers': {
          const c = hexRGB(q.c || '#ff6b9a', 1), c2 = [0.98, 0.86, 0.24];
          mb.box(x - 16, 0, z - 9, x + 16, 1.0, z + 9, [0.36, 0.28, 0.20], [0.36, 0.28, 0.20]);
          for (let k = 0; k < 6; k++) {
            const fx = x - 12 + (k % 3) * 12, fz = z - 4.5 + Math.floor(k / 3) * 9;
            mb.dome(fx, 1, fz, 4.5, 2.6, 3.6, 5, 1, k % 2 ? c : c2, 0);
          }
          break;
        }
        case 'parasol': {
          const c = hexRGB(q.c || '#ff5a4e', 1);
          mb.disc(x, 0.3, z, 11, 8, shadowCol, 0.2);
          mb.cylinder(x, 0, 15, z, 0.6, 0.6, 4, [0.85, 0.85, 0.85], 0, 1, false);
          mb.dome(x, 13.5, z, 11, 4.5, 11, 8, 2, c, 0);
          mb.cylinder(x, 0, 4.5, z, 4, 4, 8, [0.95, 0.95, 0.93], 0);
          for (const [dx, dz] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) mb.box(x + dx - 1.6, 0, z + dz - 1.6, x + dx + 1.6, 3, z + dz + 1.6, [0.30, 0.32, 0.36], [0.30, 0.32, 0.36]);
          break;
        }
        case 'kiosk': {
          const c = hexRGB(q.c || '#19c3a6', 1);
          mb.disc(x, 0.3, z, 14, 8, shadowCol, 0.22);
          mb.box(x - 8, 0, z - 8, x + 8, 11, z + 8, [0.95, 0.94, 0.90], [0.95, 0.94, 0.90]);
          mb.box(x - 8.2, 4, z + 8, x + 8.2, 10, z + 8.6, [0.20, 0.26, 0.34], [0.20, 0.26, 0.34], 3, 3);
          mb.box(x - 11, 11, z - 11, x + 11, 13, z + 11, c, c);
          mb.box(x - 11.2, 11, z + 10.6, x + 11.2, 13, z + 11.3, c, c, 2, 2);
          mb.dome(x, 13, z, 9, 6, 9, 4, 2, c, 0);
          break;
        }
        case 'shelter': {
          // abribus : toit, paroi vitrée, banc et panneau
          const glass = [0.62, 0.82, 0.94], blue = [0.18, 0.48, 0.96];
          if (q.ax === 0) {
            const bz = z - q.ny * 4.5;
            mb.box(x - 17, 18, z - 6, x + 17, 19.5, z + 6, [0.82, 0.85, 0.89], [0.86, 0.89, 0.93]);
            mb.box(x - 16, 1, bz - 0.5, x + 16, 17, bz + 0.5, glass, glass, 3, 3);
            for (const px of [x - 16.5, x + 16.5]) mb.box(px - 0.8, 0, bz - 0.8, px + 0.8, 18, bz + 0.8, metal, metal);
            mb.box(x - 10, 4, bz + q.ny * 0.6, x + 10, 5, bz + q.ny * 3.6, wood, wood);
            mb.box(x + 19, 0, z + q.ny * 3 - 0.6, x + 20, 21, z + q.ny * 3 + 0.6, metal, metal);
            mb.box(x + 17.5, 21, z + q.ny * 3 - 0.8, x + 21.5, 25, z + q.ny * 3 + 0.8, blue, blue, 2, 2);
          } else {
            const bx = x - q.nx * 4.5;
            mb.box(x - 6, 18, z - 17, x + 6, 19.5, z + 17, [0.82, 0.85, 0.89], [0.86, 0.89, 0.93]);
            mb.box(bx - 0.5, 1, z - 16, bx + 0.5, 17, z + 16, glass, glass, 3, 3);
            for (const pz of [z - 16.5, z + 16.5]) mb.box(bx - 0.8, 0, pz - 0.8, bx + 0.8, 18, pz + 0.8, metal, metal);
            mb.box(bx + q.nx * 0.6, 4, z - 10, bx + q.nx * 3.6, 5, z + 10, wood, wood);
            mb.box(x + q.nx * 3 - 0.6, 0, z + 19, x + q.nx * 3 + 0.6, 21, z + 20, metal, metal);
            mb.box(x + q.nx * 3 - 0.8, 21, z + 17.5, x + q.nx * 3 + 0.8, 25, z + 21.5, blue, blue, 2, 2);
          }
          break;
        }
      }
    }

    // 4. Éléments spéciaux : fontaine, panneaux solaires 3D, bornes EV, véhicules garés
    for (const s of statics) {
      if (s.t === 'fountain') {
        mb.cylinder(s.x, 0, 7, s.y, 38, 36, 16, [0.74, 0.78, 0.84], 0);
        mb.cylinder(s.x, 0, 8, s.y, 32, 32, 16, [0.32, 0.72, 0.92], 3);
        mb.cylinder(s.x, 8, 22, s.y, 6, 4, 10, [0.84, 0.87, 0.91], 0);
        mb.cylinder(s.x, 20, 24, s.y, 14, 15, 12, [0.84, 0.87, 0.91], 0);
      } else if (s.t === 'solar') {
        for (let py = s.y + 16; py < s.y + s.h - 24; py += 42) {
          for (let px = s.x + 12; px < s.x + s.w - 44; px += 58) {
            mb.box(px + 20, 0, py + 10, px + 26, 8, py + 16, [0.55, 0.58, 0.64], [0.55, 0.58, 0.64]);
            mb.quad(px, 6, py + 28, px + 48, 6, py + 28, px + 48, 17, py, px, 17, py, 0, 0.92, 0.39, [0.14, 0.30, 0.58], 1, 3);
          }
        }
      } else if (s.t === 'chargers') {
        for (let k = 0; k < 4; k++) {
          const cx = s.x + k * 36;
          mb.box(cx, 0, s.y, cx + 16, 16, s.y + 10, [0.10, 0.72, 0.62], [0.16, 0.84, 0.72], 0, 2);
        }
      } else if (s.t === 'wheel') {
        // Grande roue : socle et pieds (la roue tourne dans la passe dynamique)
        mb.box(s.x - 70, 0, s.y - 22, s.x + 70, 4, s.y + 22, [0.78, 0.80, 0.86], [0.86, 0.88, 0.92]);
        const Hc = 98, leg = [0.55, 0.60, 0.70];
        for (const z of [s.y - 13, s.y + 13]) {
          for (const lx of [s.x - 44, s.x + 44]) {
            mb.quad(lx - 3, 4, z, lx + 3, 4, z, s.x + 3, Hc, z, s.x - 3, Hc, z, 0, 0, 1, leg, 1, 0);
          }
        }
        mb.box(s.x - 5, Hc - 5, s.y - 15, s.x + 5, Hc + 5, s.y + 15, [0.85, 0.88, 0.94], [0.85, 0.88, 0.94], 0, 0);
      } else if (s.t === 'turbine') {
        mb.disc(s.x, 0.3, s.y, 14, 10, shadowCol, 0.24);
        mb.cylinder(s.x, 0, 122, s.y, 6, 3.4, 10, [0.94, 0.95, 0.97], 0);
        mb.box(s.x - 5, 118, s.y - 14, s.x + 5, 128, s.y + 6, [0.96, 0.97, 0.99], [0.96, 0.97, 0.99], 0, 0);
      } else if (s.t === 'crane') {
        const yel = [0.97, 0.72, 0.05];
        mb.box(s.x - 10, 0, s.y - 10, s.x + 10, 6, s.y + 10, [0.66, 0.66, 0.68], [0.72, 0.72, 0.74]);
        mb.box(s.x - 6, 6, s.y - 6, s.x + 6, 170, s.y + 6, yel, yel, 0, 0);
        mb.box(s.x - 50, 170, s.y - 4, s.x + 180, 178, s.y + 4, yel, yel, 0, 0);
        mb.box(s.x - 50, 158, s.y - 7, s.x - 30, 172, s.y + 7, [0.45, 0.47, 0.52], [0.50, 0.52, 0.56]);
        mb.box(s.x + 6, 158, s.y - 6, s.x + 20, 170, s.y + 6, [0.95, 0.96, 0.98], [0.95, 0.96, 0.98], 0, 0);
        mb.box(s.x + 139.2, 82, s.y - 0.8, s.x + 140.8, 170, s.y + 0.8, [0.25, 0.25, 0.28], [0.25, 0.25, 0.28]);
        mb.box(s.x + 125, 62, s.y - 9, s.x + 155, 82, s.y + 9, [0.86, 0.24, 0.20], [0.92, 0.30, 0.26]);
        mb.box(s.x + 178, 176, s.y - 1.5, s.x + 182, 180, s.y + 1.5, [1.0, 0.22, 0.20], [1.0, 0.22, 0.20], 2, 2);
      } else if (s.t === 'car') {
        addVehicle3D(mb, s.type, s.x, s.y, s.a, s.col, { night: false });
      }
    }
  }

  /* ---- API principale Ville3D ---- */
  window.createVille3D = function createVille3D(canvas, world) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' })
      || canvas.getContext('experimental-webgl', { antialias: true, alpha: false });
    if (!gl) return null;

    const skyProg = linkProg(gl, SKY_VS, SKY_FS);
    const groundProg = linkProg(gl, GROUND_VS, GROUND_FS);
    const worldProg = linkProg(gl, WORLD_VS, WORLD_FS);
    if (!skyProg || !groundProg || !worldProg) return null;

    // 1. Sky quad buffer
    const skyBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);

    // 2. Ground plane mesh (avec campagne autour de la ville)
    const { WW, WH } = world;
    const M = 2200;
    const u0 = -M / WW, u1 = (WW + M) / WW, v0 = -M / WH, v1 = (WH + M) / WH;
    const groundBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, groundBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -M, 0, -M, u0, v0,
      WW + M, 0, -M, u1, v0,
      WW + M, 0, WH + M, u1, v1,
      -M, 0, -M, u0, v0,
      WW + M, 0, WH + M, u1, v1,
      -M, 0, WH + M, u0, v1
    ]), gl.STATIC_DRAW);

    // 3. Texture sol POT 2048x2048 avec mipmaps + filtrage anisotrope
    const pot = document.createElement('canvas');
    pot.width = 2048; pot.height = 2048;
    const pg = pot.getContext('2d');
    pg.drawImage(world.groundCanvas, 0, 0, 2048, 2048);

    const groundTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, groundTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pot);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    if (aniso) {
      const maxA = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, maxA));
    }

    // 4. Géométrie statique de toute la ville (1 seul VBO !)
    const staticMB = new MeshBuilder(65536);
    buildStaticCity(staticMB, world);
    if (window.VilleNeon) { try { window.VilleNeon.buildStatic(staticMB, null); } catch (e) { console.warn('neon static', e); } }
    const staticBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, staticBuf);
    gl.bufferData(gl.ARRAY_BUFFER, staticMB.data.subarray(0, staticMB.count * STRIDE), gl.STATIC_DRAW);
    const staticCount = staticMB.count;

    // 5. Buffer dynamique par frame (véhicules, piétons, GPS, balises, particules)
    const dynMB = new MeshBuilder(16384);
    const dynBuf = gl.createBuffer();

    // Emplacements des attributs & uniforms
    const skyLoc = {
      aPos: gl.getAttribLocation(skyProg, 'aPos'),
      uZenith: gl.getUniformLocation(skyProg, 'uZenith'),
      uHorizon: gl.getUniformLocation(skyProg, 'uHorizon'),
      uNight: gl.getUniformLocation(skyProg, 'uNight'),
      uDusk: gl.getUniformLocation(skyProg, 'uDusk'),
      uTime: gl.getUniformLocation(skyProg, 'uTime'),
      uYaw: gl.getUniformLocation(skyProg, 'uYaw'),
      uAspect: gl.getUniformLocation(skyProg, 'uAspect')
    };
    const gndLoc = {
      aPos: gl.getAttribLocation(groundProg, 'aPos'),
      aUv: gl.getAttribLocation(groundProg, 'aUv'),
      uVP: gl.getUniformLocation(groundProg, 'uVP'),
      uTex: gl.getUniformLocation(groundProg, 'uTex'),
      uCamPos: gl.getUniformLocation(groundProg, 'uCamPos'),
      uFogCol: gl.getUniformLocation(groundProg, 'uFogCol'),
      uSunCol: gl.getUniformLocation(groundProg, 'uSunCol'),
      uAmbCol: gl.getUniformLocation(groundProg, 'uAmbCol'),
      uNight: gl.getUniformLocation(groundProg, 'uNight'),
      uCarPos: gl.getUniformLocation(groundProg, 'uCarPos'),
      uCarDir: gl.getUniformLocation(groundProg, 'uCarDir'),
      uFogStart: gl.getUniformLocation(groundProg, 'uFogStart'),
      uFogEnd: gl.getUniformLocation(groundProg, 'uFogEnd'),
      uGrass: gl.getUniformLocation(groundProg, 'uGrass'),
      uGrassAmt: gl.getUniformLocation(groundProg, 'uGrassAmt'),
      uTurbo: gl.getUniformLocation(groundProg, 'uTurbo')
    };
    const wLoc = {
      aPos: gl.getAttribLocation(worldProg, 'aPos'),
      aNorm: gl.getAttribLocation(worldProg, 'aNorm'),
      aCol: gl.getAttribLocation(worldProg, 'aCol'),
      aUv: gl.getAttribLocation(worldProg, 'aUv'),
      aMat: gl.getAttribLocation(worldProg, 'aMat'),
      uVP: gl.getUniformLocation(worldProg, 'uVP'),
      uCamPos: gl.getUniformLocation(worldProg, 'uCamPos'),
      uSunDir: gl.getUniformLocation(worldProg, 'uSunDir'),
      uSunCol: gl.getUniformLocation(worldProg, 'uSunCol'),
      uAmbCol: gl.getUniformLocation(worldProg, 'uAmbCol'),
      uFogCol: gl.getUniformLocation(worldProg, 'uFogCol'),
      uNight: gl.getUniformLocation(worldProg, 'uNight'),
      uDusk: gl.getUniformLocation(worldProg, 'uDusk'),
      uCarPos: gl.getUniformLocation(worldProg, 'uCarPos'),
      uCarDir: gl.getUniformLocation(worldProg, 'uCarDir'),
      uFogStart: gl.getUniformLocation(worldProg, 'uFogStart'),
      uFogEnd: gl.getUniformLocation(worldProg, 'uFogEnd'),
      uFoliage: gl.getUniformLocation(worldProg, 'uFoliage'),
      uFolAmt: gl.getUniformLocation(worldProg, 'uFolAmt'),
      uBlossom: gl.getUniformLocation(worldProg, 'uBlossom'),
      uBlossomAmt: gl.getUniformLocation(worldProg, 'uBlossomAmt'),
      uSnow: gl.getUniformLocation(worldProg, 'uSnow')
    };

    function bindWorldAttribs(buf) {
      const B = STRIDE * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(wLoc.aPos); gl.vertexAttribPointer(wLoc.aPos, 3, gl.FLOAT, false, B, 0);
      gl.enableVertexAttribArray(wLoc.aNorm); gl.vertexAttribPointer(wLoc.aNorm, 3, gl.FLOAT, false, B, 12);
      gl.enableVertexAttribArray(wLoc.aCol); gl.vertexAttribPointer(wLoc.aCol, 4, gl.FLOAT, false, B, 24);
      gl.enableVertexAttribArray(wLoc.aUv); gl.vertexAttribPointer(wLoc.aUv, 2, gl.FLOAT, false, B, 40);
      gl.enableVertexAttribArray(wLoc.aMat); gl.vertexAttribPointer(wLoc.aMat, 1, gl.FLOAT, false, B, 48);
    }

    // État de la caméra 3D + particules
    const camState = { x: world.car.x - 140, y: 78, z: world.car.y, tx: world.car.x, ty: 20, tz: world.car.y, yaw: world.car.a, roll: 0, pitch: 0 , laX: 0, laZ: 0 };
    const lampsList = world.lamps || [];
    const districtBeacons = world.districtBeacons || [];
    let lastVP = new Float32Array(16);
    const particles = [];
    let lowQ = false;

    // Une saison par palier : 1 printemps, 2 été, 3 automne, 4 hiver, 5 désert doré
    const THEMES = {
      1: { zen: [0.30, 0.62, 0.95], hor: [0.86, 0.93, 0.99], sun: [1.0, 0.97, 0.90], amb: [0.45, 0.51, 0.58], fol: [0.40, 0.76, 0.34], folAmt: 0.62, blo: [0.99, 0.70, 0.84], bloAmt: 0.28, grass: [0.46, 0.76, 0.36], grassAmt: 0.35, snow: 0, wx: 'petals', wxCol: [[1.0, 0.74, 0.86], [1.0, 0.86, 0.92], [0.98, 0.62, 0.78]] },
      2: { zen: [0.24, 0.59, 0.94], hor: [0.80, 0.91, 0.99], sun: [1.0, 0.96, 0.84], amb: [0.44, 0.50, 0.58], fol: [0.27, 0.70, 0.38], folAmt: 0, blo: [1, 1, 1], bloAmt: 0, grass: [0.40, 0.70, 0.32], grassAmt: 0, snow: 0, wx: 'none', wxCol: [] },
      3: { zen: [0.36, 0.55, 0.80], hor: [0.95, 0.86, 0.72], sun: [1.0, 0.86, 0.66], amb: [0.47, 0.45, 0.48], fol: [0.90, 0.46, 0.13], folAmt: 0.85, blo: [0.98, 0.78, 0.20], bloAmt: 0.55, grass: [0.66, 0.60, 0.30], grassAmt: 0.55, snow: 0, wx: 'leaves', wxCol: [[0.92, 0.45, 0.12], [0.98, 0.72, 0.18], [0.80, 0.26, 0.12]] },
      4: { zen: [0.55, 0.68, 0.84], hor: [0.90, 0.93, 0.97], sun: [0.90, 0.94, 1.0], amb: [0.53, 0.57, 0.66], fol: [0.18, 0.40, 0.30], folAmt: 0.45, blo: [1, 1, 1], bloAmt: 0, grass: [0.92, 0.95, 0.99], grassAmt: 0.92, snow: 0.85, wx: 'snow', wxCol: [[1, 1, 1], [0.92, 0.96, 1.0]] },
      5: { zen: [0.38, 0.58, 0.86], hor: [0.98, 0.85, 0.62], sun: [1.0, 0.88, 0.66], amb: [0.50, 0.46, 0.42], fol: [0.55, 0.62, 0.30], folAmt: 0.5, blo: [1, 1, 1], bloAmt: 0, grass: [0.86, 0.72, 0.48], grassAmt: 0.85, snow: 0, wx: 'dust', wxCol: [[0.92, 0.78, 0.52], [0.98, 0.86, 0.62]] }
    };
    let theme = THEMES[2], themeN = 2;
    const wxParts = [];
    function setTheme(n) { if (!THEMES[n]) return; themeN = n; theme = THEMES[n]; wxParts.length = 0; }
    function updateWeather(dt, timeSec) {
      const wx = theme.wx;
      if (wx === 'none') return;
      const want = (wx === 'snow' ? 140 : wx === 'dust' ? 70 : 120) * (lowQ ? 0.4 : 1) | 0;
      const cx = camState.tx, cz = camState.tz;
      while (wxParts.length < want) {
        const a = Math.random() * TAU, r = 40 + Math.random() * 520;
        wxParts.push({
          x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r,
          y: wx === 'dust' ? 2 + Math.random() * 40 : wx === 'snow' ? 20 + Math.random() * 120 : 6 + Math.random() * 46,
          vy: wx === 'snow' ? -(18 + Math.random() * 16) : wx === 'dust' ? (Math.random() - 0.3) * 6 : -(12 + Math.random() * 10),
          vx: wx === 'dust' ? 45 + Math.random() * 35 : (Math.random() - 0.5) * 20,
          ph: Math.random() * TAU, s: wx === 'snow' ? 0.45 + Math.random() * 0.4 : wx === 'dust' ? 0.4 + Math.random() * 0.5 : 0.30 + Math.random() * 0.30,
          col: theme.wxCol[Math.floor(Math.random() * theme.wxCol.length)]
        });
      }
      for (let i = wxParts.length - 1; i >= 0; i--) {
        const w = wxParts[i];
        w.x += (w.vx + Math.sin(timeSec * 1.7 + w.ph) * 14) * dt;
        w.z += Math.cos(timeSec * 1.3 + w.ph) * 12 * dt;
        w.y += w.vy * dt;
        const far = Math.hypot(w.x - cx, w.z - cz) > 620;
        if (w.y < 0.5 || w.y > 60 && wx === 'dust' || far) { wxParts.splice(i, 1); continue; }
        const s = w.s;
        if (wx === 'snow') dynMB.box(w.x - s, w.y - s, w.z - s, w.x + s, w.y + s, w.z + s, w.col, w.col, 2, 2, 0.9);
        else if (wx === 'dust') dynMB.box(w.x - s, w.y - s * 0.5, w.z - s, w.x + s, w.y + s * 0.5, w.z + s, w.col, w.col, 0, 0, 0.55);
        else dynMB.rotBox(w.x, w.z, timeSec * 2.2 + w.ph, -s, w.y - s * 0.16, -s * 0.72, s, w.y + s * 0.16, s * 0.72, w.col, 0, 0.95, Math.sin(timeSec * 3 + w.ph) * 0.8, Math.cos(timeSec * 2 + w.ph) * 0.6, w.y);
      }
    }
    const wheels = (world.statics || []).filter(s => s.t === 'wheel');
    const turbines = (world.statics || []).filter(s => s.t === 'turbine');

    function spawnConfetti(x, z) {
      const cols = [[1, 0.82, 0.25], [0.10, 0.78, 0.65], [1, 0.35, 0.38], [0.30, 0.65, 1.0], [0.82, 0.40, 1.0]];
      for (let i = 0; i < 48; i++) {
        const a = Math.random() * TAU, sp = 35 + Math.random() * 110;
        particles.push({
          x: x + (Math.random() - 0.5) * 20,
          y: 20 + Math.random() * 15,
          z: z + (Math.random() - 0.5) * 20,
          vx: Math.cos(a) * sp,
          vy: 90 + Math.random() * 120,
          vz: Math.sin(a) * sp,
          life: 1.5 + Math.random() * 1.0,
          maxLife: 2.5,
          size: 3.5 + Math.random() * 2.5,
          col: cols[i % cols.length],
          grav: 180
        });
      }
    }

    function spawnTrail(x, y, z, vx, vz, col, size = 3.2, life = 0.45) {
      if (particles.length > 160) return;
      particles.push({ x, y, z, vx, vy: 12 + Math.random() * 14, vz, life, maxLife: life, size, col, grav: 10 });
    }

    function snapCamera(car) {
      camState.yaw = car.a; camState.laX = 0; camState.laZ = 0; camState.fov = null;
      const fx = Math.cos(car.a), fy = Math.sin(car.a);
      camState.x = car.x - fx * 155;
      camState.y = 78;
      camState.z = car.y - fy * 155;
      camState.tx = car.x + fx * 110;
      camState.ty = 20;
      camState.tz = car.y + fy * 110;
    }

    function renderFrame(state) {
      const { car, ai, peds, route, markers, night, dusk, camMode, turbo, dt, timeSec, cssW, cssH, dpr, steerInput } = state;
      const pw = Math.max(1, Math.round(cssW * dpr));
      const ph = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw; canvas.height = ph;
      }
      gl.viewport(0, 0, pw, ph);

      // Mise à jour souple de la caméra 3D (indépendante du taux de rafraîchissement)
      const expK = (k) => 1 - Math.exp(-k * dt);
      const fx = Math.cos(car.a), fy = Math.sin(car.a);
      const sp = Math.hypot(car.vx, car.vy);
      let da = (car.a - camState.yaw) % TAU;
      if (da > Math.PI) da -= TAU;
      if (da < -Math.PI) da += TAU;
      const yawRate = car.rev ? 1.8 : (camMode === 'hood' ? 12 : 4.6);
      camState.yaw += da * expK(yawRate);
      const cfx = Math.cos(camState.yaw), cfy = Math.sin(camState.yaw);
      let goalX, goalY, goalZ, lookX, lookY, lookZ, fovDeg = 58;

      if (camMode === 'hood') {
        goalX = car.x - fx * 18;
        goalY = car.type === 'bus' ? 35 : car.type === 'labo' ? 29 : 25;
        goalZ = car.y - fy * 18;
        lookX = car.x + fx * 260;
        lookY = 18;
        lookZ = car.y + fy * 260;
        fovDeg = 66 + (turbo ? 6 : 0);
      } else if (camMode === 'drone') {
        goalX = car.x + car.vx * 0.22;
        goalY = 390 + Math.min(sp * 0.16, 55);
        goalZ = car.y + car.vy * 0.22 + 265;
        lookX = car.x + car.vx * 0.22;
        lookY = 12;
        lookZ = car.y + car.vy * 0.22;
        fovDeg = 48;
      } else {
        // Chase 3D (par défaut) : suivi amorti avec anticipation douce dans les virages
        const spdN = Math.min(sp / 300, 1);
        const dist = (car.type === 'bus' ? 192 : car.type === 'labo' ? 168 : 158) + spdN * 34 + (turbo ? 22 : 0);
        const h = (car.type === 'bus' ? 92 : car.type === 'labo' ? 83 : 78) + (turbo ? 4 : 0) - spdN * 7;
        const laSmooth = expK(3.8);
        const sway = (steerInput || 0) * Math.min(sp / 240, 1) * 16;
        const targetLaX = car.vx * 0.14 - cfy * sway;
        const targetLaZ = car.vy * 0.14 + cfx * sway;
        camState.laX = lerp(camState.laX, targetLaX, laSmooth);
        camState.laZ = lerp(camState.laZ, targetLaZ, laSmooth);
        goalX = car.x - cfx * dist + camState.laX * 0.25;
        goalY = h;
        goalZ = car.y - cfy * dist + camState.laZ * 0.25;
        const lfx = fx * 0.68 + cfx * 0.32;
        const lfy = fy * 0.68 + cfy * 0.32;
        lookX = car.x + lfx * 124 + camState.laX;
        lookY = 22;
        lookZ = car.y + lfy * 124 + camState.laZ;
        fovDeg = 56 + Math.min(sp / 290, 1) * 8 + (turbo ? 7 : 0);
      }

      const smooth = camMode === 'hood' ? 1 : expK(camMode === 'chase' ? 5.6 : 9.5);
      const lookSmooth = expK(camMode === 'chase' ? 7.6 : 12.5);
      // Si la caméra est restée figée (menu, pause) ou a sauté, on la replace sans glissement
      if (camMode !== 'hood' && Math.hypot(camState.x - car.x, camState.z - car.y) > 520) snapCamera(car);
      camState.x = lerp(camState.x, goalX, smooth);
      camState.y = lerp(camState.y, goalY, smooth);
      camState.z = lerp(camState.z, goalZ, smooth);
      camState.tx = lerp(camState.tx, lookX, lookSmooth);
      camState.ty = lerp(camState.ty, lookY, lookSmooth);
      camState.tz = lerp(camState.tz, lookZ, lookSmooth);

      // Effet de secousse léger lors d'un choc
      let shx = 0, shy = 0;
      if (car.shake > 0) {
        shx = (Math.random() - 0.5) * car.shake * 1.0;
        shy = (Math.random() - 0.5) * car.shake * 0.75;
      }

      // Inclinaison dynamique mesurée de la carrosserie
      const targetRoll = clamp(-(steerInput || 0) * (sp / 280) * 0.06, -0.06, 0.06);
      const targetPitch = car.brake ? 0.035 : (turbo ? -0.032 : 0);
      const attSmooth = expK(9);
      camState.roll = lerp(camState.roll, targetRoll, attSmooth);
      camState.pitch = lerp(camState.pitch, targetPitch, attSmooth);

      // Champ de vision amorti (pas de saut quand on active le turbo)
      if (camState.fov == null || Math.abs(camState.fov - fovDeg) > 30) camState.fov = fovDeg;
      camState.fov = lerp(camState.fov, fovDeg, expK(2.6));
      fovDeg = camState.fov;
      const proj = perspective((fovDeg * Math.PI) / 180, cssW / Math.max(1, cssH), 4, 2800);
      const view = lookAt(camState.x + shx, camState.y + shy, camState.z, camState.tx, camState.ty, camState.tz, 0, 1, 0);
      lastVP = mul4(proj, view);

      // Ambiance Jour / Coucher de soleil / Nuit
      let zenith = theme.zen.slice(), horizon = theme.hor.slice();
      let sunCol = theme.sun.slice(), ambCol = theme.amb.slice();
      if (dusk > 0) {
        // Coucher de soleil : zénith violet, horizon orangé puis rose, lumière chaude rasante
        zenith = mix3(zenith, [0.20, 0.17, 0.46], dusk);
        horizon = mix3(horizon, [1.0, 0.50, 0.26], dusk);
        horizon = mix3(horizon, [0.96, 0.42, 0.52], dusk * dusk * 0.45);
        sunCol = mix3(sunCol, [1.0, 0.52, 0.26], dusk);
        ambCol = mix3(ambCol, [0.50, 0.34, 0.40], dusk);
      }
      if (night > 0) {
        zenith = mix3(zenith, [0.02, 0.03, 0.11], night);
        horizon = mix3(horizon, [0.09, 0.12, 0.26], night);
        // Fin du crépuscule : bande rose-violacée qui s'éteint
        horizon = mix3(horizon, [0.34, 0.20, 0.36], night * (1 - night) * 1.6);
        sunCol = mix3(sunCol, [0.22, 0.28, 0.46], night);
        ambCol = mix3(ambCol, [0.19, 0.23, 0.36], night);
      }
      const sunDir = [0.46, 0.78 - 0.35 * dusk, 0.42];
      const sl = Math.hypot(...sunDir);
      sunDir[0] /= sl; sunDir[1] /= sl; sunDir[2] /= sl;
      // Brume plus proche au coucher du soleil et la nuit (profondeur, halos)
      const fogK = 1 - 0.22 * dusk - 0.30 * night;
      const fogStart = (camMode === 'drone' ? 950 : 650) * fogK;
      const fogEnd = (camMode === 'drone' ? 2450 : 1850) * (1 - 0.12 * night);

      // ---- Passe 1 : Ciel ----
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.useProgram(skyProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
      gl.enableVertexAttribArray(skyLoc.aPos);
      gl.vertexAttribPointer(skyLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform3fv(skyLoc.uZenith, zenith);
      gl.uniform3fv(skyLoc.uHorizon, horizon);
      gl.uniform1f(skyLoc.uNight, night);
      gl.uniform1f(skyLoc.uDusk, dusk);
      gl.uniform1f(skyLoc.uTime, timeSec);
      gl.uniform1f(skyLoc.uYaw, camState.yaw);
      gl.uniform1f(skyLoc.uAspect, cssW / Math.max(1, cssH));
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // ---- Passe 2 : Sol texturé ----
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(groundProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, groundBuf);
      gl.enableVertexAttribArray(gndLoc.aPos); gl.vertexAttribPointer(gndLoc.aPos, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(gndLoc.aUv); gl.vertexAttribPointer(gndLoc.aUv, 2, gl.FLOAT, false, 20, 12);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, groundTex);
      gl.uniform1i(gndLoc.uTex, 0);
      gl.uniformMatrix4fv(gndLoc.uVP, false, lastVP);
      gl.uniform3f(gndLoc.uCamPos, camState.x, camState.y, camState.z);
      gl.uniform3fv(gndLoc.uFogCol, horizon);
      gl.uniform3fv(gndLoc.uSunCol, sunCol);
      gl.uniform3fv(gndLoc.uAmbCol, ambCol);
      gl.uniform1f(gndLoc.uNight, night);
      gl.uniform3f(gndLoc.uCarPos, car.x, 8, car.y);
      gl.uniform2f(gndLoc.uCarDir, fx, fy);
      gl.uniform1f(gndLoc.uFogStart, fogStart);
      gl.uniform1f(gndLoc.uFogEnd, fogEnd);
      gl.uniform3fv(gndLoc.uGrass, theme.grass);
      gl.uniform1f(gndLoc.uGrassAmt, theme.grassAmt);
      gl.uniform1f(gndLoc.uTurbo, turbo ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // ---- Passe 3 : Ville 3D statique ----
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(worldProg);
      gl.uniformMatrix4fv(wLoc.uVP, false, lastVP);
      gl.uniform3f(wLoc.uCamPos, camState.x, camState.y, camState.z);
      gl.uniform3fv(wLoc.uSunDir, sunDir);
      gl.uniform3fv(wLoc.uSunCol, sunCol);
      gl.uniform3fv(wLoc.uAmbCol, ambCol);
      gl.uniform3fv(wLoc.uFogCol, horizon);
      gl.uniform1f(wLoc.uNight, night);
      gl.uniform1f(wLoc.uDusk, dusk);
      gl.uniform3f(wLoc.uCarPos, car.x, 8, car.y);
      gl.uniform2f(wLoc.uCarDir, fx, fy);
      gl.uniform1f(wLoc.uFogStart, fogStart);
      gl.uniform3fv(wLoc.uFoliage, theme.fol);
      gl.uniform1f(wLoc.uFolAmt, theme.folAmt);
      gl.uniform3fv(wLoc.uBlossom, theme.blo);
      gl.uniform1f(wLoc.uBlossomAmt, theme.bloAmt);
      gl.uniform1f(wLoc.uSnow, theme.snow);
      gl.uniform1f(wLoc.uFogEnd, fogEnd);
      bindWorldAttribs(staticBuf);
      gl.drawArrays(gl.TRIANGLES, 0, staticCount);

      // ---- Passe 4 : Objets dynamiques (voitures, piétons, ciel vivant, GPS 3D, balises, particules) ----
      dynMB.reset();

      // Particules de turbo doubles (cyan + or) / freinage
      if (turbo && sp > 55) {
        const sx = -fy, sy = fx;
        for (const side of [-4.2, 4.2]) {
          const bx = car.x - fx * 27 + sx * side + (Math.random() - 0.5) * 3;
          const bz = car.y - fy * 27 + sy * side + (Math.random() - 0.5) * 3;
          const colP = Math.random() < 0.72 ? [0.20, 0.94, 1.0] : [1.0, 0.84, 0.25];
          spawnTrail(bx, 6.2 + Math.random() * 2, bz, -fx * 62, -fy * 62, colP, 3.6, 0.34);
        }
      } else if (car.brake && sp > 130 && Math.random() < 0.45) {
        const bx = car.x - fx * 20 + (Math.random() - 0.5) * 14;
        const bz = car.y - fy * 20 + (Math.random() - 0.5) * 14;
        spawnTrail(bx, 3, bz, -fx * 15, -fy * 15, [0.85, 0.85, 0.88], 3.0, 0.4);
      }

      // Ciel vivant : montgolfière colorée qui dérive paisiblement au-dessus de la ville
      {
        const bAng = timeSec * 0.045;
        const bx = (world.WW || 2400) * 0.52 + Math.cos(bAng) * 420;
        const bz = (world.WH || 2000) * 0.46 + Math.sin(bAng * 0.8) * 360;
        if (Math.hypot(bx - camState.x, bz - camState.z) < 2200) {
          const by = 225 + Math.sin(timeSec * 0.7) * 14;
          const bMat = night > 0.25 || dusk > 0.35 ? 2 : 0;
          // Enveloppe en trois bandes Le Labo (or, corail, turquoise)
          dynMB.cylinder(bx, by + 20, by + 44, bz, 18, 30, 10, [1.0, 0.80, 0.22], bMat, 1, false);
          dynMB.cylinder(bx, by + 44, by + 68, bz, 30, 26, 10, [0.96, 0.36, 0.32], bMat, 1, false);
          dynMB.cylinder(bx, by + 68, by + 84, bz, 26, 8, 10, [0.12, 0.78, 0.66], bMat, 1, true);
          // Brûleur lumineux + nacelle
          dynMB.box(bx - 3, by + 13, bz - 3, bx + 3, by + 19, bz + 3, [1.0, 0.76, 0.25], [1.0, 0.76, 0.25], 2, 2);
          dynMB.box(bx - 6.5, by, bz - 6.5, bx + 6.5, by + 10, bz + 6.5, [0.48, 0.34, 0.22], [0.38, 0.26, 0.16], 0, 0);
        }
      }

      // Oiseaux en vol plané le jour et au crépuscule
      if (night < 0.45) {
        const birdCol = dusk > 0.3 ? [0.22, 0.18, 0.28] : [0.96, 0.98, 1.0];
        for (let bi = 0; bi < 6; bi++) {
          const ba = timeSec * (0.22 + (bi % 3) * 0.04) + bi * 1.05;
          const br = 240 + (bi % 3) * 140;
          const bx = camState.tx + Math.cos(ba) * br;
          const bz = camState.tz + Math.sin(ba) * br;
          const by = 148 + (bi % 3) * 26 + Math.sin(timeSec * 1.4 + bi) * 8;
          const flap = Math.sin(timeSec * 7.5 + bi * 1.7) * 5.5;
          const tx = -Math.sin(ba), tz = Math.cos(ba);
          const rx = tz, rz = -tx;
          dynMB.tri(bx + tx * 5, by, bz + tz * 5, bx - tx * 3, by, bz - tz * 3, bx + rx * 10, by + flap, bz + rz * 10, birdCol, 0.92, 0);
          dynMB.tri(bx + tx * 5, by, bz + tz * 5, bx - tx * 3, by, bz - tz * 3, bx - rx * 10, by + flap, bz - rz * 10, birdCol, 0.92, 0);
        }
      }

      // Véhicules IA dans le champ proche
      const maxD = camMode === 'drone' ? 1900 : 1550;
      for (const c of ai) {
        if (Math.hypot(c.x - camState.x, c.y - camState.z) > maxD) continue;
        addVehicle3D(dynMB, c.type, c.x, c.y, c.a, c.col, { brake: c.brake, night: night > 0.25 });
      }
      // Véhicule du joueur (masqué en vue capot très proche si nécessaire — on garde le capot visible !)
      if (camMode !== 'hood') {
        addVehicle3D(dynMB, car.type, car.x, car.y, car.a, car.col, {
          brake: car.brake, rev: car.rev, night: night > 0.25, turbo: !!turbo, roll: camState.roll, pitch: camState.pitch
        });
      }

      // Piétons 3D animés
      for (const p of peds) {
        if (Math.hypot(p.x - camState.x, p.y - camState.z) > 950) continue;
        const c = hexRGB(p.col, 1);
        const bob = Math.abs(Math.sin(timeSec * 7 + p.s * 30)) * 2.2;
        dynMB.disc(p.x, 0.3, p.y, 4.5, 6, [0.05, 0.07, 0.12], 0.24);
        dynMB.cylinder(p.x, 1 + bob, 9 + bob, p.y, 3.2, 2.8, 6, c, 0);
        dynMB.cylinder(p.x, 9 + bob, 14 + bob, p.y, 2.6, 2.4, 6, [0.95, 0.78, 0.56], 0);
      }

      // Route GPS 3D lumineuse + chevrons animés
      if (route && route.p && route.p.length > 1) {
        const gpsCol = [0.22, 0.72, 1.0];
        const chevCol = [0.95, 0.99, 1.0];
        for (let k = 0; k < route.p.length - 1; k++) {
          const p0 = route.p[k], p1 = route.p[k + 1];
          const dx = p1.x - p0.x, dz = p1.y - p0.y, len = Math.hypot(dx, dz);
          if (len < 2) continue;
          const ux = dx / len, uz = dz / len, rx = -uz * 8, rz = ux * 8;
          dynMB.quad(
            p0.x - rx, 1.6, p0.y - rz,
            p0.x + rx, 1.6, p0.y + rz,
            p1.x + rx, 1.6, p1.y + rz,
            p1.x - rx, 1.6, p1.y - rz,
            0, 1, 0, gpsCol, 0.62, 2
          );
          // Chevrons lumineux glissants
          const step = 75, off = (timeSec * 90) % step;
          for (let d = off; d < len - 14; d += step) {
            const cx = p0.x + ux * d, cz = p0.y + uz * d;
            dynMB.tri(
              cx + ux * 14, 2.6, cz + uz * 14,
              cx - ux * 6 + rx * 1.1, 2.6, cz - uz * 6 + rz * 1.1,
              cx - ux * 6 - rx * 1.1, 2.6, cz - uz * 6 - rz * 1.1,
              chevCol, 0.92, 2
            );
          }
        }
      }

      // Balises 3D de mission (couleurs par département + cristal tournant + rayon lumineux)
      const pulse = (Math.sin(timeSec * 4) + 1) * 0.5;
      for (const mk of markers) {
        const col = mk.dest ? [0.10, 0.84, 0.68] : (mk.rgb || [1.0, 0.82, 0.22]);
        const rPulse = 28 + pulse * 8;
        dynMB.ring(mk.x, 1.8, mk.y, 20, rPulse, 20, col, 2, 0.72);
        // Pilier de lumière translucide visible de loin
        dynMB.cylinder(mk.x, 2, mk.dest ? 140 : 105, mk.y, 16, 4, 10, col, 2, 0.16, false);
        // Cristal 3D flottant qui tourne
        const cy = 34 + Math.sin(timeSec * 3.5) * 6;
        const rot = timeSec * 2.2;
        dynMB.rotBox(mk.x, mk.y, rot, -9, cy - 9, -9, 9, cy + 9, 9, col, 2, 0.95, 0.65, 0.65, cy);
      }

      // Halos lumineux des lampadaires au coucher du soleil et la nuit
      const lampGlow = Math.max(night, dusk * 0.55);
      if (lampGlow > 0.12 && lampsList.length) {
        const lampWarm = [1.0, 0.86, 0.52];
        const maxLampD = lowQ ? 560 : camMode === 'drone' ? 1200 : 880;
        for (let li = 0; li < lampsList.length; li++) {
          const l = lampsList[li];
          if (Math.hypot(l.x - camState.x, l.y - camState.z) > maxLampD) continue;
          dynMB.ring(l.x, 0.9, l.y, 0, 30, 12, lampWarm, 2, (0.22 + 0.10 * night) * lampGlow);
          dynMB.cylinder(l.x, 2, 34, l.y, 18, 3.2, 8, lampWarm, 2, (0.085 + 0.05 * night) * lampGlow, false);
          // ampoule lumineuse en haut du lampadaire
          if (!lowQ) dynMB.box(l.x - 3.6, 30.6, l.y - 3.6, l.x + 3.6, 35.4, l.y + 3.6, [1.0, 0.95, 0.72], [1.0, 0.95, 0.72], 2, 2, 0.9 * lampGlow);
        }
      }

      // Balises discrètes d'identité des quartiers
      if (districtBeacons.length) {
        const bAlpha = 0.10 + 0.12 * Math.max(night, dusk * 0.6);
        for (const db of districtBeacons) {
          if (Math.hypot(db.x - camState.x, db.y - camState.z) > 2200) continue;
          const dc = hexRGB(db.col, 1.0);
          dynMB.ring(db.x, 1.4, db.y, 26, 34 + pulse * 4, 16, dc, 2, bAlpha * 2.2);
          dynMB.cylinder(db.x, 4, 155, db.y, 8, 2, 8, dc, 2, bAlpha, false);
        }
      }

      // Feux tricolores : lampe allumée (rouge en haut, orange au milieu, vert en bas)
      if (state.lights) {
        for (const L of state.lights) {
          if (Math.hypot(L.x - camState.x, L.y - camState.z) > 1400) continue;
          for (const p of L.poles) {
            const st = L.s[p.ax];
            const y = st === 'r' ? 45.5 : st === 'y' ? 40 : 34.5;
            const c = st === 'r' ? [1.0, 0.18, 0.16] : st === 'y' ? [1.0, 0.74, 0.12] : [0.18, 0.95, 0.42];
            dynMB.box(p.x - 3.6, y - 2.4, p.y - 3.6, p.x + 3.6, y + 2.4, p.y + 3.6, c, c, 2, 2);
          }
        }
      }

      // Grande roue et éoliennes qui tournent
      for (const s of wheels) {
        if (Math.hypot(s.x - camState.x, s.y - camState.z) > 1800) continue;
        const Hc = 98, R = 78, N = 24, rot = timeSec * 0.25, rim = [0.92, 0.36, 0.56], spoke = [0.86, 0.88, 0.94];
        for (const z of [s.y - 7, s.y + 7]) {
          for (let k = 0; k < N; k++) {
            const a0 = rot + k / N * TAU, a1 = rot + (k + 1) / N * TAU;
            const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
            dynMB.quad(s.x + c0 * R, Hc + s0 * R, z, s.x + c1 * R, Hc + s1 * R, z, s.x + c1 * (R - 4), Hc + s1 * (R - 4), z, s.x + c0 * (R - 4), Hc + s0 * (R - 4), z, 0, 0, 1, rim, 1, night > 0.25 ? 2 : 0);
          }
          for (let k = 0; k < 8; k++) {
            const a = rot + k / 8 * TAU, ca = Math.cos(a), sa = Math.sin(a), px = -sa * 1.4, py = ca * 1.4;
            dynMB.quad(s.x + px, Hc + py, z, s.x - px, Hc - py, z, s.x + ca * R - px, Hc + sa * R - py, z, s.x + ca * R + px, Hc + sa * R + py, z, 0, 0, 1, spoke, 1, 0);
          }
        }
        const cab = [[1.0, 0.42, 0.60], [1.0, 0.69, 0.0], [0.29, 0.66, 1.0], [0.10, 0.76, 0.65], [0.65, 0.42, 1.0], [1.0, 0.54, 0.24]];
        for (let k = 0; k < 12; k++) {
          const a = rot + k / 12 * TAU, px = s.x + Math.cos(a) * R, py = Hc + Math.sin(a) * R;
          dynMB.box(px - 7, py - 15, s.y - 6, px + 7, py - 2, s.y + 6, cab[k % 6], cab[k % 6], 0, 0);
        }
      }
      for (let ti = 0; ti < turbines.length; ti++) {
        const s = turbines[ti];
        if (Math.hypot(s.x - camState.x, s.y - camState.z) > 1800) continue;
        const rot = timeSec * 1.5 + ti * 0.9, hz = s.y - 15, hy = 123, white = [0.97, 0.98, 1.0];
        for (let k = 0; k < 3; k++) {
          const a = rot + k * TAU / 3, ca = Math.cos(a), sa = Math.sin(a), px = -sa * 4.5, py = ca * 4.5;
          dynMB.tri(s.x + px, hy + py, hz, s.x - px, hy - py, hz, s.x + ca * 62, hy + sa * 62, hz, white, 1, 0);
        }
        dynMB.box(s.x - 3.5, hy - 3.5, hz - 2, s.x + 3.5, hy + 3.5, hz + 2, [0.86, 0.88, 0.92], [0.86, 0.88, 0.92], 0, 0);
      }

      // Étoiles du savoir : diamant doré flottant + rayon de lumière
      if (state.kstars) {
        for (const k of state.kstars) {
          if (Math.hypot(k.x - camState.x, k.y - camState.z) > 1500) continue;
          const gold = [1.0, 0.84, 0.22];
          const cy = 30 + Math.sin(timeSec * 3 + k.id) * 5;
          dynMB.ring(k.x, 1.6, k.y, 14, 20 + pulse * 5, 18, gold, 2, 0.6);
          dynMB.cylinder(k.x, 2, 95, k.y, 7, 2, 8, gold, 2, 0.13, false);
          dynMB.rotBox(k.x, k.y, timeSec * 2 + k.id, -8, cy - 8, -8, 8, cy + 8, 8, gold, 2, 0.95, 0.78, 0.62, cy);
        }
      }

      // Météo de la saison (pétales, feuilles, neige, poussière dorée)
      updateWeather(dt || 0.016, timeSec || 0);

      // Faisceaux de phares visibles (cônes lumineux légers) au crépuscule et la nuit
      const beamAmt = Math.max(night, dusk * 0.45);
      if (beamAmt > 0.08) {
        const beamCol = [1.0, 0.95, 0.74];
        const cone = (cx, cz, a, len, w) => {
          const fx2 = Math.cos(a), fz2 = Math.sin(a), sx2 = -fz2, sz2 = fx2;
          const x0 = cx + fx2 * 24, z0 = cz + fz2 * 24;
          for (const sd of [-6, 6]) {
            const ox = sx2 * sd, oz = sz2 * sd;
            const ax = x0 + ox - sx2 * 3.2, az = z0 + oz - sz2 * 3.2, bx2 = x0 + ox + sx2 * 3.2, bz2 = z0 + oz + sz2 * 3.2;
            const ex = x0 + ox + fx2 * len, ez = z0 + oz + fz2 * len;
            dynMB.tri(ax, 3.2, az, bx2, 3.2, bz2, ex + sx2 * w, 1.2, ez + sz2 * w, beamCol, 0.13 * beamAmt, 2);
            dynMB.tri(bx2, 3.2, bz2, ex - sx2 * w, 1.2, ez - sz2 * w, ex + sx2 * w, 1.2, ez + sz2 * w, beamCol, 0.13 * beamAmt, 2);
          }
        };
        cone(car.x, car.y, car.a, 170, 13);
        if (!lowQ) for (const c of ai) {
          if (Math.hypot(c.x - camState.x, c.y - camState.z) > 700) continue;
          cone(c.x, c.y, c.a, 120, 10);
        }
      }

      // Guides de la ville (personnages low-poly procéduraux, sans visage réaliste)
      if (state.guides) {
        for (const g of state.guides) {
          if (Math.hypot(g.x - camState.x, g.y - camState.z) > 1100) continue;
          const bob = Math.sin(timeSec * 2.2 + g.ph) * 0.8;
          const shirt = g.col, pants = [0.16, 0.19, 0.30], skin = g.skin, hair = g.hair;
          dynMB.disc(g.x, 0.35, g.y, 9, 10, [0.05, 0.07, 0.12], 0.26);
          // anneau lumineux au sol pour les repérer
          dynMB.ring(g.x, 0.6, g.y, 11, 14 + Math.sin(timeSec * 3 + g.ph) * 1.5, 18, shirt, 2, 0.55);
          const face = Math.atan2(car.y - g.y, car.x - g.x);
          // jambes
          dynMB.rotBox(g.x, g.y, face, -2.2, 0.5, -4.6, 2.2, 9, -1.2, pants, 0);
          dynMB.rotBox(g.x, g.y, face, -2.2, 0.5, 1.2, 2.2, 9, 4.6, pants, 0);
          // corps + bras
          dynMB.rotBox(g.x, g.y, face, -3.4, 9 + bob, -5.6, 3.4, 20 + bob, 5.6, shirt, 0);
          dynMB.rotBox(g.x, g.y, face, -2.6, 11 + bob, -7.8, 2.6, 19.5 + bob, -5.6, shirt, 0);
          const wave = g.near ? Math.sin(timeSec * 7) * 0.6 : 0;
          dynMB.rotBox(g.x, g.y, face, -2.6, 11 + bob, 5.6, 2.6, 19.5 + bob + (g.near ? 8 : 0), 7.8 + (g.near ? 1 : 0), shirt, 0, 1, wave, 0, 19 + bob);
          // tête stylisée (casquette colorée, pas de traits réalistes)
          dynMB.rotBox(g.x, g.y, face, -3.3, 20.4 + bob, -3.3, 3.3, 27 + bob, 3.3, skin, 0);
          dynMB.rotBox(g.x, g.y, face, -3.6, 26.4 + bob, -3.6, 3.6, 28.6 + bob, 3.6, hair, 0);
          dynMB.rotBox(g.x, g.y, face, 3.0, 25.6 + bob, -3.8, 6.4, 26.8 + bob, 3.8, hair, 0);
          // bulle « ! » flottante
          const qy = 36 + Math.sin(timeSec * 2.6 + g.ph) * 2;
          dynMB.rotBox(g.x, g.y, timeSec * 1.4 + g.ph, -3.2, qy - 3.2, -3.2, 3.2, qy + 3.2, 3.2, [1.0, 0.82, 0.22], 2, 0.95, 0.7, 0.7, qy);
        }
      }

      // Poussière / particules de vitesse derrière la voiture
      if (!lowQ && sp > 150 && !turbo && Math.random() < (sp > 230 ? 0.7 : 0.35)) {
        const bx = car.x - fx * 26 + (Math.random() - 0.5) * 16, bz = car.y - fy * 26 + (Math.random() - 0.5) * 16;
        spawnTrail(bx, 2.5, bz, -fx * 20 + (Math.random() - 0.5) * 20, -fy * 20 + (Math.random() - 0.5) * 20, night > 0.4 ? [0.55, 0.58, 0.66] : [0.86, 0.84, 0.78], 2.4, 0.5);
      }

      // Particules (turbo / freinage / confettis)
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life -= dt;
        if (pt.life <= 0) { particles.splice(i, 1); continue; }
        pt.vy -= pt.grav * dt;
        pt.x += pt.vx * dt; pt.y = Math.max(1, pt.y + pt.vy * dt); pt.z += pt.vz * dt;
        const al = clamp(pt.life / pt.maxLife, 0, 1);
        const s = pt.size * (0.5 + 0.5 * al);
        dynMB.box(pt.x - s, pt.y - s, pt.z - s, pt.x + s, pt.y + s, pt.z + s, pt.col, pt.col, 2, 2, al);
      }

      if (window.VilleNeon) { try { window.VilleNeon.drawDynamic(dynMB, { car, dt, timeSec, low: lowQ, camMode, roll: camState.roll }); } catch (e) { if (!window.__neonErr) { window.__neonErr = String(e); console.warn('neon draw', e); } } }
      if (dynMB.count > 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
        gl.bufferData(gl.ARRAY_BUFFER, dynMB.data.subarray(0, dynMB.count * STRIDE), gl.DYNAMIC_DRAW);
        bindWorldAttribs(dynBuf);
        gl.drawArrays(gl.TRIANGLES, 0, dynMB.count);
      }
    }

    function project(wx, wy, wz, cssW, cssH) {
      const m = lastVP;
      const cx = m[0] * wx + m[4] * wy + m[8] * wz + m[12];
      const cy = m[1] * wx + m[5] * wy + m[9] * wz + m[13];
      const cw = m[3] * wx + m[7] * wy + m[11] * wz + m[15];
      if (cw <= 6) return null;
      return {
        x: (cx / cw * 0.5 + 0.5) * cssW,
        y: (0.5 - cy / cw * 0.5) * cssH,
        depth: cw
      };
    }

    return {
      renderFrame,
      project,
      snapCamera,
      spawnConfetti,
      setTheme,
      get theme() { return themeN; },
      getCamPos: () => ({ x: camState.x, y: camState.y, z: camState.z }),
      setQuality: (q) => { lowQ = q === 'low'; },
      get quality() { return lowQ ? 'low' : 'high'; },
      stats: { staticTris: Math.round(staticCount / 3) }
    };
  };
})();
