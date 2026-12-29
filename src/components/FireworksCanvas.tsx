import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { FireworkIntensity, NeonTheme, THEME_PALETTES } from '../types';

export interface FireworksCanvasHandle {
  launchBurst: (xRatio?: number, yRatio?: number, count?: number) => void;
  launchVolley: () => void;
  launchFinale: () => void;
}

interface FireworksCanvasProps {
  theme: NeonTheme;
  intensity: FireworkIntensity;
  celebrationActive: boolean;
  onBurst?: (increment: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  gravity: number;
  drag: number;
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface Ring {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface Ember {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
  phase: number;
  color: string;
}

export const FireworksCanvas = forwardRef<FireworksCanvasHandle, FireworksCanvasProps>(
  function FireworksCanvas({ theme, intensity, celebrationActive, onBurst }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const themeRef = useRef<NeonTheme>(theme);
    const intensityRef = useRef<FireworkIntensity>(intensity);
    const celebrationRef = useRef<boolean>(celebrationActive);
    const onBurstRef = useRef(onBurst);

    const rocketsRef = useRef<Rocket[]>([]);
    const particlesRef = useRef<Particle[]>([]);
    const ringsRef = useRef<Ring[]>([]);
    const embersRef = useRef<Ember[]>([]);
    const sizeRef = useRef({ width: 1280, height: 720 });

    themeRef.current = theme;
    intensityRef.current = intensity;
    celebrationRef.current = celebrationActive;
    onBurstRef.current = onBurst;

    const explodeAt = (x: number, y: number, customColor?: string) => {
      const palette = THEME_PALETTES[themeRef.current].sparks;
      const baseColor = customColor ?? palette[Math.floor(Math.random() * palette.length)];
      const secondaryColor = palette[Math.floor(Math.random() * palette.length)];
      const count = celebrationRef.current ? 76 : 54;

      ringsRef.current.push({
        x,
        y,
        radius: 6,
        maxRadius: celebrationRef.current ? 115 : 88,
        alpha: 0.55,
        color: baseColor,
      });

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speed = 1.6 + Math.random() * (celebrationRef.current ? 6.2 : 4.6);
        const color = i % 3 === 0 ? secondaryColor : baseColor;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.01 + Math.random() * 0.014,
          color,
          size: 1.4 + Math.random() * 2.2,
          gravity: 0.055 + Math.random() * 0.025,
          drag: 0.965,
        });
      }

      // Soft inner core sparks
      for (let i = 0; i < 16; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.6 + Math.random() * 2.0;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.022 + Math.random() * 0.016,
          color: '#ffffff',
          size: 1.2 + Math.random() * 1.4,
          gravity: 0.02,
          drag: 0.95,
        });
      }

