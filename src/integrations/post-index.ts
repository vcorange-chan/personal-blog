import fs from "node:fs";
import path from "node:path";

/**
 * Minimal frontmatter reader used by astro.config.ts, which runs before the content
 * collections exist. It reads only what the sitemap needs: date, updatedDate, draft,
 * category, series and tags (block or inline lists).
 */

const POSTS_DIR = path.resolve("src/content/posts");

interface PostMeta {
	id: string;
	lastmod: Date;
	category?: string | undefined;
	series?: string | undefined;
	tags: string[];
}

function unquote(value: string): string {
	return value.trim().replace(/^(["'])(.*)\1$/, "$2");
}

function* markdownFiles(dir: string): Generator<string> {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) yield* markdownFiles(full);
		else if (/\.(md|mdx)$/.test(entry.name)) yield full;
	}
}

function parseFrontmatter(source: string): Record<string, string | string[]> {
	const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	const out: Record<string, string | string[]> = {};
	if (!match?.[1]) return out;
	let listKey: string | undefined;
	for (const line of match[1].split(/\r?\n/)) {
		const item = line.match(/^\s+-\s+(.*)$/);
		if (item && listKey) {
			(out[listKey] as string[]).push(unquote(item[1] ?? ""));
			continue;
		}
		const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
		if (!kv) continue;
		const [, key = "", rawValue = ""] = kv;
		listKey = undefined;
		if (rawValue === "") {
			out[key] = [];
			listKey = key;
		} else if (rawValue.startsWith("[") && rawValue.endsWith("]")) {
			out[key] = rawValue.slice(1, -1).split(",").map(unquote).filter(Boolean);
		} else {
			out[key] = unquote(rawValue);
		}
	}
	return out;
}

function slugifyValue(value: string) {
	return value
		.trim()
		.toLowerCase()
		.replace(/&/g, " and ")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

function readPosts(): PostMeta[] {
	const posts: PostMeta[] = [];
	for (const file of markdownFiles(POSTS_DIR)) {
		const fm = parseFrontmatter(fs.readFileSync(file, "utf8"));
		if (fm.draft === "true") continue;
		const date = new Date(String(fm.updatedDate || fm.date));
		if (Number.isNaN(date.getTime())) continue;
		const id = path
			.relative(POSTS_DIR, file)
			.replace(/\\/g, "/")
			.replace(/\.(md|mdx)$/, "")
			.toLowerCase();
		posts.push({
			category: typeof fm.category === "string" ? fm.category : undefined,
			id,
			lastmod: date,
			series: typeof fm.series === "string" ? fm.series : undefined,
			tags: Array.isArray(fm.tags) ? fm.tags : [],
		});
	}
	return posts;
}

export interface SitemapIndex {
	/** Pathname (decoded, trailing slash) -> most recent post date for that page. */
	lastmodByPath: Map<string, Date>;
	/** Pathnames of tag pages with fewer than two posts (thin pages). */
	thinTagPaths: Set<string>;
}

export function buildSitemapIndex(): SitemapIndex {
	const posts = readPosts();
	const lastmodByPath = new Map<string, Date>();
	const bump = (pathname: string, date: Date) => {
		const current = lastmodByPath.get(pathname);
		if (!current || date > current) lastmodByPath.set(pathname, date);
	};
	const tagCounts = new Map<string, number>();
	for (const post of posts) {
		bump(`/posts/${post.id}/`, post.lastmod);
		bump("/", post.lastmod);
		bump("/posts/", post.lastmod);
		if (post.category) bump(`/${post.category}/`, post.lastmod);
		if (post.series) bump(`/series/${slugifyValue(post.series)}/`, post.lastmod);
		for (const tag of new Set(post.tags)) {
			bump(`/tags/${tag}/`, post.lastmod);
			tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
		}
	}
	const thinTagPaths = new Set(
		[...tagCounts].filter(([, count]) => count < 2).map(([tag]) => `/tags/${tag}/`),
	);
	return { lastmodByPath, thinTagPaths };
}
