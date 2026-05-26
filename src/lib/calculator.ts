import { packPieces } from "./layout";
import type {
  Calculation,
  CutPiece,
  CuttingLayout,
  FabricSummary,
  Project,
  SewingSchema,
  SewingStep,
} from "./types";

const round = (n: number, dp = 1) => Math.round(n * 10 ** dp) / 10 ** dp;
const roundUpTo = (n: number, multiple: number) =>
  Math.ceil(n / multiple) * multiple;

/**
 * Build the cut-piece list for a single cushion, then multiply by the
 * cushion quantity at packing time (each cushion needs its own copies).
 */
function piecesForOneCushion(project: Project): CutPiece[] {
  const { cushion, manufacturing } = project;
  const sa = manufacturing.seamAllowanceCm;

  // For a square cushion, length and width are equal: ignore the supplied
  // length and use width for both dimensions.
  const isSquare = cushion.type === "box-square";
  const L = isSquare ? cushion.dimensions.width : cushion.dimensions.length;
  const W = cushion.dimensions.width;
  const T = cushion.dimensions.thickness;

  const pieces: CutPiece[] = [];

  if (cushion.type === "box-rect" || cushion.type === "box-square") {
    // ---- Box-style foam cushion ----
    // Top panel: one piece, L x W finished, +2*sa each axis.
    pieces.push({
      id: "top",
      name: "Top panel",
      qty: 1,
      finished: { w: W, h: L },
      cut: { w: W + 2 * sa, h: L + 2 * sa },
      notes: "Smooth side up, no zipper",
      rotatable: true,
      role: "top",
    });

    // Bottom panel: same as top.
    pieces.push({
      id: "bottom",
      name: "Bottom panel",
      qty: 1,
      finished: { w: W, h: L },
      cut: { w: W + 2 * sa, h: L + 2 * sa },
      notes: "Mirror of top panel",
      rotatable: true,
      role: "bottom",
    });

    if (manufacturing.boxing) {
      // Boxing strips wrap around the thickness.
      // Standard layout: three plain strips (front, two sides) + one zipper
      // strip on the back, split into two halves to receive the zipper.
      //
      //   plain-front:  length = L, height = T
      //   plain-side x2: length = W, height = T
      //   zipper-back:  length = L + zipperAllowance, height = T/2 each (x2)
      //
      // Note: cut sizes add 2*sa to every edge.
      const zipperExtra = manufacturing.zipperAllowanceCm;

      pieces.push({
        id: "boxing-front",
        name: "Boxing strip — front",
        qty: 1,
        finished: { w: L, h: T },
        cut: { w: L + 2 * sa, h: T + 2 * sa },
        notes: "Sews along front edge of top & bottom",
        rotatable: true,
        role: "boxing",
      });
      pieces.push({
        id: "boxing-side",
        name: "Boxing strip — side",
        qty: 2,
        finished: { w: W, h: T },
        cut: { w: W + 2 * sa, h: T + 2 * sa },
        notes: "One per short edge",
        rotatable: true,
        role: "boxing",
      });
      pieces.push({
        id: "boxing-zipper",
        name: "Zipper boxing strip",
        qty: 2,
        finished: { w: L + zipperExtra, h: T / 2 },
        cut: { w: L + zipperExtra + 2 * sa, h: T / 2 + 2 * sa },
        notes:
          "Two halves; zipper sewn along the long edge between them. " +
          `Includes ${zipperExtra} cm zipper allowance.`,
        rotatable: true,
        role: "boxing-zipper",
      });
    }
  } else if (cushion.type === "soft-back") {
    // ---- Soft back / pillow style ----
    // Front panel, back panel (split for zipper if zipper allowance > 0),
    // optional thin gusset.
    pieces.push({
      id: "front",
      name: "Front panel",
      qty: 1,
      finished: { w: W, h: L },
      cut: { w: W + 2 * sa, h: L + 2 * sa },
      notes: "Smooth side, no zipper",
      rotatable: true,
      role: "front",
    });

    const hasZipper = manufacturing.zipperAllowanceCm > 0;
    if (hasZipper) {
      // Back is split into two pieces; zipper is sewn along the seam.
      // Each half gets half the cushion length + small extension for the zipper
      // overlap (using 4 cm by convention) + standard seam allowance.
      const overlap = 4;
      const halfL = L / 2 + overlap;
      pieces.push({
        id: "back-zipper-a",
        name: "Back half — zipper side",
        qty: 1,
        finished: { w: W, h: halfL },
        cut: { w: W + 2 * sa, h: halfL + 2 * sa },
        notes: "One side of the zipper; long edge folded under",
        rotatable: true,
        role: "back-zipper",
      });
      pieces.push({
        id: "back-zipper-b",
        name: "Back half — opposite",
        qty: 1,
        finished: { w: W, h: halfL },
        cut: { w: W + 2 * sa, h: halfL + 2 * sa },
        notes: "Other side of the zipper",
        rotatable: true,
        role: "back-zipper",
      });
    } else {
      pieces.push({
        id: "back",
        name: "Back panel",
        qty: 1,
        finished: { w: W, h: L },
        cut: { w: W + 2 * sa, h: L + 2 * sa },
        notes: "Sewn closed (no zipper)",
        rotatable: true,
        role: "back",
      });
    }

    // Optional gusset around the perimeter.
    if (manufacturing.boxing && (cushion.softBackGusset ?? 0) > 0) {
      const g = cushion.softBackGusset!;
      pieces.push({
        id: "soft-gusset",
        name: "Edge gusset",
        qty: 1,
        finished: { w: 2 * (L + W), h: g },
        cut: { w: 2 * (L + W) + 2 * sa, h: g + 2 * sa },
        notes: "Continuous strip around the perimeter",
        rotatable: true,
        role: "gusset",
      });
    }
  }

  // Piping bias strip: cut on the bias (45°) and joined end-to-end. In real
  // workshop practice you cut several shorter strips and join them, so we
  // chunk the total perimeter into strips that comfortably fit across the roll
  // (each strip is sized to roll-width minus a margin). The placements in the
  // cutting layout then represent the actual bias-cut strips you'd mark out.
  if (manufacturing.piping) {
    let pipingLength = 0;
    if (cushion.type === "soft-back") {
      pipingLength = 2 * (L + W);
    } else {
      // Box cushion: piping along both top and bottom perimeters.
      pipingLength = 2 * 2 * (L + W);
    }
    if (pipingLength > 0) {
      // Strip length capped so it lays across the roll. We leave a small margin
      // so the bias-piping doesn't dominate the layout.
      const maxStripLen = Math.max(80, project.fabric.rollWidthCm - 20);
      const stripCount = Math.max(1, Math.ceil(pipingLength / maxStripLen));
      const stripLen = pipingLength / stripCount;
      pieces.push({
        id: "piping",
        name: "Piping bias strip",
        qty: stripCount,
        finished: { w: stripLen, h: manufacturing.pipingStripWidthCm },
        cut: {
          w: stripLen + 2 * sa,
          h: manufacturing.pipingStripWidthCm + 2 * sa,
        },
        notes:
          `Bias-cut (45°), then join ${stripCount} strip${stripCount > 1 ? "s" : ""} end to end. ` +
          `Total assembled length covers ${round(pipingLength, 0)} cm of perimeter.`,
        rotatable: true,
        role: "piping-strip",
      });
    }
  }

  return pieces;
}

