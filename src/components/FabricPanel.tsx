import { ROLL_WIDTH_PRESETS } from "@/lib/calculator";
import { useProjectStore } from "@/store/useProjectStore";
import { NumberInput } from "./NumberInput";

export function FabricPanel() {
  const { project, patchFabric } = useProjectStore();
  const f = project.fabric;
  const isCustom = !ROLL_WIDTH_PRESETS.includes(f.rollWidthCm as (typeof ROLL_WIDTH_PRESETS)[number]);

  return (
    <section className="card space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wide">Fabric</h2>

      <div>
        <span className="field-label">Roll width</span>
        <div className="mt-1 flex flex-wrap gap-2">
          {ROLL_WIDTH_PRESETS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => patchFabric({ rollWidthCm: w })}
              className={`rounded border px-3 py-1.5 text-sm ${
                f.rollWidthCm === w && !isCustom
                  ? "border-ink bg-ink text-white"
                  : "border-rule bg-white hover:bg-canvas"
              }`}
            >
              {w} cm
            </button>
          ))}
          <button
            type="button"
            onClick={() => patchFabric({ rollWidthCm: 145 })}
            className={`rounded border px-3 py-1.5 text-sm ${
              isCustom ? "border-ink bg-ink text-white" : "border-rule bg-white hover:bg-canvas"
            }`}
          >
            Custom
          </button>
        </div>
        {isCustom && (
          <div className="mt-2 max-w-[12rem]">
            <NumberInput
              label="Custom width"
              suffix="cm"
              value={f.rollWidthCm}
              onChange={(n) => patchFabric({ rollWidthCm: Math.max(50, n) })}
              min={50}
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <NumberInput
          label="Waste %"
          suffix="%"
          value={Math.round(f.wastePct * 100)}
          onChange={(n) => patchFabric({ wastePct: Math.max(0, n) / 100 })}
          min={0}
          max={50}
        />
        <NumberInput
          label="Pattern repeat"
          suffix="cm"
          value={f.patternRepeatCm}
          onChange={(n) => patchFabric({ patternRepeatCm: Math.max(0, n) })}
          min={0}
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={f.directional}
          onChange={(e) => patchFabric({ directional: e.target.checked })}
          className="h-4 w-4 accent-ink"
        />
        Directional fabric (pattern runs along the roll — no rotation)
      </label>
    </section>
  );
}
