// All linear measurements are in centimeters. All currency is per-meter.

export type CushionType = "box-rect" | "box-square" | "soft-back";

export interface CushionDimensions {
  /** Length along the longer axis, in cm. For square cushions ignored (uses width). */
  length: number;
  /** Width, in cm. */
  width: number;
  /** Foam thickness, in cm. Ignored for soft-back unless a gusset is enabled. */
  thickness: number;
}

export interface CushionConfig {
  type: CushionType;
  name: string;
  dimensions: CushionDimensions;
  quantity: number;
  /** Soft-back only: optional gusset thickness, cm. 0 = flat pillow. */
  softBackGusset?: number;
}

export interface FabricSettings {
  /** Roll width in cm. Common: 137, 150, 160, 180. */
  rollWidthCm: number;
  /** If true, pieces must be oriented with length running along the roll (no rotation). */
  directional: boolean;
  /** Extra waste percentage (e.g. 0.05 for 5%). */
  wastePct: number;
  /** Extra cm added per shelf for pattern matching/repeat. */
  patternRepeatCm: number;
}

export interface ManufacturingSettings {
  /** Seam allowance per edge, cm. */
  seamAllowanceCm: number;
  /** Total extra length added to the zipper-side boxing strip, cm. */
  zipperAllowanceCm: number;
  /** Include piping around perimeter edges. */
  piping: boolean;
  /** Width of bias strip used for piping, cm (typical 4 cm). */
  pipingStripWidthCm: number;
  /** Use boxing strips (always true for foam box; optional gusset for soft-back). */
  boxing: boolean;
}

export interface PricingSettings {
  fabricPricePerMeter: number;
  pipingCordPricePerMeter: number;
  zipperPricePerCushion: number;
  laborPerCushion: number;
  currency: string;
}

export interface Project {
  cushion: CushionConfig;
  fabric: FabricSettings;
  manufacturing: ManufacturingSettings;
  pricing: PricingSettings;
}

// ---------- calculation results ----------

export interface CutPiece {
  id: string;
  name: string;
  qty: number;
  /** Finished dimensions of the piece (what it should measure after sewing), in cm. */
  finished: { w: number; h: number };
  /** Cut dimensions including allowances, in cm. */
  cut: { w: number; h: number };
  notes?: string;
  /** Whether the piece may be rotated when packing on the roll. */
  rotatable: boolean;
  /** Hint about how the piece is used during sewing. */
  role:
    | "top"
    | "bottom"
    | "boxing"
    | "boxing-zipper"
    | "front"
    | "back"
    | "back-zipper"
    | "gusset"
    | "piping-strip";
}

export interface LayoutPlacement {
  pieceId: string;
  /** Index of the copy of this piece (0-based) so each placement is unique. */
  copyIndex: number;
  label: string;
  /** Position on the roll: x runs across the width, y runs along the length. */
  x: number;
  y: number;
  w: number;
  h: number;
  rotated: boolean;
}

export interface CuttingLayout {
  rollWidthCm: number;
  /** Total length consumed along the roll, in cm, before waste/pattern padding. */
  usedLengthCm: number;
  /** Total length to buy, including waste and pattern padding, in cm. */
  recommendedLengthCm: number;
  placements: LayoutPlacement[];
  /** Pieces that did not fit (should never happen for valid input). */
  overflow: string[];
}

export interface FabricSummary {
  totalPieceAreaCm2: number;
  rollLengthUsedCm: number;
  rollLengthBuyCm: number;
  rollLengthBuyM: number;
  utilization: number; // 0..1, piece area / roll area used
  pipingLengthCm: number;
}

export interface PricingBreakdown {
  fabricCost: number;
  pipingCost: number;
  zipperCost: number;
  laborCost: number;
  perCushion: number;
  totalProject: number;
  currency: string;
}

export interface SewingStep {
  order: number;
  title: string;
  detail: string;
}

export interface SewingSchema {
  steps: SewingStep[];
  zipperLocation: string;
  hasPiping: boolean;
  hasBoxing: boolean;
}

export interface Calculation {
  pieces: CutPiece[];
  layout: CuttingLayout;
  fabric: FabricSummary;
  pricing: PricingBreakdown;
  sewing: SewingSchema;
}
