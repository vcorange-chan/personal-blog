import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

const META = '<meta name="robots" content="noindex">';

/**
 * Uploaded HTML pages are embedded into their posts, so the raw /uploads/*.html copies duplicate
 * the post content. After the build, add a robots noindex meta to every copy in dist (the source
 * files stay untouched, and the embed ignores head meta). The server config is not in this repo,
 * so an X-Robots-Tag header is not an option. robots.txt Disallow is deliberately not used:
 * it would stop crawlers from fetching the page and ever seeing the noindex.
 */
export function noindexUploads(): AstroIntegration {
	return {
		hooks: {
			"astro:build:done": ({ dir, logger }) => {
				const uploads = path.join(fileURLToPath(dir), "uploads");
				if (!fs.existsSync(uploads)) return;
				for (const name of fs.readdirSync(uploads)) {
					if (!/\.html?$/i.test(name)) continue;
					const file = path.join(uploads, name);
					const html = fs.readFileSync(file, "utf8");
					if (/<meta[^>]+name=["']robots["']/i.test(html)) continue;
					const withMeta = html.replace(/<head(\s[^>]*)?>/i, (open) => `${open}${META}`);
					if (withMeta === html) {
						logger.warn(`no <head> in uploads/${name}; noindex not added`);
						continue;
					}
					fs.writeFileSync(file, withMeta);
				}
			},
		},
		name: "noindex-uploads",
	};
}
