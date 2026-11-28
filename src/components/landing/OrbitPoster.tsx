import { useEffect, useRef } from 'react';
import { cities, grid, landPoints, links, orbitPoint, orbits, orbitScale, type AtlasPalette, type Point } from './orbitModel';

function draw(canvas: HTMLCanvasElement, palette: AtlasPalette) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio, 1.5);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);
  ctx.translate(width / 2, height / 2);
  const r = orbitScale(width, height);
  if (!r) return;

  function stroke(path: Point[], color: string, opacity: number, frontOnly = false, weight = 1) {
    if (!ctx) return;
    ctx.beginPath();
    let penDown = false;
    for (const [x, y, z] of path) {
      if (frontOnly && z < 0) { penDown = false; continue; }
      if (penDown) ctx.lineTo(x * r, -y * r);
      else ctx.moveTo(x * r, -y * r);
      penDown = true;
    }
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  orbits.forEach((path, i) => stroke(path, i ? palette.violet : palette.land, .63));
  const ocean = ctx.createRadialGradient(-.3*r, -.45*r, .04*r, 0, 0, r);
  ocean.addColorStop(0, palette.ocean);
  ocean.addColorStop(.82, palette.ocean);
  ocean.addColorStop(1, palette.land);
  ctx.fillStyle = ocean;
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.shadowColor = palette.land + '65';
  ctx.shadowBlur = r * .16;
  ctx.fill();
  ctx.shadowBlur = 0;
  for (const path of grid) stroke(path, palette.land, .15, true, .65);
  ctx.fillStyle = palette.land;
  for (const [x, y, z] of landPoints()) {
    if (z < .025) continue;
    ctx.globalAlpha = .34 + .59 * Math.max(0, .32*y - .26*x + .7*z);
    ctx.beginPath();
    ctx.ellipse(x*r, -y*r, Math.max(.4, r*.005*z), r*.0055, 0, 0, Math.PI*2);
    ctx.fill();
  }
  for (const path of links) stroke(path, palette.light, .68, true, .85);
  orbits.forEach((path, i) => {
    const color = i ? palette.violet : palette.land;
    stroke(path, color, .11, true, 5);
    stroke(path, color, .96, true, 1.5);
  });
  ctx.globalAlpha = 1;
  for (const [i, city] of cities.entries()) {
    const [x, y] = city.point;
    const px = x*r, py = -y*r;
    ctx.strokeStyle = palette.land;
    ctx.fillStyle = palette.light;
    ctx.beginPath(); ctx.arc(px, py, 4.3, 0, Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py, 1.9, 0, Math.PI*2); ctx.fill();
    ctx.font = '600 ' + Math.max(8, r*.048) + 'px ' + getComputedStyle(canvas).getPropertyValue('--lp-mono');
    ctx.textAlign = i === 0 ? 'right' : 'left';
    ctx.shadowBlur = 5;
    ctx.shadowColor = palette.ocean;
    ctx.fillText(city.name.toUpperCase(), px + (i === 0 ? -8 : 8), py - 6);
    ctx.shadowBlur = 0;
  }
  const [x, y] = orbitPoint(.71);
  ctx.fillStyle = palette.light;
  ctx.shadowColor = palette.land;
  ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(x*r, -y*r, 2.9, 0, Math.PI*2); ctx.fill();
}

export function OrbitPoster({ palette }: { palette: AtlasPalette }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const paint = () => draw(canvas, palette);
    paint();
    const resize = new ResizeObserver(paint);
    resize.observe(canvas);
    return () => resize.disconnect();
  }, [palette]);
  return <canvas className="lp-poster" ref={ref} aria-hidden="true" />;
}
