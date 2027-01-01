export type ToolCategoryId =
	| "appliance-cost"
	| "backup-power"
	| "savings-converters";

export interface ToolCategory {
	id: ToolCategoryId;
	name: string;
	shortName: string;
	description: string;
}

export interface ToolMeta {
	slug: string;
	title: string;
	shortTitle: string;
	category: ToolCategoryId;
	summary: string;
	metaDescription: string;
	badge: string;
	featured?: boolean;
	relatedSlugs: string[];
	keywords: string[];
}

export const TOOL_CATEGORIES: ToolCategory[] = [
	{
		id: "appliance-cost",
		name: "Appliance Electricity Cost",
		shortName: "Appliance Cost",
		description:
			"Estimate daily, monthly, and annual utility bills for high-draw household appliances using your exact US state kWh rate.",
	},
	{
		id: "backup-power",
		name: "Backup & Power Station Runtime",
		shortName: "Backup Power",
		description:
			"Size portable power stations, LiFePO4 batteries, and backup generators with real inverter efficiency, compressor duty cycles, and surge watts.",
	},
	{
		id: "savings-converters",
		name: "Savings & Electrical Converters",
		shortName: "Savings & Math",
		description:
			"Compare EV home charging vs gasoline, heat pump water heater payback, and convert watts, amps, volts, and kWh accurately.",
	},
];

