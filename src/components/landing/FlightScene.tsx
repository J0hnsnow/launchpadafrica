import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Group, Mesh, NoToneMapping } from 'three';
import type { MotionValue } from 'framer-motion';
import { orbitPoint, type AtlasPalette } from './orbitModel';
import { PointGlobe } from './PointGlobe';
import { StarTunnel, type FlightPointer } from './StarTunnel';

interface SceneProps {
  palette: AtlasPalette;
  small: boolean;
  pointer: FlightPointer;
  active: boolean;
  progress: MotionValue<number>;
  onReady: () => void;
  onUnavailable: () => void;
}

const fov = 42;
const startZ = 8;

function World({ palette, small, pointer, progress, onReady, onUnavailable }: Omit<SceneProps, 'active'>) {
  const globe = useRef<Group>(null);
  const satellite = useRef<Mesh>(null);
  const elapsed = useRef(0);
  const speed = useRef(0);
  const firstFrame = useRef(true);
  const { size, gl } = useThree();
  const height = 2 * startZ * Math.tan(fov * Math.PI / 360);
  const width = height * size.width / size.height;
  const stacked = small && size.height >= size.width;
  const radius = Math.min(width * (stacked ? .32 : .176), height * (stacked ? .16 : .29));
  const planetX = stacked ? 0 : width * .233;
  const planetY = height * (stacked ? -.174 : .008);

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => { event.preventDefault(); onUnavailable(); };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onUnavailable]);

  useFrame(({ camera }, delta) => {
    const travel = Math.max(0, Math.min(1, progress.get()));
    const targetZ = startZ - travel * 37;
    if (firstFrame.current) {
      camera.position.z = targetZ;
      firstFrame.current = false;
      onReady();
    }
    elapsed.current += Math.min(delta, .05);
    const time = elapsed.current;
    const follow = 1 - Math.exp(-4 * Math.min(delta, .05));
    const p = pointer.current;
    const px = p?.active && !small ? p.x : 0;
    const py = p?.active && !small ? p.y : 0;
    const advance = (targetZ - camera.position.z) * (1 - Math.exp(-9 * Math.min(delta, .05)));
    speed.current = Math.min(1, Math.abs(advance) / Math.max(.005, delta) / 18);
    camera.position.z += advance;
    camera.position.x += (px * .11 + .34 * Math.sin(travel * Math.PI * 2) - camera.position.x) * follow;
    camera.position.y += (py * .075 - camera.position.y) * follow;
    if (globe.current) {
      globe.current.rotation.y = -Math.atan2(planetX, startZ) + Math.sin(time * .14) * .11 + px * .055;
      globe.current.rotation.x = Math.atan2(planetY, startZ) + .025 * Math.sin(time * .17) - py * .035;
    }
    satellite.current?.position.set(...orbitPoint(.9 + time * .18));
  }, -1);

  return (
    <>
      <fogExp2 attach="fog" args={[palette.ocean, .042]} />
      <StarTunnel palette={palette} small={small} pointer={pointer} speed={speed} />
      <group position={[planetX, planetY, 0]} scale={radius}>
        <group ref={globe} rotation-z={-.095}>
          <PointGlobe palette={palette} small={small} dotSize={Math.max(1.45, size.height / height * radius * .0105)} />
          <mesh ref={satellite} position={orbitPoint(.9)}>
            <sphereGeometry args={[.016, 12, 8]} /><meshBasicMaterial color={palette.light} />
          </mesh>
        </group>
      </group>
    </>
  );
}

export default function FlightScene({ active, ...world }: SceneProps) {
  return (
    <div className="flight-webgl">
      <Canvas dpr={[1, 1.5]} frameloop={active ? 'always' : 'demand'}
        camera={{ position: [0, 0, startZ], fov, near: .1, far: 78 }}
        gl={{ alpha: true, antialias: true, toneMapping: NoToneMapping, powerPreference: 'low-power' }}
        onCreated={() => console.log('LaunchpadAFRICA: flight Canvas mounted.')}>
        <World {...world} />
      </Canvas>
    </div>
  );
}