      onBurstRef.current?.(1);
    };

    const spawnRocket = (xRatio?: number, yRatio?: number) => {
      const { width, height } = sizeRef.current;
      const palette = THEME_PALETTES[themeRef.current].sparks;
      const color = palette[Math.floor(Math.random() * palette.length)];
      const startX =
        xRatio !== undefined ? width * xRatio : width * (0.14 + Math.random() * 0.72);
      const targetY =
        yRatio !== undefined ? height * yRatio : height * (0.16 + Math.random() * 0.36);

      rocketsRef.current.push({
        x: startX,
        y: height + 10,
        targetY,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -(8.5 + Math.random() * 4.2),
        color,
        trail: [],
      });
    };

    useImperativeHandle(ref, () => ({
      launchBurst(xRatio?: number, yRatio?: number, count = 1) {
        const { width, height } = sizeRef.current;
        if (count === 1 && xRatio !== undefined && yRatio !== undefined) {
          explodeAt(width * xRatio, height * yRatio);
          return;
        }
        for (let i = 0; i < count; i++) {
          window.setTimeout(() => {
            if (xRatio !== undefined && yRatio !== undefined && i === 0) {
              explodeAt(width * xRatio, height * yRatio);
            } else {
              spawnRocket();
            }
          }, i * 160);
        }
      },
      launchVolley() {
        const positions = [0.18, 0.36, 0.5, 0.64, 0.82];
        positions.forEach((pos, idx) => {
          window.setTimeout(() => {
            spawnRocket(pos, 0.18 + (idx % 2) * 0.11);
          }, idx * 140);
        });
      },
      launchFinale() {
        for (let i = 0; i < 11; i++) {
          window.setTimeout(() => {
            spawnRocket(0.1 + Math.random() * 0.8, 0.14 + Math.random() * 0.34);
          }, i * 180);
        }
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const resize = () => {
        const rect = canvas.parentElement?.getBoundingClientRect();
        const w = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
        const h = Math.max(420, Math.floor(rect?.height ?? window.innerHeight));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        sizeRef.current = { width: w, height: h };
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const palette = THEME_PALETTES[themeRef.current].sparks;
        embersRef.current = Array.from({ length: 34 }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vy: 0.18 + Math.random() * 0.32,
          vx: (Math.random() - 0.5) * 0.18,
          size: 1 + Math.random() * 2.1,
          alpha: 0.25 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          color: palette[Math.floor(Math.random() * palette.length)],
        }));
      };

      resize();
      window.addEventListener('resize', resize);

      let frameId = 0;
      let lastLaunchTime = performance.now();

      // Seed one tasteful initial burst
      if (!prefersReduced) {
        window.setTimeout(() => explodeAt(sizeRef.current.width * 0.24, sizeRef.current.height * 0.28), 350);
        window.setTimeout(() => explodeAt(sizeRef.current.width * 0.76, sizeRef.current.height * 0.24), 780);
      }

      const render = (now: number) => {
        const { width, height } = sizeRef.current;
        ctx.clearRect(0, 0, width, height);

        // Ambient floating glow embers
        ctx.globalCompositeOperation = 'lighter';
        for (const ember of embersRef.current) {
          ember.y -= prefersReduced ? 0 : ember.vy;
          ember.x += prefersReduced ? 0 : ember.vx + Math.sin(now * 0.001 + ember.phase) * 0.1;
          if (ember.y < -10) {
            ember.y = height + 10;
            ember.x = Math.random() * width;
          }
          const twinkle = 0.6 + 0.4 * Math.sin(now * 0.002 + ember.phase);
          ctx.beginPath();
          ctx.fillStyle = ember.color;
          ctx.globalAlpha = ember.alpha * twinkle * 0.55;
          ctx.arc(ember.x, ember.y, ember.size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Auto launch scheduler
        if (!prefersReduced) {
          const interval = celebrationRef.current
            ? 520
            : intensityRef.current === 'finale'
            ? 780
            : intensityRef.current === 'festive'
            ? 1550
            : 2900;
          if (now - lastLaunchTime > interval) {
            lastLaunchTime = now;
            spawnRocket();
            if (celebrationRef.current || intensityRef.current === 'finale') {
              if (Math.random() > 0.45) spawnRocket();
            }
          }
        }

        // Update rockets
        for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
          const r = rocketsRef.current[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 9) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy *= 0.985;

          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let t = 0; t < r.trail.length; t++) {
            const p = r.trail[t];
            if (t === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.stroke();

          ctx.globalAlpha = 1;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
          ctx.fill();

          if (r.y <= r.targetY || r.vy > -1.2) {
            explodeAt(r.x, r.y, r.color);
            rocketsRef.current.splice(i, 1);
          }
        }

        // Shockwave rings
        for (let i = ringsRef.current.length - 1; i >= 0; i--) {
          const ring = ringsRef.current[i];
          ring.radius += (ring.maxRadius - ring.radius) * 0.08 + 0.8;
          ring.alpha -= 0.018;
          if (ring.alpha <= 0.01) {
            ringsRef.current.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = ring.alpha;
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Glowing explosion particles
        for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const p = particlesRef.current[i];
          p.vx *= p.drag;
          p.vy *= p.drag;
          p.vy += p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.decay;

          if (p.alpha <= 0.015) {
            particlesRef.current.splice(i, 1);
            continue;
          }

          // Outer glow halo
          ctx.globalAlpha = p.alpha * 0.35;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2);
          ctx.fill();

          // Bright spark core
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        frameId = requestAnimationFrame(render);
      };

      frameId = requestAnimationFrame(render);

      return () => {
        window.removeEventListener('resize', resize);
        cancelAnimationFrame(frameId);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    );
  }
);
