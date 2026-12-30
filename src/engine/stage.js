// A small immediate-mode WebGL2 renderer.
// Every frame a figure rewrites its lines, faces and dots into flat buffers.
// Between two figures the lines break apart and a shared body of particles,
// sampled from both, carries the matter from one shape to the next.
import { figures } from './figures.js'

const LINE_VS = `#version 300 es
layout(location=0) in vec2 q; layout(location=1) in vec3 a; layout(location=2) in vec3 b; layout(location=3) in vec3 s;
uniform mat4 M; uniform vec2 res; uniform vec4 shift; uniform float vis, px, T; out vec4 c; out float e; flat out float hw;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
vec4 P(vec3 p){vec4 v=M*vec4(p,1.); v.xy=v.xy*shift.z+shift.xy*v.w; return v;}
void main(){
  float r=h(float(gl_InstanceID)); float v=smoothstep(r*.65,r*.65+.35,vis); float o=1.-v;
  vec3 mid=(a+b)*.5; vec3 d=vec3(h(r*91.)-.5,h(r*57.)-.5,h(r*23.)-.5)*o*o*1.6;
  vec4 A=P(mix(mid,a,v)+d), B=P(mix(mid,b,v)+d);
  vec2 sa=A.xy/A.w*res, sb=B.xy/B.w*res; vec2 t=sb-sa; float L=length(t); t=L>.001?t/L:vec2(1,0);
  float w=s.y*px*.5; hw=w; e=q.y*(w+1.);
  vec4 C=mix(A,B,q.x); C.xy+=(vec2(-t.y,t.x)*e+t*(q.x*2.-1.)*.5)*2./res*C.w*.5*2.;
  gl_Position=C; float f=smoothstep(10.2,5.2,C.w); c=vec4(s.x,s.z*v*mix(.16,1.,f),0,0);
}`
const LINE_FS = `#version 300 es
precision highp float; in vec4 c; in float e; flat in float hw; uniform vec3 ink,acc; out vec4 o;
void main(){float k=clamp(hw+.5-abs(e),0.,1.)*min(1.,hw*2.); float al=c.y*k; if(al<.004)discard; o=vec4(mix(ink,acc,c.x)*al,al);}`
const FACE_VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 s; uniform mat4 M; uniform vec4 shift; out vec2 c; out float f;
void main(){vec4 v=M*vec4(p,1.); v.xy=v.xy*shift.z+shift.xy*v.w; gl_Position=v; c=s; f=smoothstep(10.2,5.2,v.w);}`
const FACE_FS = `#version 300 es
precision highp float; in vec2 c; in float f; uniform vec3 ink,acc,ground; uniform float vis; out vec4 o;
void main(){float a=smoothstep(.55,1.,vis); vec3 k=mix(mix(ground,ink,c.x*mix(.4,1.,f)),acc,c.y); o=vec4(k*a,a);}`
const DOT_VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 s; uniform mat4 M; uniform vec4 shift; uniform float px; out vec2 c;
void main(){vec4 v=M*vec4(p,1.); v.xy=v.xy*shift.z+shift.xy*v.w; gl_Position=v; gl_PointSize=max(1.,s.x*px*7./v.w); c=vec2(s.y,s.z*mix(.25,1.,smoothstep(10.5,5.,v.w)));}`
const DOT_FS = `#version 300 es
precision highp float; in vec2 c; uniform vec3 ink,acc; out vec4 o;
void main(){float d=length(gl_PointCoord-.5); float a=c.y*smoothstep(.5,.36,d); if(a<.004)discard; o=vec4(mix(ink,acc,c.x)*a,a);}`
const BACK_VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,1.,1.);}`
const BACK_FS = `#version 300 es
precision highp float; uniform vec3 ground,ink; uniform vec2 res; uniform vec4 shift; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=gl_FragCoord.xy/res*2.-1.; u-=shift.xy; u.x*=res.x/res.y; float g=exp(-dot(u,u)*.9);
 float l=dot(ground,vec3(.3,.6,.1)); vec3 k=mix(ground*mix(.86,.955,l),mix(ground,l>.5?vec3(1.):ink,l>.5?.4:.075),g);
 k+=(h(gl_FragCoord.xy)-.5)*.028; o=vec4(k,1.);}`

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const mix = (a, b, t) => a + (b - a) * t
const mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
export const ease = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
const css = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`

