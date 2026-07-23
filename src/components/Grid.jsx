import { useState } from "react";

const ARENA_SIZE_M = 30;
const SVG_SIZE = 300;
const GRID_COUNT = 5;

export default function Grid({
  telemetry,
  trail = [],
  onClearTrail,
  recordedPath = [],
}) {
  const arenaSize = telemetry?.arena_size_m ?? ARENA_SIZE_M;
  const scale = SVG_SIZE / arenaSize;

  const xM = telemetry?.arena_x_m;
  const yM = telemetry?.arena_y_m;
  const headingDeg =
    telemetry?.heading_deg ??
    telemetry?.heading ??
    telemetry?.compass_hdg ??
    telemetry?.cog_deg ??
    0;
  const MARKER_HEADING_OFFSET_DEG = 0;
  const markerDeg = headingDeg + MARKER_HEADING_OFFSET_DEG;

  const insideArena = telemetry?.inside_arena ?? false;

  const hasPosition =
    typeof xM === "number" &&
    typeof yM === "number" &&
    !Number.isNaN(xM) &&
    !Number.isNaN(yM);

  const markerX = hasPosition ? clamp(xM, 0, arenaSize) * scale : null;
  const markerY = hasPosition
    ? SVG_SIZE - clamp(yM, 0, arenaSize) * scale
    : null;

  const trailPoints = trail
    .filter(
      (point) =>
        typeof point.x_m === "number" &&
        typeof point.y_m === "number" &&
        Number.isFinite(point.x_m) &&
        Number.isFinite(point.y_m),
    )
    .map((point) => {
      const px = clamp(point.x_m, 0, arenaSize) * scale;
      const py = SVG_SIZE - clamp(point.y_m, 0, arenaSize) * scale;

      return `${px},${py}`;
    })
    .join(" ");

  const recordedPathPoints = recordedPath
    .filter(
      (point) =>
        typeof point.x_m === "number" &&
        typeof point.y_m === "number" &&
        Number.isFinite(point.x_m) &&
        Number.isFinite(point.y_m),
    )
    .map((point) => {
      const px = clamp(point.x_m, 0, arenaSize) * scale;
      const py = SVG_SIZE - clamp(point.y_m, 0, arenaSize) * scale;

      return `${px}, ${py}`;
    })
    .join(" ");

  return (
    <div className="bg-slate-100 border-4 border-teal-700 rounded-2xl shadow-lg shadow-black/20 p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-extrabold text-gray-800 tracking-tight">
            Trajectory Graph Mapping
          </h2>
        </div>

        <div
          className={`px-4 py-1.5 rounded-full text-xs tracking-widest font-bold shadow-sm ${
            insideArena
              ? "bg-teal-700 text-white"
              : "bg-yellow-400 text-teal-900"
          }`}
        >
          {insideArena ? "IN ARENA" : "OUT / NO GPS"}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 border border-gray-300 bg-white">
          <svg
            viewBox={`-30 -30 ${SVG_SIZE + 45} ${SVG_SIZE + 45}`}
            className="w-full aspect-square rounded-lg bg-white"
          >
            <rect
              x="0"
              y="0"
              width={SVG_SIZE}
              height={SVG_SIZE}
              fill="white"
              stroke="#0f766e"
              strokeWidth="2"
            />

            {createGridLines(arenaSize, scale).map((line) => (
              <line
                key={line.key}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke="#d1d5db"
                strokeWidth="1"
              />
            ))}

            {createColumnLabels().map((item) => (
              <text
                key={item.label}
                x={item.x}
                y={item.y}
                fontSize="14"
                fill="oklch(43.7% 0.078 188.216)"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {item.label}
              </text>
            ))}

            {createRowLabels().map((item) => (
              <text
                key={item.label}
                x={item.x}
                y={item.y}
                fontSize="14"
                fill="oklch(43.7% 0.078 188.216)"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {item.label}
              </text>
            ))}

            <text
              x={SVG_SIZE / 2}
              y="18"
              fontSize="11"
              fontWeight="700"
              fill="#0f766e"
              textAnchor="middle"
            >
              NORTH
            </text>

            {trailPoints && (
              <polyline
                points={trailPoints}
                fill="none"
                stroke="#0f766e"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.75"
              />
            )}

            {recordedPath.map((point, index) => {
              if (
                typeof point.x_m !== "number" ||
                typeof point.y_m !== "number" ||
                !Number.isFinite(point.x_m) ||
                !Number.isFinite(point.y_m)
              ) {
                return null;
              }

              const px = clamp(point.x_m, 0, arenaSize) * scale;
              const py = SVG_SIZE - clamp(point.y_m, 0, arenaSize) * scale;
              const wpNumber = point.seq ?? index + 1;

              return (
                <g key={`${point.ts_ms}-${index}`}>
                  <circle
                    cx={px}
                    cy={py}
                    r="7"
                    fill="#fcc800"
                    stroke="white"
                    strokeWidth="2"
                  />

                  <text
                    x={px}
                    y={py + 0.5}
                    fontSize="7"
                    fontWeight="800"
                    fill="white"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {wpNumber}
                  </text>
                </g>
              );
            })}

            {hasPosition && (
              <>
                <polygon
                  points="0,-12 8,10 0,5 -8,10"
                  fill="#0f766e"
                  stroke="#0f766e"
                  strokeWidth="1"
                  transform={`translate(${markerX}, ${markerY}) rotate(${markerDeg})`}
                />
              </>
            )}
          </svg>
        </div>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1">
            <button
              type="button"
              onClick={onClearTrail}
              className="px-2 py-3 rounded-lg border text-xs tracking-widest uppercase font-bold bg-white text-gray-600 border-gray-200 hover:bg-gray-50 shadow-sm"
            >
              CLEAR TRAIL
            </button>
          </div>
          <InfoCard
            title="Arena"
            value={`${arenaSize} × ${arenaSize}`}
            unit="m"
          />
          <InfoCard title="X Position" value={formatValue(xM)} unit="m" />
          <InfoCard title="Y Position" value={formatValue(yM)} unit="m" />
          <InfoCard
            title="Grid Cell"
            value={getGridCell(xM, yM, arenaSize)}
            unit=""
          />
        </div>
      </div>
    </div>
  );
}

