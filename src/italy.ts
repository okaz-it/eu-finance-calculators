/**
 * Italy (2026) — Verified VAT (IVA) calculator & Codice Fiscale validator.
 * Interactive online tools: https://calcolaitalia.it/
 * Official sources: Agenzia delle Entrate (D.P.R. 633/1972, D.M. 12 marzo 1974).
 */

export const ITALY_IVA_RATES = [22, 10, 5, 4, 0] as const;

export type IvaModeIT = "aggiungi" | "scorporo" | "da_iva";

export interface IvaInputIT {
  importo: number;
  aliquota: number;
  mode: IvaModeIT;
}

export interface IvaResultIT {
  mode: IvaModeIT;
  aliquota: number;
  imponibile: number;
  iva: number;
  totale: number;
}

export type IvaOutputIT = { ok: true; result: IvaResultIT } | { ok: false; error: string };

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateIvaIT(input: IvaInputIT): IvaOutputIT {
  const { importo, aliquota, mode } = input;
  if (typeof importo !== "number" || !Number.isFinite(importo) || importo <= 0) {
    return { ok: false, error: "Importo non valido: inserisci un numero positivo maggiore di zero." };
  }
  if (typeof aliquota !== "number" || !Number.isFinite(aliquota) || aliquota < 0 || aliquota > 100) {
    return { ok: false, error: "Aliquota IVA non valida: inserisci un valore tra 0% e 100%." };
  }
  if (mode === "da_iva" && aliquota <= 0) {
    return { ok: false, error: "Per calcolare da importo IVA l'aliquota deve essere maggiore di 0%." };
  }

  const rate = aliquota / 100;
  if (mode === "aggiungi") {
    const imponibile = round2(importo);
    const iva = round2(imponibile * rate);
    return { ok: true, result: { mode, aliquota, imponibile, iva, totale: round2(imponibile + iva) } };
  }
  if (mode === "scorporo") {
    const totale = round2(importo);
    const imponibile = round2(totale / (1 + rate));
    return { ok: true, result: { mode, aliquota, imponibile, iva: round2(totale - imponibile), totale } };
  }
  const iva = round2(importo);
  const imponibile = round2(iva / rate);
  return { ok: true, result: { mode, aliquota, imponibile, iva, totale: round2(imponibile + iva) } };
}

// Italian Codice Fiscale control character (D.M. 12 marzo 1974)
const ODD: Record<string, number> = {
  "0": 1, "1": 0, "2": 5, "3": 7, "4": 9, "5": 13, "6": 15, "7": 17, "8": 19, "9": 21,
  A: 1, B: 0, C: 5, D: 7, E: 9, F: 13, G: 15, H: 17, I: 19, J: 21,
  K: 2, L: 4, M: 18, N: 20, O: 11, P: 3, Q: 6, R: 8, S: 12, T: 14,
  U: 16, V: 10, W: 22, X: 25, Y: 24, Z: 23,
};

const EVEN: Record<string, number> = {
  "0": 0, "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9,
  A: 0, B: 1, C: 2, D: 3, E: 4, F: 5, G: 6, H: 7, I: 8, J: 9,
  K: 10, L: 11, M: 12, N: 13, O: 14, P: 15, Q: 16, R: 17, S: 18, T: 19,
  U: 20, V: 21, W: 22, X: 23, Y: 24, Z: 25,
};

const REMAINDER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const DIGIT_TO_LETTER: Record<string, string> = {
  "0": "L", "1": "M", "2": "N", "3": "P", "4": "Q",
  "5": "R", "6": "S", "7": "T", "8": "U", "9": "V",
};
const LETTER_TO_DIGIT: Record<string, string> = Object.fromEntries(
  Object.entries(DIGIT_TO_LETTER).map(([d, l]) => [l, d]),
);
const NUMERIC_POSITIONS = [6, 7, 9, 10, 12, 13, 14] as const;
const CF_FORMAT = /^[A-Z]{6}[0-9LMNPQRSTUV]{2}[ABCDEHLMPRST][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z]$/;

export function computeCodiceFiscaleControlChar(first15: string): string {
  if (first15.length !== 15) {
    throw new Error(`computeCodiceFiscaleControlChar requires 15 chars, got ${first15.length}`);
  }
  const upper = first15.toUpperCase();
  let sum = 0;
  for (let i = 0; i < 15; i++) {
    const ch = upper[i]!;
    const table = (i + 1) % 2 === 1 ? ODD : EVEN;
    const value = table[ch];
    if (value === undefined) {
      throw new Error(`Invalid character "${ch}" at position ${i + 1}`);
    }
    sum += value;
  }
  return REMAINDER[sum % 26]!;
}

export function decodeOmocodia(cfFirst15: string): { canonical: string; hasOmocodia: boolean } {
  if (cfFirst15.length !== 15) {
    throw new Error("decodeOmocodia requires 15 chars");
  }
  const chars = cfFirst15.toUpperCase().split("");
  let hasOmocodia = false;
  for (const pos of NUMERIC_POSITIONS) {
    const ch = chars[pos]!;
    if (/[0-9]/.test(ch)) continue;
    const digit = LETTER_TO_DIGIT[ch];
    if (digit) {
      chars[pos] = digit;
      hasOmocodia = true;
    } else {
      throw new Error(`Invalid omocodia character "${ch}" at position ${pos + 1}`);
    }
  }
  return { canonical: chars.join(""), hasOmocodia };
}

export type CodiceFiscaleValidationResult =
  | { ok: true; codiceFiscale: string; hasOmocodia: boolean }
  | { ok: false; error: string };

export function validateCodiceFiscale(raw: string): CodiceFiscaleValidationResult {
  if (typeof raw !== "string") return { ok: false, error: "Codice fiscale non valido" };
  const cf = raw.replace(/\s+/g, "").toUpperCase();
  if (cf.length !== 16) {
    return { ok: false, error: "Il codice fiscale deve essere di 16 caratteri" };
  }
  if (!CF_FORMAT.test(cf)) {
    return { ok: false, error: "Formato del codice fiscale non valido" };
  }
  let hasOmocodia = false;
  try {
    hasOmocodia = decodeOmocodia(cf.slice(0, 15)).hasOmocodia;
  } catch (e: unknown) {
    return { ok: false, error: e instanceof Error ? e.message : "Codice non valido" };
  }
  const expected = computeCodiceFiscaleControlChar(cf.slice(0, 15));
  if (expected !== cf[15]) {
    return {
      ok: false,
      error: `Carattere di controllo errato (atteso "${expected}", trovato "${cf[15]}")`,
    };
  }
  return { ok: true, codiceFiscale: cf, hasOmocodia };
}
