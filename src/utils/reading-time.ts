import { type DefaultTreeAdapterMap, parse } from "parse5";

type Node = DefaultTreeAdapterMap["node"];

/** Not part of the prose: styling, scripts, comic/chart lettering and repeated navigation. */
const SKIP_TAGS = new Set(["style", "script", "svg", "nav", "noscript", "template", "head"]);

const CJK =
	/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7a3\uf900-\ufaff\u{20000}-\u{2ebef}]/gu;
const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;

/** Characters per minute for CJK text and words per minute for space-separated languages. */
export const CJK_CHARS_PER_MINUTE = 350;
export const WORDS_PER_MINUTE = 200;

function collectText(node: Node, out: string[]): void {
	for (const child of "childNodes" in node ? node.childNodes : []) {
		if ("tagName" in child) {
			if (SKIP_TAGS.has(child.tagName)) continue;
			out.push(" ");
			collectText(child, out);
			out.push(" ");
		} else if (child.nodeName === "#text" && "value" in child) {
			out.push(child.value);
		}
	}
}

export interface ReadingEstimate {
	cjkChars: number;
	words: number;
	minutes: number;
}

export function estimateHtmlReadingTime(html: string): ReadingEstimate {
	const parts: string[] = [];
	collectText(parse(html), parts);
	const text = parts.join("");
	const cjkChars = (text.match(CJK) ?? []).length;
	const words = (text.replace(CJK, " ").match(WORD) ?? []).length;
	const raw = cjkChars / CJK_CHARS_PER_MINUTE + words / WORDS_PER_MINUTE;
	return { cjkChars, words, minutes: Math.max(1, Math.ceil(raw)) };
}

/** Same wording as the `reading-time` package used for Markdown posts. */
export function formatReadingTime(minutes: number): string {
	return `${minutes} min read`;
}
