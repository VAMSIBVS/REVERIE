import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../../engines/AudioEngine';

interface CosmicDriftCanvasProps {
  /** Audio intensity 0..1 */
  audioIntensity?: number;
  /** Audio bass 0..1 */
  audioBass?: number;
  /** Beat onset pulse 0..1 */
  beatPulse?: number;
  /** Pauses shader loop when inactive */
  active?: boolean;
  /** Freezes motion cleanly when reducedMotion is enabled */
  reducedMotion?: boolean;
  /** Softens center contrast slightly when lyrics are displayed in front */
  dimForLyrics?: boolean;
  className?: string;
}

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

/**
 * CosmicDriftCanvas — Beat-reactive volumetric Orion/Cyan/Crimson nebula,
 * 3-layer parallax starfield, and drifting celestial planet (Reference 3).
 */
const FRAGMENT_SHADER = `
  precision mediump float;

  varying vec2 v_uv;
  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_energy;
  uniform float u_bass;
  uniform float u_beat;
  uniform float u_dim;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  vec3 starLayer(vec2 uv, float scale, float speed, float seed) {
    float z = fract(u_time * speed + seed);
    float fade = smoothstep(0.0, 0.18, z) * smoothstep(1.0, 0.72, z);
    vec2 p = uv * scale * (1.35 - z * 0.65);
    vec2 id = floor(p);
    vec2 gv = fract(p) - 0.5;

    float rnd = hash21(id + seed * 91.7);
    if (rnd < 0.86) return vec3(0.0);

    vec2 offs = vec2(hash21(id + 13.1), hash21(id + 47.3)) - 0.5;
    float d = length(gv - offs * 0.62);
    float size = mix(0.012, 0.042, fract(rnd * 37.3));
    float core = smoothstep(size, 0.0, d);
    float halo = exp(-d * 18.0) * 0.35;
    float twinkle = 0.78 + 0.22 * sin(u_time * (1.2 + fract(rnd * 19.1) * 2.4) + rnd * 62.0);
    vec3 starCol = mix(vec3(0.76, 0.88, 1.0), vec3(1.0, 0.88, 0.74), fract(rnd * 113.7));

    float spike = 0.0;
    if (rnd > 0.985) {
      vec2 sp = gv - offs * 0.62;
      spike = (exp(-abs(sp.x) * 48.0) * exp(-abs(sp.y) * 8.0) +
               exp(-abs(sp.y) * 48.0) * exp(-abs(sp.x) * 8.0)) * 0.45;
    }
    return starCol * (core + halo + spike) * fade * twinkle;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res.xy) / min(u_res.x, u_res.y);
    float t = u_time * 0.055;
    float cycle = u_time * 0.045;
    float w0 = 0.5 + 0.5 * sin(cycle);
    float w1 = 0.5 + 0.5 * sin(cycle + 2.094);
    float w2 = 0.5 + 0.5 * sin(cycle + 4.188);
    float wSum = w0 + w1 + w2 + 0.0001;
    w0 /= wSum; w1 /= wSum; w2 /= wSum;

    vec2 camDrift = vec2(sin(t * 0.7) * 0.14, cos(t * 0.5) * 0.08);
    vec2 p = uv * (0.94 + 0.06 * sin(t * 0.4) - u_beat * 0.025) + camDrift;

    vec2 q = vec2(
      fbm(p * 1.45 + vec2(t * 0.35, -t * 0.22)),
      fbm(p * 1.45 + vec2(-t * 0.28 + 5.2, t * 0.31 + 1.3))
    );
    float neb1 = fbm(p * 1.75 + 1.65 * q + vec2(t * 0.18, -t * 0.14));
    float neb2 = fbm(p * 2.6 - 1.2 * q + vec2(-t * 0.12, t * 0.16));

    float radialMask = smoothstep(1.22, 0.18, length(uv * vec2(0.82, 1.05)));
    float cloudDensity = smoothstep(0.26, 0.84, neb1) * radialMask;
    float fineFilaments = smoothstep(0.36, 0.88, neb2) * radialMask;
    float coreGlow = pow(clamp(neb1 * radialMask, 0.0, 1.0), 2.6);

    vec3 outerCol = vec3(0.08, 0.32, 0.62) * w0 + vec3(0.06, 0.44, 0.64) * w1 + vec3(0.14, 0.16, 0.46) * w2;
    vec3 midCol   = vec3(0.54, 0.24, 0.52) * w0 + vec3(0.28, 0.52, 0.82) * w1 + vec3(0.62, 0.20, 0.36) * w2;
    vec3 coreCol  = vec3(0.95, 0.60, 0.46) * w0 + vec3(0.76, 0.94, 1.00) * w1 + vec3(0.98, 0.54, 0.42) * w2;

    vec3 col = vec3(0.008, 0.012, 0.026);
    float beatBoost = 1.0 + u_energy * 0.38 + u_bass * 0.35 + u_beat * 0.65;

    col += outerCol * cloudDensity * 0.82 * beatBoost;
    col += midCol * fineFilaments * 0.68 * beatBoost;
    col += coreCol * coreGlow * 0.95 * beatBoost;

    vec2 flarePos = vec2(0.42 + sin(t * 0.6) * 0.08, 0.04 + cos(t * 0.5) * 0.05);
    float fd = length(uv - flarePos);
    float flare = exp(-fd * 9.5) * 0.72 + exp(-fd * 3.2) * 0.18;
    col += mix(vec3(0.78, 0.88, 1.0), coreCol, 0.35) * flare * (0.75 + u_beat * 0.55);

    col += starLayer(uv, 9.0,  0.018, 0.11) * 0.65;
    col += starLayer(uv, 15.0, 0.028, 0.47) * 0.80;
    col += starLayer(uv, 22.0, 0.042, 0.83) * 0.95;

    // Drifting foreground celestial planet
    float planetPhase = sin(u_time * 0.032 - 0.8);
    float planetVis = smoothstep(-0.15, 0.45, planetPhase);
    if (planetVis > 0.01) {
      vec2 planetPos = vec2(0.68 - planetPhase * 0.14, -0.34 + cos(u_time * 0.025) * 0.08);
      float planetR = 0.24;
      vec2 dp = uv - planetPos;
      float distP = length(dp);
      if (distP < planetR * 1.18) {
        float atmo = exp(-max(0.0, distP - planetR) * 26.0) * smoothstep(planetR * 1.18, planetR * 0.98, distP);
        float litSide = clamp(dot(normalize(dp + 0.0001), normalize(vec2(-0.75, 0.62))) * 0.5 + 0.5, 0.0, 1.0);
        col += mix(outerCol, vec3(0.75, 0.90, 1.0), 0.55) * atmo * (0.25 + litSide * 0.85) * planetVis;
        float sphereMask = smoothstep(planetR, planetR - 0.005, distP);
        if (sphereMask > 0.0) {
          float zSurf = sqrt(max(0.0, planetR * planetR - distP * distP)) / planetR;
          vec3 normal = normalize(vec3(dp / planetR, zSurf));
          float diff = max(0.0, dot(normal, normalize(vec3(-0.72, 0.58, 0.38))));
          float rim = pow(1.0 - zSurf, 3.2) * (0.25 + diff * 0.75);
          float bandTex = fbm(dp * 9.0 + vec2(u_time * 0.015, 0.0));
          vec3 planetSurf = vec3(0.015, 0.022, 0.042)
            + mix(outerCol, midCol, bandTex) * diff * 0.42
            + vec3(0.72, 0.88, 1.0) * rim * 0.65;
          col = mix(col, planetSurf, sphereMask * planetVis);
        }
      }
    }

    float centerSoft = 1.0 - u_dim * 0.24 * smoothstep(0.95, 0.0, length(uv));
    col *= centerSoft;

    col = col / (1.0 + col * 0.48);
    float vig = smoothstep(1.42, 0.42, length(uv));
    col *= mix(0.55, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export const CosmicDriftCanvas: React.FC<CosmicDriftCanvasProps> = ({
  audioIntensity = 0.15,
  audioBass = 0.1,
  beatPulse = 0,
  active = true,
  reducedMotion = false,
  dimForLyrics = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const energyRef = useRef(audioIntensity);
  const bassRef = useRef(audioBass);
  const beatRef = useRef(beatPulse);
  const dimRef = useRef(dimForLyrics ? 1 : 0);

  energyRef.current = audioIntensity;
  bassRef.current = audioBass;
  beatRef.current = beatPulse;
  dimRef.current = dimForLyrics ? 1 : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'u_res');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const energyLoc = gl.getUniformLocation(program, 'u_energy');
    const bassLoc = gl.getUniformLocation(program, 'u_bass');
    const beatLoc = gl.getUniformLocation(program, 'u_beat');
    const dimLoc = gl.getUniformLocation(program, 'u_dim');

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.0) * 0.84;
      const w = Math.max(320, Math.floor(window.innerWidth * scale));
      const h = Math.max(200, Math.floor(window.innerHeight * scale));
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = '100vw';
      canvas.style.height = '100vh';
      gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener('resize', resize);

    let elapsed = 4.2;
    let smoothedDim = dimRef.current;
    let smoothedBeat = 0;
    let smoothedBass = 0;

    const render = (dt: number) => {
      const live = active ? audioEngine.getAnalysis() : { bass: 0.05, energy: 0.05, beatPulse: 0 };
      if (active && !reducedMotion) elapsed += dt;
      smoothedDim += (dimRef.current - smoothedDim) * Math.min(1, dt * 3.5);
      smoothedBass += (live.bass - smoothedBass) * Math.min(1, dt * 10);
      smoothedBeat =
        live.beatPulse > smoothedBeat
          ? smoothedBeat + (live.beatPulse - smoothedBeat) * Math.min(1, dt * 22)
          : smoothedBeat + (live.beatPulse - smoothedBeat) * Math.min(1, dt * 4.5);

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform1f(energyLoc, live.energy);
      gl.uniform1f(bassLoc, smoothedBass);
      gl.uniform1f(beatLoc, smoothedBeat);
      gl.uniform1f(dimLoc, smoothedDim);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    render(0);

    if (!active || reducedMotion) {
      return () => {
        window.removeEventListener('resize', resize);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.deleteBuffer(buf);
      };
    }

    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      render(dt);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [active, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none fixed inset-0 ${className}`}
      aria-hidden="true"
    />
  );
};
