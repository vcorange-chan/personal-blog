export interface SiteConfig {
	author: string;
	comments?: {
		giscus?: {
			category: string;
			categoryId: string;
			enabled: boolean;
			repo: `${string}/${string}`;
			repoId: string;
		};
	};
	date: {
		locale: string | string[] | undefined;
		options: Intl.DateTimeFormatOptions;
	};
	description: string;
	lang: string;
	ogLocale: string;
	sameAs: string[];
	title: string;
	url: string;
}

export interface PaginationLink {
	srLabel?: string;
	text?: string;
	url: string;
}

export interface AlternateLanguage {
	/** Absolute URL on the canonical origin. */
	href: string;
	/** hreflang value, e.g. "zh-CN", "en" or "x-default". */
	hreflang: string;
}

export interface SiteMeta {
	/** hreflang pairs for translated posts (self link and x-default included). */
	alternates?: AlternateLanguage[] | undefined;
	articleDate?: string | undefined;
	description?: string;
	/** Post language from frontmatter; drives html lang and og:locale. Defaults to the site language. */
	lang?: string | undefined;
	noindex?: boolean | undefined;
	ogImage?: string | undefined;
	title: string;
}

/** Webmentions */
export interface WebmentionsFeed {
	children: WebmentionsChildren[];
	name: string;
	type: string;
}

export interface WebmentionsCache {
	children: WebmentionsChildren[];
	lastFetched: null | string;
}

export interface WebmentionsChildren {
	author: Author | null;
	content?: Content | null;
	"mention-of": string;
	name?: null | string;
	photo?: null | string[];
	published?: null | string;
	rels?: Rels | null;
	summary?: Summary | null;
	syndication?: null | string[];
	type: string;
	url: string;
	"wm-id": number;
	"wm-private": boolean;
	"wm-property": string;
	"wm-protocol": string;
	"wm-received": string;
	"wm-source": string;
	"wm-target": string;
}

export interface Author {
	name: string;
	photo: string;
	type: string;
	url: string;
}

export interface Content {
	"content-type": string;
	html: string;
	text: string;
	value: string;
}

export interface Rels {
	canonical: string;
}

export interface Summary {
	"content-type": string;
	value: string;
}

export type AdmonitionType = "tip" | "note" | "important" | "caution" | "warning";
