import { useEffect, useRef, useState } from 'react';

const ASSEMBLE_DURATION_MS = 1400;

/**
 * Interactive HTML5 Canvas particle portrait.
 * - Non-blocking: renders directly in hero container with no splash screen.
 * - Assembles particles scattered across the container over 1.4s, then cross-fades (300ms) to crisp <img>.
 * - Keeps portrait alive on desktop hover: particles gently repel/disperse and snap back on leave.
 * - Mobile (<768px) runs a lighter ~600 particle version; skips only when prefers-reduced-motion is active.
 */
export default function ParticlePortrait({ src, alt, className = '' }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const wakeLoopRef = useRef(null);

  const [reducedMotion] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [showCrispImg, setShowCrispImg] = useState(() => reducedMotion);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setShowCrispImg(true);
      return undefined;
    }

    let rafId = 0;
    let running = false;
    let cancelled = false;
    let assembledOnce = false;
    let particles = [];
    let width = 0;
    let height = 0;
    let startTime = 0;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setShowCrispImg(true);
      return undefined;
    }

    const syncCanvasDimensions = () => {
      const rect = container.getBoundingClientRect();
      const nextW = Math.max(Math.round(rect.width || container.clientWidth || 340), 260);
      const nextH = Math.max(Math.round(rect.height || container.clientHeight || 390), 300);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== nextW * dpr || canvas.height !== nextH * dpr) {
        canvas.width = nextW * dpr;
        canvas.height = nextH * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { nextW, nextH };
    };

    const img = new Image();

    const buildParticles = (w, h) => {
      const isMobile = window.innerWidth < 768;
      const maxParticles = isMobile ? 600 : 1800;

      const offscreen = document.createElement('canvas');
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return [];

      const sampleW = isMobile ? 84 : 124;
      const sampleH = Math.max(Math.round((h / w) * sampleW), 96);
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

          if (a < 128) continue;
          if (r < 18 && g < 18 && b < 18) continue;

          candidates.push({
            tx: (px / sampleW) * w,
            ty: (py / sampleH) * h,
            color: `rgb(${r},${g},${b})`,
          });
        }
      }

      const stride = candidates.length > maxParticles ? Math.ceil(candidates.length / maxParticles) : 1;
      const list = [];
      for (let i = 0; i < candidates.length && list.length < maxParticles; i += stride) {
        const c = candidates[i];
        // Start noticeably scattered across the hero container
        const sx = Math.random() * w;
        const sy = Math.random() * h;
        list.push({
          sx,
          sy,
          x: sx,
          y: sy,
          tx: c.tx,
          ty: c.ty,
          vx: 0,
          vy: 0,
          size: isMobile ? 2.8 : stride > 1 ? 2.5 : 2.1,
          color: c.color,
        });
      }
      return list;
    };

    const renderFrame = (now) => {
      if (cancelled) return;
      ctx.clearRect(0, 0, width, height);

      const pointer = pointerRef.current;
      const isDesktop = window.innerWidth >= 768;

      if (!assembledOnce) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / ASSEMBLE_DURATION_MS, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.x = p.sx + (p.tx - p.sx) * eased;
          p.y = p.sy + (p.ty - p.sy) * eased;

          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }

        if (progress >= 1) {
          assembledOnce = true;
          if (!pointer.active) {
            setShowCrispImg(true);
            running = false;
            return;
          }
        }
      } else {
        // Post-assembly interactive hover disperse + smooth snap-back
        let maxOffset = 0;
        const radius = 78;

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];

          if (isDesktop && pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0 && distSq < radius * radius) {
              const dist = Math.sqrt(distSq);
              const force = ((radius - dist) / radius) * 5.2;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          // Spring back to target position
          p.vx += (p.tx - p.x) * 0.14;
          p.vy += (p.ty - p.y) * 0.14;
          p.vx *= 0.78;
          p.vy *= 0.78;

          p.x += p.vx;
          p.y += p.vy;

          const offset = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y);
          if (offset > maxOffset) maxOffset = offset;

          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }

        if (!pointer.active && maxOffset < 0.35) {
          setShowCrispImg(true);
          running = false;
          return;
        }
      }

      if (running) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const startLoop = () => {
      if (running || cancelled || particles.length === 0) return;
      running = true;
      rafId = requestAnimationFrame(renderFrame);
    };

    wakeLoopRef.current = () => {
      if (!assembledOnce) return;
      setShowCrispImg(false);
      startLoop();
    };

    let initialized = false;
    const initPortrait = () => {
      if (initialized || cancelled || !img.naturalWidth) return;
      initialized = true;
      const dims = syncCanvasDimensions();
      width = dims.nextW;
      height = dims.nextH;
      particles = buildParticles(width, height);
      if (particles.length === 0) {
        setShowCrispImg(true);
        return;
      }
      startTime = performance.now();
      setShowCrispImg(false);
      startLoop();
    };

    img.onload = initPortrait;
    img.onerror = () => {
      if (!cancelled) {
        setImgError(true);
        setShowCrispImg(true);
      }
    };
    img.src = src;
    if (img.complete && img.naturalWidth > 0) {
      initPortrait();
    }

    const handleResize = () => {
      if (cancelled || !img.naturalWidth) return;
      const dims = syncCanvasDimensions();
      if (dims.nextW !== width || dims.nextH !== height) {
        width = dims.nextW;
        height = dims.nextH;
        const prevTargets = particles;
        particles = buildParticles(width, height);
        if (assembledOnce && prevTargets.length > 0) {
          for (let i = 0; i < particles.length; i += 1) {
            particles[i].x = particles[i].tx;
            particles[i].y = particles[i].ty;
          }
        }
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelled = true;
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [src, reducedMotion]);

  const handleMouseMove = (e) => {
    if (reducedMotion || window.innerWidth < 768 || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
    if (wakeLoopRef.current) wakeLoopRef.current();
  };

  const handleMouseLeave = () => {
    pointerRef.current.active = false;
    if (wakeLoopRef.current) wakeLoopRef.current();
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
            setShowCrispImg(true);
          }}
          className={`h-full w-full object-cover object-top transition-opacity duration-300 ${
            showCrispImg ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-900 font-display text-3xl font-bold text-slate-300">
          JC
        </div>
      )}

      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
            showCrispImg ? 'opacity-0' : 'opacity-100'
          }`}
        />
      )}
    </div>
  );
}
