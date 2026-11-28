// Simplified coastlines for the hemisphere around Africa, in longitude/latitude.
type Coast = [number, number][];
export type Point = [number, number, number];

const coasts: Coast[] = [
  [[-17,15],[-16,20],[-13,27],[-10,30],[-9,33],[-6,36],[-2,35],[1,36],[9,37],[12,33],[17,31],[20,33],[25,31],[32,31],[34,28],[35,24],[38,19],[40,16],[43,12],[45,11],[51,12],[50,8],[47,4],[42,-1],[41,-4],[39,-7],[40,-11],[41,-15],[39,-17],[36,-19],[35,-23],[33,-26],[32,-29],[30,-31],[26,-34],[21,-35],[18,-34],[17,-31],[15,-27],[14,-23],[12,-18],[12,-14],[14,-12],[13,-9],[12,-6],[9,-2],[9,3],[7,4],[5,4],[4,6],[1,6],[-2,5],[-5,5],[-8,4],[-11,7],[-13,8],[-15,11],[-17,14]],
  [[49,-12],[50,-15],[48,-22],[46,-26],[44,-25],[43,-22],[44,-17],[47,-15]],
  [[-10,36],[-9,43],[-2,44],[-5,48],[-2,49],[2,51],[5,53],[9,54],[9,57],[12,58],[13,55],[17,55],[22,59],[24,60],[20,63],[15,65],[11,64],[7,61],[5,60],[5,63],[14,68],[22,71],[29,70],[33,68],[40,67],[51,69],[62,71],[80,72],[107,76],[130,69],[151,61],[163,58],[152,45],[140,44],[130,42],[122,32],[121,23],[111,20],[108,16],[105,10],[100,14],[97,16],[94,20],[90,22],[87,21],[83,17],[80,13],[78,8],[76,10],[73,16],[72,21],[68,23],[65,25],[59,25],[57,27],[55,26],[52,28],[49,30],[48,29],[50,26],[51,24],[55,23],[57,25],[60,22],[57,18],[52,16],[48,14],[44,12],[43,15],[40,19],[37,24],[35,28],[34,32],[36,36],[32,36],[28,37],[26,40],[22,40],[24,36],[21,37],[19,41],[15,44],[17,40],[16,38],[13,38],[15,41],[11,43],[8,44],[5,43],[3,42],[0,39],[-2,37],[-6,36]],
  [[-6,50],[-5,52],[-3,54],[-6,56],[-5,59],[-2,58],[0,54],[2,52],[0,51]],
  [[-11,52],[-10,55],[-7,55],[-6,53],[-7,52]],
  [[-81,12],[-74,11],[-71,12],[-65,10],[-61,11],[-59,8],[-53,5],[-50,1],[-47,-1],[-41,-3],[-35,-5],[-35,-10],[-38,-13],[-39,-18],[-41,-22],[-48,-26],[-51,-32],[-54,-35],[-58,-38],[-63,-42],[-65,-48],[-68,-55],[-74,-51],[-76,-44],[-73,-34],[-71,-24],[-75,-15],[-79,-9],[-81,-4],[-77,1],[-78,7]],
];

function inside(x: number, y: number, coast: Coast) {
  let land = false;
  for (let i = 0, j = coast.length - 1; i < coast.length; j = i++) {
    const [ax, ay] = coast[i];
    const [bx, by] = coast[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) land = !land;
  }
  return land;
}

const regions = coasts.map(coast => {
  const longitudes = coast.map(([lon]) => lon);
  const latitudes = coast.map(([, lat]) => lat);
  return { coast, west: Math.min(...longitudes), east: Math.max(...longitudes), south: Math.min(...latitudes), north: Math.max(...latitudes) };
});

const rad = Math.PI / 180;
export function surface(lon: number, lat: number, radius = 1): Point {
  const phi = lat * rad;
  const theta = (lon - 17) * rad;
  const y = Math.sin(phi);
  const z = Math.cos(phi) * Math.cos(theta);
  return [radius * Math.cos(phi) * Math.sin(theta), radius * (y * Math.cos(8 * rad) - z * Math.sin(8 * rad)), radius * (y * Math.sin(8 * rad) + z * Math.cos(8 * rad))];
}

let cachedLand: Point[] | undefined;
export function landPoints() {
  if (cachedLand) return cachedLand;
  const land: Point[] = [];
  for (let lat = -57; lat < 76; lat += 1.52) {
    const band = regions.filter(region => lat >= region.south && lat <= region.north);
    const spacing = 1.52 / Math.cos(lat * rad);
    for (let lon = -84; lon < 165; lon += spacing) {
      if (band.some(region => lon >= region.west && lon <= region.east && inside(lon, lat, region.coast))) {
        land.push(surface(lon, lat, 1.004));
      }
    }
  }
  cachedLand = land;
  return land;
}

export const cities = [
  { name: 'Lagos', point: surface(3.38, 6.52, 1.016) },
  { name: 'Nairobi', point: surface(36.82, -1.29, 1.016) },
  { name: 'Cape Town', point: surface(18.42, -33.93, 1.016) },
];

export function orbitPoint(angle: number, secondary = false): Point {
  const tilt = (secondary ? -36 : 19) * rad;
  const x = (secondary ? 1.21 : 1.48) * Math.cos(angle);
  const y = (secondary ? .43 : .28) * Math.sin(angle);
  return [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt), 1.33 * Math.sin(angle)];
}

export function linePath(fn: (fraction: number) => Point, segments = 128) {
  return Array.from({ length: segments + 1 }, (_, i) => fn(i / segments));
}
export const orbits = [false, true].map(second => linePath(t => orbitPoint(t * 2 * Math.PI, second)));
export const grid = [
  ...Array.from({ length: 12 }, (_, i) => linePath(t => surface(i * 15, t * 180 - 90, 1.001))),
  ...Array.from({ length: 12 }, (_, i) => linePath(t => surface(i * 15 - 180, t * 180 - 90, 1.001))),
  ...Array.from({ length: 11 }, (_, i) => linePath(t => surface(t * 360 - 180, i * 15 - 75, 1.001))),
];
export const links = [[0, 1], [1, 2], [2, 0]].map(([start, end]) =>
  linePath(t => {
    const a = cities[start].point;
    const b = cities[end].point;
    const p: Point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const lift = (1.02 + .15 * Math.sin(Math.PI * t)) / Math.hypot(...p);
    return p.map(n => n * lift) as Point;
  }, 32)
);

export function orbitScale(width: number, height: number) {
  return Math.min(width / 3.14, height / 2.45);
}

export function atlasPalette(element: HTMLElement) {
  const sample = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const swatch = document.createElement('span');
  element.append(swatch);
  function color(token: string) {
    swatch.style.color = 'var(--lp-' + token + ')';
    sample.fillStyle = getComputedStyle(swatch).color;
    sample.fillRect(0, 0, 1, 1);
    return '#' + Array.from(sample.getImageData(0, 0, 1, 1).data.slice(0, 3), n => n.toString(16).padStart(2, '0')).join('');
  }
  const palette = { land: color('land'), ocean: color('ocean'), violet: color('violet'), light: color('starlight') };
  swatch.remove();
  return palette;
}
export type AtlasPalette = ReturnType<typeof atlasPalette>;
