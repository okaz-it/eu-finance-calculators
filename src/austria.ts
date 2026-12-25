/**
 * Austria (2026) — Verified USt calculator & NoVA 2026 CO2 tax formula.
 * Interactive online tools: https://rechneroesterreich.at/
 * Official sources: BMF Austria (UStG 1994, NoVAG 1991 § 6).
 */

export const AUSTRIAN_UST_RATES = [20, 13, 10] as const;
export type UstRichtungAT = "netto-zu-brutto" | "brutto-zu-netto";

export interface UstInputAT {
  betrag: number;
  steuersatz: number;
  richtung: UstRichtungAT;
}

export interface UstResultAT {
  netto: number;
  ustBetrag: number;
  brutto: number;
  steuersatz: number;
  richtung: UstRichtungAT;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateUstAT(input: UstInputAT): UstResultAT {
  const betrag = Math.max(0, Number.isFinite(input.betrag) ? input.betrag : 0);
  const steuersatz = Math.max(0, Math.min(100, Number.isFinite(input.steuersatz) ? input.steuersatz : 20));
  const rate = steuersatz / 100;

  let netto: number;
  let brutto: number;
  let ustBetrag: number;
  if (input.richtung === "netto-zu-brutto") {
    netto = betrag;
    ustBetrag = netto * rate;
    brutto = netto + ustBetrag;
  } else {
    brutto = betrag;
    netto = brutto / (1 + rate);
    ustBetrag = brutto - netto;
  }

  return {
    netto: round2(netto),
    ustBetrag: round2(ustBetrag),
    brutto: round2(brutto),
    steuersatz: round2(steuersatz),
    richtung: input.richtung,
  };
}

export const NOVA_PARAMS_AT_2026 = {
  abzugsbetragPkw: 94,
  hoechststeuersatz: 80,
  malusGrenze: 155,
  malusProGramm: 80,
  fixabzug: 350,
  ustSatz: 0.2,
} as const;

export type FahrzeugArtAT = "pkw" | "elektro";

export interface NovaInputAT {
  nettoPreis: number;
  co2GrammProKm: number;
  fahrzeugArt?: FahrzeugArtAT;
  abzugsbetrag?: number;
}

export interface NovaResultAT {
  nettoPreis: number;
  co2GrammProKm: number;
  istElektro: boolean;
  steuersatzProzent: number;
  novaVorAbzug: number;
  malusBetrag: number;
  fixabzug: number;
  novaBetrag: number;
  ustBetrag: number;
  gesamtpreisBrutto: number;
}

export function calculateNovaAT2026(input: NovaInputAT): NovaResultAT {
  const nettoPreis = Math.max(0, Number.isFinite(input.nettoPreis) ? input.nettoPreis : 0);
  const fahrzeugArt: FahrzeugArtAT = input.fahrzeugArt ?? "pkw";
  const co2 =
    fahrzeugArt === "elektro"
      ? 0
      : Math.max(0, Number.isFinite(input.co2GrammProKm) ? input.co2GrammProKm : 0);
  const istElektro = fahrzeugArt === "elektro" || co2 === 0;
  const abzugsbetrag = input.abzugsbetrag ?? NOVA_PARAMS_AT_2026.abzugsbetragPkw;
  const ustBetrag = nettoPreis * NOVA_PARAMS_AT_2026.ustSatz;

  if (istElektro || nettoPreis === 0) {
    return {
      nettoPreis: round2(nettoPreis),
      co2GrammProKm: 0,
      istElektro,
      steuersatzProzent: 0,
      novaVorAbzug: 0,
      malusBetrag: 0,
      fixabzug: 0,
      novaBetrag: 0,
      ustBetrag: round2(ustBetrag),
      gesamtpreisBrutto: round2(nettoPreis + ustBetrag),
    };
  }

  const rawRate = Math.max(0, (co2 - abzugsbetrag) / 5);
  const steuersatzProzent = Math.min(NOVA_PARAMS_AT_2026.hoechststeuersatz, Math.round(rawRate));
  const novaVorAbzug = nettoPreis * (steuersatzProzent / 100);
  const malusBetrag =
    co2 > NOVA_PARAMS_AT_2026.malusGrenze
      ? (co2 - NOVA_PARAMS_AT_2026.malusGrenze) * NOVA_PARAMS_AT_2026.malusProGramm
      : 0;
  const rawNova = novaVorAbzug + malusBetrag;
  const appliedFixabzug = rawNova > 0 ? Math.min(rawNova, NOVA_PARAMS_AT_2026.fixabzug) : 0;
  const novaBetrag = Math.max(0, rawNova - NOVA_PARAMS_AT_2026.fixabzug);

  return {
    nettoPreis: round2(nettoPreis),
    co2GrammProKm: round2(co2),
    istElektro: false,
    steuersatzProzent,
    novaVorAbzug: round2(novaVorAbzug),
    malusBetrag: round2(malusBetrag),
    fixabzug: round2(appliedFixabzug),
    novaBetrag: round2(novaBetrag),
    ustBetrag: round2(ustBetrag),
    gesamtpreisBrutto: round2(nettoPreis + ustBetrag + novaBetrag),
  };
}
