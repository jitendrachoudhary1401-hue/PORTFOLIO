import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Dual-theme left-to-right Canvas particle network:
 * - Dark mode: luminous cyan & electric blue energy streams
 * - Light mode: crisp royal-blue & sky telemetry nodes on light grid
 */
export default function ParticleBackground() {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const pointer = { x: -9999, y: -9999, active: false };
    const ripples = [];
    const burstSparks = [];

    const createParticles = (w, h) => {
      const count = w < 768 ? 24 : 74;
      return Array.from({ length: count }, (_, i) => {
        const foreground = i % 3 === 0;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: foreground ? 1.05 + Math.random() * 0.85 : 0.42 + Math.random() * 0.58,
          vy: (Math.random() - 0.5) * 0.14,
          radius: foreground ? 1.85 + Math.random() * 1.2 : 1.05 + Math.random() * 1.0,
          alpha: foreground ? 0.52 + Math.random() * 0.3 : 0.28 + Math.random() * 0.28,
          phase: i * 0.65,
        };
      });
    };

    const comets = [
      { x: -120, yFrac: 0.24, speed: 3.1, amp: 24, phase: 0 },
      { x: -width * 0.55, yFrac: 0.7, speed: 2.6, amp: 28, phase: 2.1 },
    ];

    const setCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setCanvasSize();
    let particles = createParticles(width, height);

    let lastMobile = width < 768;
    const handleResize = () => {
      setCanvasSize();
      const nowMobile = width < 768;
      if (nowMobile !== lastMobile) {
        lastMobile = nowMobile;
        particles = createParticles(width, height);
      } else {
        particles.forEach((p) => {
          if (p.x > width) p.x = Math.random() * width;
          if (p.y > height) p.y = Math.random() * height;
        });
      }
    };

    const handleMouseMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
    };

    const handleClick = (e) => {
      const isInteractive = Boolean(e.target.closest('a, button'));
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        r: 6,
        maxR: isInteractive ? 95 : 54,
        alpha: isInteractive ? 0.55 : 0.28,
      });

      const sparkCount = isInteractive ? 12 : 6;
      for (let i = 0; i < sparkCount; i += 1) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
        const speed = 1.7 + Math.random() * 2.5;
        burstSparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.3 + Math.random() * 1.4,
          alpha: 0.88,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('click', handleClick);

    const pointerDist = 175;

    const animate = (now) => {
      ctx.clearRect(0, 0, width, height);
      const isDark = themeRef.current === 'dark';
      const t = now * 0.0018;
      const linkDist = width < 768 ? 105 : 135;

      const dotRgb = isDark ? '96, 165, 250' : '29, 78, 216';
      const linkRgb = isDark ? '56, 189, 248' : '37, 99, 235';
      const pointerRgb = isDark ? '125, 211, 252' : '2, 132, 199';
      const cometHead = isDark ? 'rgba(224, 242, 254, 0.85)' : 'rgba(29, 78, 216, 0.55)';
      const alphaScale = isDark ? 1 : 0.62;

      // Sweeping left-to-right comet streaks
      for (let k = 0; k < comets.length; k += 1) {
        const c = comets[k];
        c.x += c.speed;
        if (c.x > width + 220) {
          c.x = -220;
          c.yFrac = 0.18 + Math.random() * 0.65;
        }
        const cy = height * c.yFrac + Math.sin(c.x * 0.008 + c.phase) * c.amp;
        const cometLen = 120;
        const cg = ctx.createLinearGradient(c.x - cometLen, cy, c.x, cy);
        cg.addColorStop(0, `rgba(${linkRgb}, 0)`);
        cg.addColorStop(0.75, `rgba(${dotRgb}, ${0.22 * alphaScale})`);
        cg.addColorStop(1, `rgba(${pointerRgb}, ${0.6 * alphaScale})`);
        ctx.beginPath();
        ctx.moveTo(c.x - cometLen, cy);
        ctx.lineTo(c.x, cy);
        ctx.strokeStyle = cg;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(c.x, cy, 2, 0, Math.PI * 2);
        ctx.fillStyle = cometHead;
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy + Math.sin(t + p.phase) * 0.15;

        if (p.x > width + 18) {
          p.x = -18;
          p.y = Math.random() * height;
        }
        if (p.y < -12) p.y = height + 12;
        if (p.y > height + 12) p.y = -12;

        const pulse = 0.78 + Math.sin(t + p.phase) * 0.22;
        const dotAlpha = p.alpha * pulse * alphaScale;

        const tailLen = p.vx * 10;
        const trailGrad = ctx.createLinearGradient(p.x - tailLen, p.y, p.x, p.y);
        trailGrad.addColorStop(0, `rgba(${linkRgb}, 0)`);
        trailGrad.addColorStop(1, `rgba(${dotRgb}, ${dotAlpha * 0.45})`);
        ctx.beginPath();
        ctx.moveTo(p.x - tailLen, p.y);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = p.radius * 0.85;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dotRgb}, ${dotAlpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkDist * linkDist) {
            const opacity = (1 - Math.sqrt(distSq) / linkDist) * 0.2 * alphaScale;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${linkRgb}, ${opacity})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < pointerDist * pointerDist) {
            const dist = Math.sqrt(distSq);
            const opacity = (1 - dist / pointerDist) * 0.42 * alphaScale;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${pointerRgb}, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.r += (rp.maxR - rp.r) * 0.14;
        rp.alpha *= 0.91;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${pointerRgb}, ${rp.alpha * alphaScale})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (rp.alpha < 0.03) ripples.splice(i, 1);
      }

      for (let i = burstSparks.length - 1; i >= 0; i -= 1) {
        const s = burstSparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.alpha -= 0.032;
        if (s.alpha <= 0) {
          burstSparks.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dotRgb}, ${s.alpha * alphaScale})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
