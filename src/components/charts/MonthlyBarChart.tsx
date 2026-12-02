"use client";

import { useState } from "react";
import type { MonthlyTrendPoint } from "../../lib/analytics";

interface MonthlyBarChartProps {
  data: MonthlyTrendPoint[];
  accentHex?: string;
  height?: number;
}

/**
 * Interactive SVG stacked bar chart by month (Green + White theme).
 */
export default function MonthlyBarChart({
  data,
  accentHex = "#059669",
  height = 230,
}: MonthlyBarChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-emerald-700/60">
        No monthly history yet
      </div>
    );
  }

  const width = 640;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 24;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(
    5,
    ...data.map((d) => d.full + d.mini + d.shield)
  );
  const roundedMax = Math.ceil(maxVal / 5) * 5;
  const yTicks = [0, Math.round(roundedMax / 2), roundedMax];

  const slotW = plotW / data.length;
  const barW = Math.min(44, Math.max(16, slotW * 0.56));
  const selected = activeIdx !== null ? data[activeIdx] : null;

  return (
    <div className="w-full">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        {selected ? (
          <div className="flex flex-wrap items-center gap-3 text-emerald-950">
            <span className="font-bold text-emerald-700">{selected.label}</span>
            <span>
              <strong>{selected.completed}</strong> wins ({selected.rate}%)
            </span>
            <span className="text-emerald-800/75">
              {selected.full} full · {selected.mini} mini · {selected.shield}{" "}
              shield
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-emerald-800/75">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: accentHex }}
              />
              Full Win
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
              Mini Win
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-teal-500" />
              Shield
            </span>
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[320px] select-none"
          role="img"
          aria-label="Monthly habit wins bar chart"
          onMouseLeave={() => setActiveIdx(null)}
        >
          {yTicks.map((tick) => {
            const y = padTop + plotH - (tick / roundedMax) * plotH;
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
                  {tick}
                </text>
              </g>
            );
          })}

          {data.map((item, idx) => {
            const cx = padLeft + slotW * idx + slotW / 2;
            const x = cx - barW / 2;
            const total = item.full + item.mini + item.shield;
            const fullH = (item.full / roundedMax) * plotH;
            const miniH = (item.mini / roundedMax) * plotH;
            const shieldH = (item.shield / roundedMax) * plotH;

            const baseY = padTop + plotH;
            const yFull = baseY - fullH;
            const yMini = yFull - miniH;
            const yShield = yMini - shieldH;
            const isActive = activeIdx === idx;

            return (
              <g
                key={item.monthKey}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() =>
                  setActiveIdx((prev) => (prev === idx ? null : idx))
                }
              >
                {isActive && (
                  <rect
                    x={cx - slotW * 0.44}
                    y={padTop - 4}
                    width={slotW * 0.88}
                    height={plotH + 8}
                    rx={8}
                    fill="#ecfdf5"
                  />
                )}

                {fullH > 0 && (
                  <rect
                    x={x}
                    y={yFull}
                    width={barW}
                    height={fullH}
                    rx={miniH === 0 && shieldH === 0 ? 5 : 2}
                    fill={accentHex}
                    opacity={isActive || activeIdx === null ? 0.95 : 0.5}
                  />
                )}

                {miniH > 0 && (
                  <rect
                    x={x}
                    y={yMini}
                    width={barW}
                    height={miniH}
                    rx={shieldH === 0 ? 5 : 2}
                    fill="#f59e0b"
                    opacity={isActive || activeIdx === null ? 0.9 : 0.5}
                  />
                )}

                {shieldH > 0 && (
                  <rect
                    x={x}
                    y={yShield}
                    width={barW}
                    height={shieldH}
                    rx={4}
                    fill="#14b8a6"
                    opacity={isActive || activeIdx === null ? 0.9 : 0.5}
                  />
                )}

                {total > 0 && (
                  <text
                    x={cx}
                    y={Math.max(12, yShield - 6)}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill={isActive ? "#064e3b" : "#047857"}
                  >
                    {item.rate}%
                  </text>
                )}

                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={isActive ? "700" : "500"}
                  fill={isActive ? "#064e3b" : "#047857"}
                >
                  {item.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
