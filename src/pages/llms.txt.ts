import type { APIContext } from "astro";
import { getAllPosts, getSeriesCounts, slugifyValue } from "@/data/post";
import { seriesDisplayName } from "@/data/series";
import { siteConfig } from "@/site.config";
import { collectionDateSort } from "@/utils/date";

const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();

export async function GET({ site }: APIContext) {
	const origin = site ?? new URL(siteConfig.url);
	const abs = (pathname: string) => new URL(pathname, origin).href;
	const posts = (await getAllPosts()).sort(collectionDateSort);
	const postLine = (post: (typeof posts)[number]) =>
		`- [${oneLine(post.data.title)}](${abs(`/posts/${post.id}/`)}) (${post.data.lang}): ${oneLine(
			post.data.description ?? post.data.title,
		)}`;

	const lines = [
		`# ${siteConfig.title}`,
		"",
		`> ${siteConfig.description} Written by ${siteConfig.author}, a mathematics student at the University of Queensland. Post bodies are in their own language (Chinese or English); each post lists its other-language edition when one exists.`,
		"",
		`- [Home](${abs("/")})`,
		`- [About](${abs("/about/")})`,
		"",
		"## Series",
		"",
	];
	for (const [series, count] of getSeriesCounts(posts)) {
		lines.push(
			`- [${seriesDisplayName(series)}](${abs(`/series/${slugifyValue(series)}/`)}): ${count} post${
				count === 1 ? "" : "s"
			} in this series.`,
		);
	}
	lines.push("", "## Posts", "");
	lines.push(...posts.map(postLine));
	lines.push("");

	return new Response(lines.join("\n"), {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
}
