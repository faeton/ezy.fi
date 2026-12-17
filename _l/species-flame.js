/* parked-landing look species-flame */
(function(){
/* gen-flame.js — "Flame specimens" (team Claude, id flame), 2026-11-21.
   Fractal flames after Scott Draves (IFS of affine maps + nonlinear variations, chaos game into a
   log-density + colour histogram), constrained into compact, symmetric creatures and developed like a plate. */
(function () {
  'use strict';
  var ID = 'flame';

  // ---- variations (flam3 numbering not kept; names + formulas are flam3's) ----
  var VN = ['linear', 'sinusoidal', 'spherical', 'swirl', 'horseshoe', 'polar', 'handkerchief', 'heart', 'disc',
    'spiral', 'hyperbolic', 'diamond', 'julia', 'bubble', 'eyefish', 'power', 'cosine', 'cylinder', 'fisheye', 'ex'];
  var VAB = ['lin', 'sin', 'sph', 'swl', 'hrs', 'pol', 'hkf', 'hrt', 'dsc', 'spi', 'hyp', 'dia', 'jul', 'bub', 'eye',
    'pow', 'cos', 'cyl', 'fsh', 'ex'];
  // Latin epithet for the dominant variation (the "family" line on the plate).
  var VLAT = ['Simplex', 'Undulata', 'Globosa', 'Vorticosa', 'Hippocrepis', 'Polaris', 'Velata', 'Cordata', 'Disciformis',
    'Spiralis', 'Hyperbola', 'Rhombica', 'Gemina', 'Bullata', 'Oculata', 'Potens', 'Cosinea', 'Columnaris', 'Lentis', 'Cruciata'];
  var NEED_ATAN = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1];
  // The genetic code: each character names one variation. Vowels get the round, soft ones.
  var CODE = {
    a: 2, b: 13, c: 16, d: 8, e: 14, f: 18, g: 12, h: 7, i: 1, j: 12, k: 6, l: 0, m: 4, n: 9, o: 3, p: 5, q: 15,
    r: 19, s: 3, t: 6, u: 13, v: 4, w: 9, x: 19, y: 1, z: 11,
    '0': 2, '1': 0, '2': 10, '3': 11, '4': 15, '5': 17, '6': 9, '7': 7, '8': 13, '9': 12, '-': 1
  };

  // ---- palettes: TLD -> family. Stops are all fairly bright: dim regions come from density, not colour. ----
  var PAL = {
    abyss: { bg: [3, 7, 16], ink: '#9fe6ff', stops: ['#2346d8', '#17a6e8', '#45e3d6', '#d8fbff'] },
    ember: { bg: [12, 5, 4], ink: '#ffc98a', stops: ['#b3200e', '#f2541b', '#ffa833', '#fff0c2'] },
    aurora: { bg: [3, 11, 10], ink: '#a8f0d4', stops: ['#0f9a76', '#3fe0a8', '#8fa8ff', '#f3eaff'] },
    orchid: { bg: [11, 4, 14], ink: '#f6b8e6', stops: ['#8b2bd0', '#e03fae', '#ff8bc6', '#fff0f7'] },
    amber: { bg: [10, 8, 4], ink: '#f0d49a', stops: ['#8f4f10', '#d98d22', '#f3cd6c', '#fffbe8'] },
    nacre: { bg: [6, 7, 14], ink: '#d9d4ff', stops: ['#5266e0', '#c27ae0', '#ffb3a8', '#fff8e6'] },
    venom: { bg: [5, 10, 4], ink: '#d6f78a', stops: ['#2f9c22', '#8fe02f', '#e6f55a', '#fbffe0'] },
    coral: { bg: [12, 5, 7], ink: '#ffc0b0', stops: ['#c22f4f', '#ff7a5c', '#ffc59e', '#c8fff4'] },
    glacier: { bg: [5, 8, 12], ink: '#cfe6ff', stops: ['#5a7bb5', '#8fc3f0', '#d5ecff', '#ffffff'] }
  };
  var TLDPAL = {
    com: 'nacre', nu: 'abyss', se: 'aurora', ac: 'venom', is: 'glacier', md: 'amber', rocks: 'ember', uk: 'coral',
    si: 'aurora', ai: 'orchid', mt: 'coral', cy: 'amber', it: 'ember', gg: 'venom', org: 'aurora', ua: 'amber',
    net: 'abyss', io: 'abyss', de: 'glacier', pl: 'coral', run: 'ember', li: 'glacier', ch: 'glacier'
  };
  var PALKEYS = Object.keys(PAL);

  function fnv(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function mul32(seed) {
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function roman(n) {
    var v = [50, 40, 10, 9, 5, 4, 1], s = ['L', 'XL', 'X', 'IX', 'V', 'IV', 'I'], o = '';
    for (var i = 0; i < v.length; i++) while (n >= v[i]) { o += s[i]; n -= v[i]; }
    return o;
  }
  function buildPalette(fam) {
    var st = PAL[fam].stops.map(hex), out = new Float32Array(256 * 3);
    for (var i = 0; i < 256; i++) {
      var t = i / 255 * (st.length - 1), k = Math.min(st.length - 2, Math.floor(t)), f = t - k;
      for (var c = 0; c < 3; c++) out[i * 3 + c] = (st[k][c] * (1 - f) + st[k + 1][c] * f) / 255;
    }
    return out;
  }

  // ---- genome: name -> species ----
  function species(ctx) {
    var st = ctx.stable;
    var sld = (ctx.sld || 'x').toLowerCase();
    var chars = []; for (var i = 0; i < sld.length; i++) if (CODE[sld[i]] !== undefined) chars.push(sld[i]);
    if (!chars.length) chars = ['x'];
    var L = chars.length, V = 0, vsum = 0, csum = 0;
    for (i = 0; i < L; i++) { csum += chars[i].charCodeAt(0); if ('aeiouy'.indexOf(chars[i]) >= 0) { V++; vsum += chars[i].charCodeAt(0); } }
    var nMaps = Math.max(2, Math.min(5, Math.round(L / 3) + 1));
    var kind = [0, 0, 1, 2, 0][(V + 2 * L) % 5]; // 0 bilateral (3 in 5), 1 dihedral radial, 2 chiral radial
    var order = kind === 0 ? 1 : [3, 4, 5, 6, 5, 7, 8, 6][(V ? vsum : csum) % 8];
    var tl = ctx.tld.split('.').pop();
    var fam = TLDPAL[tl] || PALKEYS[fnv(tl) % PALKEYS.length];
    var letters = [];
    for (var m = 0; m < nMaps; m++) letters.push([]);
    for (i = 0; i < L; i++) letters[i % nMaps].push(chars[i]);
    var base = [];
    for (m = 0; m < nMaps; m++) {
      var vw = {};
      for (var j = 0; j < letters[m].length; j++) {
        var ch = letters[m][j], code = ch.charCodeAt(0), v = CODE[ch];
        vw[v] = (vw[v] || 0) + 0.5 + ((code * 13) % 7) / 7;
      }
      base.push({ letters: letters[m].join(''), vw: vw });
    }
    var attempts = [];
    for (i = 0; i < 64; i++) attempts.push((st() * 4294967296) >>> 0);
    var linBase = 0.1 + 0.35 * st();
    var gamma = 1.5 + 0.6 * st();
    var plate = 1 + (ctx.hash % 49);
    var best = null, bestScore = -2;
    for (var a = 0; a < attempts.length; a++) {
      var G = makeGenome(base, attempts[a], linBase, kind, order, ctx.hash);
      var sc = score(G, 9000 + a);
      if (sc > bestScore) { bestScore = sc; best = G; }
      if (sc > 0.85 || (a >= 23 && bestScore > 0.55) || (a >= 40 && bestScore > 0.35)) break;
    }
    return { G: best, score: bestScore, fam: fam, kind: kind, order: order, nMaps: nMaps, chars: chars, V: V, gamma: gamma, plate: plate, base: base };
  }

  function makeGenome(base, aseed, linBase, kind, order, hash) {
    var maps = [];
    for (var m = 0; m < base.length; m++) {
      var r = mul32(fnv(base[m].letters + '|' + m) ^ aseed ^ hash);
      var th = r() * 6.2832, ph = r() * 6.2832;
      var s1 = 0.35 + 0.5 * r(), s2 = s1 * (0.55 + 0.5 * r());
      if (s2 > 0.92) s2 = 0.92;
      var c1 = Math.cos(th), sn1 = Math.sin(th), c2 = Math.cos(ph), sn2 = Math.sin(ph);
      // M = R(th) * diag(s1, s2) * R(ph): linear part always contracts.
      var A = c1 * s1 * c2 - sn1 * s2 * sn2, B = -c1 * s1 * sn2 - sn1 * s2 * c2;
      var C = sn1 * s1 * c2 + c1 * s2 * sn2, D = -sn1 * s1 * sn2 + c1 * s2 * c2;
      var tr = 0.25 + 0.75 * r(), ta = r() * 6.2832;
      var vars = [], ws = [], sum = 0;
      var lw = linBase * (0.6 + 0.8 * r());
      vars.push(0); ws.push(lw); sum += lw;
      for (var k in base[m].vw) { var vi = +k; var w = base[m].vw[k] * (0.7 + 0.6 * r()); if (vi === 0) { ws[0] += w; } else { vars.push(vi); ws.push(w); } sum += w; }
      for (k = 0; k < ws.length; k++) ws[k] /= sum;
      maps.push({ a: A, b: B, c: tr * Math.cos(ta), d: C, e: D, f: tr * Math.sin(ta), vars: vars, ws: ws,
        w: 0.45 + r(), col: (m + 0.15 + 0.7 * r()) / base.length, cs: 0.35 + 0.3 * r() });
    }
    return { maps: maps, kind: kind, order: order };
  }

  function mutate(G, rnd, amp) {
    var maps = G.maps.map(function (p) {
      var q = {}; for (var k in p) q[k] = p[k];
      q.a += amp * (rnd() * 2 - 1); q.b += amp * (rnd() * 2 - 1); q.d += amp * (rnd() * 2 - 1); q.e += amp * (rnd() * 2 - 1);
      q.c += amp * 1.6 * (rnd() * 2 - 1); q.f += amp * 1.6 * (rnd() * 2 - 1);
      var s = 0; q.ws = p.ws.map(function (w) { var v = w * (1 + 3 * amp * (rnd() * 2 - 1)); s += v; return v; });
      q.ws = q.ws.map(function (w) { return w / s; });
      q.w = p.w * (1 + 3 * amp * (rnd() * 2 - 1));
      q.col = Math.min(1, Math.max(0, p.col + amp * (rnd() * 2 - 1)));
      return q;
    });
    return { maps: maps, kind: G.kind, order: G.order };
  }

  // ---- compile a genome into flat typed arrays for the chaos game ----
  function compile(G) {
    var n = G.maps.length, P = new Float64Array(n * 8), vo = [0], vi = [], vw = [], wsum = 0, i, k;
    var atan = new Uint8Array(n);
    for (i = 0; i < n; i++) wsum += G.maps[i].w;
    var pick = new Uint8Array(256), acc = 0, j = 0;
    for (i = 0; i < n; i++) {
      var p = G.maps[i];
      P.set([p.a, p.b, p.c, p.d, p.e, p.f, p.col, p.cs], i * 8);
      for (k = 0; k < p.vars.length; k++) { vi.push(p.vars[k]); vw.push(p.ws[k]); if (NEED_ATAN[p.vars[k]]) atan[i] = 1; }
      vo.push(vi.length);
      acc += p.w / wsum;
      while (j < 256 && j < Math.round(acc * 256)) pick[j++] = i;
    }
    while (j < 256) pick[j++] = n - 1;
    var ng = G.kind === 0 ? 2 : G.kind === 1 ? G.order * 2 : G.order;
    var gc = new Float64Array(ng), gs = new Float64Array(ng), gm = new Uint8Array(ng);
    for (i = 0; i < ng; i++) {
      var rot = G.kind === 0 ? 0 : (i % G.order) * 2 * Math.PI / G.order;
      gc[i] = Math.cos(rot); gs[i] = Math.sin(rot);
      gm[i] = G.kind === 0 ? i : G.kind === 1 ? (i >= G.order ? 1 : 0) : 0;
    }
    return { P: P, vo: Int32Array.from(vo), vi: Int32Array.from(vi), vw: Float64Array.from(vw), atan: atan, pick: pick, ng: ng, gc: gc, gs: gs, gm: gm };
  }

  // The chaos game. state = {x,y,c,s,fuse}. If H is given, splats into the histogram; else stores points.
  function iterate(K, st, n, H, pts) {
    var P = K.P, vo = K.vo, vi = K.vi, vw = K.vw, atan = K.atan, pick = K.pick, ng = K.ng, gc = K.gc, gs = K.gs, gm = K.gm;
    var x = st.x, y = st.y, c = st.c, s = st.s | 0, fuse = st.fuse;
    var dens, cr, cg, cb, pal, W = 0, Hh = 0, ox = 0, oy = 0, sc = 0, vc = 1, vs = 0, np = 0;
    if (H) { dens = H.dens; cr = H.r; cg = H.g; cb = H.b; pal = H.pal; W = H.W; Hh = H.H; ox = H.ox; oy = H.oy; sc = H.sc; vc = H.vc; vs = H.vs; }
    for (var it = 0; it < n; it++) {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      var r32 = (t ^ (t >>> 14)) >>> 0;
      var mi = pick[r32 & 255], o = mi * 8;
      var tx = P[o] * x + P[o + 1] * y + P[o + 2], ty = P[o + 3] * x + P[o + 4] * y + P[o + 5];
      var r2 = tx * tx + ty * ty + 1e-12, r = Math.sqrt(r2), th = atan[mi] ? Math.atan2(tx, ty) : 0;
      var nx = 0, ny = 0;
      for (var q = vo[mi], qe = vo[mi + 1]; q < qe; q++) {
        var w = vw[q], ux, uy;
        switch (vi[q]) {
          case 0: ux = tx; uy = ty; break;
          case 1: ux = Math.sin(tx); uy = Math.sin(ty); break;
          case 2: ux = tx / r2; uy = ty / r2; break;
          case 3: { var sr = Math.sin(r2), cr2 = Math.cos(r2); ux = tx * sr - ty * cr2; uy = tx * cr2 + ty * sr; break; }
          case 4: ux = (tx - ty) * (tx + ty) / r; uy = 2 * tx * ty / r; break;
          case 5: ux = th / Math.PI; uy = r - 1; break;
          case 6: ux = r * Math.sin(th + r); uy = r * Math.cos(th - r); break;
          case 7: ux = r * Math.sin(th * r); uy = -r * Math.cos(th * r); break;
          case 8: { var k8 = th / Math.PI; ux = k8 * Math.sin(Math.PI * r); uy = k8 * Math.cos(Math.PI * r); break; }
          case 9: ux = (Math.cos(th) + Math.sin(r)) / r; uy = (Math.sin(th) - Math.cos(r)) / r; break;
          case 10: ux = Math.sin(th) / r; uy = r * Math.cos(th); break;
          case 11: ux = Math.sin(th) * Math.cos(r); uy = Math.cos(th) * Math.sin(r); break;
          case 12: { var jr = Math.sqrt(r), ja = Math.atan2(ty, tx) * 0.5 + ((r32 >>> 16) & 1) * Math.PI; ux = jr * Math.cos(ja); uy = jr * Math.sin(ja); break; }
          case 13: { var bk = 4 / (r2 + 4); ux = tx * bk; uy = ty * bk; break; }
          case 14: { var ek = 2 / (r + 1); ux = tx * ek; uy = ty * ek; break; }
          case 15: { var pk = Math.pow(r, tx / r); ux = pk * ty / r; uy = pk * tx / r; break; }
          case 16: { var cy1 = Math.min(8, Math.max(-8, ty)); ux = Math.cos(Math.PI * tx) * Math.cosh(cy1); uy = -Math.sin(Math.PI * tx) * Math.sinh(cy1); break; }
          case 17: ux = Math.sin(tx); uy = ty; break;
          case 18: { var fk = 2 / (r + 1); ux = fk * ty; uy = fk * tx; break; }
          default: { var p0 = Math.sin(th + r), p1 = Math.cos(th - r), a3 = p0 * p0 * p0, b3 = p1 * p1 * p1; ux = r * (a3 + b3); uy = r * (a3 - b3); }
        }
        nx += w * ux; ny += w * uy;
      }
      // symmetry group element, fed back (Draves): the attractor itself becomes symmetric
      var g = ((r32 >>> 17) % ng);
      if (gm[g]) nx = -nx;
      x = nx * gc[g] - ny * gs[g]; y = nx * gs[g] + ny * gc[g];
      c += (P[o + 6] - c) * P[o + 7];
      if (!(x > -1e5 && x < 1e5 && y > -1e5 && y < 1e5)) {
        x = ((r32 & 0xffff) / 32768) - 1; y = ((r32 >>> 16) / 32768) - 1; fuse = 12; continue;
      }
      if (fuse > 0) { fuse--; continue; }
      if (H) {
        var fx = ox + (x * vc - y * vs) * sc, fy = oy - (x * vs + y * vc) * sc;
        if (fx >= 0 && fx < W && fy >= 0 && fy < Hh) {
          var pi = (fy | 0) * W + (fx | 0), ci = ((c * 255) | 0) * 3;
          dens[pi] += 1; cr[pi] += pal[ci]; cg[pi] += pal[ci + 1]; cb[pi] += pal[ci + 2];
        }
      } else if (pts) { pts[np * 2] = x; pts[np * 2 + 1] = y; np++; }
    }
    st.x = x; st.y = y; st.c = c; st.s = s; st.fuse = fuse;
    return np;
  }

  function sample(G, seed, n) {
    var K = compile(G), pts = new Float64Array(n * 2), stt = { x: 0.1, y: 0.05, c: 0.5, s: seed | 0, fuse: 20 };
    var np = iterate(K, stt, n + 20, null, pts);
    return pts.subarray(0, np * 2);
  }

  function pct(arr, p) { var a = Float64Array.from(arr).sort(); return a[Math.min(a.length - 1, Math.max(0, Math.floor(p * (a.length - 1))))]; }

  // extents of a symmetric attractor about the origin: radial -> radius, bilateral -> half-width + y range
  function extents(pts, kind) {
    var n = pts.length / 2, step = Math.max(1, Math.floor(n / 4000)), ax = [], ay = [], rr = [];
    for (var i = 0; i < n; i += step) { var x = pts[i * 2], y = pts[i * 2 + 1]; ax.push(Math.abs(x)); ay.push(y); rr.push(Math.sqrt(x * x + y * y)); }
    if (kind === 0) {
      var hw = pct(ax, 0.995), y0 = pct(ay, 0.004), y1 = pct(ay, 0.996);
      return { w: 2 * hw, h: y1 - y0, cx: 0, cy: (y0 + y1) / 2 };
    }
    var R = pct(rr, 0.994);
    return { w: 2 * R, h: 2 * R, cx: 0, cy: 0, R: R };
  }

  // Aesthetic fitness of a genome: filled-but-structured, compact, not a dot with a halo, not a line.
  // Two independent previews, keep the worse: heavy-tailed attractors give noisy single estimates.
  function score(G, seed) {
    var a = score1(G, seed), last = score.last, b = a > 0 ? score1(G, seed + 77777) : a;
    if (a < b) score.last = last;
    return Math.min(a, b);
  }
  function score1(G, seed) {
    var pts = sample(G, seed, 10000), n = pts.length / 2;
    if (n < 8000) return -1;
    var E = extents(pts, G.kind);
    if (!(E.w > 1e-3 && E.h > 1e-3) || !isFinite(E.w + E.h)) return -1;
    var GN = 44, cells = new Uint16Array(GN * GN), x0 = E.cx - E.w / 2, y0 = E.cy - E.h / 2, inside = 0, central = 0, core = 0;
    var rc = 0.12 * Math.max(E.w, E.h) / 2;
    for (var i = 0; i < n; i++) {
      var x = pts[i * 2], y = pts[i * 2 + 1];
      var gx = Math.floor((x - x0) / E.w * GN), gy = Math.floor((y - y0) / E.h * GN);
      if (gx >= 0 && gx < GN && gy >= 0 && gy < GN) { inside++; if (cells[gy * GN + gx] < 65535) cells[gy * GN + gx]++; }
      var dx = x - E.cx, dy = y - E.cy, dd = dx * dx + dy * dy; if (dd < rc * rc) central++; if (dd < 6.25 * rc * rc) core++;
    }
    var filled = 0, tot = 0;
    for (var gy2 = 0; gy2 < GN; gy2++) for (var gx2 = 0; gx2 < GN; gx2++) {
      if (G.kind !== 0) { var u = (gx2 + 0.5) / GN * 2 - 1, v = (gy2 + 0.5) / GN * 2 - 1; if (u * u + v * v > 1) continue; }
      tot++; if (cells[gy2 * GN + gx2] > 1) filled++;
    }
    var f = filled / tot, c = central / n, asp = Math.max(E.w, E.h) / Math.min(E.w, E.h);
    var s = Math.exp(-Math.pow((f - 0.42) / 0.17, 2));
    if (asp > 2.0) s *= Math.exp(-(asp - 2.0) * 1.2);
    if (c > 0.3) s *= Math.max(0, 1 - (c - 0.3) * 2);
    var c30 = core / n; if (c30 > 0.45) s *= Math.max(0.1, 1 - (c30 - 0.45) * 2.5); // glowing ball in a haze
    if (G.kind === 0 && E.h > E.w * 1.9) s *= 0.7; // moths/angels read better wide-ish or square
    // structure: a creature has dense veins and thin membranes, not an even glowing disc
    var m1 = 0, m2 = 0, nf = 0;
    for (var q = 0; q < cells.length; q++) if (cells[q] > 1) { m1 += cells[q]; m2 += cells[q] * cells[q]; nf++; }
    m1 /= nf; var cv = Math.sqrt(Math.max(0, m2 / nf - m1 * m1)) / m1;
    s *= Math.min(1, Math.max(0.15, (cv - 0.45) / 0.6));
    // one body: bilateral forms need tissue along the midline, or they fall apart into mirrored islands
    var spine = 1;
    if (G.kind === 0) {
      var rowsAny = 0, rowsMid = 0, h0 = GN / 2 - 2, thr = Math.max(2, m1 * 0.25);
      for (gy2 = 0; gy2 < GN; gy2++) {
        var any = 0, mid = 0;
        for (gx2 = 0; gx2 < GN; gx2++) if (cells[gy2 * GN + gx2] > thr) { any = 1; if (gx2 >= h0 && gx2 < h0 + 4) mid = 1; }
        rowsAny += any; rowsMid += mid;
      }
      spine = rowsMid / Math.max(1, rowsAny);
      s *= Math.min(1, Math.max(0.1, Math.pow(spine / 0.7, 2)));
    }
    // no empty bands: a body whose parts float apart reads as several things, not one creature
    var thr2 = Math.max(2, m1 * 0.2), first = -1, last = -1, rowOn = [];
    for (gy2 = 0; gy2 < GN; gy2++) {
      var on = 0; for (gx2 = 0; gx2 < GN; gx2++) if (cells[gy2 * GN + gx2] > thr2) { on = 1; break; }
      rowOn.push(on); if (on) { if (first < 0) first = gy2; last = gy2; }
    }
    var gaps = 0; for (gy2 = first; gy2 <= last && first >= 0; gy2++) if (!rowOn[gy2]) gaps++;
    var gapf = gaps / Math.max(1, last - first + 1);
    s *= Math.max(0.15, 1 - 4 * gapf);
    score.last = {c30: c30, gapf: gapf,  f: f, c: c, asp: asp, cv: cv, spine: spine };
    return s;
  }

  function individual(sp, rnd) {
    var amp = 0.06, G = sp.G, s0 = sp.score;
    var mseed = (rnd() * 4294967296) >>> 0;
    for (var t = 0; t < 5; t++) {
      var r = mul32(mseed + t * 7919);
      var M = mutate(sp.G, r, amp);
      var s = score(M, 4242);
      if (s > Math.max(0.25, s0 * 0.6)) { G = M; break; }
      amp *= 0.55;
    }
    return G;
  }

  var STYLE = '[data-gen=flame]{background:#05070c;font-family:"JetBrains Mono",ui-monospace,monospace;color:var(--fl-ink)}' +
    '[data-gen=flame] canvas.fl-c{position:absolute;left:0;top:0;width:100%;height:100%;display:block;transform-origin:50% 50%}' +
    '[data-gen=flame] canvas.fl-c.fl-live{animation:flame-breathe 9s ease-in-out infinite}' +
    '@keyframes flame-breathe{0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.014);filter:brightness(1.07) saturate(1.05)}}' +
    '[data-gen=flame] .fl-l{position:absolute;pointer-events:none;font-size:10.5px;letter-spacing:.08em;line-height:1.5;opacity:.82;text-shadow:0 0 6px rgba(0,0,0,.9)}' +
    '[data-gen=flame] .fl-tl{left:16px;top:13px}' +
    '[data-gen=flame] .fl-tl b{font-weight:400;text-transform:uppercase;letter-spacing:.22em;opacity:.75}' +
    '[data-gen=flame] .fl-tl i{display:block;font-family:"Source Serif 4",Georgia,serif;font-size:15px;letter-spacing:.01em;opacity:1}' +
    '[data-gen=flame] .fl-tr{right:16px;top:13px;text-align:right;text-transform:uppercase}' +
    '[data-gen=flame] .fl-bl{left:16px;bottom:12px}' +
    '[data-gen=flame] .fl-bar{height:1px;background:currentColor;margin-bottom:4px;position:relative}' +
    '[data-gen=flame] .fl-bar:before,[data-gen=flame] .fl-bar:after{content:"";position:absolute;top:-3px;width:1px;height:7px;background:currentColor}' +
    '[data-gen=flame] .fl-bar:before{left:0}[data-gen=flame] .fl-bar:after{right:0}' +
    '[data-gen=flame] .fl-br{right:16px;bottom:12px;text-align:right}' +
    '[data-gen=flame] .fl-row{display:flex;gap:6px;justify-content:flex-end;align-items:center;white-space:nowrap}' +
    '[data-gen=flame] .fl-dot{width:7px;height:7px;border-radius:50%;display:inline-block}' +
    '[data-gen=flame] .fl-seg{display:inline-flex;height:4px;width:56px;border-radius:2px;overflow:hidden;opacity:.9}' +
    '@media (max-width:520px){[data-gen=flame] .fl-l{font-size:9.5px}[data-gen=flame] .fl-tl i{font-size:13.5px}[data-gen=flame] .fl-seg{width:38px}}';

  function mount(root, ctx) {
    var sp = species(ctx);
    var G = individual(sp, ctx.rnd);
    var sampSeed = (ctx.rnd() * 4294967296) >>> 0;
    var viewRot = sp.kind === 0 ? 0 : ctx.rnd() * 2 * Math.PI / sp.order;
    var fam = PAL[sp.fam], pal = buildPalette(sp.fam);
    var ext = extents(sample(G, 777, 60000), G.kind);
    var K = compile(G);

    if (!document.getElementById('flame-style')) {
      var stEl = document.createElement('style'); stEl.id = 'flame-style'; stEl.textContent = STYLE; document.head.appendChild(stEl);
    }
    root.setAttribute('data-gen', ID);
    root.style.background = 'rgb(' + fam.bg.join(',') + ')';
    root.style.setProperty('--fl-ink', fam.ink);
    var cv = document.createElement('canvas'); cv.className = 'fl-c'; root.appendChild(cv);
    var g2 = cv.getContext('2d');

    // plate labels
    function el(cls, html) { var d = document.createElement('div'); d.className = 'fl-l ' + cls; d.innerHTML = html; root.appendChild(d); return d; }
    var dom = 0, dw = -1;
    sp.G.maps.forEach(function (p) { p.vars.forEach(function (v, k) { if (v !== 0 && p.ws[k] * p.w > dw) { dw = p.ws[k] * p.w; dom = v; } }); });
    var plan = sp.kind === 0 ? 'bilateria' : sp.kind === 1 ? 'radiata ×' + sp.order : 'helicata ×' + sp.order;
    el('fl-tl', '<b>Plate ' + roman(sp.plate) + ' · Flammeae</b><i>' + VLAT[dom] + ' ' + plan + '</i>');
    var expo = el('fl-tr', 'exposure 0%');
    var bl = el('fl-bl', '<div class="fl-bar" style="width:60px"></div>' + sp.nMaps + ' maps · ' + (sp.kind === 0 ? 'mirror' : (sp.kind === 1 ? 'D' : 'C') + sp.order));
    var rows = G.maps.map(function (p, i) {
      var ci = Math.round(p.col * 255) * 3, rgb = 'rgb(' + [pal[ci], pal[ci + 1], pal[ci + 2]].map(function (v) { return Math.round(v * 255); }).join(',') + ')';
      var seg = p.vars.map(function (v, k) { return '<span style="flex:' + p.ws[k].toFixed(3) + ';background:' + rgb + ';opacity:' + (0.35 + 0.65 * (k % 2 ? 0.55 : 1)) + ';margin-right:1px"></span>'; }).join('');
      var codes = p.vars.filter(function (v) { return v !== 0; }).map(function (v) { return VAB[v]; }).join('·') || 'lin';
      return '<div class="fl-row"><span>' + (sp.base[i].letters || '–') + '</span><span style="opacity:.7">' + codes + '</span><span class="fl-seg">' + seg + '</span><span class="fl-dot" style="background:' + rgb + '"></span></div>';
    });
    el('fl-br', rows.join(''));

    var raf = 0, tmo = 0, rtmo = 0, dead = false, H = null, img = null, total = 0, done = 0, stt = null, curW = 0, curH = 0, lastTone = 0, t0 = 0;
    var bgr = fam.bg[0], bgg = fam.bg[1], bgb = fam.bg[2];

    function setup() {
      var Wc = root.clientWidth, Hc = root.clientHeight;
      if (Wc < 10 || Hc < 10) return false;
      curW = Wc; curH = Hc;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var k = Math.min(dpr, Math.sqrt(1.6e6 / (Wc * Hc)));
      var W = Math.max(1, Math.round(Wc * k)), Hp = Math.max(1, Math.round(Hc * k));
      cv.width = W; cv.height = Hp;
      // fit the creature into the stage minus label margins
      var phone = Wc < 560;
      var mt = (phone ? 50 : 44), mb = (phone ? 30 + 12 * Math.min(5, sp.nMaps) : 40), ms = phone ? 10 : 30;
      if (!phone) mb = 34;
      var aw = Wc - 2 * ms, ah = Hc - mt - mb;
      var sc = Math.min(aw / ext.w, ah / ext.h) * 0.93;
      var cxs = Wc / 2, cys = mt + ah / 2;
      H = { W: W, H: Hp, dens: new Float32Array(W * Hp), r: new Float32Array(W * Hp), g: new Float32Array(W * Hp), b: new Float32Array(W * Hp), pal: pal,
        sc: sc * k, vc: Math.cos(viewRot), vs: Math.sin(viewRot) };
      // centre: view-rotated attractor centre placed at (cxs,cys)
      var rcx = ext.cx * H.vc - ext.cy * H.vs, rcy = ext.cx * H.vs + ext.cy * H.vc;
      H.ox = cxs * k - rcx * H.sc; H.oy = cys * k + rcy * H.sc;
      img = g2.createImageData(W, Hp);
      total = Math.round(Math.max(3e6, Math.min(11e6, W * Hp * 7.5)));
      done = 0; stt = { x: 0.1, y: 0.05, c: 0.5, s: sampSeed | 0, fuse: 20 };
      cv.classList.remove('fl-live');
      // scale bar: a round "unit" of the attractor
      var unit = 0.25 * Math.max(ext.w, ext.h);
      bl.firstChild.style.width = Math.max(24, Math.min(110, unit * sc)).toFixed(0) + 'px';
      return true;
    }

    // log-density tonemap + white-hot cores + cheap bloom; exposure ramps up while developing
    function tone(progress) {
      var W = H.W, Hp = H.H, N = W * Hp, d = H.dens, i;
      var buf = new Float32Array(Math.ceil(N / 7)), ns = 0; for (i = 0; i < N; i += 7) if (d[i] > 0) buf[ns++] = d[i];
      if (!ns) return;
      var samp = buf.subarray(0, ns).sort();
      var dref = samp[Math.floor(samp.length * 0.999)] || 1, d0 = Math.max(dref / 90, 0.5);
      var inv = 1 / Math.log(1 + dref / d0), ig = 1 / sp.gamma, ex = 0.62 + 0.38 * Math.pow(progress, 0.7);
      var out = img.data, R = H.r, Gc = H.g, B = H.b;
      var bw = Math.ceil(W / 4), bh = Math.ceil(Hp / 4), bloom = new Float32Array(bw * bh * 3);
      for (var y = 0; y < Hp; y++) {
        var vy = (y / Hp - 0.5);
        for (var x = 0; x < W; x++) {
          i = y * W + x;
          var vx = (x / W - 0.5), vig = 1 - 0.9 * (vx * vx + vy * vy);
          var br = bgr * vig, bgv = bgg * vig, bb = bgb * vig, dv = d[i], o4 = i * 4;
          if (dv > 0) {
            var a = Math.log(1 + dv / d0) * inv; if (a > 1) a = 1;
            var al = Math.pow(a, ig) * ex * (dv / (dv + 1.2)), idv = 1 / dv, hot = a > 0.93 ? (a - 0.93) * 2.5 * ex : 0;
            var cr = R[i] * idv, cg = Gc[i] * idv, cb = B[i] * idv;
            var orr = (cr * al + hot * (1 - cr) * 0.5) * 255, og = (cg * al + hot * (1 - cg) * 0.5) * 255, ob = (cb * al + hot * (1 - cb) * 0.5) * 255;
            var k3 = ((y >> 2) * bw + (x >> 2)) * 3; bloom[k3] += orr; bloom[k3 + 1] += og; bloom[k3 + 2] += ob;
            br = br * (1 - al) + orr; bgv = bgv * (1 - al) + og; bb = bb * (1 - al) + ob;
          }
          out[o4] = br; out[o4 + 1] = bgv; out[o4 + 2] = bb; out[o4 + 3] = 255;
        }
      }
      if (progress < 1) { g2.putImageData(img, 0, 0); return; } // glow only on the finished plate
      // two box blurs of the 1/4-res glow
      var tmp = new Float32Array(bloom.length), rad = 3;
      for (var pass = 0; pass < 2; pass++) {
        for (y = 0; y < bh; y++) for (x = 0; x < bw; x++) {
          var sr = 0, sg = 0, sb = 0, cnt = 0;
          for (var dx = -rad; dx <= rad; dx++) { var xx = x + dx; if (xx < 0 || xx >= bw) continue; var q = (y * bw + xx) * 3; sr += bloom[q]; sg += bloom[q + 1]; sb += bloom[q + 2]; cnt++; }
          var p3 = (y * bw + x) * 3; tmp[p3] = sr / cnt; tmp[p3 + 1] = sg / cnt; tmp[p3 + 2] = sb / cnt;
        }
        for (y = 0; y < bh; y++) for (x = 0; x < bw; x++) {
          sr = 0; sg = 0; sb = 0; cnt = 0;
          for (var dy = -rad; dy <= rad; dy++) { var yy = y + dy; if (yy < 0 || yy >= bh) continue; q = (yy * bw + x) * 3; sr += tmp[q]; sg += tmp[q + 1]; sb += tmp[q + 2]; cnt++; }
          p3 = (y * bw + x) * 3; bloom[p3] = sr / cnt; bloom[p3 + 1] = sg / cnt; bloom[p3 + 2] = sb / cnt;
        }
      }
      var bk = 0.055;
      for (y = 0; y < Hp; y++) for (x = 0; x < W; x++) {
        var o = (y * W + x) * 4, k4 = ((y >> 2) * bw + (x >> 2)) * 3;
        out[o] += bloom[k4] * bk; out[o + 1] += bloom[k4 + 1] * bk; out[o + 2] += bloom[k4 + 2] * bk;
      }
      g2.putImageData(img, 0, 0);
    }

    function step() {
      raf = 0; if (dead || !H) return;
      // Work for ~11 ms a frame, but at least 1/170 of the total so fast machines still take ~2.5 s to develop.
      // The sample stream is one sequence, so how it is sliced never changes the final image.
      var tS = performance.now(), per = Math.ceil(total / 170), elapsed = tS - t0;
      var want = Math.max(per, Math.round(total * Math.min(1, elapsed / 2600)) - done);
      while (done < total && want > 0) {
        var chunk = Math.min(per, total - done, want);
        iterate(K, stt, chunk, H, null); done += chunk; want -= chunk;
        if (performance.now() - tS > 11) break;
      }
      var prog = done / total;
      if (done >= total) {
        tone(1); expo.textContent = (total / 1e6).toFixed(1) + 'M samples';
        if (!ctx.reduced) cv.classList.add('fl-live');
        return;
      }
      if (performance.now() - lastTone > 220) { tone(prog); lastTone = performance.now(); expo.textContent = 'exposure ' + Math.round(prog * 100) + '%'; }
      raf = requestAnimationFrame(step);
    }

    function runReduced() {
      tmo = 0; if (dead || !H) return;
      var chunk = Math.min(1500000, total - done);
      iterate(K, stt, chunk, H, null); done += chunk;
      if (done >= total) { tone(1); expo.textContent = (total / 1e6).toFixed(1) + 'M samples'; return; }
      tmo = setTimeout(runReduced, 0);
    }

    function start() {
      if (raf) cancelAnimationFrame(raf); raf = 0;
      if (tmo) clearTimeout(tmo); tmo = 0;
      if (!setup()) return;
      t0 = performance.now(); lastTone = 0;
      g2.fillStyle = 'rgb(' + fam.bg.join(',') + ')'; g2.fillRect(0, 0, cv.width, cv.height);
      if (ctx.reduced) runReduced(); else raf = requestAnimationFrame(step);
    }

    var ro = new ResizeObserver(function () {
      var Wc = root.clientWidth, Hc = root.clientHeight;
      if (Math.abs(Wc - curW) < 2 && Math.abs(Hc - curH) < 2) return;
      if (rtmo) clearTimeout(rtmo);
      rtmo = setTimeout(function () { rtmo = 0; if (!dead) start(); }, curW ? 160 : 0);
    });
    ro.observe(root);
    start();

    return function () {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      if (tmo) clearTimeout(tmo);
      if (rtmo) clearTimeout(rtmo);
      ro.disconnect();
      H = null; img = null;
      root.removeAttribute('data-gen');
      root.style.background = '';
      root.textContent = '';
    };
  }

  window.SPECIES.push({
    id: ID, title: 'Flame specimens', credit: 'Claude',
    method: 'Fractal flames (Scott Draves): a small IFS of contracting affine maps blended with nonlinear variations runs as a chaos game into a log-density colour histogram. The orbit is folded through a mirror or dihedral group so the attractor grows as a bilateral or radial body.',
    notes: {
      genome: 'Each letter of the name codes one variation (a→spherical, o→swirl, h→heart, j→julia…). Letters are dealt round-robin onto 2–5 maps (more letters means more maps). (vowels + length) mod 3 picks the body plan: bilateral, dihedral radial, or chiral radial. The vowel codes pick the order (3–8), and the TLD picks the palette family. The domain PRNG draws up to 64 candidate affine sets, each map built as rotation·scale·rotation so it always contracts. Each candidate is scored on a quick preview (filled but structured, compact, not a dot or a streak) and the best one is the species.',
      seed: 'The seed nudges every affine coefficient, variation weight and colour index slightly (±0.06), checks that the mutant still scores well and halves the mutation if it does not. It also rotates radial bodies and sets the sampler stream. Body plan, symmetry, letters → variations and palette stay fixed, so siblings share anatomy but differ in limbs and filaments.',
      look: 'A deep-water plate: luminous log-density tonemapping with gamma, white-hot cores and a soft bloom on a tinted vignette. The image develops like a photographic plate over about 2–3 s (exposure counter), then breathes slowly. Plate number, family epithet, scale bar, and a genome strip of each map\'s letters → variations sit in the corners.',
      tech: 'Plain Canvas2D ImageData, no libraries, about 20 KB. A deterministic integer PRNG chaos game with a fixed total of 3–11 M samples, scaled to pixel count and capped at 1.6 MP of histogram (DPR ≤ 2). Each frame does about 1/170 of the work, with a tonemap every 140 ms. Reduced motion renders in background chunks and shows only the finished still.'
    },
    libs: [],
    mount: mount,
    _core: { species: species, individual: individual, score: score, sample: sample, extents: extents }
  });
})();

})();
