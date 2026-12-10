import { siteConfig } from "@/site.config";

const OG_LOCALES: Record<string, string> = {
	en: "en_US",
	fr: "fr_FR",
	ko: "ko_KR",
	zh: "zh_CN",
};

/** BCP 47 tag for `<html lang>` and hreflang. Bare "zh" means Simplified Chinese here. */
export function htmlLang(lang: string = siteConfig.lang): string {
	return lang.toLowerCase() === "zh" ? "zh-CN" : lang;
}

/** Open Graph locale (language_TERRITORY) for a frontmatter `lang`. */
export function ogLocale(lang?: string): string {
	if (!lang) return siteConfig.ogLocale;
	const [base = "", region] = lang.replace("_", "-").split("-");
	if (region && /^[A-Za-z]{2}$/.test(region))
		return `${base.toLowerCase()}_${region.toUpperCase()}`;
	if (lang.toLowerCase() === "zh") return OG_LOCALES.zh as string;
	return OG_LOCALES[base.toLowerCase()] ?? siteConfig.ogLocale;
}