/**
 * Multiply pieces by cushion quantity. We do this by inflating the qty field
 * of each piece — the layout packer then expands into individual placements.
 */
function multiplyForQuantity(pieces: CutPiece[], qty: number): CutPiece[] {
  if (qty === 1) return pieces;
  return pieces.map((p) => ({ ...p, qty: p.qty * qty }));
}

function buildLayout(
  pieces: CutPiece[],
  project: Project,
): { layout: CuttingLayout; pipingLengthCm: number } {
  const pack = packPieces({
    pieces,
    rollWidthCm: project.fabric.rollWidthCm,
    directional: project.fabric.directional,
  });

  // Add waste and pattern-repeat padding to the recommended buy length.
  const wasteMul = 1 + Math.max(0, project.fabric.wastePct);
  const patternPad = Math.max(0, project.fabric.patternRepeatCm);
  const usedWithPattern = pack.usedLengthCm + patternPad;
  // Round up to the nearest 10 cm — most fabric is sold in tenths of a meter.
  const recommendedLengthCm = roundUpTo(usedWithPattern * wasteMul, 10);

  const pipingPiece = pieces.find((p) => p.id === "piping");
  const pipingLengthCm = pipingPiece ? pipingPiece.qty * pipingPiece.finished.w : 0;

  return {
    layout: {
      rollWidthCm: project.fabric.rollWidthCm,
      usedLengthCm: pack.usedLengthCm,
      recommendedLengthCm,
      placements: pack.placements,
      overflow: pack.overflow,
    },
    pipingLengthCm,
  };
}

