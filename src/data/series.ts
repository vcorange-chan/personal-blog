import { slugifyValue } from "@/data/post";

/**
 * Display names for series whose `series:` key is a slug. Keyed by the slugified series key
 * (the same slug used in /series/<slug>/ URLs). Unlisted series display their raw key.
 */
export interface SeriesNames {
	zh?: string;
	en?: string;
}

export const seriesNames: Record<string, SeriesNames> = {
	"china-money-innovation": { zh: "中国钱多与创新", en: "China: Money & Innovation" },
};

/**
 * Bilingual label, e.g. "中国钱多与创新 · China: Money & Innovation". The site UI is English but
 * series list posts in several languages, so both names are shown everywhere a series is named.
 */
export function seriesDisplayName(series: string): string {
	const names = seriesNames[slugifyValue(series)];
	if (!names) return series;
	const parts = [names.zh, names.en].filter((n): n is string => Boolean(n));
	return parts.length ? parts.join(" · ") : series;
}
