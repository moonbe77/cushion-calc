import type { Calculation } from "@/lib/types";

interface Props {
  calc: Calculation;
}

const fmt2 = (n: number) => n.toFixed(2);
const fmtMoney = (n: number, ccy: string) =>
  `${ccy} ${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function FabricSummary({ calc }: Props) {
  const f = calc.fabric;
  return (
    <section className="card space-y-2">
      <h3 className="text-sm font-semibold uppercase tracking-wide">
        Fabric required
      </h3>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        <dt className="text-ink/60">Roll length used</dt>
        <dd className="text-right font-mono">{f.rollLengthUsedCm} cm</dd>

        <dt className="text-ink/60">Waste / pattern padding</dt>
        <dd className="text-right font-mono">
          +{Math.max(0, f.rollLengthBuyCm - f.rollLengthUsedCm).toFixed(0)} cm
        </dd>

        <dt className="font-medium">Buy</dt>
        <dd className="text-right font-mono font-medium">
          {fmt2(f.rollLengthBuyM)} m ({f.rollLengthBuyCm} cm)
        </dd>

        <dt className="text-ink/60">Piece area total</dt>
        <dd className="text-right font-mono">
          {(f.totalPieceAreaCm2 / 10000).toFixed(2)} m²
        </dd>

        <dt className="text-ink/60">Utilisation</dt>
        <dd className="text-right font-mono">
          {(f.utilization * 100).toFixed(0)}%
        </dd>

        {f.pipingLengthCm > 0 && (
          <>
            <dt className="text-ink/60">Piping length</dt>
            <dd className="text-right font-mono">{f.pipingLengthCm} cm</dd>
          </>
        )}
      </dl>
    </section>
  );
}

export function PricingSummary({ calc }: Props) {
  const p = calc.pricing;
  const rows: [string, number][] = [
    ["Fabric", p.fabricCost],
    ["Piping cord", p.pipingCost],
    ["Zippers", p.zipperCost],
    ["Labour", p.laborCost],
  ].filter(([, v]) => v > 0) as [string, number][];

  return (
    <section className="card space-y-2">
      <h3 className="text-sm font-semibold uppercase tracking-wide">Pricing</h3>
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([label, val]) => (
            <tr key={label}>
              <td className="py-1 text-ink/70">{label}</td>
              <td className="py-1 text-right font-mono">
                {fmtMoney(val, p.currency)}
              </td>
            </tr>
          ))}
          <tr className="border-t border-rule">
            <td className="py-1 font-medium">Per cushion</td>
            <td className="py-1 text-right font-mono font-medium">
              {fmtMoney(p.perCushion, p.currency)}
            </td>
          </tr>
          <tr>
            <td className="py-1 font-medium">Total project</td>
            <td className="py-1 text-right font-mono font-bold">
              {fmtMoney(p.totalProject, p.currency)}
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}

export function CutList({ calc }: Props) {
  return (
    <section className="card">
      <h3 className="text-sm font-semibold uppercase tracking-wide">Cut list</h3>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-rule text-left text-xs uppercase tracking-wide text-ink/60">
              <th className="py-2 pr-3 font-medium">Piece</th>
              <th className="py-2 pr-3 font-medium">Qty</th>
              <th className="py-2 pr-3 font-medium">Finished (cm)</th>
              <th className="py-2 pr-3 font-medium">Cut (cm)</th>
              <th className="py-2 font-medium">Notes</th>
            </tr>
          </thead>
          <tbody>
            {calc.pieces.map((p) => (
              <tr key={p.id} className="border-b border-rule/60 align-top">
                <td className="py-2 pr-3 font-medium">{p.name}</td>
                <td className="py-2 pr-3 font-mono">{p.qty}</td>
                <td className="py-2 pr-3 font-mono">
                  {p.finished.w.toFixed(1)} × {p.finished.h.toFixed(1)}
                </td>
                <td className="py-2 pr-3 font-mono">
                  {p.cut.w.toFixed(1)} × {p.cut.h.toFixed(1)}
                </td>
                <td className="py-2 text-ink/70">{p.notes ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
