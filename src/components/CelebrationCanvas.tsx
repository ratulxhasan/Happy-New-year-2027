import React, { useEffect, useRef } from 'react';

interface CelebrationCanvasProps {
  active: boolean;
  mode?: 'ambient' | 'celebration' | 'grand';
  burstTrigger?: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  hue: string;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  color: string;
  twinkle: boolean;
}

interface AmbientEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  color: string;
}

const FIREWORK_PALETTES = [
  ['#FBBF24', '#FDE68A', '#FFFBEB'], // Champagne gold
  ['#FB7185', '#FDA4AF', '#FFE4E6'], // Warm rose
  ['#F59E0B', '#FCD34D', '#FEF3C7'], // Amber sparkler
  ['#E11D48', '#F43F5E', '#FDE047'], // Crimson & gold
  ['#FDE68A', '#F9A8D4', '#FFFFFF'], // Ivory & blush
];

export const CelebrationCanvas: React.FC<CelebrationCanvasProps> = ({
  active,
  mode = 'ambient',
  burstTrigger = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef(mode);
  const spawnBurstRef = useRef<((count: number) => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (burstTrigger > 0 && spawnBurstRef.current) {
      spawnBurstRef.current(5);
    }
  }, [burstTrigger]);

  useEffect(() => {
    if (!active) return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const embers: AmbientEmber[] = [];

    const createEmber = (randomY = false): AmbientEmber => ({
      x: Math.random() * canvas.width,
      y: randomY ? Math.random() * canvas.height : canvas.height + 10,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(0.3 + Math.random() * 0.65),
      radius: 1.2 + Math.random() * 1.8,
      alpha: 0.2 + Math.random() * 0.45,
      decay: 0.0014 + Math.random() * 0.0016,
      color: Math.random() > 0.5 ? '#FDE68A' : '#FDA4AF',
    });

    for (let i = 0; i < 18; i++) {
      embers.push(createEmber(true));
    }

    const launchRocket = (customX?: number) => {
      const palette =
        FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const startX =
        customX ?? canvas.width * (0.14 + Math.random() * 0.72);
      const startY = canvas.height + 8;
      const targetY = canvas.height * (0.14 + Math.random() * 0.34);
      const travelDist = startY - targetY;
      // Launch velocity scaled so rocket arcs cleanly to targetY
      const vy = -(Math.sqrt(2 * 0.16 * travelDist) + Math.random() * 0.6);

      rockets.push({
        x: startX,
        y: startY,
        vx: (Math.random() - 0.5) * 1.6,
        vy,
        targetY,
        hue: palette[0],
        trail: [],
      });
    };

    const explodeRocket = (rx: number, ry: number) => {
      const palette =
        FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const isGrand = modeRef.current !== 'ambient';
      const sparkCount = isGrand ? 58 + Math.floor(Math.random() * 26) : 42 + Math.floor(Math.random() * 18);
      const maxSpeed = isGrand ? 5.8 : 4.6;

      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.15;
        const speed = (0.35 + Math.random() * 0.65) * maxSpeed;
        const color = palette[Math.floor(Math.random() * palette.length)];

        sparks.push({
          x: rx,
          y: ry,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.3 + Math.random() * 1.8,
          alpha: 0.92,
          decay: 0.011 + Math.random() * 0.011,
          color,
          twinkle: Math.random() > 0.45,
        });
      }

      // Inner warm core cluster
      for (let i = 0; i < 14; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.8;
        sparks.push({
          x: rx,
          y: ry,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.1 + Math.random() * 1.1,
          alpha: 0.95,
          decay: 0.018 + Math.random() * 0.012,
          color: '#FFFBEB',
          twinkle: true,
        });
      }
    };

    spawnBurstRef.current = (count: number) => {
      for (let i = 0; i < count; i++) {
        window.setTimeout(() => {
          if (canvasRef.current) {
            launchRocket();
          }
        }, i * 160);
      }
    };

    // Initial welcoming salvo
    launchRocket(canvas.width * 0.28);
    window.setTimeout(() => launchRocket(canvas.width * 0.72), 320);

    let lastLaunch = performance.now();

    const tick = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Launch cadence based on current mode
      const interval =
        modeRef.current === 'grand'
          ? 680
          : modeRef.current === 'celebration'
          ? 1100
          : 2100;

      if (now - lastLaunch > interval) {
        launchRocket();
        if (modeRef.current === 'grand' && Math.random() > 0.45) {
          launchRocket();
        }
        lastLaunch = now;
      }

      // Ambient floating embers
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.x += e.vx;
        e.y += e.vy;
        e.alpha -= e.decay;
        if (e.alpha <= 0 || e.y < -12) {
          embers[i] = createEmber(false);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, e.alpha);
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Update & draw ascending rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.16; // gentle gravity

        // Draw rocket trail
        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.save();
          ctx.globalAlpha = ratio * 0.55;
          ctx.fillStyle = r.hue;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.5 * ratio, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Rocket head
        ctx.save();
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#FFFBEB';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.vy >= -0.6 || r.y <= r.targetY) {
          explodeRocket(r.x, r.y);
          rockets.splice(i, 1);
        }
      }

      // Update & draw burst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= 0.972; // air drag
        s.vy *= 0.972;
        s.vy += 0.048; // gravity droop
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle ? 0.65 + Math.random() * 0.35 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha * flicker);
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => {
      spawnBurstRef.current = null;
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none"
    />
  );
};
