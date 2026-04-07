import React, { useEffect, useRef } from 'react';

const turn = Math.PI * 2;
const ringCount = 210;

// Sample the closed trefoil once. Each cross section becomes one metallic rib.
const curve = Array.from({ length: ringCount }, (_, i) => {
  const t = i * turn / ringCount;
  const radius = 1 + .39 * Math.cos(3 * t);
  return [radius * Math.cos(2 * t), radius * Math.sin(2 * t), .66 * Math.sin(3 * t)];
});

function draw(ctx, width, height, angle) {
  ctx.clearRect(0, 0, width, height);
  const scale = Math.min(width * .27, height * .28);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const project = ([x, y, z]) => {
    const rx = x * cos + z * sin;
    const rz = z * cos - x * sin;
    const ry = y * .83 - rz * .56;
    return {
      x: width / 2 + scale * (rx * .95 + ry * .31),
      y: height / 2 + scale * (ry * .95 - rx * .31),
      z: y * .56 + rz * .83
    };
  };
  const points = curve.map(project);
  const order = points.map((_, i) => i).sort((a, b) => points[a].z - points[b].z);
  for (const i of order) {
    const p = points[i];
    const next = points[(i + 1) % ringCount];
    const dx = next.x - p.x;
    const dy = next.y - p.y;
    const dz = (next.z - p.z) * scale;
    const tilt = Math.atan2(dy, dx);
    const radius = scale * (.24 + .025 * p.z);
    const depth = Math.abs(dz) / Math.hypot(dx, dy, dz);
    const hue = 267 + 46 * Math.sin(i / ringCount * turn + .65);
    const shade = 6 * p.z;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(tilt);
    const material = ctx.createLinearGradient(0, -radius, 0, radius);
    material.addColorStop(0, 'hsl(' + hue + ' 70% 84%)');
    material.addColorStop(.16, 'hsl(' + hue + ' 72% ' + (65 + shade) + '%)');
    material.addColorStop(.43, 'hsl(' + hue + ' 88% ' + (85 + shade) + '%)');
    material.addColorStop(.66, 'hsl(' + hue + ' 50% ' + (48 + shade) + '%)');
    material.addColorStop(1, 'hsl(' + hue + ' 48% 27%)');
    ctx.fillStyle = material;
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(2.4, radius * depth), radius, 0, 0, turn);
    ctx.fill();
    ctx.lineWidth = .65;
    ctx.strokeStyle = 'rgba(237,216,255,.46)';
    ctx.stroke();
    ctx.restore();
  }
}

export default function OrbitScene({ moving }) {
  const canvasRef = useRef(null);
  const angle = useRef(.35);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (typeof ResizeObserver === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let width, height, frame, previous;
    let inView = true;
    const render = () => draw(ctx, width, height, angle.current);
    function tick(time) {
      frame = null;
      if (!moving || !inView || document.hidden) return;
      if (previous === undefined || time - previous >= 40) {
        if (previous !== undefined) angle.current += Math.min(time - previous, 80) * .00017;
        previous = time;
        render();
      }
      frame = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      previous = undefined;
      if (moving && inView && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render();
    }
    resize();
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const view = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; refresh(); });
    view.observe(canvas);
    document.addEventListener('visibilitychange', refresh);
    refresh();
    return () => {
      size.disconnect();
      view.disconnect();
      document.removeEventListener('visibilitychange', refresh);
      cancelAnimationFrame(frame);
    };
  }, [moving]);

  return <div className="orbit-scene" aria-hidden="true">
    <div className="orbit-grid" />
    <div className="flight-path path-one" /><div className="flight-path path-two" />
    <i className="star star-a" /><i className="star star-b" /><i className="star star-c" />
    <canvas ref={canvasRef} />
  </div>;
}
