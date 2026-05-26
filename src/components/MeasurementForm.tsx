import { useProjectStore } from "@/store/useProjectStore";
import type { CushionType } from "@/lib/types";
import { NumberInput } from "./NumberInput";

const TYPES: { value: CushionType; label: string; help: string }[] = [
  { value: "box-rect", label: "Box — rectangular", help: "Foam seat or back, L × W × thickness" },
  { value: "box-square", label: "Box — square", help: "Same as above but L = W" },
  { value: "soft-back", label: "Soft back / pillow", help: "Two flat panels, optional gusset" },
];

export function MeasurementForm() {
  const { project, patchCushion, patchDimensions } = useProjectStore();
  const c = project.cushion;
  const isSquare = c.type === "box-square";
  const isSoft = c.type === "soft-back";

  return (
    <section className="card space-y-4">
      <header className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide">
          Cushion
        </h2>
        <span className="pill">{c.type}</span>
      </header>

      <label className="block">
        <span className="field-label">Project name</span>
        <input
          className="field-input mt-1"
          value={c.name}
          onChange={(e) => patchCushion({ name: e.target.value })}
        />
      </label>

      <div>
        <span className="field-label">Cushion type</span>
        <div className="mt-1 grid grid-cols-1 gap-2 md:grid-cols-3">
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => patchCushion({ type: t.value })}
              className={`rounded border px-3 py-2 text-left text-sm transition ${
                c.type === t.value
                  ? "border-ink bg-ink text-white"
                  : "border-rule bg-white hover:bg-canvas"
              }`}
            >
              <div className="font-medium">{t.label}</div>
              <div
                className={`text-xs ${c.type === t.value ? "text-white/70" : "text-ink/60"}`}
              >
                {t.help}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {!isSquare && (
          <NumberInput
            label="Length"
            suffix="cm"
            value={c.dimensions.length}
            onChange={(n) => patchDimensions({ length: n })}
            min={1}
          />
        )}
        <NumberInput
          label={isSquare ? "Side" : "Width"}
          suffix="cm"
          value={c.dimensions.width}
          onChange={(n) =>
            patchDimensions(isSquare ? { width: n, length: n } : { width: n })
          }
          min={1}
        />
        {!isSoft && (
          <NumberInput
            label="Thickness"
            suffix="cm"
            value={c.dimensions.thickness}
            onChange={(n) => patchDimensions({ thickness: n })}
            min={1}
          />
        )}
        <NumberInput
          label="Quantity"
          value={c.quantity}
          onChange={(n) => patchCushion({ quantity: Math.max(1, Math.round(n)) })}
          min={1}
        />
        {isSoft && (
          <NumberInput
            label="Gusset"
            suffix="cm"
            value={c.softBackGusset ?? 0}
            onChange={(n) => patchCushion({ softBackGusset: Math.max(0, n) })}
            min={0}
          />
        )}
      </div>
    </section>
  );
}
