// 🎄 FestiveLayer — єдиний canvas-шар снігу + гірлянда + завіса снігу внизу.
// Правило 9.9: жодних DOM-анімацій і жодного React-рендеру на кадр —
// фізика в rAF, скрол-жест ставить паузу, prefers-reduced-motion вимикає все.

import { useEffect, useRef } from 'react';

let currentBurst: ((x: number, y: number) => void) | null = null;

// Імперативний запуск конфетті з останнього змонтованого шару (пасхалка)
export function burstFestiveConfetti(x: number, y: number) {
  currentBurst?.(x, y);
}

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
}

const SPARK_COLORS = ['rgb(178,55,55)', 'rgb(47,107,69)', 'rgb(201,162,39)', 'rgb(255,255,255)'];
const BULB_COLORS = ['#B23737', '#2F6B45', '#C9A227', '#FFFFFF'];

export default function FestiveLayer({ heavy = false }: { heavy?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawn = (anywhere: boolean): Flake => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -8,
      r: 0.8 + Math.random() * (heavy ? 2.6 : 2),
      vy: 0.35 + Math.random() * (heavy ? 1.5 : 0.9),
      drift: (Math.random() - 0.5) * 0.4,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.55,
    });

    const target = Math.min(heavy ? 130 : 70, Math.round((w * h) / (heavy ? 9000 : 18000)));
    const flakes: Flake[] = Array.from({ length: target }, () => spawn(true));
    const sparks: Spark[] = [];

    const burst = (bx: number, by: number) => {
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.2 + Math.random() * 3.4;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 1.4,
          life: 1,
          size: 8 + Math.random() * 10,
          color: SPARK_COLORS[(Math.random() * SPARK_COLORS.length) | 0],
        });
      }
    };
    currentBurst = burst;

    let px = -9999;
    let py = -9999;
    const onPointerMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Пауза фізики на час скрол-жесту (той самий урок з 9.9)
    let paused = false;
    let pauseTimer: number | undefined;
    const onScroll = () => {
      paused = true;
      window.clearTimeout(pauseTimer);
      pauseTimer = window.setTimeout(() => {
        paused = false;
      }, 220);
    };
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });

    let raf = 0;
    let t0 = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (paused) return;
      const dt = Math.min((now - t0) / 16.7, 3);
      t0 = now;
      const wind = Math.sin(now * 0.00035) * 0.9 + Math.sin(now * 0.0011) * 0.35;

      ctx.clearRect(0, 0, w, h);

      for (const f of flakes) {
        f.phase += 0.012 * dt;
        f.y += f.vy * dt;
        f.x += (wind * (f.r / 2) + f.drift + Math.sin(f.phase) * 0.35) * dt;

        // легке відтікання від курсора — «інтерактивний сніг» без main-thread вартості
        const dx = f.x - px;
        const dy = f.y - py;
        if (dx * dx + dy * dy < 14400) {
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          f.x += (dx / d) * (120 - d) * 0.02 * dt;
          f.y += (dy / d) * (120 - d) * 0.012 * dt;
        }

        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        if (f.x > w + 14) f.x = -14;
        else if (f.x < -14) f.x = w + 14;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.alpha})`;
        ctx.fill();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= 0.014 * dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        s.vy += 0.05 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = Math.max(s.life, 0);
        ctx.fillStyle = s.color;
        ctx.font = `${s.size}px serif`;
        ctx.fillText('✦', s.x, s.y);
        ctx.globalAlpha = 1;
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.clearTimeout(pauseTimer);
      if (currentBurst === burst) currentBurst = null;
    };
  }, [heavy]);

  return (
    <div className="fixed inset-0 z-[10000] pointer-events-none select-none" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0" />
      {!heavy && <FestGarland />}
      <div className="fest-drift absolute bottom-0 left-0 right-0 h-7" />
    </div>
  );
}

function FestGarland() {
  const bulbs = Array.from({ length: 18 });
  return (
    <div className="absolute top-0 left-0 right-0">
      {/* дріт */}
      <div className="absolute top-[3px] left-0 right-0 h-px" style={{ background: 'rgba(47,107,69,0.55)' }} />
      <div className="relative flex justify-around px-4">
        {bulbs.map((_, i) => {
          const c = BULB_COLORS[i % BULB_COLORS.length];
          return (
            <span
              key={i}
              className="fest-bulb"
              style={{
                background: c,
                boxShadow: `0 0 6px ${c}`,
                animationDelay: `${(i % 6) * 0.26}s`,
                marginTop: i % 2 ? 3 : 0,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
