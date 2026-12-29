import React, { useEffect, useRef } from 'react';

/**
 * Fondo animado: auroras doradas que se mueven lento, una retícula tenue, un halo que
 * sigue al cursor y una constelación de partículas que se conectan y reaccionan al mouse.
 * Con "reducir movimiento" activado en el sistema queda estático.
 */
export function FondoInteractivo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0;
    const mouse = { x: -9999, y: -9999, activo: false };
    type P = { x: number; y: number; vx: number; vy: number; r: number };
    let ps: P[] = [];

    const crear = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, (w * h) / 14000));
      ps = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
      }));
    };

    const dibujar = () => {
      ctx.clearRect(0, 0, w, h);
      const D = 130;
      for (const p of ps) {
        if (!reducir) {
          // El cursor atrae suavemente las partículas cercanas.
          if (mouse.activo) {
            const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
            if (d < 200 && d > 1) { p.vx += (dx / d) * 0.02; p.vy += (dy / d) * 0.02; }
          }
          p.vx *= 0.985; p.vy *= 0.985;
          if (Math.hypot(p.vx, p.vy) < 0.12) { p.vx += (Math.random() - 0.5) * 0.05; p.vy += (Math.random() - 0.5) * 0.05; }
          p.x += p.vx; p.y += p.vy;
          if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;
        }
      }
      for (let i = 0; i < ps.length; i++) {
        const a = ps[i];
        for (let j = i + 1; j < ps.length; j++) {
          const b = ps[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < D) {
            ctx.strokeStyle = `rgba(227,192,106,${(1 - d / D) * 0.22})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        if (mouse.activo) {
          const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (d < 180) {
            ctx.strokeStyle = `rgba(238,214,154,${(1 - d / 180) * 0.45})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(238,214,154,0.75)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (!reducir) raf = requestAnimationFrame(dibujar);
    };

    const mover = (x: number, y: number) => {
      mouse.x = x; mouse.y = y; mouse.activo = true;
      if (haloRef.current) haloRef.current.style.transform = `translate(${x - 300}px, ${y - 300}px)`;
    };
    const onMouse = (e: PointerEvent) => {
      mover(e.clientX, e.clientY);
      const t = (e.target as Element | null)?.closest?.('.tarjeta-luz') as HTMLElement | null;
      if (t) { const r = t.getBoundingClientRect(); t.style.setProperty('--mx', `${e.clientX - r.left}px`); t.style.setProperty('--my', `${e.clientY - r.top}px`); }
    };
    const onLeave = () => { mouse.activo = false; };
    const onResize = () => { crear(); if (reducir) dibujar(); };

    crear(); dibujar();
    window.addEventListener('pointermove', onMouse, { passive: true });
    window.addEventListener('pointerdown', onMouse, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMouse);
      window.removeEventListener('pointerdown', onMouse);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-navy-950">
      <div className="aurora aurora-1" />
      <div className="aurora aurora-2" />
      <div className="aurora aurora-3" />
      <div className="absolute inset-0 reticula" />
      <div ref={haloRef} className="absolute left-0 top-0 h-[600px] w-[600px] rounded-full pointer-events-none transition-transform duration-300 ease-out"
        style={{ background: 'radial-gradient(circle, rgba(227,192,106,0.14), transparent 60%)', transform: 'translate(-9999px,-9999px)' }} />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(10,19,34,0.85) 100%)' }} />
    </div>
  );
}

export default FondoInteractivo;
