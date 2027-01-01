/**
 * Affiliate hardware recommendation catalog for WattRun Calc.
 * IMPORTANT:
 * 1. Never hardcode USD prices (Amazon Associates policy compliance).
 * 2. Replace AMAZON_ASSOCIATES_TAG below with your real Amazon tracking ID once approved.
 */

export const AMAZON_ASSOCIATES_TAG = "wattruncalc-20";
export const AMAZON_CTA_LABEL = "Check Current Price on Amazon";

export interface GearItem {
	id: string;
	categoryTag: string;
	name: string;
	specHighlight: string;
	bestFor: string;
	amazonQuery: string;
	directUrl?: string;
}

export function getGearUrl(item: GearItem): string {
	if (item.directUrl) return item.directUrl;
	const params = new URLSearchParams({
		k: item.amazonQuery,
		tag: AMAZON_ASSOCIATES_TAG,
	});
	return `https://www.amazon.com/s?${params.toString()}`;
}

export const GEAR_CATALOG: Record<string, GearItem> = {
	// ===== Electricity Meters & Smart Plugs =====
	killAWattMeter: {
		id: "killAWattMeter",
		categoryTag: "Wattage Verification",
		name: "P3 Kill A Watt Electricity Usage Monitor",
		specHighlight: "120V AC plug-in meter · Measures live watts & cumulative kWh",
		bestFor: "Measuring exact appliance draw instead of guessing nameplate ratings",
		amazonQuery: "P3 Kill A Watt electricity usage monitor P4400",
	},
	smartEnergyPlug: {
		id: "smartEnergyPlug",
		categoryTag: "Auto Schedule & Tracking",
		name: "Kasa Smart Plug Mini with Energy Monitoring",
		specHighlight: "15A max load · App schedules & real-time kWh tracking",
		bestFor: "Cutting standby waste and scheduling lights, NAS, or humidifiers",
		amazonQuery: "Kasa Smart Plug energy monitoring KP125M",
	},
	wholeHomeMonitor: {
		id: "wholeHomeMonitor",
		categoryTag: "Panel-Level Tracking",
		name: "Emporia Vue Gen 3 Smart Home Energy Monitor",
		specHighlight: "Main panel + circuit CT sensors · Real-time utility rate tracking",
		bestFor: "Tracking 240V loads like AC, dryers, EV chargers, and water heaters",
		amazonQuery: "Emporia Vue Gen 3 smart home energy monitor",
	},

	// ===== Appliance Efficiency Upgrades =====
	oilFilledHeater: {
		id: "oilFilledHeater",
		categoryTag: "Steadier Room Heat",
		name: "DeLonghi Oil-Filled Radiator Space Heater with Eco Mode",
		specHighlight: "600W / 900W / 1500W steps · Digital thermostat cycling",
		bestFor: "Lower overnight wattage cycling in closed bedrooms",
		amazonQuery: "DeLonghi oil filled radiator space heater eco mode",
	},
	inverterWindowAc: {
		id: "inverterWindowAc",
		categoryTag: "Lower Cooling Bill",
		name: "Midea U-Shaped Inverter Window Air Conditioner",
		specHighlight: "Variable-speed DC inverter · High CEER energy rating",
		bestFor: "Cutting window AC kWh consumption compared to fixed-speed units",
		amazonQuery: "Midea U shaped inverter window air conditioner",
	},
	variableSpeedPoolPump: {
		id: "variableSpeedPoolPump",
		categoryTag: "Major Pool Savings",
		name: "Pentair IntelliFlo3 Variable Speed Pool Pump",
		specHighlight: "Programmable low-RPM circulation · Energy Star certified",
		bestFor: "Replacing single-speed pumps that run 8 to 12 hours daily",
		amazonQuery: "variable speed inground pool pump energy star",
	},
	energyStarDehumidifier: {
		id: "energyStarDehumidifier",
		categoryTag: "Basement Efficiency",
		name: "Midea Cube Energy Star Smart Dehumidifier",
		specHighlight: "High moisture removal per kWh · Continuous drain hose option",
		bestFor: "Basements requiring daily humidity control without spiking bills",
		amazonQuery: "Midea Cube Energy Star dehumidifier",
	},
	woolDryerBalls: {
		id: "woolDryerBalls",
		categoryTag: "Shorter Dry Cycles",
		name: "XL New Zealand Wool Dryer Balls (6-Pack)",
		specHighlight: "Improves drum airflow · Reduces average dry cycle time",
		bestFor: "Trimming minutes off every high-wattage electric dryer load",
		amazonQuery: "New Zealand wool dryer balls 6 pack",
	},
	upsBatteryPc: {
		id: "upsBatteryPc",
		categoryTag: "Clean Shutdown & Surge",
		name: "APC Back-UPS Pro Pure Sine Wave UPS (1500VA)",
		specHighlight: "AVR voltage regulation · USB auto-shutdown for PC & NAS",
		bestFor: "Protecting 24/7 home servers and workstations during brownouts",
		amazonQuery: "APC Back-UPS Pro 1500VA sine wave UPS",
	},

	// ===== Portable Power Stations (Tiered by Wh) =====
	powerStation300: {
		id: "powerStation300",
		categoryTag: "Compact LiFePO4 (250 to 500 Wh)",
		name: "EcoFlow RIVER 2 / RIVER 3 Portable Power Station",
		specHighlight: "LiFePO4 cells · Fast AC recharge & regulated 12V DC output",
		bestFor: "Wi-Fi routers, laptops, phones, and 1 to 2 nights of DC CPAP use",
		amazonQuery: "EcoFlow RIVER 3 portable power station LiFePO4",
	},
	powerStation1000: {
		id: "powerStation1000",
		categoryTag: "Midsize LiFePO4 (1000 to 1200 Wh)",
		name: "Jackery Explorer 1000 v2 / EcoFlow DELTA 2 (1024Wh)",
		specHighlight: "1024Wh LiFePO4 · 1500W to 1800W AC inverter · 3000+ cycles",
		bestFor: "Full-size refrigerator backup (10 to 18 hrs) or multi-night CPAP",
		amazonQuery: "EcoFlow DELTA 2 1024Wh LiFePO4 portable power station",
	},
	powerStation2000: {
		id: "powerStation2000",
		categoryTag: "Heavy-Duty LiFePO4 (2000 Wh+)",
		name: "BLUETTI AC200L / EcoFlow DELTA 2 Max (2048Wh)",
		specHighlight: "2048Wh expandable · 2400W AC output · High motor surge handling",
		bestFor: "24+ hour fridge outages, sump pumps, microwaves, and multi-device backup",
		amazonQuery: "BLUETTI AC200L 2048Wh portable power station LiFePO4",
	},
	powerStation3600: {
		id: "powerStation3600",
		categoryTag: "Home Backup Tier (3600 Wh+)",
		name: "EcoFlow DELTA Pro / Anker SOLIX F3800",
		specHighlight: "3600Wh to 3840Wh · Transfer-switch ready · High surge output",
		bestFor: "Multi-day home essential circuits, well pumps, and heavy outage loads",
		amazonQuery: "EcoFlow DELTA Pro 3600Wh portable power station",
	},

	// ===== CPAP Specific =====
	cpapDcConverter: {
		id: "cpapDcConverter",
		categoryTag: "Boost Runtime 25% to 40%",
		name: "12V/24V DC Power Supply Converter for ResMed AirSense 10 / 11",
		specHighlight: "Bypasses AC inverter loss · Plugs into 12V car socket",
		bestFor: "Extending CPAP battery nights without buying a bigger power station",
		amazonQuery: "ResMed AirSense 11 10 DC converter 12V power cord",
	},
	cpapDedicatedBattery: {
		id: "cpapDedicatedBattery",
		categoryTag: "FAA Carry-On Friendly",
		name: "Compact Dedicated CPAP Backup Battery Pack",
		specHighlight: "Lightweight DC pass-through · Auto-switchover during power loss",
		bestFor: "Travel, flights, and bedside overnight outage protection",
		amazonQuery: "CPAP battery backup pack ResMed AirSense",
	},

	// ===== Generators & Sump Pump Backup =====
	inverterGen2500: {
		id: "inverterGen2500",
		categoryTag: "Quiet Portable (2000 to 2500W)",
		name: "Champion / Honda-Class 2500W Dual-Fuel Inverter Generator",
		specHighlight: "Clean sine wave (<3% THD) · Runs on gas or propane",
		bestFor: "Refrigerator, freezer, lights, and electronics with low fuel burn",
		amazonQuery: "2500W dual fuel inverter generator quiet",
	},
	inverterGen4500: {
		id: "inverterGen4500",
		categoryTag: "Midsize Home Backup (4000 to 5500W)",
		name: "Westinghouse / Predator-Class 4500W Dual-Fuel Inverter Generator",
		specHighlight: "30A RV/transfer-switch outlet · Handles sump pump & fridge surges",
		bestFor: "Running multiple kitchen, furnace, and basement circuits at once",
		amazonQuery: "4500W dual fuel inverter generator 30A",
	},
	triFuelGen9000: {
		id: "triFuelGen9000",
		categoryTag: "Whole-Essential Home (8500W+)",
		name: "Westinghouse WGen9500TFc Tri-Fuel Portable Generator",
		specHighlight: "50A transfer switch ready · Gas, propane, or natural gas",
		bestFor: "Central AC, well pumps, electric water heaters, and full panel backup",
		amazonQuery: "9500W tri fuel portable generator 50A",
	},
	sumpPumpBackupKit: {
		id: "sumpPumpBackupKit",
		categoryTag: "Dedicated Automatic Switchover",
		name: "Wayne / Basement Watchdog Battery Backup Sump Pump System",
		specHighlight: "Auto-triggers during grid loss · Works with deep-cycle AGM or LiFePO4",
		bestFor: "Unattended basement flood protection when storms knock out power",
		amazonQuery: "Basement Watchdog battery backup sump pump system",
	},
	lifepo4Battery100Ah: {
		id: "lifepo4Battery100Ah",
		categoryTag: "Long-Life Deep Cycle",
		name: "12V 100Ah LiFePO4 Deep Cycle Battery (1280Wh)",
		specHighlight: "100% usable depth of discharge · 4000+ cycles · Half the weight of AGM",
		bestFor: "Doubling usable sump pump backup cycles over standard lead-acid batteries",
		amazonQuery: "12V 100Ah LiFePO4 deep cycle battery",
	},

	// ===== EV & Water Heater & Converters =====
	evChargerLevel2: {
		id: "evChargerLevel2",
		categoryTag: "Faster Off-Peak Home Charging",
		name: "ChargePoint Home Flex / Emporia Level 2 EV Charger (48A)",
		specHighlight: "240V NEMA 14-50 or hardwired · App off-peak TOU scheduling",
		bestFor: "Maximizing overnight off-peak kWh savings over slow 120V charging",
		amazonQuery: "Emporia Level 2 EV charger 48A UL listed",
	},
	waterHeaterBlanket: {
		id: "waterHeaterBlanket",
		categoryTag: "Low-Cost Standby Fix",
		name: "Reflective Foil Water Heater Insulation Jacket & Pipe Wrap",
		specHighlight: "Reduces tank standby heat loss · 20-minute DIY install",
		bestFor: "Cutting electric tank water heater waste while planning a heat pump upgrade",
		amazonQuery: "water heater insulation blanket jacket electric",
	},
	clampMeter: {
		id: "clampMeter",
		categoryTag: "240V & Circuit Testing",
		name: "Klein Tools CL390 True RMS AC/DC Digital Clamp Meter",
		specHighlight: "Non-contact amp measurement · Tests AC/DC volts and inrush current",
		bestFor: "Verifying real amp draw on 12V batteries, 120V outlets, and 240V appliances",
		amazonQuery: "Klein Tools CL390 AC DC clamp meter",
	},
};

export interface GearClientPayload {
	id: string;
	categoryTag: string;
	name: string;
	specHighlight: string;
	bestFor: string;
	url: string;
	ctaLabel: string;
}

/**
 * 序列化指定的硬件 ID 列表，供前端计算器脚本根据用户算出的结果动态渲染推荐卡
 */
export function buildGearPayload(ids: string[]): Record<string, GearClientPayload> {
	const map: Record<string, GearClientPayload> = {};
	for (const id of ids) {
		const item = GEAR_CATALOG[id];
		if (!item) continue;
		map[id] = {
			id: item.id,
			categoryTag: item.categoryTag,
			name: item.name,
			specHighlight: item.specHighlight,
			bestFor: item.bestFor,
			url: getGearUrl(item),
			ctaLabel: AMAZON_CTA_LABEL,
		};
	}
	return map;
}
