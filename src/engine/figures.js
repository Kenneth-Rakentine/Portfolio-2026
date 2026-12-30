// One figure per project. Each draws an idea from the thing itself, in units of about 1.6 around the origin.
const { sin, cos, abs, exp, floor, max, min, PI, hypot } = Math
const h = (n) => { const x = sin(n * 127.1) * 43758.5453; return x - floor(x) }
const sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
const mix = (a, b, t) => a + (b - a) * t
const ns = (x, y = 0, z = 0) => (sin(x * 1.7 + y * 2.3 + z) + sin(x * 3.1 - y * 1.3 + z * 1.4 + 2) * 0.6 + sin(x * 0.7 + y * 4.1 - z * 0.8 + 5) * 0.5) / 2.1

// a hanging cable between two points
const cable = (p, a, b, sag, acc = 0, w = 1.8, t = -1, n = 22) => {
  let o
  for (let i = 0; i <= n; i++) {
    const u = i / n, q = [mix(a[0], b[0], u), mix(a[1], b[1], u) - sag * 4 * u * (1 - u), mix(a[2], b[2], u)]
    if (o) p.seg(...o, ...q, acc, w, 0.95); o = q
  }
  if (t >= 0) { const u = t % 1; p.dot(mix(a[0], b[0], u), mix(a[1], b[1], u) - sag * 4 * u * (1 - u), mix(a[2], b[2], u), 7, 1, 1) }
}

