import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Group, Mesh, NoToneMapping } from 'three';
import { orbitPoint, type AtlasPalette } from './orbitModel';
import { PointGlobe } from './PointGlobe';
import { StarTunnel, type FlightPointer } from './StarTunnel';

interface SceneProps {
  palette: AtlasPalette;
  small: boolean;
  pointer: FlightPointer;
  active: boolean;
  onReady: () => void;
  onUnavailable: () => void;
}

const fov = 42;
const startZ = 8;

function World({ palette, small, pointer, onReady, onUnavailable }: Omit<SceneProps, 'active'>) {
  const globe = useRef<Group>(null);
  const satellite = useRef<Mesh>(null);
  const elapsed = useRef(0);
  const firstFrame = useRef(true);
  const { size, gl } = useThree();
  const height = 2 * startZ * Math.tan(fov * Math.PI / 360);
  const width = height * size.width / size.height;
  const radius = Math.min(width * (small ? .32 : .176), height * (small ? .16 : .29));

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => { event.preventDefault(); onUnavailable(); };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onUnavailable]);

  useFrame(({ camera }, delta) => {
    if (firstFrame.current) { firstFrame.current = false; onReady(); }
    elapsed.current += Math.min(delta, .05);
    const time = elapsed.current;
    const follow = 1 - Math.exp(-4 * Math.min(delta, .05));
    const p = pointer.current;
    const px = p?.active && !small ? p.x : 0;
    const py = p?.active && !small ? p.y : 0;
    camera.position.x += (px * .11 - camera.position.x) * follow;
    camera.position.y += (py * .075 - camera.position.y) * follow;
    if (globe.current) {
      globe.current.rotation.y += (Math.sin(time * .14) * .11 + px * .055 - globe.current.rotation.y) * follow;
      globe.current.rotation.x = .025 * Math.sin(time * .17) - py * .035;
    }
    satellite.current?.position.set(...orbitPoint(.9 + time * .18));
  });

  return (
    <>
      <StarTunnel palette={palette} small={small} pointer={pointer} />
      <group position={[small ? 0 : width * .233, small ? -height * .174 : height * .008, 0]} scale={radius}>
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
