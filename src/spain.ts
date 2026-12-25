/**
 * Spain (2026) — Verified IVA calculator with optional IRPF invoice withholding.
 * Interactive online tools: https://calculaespana.es/
 * Official source: Agencia Tributaria (AEAT).
 */

export type TipoIvaEspana = 21 | 10 | 4 | 0;
export type ModoIvaES = "sumar" | "desglosar";

export interface IvaInputES {
  importe: number;
  tipoIva: TipoIvaEspana;
  modo: ModoIvaES;
  retencionIrpf?: 0 | 7 | 15;
}

export interface IvaResultES {
  modo: ModoIvaES;
  tipoIva: TipoIvaEspana;
  baseImponible: number;
  cuotaIva: number;
  totalConIva: number;
  retencionIrpfPorcentaje: 0 | 7 | 15;
  cuotaIrpf: number;
  totalFacturaConIrpf: number;
}

export const SPAIN_IVA_RATES = [21, 10, 4, 0] as const;

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateIvaES(input: IvaInputES): IvaResultES {
  const importe = Math.max(0, Number(input.importe) || 0);
  const tipoIva: TipoIvaEspana =
    input.tipoIva === 10 || input.tipoIva === 4 || input.tipoIva === 0 ? input.tipoIva : 21;
  const modo: ModoIvaES = input.modo === "desglosar" ? "desglosar" : "sumar";
  const retencionIrpf: 0 | 7 | 15 =
    input.retencionIrpf === 15 ? 15 : input.retencionIrpf === 7 ? 7 : 0;

  let baseImponible = 0;
  let cuotaIva = 0;
  let totalConIva = 0;

  if (modo === "sumar") {
    baseImponible = round2(importe);
    cuotaIva = round2(baseImponible * (tipoIva / 100));
    totalConIva = round2(baseImponible + cuotaIva);
  } else {
    totalConIva = round2(importe);
    baseImponible = round2(totalConIva / (1 + tipoIva / 100));
    cuotaIva = round2(totalConIva - baseImponible);
  }

  const cuotaIrpf = round2(baseImponible * (retencionIrpf / 100));
  return {
    modo,
    tipoIva,
    baseImponible,
    cuotaIva,
    totalConIva,
    retencionIrpfPorcentaje: retencionIrpf,
    cuotaIrpf,
    totalFacturaConIrpf: round2(baseImponible + cuotaIva - cuotaIrpf),
  };
}
