import type { CutPiece, LayoutPlacement } from "./types";

interface PackInput {
  pieces: CutPiece[];
  rollWidthCm: number;
  /** If true, pieces are not rotated (directional fabric). */
  directional: boolean;
  /** Gap between pieces in cm (allowance for the cutter). */
  gapCm?: number;
}

interface PackResult {
  placements: LayoutPlacement[];
  usedLengthCm: number;
  overflow: string[];
}

/**
 * Shelf-based 2D bin packer:
 *   - The roll width is fixed; length is unbounded.
 *   - Each "shelf" runs across the roll width (x axis); shelves stack along
 *     the length (y axis).
 *   - Pieces are placed largest-first. For each piece we try the orientation
 *     that fits the current shelf; if neither fits, we start a new shelf.
 *
 * This is not optimal but is deterministic, predictable for cutting, and good
 * enough for furniture-scale cushion work. It's easy to inspect visually.
 */
export function packPieces({
  pieces,
  rollWidthCm,
  directional,
  gapCm = 1,
}: PackInput): PackResult {
  // Expand to one entry per copy.
  type Item = {
    pieceId: string;
    copyIndex: number;
    label: string;
    w: number;
    h: number;
    rotatable: boolean;
  };
  const items: Item[] = [];
  for (const p of pieces) {
    for (let i = 0; i < p.qty; i++) {
      items.push({
        pieceId: p.id,
        copyIndex: i,
        label: p.qty > 1 ? `${p.name} #${i + 1}` : p.name,
        w: p.cut.w,
        h: p.cut.h,
        rotatable: !directional && p.rotatable,
      });
    }
  }

  // Sort by the larger of the two cut dimensions descending — pack big stuff first.
  items.sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h));

  const placements: LayoutPlacement[] = [];
  const overflow: string[] = [];

  let shelfY = 0;
  let shelfHeight = 0;
  let shelfXCursor = 0;

  for (const item of items) {
    const orientations: { w: number; h: number; rotated: boolean }[] = [
      { w: item.w, h: item.h, rotated: false },
    ];
    if (item.rotatable && item.w !== item.h) {
      orientations.push({ w: item.h, h: item.w, rotated: true });
    }

    // Filter orientations that can ever fit the roll width.
    const usable = orientations.filter((o) => o.w <= rollWidthCm);
    if (usable.length === 0) {
      overflow.push(item.label);
      continue;
    }
    // Prefer orientations with smaller height — shelves stay flat, less waste.
    usable.sort((a, b) => a.h - b.h);

    // Recompute remaining width relative to whatever the cursor is now —
    // we may shift to a new shelf below, so we recompute after that too.
    const widthFits = (o: { w: number }) =>
      o.w + (shelfXCursor > 0 ? gapCm : 0) <= rollWidthCm - shelfXCursor;

    // Prefer the flattest orientation that fits the current shelf without
    // raising its height. Rotating to a TALL orientation just to squeeze a
    // piece into a gap usually wastes more length than starting a new shelf.
    let chosen = usable.find(
      (o) => widthFits(o) && (shelfHeight === 0 || o.h <= shelfHeight),
    );

    if (!chosen) {
      // Start a new shelf, picking the flattest orientation.
      shelfY += shelfHeight + (placements.length > 0 ? gapCm : 0);
      shelfHeight = 0;
      shelfXCursor = 0;
      chosen = usable[0]; // shelf is empty so any orientation that fits roll width works
      if (chosen.w > rollWidthCm) {
        overflow.push(item.label);
        continue;
      }
    }

    const x = shelfXCursor === 0 ? 0 : shelfXCursor + gapCm;
    const y = shelfY;
    placements.push({
      pieceId: item.pieceId,
      copyIndex: item.copyIndex,
      label: item.label,
      x,
      y,
      w: chosen.w,
      h: chosen.h,
      rotated: chosen.rotated,
    });
    shelfXCursor = x + chosen.w;
    shelfHeight = Math.max(shelfHeight, chosen.h);
  }

  const usedLengthCm = shelfY + shelfHeight;
  return { placements, usedLengthCm, overflow };
}
