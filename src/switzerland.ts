/**
 * Switzerland (2026) — Verified MWST (VAT) calculator.
 * Interactive online tools: https://helvetiacalc.ch/
 * Official source: ESTV (Eidgenössische Steuerverwaltung).
 */

export const MWST_CH_2026 = {
  /** Normalsatz (Standard rate): 8.1% */
  NORMAL: 8.1,
  /** Reduzierter Satz (Reduced rate: food, books, medicine, etc.): 2.6% */
  REDUCED: 2.6,
  /** Sondersatz für Beherbergung (Accommodation rate): 3.8% */
  ACCOMMODATION: 3.8,
} as const;

export type MwstModeCH = "net_to_gross" | "gross_to_net";

export interface MwstInputCH {
  amount: number;
  ratePct: number;
  mode: MwstModeCH;
}

export interface MwstResultCH {
  netAmount: number;
  vatAmount: number;
  grossAmount: number;
  ratePct: number;
  mode: MwstModeCH;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateMwstCH(input: MwstInputCH): MwstResultCH {
  const safeAmount = Math.max(0, Number.isFinite(input.amount) ? input.amount : 0);
  const ratePct = Math.max(0, Math.min(100, Number.isFinite(input.ratePct) ? input.ratePct : MWST_CH_2026.NORMAL));
  const rate = ratePct / 100;

  if (input.mode === "net_to_gross") {
    const netAmount = round2(safeAmount);
    const vatAmount = round2(netAmount * rate);
    return { netAmount, vatAmount, grossAmount: round2(netAmount + vatAmount), ratePct, mode: input.mode };
  }
  const grossAmount = round2(safeAmount);
  const netAmount = round2(grossAmount / (1 + rate));
  return { netAmount, vatAmount: round2(grossAmount - netAmount), grossAmount, ratePct, mode: input.mode };
}
