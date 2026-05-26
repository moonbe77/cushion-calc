import { createRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { CuttingLayout } from "@/components/CuttingLayout";
import { SewingSchema } from "@/components/SewingSchema";
import { CutList, FabricSummary, PricingSummary } from "@/components/Summaries";
import { calculate } from "@/lib/calculator";
import { useProjectStore } from "@/store/useProjectStore";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/results",
  component: ResultsPage,
});

function ResultsPage() {
  const project = useProjectStore((s) => s.project);
  const calc = useMemo(() => calculate(project), [project]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{project.cushion.name}</h1>
          <p className="text-sm text-ink/60">
            {project.cushion.quantity} × {project.cushion.type} —{" "}
            {project.cushion.dimensions.length}×{project.cushion.dimensions.width}
            {project.cushion.type !== "soft-back"
              ? `×${project.cushion.dimensions.thickness}`
              : ""}{" "}
            cm
          </p>
        </div>
        <Link to="/print" className="btn no-print">
          Print sheet
        </Link>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <FabricSummary calc={calc} />
        <PricingSummary calc={calc} />
      </div>

      <CuttingLayout calc={calc} />
      <SewingSchema calc={calc} project={project} />
      <CutList calc={calc} />
    </div>
  );
}