export const TOOLS: ToolMeta[] = [
	// ===== Category A: Appliance Electricity Cost (7) =====
	{
		slug: "appliance-electricity-cost-calculator",
		title: "Appliance Electricity Cost Calculator",
		shortTitle: "General Appliance Cost",
		category: "appliance-cost",
		summary:
			"Calculate hourly, daily, monthly, and yearly electricity bills for any household device by watts, hours per day, and US state rate.",
		metaDescription:
			"Calculate exact electricity costs per hour, day, month, and year for any home appliance using US state kWh rates and wattage presets.",
		badge: "Most Used",
		featured: true,
		relatedSlugs: [
			"space-heater-electricity-cost-calculator",
			"air-conditioner-electricity-cost-calculator",
			"watts-amps-volts-kwh-calculator",
			"portable-power-station-runtime-calculator",
		],
		keywords: [
			"appliance electricity cost",
			"electricity cost calculator",
			"how much electricity does",
			"kwh cost",
			"electric bill",
		],
	},
	{
		slug: "space-heater-electricity-cost-calculator",
		title: "Space Heater Electricity Cost Calculator",
		shortTitle: "Space Heater Cost",
		category: "appliance-cost",
		summary:
			"Find the real winter cost of running a 750W or 1500W space heater per night and per month, with thermostat cycling adjustments.",
		metaDescription:
			"Calculate how much a 1500W or 750W space heater costs per hour, night, and month with thermostat duty cycle and US state utility rates.",
		badge: "High Bill Alert",
		featured: true,
		relatedSlugs: [
			"appliance-electricity-cost-calculator",
			"dehumidifier-electricity-cost-calculator",
			"heat-pump-water-heater-savings-calculator",
			"portable-power-station-runtime-calculator",
		],
		keywords: [
			"space heater electricity cost",
			"1500w space heater",
			"space heater cost",
			"electric heater cost",
		],
	},
	{
		slug: "air-conditioner-electricity-cost-calculator",
		title: "Air Conditioner & Window AC Electricity Cost Calculator",
		shortTitle: "AC & Window Unit Cost",
		category: "appliance-cost",
		summary:
			"Estimate summer cooling costs for window AC units, portable ACs, and central air systems based on BTU rating, EER/SEER, and duty cycle.",
		metaDescription:
			"Calculate window AC, portable AC, and central air conditioner electricity cost per day and summer season using BTU size and state kWh rates.",
		badge: "Summer Peak",
		featured: true,
		relatedSlugs: [
			"dehumidifier-electricity-cost-calculator",
			"appliance-electricity-cost-calculator",
			"pool-pump-electricity-cost-calculator",
			"backup-generator-wattage-calculator",
		],
		keywords: [
			"air conditioner electricity cost",
			"window ac cost",
			"central ac electricity",
			"portable ac watts",
			"ac running cost",
		],
	},
	{
		slug: "pool-pump-electricity-cost-calculator",
		title: "Pool Pump Electricity Cost Calculator",
		shortTitle: "Pool Pump Cost",
		category: "appliance-cost",
		summary:
			"Compare single-speed vs variable-speed pool pump electricity costs across swim season months and estimate upgrade payback time.",
		metaDescription:
			"Calculate pool pump electricity cost per month and season, and compare single-speed vs variable-speed pump savings with your US electric rate.",
		badge: "Savings Compare",
		relatedSlugs: [
			"air-conditioner-electricity-cost-calculator",
			"appliance-electricity-cost-calculator",
			"heat-pump-water-heater-savings-calculator",
			"watts-amps-volts-kwh-calculator",
		],
		keywords: [
			"pool pump electricity cost",
			"variable speed pool pump",
			"pool pump watts",
			"pool pump running cost",
		],
	},
	{
		slug: "clothes-dryer-electricity-cost-calculator",
		title: "Clothes Dryer Electricity Cost Calculator",
		shortTitle: "Clothes Dryer Cost",
		category: "appliance-cost",
		summary:
			"Calculate electricity cost per laundry load and per year for standard electric dryers versus heat pump dryers.",
		metaDescription:
			"Calculate electric clothes dryer cost per load, month, and year and compare standard vented dryers vs heat pump dryer savings.",
		badge: "Per-Load Cost",
		relatedSlugs: [
			"appliance-electricity-cost-calculator",
			"heat-pump-water-heater-savings-calculator",
			"dehumidifier-electricity-cost-calculator",
			"watts-amps-volts-kwh-calculator",
		],
		keywords: [
			"clothes dryer electricity cost",
			"dryer cost per load",
			"electric dryer watts",
			"heat pump dryer",
		],
	},
	{
		slug: "dehumidifier-electricity-cost-calculator",
		title: "Dehumidifier Electricity Cost Calculator",
		shortTitle: "Dehumidifier Cost",
		category: "appliance-cost",
		summary:
			"Estimate monthly and seasonal electricity costs for 30-pint, 50-pint, and whole-house basement dehumidifiers using realistic compressor cycles.",
		metaDescription:
			"Calculate how much it costs to run a 30-pint, 50-pint, or basement dehumidifier per day and month using your state electricity rate.",
		badge: "Basement 24/7",
		relatedSlugs: [
			"air-conditioner-electricity-cost-calculator",
			"sump-pump-backup-battery-calculator",
			"appliance-electricity-cost-calculator",
			"space-heater-electricity-cost-calculator",
		],
		keywords: [
			"dehumidifier electricity cost",
			"50 pint dehumidifier",
			"basement dehumidifier cost",
			"dehumidifier watts",
		],
	},
	{
		slug: "pc-nas-electricity-cost-calculator",
		title: "PC, Gaming Rig & Home NAS Electricity Cost Calculator",
		shortTitle: "PC & NAS Cost",
		category: "appliance-cost",
		summary:
			"Split active gaming/work wattage from idle or 24/7 NAS standby draw to calculate true monthly and annual computer electricity bills.",
		metaDescription:
			"Calculate gaming PC, workstation, or 24/7 home NAS electricity cost by splitting active load watts and idle standby hours.",
		badge: "24/7 Load",
		relatedSlugs: [
			"appliance-electricity-cost-calculator",
			"portable-power-station-runtime-calculator",
			"watts-amps-volts-kwh-calculator",
			"air-conditioner-electricity-cost-calculator",
		],
		keywords: [
			"pc electricity cost",
			"gaming pc electricity",
			"nas electricity cost",
			"home server power",
			"computer power cost",
		],
	},

	// ===== Category B: Backup & Power Station Runtime (5) =====
	{
		slug: "portable-power-station-runtime-calculator",
		title: "Portable Power Station Runtime Calculator",
		shortTitle: "Power Station Runtime",
		category: "backup-power",
		summary:
			"Calculate realistic battery runtime in hours with 85% AC inverter efficiency, idle self-consumption, and usable depth-of-discharge.",
		metaDescription:
			"Calculate how long a portable power station (500Wh, 1000Wh, 2000Wh+) will run your devices with 85% inverter efficiency and AC idle draw.",
		badge: "85% Efficiency",
		featured: true,
		relatedSlugs: [
			"refrigerator-backup-power-calculator",
			"cpap-battery-runtime-calculator",
			"backup-generator-wattage-calculator",
			"sump-pump-backup-battery-calculator",
		],
		keywords: [
			"portable power station runtime",
			"power station runtime",
			"how long will a power station run",
			"solar generator runtime",
			"wh to hours",
		],
	},
	{
		slug: "backup-generator-wattage-calculator",
		title: "Backup Generator Wattage & Surge Sizing Calculator",
		shortTitle: "Generator Wattage",
		category: "backup-power",
		summary:
			"Add up running watts and peak motor starting surge watts across essential home circuits to size an inverter or dual-fuel generator safely.",
		metaDescription:
			"Calculate required running watts and peak starting surge watts for a home backup generator across fridge, sump pump, furnace, and AC loads.",
		badge: "Surge Sizing",
		featured: true,
		relatedSlugs: [
			"portable-power-station-runtime-calculator",
			"refrigerator-backup-power-calculator",
			"sump-pump-backup-battery-calculator",
			"watts-amps-volts-kwh-calculator",
		],
		keywords: [
			"backup generator wattage",
			"generator sizing",
			"generator wattage calculator",
			"starting watts",
			"surge watts",
		],
	},
	{
		slug: "cpap-battery-runtime-calculator",
		title: "CPAP Battery Runtime Calculator",
		shortTitle: "CPAP Battery Runtime",
		category: "backup-power",
		summary:
			"Calculate how many nights a power station or CPAP battery lasts with heated humidifier on vs off, and AC inverter vs 12V/24V DC adapter.",
		metaDescription:
			"Calculate CPAP battery backup nights for ResMed and Philips machines with humidifier and heated tube settings using DC vs AC power.",
		badge: "DC vs AC",
		featured: true,
		relatedSlugs: [
			"portable-power-station-runtime-calculator",
			"refrigerator-backup-power-calculator",
			"backup-generator-wattage-calculator",
			"watts-amps-volts-kwh-calculator",
		],
		keywords: [
			"cpap battery runtime",
			"cpap power station",
			"cpap battery backup",
			"cpap wattage",
			"cpap camping battery",
		],
	},
	{
		slug: "refrigerator-backup-power-calculator",
		title: "Refrigerator Backup Power & Runtime Calculator",
		shortTitle: "Fridge Backup Runtime",
		category: "backup-power",
		summary:
			"Factor in real refrigerator compressor duty cycles (33% to 45%) plus AC inverter loss to see how many hours a battery keeps food cold.",
		metaDescription:
			"Calculate how long a portable power station can run a refrigerator during an outage using compressor duty cycle and inverter efficiency.",
		badge: "Duty Cycle",
		relatedSlugs: [
			"portable-power-station-runtime-calculator",
			"backup-generator-wattage-calculator",
			"sump-pump-backup-battery-calculator",
			"cpap-battery-runtime-calculator",
		],
		keywords: [
			"refrigerator backup power",
			"run a fridge on a power station",
			"refrigerator power station",
			"fridge battery backup",
			"compressor duty cycle",
		],
	},
	{
		slug: "sump-pump-backup-battery-calculator",
		title: "Sump Pump Backup Battery Runtime Calculator",
		shortTitle: "Sump Pump Backup",
		category: "backup-power",
		summary:
			"Estimate storm outage protection hours and total pump cycles based on pump horsepower (1/3 HP to 1 HP), cycle frequency, and battery Ah/Wh.",
		metaDescription:
			"Calculate sump pump backup battery runtime in hours and pump cycles during heavy rain outages by pump HP, cycle interval, and battery size.",
		badge: "Storm Outage",
		relatedSlugs: [
			"backup-generator-wattage-calculator",
			"portable-power-station-runtime-calculator",
			"refrigerator-backup-power-calculator",
			"dehumidifier-electricity-cost-calculator",
		],
		keywords: [
			"sump pump backup battery",
			"sump pump battery runtime",
			"sump pump watts",
			"sump pump power station",
		],
	},

	// ===== Category C: Savings & Electrical Converters (3) =====
	{
		slug: "ev-charging-vs-gas-calculator",
		title: "EV Home Charging vs Gas Cost Calculator",
		shortTitle: "EV Charging vs Gas",
		category: "savings-converters",
		summary:
			"Compare monthly and annual fuel costs between home Level 1/Level 2 EV charging (including 10% charging loss) and a gasoline vehicle.",
		metaDescription:
			"Compare EV home electricity charging cost vs gas car fuel cost per mile, month, and year using your US state kWh rate and local gas price.",
		badge: "Fuel Savings",
		featured: true,
		relatedSlugs: [
			"heat-pump-water-heater-savings-calculator",
			"appliance-electricity-cost-calculator",
			"watts-amps-volts-kwh-calculator",
			"pool-pump-electricity-cost-calculator",
		],
		keywords: [
			"ev charging vs gas",
			"ev home charging cost",
			"cost to charge an ev at home",
			"level 2 charger cost",
		],
	},
	{
		slug: "heat-pump-water-heater-savings-calculator",
		title: "Heat Pump Water Heater Savings & Payback Calculator",
		shortTitle: "Heat Pump Water Heater",
		category: "savings-converters",
		summary:
			"Compare annual electric bills and simple payback years when switching from a standard electric tank water heater to a hybrid heat pump unit.",
		metaDescription:
			"Calculate annual electricity savings and payback period of upgrading from a standard electric water heater to a hybrid heat pump water heater.",
		badge: "ROI Payback",
		relatedSlugs: [
			"ev-charging-vs-gas-calculator",
			"clothes-dryer-electricity-cost-calculator",
			"pool-pump-electricity-cost-calculator",
			"space-heater-electricity-cost-calculator",
		],
		keywords: [
			"heat pump water heater savings",
			"hybrid water heater cost",
			"water heater electricity cost",
			"heat pump water heater payback",
		],
	},
	{
		slug: "watts-amps-volts-kwh-calculator",
		title: "Watts, Amps, Volts & kWh Converter",
		shortTitle: "Watts / Amps / Volts / kWh",
		category: "savings-converters",
		summary:
			"Convert between watts, amps, volts, watt-hours (Wh), amp-hours (Ah), and kilowatt-hours (kWh) for 12V batteries and 120V/240V US circuits.",
		metaDescription:
			"Free electrical unit converter for watts to amps, amps to watts, Ah to Wh battery capacity, and watts to kWh for 12V, 120V, and 240V systems.",
		badge: "Quick Math",
		relatedSlugs: [
			"appliance-electricity-cost-calculator",
			"portable-power-station-runtime-calculator",
			"backup-generator-wattage-calculator",
			"ev-charging-vs-gas-calculator",
		],
		keywords: [
			"watts to amps",
			"amps to watts",
			"ah to wh",
			"watts to kwh",
			"volts amps watts converter",
		],
	},
];

