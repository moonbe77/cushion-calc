import { useProjectStore } from "@/store/useProjectStore";
import { NumberInput } from "./NumberInput";

const CURRENCIES = ["AUD", "USD", "EUR", "GBP", "NZD"];

export function PricingPanel() {
  const { project, patchPricing } = useProjectStore();
  const p = project.pricing;

  return (
    <section className="card space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wide">Pricing</h2>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <label className="block">
          <span className="field-label">Currency</span>
          <select
            value={p.currency}
            onChange={(e) => patchPricing({ currency: e.target.value })}
            className="field-input mt-1"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <NumberInput
          label="Fabric / m"
          suffix={p.currency}
          value={p.fabricPricePerMeter}
          onChange={(n) => patchPricing({ fabricPricePerMeter: Math.max(0, n) })}
          step={0.5}
          min={0}
        />
        <NumberInput
          label="Piping cord / m"
          suffix={p.currency}
          value={p.pipingCordPricePerMeter}
          onChange={(n) => patchPricing({ pipingCordPricePerMeter: Math.max(0, n) })}
          step={0.1}
          min={0}
        />
        <NumberInput
          label="Zipper / cushion"
          suffix={p.currency}
          value={p.zipperPricePerCushion}
          onChange={(n) => patchPricing({ zipperPricePerCushion: Math.max(0, n) })}
          step={0.5}
          min={0}
        />
        <NumberInput
          label="Labour / cushion"
          suffix={p.currency}
          value={p.laborPerCushion}
          onChange={(n) => patchPricing({ laborPerCushion: Math.max(0, n) })}
          step={1}
          min={0}
        />
      </div>
    </section>
  );
}