function buildFabricSummary(
  pieces: CutPiece[],
  layout: CuttingLayout,
  pipingLengthCm: number,
): FabricSummary {
  const totalPieceAreaCm2 = pieces.reduce(
    (sum, p) => sum + p.qty * p.cut.w * p.cut.h,
    0,
  );
  const rollArea = layout.rollWidthCm * layout.recommendedLengthCm;
  return {
    totalPieceAreaCm2: round(totalPieceAreaCm2, 0),
    rollLengthUsedCm: round(layout.usedLengthCm, 1),
    rollLengthBuyCm: layout.recommendedLengthCm,
    rollLengthBuyM: round(layout.recommendedLengthCm / 100, 2),
    utilization: rollArea > 0 ? totalPieceAreaCm2 / rollArea : 0,
    pipingLengthCm: round(pipingLengthCm, 1),
  };
}

function buildPricing(project: Project, fabric: FabricSummary) {
  const fabricCost = fabric.rollLengthBuyM * project.pricing.fabricPricePerMeter;
  const pipingCost =
    (fabric.pipingLengthCm / 100) * project.pricing.pipingCordPricePerMeter;
  const zipperCost =
    project.cushion.quantity * project.pricing.zipperPricePerCushion;
  const laborCost = project.cushion.quantity * project.pricing.laborPerCushion;
  const totalProject = fabricCost + pipingCost + zipperCost + laborCost;
  const perCushion = totalProject / Math.max(1, project.cushion.quantity);
  return {
    fabricCost: round(fabricCost, 2),
    pipingCost: round(pipingCost, 2),
    zipperCost: round(zipperCost, 2),
    laborCost: round(laborCost, 2),
    perCushion: round(perCushion, 2),
    totalProject: round(totalProject, 2),
    currency: project.pricing.currency,
  };
}

