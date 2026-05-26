import type { Calculation, Project } from "@/lib/types";

interface Props {
  calc: Calculation;
  project: Project;
}

/**
 * Schematic exploded-view diagram of the cushion plus a numbered step list.
 *
 * For box cushions: top panel, four boxing strips (with the zipper strip
 * highlighted on the back), bottom panel, optional piping ring drawn around
 * the perimeter.
 *
 * For soft-back: front panel and back panel(s), optional gusset shown as a
 * narrow frame around the perimeter.
 */
export function SewingSchema({ calc, project }: Props) {
  const { sewing } = calc;
  const { cushion, manufacturing } = project;
  const isBox = cushion.type !== "soft-back";

  // Render dimensions for the schema. Real cushion proportions scaled to fit.
  const W = cushion.dimensions.width;
  const L =
    cushion.type === "box-square"
      ? cushion.dimensions.width
      : cushion.dimensions.length;
  const T = cushion.dimensions.thickness || 6;

  // Scale so the longer side fits 240 px.
  const longSide = Math.max(L, W);
  const s = 240 / longSide;
  const cushW = W * s;
  const cushL = L * s;
  const thick = isBox ? Math.max(8, Math.min(36, T * s)) : 0;

  // Coordinates for the exploded view.
  const cx = 200; // canvas centre x
  const cy = 200; // canvas centre y
  const gap = 20;
  const topY = cy - thick - gap - cushL;
  const botY = cy + thick + gap;
  const zipperY = cy + cushL / 2 + thick / 2;

  const piping = manufacturing.piping;

  return (
    <div className="card">
      <header className="mb-3 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide">
          Sewing schema
        </h3>
        <span className="text-xs text-ink/60">
          Zipper: {sewing.zipperLocation}
        </span>
      </header>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <svg
          viewBox="0 0 420 460"
          className="max-w-full rounded border border-rule bg-white"
        >
          {/* TOP panel */}
          <g>
            <rect
              x={cx - cushW / 2}
              y={topY}
              width={cushW}
              height={cushL}
              fill="#f1e5d1"
              stroke="#7a6a4d"
            />
            <text x={cx} y={topY - 8} textAnchor="middle" fontSize="11">
              {isBox ? "Top panel" : "Front panel"}
            </text>
            <text x={cx} y={topY + cushL / 2} textAnchor="middle" fontSize="10" fill="#6a5a3d">
              {Math.round(W)} × {Math.round(L)} cm
            </text>
            {piping && (
              <rect
                x={cx - cushW / 2 - 3}
                y={topY - 3}
                width={cushW + 6}
                height={cushL + 6}
                fill="none"
                stroke="#a8763e"
                strokeDasharray="3 2"
              />
            )}
          </g>

          {/* Boxing strip (for box cushions) shown as a flattened ring in the middle */}
          {isBox && manufacturing.boxing && (
            <g>
              <rect
                x={cx - cushW / 2}
                y={cy - thick / 2}
                width={cushW}
                height={thick}
                fill="#d8c7a8"
                stroke="#7a6a4d"
              />
              {/* zipper region drawn on the back */}
              <line
                x1={cx - cushW / 2 + 6}
                y1={cy}
                x2={cx + cushW / 2 - 6}
                y2={cy}
                stroke="#a8763e"
                strokeWidth="1.5"
                strokeDasharray="2 2"
              />
              <text
                x={cx + cushW / 2 + 8}
                y={cy + 3}
                fontSize="9"
                fill="#a8763e"
              >
                zipper
              </text>
              <text
                x={cx}
                y={cy - thick / 2 - 4}
                textAnchor="middle"
                fontSize="10"
              >
                Boxing ring (thickness {Math.round(T)} cm)
              </text>
            </g>
          )}
          {/* Soft-back gusset shown as a thin band */}
          {!isBox && manufacturing.boxing && (cushion.softBackGusset ?? 0) > 0 && (
            <g>
              <rect
                x={cx - cushW / 2}
                y={cy - 6}
                width={cushW}
                height={12}
                fill="#d8c7a8"
                stroke="#7a6a4d"
              />
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                fontSize="10"
              >
                Gusset ({cushion.softBackGusset} cm)
              </text>
            </g>
          )}

          {/* BOTTOM/BACK panel */}
          <g>
            <rect
              x={cx - cushW / 2}
              y={botY}
              width={cushW}
              height={cushL}
              fill="#e7d8be"
              stroke="#7a6a4d"
            />
            {isBox ? (
              <text x={cx} y={botY + cushL + 16} textAnchor="middle" fontSize="11">
                Bottom panel
              </text>
            ) : manufacturing.zipperAllowanceCm > 0 ? (
              <>
                <line
                  x1={cx - cushW / 2}
                  y1={botY + cushL / 2}
                  x2={cx + cushW / 2}
                  y2={botY + cushL / 2}
                  stroke="#a8763e"
                  strokeDasharray="3 2"
                />
                <text x={cx} y={botY + cushL + 16} textAnchor="middle" fontSize="11">
                  Back panel (two halves with zipper)
                </text>
              </>
            ) : (
              <text x={cx} y={botY + cushL + 16} textAnchor="middle" fontSize="11">
                Back panel
              </text>
            )}
            {piping && (
              <rect
                x={cx - cushW / 2 - 3}
                y={botY - 3}
                width={cushW + 6}
                height={cushL + 6}
                fill="none"
                stroke="#a8763e"
                strokeDasharray="3 2"
              />
            )}
          </g>

          {/* Connectors between panels */}
          <line
            x1={cx - cushW / 2}
            y1={topY + cushL}
            x2={cx - cushW / 2}
            y2={cy - thick / 2}
            stroke="#bba98a"
            strokeDasharray="2 2"
          />
          <line
            x1={cx + cushW / 2}
            y1={topY + cushL}
            x2={cx + cushW / 2}
            y2={cy - thick / 2}
            stroke="#bba98a"
            strokeDasharray="2 2"
          />
          {isBox && manufacturing.boxing && (
            <>
              <line
                x1={cx - cushW / 2}
                y1={cy + thick / 2}
                x2={cx - cushW / 2}
                y2={botY}
                stroke="#bba98a"
                strokeDasharray="2 2"
              />
              <line
                x1={cx + cushW / 2}
                y1={cy + thick / 2}
                x2={cx + cushW / 2}
                y2={botY}
                stroke="#bba98a"
                strokeDasharray="2 2"
              />
            </>
          )}

          {/* Zipper indicator for box cushion */}
          {isBox && manufacturing.boxing && manufacturing.zipperAllowanceCm > 0 && (
            <text x={20} y={zipperY} fontSize="9" fill="#a8763e">
              ✻ orange dash = zipper line
            </text>
          )}
          {piping && (
            <text x={20} y={20} fontSize="9" fill="#a8763e">
              ✻ orange outline = piping
            </text>
          )}
        </svg>

        <ol className="space-y-2 text-sm">
          {sewing.steps.map((step) => (
            <li key={step.order} className="flex gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs text-white">
                {step.order}
              </span>
              <div>
                <div className="font-medium">{step.title}</div>
                <div className="text-ink/70">{step.detail}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
