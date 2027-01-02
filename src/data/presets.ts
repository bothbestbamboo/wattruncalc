/**
 * Shared U.S. portable power station & household appliance presets.
 * All presets act as realistic starting points and remain 100% user-editable.
 */

export interface PowerStationPreset {
	id: string;
	name: string;
	shortName: string;
	wh: number;
	acContinuousW: number;
	acSurgeW: number;
	acIdleW: number;
	acEff: number;
	dcEff: number;
	maxSolarW: number;
	chemistry: "LiFePO4";
	tier: "compact" | "midsize" | "heavy" | "home";
}

export const POWER_STATION_PRESETS: PowerStationPreset[] = [
	{
		id: "river-3",
		name: "EcoFlow RIVER 3 / Jackery 300 Plus (256 to 288 Wh)",
		shortName: "300Wh Class (288Wh)",
		wh: 288,
		acContinuousW: 300,
		acSurgeW: 600,
		acIdleW: 10,
		acEff: 85,
		dcEff: 92,
		maxSolarW: 110,
		chemistry: "LiFePO4",
		tier: "compact",
	},
	{
		id: "mid-512",
		name: "EcoFlow RIVER 2 Max / BLUETTI AC50B (512 Wh)",
		shortName: "512Wh Class",
		wh: 512,
		acContinuousW: 500,
		acSurgeW: 1000,
		acIdleW: 12,
		acEff: 85,
		dcEff: 92,
		maxSolarW: 200,
		chemistry: "LiFePO4",
		tier: "compact",
	},
	{
		id: "delta-2",
		name: "EcoFlow DELTA 2 / Jackery 1000 v2 (1,024 Wh)",
		shortName: "DELTA 2 / 1000 v2 (1024Wh)",
		wh: 1024,
		acContinuousW: 1800,
		acSurgeW: 2700,
		acIdleW: 15,
		acEff: 85,
		dcEff: 92,
		maxSolarW: 500,
		chemistry: "LiFePO4",
		tier: "midsize",
	},
	{
		id: "solix-c1000",
		name: "Anker SOLIX C1000 / BLUETTI AC180 (1,056 to 1,152 Wh)",
		shortName: "SOLIX C1000 / AC180 (1152Wh)",
		wh: 1152,
		acContinuousW: 1800,
		acSurgeW: 2700,
		acIdleW: 16,
		acEff: 85,
		dcEff: 92,
		maxSolarW: 600,
		chemistry: "LiFePO4",
		tier: "midsize",
	},
	{
		id: "ac200l",
		name: "BLUETTI AC200L / EcoFlow DELTA 2 Max (2,048 Wh)",
		shortName: "AC200L / DELTA 2 Max (2048Wh)",
		wh: 2048,
		acContinuousW: 2400,
		acSurgeW: 3600,
		acIdleW: 22,
		acEff: 85,
		dcEff: 92,
		maxSolarW: 1200,
		chemistry: "LiFePO4",
		tier: "heavy",
	},
	{
		id: "delta-pro",
		name: "EcoFlow DELTA Pro / Anker SOLIX F3800 (3,600 Wh)",
		shortName: "DELTA Pro / F3800 (3600Wh)",
		wh: 3600,
		acContinuousW: 3600,
		acSurgeW: 7200,
		acIdleW: 30,
		acEff: 85,
		dcEff: 92,
		maxSolarW: 1600,
		chemistry: "LiFePO4",
		tier: "home",
	},
];

export interface BackupDevicePreset {
	id: string;
	name: string;
	watts: number;
	surgeWatts: number;
	dutyPct: number;
	defaultPort: "ac" | "dc";
	defaultActive: boolean;
}

