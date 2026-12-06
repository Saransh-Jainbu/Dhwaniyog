import { useEffect, useRef } from "react";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

// Chladni figure: sand collects on the nodal lines of
//   sin(n·πx)·sin(m·πy) − sin(m·πx)·sin(n·πy)
// The pointer "strikes" the plate: grains near it scatter and re-settle.
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform vec2 uNM; uniform vec2 uMouse; uniform float uTime; uniform float uShake;
uniform vec3 uBg; uniform vec3 uSand; uniform vec2 uCenter; uniform float uSize;
const float PI = 3.14159265;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }

void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 q = (px - uCenter * uRes) / (uSize * uRes.y) + .5;      // plate space 0..1

  vec2 mq = (uMouse * uRes - uCenter * uRes) / (uSize * uRes.y) + .5;
  float d = length(q - mq);
  float strike = exp(-d * d * 60.) * uShake;

  float n = uNM.x, m = uNM.y;
  float f = sin(n*PI*q.x)*sin(m*PI*q.y) - sin(m*PI*q.x)*sin(n*PI*q.y);
  f += strike * (hash(floor(px/2.) + floor(uTime*24.)) - .5) * 2.2;  // scattered by the strike

  vec2 cell = floor(px / 1.5);
  float g = hash(cell);
  // grains jitter very slightly: the plate is humming
  float hum = .012 * sin(uTime*30. + g*40.);
  float sand = step(abs(f + hum), .11 * (.12 + g * 1.15)) * step(.12, hash(cell + 7.3));
  sand = max(sand, step(.998, hash(cell + 31.7)) * .5);

  // sand only exists on the plate; fade toward its edge
  vec2 e = min(q, 1. - q);
  float inPlate = smoothstep(0., .06, min(e.x, e.y));
  sand *= inPlate;

  vec3 col = uBg + vec3(.03) * (1. - inPlate) * 0.;
  col = mix(col, uSand, sand);
  // faint plate surface
  col += inPlate * vec3(.012) * (.6 + hash(cell + 3.1));
  // soft vignette
  vec2 uv = px / uRes;
  col *= 1. - .5 * dot(uv - .5, uv - .5);
  gl_FragColor = vec4(col, 1.);
}`;

const MODES = [[2, 3], [3, 5], [4, 7], [3, 8], [5, 6], [2, 7], [4, 9]];
const ease = (t) => t * t * (3 - 2 * t);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export default function ChladniPlate({ bg = "#12100E", sand = "#EFE6D2", className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { antialias: false });
    if (!gl) return;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = (n) => gl.getUniformLocation(prog, n);
    const uRes = U("uRes"), uNM = U("uNM"), uMouse = U("uMouse"), uTime = U("uTime"),
      uShake = U("uShake"), uCenter = U("uCenter"), uSize = U("uSize");
    gl.uniform3fv(U("uBg"), hex(bg));
    gl.uniform3fv(U("uSand"), hex(sand));

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: .5, y: .5, tx: .5, ty: .5, shake: 0 };
    let raf, visible = true, last = { x: .5, y: .5 };

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
      const v = Math.hypot(mouse.tx - last.x, mouse.ty - last.y);
      mouse.shake = Math.min(1, mouse.shake + v * 6);
      last = { x: mouse.tx, y: mouse.ty };
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);

    const t0 = performance.now(), HOLD = 6, MORPH = 2.4;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = reduced ? HOLD : (performance.now() - t0) / 1000 + HOLD;
      const k = Math.floor(t / (HOLD + MORPH)), local = t - k * (HOLD + MORPH);
      const a = MODES[k % MODES.length], b = MODES[(k + 1) % MODES.length];
      const w = local < HOLD ? 0 : ease((local - HOLD) / MORPH);
      const wide = canvas.width / canvas.height;
      // wide screens: plate sits right and bleeds; narrow: centred behind text
      const size = wide > 1.1 ? 1.05 : 0.95 * wide;
      const cx = wide > 1.1 ? 0.7 : 0.5;
      mouse.x += (mouse.tx - mouse.x) * .12; mouse.y += (mouse.ty - mouse.y) * .12;
      mouse.shake *= .94;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uNM, a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uShake, mouse.shake + (w > 0 && w < 1 ? 0.5 : 0));
      gl.uniform1f(uTime, t);
      gl.uniform2f(uCenter, cx, 0.5);
      gl.uniform1f(uSize, size);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    resize(); frame();
    addEventListener("resize", resize);
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
    };
  }, [bg, sand]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Sand settling along the nodal lines of a vibrating plate"
      className={`block w-full h-full ${className}`}
      style={{ background: bg }}
    />
  );
}
