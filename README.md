# Cushion Calculator

A workshop-friendly web app for sizing fabric, generating cut lists, and
estimating cost for custom outdoor lounge cushions.

## Stack

- React 18 + TypeScript
- Vite 6
- TanStack Router (code-based)
- Tailwind CSS 3
- Zustand (with `persist` middleware — your last project is saved in
  `localStorage`)

## Getting started

```bash
pnpm install
pnpm dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

```bash
pnpm build      # type-check + production build
pnpm preview    # preview the built site
```

## What it does

Pick a cushion type, enter measurements, set fabric + manufacturing options,
and the calculator gives you:

- A cutting layout SVG on your chosen roll width
- A cut list with finished and cut sizes
- A sewing schema and step-by-step assembly instructions
- A pricing breakdown (fabric, piping cord, zipper, labour)
- A print-friendly production sheet

## Supported cushion types

| Type | Pieces produced |
| --- | --- |
| `box-rect` | Top, bottom, three plain boxing strips, two zipper-boxing halves, optional piping |
| `box-square` | Same as box-rect but length is locked to width |
| `soft-back` | Front + back panels (back split for a zipper if enabled), optional gusset, optional piping |

Adding a new cushion type means adding a branch to `piecesForOneCushion` in
`src/lib/calculator.ts` and a render path in `src/components/SewingSchema.tsx`.

## Project structure

```
src/
  lib/
    types.ts        — shared types
    calculator.ts   — pure calculation: pieces, layout, pricing, sewing steps
    layout.ts       — shelf-based 2D packer for the cutting diagram
  store/
    useProjectStore.ts — Zustand store with localStorage persistence
  components/
    MeasurementForm.tsx
    FabricPanel.tsx
    ManufacturingPanel.tsx
    PricingPanel.tsx
    NumberInput.tsx
    Summaries.tsx       — fabric summary, pricing summary, cut list
    CuttingLayout.tsx   — SVG cutting diagram
    SewingSchema.tsx    — exploded schema + step list
  routes/
    __root.tsx          — header + outlet
    index.tsx           — Design page (forms + live summary)
    results.tsx         — Full results (layout + schema + cut list)
    print.tsx           — Print-friendly production sheet
  router.ts
  main.tsx
  index.css             — Tailwind + a few @layer component classes
```

## Units

All linear measurements are in centimetres. Fabric pricing is per metre.

## Calculator notes

- The shelf packer keeps shelves flat: it prefers a piece's flatter
  orientation rather than rotating tall just to squeeze into a horizontal gap.
- Piping is split into multiple bias strips that fit across the roll, instead
  of one massive strip — closer to real workshop practice and keeps the
  diagram readable.
- `wastePct` and `patternRepeatCm` are added on top of the packed length, then
  rounded up to the nearest 10 cm (matches how most fabric is sold).
- Soft-back cushions get a split back only when a non-zero zipper allowance is
  set in the Manufacturing panel.

## License

Private / personal use.
