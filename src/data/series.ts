import { slugifyValue } from "@/data/post";

/**
 * Display names for series, keyed by the slugified series key (the slug in /series/<slug>/ URLs).
 * Unlisted series display their raw key. The site UI is English, so use an English name.
 */
export const seriesNames: Record<string, string> = {
	"economics-and-business": "Economics and Business",
};

export function seriesDisplayName(series: string): string {
	return seriesNames[slugifyValue(series)] ?? series;
}
