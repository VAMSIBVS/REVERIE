import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../../engines/AudioEngine';

interface AuroraBlurCanvasProps {
  audioIntensity?: number;
  audioBass?: number;
  beatPulse?: number;
  active?: boolean;
  reducedMotion?: boolean;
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
 * AuroraBlurCanvas — Soft, creamy blurred aurora glow background that flows
 * organically and swells with the song's bass and beat drops.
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

  void main() {
    vec2 uv = gl_FragCoord.xy / u_res.xy;
    float t = u_time * 0.32;

    // Creamy, soft blurred multi-band aurora waves
    float wave1 = sin(uv.x * 3.1 + t * 0.9 + sin(uv.y * 2.2 - t * 0.5)) * 0.18;
    float wave2 = cos(uv.x * 2.4 - t * 0.75 + cos(uv.y * 2.8 + t * 0.4)) * 0.20;
    float wave3 = sin(uv.x * 4.2 + t * 0.55 - uv.y * 1.9) * 0.14;

    float g1 = exp(-pow((uv.y - (0.58 + wave1)) * 2.5, 2.0));
    float g2 = exp(-pow((uv.y - (0.44 + wave2)) * 2.3, 2.0));
    float g3 = exp(-pow((uv.y - (0.34 + wave3)) * 2.7, 2.0));

    // Horizontal soft atmospheric envelopes
    float env1 = smoothstep(-0.1, 0.45, uv.x) * smoothstep(1.15, 0.55, uv.x);
    float env2 = smoothstep(0.0, 0.6, uv.x) * smoothstep(1.2, 0.35, uv.x);

    float pulse = 1.0 + u_energy * 0.45 + u_bass * 0.45 + u_beat * 0.72;

    vec3 col = vec3(0.014, 0.018, 0.032);
    // Emerald-teal, luminous sapphire-cyan, and soft violet-rose blurred aurora
    col += vec3(0.08, 0.68, 0.62) * g1 * (0.45 + env1 * 0.55) * 0.52 * pulse;
    col += vec3(0.18, 0.44, 0.92) * g2 * (0.50 + env2 * 0.50) * 0.56 * pulse;
    col += vec3(0.62, 0.28, 0.86) * g3 * 0.44 * pulse;

    // Soft center readability balance
    float dCenter = length(uv - vec2(0.5));
    col *= 1.0 - u_dim * 0.22 * smoothstep(0.65, 0.0, dCenter);

    // Filmic rolloff & edge vignette
    col = col / (1.0 + col * 0.45);
    col *= smoothstep(0.95, 0.25, dCenter) * 0.45 + 0.55;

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

export const AuroraBlurCanvas: React.FC<AuroraBlurCanvasProps> = ({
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
      // Soft blurred aurora looks even smoother at 0.55x internal resolution with negligible GPU cost
      const w = Math.max(240, Math.floor(window.innerWidth * 0.55));
      const h = Math.max(160, Math.floor(window.innerHeight * 0.55));
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = '100vw';
      canvas.style.height = '100vh';
      gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener('resize', resize);

    let elapsed = 2.0;
    let smoothedBeat = 0;
    let smoothedBass = 0;

    const render = (dt: number) => {
      const live = active ? audioEngine.getAnalysis() : { bass: 0.05, energy: 0.05, beatPulse: 0 };
      if (active && !reducedMotion) elapsed += dt * (1 + live.energy * 0.45);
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
      gl.uniform1f(dimLoc, dimRef.current);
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
