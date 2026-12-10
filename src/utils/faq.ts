import { type DefaultTreeAdapterMap, parse } from "parse5";

type Node = DefaultTreeAdapterMap["node"];
type Element = DefaultTreeAdapterMap["element"];

export interface FaqItem {
	/** Anchor id of the Q&A block (e.g. "q-1a"), when it has one. */
	id?: string;
	question: string;
	answer: string;
}

const BLOCK_TAGS = new Set(["p", "li", "ul", "ol", "div", "br", "blockquote", "tr"]);

function isElement(node: Node): node is Element {
	return "tagName" in node;
}

function childNodes(node: Node): Node[] {
	return "childNodes" in node ? node.childNodes : [];
}

function hasClass(el: Element, name: string): boolean {
	const value = el.attrs.find((a) => a.name === "class")?.value ?? "";
	return value.split(/\s+/).includes(name);
}

function attr(el: Element, name: string): string | undefined {
	return el.attrs.find((a) => a.name === name)?.value;
}

/** Plain text of a node, one line per block element, skipping the "Q:"/"A:" labels and ids. */
function plainText(node: Node, skipClasses: string[]): string {
	let out = "";
	const visit = (n: Node) => {
		if (isElement(n)) {
			if (skipClasses.some((c) => hasClass(n, c))) return;
			const block = BLOCK_TAGS.has(n.tagName);
			if (block) out += "\n";
			for (const child of childNodes(n)) visit(child);
			if (block) out += "\n";
		} else if ("value" in n && n.nodeName === "#text") {
			out += n.value;
		}
	};
	visit(node);
	return out
		.split("\n")
		.map((line) => line.replace(/\s+/g, " ").trim())
		.filter(Boolean)
		.join("\n");
}

function* elements(node: Node): Generator<Element> {
	for (const child of childNodes(node)) {
		if (isElement(child)) {
			yield child;
			yield* elements(child);
		}
	}
}

/**
 * Reads `div.qa` blocks (`p.q` for the question, `div.a` for the answer) from an uploaded HTML
 * page. Returns [] when the page has none, so only Q&A pages get FAQ structured data.
 */
export function extractFaq(html: string): FaqItem[] {
	const items: FaqItem[] = [];
	for (const el of elements(parse(html))) {
		if (el.tagName !== "div" || !hasClass(el, "qa")) continue;
		const q = childNodes(el).find((n): n is Element => isElement(n) && hasClass(n, "q"));
		const a = childNodes(el).find((n): n is Element => isElement(n) && hasClass(n, "a"));
		if (!q || !a) continue;
		const question = plainText(q, ["qid", "lab"]).replace(/\n+/g, " ");
		const answer = plainText(a, ["lab"]);
		if (!question || !answer) continue;
		const id = attr(el, "id");
		items.push({ ...(id ? { id } : {}), answer, question });
	}
	return items;
}
