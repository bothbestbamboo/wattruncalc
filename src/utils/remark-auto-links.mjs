/**
 * Build-time Remark plugin for WattRun Calc.
 * Automatically converts first occurrences of core tool phrases inside /guides/
 * markdown articles into clean internal links to /tools/<slug>/.
 * - Zero external dependencies (plain recursive MDAST walker)
 * - Skips headings, existing links, code blocks, inline code, HTML, and images
 * - Max 3 auto-links per article, max 1 link per target tool URL
 */

const AUTO_LINK_RULES = [
	// Backup & Power Station (Highest Conversion Priority)
	{
		phrase: "portable power station runtime",
		url: "/tools/portable-power-station-runtime-calculator/",
	},
	{
		phrase: "power station runtime",
		url: "/tools/portable-power-station-runtime-calculator/",
	},
	{
		phrase: "solar generator runtime",
		url: "/tools/portable-power-station-runtime-calculator/",
	},
	{
		phrase: "backup generator wattage",
		url: "/tools/backup-generator-wattage-calculator/",
	},
	{
		phrase: "generator wattage calculator",
		url: "/tools/backup-generator-wattage-calculator/",
	},
	{
		phrase: "starting surge watts",
		url: "/tools/backup-generator-wattage-calculator/",
	},
	{
		phrase: "cpap battery runtime",
		url: "/tools/cpap-battery-runtime-calculator/",
	},
	{
		phrase: "cpap battery backup",
		url: "/tools/cpap-battery-runtime-calculator/",
	},
	{
		phrase: "refrigerator backup power",
		url: "/tools/refrigerator-backup-power-calculator/",
	},
	{
		phrase: "fridge battery backup",
		url: "/tools/refrigerator-backup-power-calculator/",
	},
	{
		phrase: "sump pump backup battery",
		url: "/tools/sump-pump-backup-battery-calculator/",
	},
	{
		phrase: "sump pump battery runtime",
		url: "/tools/sump-pump-backup-battery-calculator/",
	},

	// High-Draw Household Appliances
	{
		phrase: "space heater electricity cost",
		url: "/tools/space-heater-electricity-cost-calculator/",
	},
	{
		phrase: "1500w space heater",
		url: "/tools/space-heater-electricity-cost-calculator/",
	},
	{
		phrase: "air conditioner electricity cost",
		url: "/tools/air-conditioner-electricity-cost-calculator/",
	},
	{
		phrase: "window ac electricity cost",
		url: "/tools/air-conditioner-electricity-cost-calculator/",
	},
	{
		phrase: "pool pump electricity cost",
		url: "/tools/pool-pump-electricity-cost-calculator/",
	},
	{
		phrase: "variable-speed pool pump",
		url: "/tools/pool-pump-electricity-cost-calculator/",
	},
	{
		phrase: "clothes dryer electricity cost",
		url: "/tools/clothes-dryer-electricity-cost-calculator/",
	},
	{
		phrase: "dryer cost per load",
		url: "/tools/clothes-dryer-electricity-cost-calculator/",
	},
	{
		phrase: "dehumidifier electricity cost",
		url: "/tools/dehumidifier-electricity-cost-calculator/",
	},
	{
		phrase: "50-pint dehumidifier",
		url: "/tools/dehumidifier-electricity-cost-calculator/",
	},
	{
		phrase: "gaming pc electricity cost",
		url: "/tools/pc-nas-electricity-cost-calculator/",
	},
	{
		phrase: "home nas electricity cost",
		url: "/tools/pc-nas-electricity-cost-calculator/",
	},

	// Savings & Converters
	{
		phrase: "ev charging vs gas",
		url: "/tools/ev-charging-vs-gas-calculator/",
	},
	{
		phrase: "ev home charging cost",
		url: "/tools/ev-charging-vs-gas-calculator/",
	},
	{
		phrase: "heat pump water heater savings",
		url: "/tools/heat-pump-water-heater-savings-calculator/",
	},
	{
		phrase: "hybrid water heater savings",
		url: "/tools/heat-pump-water-heater-savings-calculator/",
	},
	{
		phrase: "watts to amps",
		url: "/tools/watts-amps-volts-kwh-calculator/",
	},
	{
		phrase: "ah to wh",
		url: "/tools/watts-amps-volts-kwh-calculator/",
	},
	{
		phrase: "appliance electricity cost",
		url: "/tools/appliance-electricity-cost-calculator/",
	},
].sort((a, b) => b.phrase.length - a.phrase.length);

const SKIP_NODE_TYPES = new Set([
	"heading",
	"link",
	"linkReference",
	"code",
	"inlineCode",
	"html",
	"image",
	"definition",
]);

function escapeRegex(str) {
	return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const COMPILED_RULES = AUTO_LINK_RULES.map((rule) => ({
	...rule,
	regex: new RegExp(
		`(?<![a-zA-Z0-9-])${escapeRegex(rule.phrase)}(?![a-zA-Z0-9-])`,
		"i",
	),
}));

export default function remarkAutoLinks(options = {}) {
	const maxLinks = options.maxLinks ?? 3;

	return function transformer(tree) {
		const usedUrls = new Set();
		let insertedCount = 0;

		function walk(node) {
			if (!node || !Array.isArray(node.children)) return;
			if (SKIP_NODE_TYPES.has(node.type)) return;
			if (insertedCount >= maxLinks) return;

			for (let i = 0; i < node.children.length; i++) {
				if (insertedCount >= maxLinks) break;
				const child = node.children[i];

				if (child.type === "text" && typeof child.value === "string") {
					let matched = null;
					for (const rule of COMPILED_RULES) {
						if (usedUrls.has(rule.url)) continue;
						const m = rule.regex.exec(child.value);
						if (m) {
							matched = { rule, index: m.index, text: m[0] };
							break;
						}
					}

					if (matched) {
						const before = child.value.slice(0, matched.index);
						const after = child.value.slice(
							matched.index + matched.text.length,
						);

						const replacement = [];
						if (before) {
							replacement.push({ type: "text", value: before });
						}
						replacement.push({
							type: "link",
							url: matched.rule.url,
							title: null,
							children: [{ type: "text", value: matched.text }],
						});
						if (after) {
							replacement.push({ type: "text", value: after });
						}

						node.children.splice(i, 1, ...replacement);
						usedUrls.add(matched.rule.url);
						insertedCount += 1;
						i += replacement.length - 1;
					}
				} else if (!SKIP_NODE_TYPES.has(child.type)) {
					walk(child);
				}
			}
		}

		walk(tree);
	};
}