const SEG = 9, FACE = 5, DOT = 6
class Pen {
  constructor() {
    this.s = new Float32Array(9000 * SEG); this.f = new Float32Array(30000 * FACE); this.d = new Float32Array(9000 * DOT)
    this.clear()
  }
  clear() { this.ns = this.nf = this.nd = 0; this.m = null }
  // place a local frame: position, then rotation about y and x, then scale
  at(x, y, z, ry = 0, rx = 0, k = 1) {
    const c = Math.cos(ry), s = Math.sin(ry), e = Math.cos(rx), g = Math.sin(rx)
    this.m = [c * k, s * g * k, s * e * k, x, 0, e * k, -g * k, y, -s * k, c * g * k, c * e * k, z]
  }
  home() { this.m = null }
  p(x, y, z) {
    const m = this.m; if (!m) return [x, y, z]
    return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]]
  }
  seg(ax, ay, az, bx, by, bz, acc = 0, w = 1.2, al = 0.9) {
    let i = this.ns * SEG; if (i + SEG > this.s.length || al < 0.01) return
    const s = this.s
    if (this.m) { [ax, ay, az] = this.p(ax, ay, az); [bx, by, bz] = this.p(bx, by, bz) }
    s[i++] = ax; s[i++] = ay; s[i++] = az; s[i++] = bx; s[i++] = by; s[i++] = bz; s[i++] = acc; s[i++] = w; s[i] = al
    this.ns++
  }
  path(pts, acc, w, al, close) {
    for (let i = 1; i < pts.length; i++) this.seg(...pts[i - 1], ...pts[i], acc, w, al)
    if (close) this.seg(...pts[pts.length - 1], ...pts[0], acc, w, al)
  }
  // circle in the plane 'xy', 'xz' or 'yz'
  ring(x, y, z, r, plane = 'xy', acc = 0, w = 1.2, al = 0.9, n = 40, from = 0, to = 6.28319) {
    let o
    for (let i = 0; i <= n; i++) {
      const a = mix(from, to, i / n), u = Math.cos(a) * r, v = Math.sin(a) * r
      const q = plane === 'xy' ? [x + u, y + v, z] : plane === 'xz' ? [x + u, y, z + v] : [x, y + u, z + v]
      if (o) this.seg(...o, ...q, acc, w, al); o = q
    }
  }
  tri(a, b, c, sh, acc) {
    const f = this.f; let i = this.nf * FACE; if (i + 15 > f.length) return
    for (const v of [a, b, c]) { f[i++] = v[0]; f[i++] = v[1]; f[i++] = v[2]; f[i++] = sh; f[i++] = acc }
    this.nf += 3
  }
  quad(a, b, c, d, fill = 0.08, acc = 0) {
    if (this.m) { a = this.p(...a); b = this.p(...b); c = this.p(...c); d = this.p(...d) }
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const l = Math.hypot(...n) || 1, k = Math.abs((n[0] * 0.35 + n[1] * 0.8 + n[2] * 0.48) / l)
    const sh = fill * (0.3 + 0.9 * k)
    this.tri(a, b, c, sh, acc); this.tri(a, c, d, sh, acc)
  }
  box(x, y, z, hx, hy, hz, { fill = 0.1, acc = 0, line = 0, w = 1.1, al = 0.85 } = {}) {
    const v = []
    for (let i = 0; i < 8; i++) v.push([x + (i & 1 ? hx : -hx), y + (i & 2 ? hy : -hy), z + (i & 4 ? hz : -hz)])
    for (const [a, b, c, d] of [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]) this.quad(v[a], v[b], v[c], v[d], fill, acc)
    if (al) for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) this.seg(...v[a], ...v[b], line, w, al)
  }
  dot(x, y, z, size = 3, acc = 0, al = 0.9) {
    const d = this.d; let i = this.nd * DOT; if (i + DOT > d.length || al < 0.01) return
    if (this.m) [x, y, z] = this.p(x, y, z)
    d[i++] = x; d[i++] = y; d[i++] = z; d[i++] = size; d[i++] = acc; d[i] = al; this.nd++
  }
}

