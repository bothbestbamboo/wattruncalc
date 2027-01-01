#!/usr/bin/env node
/**
 * AutoBlog-10Sites Offline Deterministic Publishing Engine
 * Zero external npm dependencies (Node.js 22 built-ins + Python Pillow resize-image.py).
 *
 * Subcommands:
 *   node blog-engine.mjs status
 *   node blog-engine.mjs prepare --site <siteName> [--no-pull]
 *   node blog-engine.mjs publish --site <siteName> --draft <jsonPath> [--model Pro] [--no-push] [--with-images] [--with-indexnow] [--queue-rin]
 *   node blog-engine.mjs replace-placeholder --site <siteName> --target <relPath> --source <imgPath> [--no-push]
 *   node blog-engine.mjs append-titles --site <siteName> --candidates <jsonPath> [--no-push]
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RESIZE_SCRIPT = path.join(__dirname, 'resize-image.py');
const INDEXNOW_KEY = 'd13d282fcc4ea15c5f60278a39d2ab2d';
const LOW_WATERMARK = 15;
const GIT_ENV = { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_EDITOR: 'true' };

function resolveOwnerDir() {
  if (process.env.AUTOBLOG_OWNER_DIR && fs.existsSync(process.env.AUTOBLOG_OWNER_DIR)) {
    return process.env.AUTOBLOG_OWNER_DIR;
  }
  const std = '/home/antigravity/bothbestbamboo';
  if (fs.existsSync(std)) return std;
  const rel = path.resolve(__dirname, '../../../../..');
  if (fs.existsSync(path.join(rel, 'bambooindustry'))) return rel;
  throw new Error('Cannot locate /home/antigravity/bothbestbamboo workspace directory.');
}

const OWNER_DIR = resolveOwnerDir();

const SITES = {
  bambooindustry: {
    name: 'bambooindustry',
    host: 'www.bambooindustry.com',
    siteUrl: 'https://www.bambooindustry.com',
    branch: 'main',
    lang: 'en',
    brand: 'bothbest',
    postsRel: 'src/content/news',
    imagesRel: 'src/assets/images/blog',
    titlesRel: 'scripts/titles.json',
    promptsRel: 'scripts/image-prompts.md',
    sitemapRel: 'public/sitemap-all.xml',
    sitemapLastmod: true,
    multiImage: true,
    parser: 'blocks',
    canonicalUrl: (slug) => `https://www.bambooindustry.com/news/${slug}/`,
    guidelines:
      'English ~1,500 words for www.bambooindustry.com (Author: "bothbest"). Senior bamboo material engineer tone. Conclusion-first GEO sections, verified metrics (Janka hardness, density kg/m3, moisture %, E0/CARB Phase 2 formaldehyde, dimensional stability), 1-2 Markdown comparison/spec tables. Only ## and concise ### (<45 chars), no # or ####, no [1] citations, no formulas, no clichés. Provide 1 cover image + 2-3 inline images (16:9 prompts with subtle bothbest/bambooindustry.com branding) and place {{IMAGE_2}}, {{IMAGE_3}} (and {{IMAGE_4}} if 3 inline) on their own lines between sections.',
  },
  xcspa: {
    name: 'xcspa',
    host: 'www.xcspa.com',
    siteUrl: 'https://www.xcspa.com',
    branch: 'master',
    lang: 'en',
    brand: 'XC Spa',
    postsRel: 'docs/src/blog',
    imagesRel: 'docs/src/public/assets/image/blog',
    titlesRel: 'scripts/titles.json',
    promptsRel: 'scripts/image-prompts.md',
    sitemapRel: 'docs/src/public/sitemap-all.xml',
    sitemapLastmod: false,
    multiImage: true,
    parser: 'xcspa',
    canonicalUrl: (slug) => `https://www.xcspa.com/blog/${slug}`,
    guidelines:
      'English ~1,500 words for www.xcspa.com (Brand: "XC Spa"), manufacturer/exporter of outdoor swim spas, hot tubs, and hydrotherapy pools. Senior hydrotherapy engineer tone. Conclusion-first GEO sections, 1-2 Markdown spec tables (220V-240V / 50A-60A electrical, 26°C-40°C water temps, acrylic shell layers, foam R-values, pump HP, ozone/UV sanitation). Only ## and concise ### (<52 chars), no # or #### in body, no [1] citations, no clichés. Provide 1 cover image + 2-3 inline images (16:9 prompts with subtle XC Spa branding) and place {{IMAGE_2}}, {{IMAGE_3}} (and {{IMAGE_4}} if 3 inline) on their own lines in body.',
  },
  chinabathtub: {
    name: 'chinabathtub',
    host: 'www.chinabathtub.com',
    siteUrl: 'https://www.chinabathtub.com',
    branch: 'main',
    lang: 'en',
    brand: 'XC Bath',
    postsRel: 'src/content/news',
    imagesRel: 'src/assets/images/blog',
    titlesRel: 'scripts/titles.json',
    promptsRel: 'scripts/image-prompts.md',
    sitemapRel: 'public/sitemap-all.xml',
    sitemapLastmod: false,
    multiImage: true,
    parser: 'blocks',
    canonicalUrl: (slug) => `https://www.chinabathtub.com/news/${slug}/`,
    guidelines:
      'English ~1,500 words for www.chinabathtub.com (Author: "XC Bath"). Bathroom architectural consultant tone covering freestanding bathtubs, solid surface basins, acrylic/stone resin specs, LED bathroom vanities, or luxury sanitary ware. Conclusion-first GEO sections, verifiable material/plumbing specs, 1-2 Markdown comparison tables. Only ## and concise ### (<45 chars), no # or ####, no citations, no clichés. Provide 1 cover image + 2-3 inline images (16:9 prompts with subtle XC Bath or ChinaBathtub branding, avoid competitor trademarks) and place {{IMAGE_2}}, {{IMAGE_3}} on their own lines in body.',
  },
  hssolarcom: {
    name: 'hssolarcom',
    host: 'www.hssolar.com',
    siteUrl: 'https://www.hssolar.com',
    branch: 'main',
    lang: 'en',
    brand: 'Homesun: China Solar Panels Supplier',
    postsRel: 'src/content/news',
    imagesRel: 'public/Uploads/images/2026',
    titlesRel: 'scripts/titles.json',
    promptsRel: 'scripts/image-prompts.md',
    sitemapRel: 'public/sitemap-all.xml',
    sitemapLastmod: true,
    multiImage: false,
    parser: 'hssolar_com',
    canonicalUrl: (slug) => `https://www.hssolar.com/${slug}.html`,
    guidelines:
      'English ~1,500 words for www.hssolar.com (Homesun: China Solar Panels Supplier). Senior solar PV engineer tone. Start body with an answer-first opening paragraph (NOT an H2), then organize with ## and concise ### headings, plus 1-2 Markdown comparison tables (wafer formats, efficiency %, temperature coefficient, mechanical load Pa, BOS/LCOE, N-type TOPCon/HJT, or LiFePO4 battery specs). No # or ####, no citations, no formulas, no clichés. Provide 1 detailed 16:9 cover image prompt (subtle HOMESUN branding); engine auto-injects image after first ## heading.',
  },
  yinai: {
    name: 'yinai',
    host: 'www.yinai.cn',
    siteUrl: 'https://www.yinai.cn',
    branch: 'main',
    lang: 'zh',
    brand: '宜耐地板',
    postsRel: 'src/content/news',
    imagesRel: 'public/d/file/news/2026',
    titlesRel: 'scripts/titles.json',
    promptsRel: 'scripts/image-prompts.md',
    sitemapRel: 'public/sitemap-all.xml',
    sitemapLastmod: true,
    multiImage: false,
    parser: 'yinai',
    canonicalUrl: (slug) => `https://www.yinai.cn/news/${slug}`,
    guidelines:
      '中文约 2,000 字深度专业博文（品牌：宜耐地板，官网 www.yinai.cn）。标题核心关键词前置，22～34 个汉字。GEO 结论前置，首段直接给明确结论；包含规范国标与性能参数（如 GB/T 20240-2017、GB 18580、ENF 级 ≤0.025mg/m³、含水率、密度等）及 1～2 个 Markdown 对比表格。数值区间统一使用中文全角“～”。避开“首先、其次、最后、总之、综上所述”套话；自然融入“宜耐地板”4～6 次；仅用 ## 和简短 ###，无 H1/H4，无 [1] 引用。slug 字段填纯小写拼音或英文短横线词（不含数字前缀，引擎自动加编号）。提供 1 张 16:9 英文生图提示词。',
  },
  yinaicomcn: {
    name: 'yinaicomcn',
    host: 'www.yinai.com.cn',
    siteUrl: 'https://www.yinai.com.cn',
    branch: 'main',
    lang: 'en',
    noTilde: true,
    brand: 'YINAI',
    postsRel: 'content/post',
    imagesRel: 'static/assets/image',
    titlesRel: 'titles.json',
    promptsRel: 'scripts/image-prompts.md',
    sitemapRel: 'static/sitemap-all.xml',
    sitemapLastmod: false,
    multiImage: false,
    parser: 'yinaicomcn',
    canonicalUrl: (slug) => `https://www.yinai.com.cn/p/${slug}/`,
    existingCategories: [
      'Bamboo',
      'Flooring-Guides',
      'Bathroom',
      'Flooring',
      'Plywood',
      'Sustainable Building Materials',
    ],
    existingTags: [
      'Bamboo-Flooring',
      'Bamboo-Decking',
      'Pine-Plywood',
      'Bamboo-Desktop',
      'Bamboo-Plywood',
      'Bamboo-Veneer',
      'Building-Materials',
      'Flooring-Comparison',
      'Flooring-Specifications',
      'Hardwood Alternatives',
    ],
    guidelines:
      'English ~1,500 words for www.yinai.com.cn (Hugo blog). Senior building-materials engineer tone. Conclusion-first opening paragraph, verifiable specs, 1-2 Markdown comparison tables. STRICT RULE: NEVER use the tilde character (~ or ～) anywhere; write ranges as "15-40mm" or "15 to 40mm". Only ## and concise ### (<48 chars), no # or ####, no citations, no inline images, no clichés. Choose 1-2 categories and 3-5 tags matching existing pools. Provide 1 detailed 16:9 English cover photograph prompt (subtle YINAI brand signage allowed).',
  },
  bambooflooringchina: {
    name: 'bambooflooringchina',
    host: 'www.bambooflooringchina.com',
    siteUrl: 'https://www.bambooflooringchina.com',
    branch: 'main',
    lang: 'en',
    brand: 'Bothbest / BambooFlooringChina',
    postsRel: 'src/data/news',
    imagesRel: 'public/img/2026',
    titlesRel: 'scripts/titles.json',
    promptsRel: 'scripts/image-prompts.md',
    sitemapRel: 'public/sitemap-all.xml',
    sitemapLastmod: false,
    multiImage: false,
    parser: 'bfc',
    canonicalUrl: (slug) => `https://www.bambooflooringchina.com/news/${slug}.html`,
    guidelines:
      'English ~1,500 words for www.bambooflooringchina.com targeting international B2B importers/distributors. Conclusion-first GEO sections, manufacturing specs (density kg/m3, Janka lbf, moisture %, CARB Phase 2 / EN 717-1 E0/E1, hot-press parameters), 1-2 Markdown comparison tables. Only ## and concise ### (<50 chars), no # or ####, no citations, no inline images, no clichés. Provide imageFilename (4-8 keyword words ending in .jpg) and 1 detailed 16:9 English cover prompt (subtle Bothbest / BambooFlooringChina branding).',
  },
  hssolarcn: {
    name: 'hssolarcn',
    host: 'www.hssolar.cn',
    siteUrl: 'https://www.hssolar.cn',
    branch: 'main',
    lang: 'zh',
    brand: '宏晟光伏: 太阳能板与光伏板的生产厂家',
    postsRel: 'src/content/news',
    imagesRel: 'public/Uploads/images/2026',
    titlesRel: 'scripts/titles.json',
    promptsRel: 'scripts/image-prompts.md',
    sitemapRel: 'public/sitemap-all.xml',
    sitemapLastmod: true,
    multiImage: false,
    parser: 'hssolar_cn',
    canonicalUrl: (slug) => `https://www.hssolar.cn/${slug}.html`,
    guidelines:
      '中文约 1,800 字技术博文（官网 www.hssolar.cn，宏晟光伏: 太阳能板与光伏板的生产厂家）。标题核心关键词前置且不带网站后缀；摘要 summary 110～150 字；keywords 1～3 个中文核心词英文逗号分隔。GEO 结论前置，首段直接给明确结论，含 1～2 个规范 Markdown 光伏参数对比表格（转换效率、衰减率、温度系数、BOS 成本、LCOE、N 型 TOPCon、双面率等）。数值区间统一使用全角“～”，不用半角 ~。仅用 ## 和简短 ###，无 H1/H4，无引用编号，避免“首先、其次、最后、总之”套话。封面英文生图提示词末尾带 "no text, no words, no letters, no watermark"。',
  },
  allbambooflooring: {
    name: 'allbambooflooring',
    host: 'www.allbambooflooring.com',
    siteUrl: 'https://allbambooflooring.com',
    branch: 'master',
    lang: 'en',
    brand: 'AllBambooFlooring',
    postsRel: 'src/content/posts',
    imagesRel: 'src/assets/images/gallery',
    titlesRel: 'scripts/titles.json',
    promptsRel: 'scripts/image-prompts.md',
    sitemapRel: 'public/sitemap-all.xml',
    sitemapLastmod: false,
    multiImage: false,
    parser: 'abf',
    canonicalUrl: (slug) => `https://www.allbambooflooring.com/posts/${slug}/`,
    guidelines:
      'English ~1,500 words for allbambooflooring.com. Technical bamboo flooring editor tone. Conclusion-first GEO sections, realistic specs and cost/comparison Markdown tables (1-2 tables). Only ## and concise ### (<45 chars), no # or ####, no citations, no inline images, no clichés. description ~30 words starting with core keywords. tags: 3-5 lowercase hyphenated tags reusing existing tags-pool.json where possible. Provide 1 detailed 16:9 photorealistic architectural cover prompt (no text or watermarks).',
  },
  gangsao: {
    name: 'gangsao',
    host: 'www.gangsao.com',
    siteUrl: 'https://www.gangsao.com',
    branch: 'main',
    lang: 'en',
    noTilde: true,
    brand: 'Gangsao',
    postsRel: 'generated-posts',
    imagesRel: 'client/public/images/posts',
    titlesRel: 'scripts/titles.json',
    promptsRel: 'scripts/image-prompts.md',
    sitemapRel: 'client/public/sitemap-all.xml',
    sitemapLastmod: true,
    multiImage: false,
    parser: 'gangsao',
    canonicalUrl: (postId) => `https://www.gangsao.com/feed/${postId}`,
    existingTags: [
      'Sustainable Building Materials',
      'Eva-Last',
      'Composite Decking',
      'Ambooo Decking',
      'Outdoor Architecture',
      'Exterior Finishes',
      'Outdoor Living',
      'Deck Materials',
      'Bamboo Decking',
      'Bamboo-Flooring',
      'bamboo plywood',
      'Pine Plywood',
      'bamboo desktop',
    ],
    guidelines:
      'English ~1,500 words for www.gangsao.com covering outdoor bamboo decking, thermo-treated strand-woven bamboo vs composite/hardwood decking, hidden fasteners, joists, or climate durability. Conclusion-first GEO sections, 1-2 Markdown comparison/spec tables. STRICT RULE: Avoid tilde (~ or ～) anywhere; write ranges with "to" ("15 to 20 years"). Only ## and concise ### (<50 chars), no # or ####, no citations, no inline images, no clichés. Choose 3-5 tags from existingTags. Provide 1 single-line 16:9 architectural cover photograph prompt.',
  },
};

// ==================== CLI Arg Parser ====================
function parseArgs(argv) {
  const cmd = argv[2] || 'status';
  const opts = {};
  for (let i = 3; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        opts[key] = true;
      } else {
        opts[key] = next;
        i++;
      }
    }
  }
  return { cmd, opts };
}

function getSite(siteName) {
  const key = String(siteName || '')
    .trim()
    .toLowerCase()
    .replace(/^bothbestbamboo\//, '')
    .replace(/\./g, '');
  const mapAlias = {
    'hssolarcom': 'hssolarcom',
    'hssolarcn': 'hssolarcn',
    'yinaicomcn': 'yinaicomcn',
  };
  const resolved = SITES[siteName] || SITES[key] || SITES[mapAlias[key]];
  if (!resolved) {
    throw new Error(`Unknown site "${siteName}". Valid sites: ${Object.keys(SITES).join(', ')}`);
  }
  const repoDir = path.join(OWNER_DIR, resolved.name);
  if (!fs.existsSync(repoDir)) {
    throw new Error(`Repository directory not found: ${repoDir}`);
  }
  return { ...resolved, dir: repoDir };
}

// ==================== Time & String Helpers ====================
function getBeijingParts() {
  const now = new Date();
  const bj = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 8 * 3600000);
  const pad = (n) => String(n).padStart(2, '0');
  const yyyy = bj.getFullYear();
  const mm = pad(bj.getMonth() + 1);
  const dd = pad(bj.getDate());
  const hh = pad(bj.getHours());
  const mi = pad(bj.getMinutes());
  const ss = pad(bj.getSeconds());
  return {
    date: `${yyyy}-${mm}-${dd}`,
    datetimeSec: `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`,
    datetimeMin: `${yyyy}-${mm}-${dd} ${hh}:${mi}`,
    isoOffset: `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}+08:00`,
    isoUtc: now.toISOString(),
  };
}

function isTaskPending(item, siteName = '') {
  if (!item) return false;
  if (item.published === true) return false;
  if (item.published === false) return true;
  if (siteName === 'gangsao') {
    return !item.title || !String(item.title).trim();
  }
  return !item.title || !String(item.title).trim() || !item.slug || !String(item.slug).trim();
}

function toSafeSlug(raw, fallback = 'technical-guide', maxLen = 78) {
  const cleaned = String(raw || '')
    .toLowerCase()
    .replace(/\.(md|mdx|jpe?g|png|webp)$/i, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
    .replace(/-+$/g, '');
  return cleaned || fallback;
}

function repairCorruptedSymbols(text, mode = 'en') {
  if (!text) return '';
  let s = String(text)
    .replace(/(\d+(?:\.\d+)?)\uFFFD+([CF]\b)/g, '$1°$2')
    .replace(/\uFFFD+(\d+(?:\.\d+)?\s*(?:°[CF]|mm|cm|%|kg\/m3|lbf|bar|PSI|W|V|A|kW|kWh|HP|mg\/m³))/gi, '±$1')
    .replace(/([a-zA-Z])\uFFFD+([a-zA-Z])/g, '$1—$2');
  if (mode === 'zh') {
    s = s
      .replace(/(?<![~\/])~(?!~)/g, '～')
      .replace(/(\d+(?:\.\d+)?)\uFFFD+(\d+(?:\.\d+)?)/g, '$1～$2');
  } else if (mode === 'noTilde') {
    s = s
      .replace(/~~([^~]+)~~/g, '$1')
      .replace(/(\d)\s*[~～]\s*(\d)/g, '$1 to $2')
      .replace(/[~～]/g, '-')
      .replace(/(\d+(?:\.\d+)?)\uFFFD+(\d+(?:\.\d+)?)/g, '$1-$2');
  } else {
    s = s.replace(/(\d+(?:\.\d+)?)\uFFFD+C?(\d+(?:\.\d+)?)/g, '$1–$2');
  }
  return s.replace(/\uFFFD+/g, '');
}

function cleanBodyMarkdown(md, site) {
  const mode = site.lang === 'zh' ? 'zh' : site.noTilde ? 'noTilde' : 'en';
  let s = repairCorruptedSymbols(md, mode).replace(/\r\n/g, '\n').trim();
  s = s.replace(/^(?:#{1,3}\s*Outline[\s\S]*?)(?=\n#{1,2}\s+(?!Outline))/i, '');
  s = s.replace(/(?<!\!)\[\d+(?:[,\s，-]+\d+)*\](?!\()/g, '');
  s = s.replace(/\s*【\d+】/g, '');
  s = s.replace(/\s*\[(?:source|citation|ref)[^\]]*\]/gi, '');
  s = s.replace(/^#\s+.*$/gm, '');
  s = s.replace(/^####+\s+(.+)$/gm, '**$1**');
  s = s.replace(/^(#{2,3})([^\s#])/gm, '$1 $2');
  if (site.lang === 'en') {
    s = s
      .replace(/\bultimate guide\b/gi, 'complete technical breakdown')
      .replace(/\bin the world of\b/gi, 'across')
      .replace(/\btoday's\b/gi, 'modern')
      .replace(/\bin conclusion,?\s*/gi, '')
      .replace(/\belevate\b/gi, 'improve')
      .replace(/\btransform\b/gi, 'upgrade');
  }
  return s.trim();
}

