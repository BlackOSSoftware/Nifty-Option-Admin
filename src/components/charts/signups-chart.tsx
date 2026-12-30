"use client";

import { useState } from "react";

type Datum = { label: string; count: number };

export function SignupsChart({ data }: { data: Datum[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.count), 1);
  const W = 720;
  const H = 240;
  const padX = 36;
  const padTop = 24;
  const padBottom = 36;
  const innerW = W - padX * 2;
  const innerH = H - padTop - padBottom;
  const slot = innerW / data.length;
  const barW = Math.min(56, slot * 0.55);

  return (
    <div className="relative w-full overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="New signups bar chart" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="signupGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="signupGradHover" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary-hover)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--primary-hover)" stopOpacity="0.5" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padTop + innerH * (1 - t);
          return (
            <g key={t}>
              <line x1={padX} x2={W - padX} y1={y} y2={y} stroke="var(--border)" strokeOpacity="0.5" strokeDasharray="3 5" />
              <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="10" fill="var(--muted)">
                {Math.round(max * t)}
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const h = (d.count / max) * innerH;
          const x = padX + slot * i + (slot - barW) / 2;
          const y = padTop + innerH - h;
          const isHover = hovered === i;
          return (
            <g
              key={d.label}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer"
            >
              <rect x={padX + slot * i} y={padTop} width={slot} height={innerH} fill="transparent" />
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(h, d.count > 0 ? 3 : 0)}
                rx={7}
                fill={isHover ? "url(#signupGradHover)" : "url(#signupGrad)"}
                style={{ transition: "y 0.3s ease, height 0.3s ease, fill 0.2s ease" }}
              />
              {isHover && (
                <text x={x + barW / 2} y={y - 8} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--foreground)">
                  {d.count} signup{d.count === 1 ? "" : "s"}
                </text>
              )}
              <text x={x + barW / 2} y={H - 12} textAnchor="middle" fontSize="11" fill="var(--muted)">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered !== null && (
        <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs shadow-lg">
          <span className="font-semibold">{data[hovered].label}</span>
          <span className="mx-2 text-muted">·</span>
          <span className="text-primary">{data[hovered].count} signup{data[hovered].count === 1 ? "" : "s"}</span>
        </div>
      )}
    </div>
  );
}