export function getToolUrl(slug: string): string {
	return `/tools/${slug}/`;
}

export function getToolBySlug(slug: string): ToolMeta | undefined {
	return TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(category: ToolCategoryId): ToolMeta[] {
	return TOOLS.filter((t) => t.category === category);
}

export function getRelatedTools(slug: string): ToolMeta[] {
	const current = getToolBySlug(slug);
	if (!current) return TOOLS.slice(0, 4);
	return current.relatedSlugs
		.map((s) => getToolBySlug(s))
		.filter((t): t is ToolMeta => Boolean(t));
}

export function getFeaturedTools(): ToolMeta[] {
	return TOOLS.filter((t) => t.featured);
}

/**
 * 根据文章标题和描述自动匹配最相关的计算器（用于博客侧边栏与文末高转化卡片）
 */
export function matchToolsForText(text: string, limit = 2): ToolMeta[] {
	const haystack = text.toLowerCase();
	const scored = TOOLS.map((tool) => {
		let score = 0;
		for (const kw of tool.keywords) {
			if (haystack.includes(kw.toLowerCase())) {
				score += kw.split(" ").length * 2;
			}
		}
		if (haystack.includes(tool.shortTitle.toLowerCase())) {
			score += 3;
		}
		return { tool, score };
	})
		.filter((item) => item.score > 0)
		.sort((a, b) => b.score - a.score);

	if (scored.length >= limit) {
		return scored.slice(0, limit).map((s) => s.tool);
	}

	const picked = scored.map((s) => s.tool);
	const defaults = [
		"appliance-electricity-cost-calculator",
		"portable-power-station-runtime-calculator",
	];
	for (const fallbackSlug of defaults) {
		if (picked.length >= limit) break;
		const item = getToolBySlug(fallbackSlug);
		if (item && !picked.some((p) => p.slug === item.slug)) {
			picked.push(item);
		}
	}
	return picked.slice(0, limit);
}