function validateArticle(draft, cleanBody, site) {
  if (!draft || !draft.title || !String(draft.title).trim()) {
    throw new Error('Draft is missing "title".');
  }
  if (!cleanBody) {
    throw new Error('Draft is missing "content" / "body".');
  }
  const combinedLower = `${draft.title}\n${draft.slug || ''}\n${cleanBody}`.toLowerCase();
  const badMarkers = [
    'keyword-first article title here',
    'lowercase-hyphenated-article-slug',
    'clean-seo-slug-here',
    'seo-friendly-kebab-case-slug',
    '优化后的最终中文标题',
    '核心关键词前置的优化后标题',
  ];
  for (const m of badMarkers) {
    if (combinedLower.includes(m.toLowerCase())) {
      throw new Error(`Draft contains unreplaced template placeholder: "${m}"`);
    }
  }

  const h2Count = (cleanBody.match(/^##\s+\S/gm) || []).length;
  if (h2Count < 3) {
    throw new Error(`Body has only ${h2Count} H2 (##) headings; at least 3 required.`);
  }
  if (!/\|.+\|\n\|[\s:|-]+\|/.test(cleanBody)) {
    throw new Error('Body must include at least 1 structured Markdown comparison/specification table.');
  }

  if (site.lang === 'en') {
    const words = cleanBody.match(/[a-zA-Z]{2,}/g) || [];
    if (words.length < 750) {
      throw new Error(`English article too short (${words.length} words; target ~1,500 words, minimum 750).`);
    }
  } else {
    const zhChars = (cleanBody.match(/[\u4e00-\u9fa5]/g) || []).length;
    if (zhChars < 900) {
      throw new Error(`Chinese article too short (${zhChars} Chinese chars; target ~1,800-2,000, minimum 900).`);
    }
  }
}

// ==================== Image & Placeholder Utilities ====================
function stripJpegExif(buffer) {
  if (buffer.length < 2 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return buffer;
  const chunks = [buffer.subarray(0, 2)];
  let offset = 2;
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) {
      chunks.push(buffer.subarray(offset));
      break;
    }
    const marker = buffer[offset + 1];
    if (marker === 0xda || marker === 0xd9) {
      chunks.push(buffer.subarray(offset));
      break;
    }
    const segmentLength = buffer.readUInt16BE(offset + 2);
    const nextOffset = offset + 2 + segmentLength;
    if (marker !== 0xe1) chunks.push(buffer.subarray(offset, nextOffset));
    offset = nextOffset;
  }
  return Buffer.concat(chunks);
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function findPlaceholderFile(imgDir) {
  if (!fs.existsSync(imgDir)) return null;
  const files = fs.readdirSync(imgDir);
  const exact = files.find((f) => /^placeholder\.(jpe?g|png|webp)$/i.test(f));
  if (exact) {
    const full = path.join(imgDir, exact);
    if (fs.statSync(full).size >= 3000) return full;
  }
  const fallback = files
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .map((f) => path.join(imgDir, f))
    .filter((p) => fs.statSync(p).isFile() && fs.statSync(p).size >= 8000)
    .sort()[0];
  return fallback || null;
}

function getPlaceholderHashes(imgDir) {
  const hashes = new Set();
  if (!fs.existsSync(imgDir)) return hashes;
  for (const f of fs.readdirSync(imgDir)) {
    if (/^placeholder\.(jpe?g|png|webp)$/i.test(f)) {
      const raw = fs.readFileSync(path.join(imgDir, f));
      hashes.add(sha256(raw));
      hashes.add(sha256(stripJpegExif(raw)));
    }
  }
  return hashes;
}

function isFileStillPlaceholder(filePath, placeholderHashes) {
  if (!fs.existsSync(filePath)) return false;
  const st = fs.statSync(filePath);
  if (!st.isFile()) return false;
  if (st.size < 5000) return true;
  if (placeholderHashes.size === 0) return false;
  return placeholderHashes.has(sha256(fs.readFileSync(filePath)));
}

function extractSitePromptEntries(site) {
  const entries = [];
  if (site.parser === 'yinai') {
    const pendingPath = path.join(site.dir, 'scripts', 'pending-images.json');
    if (fs.existsSync(pendingPath)) {
      try {
        const arr = JSON.parse(fs.readFileSync(pendingPath, 'utf-8'));
        for (const item of arr) {
          if (item && item.targetPath && item.prompt && item.replaced !== true) {
            const rel = item.targetPath.replace(/^\/+/, '');
            entries.push({
              relPath: rel,
              absPath: path.join(site.dir, rel),
              prompt: item.prompt.trim(),
              yinaiSlug: item.slug,
            });
          }
        }
      } catch (_) {}
    }
  }

  const promptsPath = path.join(site.dir, site.promptsRel);
  if (!fs.existsSync(promptsPath)) return entries;
  const content = fs.readFileSync(promptsPath, 'utf-8');
  const seen = new Set(entries.map((e) => e.absPath.toLowerCase()));

  const add = (relRaw, rawPrompt) => {
    if (!relRaw || !rawPrompt) return;
    const cleanRel = relRaw.trim().replace(/^\/+/, '').replace(/\\/g, '/');
    const absPath = path.isAbsolute(cleanRel) ? cleanRel : path.join(site.dir, cleanRel);
    const key = absPath.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    entries.push({
      relPath: path.relative(site.dir, absPath).replace(/\\/g, '/'),
      absPath,
      prompt: rawPrompt.trim(),
    });
  };

  if (site.parser === 'blocks') {
    for (const m of content.matchAll(/保存路径\*\*:\s*`([^`]+)`[\s\S]*?```text\r?\n([\s\S]*?)```/g)) add(m[1], m[2]);
    for (const m of content.matchAll(/###\s+\d+\.\s+\[[^\]]+\]\s+`([^`]+)`[\s\S]*?```text\r?\n([\s\S]*?)```/g)) add(m[1], m[2]);
  } else if (site.parser === 'xcspa') {
    for (const m of content.matchAll(/-\s+\*\*Target Path\*\*:\s*`([^`]+)`[\s\S]*?-\s+\*\*Prompt\*\*:\s*([^\r\n]+)/g)) add(m[1], m[2]);
  } else if (site.parser === 'abf') {
    for (const m of content.matchAll(/###\s+封面图文件名:\s*`([^`]+)`[\s\S]*?```text\r?\n([\s\S]*?)```/g)) {
      add(`src/assets/images/gallery/${m[1]}`, m[2]);
    }
  } else if (site.parser === 'bfc') {
    for (const m of content.matchAll(/图片保存路径[：:]\*\*\s*`([^`]+)`[\s\S]*?```text\r?\n([\s\S]*?)```/g)) add(m[1], m[2]);
  } else if (site.parser === 'hssolar_com') {
    for (const m of content.matchAll(/-\s+\*\*Image Path\*\*:\s*`([^`]+)`[\s\S]*?```text\r?\n([\s\S]*?)```/g)) add(m[1], m[2]);
  } else if (site.parser === 'hssolar_cn') {
    for (const m of content.matchAll(/图片路径\*\*[：:]\s*`([^`]+)`[\s\S]*?英文生图提示词[^\r\n]*\r?\n\s*>\s*([^\r\n]+)/g)) add(m[1], m[2]);
  } else if (site.parser === 'gangsao') {
    for (const m of content.matchAll(/-\s+\*\*Local Path\*\*:\s*`([^`]+)`[\s\S]*?\*\*Prompt \(EN\)\*\*:\s*(?:\r?\n)+\s*>\s*([^\r\n]+)/g)) add(m[1], m[2]);
  } else if (site.parser === 'yinaicomcn') {
    for (const m of content.matchAll(/-\s+\*\*Save Path\*\*:\s*`?([^`\r\n]+)`?[\s\S]*?\*\*Prompt \(English\)\*\*:\s*(?:\r?\n)+\s*>\s*([^\r\n]+)/g)) add(m[1], m[2]);
  } else if (site.parser === 'yinai') {
    for (const m of content.matchAll(/图片保存路径[：:]\*\*\s*`([^`]+)`[\s\S]*?```text\r?\n([\s\S]*?)```/g)) add(m[1], m[2]);
  }
  return entries;
}

function collectPendingPlaceholders(site) {
  const imgDir = path.join(site.dir, site.imagesRel);
  if (!fs.existsSync(imgDir)) return [];
  const hashes = getPlaceholderHashes(imgDir);
  const entries = extractSitePromptEntries(site);
  return entries
    .filter((e) => isFileStillPlaceholder(e.absPath, hashes))
    .map((e) => ({ relPath: e.relPath, prompt: e.prompt, yinaiSlug: e.yinaiSlug || null }));
}

function materializeImage(generatedSourcePath, targetAbsPath, imgDir) {
  fs.mkdirSync(path.dirname(targetAbsPath), { recursive: true });
  if (generatedSourcePath && fs.existsSync(generatedSourcePath)) {
    const out = execFileSync(
      'python3',
      [RESIZE_SCRIPT, '--input', generatedSourcePath, '--output', targetAbsPath, '--width', '1024', '--height', '576', '--quality', '92'],
      { encoding: 'utf-8' }
    );
    return { isReal: true, detail: JSON.parse(out.trim()) };
  }
  const ph = findPlaceholderFile(imgDir);
  if (!ph) {
    throw new Error(`No generated image provided and no placeholder.jpg found in ${imgDir}`);
  }
  const raw = fs.readFileSync(ph);
  fs.writeFileSync(targetAbsPath, /\.jpe?g$/i.test(ph) ? stripJpegExif(raw) : raw);
  const now = new Date();
  fs.utimesSync(targetAbsPath, now, now);
  return { isReal: false, detail: { fallbackPlaceholder: path.basename(ph) } };
}

function ensureUniqueImageFilename(imgDir, baseSlug, ext = '.jpg') {
  fs.mkdirSync(imgDir, { recursive: true });
  const existingLower = new Set(fs.readdirSync(imgDir).map((f) => f.toLowerCase()));
  let candidate = `${baseSlug}${ext}`;
  let n = 2;
  while (existingLower.has(candidate.toLowerCase())) {
    candidate = `${baseSlug}-${n}${ext}`;
    n++;
  }
  return candidate;
}

// ==================== Sitemap & IndexNow ====================
function updateSitemapXml(site, newLocUrl, dateStr) {
  const smPath = path.join(site.dir, site.sitemapRel);
  if (!fs.existsSync(smPath)) return false;
  const xml = fs.readFileSync(smPath, 'utf-8');
  if (xml.includes(`<loc>${newLocUrl}</loc>`)) return false;

  const entry = site.sitemapLastmod
    ? `  <url>\n    <loc>${newLocUrl}</loc>\n    <lastmod>${dateStr}</lastmod>\n  </url>\n`
    : `  <url>\n    <loc>${newLocUrl}</loc>\n  </url>\n`;

  const closeIdx = xml.lastIndexOf('</urlset>');
  if (closeIdx === -1) return false;
  const updated = xml.slice(0, closeIdx) + entry + xml.slice(closeIdx);
  fs.writeFileSync(smPath, updated, 'utf-8');
  return true;
}

async function submitIndexNow(host, urlList) {
  if (!urlList || urlList.length === 0) return { skipped: true };
  try {
    const payload = {
      host,
      key: INDEXNOW_KEY,
      keyLocation: `https://${host}/${INDEXNOW_KEY}.txt`,
      urlList,
    };
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    return { ok: res.ok, status: res.status };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

// ==================== Git Helpers ====================
function gitPull(site) {
  execSync(`git pull --rebase --autostash origin ${site.branch}`, {
    cwd: site.dir,
    stdio: 'inherit',
    timeout: 60000,
    env: GIT_ENV,
  });
}

function syncEngineRepo(currentSiteName = '') {
  if (currentSiteName === 'bambooindustry') return;
  const engineRepoDir = path.join(OWNER_DIR, 'bambooindustry');
  if (!fs.existsSync(path.join(engineRepoDir, '.git'))) return;
  try {
    const out = execFileSync('git', ['pull', '--ff-only', 'origin', 'main'], {
      cwd: engineRepoDir,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 30000,
      env: GIT_ENV,
    });
    if (out && !/Already up to date/i.test(out)) {
      process.stderr.write(`[EngineSync] bambooindustry updated: ${out.trim()}\n`);
    }
  } catch (err) {
    process.stderr.write(`[EngineSync] Warning: failed to fast-forward bambooindustry (${(err.stderr || err.message || '').toString().trim()})\n`);
  }
}

function gitCommitAndPush(site, commitMsg, slugHint = '') {
  execSync('git add .', { cwd: site.dir, stdio: 'inherit', env: GIT_ENV });
  const status = execSync('git status --porcelain', { cwd: site.dir, encoding: 'utf-8', env: GIT_ENV }).trim();
  if (!status) {
    console.log(`[Git] ${site.name}: nothing to commit.`);
    return false;
  }
  execSync(`git commit -m ${JSON.stringify(commitMsg)}`, { cwd: site.dir, stdio: 'inherit', env: GIT_ENV });
  execSync(`git pull --rebase origin ${site.branch}`, { cwd: site.dir, stdio: 'inherit', timeout: 60000, env: GIT_ENV });

  // 1. Always prefer direct push to the default branch (main / master).
  try {
    const out = execFileSync('git', ['push', 'origin', site.branch], {
      cwd: site.dir,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 60000,
      env: GIT_ENV,
    });
    if (out) process.stdout.write(out);
    return true;
  } catch (err) {
    const errText = `${err.stderr || ''}\n${err.stdout || ''}\n${err.message || ''}`;
    process.stderr.write(`[Git] Direct push to ${site.branch} failed:\n${errText.trim()}\n`);
    const isFallbackEligible = /(403|forbidden|not permitted|protected branch|cannot push|GH006|GH013|push declined|remote rejected|rejected)/i.test(errText);
    if (!isFallbackEligible) {
      throw err;
    }
  }

  // 2. Fallback: push a temporary branch, open a PR, auto-merge, delete branch, and sync main/master.
  const rawSlug = slugHint || commitMsg.replace(/^chore\([^)]+\):\s*/i, '');
  const safeSlug = toSafeSlug(rawSlug, `update-${Date.now()}`).slice(0, 60);
  let tempBranch = `autoblog/${site.name}-${safeSlug}`;
  try {
    execFileSync('git', ['show-ref', '--verify', '--quiet', `refs/heads/${tempBranch}`], { cwd: site.dir, env: GIT_ENV });
    tempBranch = `autoblog/${site.name}-${safeSlug}-${Date.now().toString(36)}`;
  } catch {
    // Branch does not exist locally yet — good to use.
  }

  console.log(`[Git] Falling back to PR auto-merge via temporary branch: ${tempBranch}`);
  execFileSync('git', ['checkout', '-b', tempBranch], { cwd: site.dir, stdio: 'inherit', env: GIT_ENV });
  try {
    execFileSync('git', ['push', '-u', 'origin', tempBranch], {
      cwd: site.dir,
      stdio: 'inherit',
      timeout: 60000,
      env: GIT_ENV,
    });
    const prBody = `Automated fallback PR for \`${site.name}\` after direct push to \`${site.branch}\` returned HTTP 403 / was rejected.\n\nCommit: ${commitMsg}`;
    execFileSync(
      'gh',
      ['pr', 'create', '--base', site.branch, '--head', tempBranch, '--title', commitMsg, '--body', prBody],
      { cwd: site.dir, stdio: 'inherit', timeout: 60000, env: GIT_ENV }
    );
    execFileSync(
      'gh',
      ['pr', 'merge', tempBranch, '--merge', '--delete-branch'],
      { cwd: site.dir, stdio: 'inherit', timeout: 60000, env: GIT_ENV }
    );
  } finally {
    try {
      execFileSync('git', ['checkout', site.branch], { cwd: site.dir, stdio: 'inherit', env: GIT_ENV });
      execFileSync('git', ['pull', '--ff-only', 'origin', site.branch], { cwd: site.dir, stdio: 'inherit', timeout: 60000, env: GIT_ENV });
    } catch (syncErr) {
      console.error(`[Git] Warning syncing ${site.branch} after PR merge: ${syncErr.message}`);
    }
    try {
      execFileSync('git', ['branch', '-D', tempBranch], { cwd: site.dir, stdio: 'ignore', env: GIT_ENV });
    } catch {
      // Already deleted by gh pr merge --delete-branch.
    }
  }
  return true;
}

// ==================== Rin (gangsao) Publisher ====================
async function publishToRin(article, coverUrl) {
  const apiBase = String(process.env.RIN_API_URL || '').trim().replace(/\/+$/, '');
  if (!apiBase) {
    throw new Error('Missing RIN_API_URL environment variable for gangsao. Configure it in Project Settings > Environment.');
  }
  const feedPath = process.env.RIN_FEED_PATH || '/feed';
  const loginPath = process.env.RIN_LOGIN_PATH || '/auth/login';
  const headers = { 'Content-Type': 'application/json' };

  if (process.env.RIN_ADMIN_USERNAME && process.env.RIN_ADMIN_PASSWORD) {
    const loginRes = await fetch(apiBase + loginPath, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: process.env.RIN_ADMIN_USERNAME,
        password: process.env.RIN_ADMIN_PASSWORD,
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!loginRes.ok) {
      throw new Error(`Rin login failed HTTP ${loginRes.status}: ${(await loginRes.text()).slice(0, 200)}`);
    }
    const setCookies =
      typeof loginRes.headers.getSetCookie === 'function'
        ? loginRes.headers.getSetCookie()
        : [loginRes.headers.get('set-cookie')].filter(Boolean);
    if (setCookies.length > 0) {
      headers.Cookie = setCookies.map((c) => c.split(';')[0]).join('; ');
    }
    try {
      const body = await loginRes.json();
      const token = body?.token || body?.data?.token;
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch (_) {}
  } else if (process.env.RIN_COOKIE) {
    headers.Cookie = process.env.RIN_COOKIE;
  } else if (process.env.RIN_TOKEN) {
    headers.Authorization = `Bearer ${process.env.RIN_TOKEN}`;
  }

  const contentToPublish = coverUrl ? `![](${coverUrl})\n\n${article.content}` : article.content;
  const payload = {
    title: article.title,
    content: contentToPublish,
    summary: article.summary,
    tags: article.tags,
    draft: false,
    listed: true,
    createdAt: new Date().toISOString(),
    ...(coverUrl ? { avatar: coverUrl } : {}),
  };

  const res = await fetch(apiBase + feedPath, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(25000),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(
      `Rin publish failed HTTP ${res.status}: ${text.slice(0, 250)} (check RIN_ADMIN_USERNAME/RIN_ADMIN_PASSWORD or RIN_TOKEN/RIN_COOKIE in Project Settings > Environment)`
    );
  }
  let data = {};
  try {
    data = JSON.parse(text);
  } catch (_) {}
  const postId = data?.insertedId || data?.id || data?.data?.id || data?.data?.insertedId;
  if (!postId) {
    throw new Error(`Rin returned HTTP 200 but no postId in body: ${text.slice(0, 250)}`);
  }
  return { postId, slugUrl: `https://www.gangsao.com/feed/${postId}`, contentToPublish };
}

// ==================== Site Data Loaders ====================
function getTitlesPath(site) {
  const primary = path.join(site.dir, site.titlesRel);
  if (fs.existsSync(primary)) return primary;
  const fallback = path.join(site.dir, 'scripts', 'titles.json');
  return fallback;
}

function loadTitlesList(site) {
  const p = getTitlesPath(site);
  if (!fs.existsSync(p)) return { path: p, list: [] };
  const raw = fs.readFileSync(p, 'utf-8').replace(/^\uFEFF/, '');
  return { path: p, list: JSON.parse(raw || '[]') };
}

function getNextNumericId(site, titlesList) {
  const postsDir = path.join(site.dir, site.postsRel);
  if (site.name === 'hssolarcom' || site.name === 'hssolarcn') {
    let maxId = site.name === 'hssolarcom' ? 84 : 78;
    if (fs.existsSync(postsDir)) {
      for (const f of fs.readdirSync(postsDir)) {
        const m = f.match(/^news-(\d+)\.md$/i);
        if (m) maxId = Math.max(maxId, parseInt(m[1], 10));
      }
    }
    for (const item of titlesList) {
      if (typeof item?.id === 'number') maxId = Math.max(maxId, item.id);
      const m = String(item?.slug || '').match(/^news-(\d+)$/i);
      if (m) maxId = Math.max(maxId, parseInt(m[1], 10));
    }
    return maxId + 1;
  }
  if (site.name === 'bambooflooringchina') {
    let maxId = 460;
    if (fs.existsSync(postsDir)) {
      for (const f of fs.readdirSync(postsDir)) {
        const m = f.match(/^news-detail-(\d+)\.md$/i);
        if (m) maxId = Math.max(maxId, parseInt(m[1], 10));
      }
    }
    return maxId + 1;
  }
  if (site.name === 'yinai') {
    let maxNum = 93;
    if (fs.existsSync(postsDir)) {
      for (const f of fs.readdirSync(postsDir)) {
        const m = f.match(/^(\d+)-/);
        if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
      }
    }
    for (const item of titlesList) {
      const m = String(item?.slug || '').match(/^(\d+)-/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    }
    return maxNum + 1;
  }
  return null;
}

// ==================== Subcommand: status ====================
function cmdStatus() {
  const rows = [];
  for (const name of Object.keys(SITES)) {
    const site = getSite(name);
    const { list } = loadTitlesList(site);
    const pendingTitles = list.filter((x) => isTaskPending(x, site.name)).length;
    const placeholders = collectPendingPlaceholders(site);
    rows.push({
      site: site.name,
      domain: site.host,
      lang: site.lang,
      branch: site.branch,
      imagesPerPost: site.multiImage ? '3-4 (1 cover + 2-3 inline)' : '1 (cover)',
      pendingTitles,
      totalTitles: list.length,
      needReplenishTitles: pendingTitles < LOW_WATERMARK,
      pendingPlaceholders: placeholders.length,
    });
  }
  console.log(JSON.stringify({ ownerDir: OWNER_DIR, sites: rows }, null, 2));
}

// ==================== Subcommand: prepare ====================
function cmdPrepare(opts) {
  const site = getSite(opts.site);
  if (!opts['no-pull']) {
    syncEngineRepo(site.name);
    gitPull(site);
  }
  const { path: titlesPath, list } = loadTitlesList(site);
  const pendingItems = list.filter((x) => isTaskPending(x, site.name));
  const targetIdx = list.findIndex((x) => isTaskPending(x, site.name));
  const targetItem = targetIdx !== -1 ? list[targetIdx] : null;
  const seedTitle = targetItem
    ? String(targetItem.title || targetItem.topicHint || targetItem.topic || '').trim()
    : '';
  const presetSlug = targetItem ? String(targetItem.slug || '').trim() : '';
  const recentTitles = list
    .filter((x) => !isTaskPending(x, site.name) && (x.title || x.topic))
    .map((x) => String(x.title || x.topic).trim())
    .slice(-30);

  const nextId = getNextNumericId(site, list);
  const pendingPlaceholders = collectPendingPlaceholders(site);

  let tagsPool = site.existingTags || null;
  if (site.name === 'allbambooflooring') {
    const tp = path.join(site.dir, 'scripts', 'tags-pool.json');
    if (fs.existsSync(tp)) {
      try {
        tagsPool = JSON.parse(fs.readFileSync(tp, 'utf-8'));
      } catch (_) {}
    }
  }

  let replenishContext = null;
  if (pendingItems.length < LOW_WATERMARK) {
    const dpPath = path.join(site.dir, 'scripts', 'default-prompt.md');
    const dirPath = path.join(site.dir, 'scripts', 'directions.json');
    let activeDirection = null;
    if (fs.existsSync(dirPath)) {
      try {
        const dirs = JSON.parse(fs.readFileSync(dirPath, 'utf-8').replace(/^\uFEFF/, ''));
        activeDirection = Array.isArray(dirs) ? dirs.find((d) => d && d.status === 'pending' && d.direction) : null;
      } catch (_) {}
    }
    replenishContext = {
      needed: true,
      pendingCount: pendingItems.length,
      lowWatermark: LOW_WATERMARK,
      targetAddCount: 5,
      activeDirection,
      defaultPromptPath: fs.existsSync(dpPath) ? dpPath : null,
    };
  }

  const draftJsonPath = `/tmp/autoblog-draft-${site.name}.json`;
  const brief = {
    site: site.name,
    domain: site.host,
    branch: site.branch,
    language: site.lang,
    brand: site.brand,
    titlesFile: titlesPath,
    pendingTitlesCount: pendingItems.length,
    seedTitle: seedTitle || null,
    presetSlug: presetSlug || null,
    nextNumericId: nextId,
    guidelines: site.guidelines,
    existingCategories: site.existingCategories || null,
    existingTags: tagsPool,
    recentPublishedTitles: recentTitles,
    pendingPlaceholdersToBackfill: pendingPlaceholders.slice(0, 4),
    replenishTitles: replenishContext || { needed: false, pendingCount: pendingItems.length },
    requiredDraftSchema: {
      draftPath: draftJsonPath,
      fields: {
        title: 'Refined keyword-first article title',
        slug: 'Lowercase hyphenated SEO slug (for yinai: pinyin/english suffix without leading number)',
        description: '140-160 char SEO meta description (30 words for allbambooflooring; 120-150 zh chars for yinai/hssolarcn)',
        summary: '2-sentence summary / excerpt',
        keywords: 'Comma-separated core keywords',
        tags: 'Array of 3-5 tags (or single category string for xcspa, e.g. "Outdoor Spas")',
        categories: 'Array of 1-2 categories (used by yinaicomcn)',
        imageFilename: 'Optional keyword-rich .jpg filename (used by bambooflooringchina / hssolarcom)',
        coverImage: {
          alt: 'Descriptive alt text for cover image',
          prompt: 'Detailed 16:9 photorealistic English photography prompt (logged to scripts/image-prompts.md; placeholder.jpg copied by default)',
        },
        inlineImages: site.multiImage
          ? [
              {
                filenameSlug: 'descriptive-inline-image-1-slug',
                alt: 'Descriptive alt text 1',
                prompt: 'Detailed 16:9 photorealistic English prompt 1',
              },
              {
                filenameSlug: 'descriptive-inline-image-2-slug',
                alt: 'Descriptive alt text 2',
                prompt: 'Detailed 16:9 photorealistic English prompt 2',
              },
            ]
          : [],
        content: site.multiImage
          ? 'Full ~1,500-word Markdown body (no frontmatter, no H1, with {{IMAGE_2}}, {{IMAGE_3}} on their own lines and 1-2 Markdown tables)'
          : 'Full Markdown body (no frontmatter, no H1, with 1-2 Markdown comparison/spec tables)',
      },
    },
  };

  console.log(JSON.stringify(brief, null, 2));
}

// ==================== Subcommand: publish ====================
async function cmdPublish(opts) {
  const site = getSite(opts.site);
  const draftPath = opts.draft || `/tmp/autoblog-draft-${site.name}.json`;
  if (!fs.existsSync(draftPath)) {
    throw new Error(`Draft JSON file not found: ${draftPath}`);
  }
  const draft = JSON.parse(fs.readFileSync(draftPath, 'utf-8'));
  const usedModel = String(opts.model || 'antigravity-pro').trim();
  const bj = getBeijingParts();
  const mode = site.lang === 'zh' ? 'zh' : site.noTilde ? 'noTilde' : 'en';

  const cleanTitle = repairCorruptedSymbols(String(draft.title || '').trim(), mode);
  let cleanBody = cleanBodyMarkdown(draft.content || draft.body || '', site);
  validateArticle({ ...draft, title: cleanTitle }, cleanBody, site);

  const { path: titlesPath, list: titlesList } = loadTitlesList(site);
  let targetIndex = titlesList.findIndex((x) => isTaskPending(x, site.name));
  if (targetIndex === -1) {
    titlesList.push({ title: '', slug: '', published: false });
    targetIndex = titlesList.length - 1;
  }
  const origItem = titlesList[targetIndex] || {};

  const postsDir = path.join(site.dir, site.postsRel);
  const imgDir = path.join(site.dir, site.imagesRel);
  const promptsPath = path.join(site.dir, site.promptsRel);
  fs.mkdirSync(postsDir, { recursive: true });
  fs.mkdirSync(imgDir, { recursive: true });
  fs.mkdirSync(path.dirname(promptsPath), { recursive: true });

  const coverAlt = repairCorruptedSymbols(String(draft.coverImage?.alt || cleanTitle).trim(), mode);
  const coverPrompt = repairCorruptedSymbols(
    String(draft.coverImage?.prompt || `Photorealistic 16:9 commercial architectural photograph of ${cleanTitle}`).replace(/\s+/g, ' ').trim(),
    'en'
  );
  const allowRealImages = Boolean(opts['with-images']);
  const coverGenPath = allowRealImages ? (draft.coverImage?.generatedPath || null) : null;

  let finalSlug = '';
  let postAbsPath = '';
  let canonicalPostUrl = '';
  const imageResults = [];

  // ---------- 1 & 3: bambooindustry & chinabathtub ----------
  if (site.name === 'bambooindustry' || site.name === 'chinabathtub') {
    const baseSlug = toSafeSlug(draft.slug || cleanTitle, site.name === 'bambooindustry' ? 'bamboo-guide' : 'bathroom-guide');
    finalSlug = baseSlug;
    let c = 2;
    while (fs.existsSync(path.join(postsDir, `${finalSlug}.md`))) {
      finalSlug = `${baseSlug}-${c++}`;
    }

    const coverBase = site.name === 'bambooindustry' ? `${finalSlug}-cover` : finalSlug;
    const coverFilename = ensureUniqueImageFilename(imgDir, coverBase, '.jpg');
    const coverRes = materializeImage(coverGenPath, path.join(imgDir, coverFilename), imgDir);
    imageResults.push({ role: 'cover', filename: coverFilename, ...coverRes });

    const inlines = Array.isArray(draft.inlineImages) ? draft.inlineImages.slice(0, 4) : [];
    const processedInlines = [];
    for (let i = 0; i < inlines.length; i++) {
      const item = inlines[i];
      const itemBase = toSafeSlug(item.filenameSlug || `${finalSlug}-detail-${i + 1}`, `${finalSlug}-detail-${i + 1}`);
      const fn = ensureUniqueImageFilename(imgDir, itemBase, '.jpg');
      const alt = repairCorruptedSymbols(String(item.alt || `${cleanTitle} - Detail ${i + 1}`).trim(), mode);
      const prm = repairCorruptedSymbols(String(item.prompt || `Photorealistic 16:9 detail photograph of ${alt}`).replace(/\s+/g, ' ').trim(), 'en');
      const res = materializeImage(allowRealImages ? (item.generatedPath || null) : null, path.join(imgDir, fn), imgDir);
      imageResults.push({ role: `inline-${i + 1}`, filename: fn, ...res });

      const mdTag = `![${alt}](@assets/images/blog/${fn})`;
      const phRegex = new RegExp(`\\{\\{IMAGE_${i + 2}\\}\\}`, 'g');
      if (phRegex.test(cleanBody)) {
        cleanBody = cleanBody.replace(phRegex, mdTag);
      } else {
        const h2s = [...cleanBody.matchAll(/^##\s+.+$/gm)];
        if (h2s.length > i) {
          const pos = h2s[i].index + h2s[i][0].length;
          const nextP = cleanBody.indexOf('\n\n', pos + 2);
          cleanBody = nextP !== -1 ? cleanBody.slice(0, nextP) + `\n\n${mdTag}` + cleanBody.slice(nextP) : `${cleanBody}\n\n${mdTag}`;
        } else {
          cleanBody += `\n\n${mdTag}`;
        }
      }
      processedInlines.push({ index: i + 1, filename: fn, alt, prompt: prm, markdownTag: mdTag });
    }
    cleanBody = cleanBody.replace(/\{\{IMAGE_\d+\}\}/g, '').trim();

    const desc = repairCorruptedSymbols(String(draft.description || draft.summary || cleanTitle).trim(), mode);
    const md = [
      '---',
      `title: ${JSON.stringify(cleanTitle)}`,
      `description: ${JSON.stringify(desc)}`,
      `author: ${JSON.stringify(site.brand)}`,
      `date: ${bj.isoUtc}`,
      `image: "@assets/images/blog/${coverFilename}"`,
      `imageAlt: ${JSON.stringify(coverAlt)}`,
      'isFeatured: false',
      '---',
      '',
      cleanBody,
      '',
    ].join('\n');

    postAbsPath = path.join(postsDir, `${finalSlug}.md`);
    fs.writeFileSync(postAbsPath, md, 'utf-8');

    const inlineSection =
      processedInlines.length > 0
        ? processedInlines
            .map((img) =>
              [
                `### 正文配图 ${img.index}：\`${img.filename}\``,
                `- **保存路径**: \`src/assets/images/blog/${img.filename}\``,
                `- **正文嵌入代码**: \`${img.markdownTag}\``,
                '- **英文生图提示词 (16:9)**:',
                '```text',
                img.prompt,
                '```',
              ].join('\n')
            )
            .join('\n\n')
        : '_本次未额外生成正文配图_';

    const logEntry = [
      '',
      `## ${cleanTitle}`,
      `- **发布时间**: ${bj.isoUtc}`,
      `- **生成模型**: \`${usedModel}\``,
      `- **文章 Slug**: \`${finalSlug}\``,
      `- **图片总计**: 1 张封面图 + ${processedInlines.length} 张正文配图（16:9）`,
      '',
      `### 封面图：\`${coverFilename}\``,
      `- **保存路径**: \`src/assets/images/blog/${coverFilename}\``,
      '- **英文生图提示词 (16:9)**:',
      '```text',
      coverPrompt,
      '```',
      '',
      inlineSection,
      '',
      '---',
    ].join('\n');
    fs.appendFileSync(promptsPath, logEntry, 'utf-8');

    titlesList[targetIndex] =
      site.name === 'bambooindustry'
        ? { title: cleanTitle, slug: finalSlug, published: true, model: usedModel, publishedAt: bj.isoUtc, domain: site.host }
        : { title: cleanTitle, slug: finalSlug, published: true, model: usedModel };
    canonicalPostUrl = site.canonicalUrl(finalSlug);
  }

  // ---------- 2: xcspa ----------
  else if (site.name === 'xcspa') {
    const baseSlug = toSafeSlug(draft.slug || cleanTitle, 'outdoor-swim-spa-guide', 75);
    finalSlug = baseSlug;
    let c = 2;
    while (fs.existsSync(path.join(postsDir, `${finalSlug}.md`))) {
      finalSlug = `${baseSlug}-${c++}`;
    }

    const coverFilename = `${finalSlug}-1.jpg`;
    const coverRes = materializeImage(coverGenPath, path.join(imgDir, coverFilename), imgDir);
    imageResults.push({ role: 'cover', filename: coverFilename, ...coverRes });

    const inlines = Array.isArray(draft.inlineImages) ? draft.inlineImages.slice(0, 4) : [];
    let promptEntry = `\n## ${cleanTitle}\n- **Slug**: \`${finalSlug}\`\n- **Article File**: \`docs/src/blog/${finalSlug}.md\`\n- **Generated By**: \`${usedModel}\` (${bj.datetimeMin} CST)\n\n`;
    promptEntry += `### 1. Cover Image: \`${coverFilename}\`\n- **Target Path**: \`docs/src/public/assets/image/blog/${coverFilename}\`\n- **Aspect Ratio**: 16:9\n- **Prompt**: ${coverPrompt}\n\n`;

    for (let i = 0; i < inlines.length; i++) {
      const imgNum = i + 2;
      const fn = `${finalSlug}-${imgNum}.jpg`;
      const item = inlines[i];
      const alt = repairCorruptedSymbols(String(item.alt || cleanTitle).replace(/"/g, "'").trim(), mode);
      const prm = repairCorruptedSymbols(String(item.prompt || `16:9 photorealistic photograph of ${alt}, subtle XC Spa branding`).replace(/\s+/g, ' ').trim(), 'en');
      const res = materializeImage(allowRealImages ? (item.generatedPath || null) : null, path.join(imgDir, fn), imgDir);
      imageResults.push({ role: `inline-${i + 1}`, filename: fn, ...res });

      const mdTag = `![${alt}](/assets/image/blog/${fn})`;
      const phRegex = new RegExp(`\\{\\{IMAGE_${imgNum}\\}\\}`, 'g');
      if (phRegex.test(cleanBody)) {
        cleanBody = cleanBody.replace(phRegex, mdTag);
      } else {
        const h2s = [...cleanBody.matchAll(/^##\s+.+$/gm)];
        if (h2s.length > i) {
          const pos = h2s[i].index + h2s[i][0].length;
          const nextP = cleanBody.indexOf('\n\n', pos + 2);
          cleanBody = nextP !== -1 ? cleanBody.slice(0, nextP) + `\n\n${mdTag}` + cleanBody.slice(nextP) : `${cleanBody}\n\n${mdTag}`;
        } else {
          cleanBody += `\n\n${mdTag}`;
        }
      }
      promptEntry += `### ${imgNum}. Inline Image: \`${fn}\`\n- **Target Path**: \`docs/src/public/assets/image/blog/${fn}\`\n- **Aspect Ratio**: 16:9\n- **Prompt**: ${prm}\n\n`;
    }
    cleanBody = cleanBody.replace(/\{\{IMAGE_\d+\}\}/g, '').trim();
    promptEntry += '---\n';

    const desc = repairCorruptedSymbols(String(draft.description || draft.desc || cleanTitle).trim(), mode);
    const tagStr = Array.isArray(draft.tags) ? String(draft.tags[0] || 'Outdoor Spas') : String(draft.tags || 'Outdoor Spas');
    const md = [
      '---',
      `title: ${JSON.stringify(cleanTitle)}`,
      `image: "/assets/image/blog/${coverFilename}"`,
      'outline: deep',
      `desc: ${JSON.stringify(desc)}`,
      `tags: ${JSON.stringify(tagStr.trim())}`,
      `updateTime: "${bj.datetimeMin}"`,
      '---',
      `# ${cleanTitle}`,
      '',
      cleanBody,
      '',
    ].join('\n');

    postAbsPath = path.join(postsDir, `${finalSlug}.md`);
    fs.writeFileSync(postAbsPath, md, 'utf-8');
    if (!fs.existsSync(promptsPath)) fs.writeFileSync(promptsPath, '# XC Spa Blog Image Prompts Log\n\n---\n', 'utf-8');
    fs.appendFileSync(promptsPath, promptEntry, 'utf-8');

    titlesList[targetIndex] = { title: cleanTitle, slug: finalSlug, published: true, model: usedModel, publishedAt: bj.datetimeMin };
    canonicalPostUrl = site.canonicalUrl(finalSlug);
  }

  // ---------- 4: hssolarcom ----------
  else if (site.name === 'hssolarcom') {
    const nextId = getNextNumericId(site, titlesList);
    finalSlug = `news-${nextId}`;
    const suffix = 'Homesun: China Solar Panels Supplier';
    const seoTitle = `${cleanTitle} - ${suffix}`;
    const summary = repairCorruptedSymbols(String(draft.summary || draft.description || cleanTitle).replace(/\s+/g, ' ').trim(), mode);
    const desc = repairCorruptedSymbols(String(draft.description || summary).replace(/\s+/g, ' ').trim(), mode);
    const keywords = repairCorruptedSymbols(String(draft.keywords || cleanTitle).trim(), mode);

    const kwBase = toSafeSlug(draft.imageFilename || `${cleanTitle}`, `homesun-solar-news-${nextId}`, 64);
    const imageFilename = ensureUniqueImageFilename(imgDir, kwBase, '.jpg');
    const coverRes = materializeImage(coverGenPath, path.join(imgDir, imageFilename), imgDir);
    imageResults.push({ role: 'cover', filename: imageFilename, ...coverRes });
    const imageWebPath = `/Uploads/images/2026/${imageFilename}`;

    const firstH2 = cleanBody.match(/^##\s+.*$/m);
    const imgSnippet = `![${coverAlt.replace(/"/g, '')}](${imageWebPath})`;
    if (!cleanBody.includes(imageWebPath)) {
      if (firstH2 && typeof firstH2.index === 'number') {
        const pos = firstH2.index + firstH2[0].length;
        cleanBody = cleanBody.slice(0, pos) + `\n\n${imgSnippet}` + cleanBody.slice(pos);
      } else {
        cleanBody = `${imgSnippet}\n\n${cleanBody}`;
      }
    }

    const md = [
      '---',
      `id: ${nextId}`,
      'type: "news"',
      `title: ${JSON.stringify(cleanTitle)}`,
      `date: "${bj.datetimeSec}"`,
      `image: "${imageWebPath}"`,
      `summary: ${JSON.stringify(summary)}`,
      `seoTitle: ${JSON.stringify(seoTitle)}`,
      `description: ${JSON.stringify(desc)}`,
      `keywords: ${JSON.stringify(keywords)}`,
      '---',
      '',
      cleanBody,
      '',
    ].join('\n');

    postAbsPath = path.join(postsDir, `${finalSlug}.md`);
    fs.writeFileSync(postAbsPath, md, 'utf-8');

    const logEntry = `## ${finalSlug} | ${cleanTitle}\n- **Target URL**: https://www.hssolar.com/news/${finalSlug}\n- **Slug**: \`${finalSlug}\` (\`${finalSlug}.md\`)\n- **Image Filename**: \`${imageFilename}\`\n- **Image Path**: \`public${imageWebPath}\`\n- **Image Source**: \`${coverRes.isReal ? 'antigravity-native-1024x576' : 'placeholder-fallback'}\`\n- **Generated By Model**: \`${usedModel}\`\n- **Created At (CST)**: ${bj.datetimeSec}\n- **16:9 English Prompt**:\n\`\`\`text\n${coverPrompt}\n\`\`\`\n\n---\n\n`;
    fs.appendFileSync(promptsPath, logEntry, 'utf-8');

    titlesList[targetIndex] = { id: nextId, title: cleanTitle, slug: finalSlug, image: imageWebPath, published: true, model: usedModel, date: bj.datetimeSec };
    canonicalPostUrl = site.canonicalUrl(finalSlug);
  }

  // ---------- 5: yinai ----------
  else if (site.name === 'yinai') {
    const nextNum = getNextNumericId(site, titlesList);
    const rawSuffix = toSafeSlug(String(draft.slug || '').replace(/^\d+-/, ''), `yinai-zhudiban-article-${nextNum}`, 60);
    finalSlug = `${nextNum}-${rawSuffix}`;
    const shortSlug = rawSuffix.split('-').slice(0, 4).join('-') || rawSuffix;
    const coverFilename = `${nextNum}-${shortSlug}-fengmian.jpg`;
    const coverRes = materializeImage(coverGenPath, path.join(imgDir, coverFilename), imgDir);
    imageResults.push({ role: 'cover', filename: coverFilename, ...coverRes });
    const coverWebPath = `/d/file/news/2026/${coverFilename}`;

    const keywords = repairCorruptedSymbols(String(draft.keywords || cleanTitle).trim(), 'zh');
    const desc = repairCorruptedSymbols(String(draft.description || cleanTitle).trim(), 'zh');
    const excerpt = repairCorruptedSymbols(String(draft.summary || draft.excerpt || desc).trim(), 'zh');

    const md = [
      '---',
      `title: ${JSON.stringify(cleanTitle)}`,
      `keywords: ${JSON.stringify(keywords)}`,
      `description: ${JSON.stringify(desc)}`,
      `slugName: "${finalSlug}"`,
      `pubDate: "${bj.datetimeSec}"`,
      `cover: "${coverWebPath}"`,
      `excerpt: ${JSON.stringify(excerpt)}`,
      'order: 0',
      '---',
      '',
      cleanBody,
      '',
    ].join('\n');

    postAbsPath = path.join(postsDir, `${finalSlug}.md`);
    fs.writeFileSync(postAbsPath, md, 'utf-8');

    const pendingImgPath = path.join(site.dir, 'scripts', 'pending-images.json');
    let pendingArr = [];
    if (fs.existsSync(pendingImgPath)) {
      try {
        pendingArr = JSON.parse(fs.readFileSync(pendingImgPath, 'utf-8'));
      } catch (_) {}
    }
    pendingArr.push({
      id: nextNum,
      slug: finalSlug,
      title: cleanTitle,
      fileName: coverFilename,
      targetPath: `public${coverWebPath}`,
      prompt: coverPrompt,
      createdAt: bj.datetimeSec,
      replaced: coverRes.isReal,
      replacedAt: coverRes.isReal ? bj.isoUtc : null,
    });
    fs.writeFileSync(pendingImgPath, JSON.stringify(pendingArr, null, 2) + '\n', 'utf-8');

    const logEntry = `\n## 第 ${nextNum} 篇 | ${cleanTitle}\n\n- **发布时间**：${bj.datetimeSec}（生成模型：\`${usedModel}\`）\n- **对应 Slug**：\`${finalSlug}\`\n- **博文路径**：\`src/content/news/${finalSlug}.md\`\n- **图片名称**：\`${coverFilename}\`\n- **图片保存路径**：\`public${coverWebPath}\`\n- **官网预览地址**：\`https://www.yinai.cn/news/${finalSlug}\`\n- **16:9 封面图制作提示词**：\n\n\`\`\`text\n${coverPrompt}\n\`\`\`\n\n---\n`;
    fs.appendFileSync(promptsPath, logEntry, 'utf-8');

    titlesList[targetIndex] = { title: cleanTitle, slug: finalSlug, published: true, model: usedModel };
    canonicalPostUrl = site.canonicalUrl(finalSlug);
  }

  // ---------- 6: yinaicomcn (Hugo TOML +++) ----------
  else if (site.name === 'yinaicomcn') {
    const baseSlug = toSafeSlug(origItem.slug || draft.slug || cleanTitle, `yinai-post-${Date.now()}`);
    finalSlug = baseSlug;
    let c = 2;
    while (fs.existsSync(path.join(postsDir, `${finalSlug}.md`))) {
      finalSlug = `${baseSlug}-${c++}`;
    }

    const imageFilename = `${finalSlug}.jpg`;
    const coverRes = materializeImage(coverGenPath, path.join(imgDir, imageFilename), imgDir);
    imageResults.push({ role: 'cover', filename: imageFilename, ...coverRes });
    const publicImageUrl = `/assets/image/${imageFilename}`;

    const escToml = (v) =>
      repairCorruptedSymbols(String(v || ''), 'noTilde')
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"')
        .replace(/\r?\n/g, ' ')
        .trim();

    const cats = Array.isArray(draft.categories) && draft.categories.length > 0 ? draft.categories.slice(0, 2) : ['Bamboo'];
    const tags = Array.isArray(draft.tags) && draft.tags.length > 0 ? draft.tags.slice(0, 5) : ['Bamboo-Flooring', 'Building-Materials'];
    const desc = escToml(draft.description || draft.summary || cleanTitle);

    const toml = [
      '+++',
      `date = '${bj.isoOffset}'`,
      `title = "${escToml(cleanTitle)}"`,
      `slug = '${finalSlug}'`,
      `description = "${desc}"`,
      `tags = [${tags.map((t) => `"${escToml(t)}"`).join(', ')}]`,
      `categories = [${cats.map((cStr) => `"${escToml(cStr)}"`).join(', ')}]`,
      `image = "${publicImageUrl}"`,
      '+++',
      '',
      cleanBody,
      '',
    ].join('\n');

    postAbsPath = path.join(postsDir, `${finalSlug}.md`);
    fs.writeFileSync(postAbsPath, toml, 'utf-8');

    const logEntry = [
      `## ${finalSlug}`,
      '',
      `- **Date**: ${bj.isoOffset}`,
      `- **Title**: ${cleanTitle}`,
      `- **Slug**: ${finalSlug}`,
      `- **Image Name**: ${imageFilename}`,
      `- **Save Path**: static/assets/image/${imageFilename}`,
      '- **Aspect Ratio**: 16:9',
      `- **Auto-Gen Source**: ${coverRes.isReal ? 'antigravity-native-1024x576' : 'placeholder.jpg'}`,
      '- **Prompt (English)**:',
      '',
      `> ${coverPrompt}`,
      '',
      '---',
      '',
    ].join('\n');
    fs.appendFileSync(promptsPath, logEntry, 'utf-8');

    canonicalPostUrl = site.canonicalUrl(finalSlug);
    titlesList[targetIndex] = {
      ...origItem,
      title: cleanTitle,
      slug: finalSlug,
      published: true,
      model: usedModel,
      image: publicImageUrl,
      imageSource: coverRes.isReal ? 'antigravity-native-1024x576' : 'placeholder.jpg',
      imagePrompt: coverPrompt,
      publishedAt: bj.isoOffset,
      url: canonicalPostUrl,
    };
  }

  // ---------- 7: bambooflooringchina ----------
  else if (site.name === 'bambooflooringchina') {
    const nextId = getNextNumericId(site, titlesList);
    finalSlug = `news-detail-${nextId}`;
    const imgBase = toSafeSlug(draft.imageFilename || cleanTitle, `bamboo-flooring-guide-${nextId}`, 72);
    const imageFileName = ensureUniqueImageFilename(imgDir, imgBase, '.jpg');
    const coverRes = materializeImage(coverGenPath, path.join(imgDir, imageFileName), imgDir);
    imageResults.push({ role: 'cover', filename: imageFileName, ...coverRes });

    const keywords = repairCorruptedSymbols(String(draft.keywords || cleanTitle).trim(), mode);
    const desc = repairCorruptedSymbols(String(draft.description || cleanTitle).trim(), mode);
    const summary = repairCorruptedSymbols(String(draft.summary || desc).trim(), mode);

    const md = [
      '---',
      `id: ${nextId}`,
      `slug: "${finalSlug}"`,
      `title: ${JSON.stringify(cleanTitle)}`,
      `keywords: ${JSON.stringify(keywords)}`,
      `description: ${JSON.stringify(desc)}`,
      `date: "${bj.datetimeSec}"`,
      `image: "/img/2026/${imageFileName}"`,
      `summary: ${JSON.stringify(summary)}`,
      '---',
      '',
      cleanBody,
      '',
    ].join('\n');

    postAbsPath = path.join(postsDir, `${finalSlug}.md`);
    fs.writeFileSync(postAbsPath, md, 'utf-8');

    const logEntry = `\n## ${finalSlug} | ${cleanTitle}\n\n- **发布时间（北京时间）：** ${bj.datetimeSec}\n- **生成模型：** \`${usedModel}\`\n- **图片保存路径：** \`public/img/2026/${imageFileName}\`\n- **Frontmatter 引用路径：** \`/img/2026/${imageFileName}\`\n- **16:9 封面图英文提示词：**\n\n\`\`\`text\n${coverPrompt}\n\`\`\`\n\n---\n`;
    fs.appendFileSync(promptsPath, logEntry, 'utf-8');

    titlesList[targetIndex] = {
      title: cleanTitle,
      slug: finalSlug,
      image: `/img/2026/${imageFileName}`,
      model: usedModel,
      published: true,
      publishedAt: bj.datetimeSec,
    };
    canonicalPostUrl = site.canonicalUrl(finalSlug);
  }

  // ---------- 8: hssolarcn ----------
  else if (site.name === 'hssolarcn') {
    const nextId = getNextNumericId(site, titlesList);
    finalSlug = `news-${nextId}`;
    const imageFileName = `${finalSlug}.jpg`;
    const coverRes = materializeImage(coverGenPath, path.join(imgDir, imageFileName), imgDir);
    imageResults.push({ role: 'cover', filename: imageFileName, ...coverRes });
    const imageWebPath = `/Uploads/images/2026/${imageFileName}`;

    const summary = repairCorruptedSymbols(String(draft.summary || draft.description || cleanTitle).replace(/\s+/g, ' ').trim(), 'zh');
    const keywords = repairCorruptedSymbols(String(draft.keywords || '光伏组件').replace(/\s+/g, ' ').trim(), 'zh');

    const md = [
      '---',
      `id: ${nextId}`,
      'type: "news"',
      `title: ${JSON.stringify(cleanTitle)}`,
      `date: "${bj.datetimeSec}"`,
      `image: "${imageWebPath}"`,
      `summary: ${JSON.stringify(summary)}`,
      `seoTitle: ${JSON.stringify(`${cleanTitle} - ${site.brand}`)}`,
      `description: ${JSON.stringify(summary)}`,
      `keywords: ${JSON.stringify(keywords)}`,
      '---',
      '',
      cleanBody,
      '',
    ].join('\n');

    postAbsPath = path.join(postsDir, `${finalSlug}.md`);
    fs.writeFileSync(postAbsPath, md, 'utf-8');

    const logEntry = [
      '',
      `### ${finalSlug} | ${cleanTitle}`,
      `- **生成时间**：${bj.datetimeSec}（文本模型：\`${usedModel}\`）`,
      `- **配图来源**：\`${coverRes.isReal ? 'antigravity-native-1024x576' : '本地占位图（待生图替换）'}\``,
      `- **对应博文**：\`src/content/news/${finalSlug}.md\``,
      `- **图片路径**：\`public/Uploads/images/2026/${imageFileName}\``,
      '- **英文生图提示词（16:9）**：',
      `  > ${coverPrompt}`,
      '',
      '---',
      '',
    ].join('\n');
    fs.appendFileSync(promptsPath, logEntry, 'utf-8');

    titlesList[targetIndex] = { title: cleanTitle, slug: finalSlug, published: true, model: usedModel };
    canonicalPostUrl = site.canonicalUrl(finalSlug);
  }

  // ---------- 9: allbambooflooring ----------
  else if (site.name === 'allbambooflooring') {
    const baseSlug = toSafeSlug(origItem.slug || draft.slug || cleanTitle, `post-${bj.date}`);
    finalSlug = baseSlug;
    let c = 2;
    while (fs.existsSync(path.join(postsDir, `${finalSlug}.md`))) {
      finalSlug = `${baseSlug}-${c++}`;
    }

    const heroFileName = `${finalSlug}-hero.jpg`;
    const coverRes = materializeImage(coverGenPath, path.join(imgDir, heroFileName), imgDir);
    imageResults.push({ role: 'cover', filename: heroFileName, ...coverRes });

    const cleanTags =
      Array.isArray(draft.tags) && draft.tags.length > 0
        ? draft.tags.map((t) => toSafeSlug(t, '')).filter(Boolean).slice(0, 5)
        : ['bamboo-flooring', 'buyer-guide'];
    const desc = repairCorruptedSymbols(String(draft.description || draft.summary || cleanTitle).trim(), mode);

    const md = [
      '---',
      `title: ${JSON.stringify(cleanTitle)}`,
      `published: ${bj.date}`,
      'pinned: false',
      `description: ${JSON.stringify(desc)}`,
      `tags: ${JSON.stringify(cleanTags)}`,
      'category: "Bamboo Flooring"',
      'draft: false',
      `image: "../../assets/images/gallery/${heroFileName}"`,
      '---',
      '',
      cleanBody,
      '',
    ].join('\n');

    postAbsPath = path.join(postsDir, `${finalSlug}.md`);
    fs.writeFileSync(postAbsPath, md, 'utf-8');

    const promptBlock = [
      `## ${bj.date} | ${cleanTitle}`,
      `- **博文文件**: \`src/content/posts/${finalSlug}.md\``,
      '- **图片存放目录**: `src/assets/images/gallery/`',
      `- **生成模型**: \`${usedModel}\``,
      '',
      `### 封面图文件名: \`${heroFileName}\` (16:9)`,
      '```text',
      coverPrompt,
      '```',
      '',
      '---',
      '',
    ].join('\n');
    const prevPrompts = fs.existsSync(promptsPath) ? fs.readFileSync(promptsPath, 'utf-8') : '';
    fs.writeFileSync(promptsPath, `${promptBlock}${prevPrompts}`, 'utf-8');

    const tpPath = path.join(site.dir, 'scripts', 'tags-pool.json');
    if (fs.existsSync(tpPath)) {
      try {
        const pool = JSON.parse(fs.readFileSync(tpPath, 'utf-8'));
        const merged = Array.from(new Set([...pool, ...cleanTags])).sort();
        fs.writeFileSync(tpPath, JSON.stringify(merged, null, 2) + '\n', 'utf-8');
      } catch (_) {}
    }

    const csvPath = path.join(site.dir, 'scripts', 'published-urls.csv');
    const csvUrl = `https://allbambooflooring.com/posts/${finalSlug}/`;
    if (!fs.existsSync(csvPath)) fs.writeFileSync(csvPath, '日期,标题,Slug,URL\n', 'utf-8');
    fs.appendFileSync(csvPath, `${bj.date},"${cleanTitle.replaceAll('"', '""')}",${finalSlug},${csvUrl}\n`, 'utf-8');

    titlesList[targetIndex] = { title: cleanTitle, slug: finalSlug, published: true, model: usedModel };
    canonicalPostUrl = site.canonicalUrl(finalSlug);
  }

  // ---------- 10: gangsao (Rin API + GitHub Actions Queue Fallback) ----------
  else if (site.name === 'gangsao') {
    const baseSlug = toSafeSlug(draft.slug || cleanTitle, `bamboo-decking-${Date.now()}`);
    finalSlug = baseSlug;
    let c = 2;
    while (
      fs.existsSync(path.join(postsDir, `${finalSlug}.md`)) ||
      fs.existsSync(path.join(site.dir, 'pending-rin-drafts', `${finalSlug}.json`))
    ) {
      finalSlug = `${baseSlug}-${c++}`;
    }

    const imageFilename = `${finalSlug}.jpg`;
    const localRelPath = `client/public/images/posts/${imageFilename}`;
    const coverUrl = `https://www.gangsao.com/images/posts/${imageFilename}`;
    const summary = repairCorruptedSymbols(String(draft.summary || draft.description || cleanTitle).trim(), 'noTilde');
    const desc = repairCorruptedSymbols(String(draft.description || summary).trim(), 'noTilde');
    const keywords = repairCorruptedSymbols(String(draft.keywords || cleanTitle).trim(), 'noTilde');
    const tags = Array.isArray(draft.tags) && draft.tags.length > 0 ? draft.tags.slice(0, 5) : ['Bamboo Decking'];

    const isNetworkOrDnsError = (err) => {
      const details = [
        err?.message,
        err?.code,
        err?.cause?.message,
        err?.cause?.code,
      ]
        .filter(Boolean)
        .join(' ');
      return /(fetch failed|EAI_AGAIN|ENOTFOUND|ECONNREFUSED|ECONNRESET|ETIMEDOUT|EHOSTUNREACH|UND_ERR_CONNECT_TIMEOUT|network)/i.test(
        details
      );
    };

    const queueDraftForActions = (reason) => {
      const queueDir = path.join(site.dir, 'pending-rin-drafts');
      fs.mkdirSync(queueDir, { recursive: true });
      const queueRelPath = `pending-rin-drafts/${finalSlug}.json`;
      const queueAbsPath = path.join(site.dir, queueRelPath);
      const queuedPayload = {
        topic: origItem.topic || origItem.title || cleanTitle,
        title: cleanTitle,
        slug: finalSlug,
        description: desc,
        summary,
        keywords,
        tags,
        coverImage: {
          alt: coverAlt,
          prompt: coverPrompt,
        },
        content: cleanBody,
        model: usedModel,
        queuedAt: bj.isoUtc,
        queueReason: reason,
      };
      fs.writeFileSync(queueAbsPath, JSON.stringify(queuedPayload, null, 2) + '\n', 'utf-8');

      let pushed = false;
      if (!opts['no-push']) {
        pushed = gitCommitAndPush(site, `chore(queue): enqueue gangsao draft ${finalSlug}`, finalSlug);
      }

      console.log(
        JSON.stringify(
          {
            ok: true,
            queued: true,
            site: site.name,
            title: cleanTitle,
            slug: finalSlug,
            queueFile: queueRelPath,
            canonicalUrl: null,
            reason,
            pushed,
          },
          null,
          2
        )
      );
    };

    if (opts['queue-rin']) {
      queueDraftForActions('--queue-rin');
      return;
    }

    let rinResult = null;
    try {
      rinResult = await publishToRin(
        { title: cleanTitle, summary, tags, content: cleanBody },
        coverUrl
      );
    } catch (err) {
      if (isNetworkOrDnsError(err)) {
        const causePart = err?.cause?.code || err?.cause?.message || '';
        const reason = causePart ? `${err.message} (${causePart})` : err.message;
        process.stderr.write(`[RinQueue] Direct Rin API call failed (${reason}). Queueing draft for GitHub Actions...\n`);
        queueDraftForActions(reason);
        return;
      }
      throw err;
    }

    const coverRes = materializeImage(coverGenPath, path.join(imgDir, imageFilename), imgDir);
    imageResults.push({ role: 'cover', filename: imageFilename, ...coverRes });

    const { postId, slugUrl, contentToPublish } = rinResult;

    const backupMd = [
      '---',
      `title: ${JSON.stringify(cleanTitle)}`,
      `slug: "${finalSlug}"`,
      `url: "${slugUrl}"`,
      `image: "${localRelPath}"`,
      `coverUrl: "${coverUrl}"`,
      `imageSource: "${coverRes.isReal ? 'antigravity-native-1024x576' : 'placeholder.jpg'}"`,
      `model: "${usedModel}"`,
      `date: "${bj.isoUtc}"`,
      '---',
      '',
      contentToPublish,
      '',
    ].join('\n');

    postAbsPath = path.join(postsDir, `${finalSlug}.md`);
    fs.writeFileSync(postAbsPath, backupMd, 'utf-8');

    const logEntry = [
      `## ${bj.date} - ${cleanTitle}`,
      '',
      `- **Slug**: \`${finalSlug}\``,
      `- **Post URL**: ${slugUrl}`,
      `- **Image Name**: \`${imageFilename}\``,
      `- **Local Path**: \`${localRelPath}\``,
      `- **Cover URL**: ${coverUrl}`,
      `- **Image Source**: \`${coverRes.isReal ? 'antigravity-native-1024x576' : 'placeholder.jpg'}\``,
      '- **Aspect Ratio**: `16:9`',
      '- **Prompt (EN)**:',
      `  > ${coverPrompt}`,
      '',
      '---',
      '',
    ].join('\n');
    fs.appendFileSync(promptsPath, logEntry, 'utf-8');

    titlesList[targetIndex] = {
      topic: origItem.topic || origItem.title || cleanTitle,
      title: cleanTitle,
      slug: slugUrl,
      filename: `${finalSlug}.md`,
      image: imageFilename,
      coverUrl,
      imageSource: coverRes.isReal ? 'antigravity-native-1024x576' : 'placeholder.jpg',
      published: true,
      model: usedModel,
      publishedAt: bj.isoUtc,
    };
    canonicalPostUrl = site.canonicalUrl(postId);
  }

  // Write updated titles.json atomically
  const tmpTitles = `${titlesPath}.tmp`;
  fs.writeFileSync(tmpTitles, JSON.stringify(titlesList, null, 2) + '\n', 'utf-8');
  fs.renameSync(tmpTitles, titlesPath);

  // Update sitemap-all.xml
  const sitemapUpdated = updateSitemapXml(site, canonicalPostUrl, bj.date);

  // Commit & push
  let pushed = false;
  if (!opts['no-push']) {
    pushed = gitCommitAndPush(site, `chore(blog): auto publish ${finalSlug}`, finalSlug);
  }

  // IndexNow is disabled by default (handled locally alongside GSC & image backfill).
  // Pass --with-indexnow explicitly if you ever want cloud publish to submit IndexNow.
  let indexNowResult = { skipped: true, reason: 'disabled-by-default (handled locally)' };
  if (opts['with-indexnow'] && !opts['no-indexnow'] && pushed) {
    indexNowResult = await submitIndexNow(site.host, [canonicalPostUrl]);
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        site: site.name,
        title: cleanTitle,
        slug: finalSlug,
        postFile: path.relative(site.dir, postAbsPath),
        canonicalUrl: canonicalPostUrl,
        images: imageResults,
        sitemapUpdated,
        pushed,
        indexNow: indexNowResult,
      },
      null,
      2
    )
  );
}

// ==================== Subcommand: replace-placeholder ====================
function cmdReplacePlaceholder(opts) {
  const site = getSite(opts.site);
  if (!opts.target || !opts.source) {
    throw new Error('Usage: replace-placeholder --site <site> --target <relPath> --source <generatedImgPath>');
  }
  const rel = opts.target.replace(/^\/+/, '');
  const targetAbs = path.join(site.dir, rel);
  const out = execFileSync(
    'python3',
    [RESIZE_SCRIPT, '--input', opts.source, '--output', targetAbs, '--width', '1024', '--height', '576', '--quality', '92'],
    { encoding: 'utf-8' }
  );

  if (site.name === 'yinai') {
    const pendingPath = path.join(site.dir, 'scripts', 'pending-images.json');
    if (fs.existsSync(pendingPath)) {
      try {
        const arr = JSON.parse(fs.readFileSync(pendingPath, 'utf-8'));
        for (const item of arr) {
          if (item.targetPath && item.targetPath.replace(/^\/+/, '') === rel) {
            item.replaced = true;
            item.replacedAt = new Date().toISOString();
          }
        }
        fs.writeFileSync(pendingPath, JSON.stringify(arr, null, 2) + '\n', 'utf-8');
      } catch (_) {}
    }
  }

  let pushed = false;
  if (!opts['no-push']) {
    pushed = gitCommitAndPush(site, `chore(images): replace placeholder ${path.basename(targetAbs)} (1024x576)`);
  }
  console.log(JSON.stringify({ ok: true, site: site.name, target: rel, resize: JSON.parse(out.trim()), pushed }, null, 2));
}

// ==================== Subcommand: append-titles ====================
function tokenizeMixed(str, lang) {
  const text = String(str || '').normalize('NFKC').toLowerCase();
  const tokens = new Set();
  const stopEn = new Set([
    'the', 'a', 'an', 'and', 'or', 'for', 'of', 'to', 'in', 'on', 'with', 'from', 'vs', 'by', 'at', 'as', 'is', 'are', 'how', 'what', 'why', 'when', 'which', 'guide', 'guides', 'complete', 'spec', 'specs',
  ]);
  for (const w of text.match(/[a-z0-9]+/g) || []) {
    if (w.length < 2 || stopEn.has(w)) continue;
    const stem = w.length >= 5 && w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.length >= 4 && w.endsWith('s') && !/(ss|us|is|as|os)$/.test(w) ? w.slice(0, -1) : w;
    tokens.add(stem);
  }
  if (lang === 'zh') {
    const zh = text.replace(/[^\u4e00-\u9fa5]+/g, ' ').replace(/[的与和及或是在了对把被给让]+/g, ' ');
    for (const seg of zh.split(/\s+/)) {
      for (let i = 0; i <= seg.length - 2; i++) tokens.add(seg.slice(i, i + 2));
    }
  }
  return tokens;
}

function cmdAppendTitles(opts) {
  const site = getSite(opts.site);
  if (!opts.candidates || !fs.existsSync(opts.candidates)) {
    throw new Error('Provide --candidates <jsonFile> containing an array of title strings.');
  }
  const rawCandidates = JSON.parse(fs.readFileSync(opts.candidates, 'utf-8'));
  const candidateStrings = (Array.isArray(rawCandidates) ? rawCandidates : []).map((x) =>
    typeof x === 'string' ? x.trim() : String(x?.title || '').trim()
  ).filter(Boolean);

  const { path: titlesPath, list: titlesList } = loadTitlesList(site);
  const postsDir = path.join(site.dir, site.postsRel);
  const refSet = new Set();
  for (const item of titlesList) {
    for (const k of ['title', 'topicHint', 'topic']) {
      if (item?.[k]) refSet.add(String(item[k]).trim());
    }
  }
  if (fs.existsSync(postsDir)) {
    for (const f of fs.readdirSync(postsDir).filter((n) => /\.(md|mdx)$/i.test(n))) {
      const m = fs.readFileSync(path.join(postsDir, f), 'utf-8').match(/^title\s*[:=]\s*["']?(.+?)["']?\s*$/m);
      if (m) refSet.add(m[1].trim());
    }
  }

  const refList = Array.from(refSet).map((t) => ({ title: t, tokens: tokenizeMixed(t, site.lang) }));
  const banned = /\b(ultimate|best|top\s+\d+|#1|100%|guaranteed?|game[- ]changer|unlock|delve|tapestry|seamless|cutting[- ]edge|elevate|transform)\b/i;
  const accepted = [];
  const rejected = [];

  for (const title of candidateStrings) {
    if (accepted.length >= 5) break;
    if (site.lang === 'en' && (title.length < 36 || title.length > 86)) {
      rejected.push({ title, reason: 'length out of 36-86 range' });
      continue;
    }
    if (site.lang === 'zh' && (title.length < 16 || title.length > 42)) {
      rejected.push({ title, reason: 'zh length out of 16-42 range' });
      continue;
    }
    if (title.includes('~') || banned.test(title)) {
      rejected.push({ title, reason: 'contains tilde or banned cliché' });
      continue;
    }
    const candTokens = tokenizeMixed(title, site.lang);
    let dup = null;
    for (const ref of refList) {
      let shared = 0;
      for (const t of candTokens) if (ref.tokens.has(t)) shared++;
      const union = candTokens.size + ref.tokens.size - shared;
      const jaccard = union > 0 ? shared / union : 0;
      const overlap = Math.min(candTokens.size, ref.tokens.size) > 0 ? shared / Math.min(candTokens.size, ref.tokens.size) : 0;
      if (jaccard >= 0.55 || (Math.min(candTokens.size, ref.tokens.size) >= 3 && overlap >= 0.75)) {
        dup = ref.title;
        break;
      }
    }
    if (dup) {
      rejected.push({ title, reason: `too similar to "${dup}"` });
      continue;
    }
    accepted.push(title);
    refList.push({ title, tokens: candTokens });
  }

  if (accepted.length === 0) {
    console.log(JSON.stringify({ ok: false, added: 0, rejected }, null, 2));
    return;
  }

  const newEntries = accepted.map((t) =>
    site.name === 'gangsao'
      ? { topic: t, title: '', published: false }
      : { topicHint: t, title: '', slug: '', published: false }
  );
  const updated = [...titlesList, ...newEntries];
  fs.writeFileSync(`${titlesPath}.tmp`, JSON.stringify(updated, null, 2) + '\n', 'utf-8');
  fs.renameSync(`${titlesPath}.tmp`, titlesPath);

  let pushed = false;
  if (!opts['no-push']) {
    pushed = gitCommitAndPush(site, `chore(titles): auto append ${accepted.length} planned titles`);
  }
  console.log(JSON.stringify({ ok: true, site: site.name, added: accepted, rejectedCount: rejected.length, pushed }, null, 2));
}

// ==================== Entrypoint ====================
async function main() {
  const { cmd, opts } = parseArgs(process.argv);
  if (cmd === 'status') return cmdStatus();
  if (cmd === 'prepare') return cmdPrepare(opts);
  if (cmd === 'publish') return await cmdPublish(opts);
  if (cmd === 'replace-placeholder') return cmdReplacePlaceholder(opts);
  if (cmd === 'append-titles') return cmdAppendTitles(opts);
  throw new Error(`Unknown subcommand "${cmd}". Use: status | prepare | publish | replace-placeholder | append-titles`);
}

main().catch((err) => {
  console.error('[AutoBlog Engine Error]', err.message);
  process.exit(1);
});