export const figures = {
  // a struck plate: click it and it rings, then settles
  plate: {
    full: true, pitch: 0.62, sway: 0.05,
    draw(p, t, { strikes, mouse, narrow, calm }) {
      const hits = [[ns(floor(t / 5) * 3.3) * 2.6, ns(floor(t / 5) * 7.7, 2) * 1.6, (t % 5), 0.6]]
      const now = performance.now() / 1000
      for (const s of strikes) hits.push([s.x * 3.2, s.y * 2.2, now - s.t, 1])
      const mx = mouse.x * 3.2, mz = mouse.y * 2.2, rows = narrow ? 34 : 46, cols = narrow ? 60 : 104
      for (let j = 0; j < rows; j++) {
        const z = mix(-3.1, 2.7, j / (rows - 1)); let ox, oy
        for (let i = 0; i <= cols; i++) {
          const x = mix(-4.4, 4.4, i / cols)
          let y = 0.05 * sin(x * 2 + t * 0.5) * cos(z * 2.2 - t * 0.35)
          for (const [hx, hz, dt, a] of hits) {
            if (dt < 0 || dt > 6) continue
            const r = hypot(x - hx, z - hz), front = dt * 2.4
            if (r < front) y += a * 0.36 * sin(r * 7 - dt * 13) * exp(-r * 0.55 - dt * 0.75) * min(1, (front - r) * 2)
          }
          const r = hypot(x - mx, z - mz); y += (calm ? 0.12 : 0.34) * exp(-r * r * 1.4)
          if (i) { const e = min(1, abs(y + oy) * 2.6); p.seg(ox, oy, z, x, y, z, e > 0.42 ? min(1, (e - 0.42) * 2) : 0, 1 + e, (0.2 + 0.7 * e) * (calm ? 0.42 : 1) * sm(0, 0.12, i / cols) * sm(1, 0.88, i / cols)) }
          ox = x; oy = y
        }
      }
    },
  },

  // tangled strands pulled into one clear line
  resolve: {
    yaw: -0.45, pitch: 0.12, scale: 1.05,
    draw(p, t) {
      const n = 60
      for (let k = 0; k < 34; k++) {
        let o; const a0 = h(k) * 6.28, r0 = 0.35 + h(k + 40) * 0.95
        for (let i = 0; i <= n; i++) {
          const u = i / n, x = mix(-2, 2, u), c = 1 - sm(0.12, 0.72, u)
          const a = a0 + ns(u * 5 + k, t * 0.12, k) * 3.2 * c + u * 2
          const r = r0 * c * (0.7 + 0.5 * ns(u * 6, k * 1.7, t * 0.4)) + 0.012
          const q = [x, sin(a) * r, cos(a) * r]
          if (o) p.seg(...o, ...q, k % 9 === 0 ? 1 : 0, k % 9 === 0 ? 1.8 : 1.1, 0.42 + 0.4 * u); o = q
        }
        const u = (t * 0.13 + h(k + 9)) % 1, c = 1 - sm(0.12, 0.72, u), a = a0 + ns(u * 5 + k, t * 0.12, k) * 3.2 * c + u * 2, r = r0 * c * (0.7 + 0.5 * ns(u * 6, k * 1.7, t * 0.4)) + 0.012
        p.dot(mix(-2, 2, u), sin(a) * r, cos(a) * r, 4, 1, 1)
      }
      for (const [x, r] of [[0.95, 0.2], [1.35, 0.13], [1.72, 0.08]]) p.ring(x, 0, 0, r, 'yz', 1, 1.4, 0.9, 32)
    },
  },

  // rings of calls turning past; the live ones stand out
  ticker: {
    pitch: 0.36, sway: 0.1,
    draw(p, t) {
      for (let r = 0; r < 5; r++) {
        const y = (r - 2) * 0.46, R = 1.42, n = 14, sp = (r % 2 ? -1 : 1) * (0.1 + r * 0.02)
        for (let i = 0; i < n; i++) {
          const id = r * 20 + i, on = h(id) > 0.76, a = (i / n) * 6.283 + t * sp, w = 0.17, l = 0.14
          const beat = on ? 0.55 + 0.45 * sin(t * 3 + id) : 0, k = R + (on ? 0.1 : 0)
          const P = (s, v) => [sin(a + s * w) * k, y + v * l, cos(a + s * w) * k]
          p.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), on ? 0.12 : 0.05, on ? 0.35 + beat * 0.5 : 0)
          p.path([P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], on ? 1 : 0, on ? 1.8 : 1, on ? 1 : 0.55, true)
          const g = 0.25 + h(id + 3) * 0.6
          p.seg(...P(-0.75, 0.35), ...P(-0.75 + g * 1.4, 0.35), 0, 1.6, on ? 1 : 0.5); p.seg(...P(-0.75, -0.3), ...P(-0.75 + h(id + 5) * 1.3, -0.3), 0, 1.1, 0.4)
        }
      }
      p.seg(0, -1.35, 0, 0, 1.35, 0, 0, 1, 0.3)
    },
  },

  // tiers of systems, with one failure lighting up what depends on it
  infra: {
    pitch: 0.42, yaw: 0.5,
    draw(p, t) {
      const nodes = []
      ;[3, 5, 7].forEach((m, l) => {
        const y = 0.95 - l * 0.95, s = 0.75 + l * 0.33
        p.path([[-s * 1.25, y, -s], [s * 1.25, y, -s], [s * 1.25, y, s], [-s * 1.25, y, s]], 0, 1, 0.28, true)
        for (let g = 1; g < 6; g++) { const u = mix(-1, 1, g / 6); p.seg(u * s * 1.25, y, -s, u * s * 1.25, y, s, 0, 0.8, 0.1); p.seg(-s * 1.25, y, u * s, s * 1.25, y, u * s, 0, 0.8, 0.1) }
        for (let i = 0; i < m; i++) { const a = (i / m) * 6.283 + l; nodes.push([cos(a) * s * 0.85, y, sin(a) * s * 0.68, l]) }
      })
      const cyc = t % 6, src = floor(t / 6) % 3
      nodes.forEach((b, j) => nodes.forEach((a, i) => {
        if (b[3] !== a[3] + 1) return
        if (h(i * 13 + j * 7) > 0.5 && (j - i) % 3) return
        const hot = i === src || (a[3] === 1 && (i + src) % 3 === 0), at = a[3] * 1.3, k = hot ? sm(at, at + 1.2, cyc) * (1 - sm(4.6, 5.8, cyc)) : 0
        p.seg(a[0], a[1], a[2], b[0], b[1], b[2], 0, 1, 0.35); if (k > 0) p.seg(a[0], a[1], a[2], mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k), 1, 2.4, 1)
        const u = (t * 0.25 + h(i + j * 3)) % 1; p.dot(mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u), 2.6, 0, 0.8)
      }))
      nodes.forEach((a, i) => { const s = 0.13 - a[3] * 0.015, hot = i === src ? 1 - sm(4.6, 5.8, cyc) : 0; p.box(a[0], a[1] + s, a[2], s, s, s, { fill: 0.2, acc: hot * 0.85, line: hot > 0.3 ? 1 : 0 }) })
    },
  },

  // ground torn open along a fault
  rift: {
    pitch: 0.55, yaw: 0.35, scale: 1.05,
    draw(p, t) {
      const gap = 0.16 + 0.07 * sin(t * 0.5), nx = 26, nz = 22
      const edge = (z) => 0.22 * ns(z * 2.4, 3) + 0.1 * ns(z * 8, 7)
      for (const s of [-1, 1]) {
        const P = (i, j) => { const z = mix(-1.35, 1.35, j / nz), u = i / nx, x = edge(z) + s * (gap + u * 1.55), y = 0.5 * ns(x * 1.2 + 3, z * 0.9, t * 0.12) * (0.4 + u * 0.6) + 0.28 * exp(-u * 5) + s * 0.06; return [x, y, z] }
        for (let j = 0; j <= nz; j++) for (let i = 0; i < nx; i++) {
          const a = P(i, j), b = P(i + 1, j)
          p.seg(...a, ...b, i < 2 ? 1 : 0, i < 1 ? 1.8 : 1, 0.3 + 0.5 * exp(-i * 0.12)); if (j < nz) p.quad(a, b, P(i + 1, j + 1), P(i, j + 1), 0.1)
        }
        for (let l = 0; l < 7; l++) { // strata down the wall
          let o; for (let j = 0; j <= nz; j++) { const q = P(0, j); q[1] -= l * 0.15 + 0.03 * ns(q[2] * 5, l); q[0] -= s * 0.025 * l; if (o) { p.seg(...o, ...q, 1, l ? 1.2 : 2.4, 1 - l * 0.13); if (l) p.quad(o, q, [q[0], q[1] + 0.15, q[2]], [o[0], o[1] + 0.15, o[2]], 0.1, 0.22 - l * 0.02) } o = q }
        }
      }
      for (let i = 0; i < 90; i++) { const z = mix(-1.3, 1.3, h(i)), u = (t * (0.05 + h(i + 5) * 0.1) + h(i + 9)) % 1; p.dot(edge(z) + (h(i + 2) - 0.5) * gap * 1.6 + sin(t + i) * 0.03, mix(-0.7, 1.3, u), z, 2 + h(i) * 3, h(i + 4) > 0.4 ? 1 : 0, sin(u * PI)) }
    },
  },

  // sixteen tracks by sixteen steps, with the playhead passing through
  steps: {
    pitch: 0.62, yaw: 0.6, sway: 0.1,
    draw(p, t) {
      const pos = (t * 3) % 16, s = 0.176, g = 0.066
      for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) {
        const on = h(r * 31 + c * 7) > (c % 4 === 0 ? 0.35 : 0.78), d = (pos - c + 16) % 16, e = on ? exp(-d * 0.55) : 0
        const x = (c - 7.5) * s, z = (r - 7.5) * s
        if (on) { const y = 0.09 + h(r + c * 3) * 0.12 + e * 0.6; p.box(x, y - 0.35, z, g, y, g, { fill: 0.16, acc: e * 0.95, line: e > 0.25 ? 1 : 0, al: 0.8 }) }
        else p.path([[x - g, -0.35, z - g], [x + g, -0.35, z - g], [x + g, -0.35, z + g], [x - g, -0.35, z + g]], 0, 0.9, 0.2, true)
      }
      const x = (pos - 7.5) * s; p.path([[x, -0.35, -1.5], [x, 0.95, -1.5], [x, 0.95, 1.5], [x, -0.35, 1.5]], 1, 1.4, 0.55, true)
    },
  },

  // a wavetable, scanned front to back
  wavetable: {
    pitch: 0.38, yaw: -0.55,
    draw(p, t) {
      const scan = (sin(t * 0.5) * 0.5 + 0.5) * 31, n = 72
      for (let k = 0; k < 32; k++) {
        const z = mix(-1.5, 1.5, k / 31), m = k / 31, e = exp(-((k - scan) ** 2) * 0.5); let o
        for (let i = 0; i <= n; i++) {
          const u = i / n, a = u * 12.566, w = sin(PI * u)
          const y = (mix(sin(a), sin(a + sin(a * 2 + t * 0.3) * 2.6 * m), m) * 0.42 + 0.3 * m * sin(a * (3 + floor(m * 6)) + 1) * (1 - m * 0.4)) * w * (0.75 + e * 0.35)
          const q = [mix(-1.6, 1.6, u), y, z]
          if (o) { p.seg(...o, ...q, e > 0.4 ? 1 : 0, 1.1 + e * 1.7, 0.45 + e * 0.5); p.quad(o, q, [q[0], -0.85, z], [o[0], -0.85, z], 0.035 + e * 0.04, e * 0.1) } o = q
        }
      }
      p.path([[-1.6, -0.85, -1.5], [1.6, -0.85, -1.5], [1.6, -0.85, 1.5], [-1.6, -0.85, 1.5]], 0, 1, 0.4, true)
    },
  },

  // eight threads crossing eight, coming loose at one side
  weave: {
    pitch: 0.75, yaw: 0.4,
    draw(p, t) {
      const N = 8, n = 56, s = 0.3
      for (let d = 0; d < 2; d++) for (let k = 0; k < N; k++) for (const e of [-0.045, 0, 0.045]) {
        let o; const c = (k - 3.5) * s + e
        for (let i = 0; i <= n; i++) {
          const u = mix(-1.35, 2.05, i / n), loose = sm(0.75, 2, u)
          const over = cos((u / s) * PI + (k + d) * PI) * 0.055 * (d ? -1 : 1) * (1 - loose)
          const c2 = c + loose * ns(u * 2, k * 2 + d * 9, t * 0.5) * 0.75, y = over + loose * (ns(u * 1.6 + 4, k * 3 + d, t * 0.6) * 0.8 + 0.1)
          const pulse = exp(-(((u + 1.35) / 3.4 - ((t * 0.16 + h(k + d * 8)) % 1.3)) ** 2) * 160)
          const q = d ? [u, y, c2] : [c2, y, -u]
          if (o) p.seg(...o, ...q, pulse > 0.3 || (k === 2 && d) ? 1 : 0, 1.3 + pulse * 1.8, 0.5 + pulse * 0.5 + (e ? 0 : 0.25)); o = q
        }
      }
    },
  },

  // two reels, tape running between them, ink thrown off the edge
  reels: {
    yaw: -0.5, pitch: 0.2,
    draw(p, t) {
      const f = 0.5 + 0.35 * sin(t * 0.08)
      ;[[-0.88, f], [0.88, 1 - f]].forEach(([x, fill], k) => {
        const y = 0.28, a0 = -t * (0.7 + 0.5 * (1 - fill)), R = 0.78, wound = 0.3 + fill * 0.42
        for (const z of [-0.09, 0.09]) { p.ring(x, y, z, R, 'xy', 0, z > 0 ? 2 : 1, 0.9, 64); p.ring(x, y, z, 0.24, 'xy', 0, 1.3, 0.8, 32) }
        for (let r = 0.26; r < wound; r += 0.028) { let o; for (let i = 0; i <= 48; i++) { const a = (i / 48) * 6.283, rr = r + 0.006 * ns(a * 3, r * 40), q = [x + cos(a) * rr, y + sin(a) * rr, 0]; if (o) p.seg(...o, ...q, 0, 1.7, 0.75); o = q } }
        for (let s = 0; s < 3; s++) {
          const a = a0 + (s * 6.283) / 3
          for (const e of [-0.3, 0.3]) p.seg(x + cos(a + e * 0.6) * 0.24, y + sin(a + e * 0.6) * 0.24, 0.09, x + cos(a + e) * R, y + sin(a + e) * R, 0.09, 0, 1.6, 0.95)
          p.seg(x, y, 0.09, x + cos(a) * 0.15, y + sin(a) * 0.15, 0.09, 1, 3, 1)
        }
        p.ring(x, y, 0.09, 0.08, 'xy', 1, 1.6, 1, 20)
        for (let i = 0; i < 90; i++) { const id = i + k * 200, a = h(id) * 6.283 + a0 * 0.2, q = h(id + 7), r = R * (1.02 + q * q * 0.65); p.dot(x + cos(a) * r, y + sin(a) * r, (h(id + 3) - 0.5) * 0.5, 1.5 + (1 - q) * 5 * h(id + 11), h(id + 13) > 0.86 ? 1 : 0, 0.95) }
      })
      const L = [[-1.38, -0.32], [-0.75, -0.95], [-0.3, -1.02], [0.3, -1.02], [0.75, -0.95], [1.38, -0.32]]
      for (const z of [-0.06, 0.06]) p.path(L.map(([x, y]) => [x, y, z]), 1, 2, 1)
      for (const x of [-0.75, 0.75]) p.ring(x, -0.88, 0, 0.07, 'xy', 0, 1.6, 0.9, 20)
      p.box(0, -0.94, 0, 0.24, 0.13, 0.12, { fill: 0.14 })
      for (let i = 0; i < 9; i++) { const u = (i / 9 + t * 0.12) % 1; p.dot(mix(-0.7, 0.7, u), -1.0, 0.06, 3.4, 1, sin(u * PI)) }
    },
  },

  // sixteen pads; each launch leaves its length behind it
  pads: {
    pitch: 0.42, yaw: -0.62, sway: 0.1,
    draw(p, t) {
      const s = 0.42, bar = 3.2
      for (let i = 0; i < 16; i++) {
        const x = ((i % 4) - 1.5) * s, y = (floor(i / 4) - 1.5) * s, act = h(i + 2) > 0.45; let lit = 0
        if (act) for (let k = 0; k < 4; k++) {
          const st = floor(t / bar) - k, id = i * 9 + st * 3.7, a = floor(h(id) * 4) / 4, len = (1 + floor(h(id + 1) * 3)) / 4
          const z1 = t - (st + a) * bar, z0 = z1 - min(len * bar, max(0, z1)); if (z1 <= 0) continue
          const f = 0.24; if (z0 <= 0.001) lit = 1
          if (z0 * f < 2.3) p.box(x, y, -0.02 - (z0 + z1) * f * 0.5, 0.13, 0.13, (z1 - z0) * f * 0.5, { fill: 0.12, acc: z0 <= 0.001 ? 0.75 : 0.18, line: 1, al: max(0, 1 - z1 * 0.09) })
        }
        p.box(x, y, 0.1 - lit * 0.04, 0.185, 0.185, 0.06, { fill: 0.2, acc: lit * 0.95, line: 0, w: 1.4 })
      }
    },
  },

  // the pedal, breathing grains out of its buffer
  pedal: {
    pitch: 0.18, yaw: 0.5, scale: 1.02,
    draw(p, t) {
      const Z = 0.26, W = 0.68, Hh = 1.28
      p.box(0, 0, 0, W, Hh, Z, { fill: 0.09, w: 1.8, al: 1 })
      p.path([[-W + 0.06, -Hh + 0.06, Z], [W - 0.06, -Hh + 0.06, Z], [W - 0.06, Hh - 0.06, Z], [-W + 0.06, Hh - 0.06, Z]], 0, 1, 0.5, true)
      for (let i = 0; i < 6; i++) {
        const x = ((i % 3) - 1) * 0.42, y = i < 3 ? 0.86 : 0.36, a = 2.2 - (0.5 + 0.5 * sin(t * (0.3 + i * 0.07) + i)) * 4.4 + PI / 2
        for (let k = 0; k < 22; k++) { const b = -0.75 + (k / 21) * 4.64; p.seg(x + cos(b) * 0.165, y + sin(b) * 0.165, Z, x + cos(b) * 0.19, y + sin(b) * 0.19, Z, 0, 1, 0.7) }
        p.ring(x, y, Z, 0.135, 'xy', 0, 1.2, 0.9, 28); p.ring(x, y, Z + 0.13, 0.115, 'xy', 0, 1.8, 1, 28)
        for (let k = 0; k < 14; k++) { const b = (k / 14) * 6.283, c = ((k + 1) / 14) * 6.283; p.quad([x + cos(b) * 0.135, y + sin(b) * 0.135, Z], [x + cos(c) * 0.135, y + sin(c) * 0.135, Z], [x + cos(c) * 0.115, y + sin(c) * 0.115, Z + 0.13], [x + cos(b) * 0.115, y + sin(b) * 0.115, Z + 0.13], 0.2); p.quad([x, y, Z + 0.13], [x + cos(b) * 0.115, y + sin(b) * 0.115, Z + 0.13], [x + cos(c) * 0.115, y + sin(c) * 0.115, Z + 0.13], [x, y, Z + 0.13], 0.3) }
        p.seg(x + cos(a) * 0.03, y + sin(a) * 0.03, Z + 0.135, x + cos(a) * 0.11, y + sin(a) * 0.11, Z + 0.135, 1, 2.6, 1)
      }
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.29; p.ring(x, -0.1, Z, 0.06, 'xy', 0, 1.2, 0.8, 18); p.seg(x, -0.1, Z, x, -0.1 + (i % 2 ? 0.05 : -0.05), Z + 0.14, 0, 2.6, 1) }
      for (const x of [-0.36, 0.36]) { p.ring(x, -0.86, Z, 0.15, 'xy', 0, 1.2, 0.8, 8); p.ring(x, -0.86, Z + 0.1, 0.1, 'xy', 0, 1.8, 1, 24); p.dot(x, -0.46, Z + 0.03, x < 0 ? 8 : 8 * (sin(t * 4) > 0 ? 1 : 0.3), 1, 1) }
      for (let i = 0; i < 1100; i++) { // grains
        const u = (t * (0.03 + h(i) * 0.05) + h(i + 1)) % 1, a = h(i + 2) * 6.283 + t * 0.12 + u * 2.4, r = 0.2 + u * 1.75
        p.dot(cos(a) * r, 0.2 + sin(a) * r * 0.72 + ns(u * 4, i, t * 0.2) * 0.16, (h(i + 3) - 0.5) * 2.2 * u + 0.1, 1.5 + h(i + 4) * h(i + 6) * 6, h(i + 5) > 0.62 ? 1 : 0, sin(u * PI) * 0.9)
      }
    },
  },

  // one soft body, pressed and pulled by a hand that follows the pointer
  dome: {
    pitch: 0.42, sway: 0.25,
    draw(p, t, { mouse }) {
      const a1 = t * 0.4, bx = sin(a1) * 0.75 + mouse.x * 0.5, bz = cos(a1 * 0.8) * 0.7 + 0.2, pull = sin(t * 0.7) * 0.5, L = 24, M = 60
      const P = (la, lo) => {
        const th = (la / L) * 1.62, R = 1.32 + 0.09 * ns(lo * 0.35, la * 0.12, t * 0.3); let x = sin(th) * cos(lo * 6.283 / M) * R, z = sin(th) * sin(lo * 6.283 / M) * R, y = cos(th) * R * 0.86 - 0.42
        const d = hypot(x - bx, z - bz), e = exp(-d * d * 5) * (th < 1.5 ? 1 : 0); return [x * (1 + e * pull * 0.2), y + e * pull, z * (1 + e * pull * 0.2), e]
      }
      const g = []; for (let i = 0; i <= L; i++) { g[i] = []; for (let j = 0; j <= M; j++) g[i][j] = P(i, j % M) }
      for (let i = 0; i <= L; i++) for (let j = 0; j < M; j++) {
        const a = g[i][j], b = g[i][j + 1], e = a[3]
        if (i) p.seg(a[0], a[1], a[2], b[0], b[1], b[2], e > 0.3 ? 1 : 0, 1.1 + e, 0.5 + e * 0.5)
        if (i < L) { const c = g[i + 1][j], d = g[i + 1][j + 1]; if (j % 2 === 0) p.seg(a[0], a[1], a[2], c[0], c[1], c[2], e > 0.3 ? 1 : 0, 1, 0.34 + e * 0.5); p.quad(a.slice(0, 3), b.slice(0, 3), d.slice(0, 3), c.slice(0, 3), 0.1, e * 0.18) }
      }
      const y = P(0, 0)[1]; const ty = max(-0.1, 0.72 - (bx * bx + bz * bz) * 0.45) + pull
      p.ring(bx, ty + 0.06, bz, 0.2, 'xz', 1, 2, 1, 32); p.ring(bx, ty + 0.06, bz, 0.05, 'xz', 0, 2, 1, 14); p.seg(bx, ty + 0.06, bz, bx, max(y, ty) + 0.7, bz, 1, 1.2, 0.6)
    },
  },

  // a block; the cut follows the tool and the surface grows back behind it
  block: {
    pitch: 0.62, yaw: 0.55, sway: 0.12,
    draw(p, t) {
      const N = 44, S = 1.25, tool = (s) => [sin(s * 0.9) * 0.95, sin(s * 1.37 + 1) * 0.95], trail = []
      for (let k = 0; k < 26; k++) trail.push([...tool(t - k * 0.09), 1 - k / 26])
      const H = []
      for (let i = 0; i <= N; i++) { H[i] = []; for (let j = 0; j <= N; j++) {
        const x = mix(-S, S, i / N), z = mix(-S, S, j / N); let y = 0.34 + 0.13 * sin(x * 5 + sin(z * 3) * 1.4) * cos(z * 4 - t * 0.2), cut = 0
        for (const [tx, tz, f] of trail) { const d = (x - tx) ** 2 + (z - tz) ** 2; if (d < 0.09) cut = max(cut, f * (1 - d / 0.09)) }
        H[i][j] = [x, y - cut * 0.62, z, cut]
      } }
      for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
        const a = H[i][j]
        if (j < N && i % 2 === 0) { const b = H[i][j + 1], e = max(a[3], b[3]); p.seg(a[0], a[1], a[2], b[0], b[1], b[2], e > 0.15 ? 1 : 0, 1 + e, 0.4 + e * 0.6) }
        if (i < N && j % 2 === 0) { const b = H[i + 1][j], e = max(a[3], b[3]); p.seg(a[0], a[1], a[2], b[0], b[1], b[2], e > 0.15 ? 1 : 0, 1 + e, 0.24 + e * 0.6) }
        if (i < N && j < N) p.quad(a.slice(0, 3), H[i + 1][j].slice(0, 3), H[i + 1][j + 1].slice(0, 3), H[i][j + 1].slice(0, 3), 0.13, a[3] * 0.3)
      }
      const b = -0.75
      for (const f of [(k) => H[k][N], (k) => H[N][k], (k) => H[k][0], (k) => H[0][k]]) for (let k = 0; k <= N; k++) {
        const a = f(k); if (k % 2 === 0) p.seg(a[0], a[1], a[2], a[0], b, a[2], 0, 1, 0.22)
        if (k < N) { const c = f(k + 1); p.seg(a[0], a[1], a[2], c[0], c[1], c[2], 0, 1.8, 0.9); p.quad([a[0], a[1], a[2]], [c[0], c[1], c[2]], [c[0], b, c[2]], [a[0], b, a[2]], 0.17); p.seg(a[0], b, a[2], c[0], b, c[2], 0, 1.5, 0.8) }
      }
      const [x, z] = tool(t); p.seg(x, -0.1, z, x + 0.12, 1.25, z - 0.12, 1, 3, 1); p.ring(x + 0.12, 1.25, z - 0.12, 0.09, 'xz', 0, 2, 0.9, 20)
      const o = t * 0.6; p.ring(0, 0.82, 0, 0.95, 'xz', 0, 1, 0.45, 60); p.dot(cos(o) * 0.95, 0.82, sin(o) * 0.95, 9, 1, 1)
    },
  },

  // parts joined by cable, each with a small live drawing
  modules: {
    pitch: 0.12, yaw: -0.42, scale: 1.05,
    draw(p, t) {
      const M = [[-1.35, 0.72, 0.1, 0.46, 0.34], [-0.2, 0.92, -0.35, 0.5, 0.3], [1.1, 0.68, 0.15, 0.46, 0.38], [-1.05, -0.22, 0.45, 0.48, 0.34], [0.22, -0.08, 0.3, 0.5, 0.36], [1.3, -0.35, -0.2, 0.42, 0.34], [-0.4, -1, -0.1, 0.5, 0.28], [0.85, -1.08, 0.35, 0.46, 0.28]]
      const at = ([x, y, z], i) => [x, y + sin(t * 0.6 + i) * 0.035, z]
      M.forEach((m, i) => {
        const [x, y, z] = at(m, i), [, , , w, q] = m; p.box(x, y, z, w, q, 0.045, { fill: 0.06, w: 1.4, al: 0.95 }); p.seg(x - w, y + q - 0.11, z + 0.046, x + w, y + q - 0.11, z + 0.046, 0, 1.2, 0.8)
        p.quad([x - w, y + q - 0.11, z + 0.047], [x + w, y + q - 0.11, z + 0.047], [x + w, y + q, z + 0.047], [x - w, y + q, z + 0.047], 0.75)
        const Z = z + 0.05, cy = y - 0.05, iw = w - 0.09, ih = q - 0.17
        if (i === 1 || i === 6) for (let k = 0; k < 46; k++) { const a = h(k + i) * 6.28 + t * 0.2, r = h(k * 3 + i); p.dot(x + cos(a) * r * iw * 0.9, cy + sin(a) * r * ih, Z, 2 + 3 * h(k + 4), abs(((a - t) % 6.28 + 6.28) % 6.28) < 0.5 ? 1 : 0, 1) }
        else if (i === 4) for (let k = 0; k < 16; k++) { const v = abs(ns(k, t, 3)); p.seg(x - iw + (k + 0.5) * iw / 8, cy - ih, Z, x - iw + (k + 0.5) * iw / 8, cy - ih + v * ih * 1.9, Z, k === floor(t * 4) % 16 ? 1 : 0, 3, 1) }
        else { let o; for (let k = 0; k <= 34; k++) { const u = k / 34, v = i % 3 === 0 ? sin(u * 12 + t * 2) * sin(u * PI) : i % 3 === 1 ? ns(u * 9, i, t) : exp(-u * 4) * sin(u * 34 - t * 3), c = [x - iw + u * 2 * iw, cy + v * ih * 0.9, Z]; if (o) p.seg(...o, ...c, i % 3 === 1 ? 1 : 0, 1.6, 1); o = c } }
      })
      ;[[0, 1], [1, 2], [0, 3], [3, 4], [4, 2], [4, 5], [3, 6], [6, 7], [5, 7], [1, 4]].forEach(([a, b], k) => {
        const A = at(M[a], a), B = at(M[b], b), f = k % 3 === 0 ? 1 : 0; A[0] += M[a][3] * 0.86; A[1] -= M[a][4] * 0.8; B[0] -= M[b][3] * 0.86; B[1] -= M[b][4] * 0.5; A[2] += 0.07; B[2] += 0.07
        cable(p, A, B, 0.16 + h(k) * 0.12 + 0.02 * sin(t + k), f, f ? 2.8 : 2, t * 0.3 + h(k)); p.dot(...A, 7, f, 1); p.dot(...B, 7, f, 1)
      })
    },
  },

  // bare trees in rain, and the recorder left standing among them
  forest: (() => {
    const segs = []
    const grow = (x, y, z, a, b, len, d, id) => {
      const nx = x + sin(a) * cos(b) * len, ny = y + cos(a) * len, nz = z + sin(a) * sin(b) * len
      segs.push([x, y, z, nx, ny, nz, d]); if (d <= 0) return
      const n = d > 4 ? 1 : d > 1 ? 2 : 3
      for (let k = 0; k < n + (h(id * 3.1) > 0.55 ? 1 : 0); k++) grow(nx, ny, nz, a * 0.75 + (h(id + k * 7.7) - 0.45) * (d > 4 ? 0.18 : 1.15), b + (h(id + k * 3.3) - 0.5) * 4, len * (0.72 + h(id + k) * 0.18), d - 1, id * 1.93 + k * 11.3 + 1)
    }
    ;[[-1.35, 0.1, 1], [-0.55, -0.9, 5], [0.5, -0.6, 9], [1.45, 0, 14], [0.95, -1.7, 21], [-1.1, -1.8, 33]].forEach(([x, z, id]) => grow(x, -1.15, z, 0.04, id, 0.52 + h(id) * 0.14, 6, id))
    return {
      pitch: 0.1, yaw: 0.1, scale: 1.05,
      draw(p, t) {
        for (const [a, b, c, d, e, f, k] of segs) { const w1 = (b + 1.15) ** 2 * 0.012 * sin(t * 0.8 + a), w2 = (e + 1.15) ** 2 * 0.012 * sin(t * 0.8 + a); p.seg(a + w1, b, c, d + w2, e, f, 0, 0.8 + k * 0.62, 0.55 + k * 0.07) }
        for (let i = 0; i < 26; i++) { let o; const z = mix(-2.4, 1.2, i / 25); for (let k = 0; k <= 30; k++) { const x = mix(-2.2, 2.2, k / 30), q = [x, -1.15 + 0.07 * ns(x * 2, z * 2), z]; if (o) p.seg(...o, ...q, 0, 1, 0.22 * sin((k / 30) * PI)); o = q } }
        for (let i = 0; i < 200; i++) { const u = (t * (0.8 + h(i) * 0.4) + h(i + 1)) % 1, x = mix(-2.2, 2.2, h(i + 2)), z = mix(-2, 1.4, h(i + 3)), y = mix(1.9, -1.15, u); p.seg(x, y, z, x + 0.018, y + 0.16, z, 0, 0.9, 0.42)
          if (i < 50) { const r = (t * 1.3 + h(i)) % 1; p.ring(x, -1.13, z, r * 0.12, 'xz', 0, 1, (1 - r) * 0.6, 12) } }
        const x = 0.05, z = 0.75, y = -0.62
        p.box(x, y, z, 0.17, 0.38, 0.07, { fill: 0.75, w: 1.6, al: 1 })
        p.quad([x - 0.12, y + 0.06, z + 0.072], [x + 0.12, y + 0.06, z + 0.072], [x + 0.12, y + 0.28, z + 0.072], [x - 0.12, y + 0.28, z + 0.072], 0.12)
        for (let k = 0; k < 13; k++) { const v = 0.02 + 0.075 * abs(ns(k * 2, floor(t * 9), 1)); p.seg(x - 0.1 + k * 0.0167, y + 0.17 - v, z + 0.076, x - 0.1 + k * 0.0167, y + 0.17 + v, z + 0.076, 1, 1.8, 1) }
        p.dot(x, y - 0.14, z + 0.09, sin(t * 3) > -0.4 ? 13 : 6, 1, 1)
        for (const s of [-1, 1]) { p.seg(x + s * 0.09, y + 0.38, z, x - s * 0.06, y + 0.58, z + 0.02, 0, 6, 1); for (let k = 0; k < 4; k++) p.ring(x - s * 0.02, y + 0.5, z, 0.2 + ((t * 0.35 + k / 4) % 1) * 1.1, 'xy', 1, 1.2, (1 - ((t * 0.35 + k / 4) % 1)) * 0.35, 40) }
      },
    }
  })(),

  // gear on a board; the cables find a new way round when a block moves
  cables: {
    pitch: 0.85, yaw: 0.55, sway: 0.1,
    draw(p, t) {
      const mv = sin(t * 0.55) * 0.42, G = 0.02
      const B = [[-1.35, -0.95, 0.24, 0.2], [-0.55, -0.95, 0.24, 0.2], [0.25, -0.95, 0.24, 0.2], [1.1, -0.95, 0.26, 0.2], [-0.15 + mv, 0, 0.72, 0.2], [-1.2, 0.95, 0.3, 0.2], [-0.2, 0.98, 0.3, 0.2], [0.95, 0.95, 0.34, 0.24], [1.5, 0.05, 0.2, 0.24]]
      for (let i = -9; i <= 9; i++) for (let j = -7; j <= 7; j++) p.dot(i * 0.2, -0.13, j * 0.2, 1.7, 0, 0.3)
      B.forEach(([x, z, w, d], i) => { const y = i === 4 ? 0.1 : 0; p.box(x, y, z, w, 0.12 + (i === 4 ? 0.03 : 0), d, { fill: 0.18, acc: i === 4 ? 0.8 : 0, line: i === 4 ? 1 : 0, w: 1.6, al: 1 })
        if (i === 4) for (let k = 0; k < 8; k++) p.ring(x - 0.56 + k * 0.16, y + 0.152, z, 0.045, 'xz', 0, 1.6, 1, 14) })
      const run = (x0, z0, x1, z1, lane, acc, id) => {
        const y = 0.02 + G * id, pts = [[x0, y, z0], [x0, y, lane], [x1, y, lane], [x1, y, z1]], L = [abs(lane - z0), abs(x1 - x0), abs(z1 - lane)], T = L[0] + L[1] + L[2]
        p.path(pts, acc, 3, 1)
        for (let k = 0; k < 2; k++) { let u = ((t * 0.28 + k / 2 + id * 0.13) % 1) * T, s = 0; while (s < 2 && u > L[s]) { u -= L[s]; s++ } const a = pts[s], b = pts[s + 1], q = L[s] ? min(1, u / L[s]) : 0; p.dot(mix(a[0], b[0], q), y + 0.01, mix(a[2], b[2], q), 7, 1 - acc, 1) }
      }
      ;[0, 1, 2, 3].forEach((i) => run(B[i][0], -0.75, B[4][0] - 0.5 + i * 0.32, -0.2, -0.58 + abs(1.5 - i) * 0.08 + i * 0.03, i === 1 ? 1 : 0, i))
      ;[5, 6, 7].forEach((i, k) => run(B[4][0] - 0.42 + k * 0.42, 0.2, B[i][0], B[i][1] - B[i][3], 0.4 + k * 0.1, k === 2 ? 1 : 0, k + 4))
      p.path([[B[4][0] + 0.72, 0.1, 0.03], [1.3, 0.1, 0.03]], 1, 3, 1)
    },
  },

  // stacked windows, and something restless searching behind them
  windows: {
    pitch: 0.16, yaw: 0.55, scale: 1.02,
    draw(p, t) {
      for (let k = 0; k < 5; k++) {
        const z = -0.95 + k * 0.42, x = -0.42 + k * 0.2, y = 0.42 - k * 0.2 + 0.03 * sin(t * 0.7 + k), w = 0.84, q = 0.6, Z = z + 0.004
        p.quad([x - w, y - q, z], [x + w, y - q, z], [x + w, y + q, z], [x - w, y + q, z], 0.03)
        p.path([[x - w, y - q, Z], [x + w, y - q, Z], [x + w, y + q, Z], [x - w, y + q, Z]], 0, 2, 1, true)
        p.quad([x - w, y + q - 0.13, Z], [x + w, y + q - 0.13, Z], [x + w, y + q, Z], [x - w, y + q, Z], k === 4 ? 0.95 : 0.5)
        for (let b = 0; b < 3; b++) { const bx = x + w - 0.07 - b * 0.11; p.quad([bx - 0.04, y + q - 0.105, Z + 0.004], [bx + 0.04, y + q - 0.105, Z + 0.004], [bx + 0.04, y + q - 0.025, Z + 0.004], [bx - 0.04, y + q - 0.025, Z + 0.004], 0) }
        const rows = 5, hit = floor(t * 1.4 + k * 2) % rows
        for (let r = 0; r < rows; r++) { const ry = y + q - 0.24 - r * 0.18; p.path([[x - w + 0.08, ry - 0.06, Z], [x - w + 0.2, ry - 0.06, Z], [x - w + 0.2, ry + 0.06, Z], [x - w + 0.08, ry + 0.06, Z]], 0, 1.1, 0.8, true)
          p.seg(x - w + 0.28, ry + 0.02, Z, x - w + 0.5 + h(r + k * 9) * 0.6, ry + 0.02, Z, 0, 2, 0.8); p.seg(x - w + 0.28, ry - 0.04, Z, x - w + 0.45 + h(r + k * 5) * 0.4, ry - 0.04, Z, 0, 1, 0.45)
          if (r === hit) p.quad([x - w + 0.05, ry - 0.08, Z + 0.001], [x + w - 0.05, ry - 0.08, Z + 0.001], [x + w - 0.05, ry + 0.08, Z + 0.001], [x - w + 0.05, ry + 0.08, Z + 0.001], 0.18) }
      }
      for (let i = 0; i < 1500; i++) { const y = 1 - (2 * (i + 0.5)) / 1500, a = i * 2.39996, s = Math.sqrt(1 - y * y), dx = cos(a) * s, dz = sin(a) * s, r = 0.62 + 0.24 * ns(dx * 2 + t * 0.3, y * 2, dz * 2 + t * 0.25); p.dot(0.85 + dx * r + 0.12 * sin(t * 0.4), 0.55 + y * r, -0.55 + dz * r, 1.6 + 2.4 * h(i), i % 3 ? 1 : 0, 0.75) }
    },
  },

  // one video dropped into several lists at once
  playlists: {
    pitch: 0.2, yaw: -0.5,
    draw(p, t) {
      const cyc = t % 5
      const card = (x, y, z, k, acc, al = 1) => {
        const w = 0.23 * k, q = 0.14 * k; p.quad([x - w, y - q, z], [x + w, y - q, z], [x + w, y + q, z], [x - w, y + q, z], 0.06, acc * 0.95)
        p.path([[x - w, y - q, z], [x + w, y - q, z], [x + w, y + q, z], [x - w, y + q, z]], acc, 1.5, al, true); const s = 0.055 * k; p.path([[x - s * 0.7, y - s, z + 0.004], [x + s, y, z + 0.004], [x - s * 0.7, y + s, z + 0.004]], 0, acc ? 2 : 1.3, al, true)
      }
      for (let l = 0; l < 5; l++) {
        const x = (l - 2) * 0.62 + 0.1, z = -abs(l - 2) * 0.12, on = l !== 1, go = 0.7 + l * 0.32, u = on ? sm(go, go + 0.9, cyc) : 0
        for (let r = 0; r < 4; r++) card(x, 0.28 - r * 0.36 - (on ? u * 0.0 : 0), z, 1, 0, 0.75)
        p.path([[x - 0.28, -1.05, z - 0.01], [x + 0.28, -1.05, z - 0.01], [x + 0.28, 0.76, z - 0.01], [x - 0.28, 0.76, z - 0.01]], 0, 1, 0.4, true)
        p.path([[x - 0.07, 0.83, z], [x + 0.07, 0.83, z], [x + 0.07, 0.97, z], [x - 0.07, 0.97, z]], on && cyc > go - 0.3 ? 1 : 0, 1.8, 1, true)
        if (on && cyc > go - 0.3) p.path([[x - 0.045, 0.9, z + 0.01], [x - 0.01, 0.86, z + 0.01], [x + 0.05, 0.945, z + 0.01]], 1, 3, 1)
        if (on && cyc > go) { const a = 1 - sm(4.5, 5, cyc); card(mix(0.1, x, u), mix(1.45, 0.62, u), mix(0.7, z + 0.01, u) + sin(u * PI) * 0.25, 1, 1, a) }
      }
      card(0.1, 1.45, 0.7, 1.7, 1)
    },
  },

  // a month of nights; the thirtieth changes the bill
  nights: {
    pitch: 0.5, yaw: 0.5, sway: 0.12,
    draw(p, t) {
      const d = min(30, (t % 9) * 4.6)
      for (let i = 0; i < 30; i++) {
        const x = ((i % 6) - 2.5) * 0.48, z = (floor(i / 6) - 2) * 0.48, k = sm(i, i + 1, d), last = i === 29, full = sm(29.4, 30, d)
        const y = 0.05 + k * (last ? 0.55 : 0.16) - (last ? 0 : full * 0.12)
        p.box(x, y - 0.3, z, 0.19, y, 0.19, { fill: 0.08 + k * 0.14, acc: last ? full * 0.95 : k * (1 - full) * 0.35, line: last && full > 0.3 ? 1 : 0, w: 1.4, al: 0.45 + k * 0.5 })
        const top = y * 2 - 0.3 + 0.004; if (k > 0.03) p.ring(x, top, z, 0.085, 'xz', 0, 1.2, 0.3 + k * 0.6, 18, 0, max(0.01, k) * 6.283)
      }
    },
  },
}
