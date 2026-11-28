import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei/core/Line.js';
import { Html } from '@react-three/drei/web/Html.js';
import { Color, Group, Mesh, NoToneMapping, type OrthographicCamera } from 'three';
import { cities, grid, landPoints, links, orbitPoint, orbits, orbitScale, type AtlasPalette } from './orbitModel';

const graticule = new Float32Array(grid.flatMap(path => path.slice(1).flatMap((p, i) => [...path[i], ...p])));
const vertexShader = `
  varying vec3 axis;
  void main() {
    axis = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragmentShader = `
  uniform vec3 ocean;
  uniform vec3 teal;
  varying vec3 axis;
  void main() {
    vec3 n = normalize(axis);
    float rim = pow(1.0 - max(n.z, 0.0), 3.4);
    float sun = max(dot(n, normalize(vec3(-0.7, 0.65, 0.45))), 0.0);
    gl_FragColor = vec4(ocean * (0.46 + 0.75 * sun) + teal * (0.026 * sun + rim * (0.25 + 0.65 * sun)), 1.0);
    #include <colorspace_fragment>
  }
`;

interface Props {
  palette: AtlasPalette;
  active: boolean;
  onReady: () => void;
  onLost: () => void;
}

function Globe({ palette, onReady, onLost }: Omit<Props, 'active'>) {
  const globe = useRef<Group>(null);
  const satellite = useRef<Mesh>(null);
  const phase = useRef(0);
  const scrollOffset = useRef(0);
  const { camera, size, gl, invalidate } = useThree();
  const scale = orbitScale(size.width, size.height);
  const dots = useMemo(() => new Float32Array(landPoints().flat()), []);
  const tones = useMemo(() => {
    const rgb = new Color(palette.land);
    return new Float32Array(landPoints().flatMap(([x, y, z], i) => {
      const light = .34 + .34 * Math.max(0, .7*y - .35*x + .6*z) + .26 * Math.abs(Math.sin(i*15.73));
      return [rgb.r * light, rgb.g * light, rgb.b * light];
    }));
  }, [palette]);
  const uniforms = useMemo(() => ({ ocean: { value: new Color(palette.ocean) }, teal: { value: new Color(palette.land) } }), [palette]);

  useLayoutEffect(() => {
    const ortho = camera as OrthographicCamera;
    ortho.zoom = scale;
    ortho.updateProjectionMatrix();
    invalidate();
  }, [camera, scale, invalidate]);
  useEffect(() => {
    const canvas = gl.domElement;
    const trackScroll = () => { scrollOffset.current = Math.max(-1, Math.min(1, canvas.getBoundingClientRect().top / window.innerHeight)); };
    trackScroll();
    window.addEventListener('scroll', trackScroll, { passive: true });
    canvas.addEventListener('webglcontextlost', onLost);
    return () => {
      window.removeEventListener('scroll', trackScroll);
      canvas.removeEventListener('webglcontextlost', onLost);
    };
  }, [gl, onLost]);

  const firstFrame = useRef(true);
  useFrame(({ pointer }, delta) => {
    if (firstFrame.current) { firstFrame.current = false; onReady(); }
    phase.current += Math.min(delta, .05);
    if (globe.current) {
      const follow = 1 - Math.exp(-4 * Math.min(delta, .05));
      globe.current.rotation.y += (Math.sin(phase.current * .13) * .14 + pointer.x * .065 - globe.current.rotation.y) * follow;
      globe.current.rotation.x += (-pointer.y * .045 + scrollOffset.current * .08 - globe.current.rotation.x) * follow;
    }
    satellite.current?.position.set(...orbitPoint(.71 + phase.current * .14));
  });

  return (
    <group ref={globe}>
      <mesh>
        <sphereGeometry args={[1, 72, 48]} />
        <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
      </mesh>
      <lineSegments>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[graticule, 3]} /></bufferGeometry>
        <lineBasicMaterial color={palette.land} transparent opacity={.14} depthWrite={false} />
      </lineSegments>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dots, 3]} />
          <bufferAttribute attach="attributes-color" args={[tones, 3]} />
        </bufferGeometry>
        <pointsMaterial size={Math.max(1.1, scale * .0105)} sizeAttenuation={false} vertexColors />
      </points>
      {orbits.map((path, i) => (
        <group key={i}>
          <Line points={path} color={i ? palette.violet : palette.land} transparent opacity={.09} lineWidth={i ? 4 : 6} depthWrite={false} />
          <Line points={path} color={i ? palette.violet : palette.land} transparent opacity={i ? .74 : .97} lineWidth={i ? 1 : 1.6} />
        </group>
      ))}
      {links.map((path, i) => <Line key={i} points={path} color={palette.light} transparent opacity={.62} lineWidth={.85} />)}
      {cities.map((city, i) => (
        <group key={city.name} position={city.point}>
          <mesh><sphereGeometry args={[.011, 10, 8]} /><meshBasicMaterial color={palette.light} /></mesh>
          <mesh><ringGeometry args={[.019, .023, 28]} /><meshBasicMaterial color={palette.land} /></mesh>
          <Html style={{ pointerEvents: 'none' }} zIndexRange={[2, 1]}>
            <span className={'lp-city' + (i === 0 ? ' lp-city-left' : '')}>{city.name}</span>
          </Html>
        </group>
      ))}
      <mesh ref={satellite} position={orbitPoint(.71)}>
        <sphereGeometry args={[.017, 12, 8]} /><meshBasicMaterial color={palette.light} />
      </mesh>
    </group>
  );
}

export default function OrbitScene({ active, ...props }: Props) {
  return (
    <Canvas orthographic camera={{ position: [0, 0, 6], near: .1, far: 14 }} dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'demand'} fallback={null}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power', toneMapping: NoToneMapping }}>
      <Globe {...props} />
    </Canvas>
  );
}
