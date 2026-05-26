import { useProjectStore } from "@/store/useProjectStore";
import { NumberInput } from "./NumberInput";

export function ManufacturingPanel() {
  const { project, patchManufacturing } = useProjectStore();
  const m = project.manufacturing;
  const isBox = project.cushion.type !== "soft-back";

  return (
    <section className="card space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wide">
        Manufacturing
      </h2>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <NumberInput
          label="Seam allowance"
          suffix="cm"
          value={m.seamAllowanceCm}
          onChange={(n) => patchManufacturing({ seamAllowanceCm: Math.max(0, n) })}
          step={0.5}
          min={0}
        />
        <NumberInput
          label="Zipper extra"
          suffix="cm"
          value={m.zipperAllowanceCm}
          onChange={(n) => patchManufacturing({ zipperAllowanceCm: Math.max(0, n) })}
          min={0}
        />
        <NumberInput
          label="Piping strip width"
          suffix="cm"
          value={m.pipingStripWidthCm}
          onChange={(n) => patchManufacturing({ pipingStripWidthCm: Math.max(2, n) })}
          step={0.5}
          min={2}
        />
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={m.piping}
            onChange={(e) => patchManufacturing({ piping: e.target.checked })}
            className="h-4 w-4 accent-ink"
          />
          Piping around perimeter
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={m.boxing}
            onChange={(e) => patchManufacturing({ boxing: e.target.checked })}
            className="h-4 w-4 accent-ink"
          />
          {isBox ? "Boxing strips (foam thickness)" : "Edge gusset"}
        </label>
      </div>
    </section>
  );
}
