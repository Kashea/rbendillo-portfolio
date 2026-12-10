"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { MotionValue } from "motion/react";

// Scroll-driven particle morph for the Peregrine Protocol.
// One point cloud re-forms into five shapes, one per stage:
// orbit rings -> target lock -> approval gate -> stooping falcon -> audit log.
// A dotted terrain below ripples under the cursor.

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function shapes(n: number) {
  const out = Array.from({ length: 5 }, () => new Float32Array(n * 3));
  const set = (s: number, i: number, x: number, y: number, z: number) => out[s]!.set([x, y, z], i * 3);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    // 0 Altitude: three tilted orbit rings around a sparse core.
    {
      const ring = i % 3;
      const a = rand(0, Math.PI * 2);
      const r = 1.25 + ring * 0.42 + rand(-0.03, 0.03);
      const tilt = [0.35, -0.55, 1.1][ring]!;
      let x = Math.cos(a) * r, y = Math.sin(a) * r * 0.32, z = Math.sin(a) * r;
      const cy = Math.cos(tilt), sy = Math.sin(tilt);
      [y, z] = [y * cy - z * sy * 0.15, y * sy * 0.15 + z * cy];
      if (i % 9 === 0) {
        const p = new THREE.Vector3().randomDirection().multiplyScalar(rand(0, 0.55));
        x = p.x; y = p.y; z = p.z;
      }
      set(0, i, x, y, z);
    }
    // 1 Lock On: sphere shell, crosshair and concentric reticle.
    {
      const k = i % 4;
      if (k === 0) {
        const p = new THREE.Vector3().randomDirection().multiplyScalar(0.9);
        set(1, i, p.x, p.y, p.z);
      } else if (k === 1) {
        const a = rand(0, Math.PI * 2), r = i % 8 === 1 ? 1.45 : 1.75;
        set(1, i, Math.cos(a) * r, Math.sin(a) * r, 0);
      } else {
        const t = rand(-2.2, 2.2);
        const gap = Math.abs(t) < 1.0 ? (t < 0 ? -1.0 : 1.0) + t * 0.6 : t;
        set(1, i, k === 2 ? gap : rand(-0.01, 0.01), k === 3 ? gap : rand(-0.01, 0.01), 0);
      }
    }
    // 2 Human on the Trigger: a wireframe gate (cube edges) with a slot of light.
    {
      const e = Math.floor(rand(0, 12));
      const t = rand(-1, 1);
      const s = 1.05;
      const edges: [number, number, number][] = [
        [t, -1, -1], [t, 1, -1], [t, -1, 1], [t, 1, 1],
        [-1, t, -1], [1, t, -1], [-1, t, 1], [1, t, 1],
        [-1, -1, t], [1, -1, t], [-1, 1, t], [1, 1, t],
      ];
      if (i % 5 === 0) set(2, i, rand(-0.06, 0.06), rand(-0.75, 0.75), rand(-0.06, 0.06));
      else {
        const [x, y, z] = edges[e]!;
        set(2, i, x * s, y * s, z * s);
      }
    }
    // 3 The Dive: a peregrine in a stoop seen from below: head down, wings folded
    // back into a long diamond, tail fanned at the top, speed streaks trailing.
    {
      const k = i % 10;
      if (k < 2) {
        // speed streaks above the bird
        const x = rand(-1.4, 1.4);
        set(3, i, x * 0.7, rand(1.4, 3.2) + Math.abs(x) * 0.3, rand(-0.6, 0.6));
      } else if (k === 2) {
        // head
        const p = new THREE.Vector3().randomDirection().multiplyScalar(0.17);
        set(3, i, p.x, -1.35 + p.y, p.z);
      } else if (k < 6) {
        // body: teardrop from head to tail
        const t = rand(0, 1);
        const r = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 0.24 + 0.04;
        const a = rand(0, Math.PI * 2);
        set(3, i, Math.cos(a) * r, -1.2 + t * 1.9, Math.sin(a) * r * 0.6);
      } else if (k < 9) {
        // folded wings: two long blades from the shoulders sweeping back past the tail
        const side = k % 2 ? 1 : -1;
        const t = rand(0, 1);
        const width = (1 - t) * 0.22 + 0.02;
        const x = side * (0.18 + t * 0.32 + rand(0, width));
        set(3, i, x, -0.85 + t * 2.0, -0.08 - t * 0.12 + rand(-0.03, 0.03));
      } else {
        // tail fan
        const a = rand(-0.45, 0.45);
        const r = rand(0.1, 0.55);
        set(3, i, Math.sin(a) * r, 0.7 + Math.cos(a) * r, rand(-0.03, 0.03));
      }
    }
    // 4 The Trail: a stack of log records.
    {
      const plate = i % 6;
      const y = -1.1 + plate * 0.44;
      const x = rand(-1.3, 1.3), z = rand(-0.55, 0.55);
      const line = Math.random() < 0.35;
      set(4, i, line ? rand(-1.1, 0.2) : x, y + (line ? 0.05 : 0), line ? 0.56 : z);
    }
    void u;
  }
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) seed[i] = Math.random();
  return { out, seed };
}

