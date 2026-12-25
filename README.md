# us-lumber-cut-list

Open reference data, verifiable kerf benchmarks, and a zero-dependency 1D kerf-aware lumber cut list CLI for US dimensional lumber (**NIST PS 20-25** dry minimum dressed sizes).

Maintained alongside the free browser calculator and resizable US outdoor woodworking plans at **[CutListPlans.com](https://cutlistplans.com/)**.

> **Scope note:** This MIT repository provides the public NIST PS 20-25 size table, reproducible 1D kerf test cases, and a lightweight Best-Fit Decreasing (BFD) reference CLI in 1/16" integer ticks. The production solver on [CutListPlans.com](https://cutlistplans.com/) runs an exact branch-and-bound optimizer in **81,280 ticks/inch** (exact for both 1/16" imperial fractions and 0.01 mm metric) and is verified across 1,444 automated plan configurations at [cutlistplans.com/how-we-check/](https://cutlistplans.com/how-we-check/).

## What is in this repository

- [`data/us-lumber-ps20.json`](./data/us-lumber-ps20.json) — Nominal vs. actual dressed dimensions for US framing lumber (`1x4` through `4x4`) and `3/4 in` (`23/32 in`) plywood, with millimeter and inch values sourced from [NIST PS 20-25](https://www.nist.gov/system/files/documents/2024/12/11/PS%2020-25%20Final.pdf).
- [`test-cases/kerf-edge-cases.json`](./test-cases/kerf-edge-cases.json) — Deterministic 1D cutting-stock test suite, including the `96"` two-48" kerf trap, end-trim allowances, `3x7` vs `4x8` PS 20 raised garden bed cuts, and multi-length stock (`8 ft`, `10 ft`, `12 ft`).
- [`bin/optimize.mjs`](./bin/optimize.mjs) — Zero-dependency Node.js CLI (Node 18+) demonstrating kerf-aware 1D board allocation with physical offcut reporting (counting the final separating kerf whenever leftover material remains).

## Verifiable 1D Saw-Kerf Benchmarks (`1/8"` blade kerf, no spares)

A standard US 8-foot board measures `96.000"`. A standard 10-inch circular or miter saw blade removes `1/8"` (`0.125"`) on every pass:

| Test scenario | Stock allowed | Exact result (`1/8"` kerf) | Why naive / no-kerf math gets it wrong |
|---|---|---|---|
| **Two `48"` cuts** | `8 ft` (`96"`) | **2 boards** | `48 + 0.125 + 48 = 96.125" > 96"` (one board yields `48"` + `47 7/8"`) |
| **One `47 7/8"` + one `48"`** | `8 ft` (`96"`) | **1 board** (`0"` offcut) | `47.875 + 0.125 + 48 = 96.000"` exact fit (no factory end trim) |
| **24 pieces of `31.5"`** | `8 ft` (`96"`) | **8 boards** (`1 1/8"` offcut/board) | 3 pieces per board use `94.75"` plus one `1/8"` cut separating the leftover -> `1.125"` (`1 1/8"`) physical offcut |
| **6 × `58"` + 6 × `40"`** | `8 ft` only vs `8/10/12 ft` | **9 × 8 ft (`72 ft`)** vs **`1×8 + 2×10 + 2×12` (`52 ft`)** | Mixing 8/10/12 ft saves **20 linear feet** (check local per-foot prices before buying) |
| **3×7 ft vs 4×8 ft raised bed (2×6, 2 courses)** | `8 ft` (`96"`) | Both take **6 × `2x6x8` + 1 × `2x4x8`** | PS 20 `2x6` is `1 1/2"` thick: `3×7` short ends are `36 - 3 = 33"` (not `32"` or `36"`); `4×8` short ends are `45"` |
| **5 ft / 6 ft / 8 ft A-frame picnic table** | `8 ft` (`96"`) | 5 ft: **11 × `2x6x8` + 2 × `2x4x8`**; 6 ft & 8 ft: **12 × `2x6x8` + 2 × `2x4x8`** | Same board count at 6 ft and 8 ft, with different cut lengths and offcuts (angled legs cut at `22.5°`) |

## Quick start (CLI)

```bash
# Run the built-in edge-case suite
node bin/optimize.mjs --test

# Optimize a custom cut list from 8 ft, 10 ft, and 12 ft boards with 1/8" kerf
node bin/optimize.mjs --stock 96,120,144 --kerf 0.125 --parts "60x4,34.5x4,21x6"
```

## Interactive browser tools & free plans

If you want exact branch-and-bound optimization, board-by-board cutting diagrams, cumulative tape-measure marks, CSV export, and printable shop check-off (free, browser-local, no signup):

- **1D Lumber Cut List Calculator**: https://cutlistplans.com/
- **How We Check Every Cut List (1,444 automated configs)**: https://cutlistplans.com/how-we-check/
- **US Lumber Size Chart (Nominal vs Actual)**: https://cutlistplans.com/tools/lumber-size-chart/
- **Board Foot Calculator**: https://cutlistplans.com/tools/board-foot-calculator/
- **Free Printable Plans (no email required)**:
  - [4x8 Raised Garden Bed Plans (Free PDF)](https://cutlistplans.com/plans/raised-garden-bed-plans/)
  - [6 ft 2x4 Workbench Plans (Free PDF)](https://cutlistplans.com/plans/2x4-workbench-plans/)
  - [6 ft Picnic Table Plans (Free PDF)](https://cutlistplans.com/plans/picnic-table-plans/)

## License

MIT — see [LICENSE](./LICENSE).
