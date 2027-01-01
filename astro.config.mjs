import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";
import remarkAutoLinks from "./src/utils/remark-auto-links.mjs";

export default defineConfig({
	site: "https://wattruncalc.com",
	compressHTML: false,
	trailingSlash: "always",
	build: {
		format: "directory",
	},
	markdown: {
		remarkPlugins: [[remarkAutoLinks, { maxLinks: 3 }]],
	},
	integrations: [
		icon(),
		sitemap({
			filter: (page) => !page.includes("/admin"),
			changefreq: "weekly",
			priority: 0.7,
		}),
	],
	image: {
		// 使用 Astro 默认内置的 Sharp 服务，在构建时自动裁剪并生成 AVIF / WebP
		layout: "constrained",
	},
});
