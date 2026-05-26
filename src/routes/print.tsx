import { createRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { CuttingLayout } from "@/components/CuttingLayout";
import { SewingSchema } from "@/components/SewingSchema";
import { CutList, FabricSummary, PricingSummary } from "@/components/Summaries";
import { calculate } from "@/lib/calculator";
import { useProjectStore } from "@/store/useProjectStore";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/print",
  component: PrintPage,
});

function PrintPage() {
  const project = useProjectStore((s) => s.project);
  const calc = useMemo(() => calculate(project), [project]);
  const d = new Date().toLocaleDateString();

  return (
    <div className="space-y-6">
      <div className="no-print rounded border border-rule bg-white p-3 text-sm">
        <button onClick={() => window.print()} className="btn mr-3">
          Print this sheet
        </button>
        Use the browser's print dialog — set scale to "Fit to page" for the
        cutting diagram.
      </div>

      <header className="border-b border-rule pb-3">
        <h1 className="text-2xl font-semibold">{project.cushion.name}</h1>
        <div className="mt-1 text-sm text-ink/60">
          {project.cushion.quantity} × {project.cushion.type} —{" "}
          {project.cushion.dimensions.length}×{project.cushion.dimensions.width}
          {project.cushion.type !== "soft-back"
            ? `×${project.cushion.dimensions.thickness}`
            : ""}{" "}
          cm • Roll {project.fabric.rollWidthCm} cm • {d}
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <FabricSummary calc={calc} />
        <PricingSummary calc={calc} />
      </div>

      <CutList calc={calc} />
      <CuttingLayout calc={calc} />
      <SewingSchema calc={calc} project={project} />
    </div>
  );
}