function program(gl, vs, fs) {
  const p = gl.createProgram()
  for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    gl.attachShader(p, s)
  }
  gl.linkProgram(p)
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
  for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k) }
  return { p, u }
}

export function startStage(canvas, chapters, onChapter) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' })
  const root = document.documentElement
  const colors = chapters.map((c) => [hex(c.ground), hex(c.ink), hex(c.accent)])
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const els = chapters.map((c) => document.getElementById(c.id))
  const titles = els.map((e) => e.querySelector('[data-stretch]'))
  let anchors = [], W = 1, H = 1, dpr = 1, narrow = false, raf = 0, current = -1, dead = false, lost = false
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, vx: 0 }, strikes = []

  let prog, buf, vao
  const build = () => {
    prog = { line: program(gl, LINE_VS, LINE_FS), face: program(gl, FACE_VS, FACE_FS), dot: program(gl, DOT_VS, DOT_FS), back: program(gl, BACK_VS, BACK_FS) }
    buf = { quad: gl.createBuffer(), seg: gl.createBuffer(), face: gl.createBuffer(), dot: gl.createBuffer() }
    vao = { line: gl.createVertexArray(), face: gl.createVertexArray(), dot: gl.createVertexArray(), none: gl.createVertexArray() }
    const attr = (i, n, stride, off, div) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4); if (div) gl.vertexAttribDivisor(i, 1) }
    gl.bindVertexArray(vao.line)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW); attr(0, 2, 2, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.seg); attr(1, 3, SEG, 0, 1); attr(2, 3, SEG, 3, 1); attr(3, 3, SEG, 6, 1)
    gl.bindVertexArray(vao.face); gl.bindBuffer(gl.ARRAY_BUFFER, buf.face); attr(0, 3, FACE, 0); attr(1, 2, FACE, 3)
    gl.bindVertexArray(vao.dot); gl.bindBuffer(gl.ARRAY_BUFFER, buf.dot); attr(0, 3, DOT, 0); attr(1, 3, DOT, 3)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL)
  }
  if (gl) build()

  const N = innerWidth < 800 ? 2200 : 5200
  const seeds = new Float32Array(N * 4).map(() => Math.random())
  const order = Uint32Array.from({ length: N }, (_, i) => i)
  for (let i = N - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]] }
  const pens = [new Pen(), new Pen()], dust = new Float32Array(N * DOT), from = new Float32Array(N * 3), to = new Float32Array(N * 3)

  // spread N points evenly along everything the pen drew, then rotate into the world
  const sample = (pen, R, out) => {
    let total = 0; const s = pen.s, n = pen.ns
    for (let i = 0; i < n; i++) { const k = i * SEG; total += Math.hypot(s[k + 3] - s[k], s[k + 4] - s[k + 1], s[k + 5] - s[k + 2]) }
    const step = total / N; let i = 0, acc = 0, len = 0
    const L = (k) => Math.hypot(s[k + 3] - s[k], s[k + 4] - s[k + 1], s[k + 5] - s[k + 2])
    if (n) len = L(0)
    for (let q = 0; q < N; q++) {
      const want = (q + 0.5) * step
      while (acc + len < want && i < n - 1) { acc += len; i++; len = L(i * SEG) }
      const k = i * SEG, t = len ? Math.min(1, (want - acc) / len) : 0
      const x = mix(s[k], s[k + 3], t), y = mix(s[k + 1], s[k + 4], t), z = mix(s[k + 2], s[k + 5], t), o = order[q] * 3
      out[o] = R[0] * x + R[4] * y + R[8] * z; out[o + 1] = R[1] * x + R[5] * y + R[9] * z; out[o + 2] = R[2] * x + R[6] * y + R[10] * z
    }
  }
  // column-major view * rotation
  const rot = (ry, rx, z = 0) => {
    const c = Math.cos(ry), s = Math.sin(ry), e = Math.cos(rx), g = Math.sin(rx)
    return [c, g * s, -e * s, 0, 0, e, g, 0, s, -g * c, e * c, 0, 0, 0, z, 1]
  }
  const mul = (a, b) => { const o = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += a[k * 4 + j] * b[i * 4 + k]; return o }

  const measure = () => {
    W = innerWidth; H = innerHeight; narrow = W < 820; dpr = Math.min(devicePixelRatio || 1, narrow ? 2 : 1.75)
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    anchors = els.map((e, i) => { const r = e.getBoundingClientRect(); return r.top + scrollY + (i === els.length - 1 ? H / 2 : r.height / 2) })
  }

  const upload = (b, data, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n), gl.DYNAMIC_DRAW) }
  const use = (P, M, shift, c, vis) => {
    gl.useProgram(P.p); const u = P.u
    u.M && gl.uniformMatrix4fv(u.M, false, M); u.shift && gl.uniform4fv(u.shift, shift)
    u.res && gl.uniform2f(u.res, canvas.width, canvas.height); u.px && gl.uniform1f(u.px, dpr); u.vis && gl.uniform1f(u.vis, vis)
    u.ground && gl.uniform3fv(u.ground, c[0]); u.ink && gl.uniform3fv(u.ink, c[1]); u.acc && gl.uniform3fv(u.acc, c[2])
  }
  const dots = (data, n, M, shift, c) => { if (!n) return; upload(buf.dot, data, n * DOT); gl.bindVertexArray(vao.dot); use(prog.dot, M, shift, c, 1); gl.drawArrays(gl.POINTS, 0, n) }

  const view = (i, t) => {
    const f = figures[chapters[i].figure], full = f.full
    const R = rot((f.yaw || 0) + Math.sin(t * 0.22 + i) * (f.sway ?? 0.16) + mouse.x * 0.28, (f.pitch || 0) + mouse.y * 0.12)
    const k = (narrow ? (full ? 1 : 0.62) : 1) * (f.scale || 1) * (narrow ? 1 : Math.min(1, (W / H) / 1.55))
    const end = i === chapters.length - 1
    return { f, R, shift: full ? [0, end ? -0.25 : (narrow ? 0.05 : -0.05), k, 0] : narrow ? [0, 0.42, k, 0] : [0.36, 0.02, k, 0] }
  }

  const frame = (now) => {
    raf = 0; if (dead || lost) return
    const t = still.matches ? 6 : now / 1000
    const y = scrollY + H / 2; let i = 0
    while (i < anchors.length - 2 && y > anchors[i + 1]) i++
    const p = Math.min(1, Math.max(0, (y - anchors[i]) / (anchors[i + 1] - anchors[i] || 1)))
    const g = ease(0.4, 0.6, p), c = [0, 1, 2].map((k) => mix3(colors[i][k], colors[i + 1][k], g))
    const near = p < 0.5 ? i : i + 1
    if (near !== current) {
      current = near; onChapter(near)
      root.style.setProperty('--ink', chapters[near].ink); root.style.setProperty('--accent', chapters[near].accent)
    }
    root.style.setProperty('--ground', css(c[0]))
    if (!still.matches) for (const j of [i, i + 1]) if (titles[j]) {
      const d = Math.min(1, Math.abs(y - anchors[j]) / (H * 0.62)); titles[j].style.fontStretch = `${(125 - 63 * ease(0.12, 1, d)).toFixed(1)}%`
    }
    if (gl) {
      mouse.vx = mouse.tx - mouse.x; mouse.x += mouse.vx * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06
      const same = chapters[i].figure === chapters[i + 1].figure
      const visA = same ? 1 : 1 - ease(0.2, 0.52, p), visB = same ? 0 : ease(0.5, 0.82, p), trans = same ? 0 : ease(0.18, 0.4, p) * (1 - ease(0.62, 0.86, p))
      const A = view(i, t), B = view(i + 1, t), m = ease(0.28, 0.74, p)
      const cam = 7.4, asp = canvas.width / canvas.height, F = 3.3
      const P = [F / asp, 0, 0, 0, 0, F, 0, 0, 0, 0, -1.02, -1, 0, 0, -0.4, 0]
      const V = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -cam, 1], PV = mul(P, V)
      gl.viewport(0, 0, canvas.width, canvas.height); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const sh = A.shift.map((v, k) => mix(v, B.shift[k], m))
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(vao.none); use(prog.back, null, sh, c, 1); gl.drawArrays(gl.TRIANGLES, 0, 3)
      const env = { mouse, strikes, calm: i > 0, narrow }
      ;[[A, visA, 0], [B, visB, 1]].forEach(([X, vis, k]) => {
        const pen = pens[k]; pen.clear()
        if (vis <= 0 && trans <= 0) return
        X.f.draw(pen, t, env)
        if (vis <= 0.002) return
        const M = mul(PV, X.R)
        gl.enable(gl.DEPTH_TEST)
        if (pen.nf && vis > 0.55) {
          upload(buf.face, pen.f, pen.nf * FACE); gl.bindVertexArray(vao.face); use(prog.face, M, X.shift, c, vis)
          gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 4); gl.drawArrays(gl.TRIANGLES, 0, pen.nf); gl.disable(gl.POLYGON_OFFSET_FILL)
        }
        gl.depthMask(false)
        upload(buf.seg, pen.s, pen.ns * SEG); gl.bindVertexArray(vao.line); use(prog.line, M, X.shift, c, vis); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, pen.ns)
        if (vis < 1) for (let q = 0; q < pen.nd; q++) pen.d[q * DOT + 5] *= vis * vis
        dots(pen.d, pen.nd, M, X.shift, c)
      })
      if (trans > 0.003 && pens[0].ns && pens[1].ns) {
        sample(pens[0], A.R, from); sample(pens[1], B.R, to)
        for (let q = 0; q < N; q++) {
          const a = seeds[q * 4], b = seeds[q * 4 + 1], d = seeds[q * 4 + 2], j = q * 3, o = q * DOT
          const u = ease(a * 0.4, a * 0.4 + 0.6, m), arc = Math.sin(u * Math.PI), an = b * 6.283 + u * 2.6 + t * 0.15, r = arc * (0.25 + d * 1.15)
          dust[o] = mix(from[j], to[j], u) + Math.cos(an) * r; dust[o + 1] = mix(from[j + 1], to[j + 1], u) + Math.sin(an) * r * 0.7 + arc * (b - 0.5) * 0.5
          dust[o + 2] = mix(from[j + 2], to[j + 2], u) + Math.sin(an * 1.3) * r * 0.8
          dust[o + 3] = 1.4 + d * d * 2.4; dust[o + 4] = b > 0.9 ? 1 : 0; dust[o + 5] = trans * (0.35 + 0.6 * a)
        }
        gl.disable(gl.DEPTH_TEST); dots(dust, N, PV, sh, c)
      }
    }
    if (!still.matches && !document.hidden) raf = requestAnimationFrame(frame)
  }
  const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(frame) }
  const resize = () => { measure(); kick() }
  const move = (e) => { mouse.tx = (e.clientX / W) * 2 - 1; mouse.ty = (e.clientY / H) * 2 - 1 }
  const down = (e) => { strikes.push({ x: (e.clientX / W) * 2 - 1, y: (e.clientY / H) * 2 - 1, t: performance.now() / 1000 }); if (strikes.length > 5) strikes.shift() }
  const onLost = (e) => { e.preventDefault(); lost = true }, onBack = () => { lost = false; build(); kick() }
  measure(); kick()
  const ro = new ResizeObserver(resize); ro.observe(document.body)
  addEventListener('resize', resize); addEventListener('scroll', kick, { passive: true }); addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerdown', down, { passive: true }); document.addEventListener('visibilitychange', kick)
  canvas.addEventListener('webglcontextlost', onLost); canvas.addEventListener('webglcontextrestored', onBack)
  document.fonts?.ready.then(resize)
  return () => {
    dead = true; cancelAnimationFrame(raf); ro.disconnect()
    removeEventListener('resize', resize); removeEventListener('scroll', kick); removeEventListener('pointermove', move)
    removeEventListener('pointerdown', down); document.removeEventListener('visibilitychange', kick)
  }
}