function buildSewingSchema(project: Project): SewingSchema {
  const steps: SewingStep[] = [];
  const t = project.cushion.type;
  const hasPiping = project.manufacturing.piping;
  const hasBoxing = project.manufacturing.boxing;
  const hasZipper = project.manufacturing.zipperAllowanceCm > 0;

  if (t === "box-rect" || t === "box-square") {
    steps.push({
      order: 1,
      title: "Prep panels",
      detail: "Cut top and bottom panels. Mark seam lines on the wrong side.",
    });
    if (hasPiping) {
      steps.push({
        order: steps.length + 1,
        title: "Make and apply piping",
        detail:
          "Cut bias strip, wrap around cord, machine-baste to top and bottom panels right-side-out along the perimeter.",
      });
    }
    if (hasBoxing) {
      steps.push({
        order: steps.length + 1,
        title: "Build zipper boxing",
        detail:
          "Take the two zipper boxing halves. Press the long edges, sew zipper between them, leaving zipper tabs extending past each end.",
      });
      steps.push({
        order: steps.length + 1,
        title: "Join boxing ring",
        detail:
          "Join the zipper strip to the front and two side strips, end to end, with seam allowance pressed open. Form a closed ring.",
      });
      steps.push({
        order: steps.length + 1,
        title: "Attach top panel",
        detail:
          "Pin boxing ring to top panel right-sides-together, clipping curves at corners. Sew around the perimeter.",
      });
      steps.push({
        order: steps.length + 1,
        title: "Attach bottom panel",
        detail:
          "Open the zipper first. Pin and sew the bottom panel to the opposite edge of the boxing ring.",
      });
    } else {
      steps.push({
        order: steps.length + 1,
        title: "Knife-edge close",
        detail:
          "Sew top to bottom panel right-sides-together along three sides, leaving the fourth for zipper or hand-stitch.",
      });
    }
    steps.push({
      order: steps.length + 1,
      title: "Turn and stuff",
      detail:
        "Turn cover right-side-out through the zipper opening, insert foam, close zipper.",
    });
  } else if (t === "soft-back") {
    steps.push({
      order: 1,
      title: "Prep panels",
      detail: "Cut front and back panel(s). Press all edges flat.",
    });
    if (hasPiping) {
      steps.push({
        order: steps.length + 1,
        title: "Apply piping",
        detail:
          "Baste piping around the perimeter of the front panel, right side facing out.",
      });
    }
    if (hasZipper) {
      steps.push({
        order: steps.length + 1,
        title: "Install zipper in back",
        detail:
          "Fold long edges of the two back halves, sew zipper between them.",
      });
    }
    if (hasBoxing && (project.cushion.softBackGusset ?? 0) > 0) {
      steps.push({
        order: steps.length + 1,
        title: "Attach gusset",
        detail:
          "Sew the gusset strip to the front panel around the perimeter, then to the back assembly.",
      });
    } else {
      steps.push({
        order: steps.length + 1,
        title: "Close pillow",
        detail:
          "Open zipper. Sew front to back, right-sides-together, around all four edges.",
      });
    }
    steps.push({
      order: steps.length + 1,
      title: "Turn and stuff",
      detail:
        "Turn right-side-out through the zipper opening, insert insert/fill, close zipper.",
    });
  }

  const zipperLocation =
    t === "soft-back"
      ? "Back panel, horizontal centre"
      : "Back boxing strip, runs the full long edge";
  return { steps, zipperLocation, hasPiping, hasBoxing };
}

export function calculate(project: Project): Calculation {
  const perCushionPieces = piecesForOneCushion(project);
  const allPieces = multiplyForQuantity(
    perCushionPieces,
    project.cushion.quantity,
  );
  const { layout, pipingLengthCm } = buildLayout(allPieces, project);
  const fabric = buildFabricSummary(allPieces, layout, pipingLengthCm);
  const pricing = buildPricing(project, fabric);
  const sewing = buildSewingSchema(project);
  return {
    pieces: allPieces,
    layout,
    fabric,
    pricing,
    sewing,
  };
}

export const ROLL_WIDTH_PRESETS = [137, 150, 160, 180] as const;

export const DEFAULT_PROJECT: Project = {
  cushion: {
    type: "box-rect",
    name: "Lounge seat",
    dimensions: { length: 70, width: 60, thickness: 10 },
    quantity: 2,
    softBackGusset: 0,
  },
  fabric: {
    rollWidthCm: 150,
    directional: false,
    wastePct: 0.05,
    patternRepeatCm: 0,
  },
  manufacturing: {
    seamAllowanceCm: 1.5,
    zipperAllowanceCm: 6,
    piping: true,
    pipingStripWidthCm: 4,
    boxing: true,
  },
  pricing: {
    fabricPricePerMeter: 35,
    pipingCordPricePerMeter: 1.5,
    zipperPricePerCushion: 4,
    laborPerCushion: 25,
    currency: "AUD",
  },
};
