import { createRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { FabricPanel } from "@/components/FabricPanel";
import { ManufacturingPanel } from "@/components/ManufacturingPanel";
import { MeasurementForm } from "@/components/MeasurementForm";
import { PricingPanel } from "@/components/PricingPanel";
import { FabricSummary, PricingSummary } from "@/components/Summaries";
import { calculate } from "@/lib/calculator";
import { useProjectStore } from "@/store/useProjectStore";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: DesignPage,
});

function DesignPage() {
  const project = useProjectStore((s) => s.project);
  const reset = useProjectStore((s) => s.reset);
  const calc = useMemo(() => calculate(project), [project]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <MeasurementForm />
        <FabricPanel />
        <ManufacturingPanel />
        <PricingPanel />
      </div>
      <aside className="space-y-4">
        <FabricSummary calc={calc} />
        <PricingSummary calc={calc} />
        <div className="flex gap-2">
          <Link to="/results" className="btn flex-1 text-center">
            See full results →
          </Link>
          <button type="button" onClick={reset} className="btn-ghost">
            Reset
          </button>
        </div>
        <p className="text-xs text-ink/50">
          Inputs are saved automatically in your browser. Switch tabs to see the
          cutting layout, sewing schema, and print sheet.
        </p>
      </aside>
    </div>
  );
}
