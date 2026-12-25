#!/usr/bin/env node
// Zero-dependency 1D kerf-aware lumber cut list optimizer (reference CLI).
// Works in exact 1/16-inch integer ticks to eliminate floating-point rounding drift.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TICKS_PER_INCH = 16;
const toTicks = (inches) => Math.round(Number(inches) * TICKS_PER_INCH);
const fmtIn = (ticks) => {
  const whole = Math.floor(ticks / TICKS_PER_INCH);
  const rem = ticks % TICKS_PER_INCH;
  if (rem === 0) return `${whole}"`;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const g = gcd(rem, TICKS_PER_INCH);
  return whole ? `${whole} ${rem / g}/${TICKS_PER_INCH / g}"` : `${rem / g}/${TICKS_PER_INCH / g}"`;
};

function packWithStrategy(pieces, stocks, kerf, trimTotal, openStock) {
  const boards = [];
  for (const piece of pieces) {
    let bestIdx = -1;
    let bestRem = Infinity;
    for (let i = 0; i < boards.length; i++) {
      const b = boards[i];
      const need = piece + (b.cuts.length > 0 ? kerf : 0);
      if (need <= b.rem && b.rem - need < bestRem) {
        bestRem = b.rem - need;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      const b = boards[bestIdx];
      b.rem -= piece + kerf;
      b.cuts.push(piece);
    } else {
      const stock = openStock(piece, stocks, trimTotal);
      boards.push({ stock, cuts: [piece], rem: stock - trimTotal - piece });
    }
  }
  for (const b of boards) {
    const used = b.cuts.reduce((s, c) => s + c, 0) + Math.max(0, b.cuts.length - 1) * kerf + trimTotal;
    const tighter = stocks.find((s) => s >= used);
    if (tighter && tighter < b.stock) b.stock = tighter;
    const rawRem = b.stock - used;
    b.rem = rawRem > 0 ? Math.max(0, rawRem - kerf) : 0;
  }
  return {
    boards,
    totalStockTicks: boards.reduce((s, b) => s + b.stock, 0),
    totalOffcutTicks: boards.reduce((s, b) => s + b.rem, 0),
  };
}

export function optimize({ stockInches, kerfInches = 0.125, trimPerEndInches = 0, parts }) {
  const kerf = toTicks(kerfInches);
  const trimTotal = toTicks(trimPerEndInches) * 2;
  const stocks = [...new Set(stockInches.map(toTicks))].sort((a, b) => a - b);
  const maxUsable = Math.max(...stocks) - trimTotal;

  const pieces = [];
  for (const p of parts) {
    const len = toTicks(p.length);
    if (len <= 0 || len > maxUsable) {
      throw new Error(`Part length ${p.length}" exceeds usable stock length (${fmtIn(maxUsable)})`);
    }
    for (let i = 0; i < p.qty; i++) pieces.push(len);
  }
  pieces.sort((a, b) => b - a);

  // Compare shortest-open vs every candidate stock-open (then shrink each board), keeping least total linear stock.
  const candidates = [
    (piece, st, tr) => st.find((s) => s - tr >= piece),
    ...stocks.map((target) => (piece, st, tr) => (target - tr >= piece ? target : st.find((s) => s - tr >= piece))),
  ];
  let best = null;
  for (const openStock of candidates) {
    const res = packWithStrategy(pieces, stocks, kerf, trimTotal, openStock);
    if (!best || res.totalStockTicks < best.totalStockTicks || (res.totalStockTicks === best.totalStockTicks && res.boards.length < best.boards.length)) {
      best = res;
    }
  }
  return best;
}

const args = process.argv.slice(2);
if (args.includes("--test")) {
  const dir = dirname(fileURLToPath(import.meta.url));
  const cases = JSON.parse(readFileSync(join(dir, "../test-cases/kerf-edge-cases.json"), "utf8"));
  for (const tc of cases) {
    const res = optimize(tc);
    if (res.boards.length !== tc.expectedBoards) {
      throw new Error(`FAIL ${tc.name}: got ${res.boards.length} boards, expected ${tc.expectedBoards}`);
    }
    if (tc.expectedStockLengths) {
      const got = res.boards.map((b) => b.stock / TICKS_PER_INCH);
      if (JSON.stringify(got) !== JSON.stringify(tc.expectedStockLengths)) {
        throw new Error(`FAIL ${tc.name}: stock ${got} != ${tc.expectedStockLengths}`);
      }
    }
    console.log(`PASS ${tc.name} (${res.boards.length} boards, offcut ${fmtIn(res.totalOffcutTicks)})`);
  }
} else if (args.length > 0) {
  const get = (flag, def) => {
    const i = args.indexOf(flag);
    return i >= 0 && args[i + 1] ? args[i + 1] : def;
  };
  const stockInches = get("--stock", "96").split(",").map(Number);
  const kerfInches = Number(get("--kerf", "0.125"));
  const trimPerEndInches = Number(get("--trim", "0"));
  const parts = get("--parts", "48x2").split(",").map((item) => {
    const [length, qty = "1"] = item.toLowerCase().split("x");
    return { length: Number(length), qty: Number(qty) };
  });
  const res = optimize({ stockInches, kerfInches, trimPerEndInches, parts });
  console.log(`Boards to buy: ${res.boards.length} (total ${fmtIn(res.totalStockTicks)}, offcut ${fmtIn(res.totalOffcutTicks)})`);
  res.boards.forEach((b, i) => {
    console.log(`  B${String(i + 1).padStart(2, "0")} [${fmtIn(b.stock)}]: ${b.cuts.map(fmtIn).join(" + ")}  (leftover ${fmtIn(b.rem)})`);
  });
}
