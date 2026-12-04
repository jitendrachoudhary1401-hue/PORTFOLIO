import { useEffect, useRef, useState } from 'react';

const MAX_PARTICLES = 1800;
const ASSEMBLE_DURATION_MS = 700;

/**
 * Lightweight HTML5 Canvas particle portrait that samples pixels offscreen,
 * assembles up to 1,800 particles over 700ms, and cross-fades to the crisp <img>.
 * Falls back immediately to static <img> on mobile (<768px) or reduced motion.
 */
export default function ParticlePortrait({ src, alt, className = '' }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });

  const [skipAnimation] = useState(() => {
    if (typeof window === 'undefined') return true;
    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return isMobile || reducedMotion;
  });

  const [assembled, setAssembled] = useState(() => skipAnimation);
  const [canvasDone, setCanvasDone] = useState(() => skipAnimation);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (skipAnimation) {
      setAssembled(true);
      setCanvasDone(true);
      return;
    }

    let rafId = 0;
    let fadeTimer = 0;
    let cancelled = false;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setAssembled(true);
      setCanvasDone(true);
      return;
    }

    const img = new Image();
    img.src = src;

    const handleResize = () => {
      if (window.innerWidth < 768) {
        cancelled = true;
        cancelAnimationFrame(rafId);
        setAssembled(true);
        setCanvasDone(true);
      }
    };

    window.addEventListener('resize', handleResize);

    img.onload = () => {
      if (cancelled) return;

      const rect = container.getBoundingClientRect();
      const width = Math.max(Math.round(rect.width), 280);
      const height = Math.max(Math.round(rect.height), 320);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Offscreen canvas to sample pixels matching object-cover object-top framing
      const offscreen = document.createElement('canvas');
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) {
        setAssembled(true);
        setCanvasDone(true);
        return;
      }

      const sampleW = 120;
      const sampleH = Math.round((height / width) * sampleW);
      offscreen.width = sampleW;
      offscreen.height = sampleH;

      const scale = Math.max(sampleW / img.naturalWidth, sampleH / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const offsetX = (sampleW - drawW) / 2;
      const offsetY = 0; // matches object-top

      offCtx.drawImage(img, offsetX, offsetY, drawW, drawH);
      const { data } = offCtx.getImageData(0, 0, sampleW, sampleH);

      const candidates = [];
      for (let py = 0; py < sampleH; py += 2) {
        for (let px = 0; px < sampleW; px += 2) {
          const idx = (py * sampleW + px) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];

          // Skip transparent or very dark background pixels
          if (a < 128) continue;
          if (r < 20 && g < 20 && b < 20) continue;

          candidates.push({
            tx: (px / sampleW) * width,
            ty: (py / sampleH) * height,
            color: `rgb(${r},${g},${b})`,
          });
        }
      }

      // Cap strictly at 1,800 particles for 60fps performance
      const stride = candidates.length > MAX_PARTICLES ? Math.ceil(candidates.length / MAX_PARTICLES) : 1;
      const particles = [];
      for (let i = 0; i < candidates.length && particles.length < MAX_PARTICLES; i += stride) {
        const c = candidates[i];
        const angle = Math.random() * Math.PI * 2;
        const dist = 28 + Math.random() * 58;
        particles.push({
          sx: c.tx + Math.cos(angle) * dist,
          sy: c.ty + Math.sin(angle) * dist,
          tx: c.tx,
          ty: c.ty,
          rx: 0,
          ry: 0,
          size: stride > 1 ? 2.6 : 2.2,
          color: c.color,
        });
      }

      const startTime = performance.now();
      let crossFadeTriggered = false;

      const render = (now) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const rawProgress = Math.min(elapsed / ASSEMBLE_DURATION_MS, 1);
        const eased = 1 - Math.pow(1 - rawProgress, 3);

        ctx.clearRect(0, 0, width, height);

        const pointer = pointerRef.current;
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const baseX = p.sx + (p.tx - p.sx) * eased;
          const baseY = p.sy + (p.ty - p.sy) * eased;

          // Subtle desktop mouse-hover repel
          if (pointer.active) {
            const dx = baseX - pointer.x;
            const dy = baseY - pointer.y;
            const distSq = dx * dx + dy * dy;
            const radius = 64;
            if (distSq > 0 && distSq < radius * radius) {
              const dist = Math.sqrt(distSq);
              const force = ((radius - dist) / radius) * 14;
              p.rx += ((dx / dist) * force - p.rx) * 0.25;
              p.ry += ((dy / dist) * force - p.ry) * 0.25;
            } else {
              p.rx *= 0.85;
              p.ry *= 0.85;
            }
          } else {
            p.rx *= 0.85;
            p.ry *= 0.85;
          }

          ctx.fillStyle = p.color;
          ctx.fillRect(baseX + p.rx, baseY + p.ry, p.size, p.size);
        }

        if (rawProgress >= 1 && !crossFadeTriggered) {
          crossFadeTriggered = true;
          setAssembled(true);
          fadeTimer = window.setTimeout(() => {
            if (!cancelled) {
              setCanvasDone(true);
              cancelAnimationFrame(rafId);
            }
          }, 340);
        }

        if (!cancelled) {
          rafId = requestAnimationFrame(render);
        }
      };

      rafId = requestAnimationFrame(render);
    };

    img.onerror = () => {
      if (!cancelled) {
        setImgError(true);
        setAssembled(true);
        setCanvasDone(true);
      }
    };

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      clearTimeout(fadeTimer);
      window.removeEventListener('resize', handleResize);
    };
  }, [src, skipAnimation]);

  const handleMouseMove = (e) => {
    if (skipAnimation || canvasDone || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleMouseLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden bg-slate-900 ${className}`}
    >
      {!imgError ? (
        <img
          src={src}
          alt={alt}
          onError={() => {
            setImgError(true);
            setAssembled(true);
            setCanvasDone(true);
          }}
          className={`h-full w-full object-cover object-top transition-opacity duration-300 ${
            assembled ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-900 font-display text-3xl font-bold text-slate-300">
          JC
        </div>
      )}

      {!skipAnimation && !canvasDone && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
            assembled ? 'opacity-0' : 'opacity-100'
          }`}
        />
      )}
    </div>
  );
}
