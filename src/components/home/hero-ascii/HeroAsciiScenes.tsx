"use client";

import { useEffect, useRef, useState } from "react";

export type HeroAsciiPhase = "Plan" | "Verify" | "Move" | "Receive & Approve";
type Props = { activePhase: HeroAsciiPhase; reducedMotion: boolean };
type Point = { x: number; y: number; tone: number; size: number; accent: 0 | 1 };
type ParticleScene = { id: string; source: string; points: Point[] };
type Payload = { particleCount: number; scenes: ParticleScene[] };

const sceneMeta: Record<HeroAsciiPhase, { slug: string; label: string; description: string; source: string; action: string }> = {
  Plan: { slug: "plan", label: "Procurement", description: "A procurement operator records the commodity requirement beside verified warehouse stock.", source: "/images/execution-flow/08-procurement.webp", action: "REQUIREMENT → SOURCE" },
  Verify: { slug: "verify", label: "Verification", description: "A warehouse inspector scans stock and verifies the sample, checklist, audit, and certificate record.", source: "/images/execution-flow/05-inspection-visit.webp", action: "INSPECT → TEST" },
  Move: { slug: "move", label: "Logistics", description: "A logistics operator checks the loading handoff as packed cargo moves into inland transport.", source: "/images/execution-flow/09-inland-transportation.webp", action: "LOAD → TRACK" },
  "Receive & Approve": { slug: "receive-and-approve", label: "Receipt and approval", description: "The destination team checks the delivered commodity and records buyer approval.", source: "/images/hero-bulk-execution-v7.webp", action: "RECEIVE → APPROVE" },
};

const vertexShader = `
attribute vec3 aFrom; attribute vec3 aTo;
attribute float aFromTone; attribute float aToTone; attribute float aFromSize; attribute float aToSize;
attribute float aFromAccent; attribute float aToAccent; attribute float aSeed;
uniform float uProgress; uniform float uPixelRatio; uniform float uPointScale;
varying float vTone; varying float vAccent; varying float vGlyph;
float ease(float t) { return t * t * (3.0 - 2.0 * t); }
void main() {
  float t = ease(uProgress);
  vec3 base = mix(aFrom, aTo, t);
  vec2 direction = aTo.xy - aFrom.xy;
  vec2 normal = normalize(vec2(-direction.y, direction.x) + vec2(0.0001));
  float travel = sin(3.14159265 * t);
  float spread = (fract(sin(aSeed * 91.73) * 43758.5453) - 0.5) * 0.13;
  base.xy += normal * spread * travel;
  base.z += travel * (0.025 + fract(aSeed * 7.17) * 0.055);
  gl_Position = vec4(base, 1.0);
  gl_PointSize = max(1.15, mix(aFromSize, aToSize, t) * uPointScale * uPixelRatio * (1.0 + travel * 0.2));
  vTone = mix(aFromTone, aToTone, t); vAccent = mix(aFromAccent, aToAccent, t); vGlyph = fract(aSeed * 13.91);
}`;

const fragmentShader = `
precision mediump float; uniform vec3 uInk; uniform vec3 uAccent;
varying float vTone; varying float vAccent; varying float vGlyph;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float square = step(max(abs(p.x), abs(p.y)), 0.43);
  float plusShape = max(step(abs(p.x), 0.12) * step(abs(p.y), 0.44), step(abs(p.y), 0.12) * step(abs(p.x), 0.44));
  float dotShape = 1.0 - smoothstep(0.28, 0.47, length(p));
  float shape = vGlyph < 0.55 ? square : (vGlyph < 0.82 ? plusShape : dotShape);
  if (shape < 0.5) discard;
  gl_FragColor = vec4(mix(uInk, uAccent, step(0.52, vAccent)), 0.30 + vTone * 0.70);
}`;

function values(points: Point[], key: "position" | "tone" | "size" | "accent", count: number) {
  if (key === "position") {
    const output = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      output[index * 3] = points[index].x; output[index * 3 + 1] = points[index].y; output[index * 3 + 2] = 0;
    }
    return output;
  }
  return Float32Array.from(points.slice(0, count), (point) => point[key]);
}