export const BACKUP_DEVICE_PRESETS: BackupDevicePreset[] = [
	{
		id: "fridge",
		name: "Full-Size Fridge (40% cycle)",
		watts: 200,
		surgeWatts: 1200,
		dutyPct: 40,
		defaultPort: "ac",
		defaultActive: true,
	},
	{
		id: "wifi",
		name: "Wi-Fi Router & Modem",
		watts: 18,
		surgeWatts: 18,
		dutyPct: 100,
		defaultPort: "dc",
		defaultActive: true,
	},
	{
		id: "laptop",
		name: "Laptop + Phone Charging",
		watts: 55,
		surgeWatts: 55,
		dutyPct: 100,
		defaultPort: "dc",
		defaultActive: false,
	},
	{
		id: "cpap",
		name: "CPAP Machine (No Humidifier)",
		watts: 15,
		surgeWatts: 25,
		dutyPct: 100,
		defaultPort: "dc",
		defaultActive: false,
	},
	{
		id: "cooler12v",
		name: "12V Camping Fridge (35% cycle)",
		watts: 45,
		surgeWatts: 60,
		dutyPct: 35,
		defaultPort: "dc",
		defaultActive: false,
	},
	{
		id: "lights",
		name: "LED Room Lights (4 Bulbs)",
		watts: 36,
		surgeWatts: 36,
		dutyPct: 100,
		defaultPort: "ac",
		defaultActive: false,
	},
	{
		id: "tv",
		name: "55-in LED TV + Streaming Box",
		watts: 110,
		surgeWatts: 120,
		dutyPct: 100,
		defaultPort: "ac",
		defaultActive: false,
	},
	{
		id: "starlink",
		name: "Starlink Standard Dish",
		watts: 65,
		surgeWatts: 100,
		dutyPct: 100,
		defaultPort: "ac",
		defaultActive: false,
	},
	{
		id: "furnace",
		name: "Gas Furnace Blower (1/2 HP)",
		watts: 650,
		surgeWatts: 1600,
		dutyPct: 50,
		defaultPort: "ac",
		defaultActive: false,
	},
	{
		id: "microwave",
		name: "Microwave / Coffee Maker (Short Burst)",
		watts: 1100,
		surgeWatts: 1200,
		dutyPct: 15,
		defaultPort: "ac",
		defaultActive: false,
	},
];

export interface ApplianceCostPreset {
	id: string;
	label: string;
	shortName: string;
	watts: number;
	hours: number;
	days: number;
	dutyPct: number;
}

export const APPLIANCE_COST_PRESETS: ApplianceCostPreset[] = [
	{
		id: "space-heater",
		label: "Space Heater (1500W)",
		shortName: "Space Heater (1500W)",
		watts: 1500,
		hours: 6,
		days: 30,
		dutyPct: 65,
	},
	{
		id: "window-ac",
		label: "Window AC (8000 BTU)",
		shortName: "Window AC (750W)",
		watts: 750,
		hours: 8,
		days: 30,
		dutyPct: 70,
	},
	{
		id: "fridge",
		label: "Refrigerator (180W avg)",
		shortName: "Refrigerator",
		watts: 180,
		hours: 24,
		days: 30,
		dutyPct: 40,
	},
	{
		id: "dehumidifier",
		label: "Basement Dehumidifier (520W)",
		shortName: "Dehumidifier (520W)",
		watts: 520,
		hours: 24,
		days: 30,
		dutyPct: 50,
	},
	{
		id: "gaming-pc",
		label: "Gaming PC + Monitor (380W)",
		shortName: "Gaming PC",
		watts: 380,
		hours: 4,
		days: 30,
		dutyPct: 100,
	},
	{
		id: "dryer",
		label: "Electric Dryer (3000W avg)",
		shortName: "Electric Dryer",
		watts: 3000,
		hours: 1,
		days: 26,
		dutyPct: 100,
	},
	{
		id: "ev-l2",
		label: "EV Home Charger (7200W)",
		shortName: "EV Level 2 Charger",
		watts: 7200,
		hours: 1.5,
		days: 25,
		dutyPct: 100,
	},
	{
		id: "tv-65",
		label: "65-in LED TV (120W)",
		shortName: "65-in LED TV",
		watts: 120,
		hours: 5,
		days: 30,
		dutyPct: 100,
	},
	{
		id: "pool-pump",
		label: "Pool Pump (1.5 HP, 2000W)",
		shortName: "Pool Pump (1.5 HP)",
		watts: 2000,
		hours: 8,
		days: 30,
		dutyPct: 100,
	},
	{
		id: "router",
		label: "Wi-Fi Router & Modem (15W)",
		shortName: "Wi-Fi Router",
		watts: 15,
		hours: 24,
		days: 30,
		dutyPct: 100,
	},
];
