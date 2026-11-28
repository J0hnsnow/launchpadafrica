import { useMemo } from 'react';
import { Line } from '@react-three/drei/core/Line.js';
import { Color } from 'three';
import { cities, grid, landPoints, links, orbits, type AtlasPalette } from './orbitModel';

const gridSegments = new Float32Array(grid.flatMap(path => path.slice(1).flatMap((p, i) => [...path[i], ...p])));
const surfaceVertex = `
  varying vec3 axis;
  void main() {
    axis = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;
const surfaceFragment = `
  uniform vec3 sea, mint, violet;
  varying vec3 axis;
  void main() {
    vec3 n = normalize(axis);
    float sun = max(dot(n, normalize(vec3(-.6,.65,.45))), 0.);
    float rim = pow(1. - max(n.z, 0.), 3.2);
    vec3 edge = mix(violet, mint, smoothstep(-.62,.45,n.y-n.x*.65));
    vec3 color = sea * (.32 + .75*sun) + edge * (.034*sun + rim*(.4+.65*sun));
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
  }
`;
const haloVertex = `
  varying vec2 pos;
  void main() {
    pos = (uv-.5)*3.;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`;
const haloFragment = `
  uniform vec3 mint, violet;
  varying vec2 pos;
  void main() {
    float r = length(pos);
    float opacity = smoothstep(.89,1.,r)*exp(-max(0.,r-1.)*10.)*.43;
    gl_FragColor = vec4(mix(violet,mint,smoothstep(-.7,.6,pos.y-pos.x)),opacity);
    #include <colorspace_fragment>
  }
`;

export function PointGlobe({ palette, small, dotSize }: { palette: AtlasPalette; small: boolean; dotSize: number }) {
  const cloud = useMemo(() => {
    const points = small ? landPoints().filter((_, i) => i % 2 === 0) : landPoints();
    const mint = new Color(palette.land);
    const violet = new Color(palette.violet);
    const color = new Color();
    const colors = new Float32Array(points.length * 3);
    points.forEach(([x, y, z], i) => {
      const shadow = Math.max(0, x * .62 - y * .39);
      const grain = .52 + .48 * Math.abs(Math.sin(i * 7.91 + z * 3.1));
      color.copy(mint).lerp(violet, shadow * .8).multiplyScalar(grain);
      color.toArray(colors, i * 3);
    });
    return { positions: new Float32Array(points.flat()), colors };
  }, [palette, small]);
  const uniforms = useMemo(() => ({
    sea: { value: new Color(palette.ocean) }, mint: { value: new Color(palette.land) },
    violet: { value: new Color(palette.violet) },
  }), [palette]);

  return (
    <group>
      <mesh position-z={-.13}>
        <planeGeometry args={[3, 3]} />
        <shaderMaterial uniforms={uniforms} vertexShader={haloVertex} fragmentShader={haloFragment} transparent depthWrite={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1, small ? 48 : 72, small ? 32 : 48]} />
        <shaderMaterial uniforms={uniforms} vertexShader={surfaceVertex} fragmentShader={surfaceFragment} />
      </mesh>
      <lineSegments>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[gridSegments, 3]} /></bufferGeometry>
        <lineBasicMaterial color={palette.land} transparent opacity={.115} depthWrite={false} />
      </lineSegments>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[cloud.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[cloud.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial vertexColors sizeAttenuation={false} size={dotSize} />
      </points>
      {orbits.map((path, i) => {
        const color = i === 0 ? palette.land : palette.violet;
        return <group key={i}>
          <Line points={path} color={color} lineWidth={i === 0 ? 5 : 3} transparent opacity={.1} depthWrite={false} />
          <Line points={path} color={color} lineWidth={i === 0 ? 1.6 : 1} transparent opacity={.89} />
        </group>;
      })}
      {links.map((path, i) => <Line key={i} points={path} color={palette.light} lineWidth={1} transparent opacity={.74} />)}
      {cities.map(city => (
        <group key={city.name} position={city.point}>
          <mesh><sphereGeometry args={[.013, 10, 8]} /><meshBasicMaterial color={palette.light} /></mesh>
          <mesh><ringGeometry args={[.024, .028, 30]} /><meshBasicMaterial color={palette.land} /></mesh>
        </group>
      ))}
    </group>
  );
}
