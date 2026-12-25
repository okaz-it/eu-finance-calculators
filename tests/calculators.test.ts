import { describe, expect, it } from "vitest";
import {
  calculateIvaIT,
  computeCodiceFiscaleControlChar,
  validateCodiceFiscale,
  calculateMwstCH,
  MWST_CH_2026,
  calculateMwstDE,
  calculateMinijobDE2026,
  MINIJOB_DE_2026,
  calculateUstAT,
  calculateNovaAT2026,
  calculateIvaES,
} from "../src/index.js";

describe("Italy (2026)", () => {
  it("calculates IVA aggiungi and scorporo at 22%", () => {
    const add = calculateIvaIT({ importo: 100, aliquota: 22, mode: "aggiungi" });
    expect(add.ok).toBe(true);
    if (add.ok) {
      expect(add.result.iva).toBe(22);
      expect(add.result.totale).toBe(122);
    }

    const rev = calculateIvaIT({ importo: 122, aliquota: 22, mode: "scorporo" });
    expect(rev.ok).toBe(true);
    if (rev.ok) {
      expect(rev.result.imponibile).toBe(100);
      expect(rev.result.iva).toBe(22);
    }
  });

  it("validates Italian Codice Fiscale and detects wrong control char", () => {
    const ctrl = computeCodiceFiscaleControlChar("RSSMRA70A01H501");
    expect(ctrl).toBe("S");
    const valid = validateCodiceFiscale("RSSMRA70A01H501S");
    expect(valid.ok).toBe(true);
    const invalid = validateCodiceFiscale("RSSMRA70A01H501A");
    expect(invalid.ok).toBe(false);
  });
});

describe("Switzerland (2026)", () => {
  it("calculates MWST at 8.1% both ways", () => {
    const g = calculateMwstCH({ amount: 1000, ratePct: MWST_CH_2026.NORMAL, mode: "net_to_gross" });
    expect(g.vatAmount).toBe(81);
    expect(g.grossAmount).toBe(1081);

    const n = calculateMwstCH({ amount: 1081, ratePct: MWST_CH_2026.NORMAL, mode: "gross_to_net" });
    expect(n.netAmount).toBe(1000);
    expect(n.vatAmount).toBe(81);
  });
});

describe("Germany (2026)", () => {
  it("calculates MwSt at 19%", () => {
    const res = calculateMwstDE({ betrag: 100, steuersatzPercent: 19, modus: "netto-zu-brutto" });
    expect(res.mwst).toBe(19);
    expect(res.brutto).toBe(119);
  });

  it("classifies Minijob 2026 boundary (603 EUR) and RV deduction", () => {
    const mj = calculateMinijobDE2026({ bruttoMonat: 603, rvBefreiung: false });
    expect(mj.typ).toBe("minijob");
    expect(mj.rvEigenanteilMonat).toBe(21.71);
    expect(mj.nettoMonat).toBe(581.29);
    expect(MINIJOB_DE_2026.mindestlohn).toBe(13.9);

    const midi = calculateMinijobDE2026({ bruttoMonat: 604, rvBefreiung: false });
    expect(midi.typ).toBe("midijob");
  });
});

describe("Austria (2026)", () => {
  it("calculates USt at 20%", () => {
    const res = calculateUstAT({ betrag: 120, steuersatz: 20, richtung: "brutto-zu-netto" });
    expect(res.netto).toBe(100);
    expect(res.ustBetrag).toBe(20);
  });

  it("exempts electric vehicles from NoVA and applies 2026 formula for ICE", () => {
    const ev = calculateNovaAT2026({ nettoPreis: 40000, co2GrammProKm: 0, fahrzeugArt: "elektro" });
    expect(ev.novaBetrag).toBe(0);
    expect(ev.ustBetrag).toBe(8000);
    expect(ev.gesamtpreisBrutto).toBe(48000);

    const ice = calculateNovaAT2026({ nettoPreis: 30000, co2GrammProKm: 134, fahrzeugArt: "pkw" });
    expect(ice.steuersatzProzent).toBe(8);
    expect(ice.novaVorAbzug).toBe(2400);
    expect(ice.novaBetrag).toBe(2050);
  });
});

describe("Spain (2026)", () => {
  it("calculates IVA 21% with 15% IRPF withholding", () => {
    const res = calculateIvaES({ importe: 1000, tipoIva: 21, modo: "sumar", retencionIrpf: 15 });
    expect(res.cuotaIva).toBe(210);
    expect(res.cuotaIrpf).toBe(150);
    expect(res.totalFacturaConIrpf).toBe(1060);
  });
});
