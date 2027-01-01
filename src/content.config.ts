import { z, defineCollection } from "astro:content";
import { glob } from "astro/loaders";

// 博客指南集合（底层目录保留 ./src/content/news，无缝兼容现有自动发博与封面图替换脚本）
const blogsCollection = defineCollection({
	loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/news" }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			author: z.string().default("WattRun Editorial"),
			date: z.date(),
			image: image(),
			imageAlt: z.string(),
			isFeatured: z.boolean().optional().default(false),
		}),
});

export const collections = {
	blog: blogsCollection,
};
