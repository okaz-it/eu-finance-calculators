# EU Finance Calculators (2026)

Zero-dependency TypeScript library with verified 2026 tax & financial formulas for **Italy, Switzerland, Germany, Austria, and Spain**.

Extracted from our free, no-registration consumer-finance calculator network.

## Live Online Calculators

| Country | Site | Flagship Calculators |
| :--- | :--- | :--- |
| 🇮🇹 Italy | [calcolaitalia.it](https://calcolaitalia.it/) | [Stipendio Netto 2026](https://calcolaitalia.it/stipendio-netto/), [Codice Fiscale](https://calcolaitalia.it/codice-fiscale/), [Calcolo Mutuo](https://calcolaitalia.it/mutuo/calcolo-rata/), [Calcolo IVA](https://calcolaitalia.it/calcolo-iva/) |
| 🇨🇭 Switzerland | [helvetiacalc.ch](https://helvetiacalc.ch/) | [Lohnrechner 2026](https://helvetiacalc.ch/lohnrechner/), [26-Kantone-Vergleich](https://helvetiacalc.ch/lohnrechner/kantone/), [Säule 3a](https://helvetiacalc.ch/saeule-3a/), [Hypothek](https://helvetiacalc.ch/hypothek/) |
| 🇩🇪 Germany | [rechnerdeutschland.de](https://rechnerdeutschland.de/) | [Brutto-Netto 2026](https://rechnerdeutschland.de/brutto-netto/), [Minijob 2026](https://rechnerdeutschland.de/minijob/), [Baufinanzierung](https://rechnerdeutschland.de/baufinanzierung/), [MwSt](https://rechnerdeutschland.de/mwst/) |
| 🇦🇹 Austria | [rechneroesterreich.at](https://rechneroesterreich.at/) | [Brutto-Netto (14 Gehälter)](https://rechneroesterreich.at/brutto-netto/), [NoVA 2026](https://rechneroesterreich.at/nova/), [Kreditrechner](https://rechneroesterreich.at/kredit/), [USt](https://rechneroesterreich.at/ust/) |
| 🇪🇸 Spain | [calculaespana.es](https://calculaespana.es/) | [Sueldo Neto 2026](https://calculaespana.es/sueldo-neto/), [Cuota Autónomos](https://calculaespana.es/autonomos/), [Hipoteca](https://calculaespana.es/hipoteca/), [IVA + IRPF](https://calculaespana.es/iva/) |

## Included Modules

- **Italy (`src/italy.ts`)** — `calculateIvaIT` (22%, 10%, 5%, 4%, 0%; forward, reverse *scorporo*, and *da IVA*) + `validateCodiceFiscale` & `computeCodiceFiscaleControlChar` (with *omocodia* decoding)
- **Switzerland (`src/switzerland.ts`)** — `calculateMwstCH` (`8.1%`, `2.6%`, `3.8%` ESTV rates)
- **Germany (`src/germany.ts`)** — `calculateMwstDE` (`19%`, `7%`) + `calculateMinijobDE2026` (`603 €/month` threshold, `13.90 €/h` minimum wage, 3.6% RV contribution, Midijob transition zone)
- **Austria (`src/austria.ts`)** — `calculateUstAT` (`20%`, `13%`, `10%`) + `calculateNovaAT2026` (WLTP CO₂ tax formula with `94 g/km` deduction, `155 g/km` malus, `350 €` fixed deduction, EV exemption)
- **Spain (`src/spain.ts`)** — `calculateIvaES` (`21%`, `10%`, `4%`, `0%`) with optional `7%`/`15%` IRPF invoice withholding

## Quick Usage

```ts
import {
  calculateIvaIT,
  validateCodiceFiscale,
  calculateMwstCH,
  calculateMinijobDE2026,
  calculateNovaAT2026,
  calculateIvaES,
} from "eu-finance-calculators";

console.log(calculateIvaIT({ importo: 100, aliquota: 22, mode: "aggiungi" }));
console.log(validateCodiceFiscale("RSSMRA70A01H501S"));
console.log(calculateMwstCH({ amount: 1000, ratePct: 8.1, mode: "net_to_gross" }));
console.log(calculateMinijobDE2026({ bruttoMonat: 603, rvBefreiung: false }));
console.log(calculateNovaAT2026({ nettoPreis: 30000, co2GrammProKm: 134 }));
console.log(calculateIvaES({ importe: 1000, tipoIva: 21, modo: "sumar", retencionIrpf: 15 }));
```

## Embed Free Calculators on Your Blog

All flagship calculators can be embedded via a responsive `<iframe>` with zero registration or ads:

```html
<iframe src="https://helvetiacalc.ch/embed/lohnrechner/" width="100%" height="760" style="border:1px solid #e2e8f0;border-radius:12px;" loading="lazy" title="Lohnrechner Schweiz 2026"></iframe>
<p style="font-size:12px;color:#64748b;margin-top:6px;">Rechner bereitgestellt von <a href="https://helvetiacalc.ch/lohnrechner/" target="_blank" rel="noopener">helvetiacalc.ch</a></p>
```

Available widget endpoints:
- Italy: `calcolaitalia.it/embed/stipendio-netto/`, `/embed/mutuo/`, `/embed/codice-fiscale/`
- Switzerland: `helvetiacalc.ch/embed/lohnrechner/`, `/embed/saeule-3a/`, `/embed/hypothek/`
- Germany: `rechnerdeutschland.de/embed/brutto-netto/`, `/embed/baufinanzierung/`, `/embed/minijob/`
- Austria: `rechneroesterreich.at/embed/brutto-netto/`, `/embed/nova/`, `/embed/kredit/`
- Spain: `calculaespana.es/embed/sueldo-neto/`, `/embed/autonomos/`, `/embed/hipoteca/`

## Official Government Sources

- 🇮🇹 [Agenzia delle Entrate](https://www.agenziaentrate.gov.it/) (D.P.R. 633/1972, D.M. 12 marzo 1974)
- 🇨🇭 [ESTV — Eidgenössische Steuerverwaltung](https://www.estv.admin.ch/)
- 🇩🇪 [BMF Deutschland](https://www.bundesfinanzministerium.de/) & [Minijob-Zentrale](https://www.minijob-zentrale.de/)
- 🇦🇹 [BMF Österreich](https://www.bmf.gv.at/) (UStG 1994, NoVAG 1991)
- 🇪🇸 [Agencia Tributaria (AEAT)](https://sede.agenciatributaria.gob.es/)

## Disclaimer & License

These formulas are provided for informational estimation purposes only and do not constitute formal tax or legal advice. Always verify binding figures with the relevant national tax authority or a licensed advisor.

MIT License © 2026 okaz-it
