import { PACE } from "../domain/pace.ts";
import { currentPace, onPaceChange, reportFrame } from "./pace.ts";
import { onceVisible } from "./visibility.ts";

/**
 * Fuego y chispas en WebGL. El sombreador deforma ruido fractal hacia arriba y lo pinta con la
 * temperatura: rojo oscuro, brasa, dorado y casi blanco.
 */

const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float unit;
uniform float reach;
uniform float time;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amplitude * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    amplitude *= 0.5;
  }
  return sum;
}

vec4 flames(vec2 p) {
  float height = p.y / reach;
  if (height > 1.5) return vec4(0.0);
  float warp = fbm(p * vec2(2.1, 1.0) + vec2(0.0, -time * 0.55));
  float body = fbm(vec2(
    p.x * 3.4 + (warp - 0.5) * (0.8 + height * 2.6),
    p.y * 1.05 - time * 1.05 + warp * 0.9
  ));
  float wisps = 1.0 - abs(2.0 * noise(vec2(p.x * 7.0 + warp * 5.0, p.y * 2.6 - time * 2.2)) - 1.0);
  float crest = 0.62 + 0.62 * noise(vec2(p.x * 1.2, time * 0.18));
  float heat = clamp(body * 1.75 + wisps * 0.16 - 0.36 - height / crest * 0.78, 0.0, 1.0);

  vec3 color = mix(vec3(0.26, 0.02, 0.0), vec3(0.93, 0.22, 0.02), smoothstep(0.03, 0.46, heat));
  color = mix(color, vec3(1.0, 0.62, 0.22), smoothstep(0.42, 0.8, heat));
  color = mix(color, vec3(1.0, 0.89, 0.66), smoothstep(0.9, 1.3, heat));
  float alpha = smoothstep(0.0, 0.55, heat);
  return vec4(color * alpha, alpha);
}

float sparks(vec2 p) {
  float glow = 0.0;
  for (int i = 0; i < 3; i++) {
    float layer = float(i);
    vec2 g = p * (1.9 + layer * 1.2);
    g.y -= time * (0.42 + layer * 0.2);
    g.x += sin(g.y * 0.8 + layer * 2.0) * 0.4;
    vec2 cell = floor(g);
    float chance = hash(cell + layer * 7.3);
    if (chance < 0.74) continue;
    vec2 at = (vec2(hash(cell + 3.1), hash(cell + 9.7)) - 0.5) * 0.6;
    float d = length((fract(g) - 0.5 - at) * vec2(1.0, 0.7));
    float radius = 0.012 + 0.02 * hash(cell + 5.5);
    float flicker = 0.6 + 0.4 * sin(time * 5.0 * chance + cell.x * 9.0);
    glow += flicker * (smoothstep(radius, 0.0, d) + 0.22 * smoothstep(radius * 6.0, 0.0, d));
  }
  return glow;
}

void main() {
  vec2 p = gl_FragCoord.xy / unit;
  vec4 fire = flames(p);
  float fade = smoothstep(1.0, 0.25, gl_FragCoord.y / size.y);
  float spark = clamp(sparks(p) * fade, 0.0, 1.0);
  gl_FragColor = fire + vec4(vec3(1.0, 0.55, 0.18) * spark, spark) * (1.0 - fire.a);
}
`;

/** Píxeles CSS que mide una unidad del sombreador: define el tamaño de las lenguas de fuego. */
const UNIT = 260;
const MAX_WIDTH = 1280;
const FRAME_MS = 1000 / 30;
/** Un instante cualquiera con llamas parejas, para quien prefiere no ver movimiento. */
const STILL_SECONDS = 14;

function compile(gl: WebGLRenderingContext, type: GLenum, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function link(gl: WebGLRenderingContext): WebGLProgram | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Safari no tiene `requestIdleCallback`. */
const whenIdle = () =>
  new Promise<unknown>((resolve) => {
    if ("requestIdleCallback" in window) requestIdleCallback(resolve, { timeout: 1200 });
    else setTimeout(resolve, 200);
  });

/** Enciende el lienzo. Sin WebGL no hace nada: queda el resplandor de CSS que está detrás. */
export async function lightFire(canvas: HTMLCanvasElement): Promise<void> {
  /* Compilar el sombreador traba un celular lento: va cuando hace falta y con la página ya a la vista. */
  await onceVisible(canvas, { rootMargin: "400px" });
  await whenIdle();

  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  const program = gl && link(gl);
  if (!gl || !program) return;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = { size: uniform("size"), unit: uniform("unit"), reach: uniform("reach"), time: uniform("time") };
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let seconds = STILL_SECONDS;
  let last = 0;
  let previous = 0;
  let frame = 0;
  let visible = false;

  const draw = () => {
    gl.uniform1f(uniforms.time, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    const detail = Number(canvas.dataset["detail"]) * (currentPace() === PACE.FULL ? 1 : 0.5);
    const scale = Math.min(1, MAX_WIDTH / clientWidth) * detail;
    canvas.width = Math.round(clientWidth * scale);
    canvas.height = Math.round(clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.size, canvas.width, canvas.height);
    gl.uniform1f(uniforms.unit, UNIT * scale);
    gl.uniform1f(uniforms.reach, (Number(canvas.dataset["reach"]) * clientHeight) / UNIT);
    draw();
  };

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    if (previous) reportFrame(now - previous);
    previous = now;
    const elapsed = now - last;
    if (elapsed < FRAME_MS) return;
    /* Al volver de una pausa el fuego sigue donde estaba, sin saltos. */
    seconds += Math.min(elapsed, FRAME_MS * 2) / 1000;
    last = now;
    draw();
  };

  const update = () => {
    cancelAnimationFrame(frame);
    previous = 0;
    if (visible && !still.matches && currentPace() !== PACE.CALM) frame = requestAnimationFrame(loop);
  };

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    update();
  }).observe(canvas);
  still.addEventListener("change", update);
  onPaceChange(() => {
    resize();
    update();
  });
}
