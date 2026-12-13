import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface SparkleCanvasHandle {
  burstAtRatio: (xRatio: number, yRatio: number, colorHex: string, count?: number) => void;
  trailAtClient: (clientX: number, clientY: number, colorHex: string) => void;
  celebrateVictory: () => void;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: 'star' | 'circle' | 'spark';
}

const MAX_PARTICLES = 180;
const CELEBRATION_COLORS = ['#FF595E', '#FFCA3A', '#8AC926', '#2EC4B6', '#1982C4', '#A78BFA', '#FF70A6'];

export const SparkleCanvas = forwardRef<SparkleCanvasHandle>(function SparkleCanvas(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const poolRef = useRef<Particle[]>([]);
  const cursorRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const reducedMotionRef = useRef(false);

  // Initialize pooled particles once
  if (poolRef.current.length === 0) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      poolRef.current.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 6,
        life: 0,
        maxLife: 0.7,
        color: '#FFCA3A',
        rotation: 0,
        vRot: 0,
        shape: 'star',
      });
    }
  }

  const spawnParticle = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    maxLife: number,
    color: string,
    shape: 'star' | 'circle' | 'spark'
  ) => {
    if (reducedMotionRef.current) return;
    const pool = poolRef.current;
    const idx = cursorRef.current;
    cursorRef.current = (idx + 1) % MAX_PARTICLES;
    const p = pool[idx];
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.color = color;
    p.rotation = Math.random() * Math.PI * 2;
    p.vRot = (Math.random() - 0.5) * 7;
    p.shape = shape;
  };

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const rawDt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      const dt = Math.min(rawDt, 0.05);

      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      let anyActive = false;
      const pool = poolRef.current;

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = pool[i];
        if (!p.active) continue;

        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }

        anyActive = true;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 175 * dt; // soft gravity
        p.vx *= 0.985;
        p.rotation += p.vRot * dt;

        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'spark') {
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0, 0, s, 0);
          ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
        } else {
          // 5-point star
          const outer = p.size;
          const inner = p.size * 0.45;
          ctx.beginPath();
          for (let j = 0; j < 10; j++) {
            const rad = j % 2 === 0 ? outer : inner;
            const ang = (j * Math.PI) / 5 - Math.PI / 2;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad;
            if (j === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      if (anyActive) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    return () => {
      ro?.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, []);

  useImperativeHandle(ref, () => ({
    burstAtRatio(xRatio: number, yRatio: number, colorHex: string, count = 28) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const cx = xRatio * w;
      const cy = yRatio * h;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 75 + Math.random() * 170;
        const color = i % 3 === 0 ? '#FFCA3A' : i % 4 === 0 ? '#FFFFFF' : colorHex;
        const shape = i % 3 === 0 ? 'star' : i % 3 === 1 ? 'spark' : 'circle';
        spawnParticle(
          cx,
          cy,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 45,
          5 + Math.random() * 6,
          0.55 + Math.random() * 0.45,
          color,
          shape
        );
      }
      ensureLoop();
    },

    trailAtClient(clientX: number, clientY: number, colorHex: string) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      for (let i = 0; i < 2; i++) {
        const color = i === 0 ? colorHex : '#FDE047';
        spawnParticle(
          x + (Math.random() - 0.5) * 8,
          y + (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 55,
          -20 - Math.random() * 45,
          4 + Math.random() * 4.5,
          0.35 + Math.random() * 0.28,
          color,
          i === 0 ? 'spark' : 'star'
        );
      }
      ensureLoop();
    },

    celebrateVictory() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      const spots = [
        [0.25, 0.3],
        [0.75, 0.3],
        [0.5, 0.45],
        [0.32, 0.65],
        [0.68, 0.65],
      ];
      spots.forEach(([xr, yr]) => {
        for (let i = 0; i < 22; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 90 + Math.random() * 210;
          const color = CELEBRATION_COLORS[i % CELEBRATION_COLORS.length];
          spawnParticle(
            xr * w,
            yr * h,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed - 70,
            6 + Math.random() * 6,
            0.75 + Math.random() * 0.55,
            color,
            i % 2 === 0 ? 'star' : 'spark'
          );
        }
      });
      ensureLoop();
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-20"
    />
  );
});