function InfoCard({ title, value, unit }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-md shadow-black/10 py-3 px-4 flex items-center justify-between">
      <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">{title}</p>

      <div className="flex items-baseline gap-1">
        <span className="text-xl font-black text-teal-800">{value}</span>
        {unit && <span className="text-sm font-bold text-teal-800">{unit}</span>}
      </div>
    </div>
  );
}

function createGridLines(arenaSize, scale) {
  const lines = [];
  const cellSizeM = arenaSize / GRID_COUNT;

  for (let i = 0; i <= GRID_COUNT; i++) {
    const pos = i * cellSizeM * scale;

    lines.push({
      key: `v-${i}`,
      x1: pos,
      y1: 0,
      x2: pos,
      y2: SVG_SIZE,
    });

    lines.push({
      key: `h-${i}`,
      x1: 0,
      y1: pos,
      x2: SVG_SIZE,
      y2: pos,
    });
  }

  return lines;
}

function createColumnLabels() {
  return ["A", "B", "C", "D", "E"].map((label, index) => {
    const cellWidth = SVG_SIZE / GRID_COUNT;
    return {
      label,
      x: cellWidth * index + cellWidth / 2,
      y: -10,
    };
  });
}

function createRowLabels() {
  return ["5", "4", "3", "2", "1"].map((label, index) => {
    const cellHeight = SVG_SIZE / GRID_COUNT;
    return {
      label,
      x: -12,
      y: cellHeight * index + cellHeight / 2,
    };
  });
}

function getGridCell(xM, yM, arenaSize) {
  if (
    xM === null ||
    xM === undefined ||
    yM === null ||
    yM === undefined ||
    Number.isNaN(xM) ||
    Number.isNaN(yM)
  ) {
    return "-";
  }

  const cellSize = arenaSize / GRID_COUNT;

  const colIndex = Math.min(
    GRID_COUNT - 1,
    Math.max(0, Math.floor(xM / cellSize)),
  );

  const rowIndex = Math.min(
    GRID_COUNT - 1,
    Math.max(0, Math.floor(yM / cellSize)),
  );

  const colLabel = ["A", "B", "C", "D", "E"][colIndex];
  const rowLabel = rowIndex + 1;

  return `${colLabel}${rowLabel}`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function formatValue(value) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "-";
  }

  if (typeof value === "number") {
    return value.toFixed(2);
  }

  return value;
}