const cloudVertex = /* glsl */ `
  attribute vec3 p0; attribute vec3 p1; attribute vec3 p2; attribute vec3 p3; attribute vec3 p4;
  attribute float aSeed;
  uniform float uStage; uniform float uTime; uniform float uPx; uniform vec2 uMouse;
  varying float vAlpha; varying float vMix;
  vec3 pick(float s){ return s < 0.5 ? p0 : s < 1.5 ? p1 : s < 2.5 ? p2 : s < 3.5 ? p3 : p4; }
  void main(){
    float a = floor(uStage); float f = fract(uStage);
    float k = smoothstep(0.15 + aSeed * 0.2, 0.85 - (1.0 - aSeed) * 0.1, f);
    vec3 from = pick(a); vec3 to = pick(min(a + 1.0, 4.0));
    vec3 p = mix(from, to, k);
    // in-flight turbulence peaks mid-morph
    float burst = sin(k * 3.14159);
    p += vec3(sin(uTime*0.7 + aSeed*40.0), cos(uTime*0.6 + aSeed*30.0), sin(uTime*0.5 + aSeed*20.0)) * (0.02 + burst * 0.35);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;
    // push away from the cursor in screen space
    vec2 ndc = clip.xy / clip.w;
    vec2 d = ndc - uMouse; float dist = length(d);
    float push = smoothstep(0.35, 0.0, dist) * 0.08;
    clip.xy += normalize(d + 1e-5) * push * clip.w;
    gl_Position = clip;
    gl_PointSize = uPx * (2.2 + aSeed * 2.6) * (4.0 / -mv.z);
    vAlpha = 0.75 + 0.25 * sin(uTime * 2.0 + aSeed * 50.0);
    vMix = aSeed;
  }
`;
const cloudFragment = /* glsl */ `
  uniform vec3 uA; uniform vec3 uB; uniform float uOpacity;
  varying float vAlpha; varying float vMix;
  void main(){
    vec2 c = gl_PointCoord - 0.5; float d = length(c);
    if (d > 0.5) discard;
    float s = smoothstep(0.5, 0.1, d);
    gl_FragColor = vec4(mix(uA, uB, step(0.86, vMix)), s * vAlpha * uOpacity);
  }
`;
const terrainVertex = /* glsl */ `
  uniform float uTime; uniform vec2 uMouseW; uniform float uPx; uniform float uStage;
  varying float vH;
  void main(){
    vec3 p = position;
    float h = sin(p.x*0.9 + uTime*0.6)*0.12 + cos(p.z*1.1 + uTime*0.45)*0.12 + sin((p.x+p.z)*0.5 - uTime*0.3)*0.1;
    float md = distance(p.xz, uMouseW);
    h += sin(md*5.0 - uTime*4.0) * 0.18 * smoothstep(2.4, 0.0, md);
    h += sin(p.z*2.0 - uStage*3.0) * 0.04;
    p.y += h; vH = h;
    vec4 mv = modelViewMatrix * vec4(p,1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPx * 2.4 * (5.0 / -mv.z);
  }
`;
const terrainFragment = /* glsl */ `
  uniform vec3 uA; uniform float uOpacity; varying float vH;
  void main(){
    vec2 c = gl_PointCoord - 0.5; if (length(c) > 0.5) discard;
    gl_FragColor = vec4(uA, (0.35 + clamp(vH*2.5, 0.0, 0.65)) * uOpacity);
  }
`;

