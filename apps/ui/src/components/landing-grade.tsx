import { useEffect, useRef } from "react";

/** Decorative Lift/Gamma/Gain wheels that mirror the editor ColorWheel look. */
export function LandingGradePanel() {
  return (
    <div className="border border-[var(--landing-frost)]/12 bg-[var(--landing-bay)] p-4 md:p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-[family-name:var(--font-display)] text-sm text-[var(--landing-frost)]">
          Color wheels
        </p>
        <p className="text-[11px] text-[var(--landing-steel)]">Lift · Gamma · Gain</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <MockWheel label="Lift" angle={210} distance={0.35} />
        <MockWheel label="Gamma" angle={40} distance={0.22} />
        <MockWheel label="Gain" angle={320} distance={0.4} />
      </div>
      <div className="mt-5">
        <p className="mb-2 font-[family-name:var(--font-display)] text-[11px] text-[var(--landing-steel)]">
          Curves · RGB
        </p>
        <MockCurves />
      </div>
    </div>
  );
}

function MockWheel({ label, angle, distance }: { label: string; angle: number; distance: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = 96;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 3;
    const imageData = ctx.createImageData(size * dpr, size * dpr);
    const data = imageData.data;

    for (let y = 0; y < size * dpr; y++) {
      for (let x = 0; x < size * dpr; x++) {
        const px = x / dpr - cx;
        const py = y / dpr - cy;
        const dist = Math.sqrt(px * px + py * py);
        if (dist > r) continue;
        const h = ((Math.atan2(py, px) + Math.PI) / (2 * Math.PI)) * 360;
        const s = Math.min(dist / r, 1) * 100;
        const [rr, gg, bb] = hslToRgb(h, s, 50);
        const idx = (y * size * dpr + x) * 4;
        data[idx] = rr;
        data[idx + 1] = gg;
        data[idx + 2] = bb;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(215,226,234,0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();

    const rad = (angle * Math.PI) / 180;
    const ox = cx + Math.cos(rad) * distance * r;
    const oy = cy + Math.sin(rad) * distance * r;
    ctx.beginPath();
    ctx.arc(ox, oy, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#d7e2ea";
    ctx.fill();
    ctx.strokeStyle = "#07090c";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }, [angle, distance]);

  return (
    <div className="flex flex-col items-center gap-2">
      <canvas ref={canvasRef} style={{ width: size, height: size }} className="rounded-full" />
      <span className="font-[family-name:var(--font-display)] text-[11px] text-[var(--landing-steel)]">
        {label}
      </span>
      <div className="h-1 w-full max-w-[96px] overflow-hidden bg-[var(--landing-ink)]">
        <div className="h-full w-[55%] bg-[var(--landing-frost)]/40" />
      </div>
    </div>
  );
}

function MockCurves() {
  return (
    <svg viewBox="0 0 280 160" className="h-40 w-full bg-[var(--landing-ink)]" aria-hidden="true">
      {[0.25, 0.5, 0.75].map((t) => (
        <g key={t}>
          <line
            x1={280 * t}
            y1="0"
            x2={280 * t}
            y2="160"
            stroke="var(--landing-frost)"
            strokeOpacity="0.08"
          />
          <line
            x1="0"
            y1={160 * t}
            x2="280"
            y2={160 * t}
            stroke="var(--landing-frost)"
            strokeOpacity="0.08"
          />
        </g>
      ))}
      <path
        d="M0 150 C 70 150, 90 110, 140 80 S 220 20, 280 10"
        fill="none"
        stroke="#d7e2ea"
        strokeWidth="1.5"
      />
      <path
        d="M0 150 C 60 140, 100 100, 150 90 S 230 40, 280 30"
        fill="none"
        stroke="#ff5a45"
        strokeWidth="1.2"
        opacity="0.7"
      />
      <path
        d="M0 150 C 80 145, 110 95, 160 70 S 240 25, 280 18"
        fill="none"
        stroke="#5ec8d8"
        strokeWidth="1.2"
        opacity="0.7"
      />
      <path
        d="M0 150 C 75 148, 105 105, 155 85 S 235 35, 280 22"
        fill="none"
        stroke="#7dcea0"
        strokeWidth="1.2"
        opacity="0.7"
      />
      {[
        [0, 150],
        [140, 80],
        [280, 10],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.5" fill="#d7e2ea" stroke="#07090c" strokeWidth="1" />
      ))}
    </svg>
  );
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
}
