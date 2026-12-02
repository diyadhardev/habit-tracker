"use client";

import { useState } from "react";
import type { DailyTrendPoint } from "../../lib/analytics";

interface TrendAreaChartProps {
  data: DailyTrendPoint[];
  accentHex?: string;
  height?: number;
}

/**
 * Responsive interactive SVG area + line graph (Green + White theme).
 */
export default function TrendAreaChart({
  data,
  accentHex = "#059669",
  height = 220,
}: TrendAreaChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-emerald-700/60">
        No trend data yet
      </div>
    );
  }

  const width = 640;
  const padLeft = 38;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? padLeft + plotW / 2
        : padLeft + (i / (data.length - 1)) * plotW;
    const y = padTop + plotH - (d.rate / 100) * plotH;
    return { x, y, item: d };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    padTop + plotH
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const yTicks = [0, 25, 50, 75, 100];
  const labelStep =
    data.length <= 10 ? 1 : data.length <= 31 ? 5 : Math.ceil(data.length / 7);

  const selected = activeIdx !== null ? points[activeIdx] : null;
  const gradId = `trend-grad-${accentHex.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <div className="w-full">
      <div className="mb-2 flex min-h-[24px] flex-wrap items-center justify-between gap-2 text-xs">
        {selected ? (
          <div className="flex flex-wrap items-center gap-3 text-emerald-950">
            <span className="font-bold text-emerald-700">
              {selected.item.label}
            </span>
            <span>
              Rate: <strong>{selected.item.rate}%</strong>
            </span>
            <span className="text-emerald-800/75">
              {selected.item.completed}/{selected.item.scheduled} done (
              {selected.item.full} full · {selected.item.mini} mini ·{" "}
              {selected.item.shield} shield)
            </span>
          </div>
        ) : (
          <span className="text-emerald-700/65">
            Tap or hover any point to inspect daily details
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[320px] select-none"
          role="img"
          aria-label="Daily habit completion trend graph"
          onMouseLeave={() => setActiveIdx(null)}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentHex} stopOpacity="0.28" />
              <stop offset="100%" stopColor={accentHex} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => {
            const y = padTop + plotH - (tick / 100) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  stroke="#d1fae5"
                  strokeDasharray="3 4"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#047857"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill={`url(#${gradId})`} />

          <path
            d={linePath}
            fill="none"
            stroke={accentHex}
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {selected && (
            <line
              x1={selected.x}
              x2={selected.x}
              y1={padTop}
              y2={padTop + plotH}
              stroke="#6ee7b7"
              strokeDasharray="3 3"
            />
          )}

          {points.map((p, idx) => {
            const isActive = activeIdx === idx;
            const showDot = data.length <= 31 || isActive;
            const hitW = Math.max(8, plotW / data.length);

            return (
              <g key={p.item.dateKey}>
                {showDot && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isActive ? 5.5 : 3.2}
                    fill={isActive ? "#ffffff" : accentHex}
                    stroke={accentHex}
                    strokeWidth={isActive ? 2.5 : 1.5}
                  />
                )}
                <rect
                  x={p.x - hitW / 2}
                  y={padTop}
                  width={hitW}
                  height={plotH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() =>
                    setActiveIdx((prev) => (prev === idx ? null : idx))
                  }
                />
                {(idx % labelStep === 0 || idx === data.length - 1) && (
                  <text
                    x={p.x}
                    y={height - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#047857"
                  >
                    {p.item.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