function Scene({ progress, dark, count }: { progress: MotionValue<number>; dark: boolean; count: number }) {
  const gl = useThree((s) => s.gl);
  const cloud = useRef<THREE.Points>(null);
  const ground = useRef<THREE.Points>(null);
  const mouse = useRef(new THREE.Vector2(9, 9));
  const mouseW = useRef(new THREE.Vector2(99, 99));
  const smooth = useRef(0);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const { out, seed } = shapes(count);
    g.setAttribute("position", new THREE.BufferAttribute(out[0]!.slice(), 3));
    out.forEach((arr, i) => g.setAttribute(`p${i}`, new THREE.BufferAttribute(arr, 3)));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);

  const terrain = useMemo(() => {
    const cols = count > 5000 ? 110 : 70, rows = count > 5000 ? 60 : 40;
    const pos = new Float32Array(cols * rows * 3);
    let k = 0;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) pos.set([(c / (cols - 1) - 0.5) * 16, 0, (r / (rows - 1) - 0.5) * 9], 3 * k++);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);

  const colors = dark
    ? { a: "#00e5ff", b: "#ffb020", t: "#00e5ff", blend: THREE.AdditiveBlending, op: 1 }
    : { a: "#00b4d0", b: "#d07400", t: "#0091a8", blend: THREE.NormalBlending, op: 0.9 };

  const cloudMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: cloudVertex,
        fragmentShader: cloudFragment,
        transparent: true,
        depthWrite: false,
        blending: colors.blend,
        uniforms: {
          uStage: { value: 0 },
          uTime: { value: 0 },
          uPx: { value: Math.min(gl.getPixelRatio(), 2) },
          uMouse: { value: new THREE.Vector2(9, 9) },
          uA: { value: new THREE.Color(colors.a) },
          uB: { value: new THREE.Color(colors.b) },
          uOpacity: { value: colors.op },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dark, gl],
  );
  const terrainMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: terrainVertex,
        fragmentShader: terrainFragment,
        transparent: true,
        depthWrite: false,
        blending: colors.blend,
        uniforms: {
          uTime: { value: 0 },
          uStage: { value: 0 },
          uPx: { value: Math.min(gl.getPixelRatio(), 2) },
          uMouseW: { value: new THREE.Vector2(99, 99) },
          uA: { value: new THREE.Color(colors.t) },
          uOpacity: { value: dark ? 0.55 : 0.5 },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dark, gl],
  );

  useEffect(() => {
    const el = gl.domElement.parentElement?.parentElement ?? gl.domElement;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = -(((e.clientY - r.top) / r.height) * 2 - 1);
      mouse.current.set(x, y);
      mouseW.current.set(x * 7, (1 - (y + 1) / 2) * 6 - 2);
    };
    const onLeave = () => {
      mouse.current.set(9, 9);
      mouseW.current.set(99, 99);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const target = Math.min(4, Math.max(0, progress.get() * 4.6 - 0.3));
    smooth.current += (target - smooth.current) * (1 - Math.exp(-delta * 5));
    const s = smooth.current;
    const t = state.clock.getElapsedTime();
    const cm = cloud.current?.material as THREE.ShaderMaterial | undefined;
    const tm = ground.current?.material as THREE.ShaderMaterial | undefined;
    if (cm) {
      cm.uniforms.uStage!.value = s;
      cm.uniforms.uTime!.value = t;
      (cm.uniforms.uMouse!.value as THREE.Vector2).copy(mouse.current);
    }
    if (tm) {
      tm.uniforms.uTime!.value = t;
      tm.uniforms.uStage!.value = s;
      (tm.uniforms.uMouseW!.value as THREE.Vector2).copy(mouseW.current);
    }
    const g = cloud.current;
    if (g) {
      // Each stage has its own pose; the dive faces the viewer head-down.
      const dive = Math.max(0, 1 - Math.abs(s - 3));
      g.rotation.y = t * 0.18 * (1 - dive) + s * 0.9 * (1 - dive) + mouse.current.x * 0.15;
      const trail = Math.max(0, 1 - Math.abs(s - 4));
      g.rotation.x = 0.25 - dive * 0.25 + trail * 0.35 + mouse.current.y * 0.08;
      g.rotation.z = dive * 0.25;
      g.position.y = 0.55 - dive * 0.25;
    }
    state.camera.position.z = 6.2 - Math.sin((s / 4) * Math.PI) * 0.8;
    state.camera.lookAt(0, 0.2, 0);
  });

  return (
    <>
      <points ref={cloud} geometry={geo} material={cloudMat} frustumCulled={false} />
      <points ref={ground} geometry={terrain} material={terrainMat} position={[0, -1.8, -1]} frustumCulled={false} />
    </>
  );
}

export default function FlightScene({ progress, dark, mobile }: { progress: MotionValue<number>; dark: boolean; mobile: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0.4, 6.2], fov: 42 }}
      dpr={[1, mobile ? 1.5 : 2]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Scene progress={progress} dark={dark} count={mobile ? 4500 : 9000} />
    </Canvas>
  );
}
