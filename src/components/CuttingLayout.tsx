import type { Calculation } from "@/lib/types";

interface Props {
  calc: Calculation;
}

const ROLE_FILL: Record<string, string> = {
  top: "#f1e5d1",
  bottom: "#e7d8be",
  boxing: "#d8c7a8",
  "boxing-zipper": "#c6b48f",
  front: "#f1e5d1",
  back: "#e7d8be",
  "back-zipper": "#c6b48f",
  gusset: "#d8c7a8",
  "piping-strip": "#cfd8d6",
};

const ROLE_STROKE = "#7a6a4d";

/**
 * SVG visualisation of the cutting layout on the chosen roll. The roll runs
 * vertically (length down the page) so it reads like an unrolled bolt of
 * fabric on a cutting table.
 */
export function CuttingLayout({ calc }: Props) {
  const { layout, pieces } = calc;
  const roleByPieceId = new Map(pieces.map((p) => [p.id, p.role] as const));

  // Pixel scale: aim for a max diagram height of ~700px, but ensure we never
  // draw narrower than ~360px wide.
  const targetHeight = 720;
  const scaleY = Math.min(2.5, targetHeight / Math.max(50, layout.usedLengthCm + 20));
  const scaleX = Math.max(scaleY, 360 / layout.rollWidthCm);
  const scale = Math.min(scaleX, scaleY);

  const padding = 30;
  const svgWidth = layout.rollWidthCm * scale + padding * 2;
  const svgHeight = layout.usedLengthCm * scale + padding * 2;

  return (
    <div className="card overflow-x-auto">
      <header className="mb-3 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide">
          Cutting layout
        </h3>
        <span className="text-xs text-ink/60">
          Roll {layout.rollWidthCm} cm wide • {Math.round(layout.usedLengthCm)} cm used
          {layout.recommendedLengthCm > layout.usedLengthCm
            ? ` • buy ${layout.recommendedLengthCm} cm`
            : ""}
        </span>
      </header>

      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        width={svgWidth}
        height={svgHeight}
        className="max-w-full"
        style={{ height: "auto" }}
      >
        <defs>
          <pattern
            id="weave"
            patternUnits="userSpaceOnUse"
            width="6"
            height="6"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke="#e5dccb" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Roll background */}
        <rect
          x={padding}
          y={padding}
          width={layout.rollWidthCm * scale}
          height={layout.usedLengthCm * scale}
          fill="url(#weave)"
          stroke="#bba98a"
          strokeWidth="1"
        />

        {/* Width label */}
        <g fontSize="11" fontFamily="ui-monospace, monospace" fill="#666">
          <text x={padding + (layout.rollWidthCm * scale) / 2} y={padding - 10} textAnchor="middle">
            ← {layout.rollWidthCm} cm roll width →
          </text>
          <text
            x={12}
            y={padding + (layout.usedLengthCm * scale) / 2}
            textAnchor="middle"
            transform={`rotate(-90 12 ${padding + (layout.usedLengthCm * scale) / 2})`}
          >
            {Math.round(layout.usedLengthCm)} cm length used
          </text>
        </g>

        {/* Pieces */}
        {layout.placements.map((p, i) => {
          const role = roleByPieceId.get(p.pieceId) ?? "top";
          const fill = ROLE_FILL[role] ?? "#eee";
          const x = padding + p.x * scale;
          const y = padding + p.y * scale;
          const w = p.w * scale;
          const h = p.h * scale;
          const cx = x + w / 2;
          const cy = y + h / 2;
          const showInside = w > 50 && h > 22;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                fill={fill}
                stroke={ROLE_STROKE}
                strokeWidth="1"
              />
              {p.rotated && (
                <text
                  x={x + 3}
                  y={y + 12}
                  fontSize="9"
                  fill={ROLE_STROKE}
                  fontFamily="ui-monospace, monospace"
                >
                  ↻
                </text>
              )}
              {showInside ? (
                <>
                  <text
                    x={cx}
                    y={cy - 2}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="ui-sans-serif, system-ui"
                    fill="#3a2f1a"
                  >
                    {p.label}
                  </text>
                  <text
                    x={cx}
                    y={cy + 11}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="ui-monospace, monospace"
                    fill="#6a5a3d"
                  >
                    {Math.round(p.w)} × {Math.round(p.h)} cm
                  </text>
                </>
              ) : (
                <text
                  x={cx}
                  y={cy + 3}
                  textAnchor="middle"
                  fontSize="8"
                  fontFamily="ui-monospace, monospace"
                  fill="#3a2f1a"
                >
                  {Math.round(p.w)}×{Math.round(p.h)}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {layout.overflow.length > 0 && (
        <p className="mt-3 rounded border border-red-300 bg-red-50 p-2 text-xs text-red-800">
          These pieces don't fit on the roll width — increase roll width or
          reconsider the design:{" "}
          <span className="font-mono">{layout.overflow.join(", ")}</span>
        </p>
      )}
    </div>
  );
}
