# us-lumber-cut-list

Open reference data and a zero-dependency 1D kerf-aware lumber cut list optimizer for US dimensional lumber (NIST PS 20-25 dry minimum dressed sizes).

Maintained alongside the free browser calculator and resizable woodworking plans at **[CutListPlans.com](https://cutlistplans.com/)**.

## What is in this repository

- [`data/us-lumber-ps20.json`](./data/us-lumber-ps20.json) — Nominal vs. actual dressed dimensions for US framing lumber (`1x4` through `4x4`) and `3/4 in` (`23/32 in`) plywood, with millimeter and inch values sourced from [NIST PS 20-25](https://www.nist.gov/system/files/documents/2024/12/11/PS%2020-25%20Final.pdf).
- [`test-cases/kerf-edge-cases.json`](./test-cases/kerf-edge-cases.json) — Deterministic 1D cutting-stock edge cases, including the classic kerf trap (why two `48"` cuts do not fit on one `96"` board with a `1/8"` blade kerf), end-trim allowances, and multi-length stock (`8 ft`, `10 ft`, `12 ft`).
- [`bin/optimize.mjs`](./bin/optimize.mjs) — Zero-dependency Node.js CLI (Node 18+) demonstrating kerf-aware 1D First-Fit Decreasing / best-fit board allocation with offcut reporting.

## Why saw kerf breaks naive cut lists

A standard US 8-foot board is `96.000"` long. A typical circular or miter saw blade removes `1/8"` (`0.125"`) of wood on every cut:

- **Two `48"` pieces on one `96"` board**: `48 + 0.125 + 48 = 96.125"` -> **does not fit** (requires 2 boards, or trimming pieces to `47 7/8"`).
- **One `47 7/8"` + one `48"` piece on one `96"` board**: `47.875 + 0.125 + 48 = 96.000"` -> **fits on 1 board** (0" leftover).
- **24 pieces of `31.5"` from `96"` boards (`1/8"` kerf)**: 3 pieces per board (`31.5 * 3 + 2 * 0.125 = 94.75"`), so **8 boards** total with `1.25"` offcut per board (if end-trimming `0.5"` off each end, `95"` usable still fits 3 pieces with `0.25"` leftover).

## Quick start (CLI)

```bash
# Run the built-in edge-case suite
node bin/optimize.mjs --test

# Optimize a custom cut list from 8 ft, 10 ft, and 12 ft boards with 1/8" kerf
node bin/optimize.mjs --stock 96,120,144 --kerf 0.125 --parts "60x4,34.5x4,21x6"
```

## Interactive browser tools & free plans

If you prefer a visual cutting diagram in the browser (no signup, no daily limit):

- **1D Lumber Cut List Calculator**: https://cutlistplans.com/
- **US Lumber Size Chart (Nominal vs Actual)**: https://cutlistplans.com/tools/lumber-size-chart/
- **Board Foot Calculator**: https://cutlistplans.com/tools/board-foot-calculator/
- **Free Printable Plans (no email required)**:
  - [4x8 Raised Garden Bed Plans (Free PDF)](https://cutlistplans.com/plans/raised-garden-bed-plans/)
  - [6 ft 2x4 Workbench Plans (Free PDF)](https://cutlistplans.com/plans/2x4-workbench-plans/)
  - [6 ft Picnic Table Plans (Free PDF)](https://cutlistplans.com/plans/picnic-table-plans/)

## License

MIT — see [LICENSE](./LICENSE).
