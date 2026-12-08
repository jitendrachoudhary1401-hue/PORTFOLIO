import { useEffect, useRef, useState } from 'react';

const ASSEMBLE_DURATION_MS = 1400;

/**
 * Lightweight HTML5 Canvas particle portrait that assembles once on page load/refresh.
 * - Assembles scattered particles into the portrait over 1.4s, then cross-fades (300ms) to crisp <img>.
 * - Remains a static high-resolution <img> after assembly (no hover particle dispersion).
 * - Mobile (<768px) uses a lighter ~600 particle version; skips when prefers-reduced-motion is active.
 */
export default function ParticlePortrait({ src, alt, className = '' }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [reducedMotion] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [showCrispImg, setShowCrispImg] = useState(() => reducedMotion);
  const [canvasDone, setCanvasDone] = useState(() => reducedMotion);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setShowCrispImg(true);
      setCanvasDone(true);
      return undefined;
    }

    let rafId = 0;
    let fadeTimer = 0;
    let cancelled = false;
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
      setCanvasDone(true);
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
      const offsetY = 0;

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
        list.push({
          sx: Math.random() * w,
          sy: Math.random() * h,
          tx: c.tx,
          ty: c.ty,
          size: isMobile ? 2.8 : stride > 1 ? 2.5 : 2.1,
          color: c.color,
        });
      }
      return list;
    };

    const renderFrame = (now) => {
      if (cancelled) return;
      ctx.clearRect(0, 0, width, height);

      const elapsed = now - startTime;
      const progress = Math.min(elapsed / ASSEMBLE_DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const x = p.sx + (p.tx - p.sx) * eased;
        const y = p.sy + (p.ty - p.sy) * eased;

        ctx.fillStyle = p.color;
        ctx.fillRect(x, y, p.size, p.size);
      }

      if (progress >= 1) {
        setShowCrispImg(true);
        fadeTimer = window.setTimeout(() => {
          if (!cancelled) setCanvasDone(true);
        }, 320);
        return;
      }

      rafId = requestAnimationFrame(renderFrame);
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
        setCanvasDone(true);
        return;
      }
      startTime = performance.now();
      setShowCrispImg(false);
      setCanvasDone(false);
      rafId = requestAnimationFrame(renderFrame);
    };

    img.onload = initPortrait;
    img.onerror = () => {
      if (!cancelled) {
        setImgError(true);
        setShowCrispImg(true);
        setCanvasDone(true);
      }
    };
    img.src = src;
    if (img.complete && img.naturalWidth > 0) {
      initPortrait();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      clearTimeout(fadeTimer);
    };
  }, [src, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-gradient-to-b from-slate-100 via-blue-50/70 to-slate-200/80 dark:from-[#0a152e] dark:via-[#070f23] dark:to-[#040711] ${className}`}
    >
      {!imgError ? (
        <img
          src={src}
          alt={alt}
          onError={() => {
            setImgError(true);
            setShowCrispImg(true);
            setCanvasDone(true);
          }}
          className={`h-full w-full object-cover object-top transition-opacity duration-300 ${
            showCrispImg ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-200 font-display text-3xl font-bold text-slate-700 dark:bg-slate-900 dark:text-slate-300">
          JC
        </div>
      )}

      {!reducedMotion && !canvasDone && (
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
