# WattRun Calc

**15 free browser-based home electricity cost and backup power calculators for U.S. households.**

Live site: [https://wattruncalc.com](https://wattruncalc.com)

---

## Why WattRun Calc

Most online wattage calculators divide battery Wh directly by device watts or multiply nameplate amps by 24 hours. WattRun Calc models real-world residential electrical behavior directly in your browser with zero sign-ups, accounts, or server-side tracking:

- **50-State + DC Utility Rates:** Preloaded with U.S. Energy Information Administration (EIA) residential electricity benchmarks plus custom $/kWh override for Time-of-Use (TOU) plans.
- **Realistic Inverter & Battery Math:** Accounts for 85% AC inverter conversion efficiency, 12W to 20W AC idle tare draw, and 12V/24V DC efficiency comparisons.
- **Duty Cycles & Starting Surges:** Factors in refrigerator compressor cycles, thermostat cycling for space heaters and AC units, and locked-rotor motor surge loads.
- **NEC 80% Continuous Load Headroom:** Built-in breaker capacity reference for 15A, 20A, 30A, 50A, and 60A U.S. residential circuits.

---

## All 15 Free Calculators

### Household Appliance Electricity Costs
1. [Appliance Electricity Cost Calculator](https://wattruncalc.com/tools/appliance-electricity-cost-calculator/) — Hourly, daily, monthly, and annual kWh cost by U.S. state.
2. [Space Heater Electricity Cost Calculator](https://wattruncalc.com/tools/space-heater-electricity-cost-calculator/) — Overnight and winter heating bills for 750W to 1,500W heaters with thermostat duty cycles.
3. [Air Conditioner & Window AC Cost Calculator](https://wattruncalc.com/tools/air-conditioner-electricity-cost-calculator/) — Window, portable, and central AC summer bills from BTU and EER/CEER ratings.
4. [Pool Pump Electricity Cost Calculator](https://wattruncalc.com/tools/pool-pump-electricity-cost-calculator/) — Single-speed vs. variable-speed pump operating costs and savings.
5. [Clothes Dryer Electricity Cost Calculator](https://wattruncalc.com/tools/clothes-dryer-electricity-cost-calculator/) — Cost per load and annual comparison against heat pump dryers.
6. [Dehumidifier Electricity Cost Calculator](https://wattruncalc.com/tools/dehumidifier-electricity-cost-calculator/) — 30-pint, 50-pint, and 70-pint basement dehumidifier monthly kWh estimates.
7. [PC, Gaming Rig & Home NAS Cost Calculator](https://wattruncalc.com/tools/pc-nas-electricity-cost-calculator/) — Active gaming, idle, sleep, and 24/7 home server power bills.

### Backup Power & Portable Power Stations
8. [Portable Power Station Runtime Calculator](https://wattruncalc.com/tools/portable-power-station-runtime-calculator/) — Real AC and DC runtime with 85% inverter efficiency and idle draw.
9. [Backup Generator Wattage Calculator](https://wattruncalc.com/tools/backup-generator-wattage-calculator/) — Multi-appliance running watts, starting surge sizing, and propane derating.
10. [CPAP Battery Runtime Calculator](https://wattruncalc.com/tools/cpap-battery-runtime-calculator/) — Multi-night DC vs. AC runtime with heated humidifier and tube toggle.
11. [Refrigerator Backup Power Calculator](https://wattruncalc.com/tools/refrigerator-backup-power-calculator/) — Outage runtime using compressor duty cycles and startup surge headroom.
12. [Sump Pump Backup Battery Calculator](https://wattruncalc.com/tools/sump-pump-backup-battery-calculator/) — Storm pump cycle capacity comparing AGM vs. LiFePO4 12V batteries.

### Energy Savings & Electrical Converters
13. [EV Home Charging vs. Gas Calculator](https://wattruncalc.com/tools/ev-charging-vs-gas-calculator/) — Level 1 and Level 2 home charging costs with 10% charging loss vs. gasoline.
14. [Heat Pump Water Heater Savings Calculator](https://wattruncalc.com/tools/heat-pump-water-heater-savings-calculator/) — Annual utility savings and payback period vs. standard electric tanks.
15. [Watts, Amps, Volts & kWh Converter](https://wattruncalc.com/tools/watts-amps-volts-kwh-calculator/) — Ohm's law, Ah to Wh conversions, and NEC 80% circuit breaker limits.

---

## Tech Stack & Local Development

Built with **Astro 7**, static TypeScript/JavaScript calculators, and zero external font dependencies, deployed on Cloudflare Pages.

```bash
npm install
npm run dev
npm run build
```

## Guides & Contact

- Energy & Backup Guides: [https://wattruncalc.com/guides/](https://wattruncalc.com/guides/)
- Editorial Contact: `contact@wattruncalc.com`
