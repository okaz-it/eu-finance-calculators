/**
 * Germany (2026) — Verified MwSt calculator & Minijob/Midijob 2026 calculator.
 * Interactive online tools: https://rechnerdeutschland.de/
 * Official sources: BMF Germany, Minijob-Zentrale (2026 thresholds).
 */

export const MWST_DE_RATES = [19, 7] as const;
export type MwstModeDE = "netto-zu-brutto" | "brutto-zu-netto";

export interface MwstInputDE {
  betrag: number;
  steuersatzPercent: number;
  modus: MwstModeDE;
}

export interface MwstResultDE {
  netto: number;
  mwst: number;
  brutto: number;
  steuersatzPercent: number;
  modus: MwstModeDE;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateMwstDE(input: MwstInputDE): MwstResultDE {
  const safeBetrag = Math.max(0, Number.isFinite(input.betrag) ? input.betrag : 0);
  const ratePct = Math.max(0, Math.min(100, Number.isFinite(input.steuersatzPercent) ? input.steuersatzPercent : 19));
  const rate = ratePct / 100;

  if (input.modus === "netto-zu-brutto") {
    const netto = round2(safeBetrag);
    const mwst = round2(netto * rate);
    return { netto, mwst, brutto: round2(netto + mwst), steuersatzPercent: ratePct, modus: input.modus };
  }
  const brutto = round2(safeBetrag);
  const netto = round2(brutto / (1 + rate));
  return { netto, mwst: round2(brutto - netto), brutto, steuersatzPercent: ratePct, modus: input.modus };
}

export type BeschaeftigungsTypDE = "minijob" | "midijob" | "regulaer";

export const MINIJOB_DE_2026 = {
  mindestlohn: 13.9,
  minijobGrenzeMonat: 603,
  minijobGrenzeJahr: 7236,
  midijobObergrenzeMonat: 2000,
  rvEigenanteilSatz: 0.036,
  rvMindestbemessungMonat: 175,
  agPauschaleKv: 0.13,
  agPauschaleRv: 0.15,
  agPauschsteuer: 0.02,
  agUmlagen: 0.011,
  regulaerAnSvSatz: 0.2095,
} as const;

export interface MinijobInputDE {
  bruttoMonat: number;
  stundenProMonat?: number;
  rvBefreiung: boolean;
}

export interface MinijobResultDE {
  typ: BeschaeftigungsTypDE;
  bruttoMonat: number;
  bruttoJahr: number;
  nettoMonat: number;
  nettoJahr: number;
  anAbgabenMonat: number;
  rvEigenanteilMonat: number;
  agGesamtkostenMonat: number;
  agAbgabenMonat: number;
  maxStundenBeiMindestlohn: number;
  effektiverStundenlohn: number | null;
  mindestlohnEingehalten: boolean | null;
  abstandZurMinijobGrenze: number;
}

export function calculateMinijobDE2026(input: MinijobInputDE): MinijobResultDE {
  const bruttoMonat = Number.isFinite(input.bruttoMonat) ? Math.max(0, round2(input.bruttoMonat)) : 0;
  const bruttoJahr = round2(bruttoMonat * 12);

  let typ: BeschaeftigungsTypDE = "minijob";
  if (bruttoMonat > MINIJOB_DE_2026.midijobObergrenzeMonat) {
    typ = "regulaer";
  } else if (bruttoMonat > MINIJOB_DE_2026.minijobGrenzeMonat) {
    typ = "midijob";
  }

  let anAbgabenMonat = 0;
  let rvEigenanteilMonat = 0;
  let agAbgabenMonat = 0;

  if (bruttoMonat === 0) {
    anAbgabenMonat = 0;
    rvEigenanteilMonat = 0;
    agAbgabenMonat = 0;
  } else if (typ === "minijob") {
    if (!input.rvBefreiung) {
      const rvBasis = Math.max(bruttoMonat, MINIJOB_DE_2026.rvMindestbemessungMonat);
      rvEigenanteilMonat =
        bruttoMonat < MINIJOB_DE_2026.rvMindestbemessungMonat
          ? round2(rvBasis * 0.186 - bruttoMonat * MINIJOB_DE_2026.agPauschaleRv)
          : round2(bruttoMonat * MINIJOB_DE_2026.rvEigenanteilSatz);
    }
    anAbgabenMonat = rvEigenanteilMonat;
    agAbgabenMonat = round2(
      bruttoMonat *
        (MINIJOB_DE_2026.agPauschaleKv +
          MINIJOB_DE_2026.agPauschaleRv +
          MINIJOB_DE_2026.agPauschsteuer +
          MINIJOB_DE_2026.agUmlagen),
    );
  } else if (typ === "midijob") {
    const span = MINIJOB_DE_2026.midijobObergrenzeMonat - MINIJOB_DE_2026.minijobGrenzeMonat;
    const progress = (bruttoMonat - MINIJOB_DE_2026.minijobGrenzeMonat) / span;
    const beitragspflichtigesEntgeltAn = progress * MINIJOB_DE_2026.midijobObergrenzeMonat;
    anAbgabenMonat = round2(beitragspflichtigesEntgeltAn * MINIJOB_DE_2026.regulaerAnSvSatz);
    agAbgabenMonat = round2(bruttoMonat * 0.21);
  } else {
    anAbgabenMonat = round2(bruttoMonat * MINIJOB_DE_2026.regulaerAnSvSatz);
    agAbgabenMonat = round2(bruttoMonat * 0.2095);
  }

  const nettoMonat = round2(Math.max(0, bruttoMonat - anAbgabenMonat));
  const nettoJahr = round2(nettoMonat * 12);
  const agGesamtkostenMonat = round2(bruttoMonat + agAbgabenMonat);
  const maxStundenBeiMindestlohn =
    Math.floor((MINIJOB_DE_2026.minijobGrenzeMonat / MINIJOB_DE_2026.mindestlohn) * 100) / 100;

  let effektiverStundenlohn: number | null = null;
  let mindestlohnEingehalten: boolean | null = null;
  if (input.stundenProMonat !== undefined && Number.isFinite(input.stundenProMonat) && input.stundenProMonat > 0) {
    effektiverStundenlohn = round2(bruttoMonat / input.stundenProMonat);
    mindestlohnEingehalten = effektiverStundenlohn >= MINIJOB_DE_2026.mindestlohn;
  }

  return {
    typ,
    bruttoMonat,
    bruttoJahr,
    nettoMonat,
    nettoJahr,
    anAbgabenMonat,
    rvEigenanteilMonat,
    agGesamtkostenMonat,
    agAbgabenMonat,
    maxStundenBeiMindestlohn,
    effektiverStundenlohn,
    mindestlohnEingehalten,
    abstandZurMinijobGrenze: round2(MINIJOB_DE_2026.minijobGrenzeMonat - bruttoMonat),
  };
}