export default function HeroAsciiScenes({ activePhase, reducedMotion }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(activePhase);
  const reducedRef = useRef(reducedMotion);
  const setSceneRef = useRef<null | ((phase: HeroAsciiPhase, immediate: boolean) => void)>(null);
  const [fallback, setFallback] = useState(true);
  const meta = sceneMeta[activePhase];

  useEffect(() => { activeRef.current = activePhase; setSceneRef.current?.(activePhase, reducedMotion); }, [activePhase, reducedMotion]);
  useEffect(() => { reducedRef.current = reducedMotion; }, [reducedMotion]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};
    Promise.all([
      import("three"),
      fetch("/hero-particles/scenes.json").then((response) => { if (!response.ok) throw new Error("Particle data unavailable"); return response.json() as Promise<Payload>; }),
    ]).then(([THREE, payload]) => {
      if (disposed) return;
      const compact = window.matchMedia("(max-width: 720px)").matches;
      const lowPower = (navigator.hardwareConcurrency || 4) <= 4;
      const count = Math.min(payload.particleCount, compact || lowPower ? 3400 : 6200);
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
      renderer.setClearColor(0x000000, 0); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.35 : 1.75));
      renderer.domElement.className = "hero-particle-webgl"; renderer.domElement.setAttribute("aria-hidden", "true"); host.appendChild(renderer.domElement);
      const geometry = new THREE.BufferGeometry();
      const seeds = Float32Array.from({ length: count }, (_, index) => index / count + ((index * 17) % 13) / 97);
      let currentIndex = Math.max(0, payload.scenes.findIndex((scene) => scene.id === sceneMeta[activeRef.current].slug));
      let startedAt = 0; let morphing = false; let frame = 0;
      const pair = (from: ParticleScene, to: ParticleScene) => {
        geometry.setAttribute("position", new THREE.BufferAttribute(values(from.points, "position", count), 3));
        geometry.setAttribute("aFrom", new THREE.BufferAttribute(values(from.points, "position", count), 3));
        geometry.setAttribute("aTo", new THREE.BufferAttribute(values(to.points, "position", count), 3));
        geometry.setAttribute("aFromTone", new THREE.BufferAttribute(values(from.points, "tone", count), 1));
        geometry.setAttribute("aToTone", new THREE.BufferAttribute(values(to.points, "tone", count), 1));
        geometry.setAttribute("aFromSize", new THREE.BufferAttribute(values(from.points, "size", count), 1));
        geometry.setAttribute("aToSize", new THREE.BufferAttribute(values(to.points, "size", count), 1));
        geometry.setAttribute("aFromAccent", new THREE.BufferAttribute(values(from.points, "accent", count), 1));
        geometry.setAttribute("aToAccent", new THREE.BufferAttribute(values(to.points, "accent", count), 1));
        geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
      };
      pair(payload.scenes[currentIndex], payload.scenes[currentIndex]);
      const material = new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: {
        uProgress: { value: 1 }, uPixelRatio: { value: renderer.getPixelRatio() }, uPointScale: { value: compact ? 2.0 : 2.25 },
        uInk: { value: new THREE.Color("#172432") }, uAccent: { value: new THREE.Color("#e47e3d") },
      }, vertexShader, fragmentShader });
      const points = new THREE.Points(geometry, material); const scene = new THREE.Scene(); scene.add(points);
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 10); camera.position.z = 2;
      const render = () => renderer.render(scene, camera);
      const resize = () => { const rect = host.getBoundingClientRect(); renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height), false); render(); };
      const observer = new ResizeObserver(resize); observer.observe(host);
      const animate = (time: number) => {
        if (disposed) return;
        if (morphing) { const progress = Math.min(1, (time - startedAt) / 1000); material.uniforms.uProgress.value = progress; render(); if (progress >= 1) morphing = false; }
        frame = requestAnimationFrame(animate);
      };
      setSceneRef.current = (phase, immediate) => {
        const nextIndex = payload.scenes.findIndex((item) => item.id === sceneMeta[phase].slug);
        if (nextIndex < 0 || nextIndex === currentIndex) return;
        pair(payload.scenes[currentIndex], payload.scenes[nextIndex]); currentIndex = nextIndex;
        material.uniforms.uProgress.value = immediate ? 1 : 0; morphing = !immediate; startedAt = performance.now(); render();
      };
      renderer.domElement.addEventListener("webglcontextlost", (event) => { event.preventDefault(); setFallback(true); });
      resize(); frame = requestAnimationFrame(animate); setFallback(false); setSceneRef.current(activeRef.current, reducedRef.current);
      cleanup = () => { cancelAnimationFrame(frame); observer.disconnect(); setSceneRef.current = null; geometry.dispose(); material.dispose(); renderer.dispose(); renderer.domElement.remove(); };
    }).catch(() => setFallback(true));
    return () => { disposed = true; cleanup(); };
  }, []);

  return (
    <div ref={hostRef} className="hero-ascii-canvas" data-hero-ascii-canvas="true" data-particle-renderer="three-shader" data-active-scene={meta.slug} data-reduced-motion={reducedMotion ? "true" : "false"}>
      <p className="sr-only" aria-live="polite">{meta.label}: {meta.description}</p>
      <img src={meta.source} alt="" aria-hidden="true" className={`hero-particle-fallback ${fallback ? "is-visible" : ""}`} />
      <div aria-hidden="true" className="hero-particle-caption"><span>{meta.label}</span><strong>{meta.action}</strong></div>
    </div>
  );
}
