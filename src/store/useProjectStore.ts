import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_PROJECT } from "@/lib/calculator";
import type { Project } from "@/lib/types";

interface ProjectState {
  project: Project;
  setProject: (p: Project) => void;
  patchCushion: (p: Partial<Project["cushion"]>) => void;
  patchDimensions: (p: Partial<Project["cushion"]["dimensions"]>) => void;
  patchFabric: (p: Partial<Project["fabric"]>) => void;
  patchManufacturing: (p: Partial<Project["manufacturing"]>) => void;
  patchPricing: (p: Partial<Project["pricing"]>) => void;
  reset: () => void;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set) => ({
      project: DEFAULT_PROJECT,
      setProject: (project) => set({ project }),
      patchCushion: (patch) =>
        set((s) => ({
          project: { ...s.project, cushion: { ...s.project.cushion, ...patch } },
        })),
      patchDimensions: (patch) =>
        set((s) => ({
          project: {
            ...s.project,
            cushion: {
              ...s.project.cushion,
              dimensions: { ...s.project.cushion.dimensions, ...patch },
            },
          },
        })),
      patchFabric: (patch) =>
        set((s) => ({
          project: { ...s.project, fabric: { ...s.project.fabric, ...patch } },
        })),
      patchManufacturing: (patch) =>
        set((s) => ({
          project: {
            ...s.project,
            manufacturing: { ...s.project.manufacturing, ...patch },
          },
        })),
      patchPricing: (patch) =>
        set((s) => ({
          project: { ...s.project, pricing: { ...s.project.pricing, ...patch } },
        })),
      reset: () => set({ project: DEFAULT_PROJECT }),
    }),
    { name: "cushion-calc-project" },
  ),
);
