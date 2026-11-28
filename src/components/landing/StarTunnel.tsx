import { useMemo, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, Vector2 } from 'three';
import type { AtlasPalette } from './orbitModel';

export type FlightPointer = RefObject<{ x: number; y: number; active: boolean }>;

function makeField(count: number) {
  let seed = 5371;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const threads: number[] = [];
  for (let i = 0; i < count; i++) {
    const z = 5.5 - random() * 63;
    const stream = i % 3 === 0;
    const angle = stream ? (i % 5) * 1.2566 + z * .114 + random() * .18 : random() * Math.PI * 2;
    const radius = stream ? 2.9 + random() * .48 : 1.1 + random() * 8;
    positions.set([Math.cos(angle) * radius * 1.47, Math.sin(angle) * radius * .92, z], i * 3);
    seeds[i] = random();
  }
  // Sparse threads wind through the same volume as the stars. Occasional
  // cross-links make the constellations readable when the camera is still.
  for (let strand = 0; strand < 7; strand++) {
    let last: number[] | undefined;
    for (let j = 0; j < 36; j++) {
      const z = 3 - j * 1.45;
      const angle = strand * .898 + z * .095 + random() * .075;
      const radius = 3.1 + random() * .5;
      const point = [Math.cos(angle) * radius * 1.46, Math.sin(angle) * radius * .84, z];
      if (last) threads.push(...last, ...point);
      if (last && j % 4 === 1) {
        const spur = [point[0] * 1.14, point[1] * 1.23, point[2] - .35];
        threads.push(...last, ...spur, ...point, ...spur);
      }
      last = point;
    }
  }
  return { positions, seeds, threads: new Float32Array(threads) };
}

const vertexShader = `
  attribute float seed;
  uniform float time, aspect, pixelRatio, influence, speed;
  uniform vec2 pointer;
  varying float tone, opacity;
  varying vec2 direction;
  varying float stretch;
  void main() {
    vec3 p = position;
    p.xy += .09 * vec2(sin(time*.12+seed*13.), cos(time*.1+seed*8.));
    vec4 view = modelViewMatrix*vec4(p,1.);
    vec4 clip = projectionMatrix*view;
    vec2 uv = clip.xy/max(clip.w,.01);
    vec2 away = (uv-pointer)*vec2(aspect,1.);
    float distanceToPointer = length(away);
    float ripple = (1.-smoothstep(.015,.33,distanceToPointer))*influence;
    clip.xy += normalize(away+vec2(.0001)) / vec2(aspect,1.) * ripple * (.055+.014*sin(distanceToPointer*30.-time*3.))*clip.w;
    gl_Position = clip;
    float depth = -view.z;
    direction = normalize(uv*vec2(aspect,1.) + vec2(.0001));
    stretch = 1. + speed * (1.-smoothstep(1.,21.,depth)) * 4.;
    gl_PointSize = clamp((1.7 + 12.*pow(seed,5.)) * 10./max(depth,1.), 1.4, 17.)*pixelRatio*stretch;
    tone = seed;
    opacity = (.48+.52*seed) * smoothstep(.15,1.5,depth) * (1.-smoothstep(12.,50.,depth));
  }
`;
const fragmentShader = `
  uniform vec3 mint, violet, light;
  varying float tone, opacity;
  varying vec2 direction;
  varying float stretch;
  void main() {
    vec2 d = (gl_PointCoord-.5)*2.;
    d.y *= -1.;
    vec2 streak = vec2(dot(d,direction),dot(d,vec2(-direction.y,direction.x))*stretch);
    float r = dot(streak,streak);
    if(r>1.) discard;
    vec3 color = mix(mint,violet,smoothstep(.48,.78,tone));
    color = mix(color,light,smoothstep(.75,.99,tone));
    float glow = .62*exp(-r*4.)+.38*(1.-smoothstep(.05,.95,r));
    gl_FragColor=vec4(color,opacity*glow);
    #include <colorspace_fragment>
  }
`;

export function StarTunnel({ small, palette, pointer, speed }: { small: boolean; palette: AtlasPalette; pointer: FlightPointer; speed: RefObject<number> }) {
  const field = useMemo(() => makeField(small ? 640 : 2400), [small]);
  const { size, gl } = useThree();
  const uniforms = useMemo(() => ({
    time: { value: 0 }, aspect: { value: size.width / size.height }, pixelRatio: { value: gl.getPixelRatio() },
    pointer: { value: new Vector2() }, influence: { value: 0 }, speed: { value: 0 },
    mint: { value: new Color(palette.land) }, violet: { value: new Color(palette.violet) }, light: { value: new Color(palette.light) },
  }), [palette, size.width, size.height, gl]);
  useFrame((_, delta) => {
    uniforms.time.value += Math.min(delta, .05);
    uniforms.speed.value = speed.current ?? 0;
    const p = pointer.current;
    if (p) uniforms.pointer.value.set(p.x, p.y);
    const target = p?.active && !small ? 1 : 0;
    uniforms.influence.value += (target - uniforms.influence.value) * (1 - Math.exp(-10 * delta));
  });
  return (
    <>
    <lineSegments>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[field.threads, 3]} /></bufferGeometry>
      <lineBasicMaterial color={palette.violet} transparent opacity={.12} depthWrite={false} />
    </lineSegments>
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[field.positions, 3]} />
        <bufferAttribute attach="attributes-seed" args={[field.seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthWrite={false} />
    </points>
    </>
  );
}
