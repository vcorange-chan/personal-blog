import { type DefaultTreeAdapterMap, parse, serialize } from "parse5";
import postcss from "postcss";
import selectorParser from "postcss-selector-parser";

/**
 * Turns an uploaded, script-free HTML page into pieces that are placed directly in the article
 * page's DOM (so the text is ordinary page content), at full height. The page's CSS is scoped by
 * prefixing every selector with `.embedded-document`; see EmbeddedDocument.astro for how site
 * styles are kept out. The check is deliberately strict: anything that is not plainly
 * static content makes `prepareEmbeddedDocument` return `{ ok: false }`, and the
 * caller then falls back to the sandboxed iframe.
 */

type Node = DefaultTreeAdapterMap["node"];
type Element = DefaultTreeAdapterMap["element"];
type ParentNode = DefaultTreeAdapterMap["parentNode"];

export type EmbeddedDocument =
	| {
			ok: true;
			/** Document CSS with every selector rewritten and prefixed with `.embedded-document`. */
			css: string;
			/** @font-face rules, hoisted into their own page-level <style>. */
			fontFaceCss: string;
			bodyHtml: string;
			canvasAttrs: Record<string, string>;
			bodyAttrs: Record<string, string>;
	  }
	| { ok: false; reason: string };

export const CANVAS_CLASS = "embedded-canvas";
export const BODY_CLASS = "embedded-body";
export const TARGET_CLASS = "embedded-target";

const BLOCKED_ELEMENTS = new Set([
	"script",
	"iframe",
	"frame",
	"frameset",
	"object",
	"embed",
	"applet",
	"base",
	"meta",
	"link",
	"form",
	"input",
	"button",
	"textarea",
	"select",
	"dialog",
	"portal",
	"noscript",
	"template",
]);
const URL_ATTRS = new Set(["href", "src", "xlink:href", "poster", "action", "formaction", "data"]);
const BLOCKED_CSS = [/@import/i, /expression\s*\(/i, /-moz-binding/i, /(?<![\w-])behavior\s*:/i];

function isElement(node: Node): node is Element {
	return "tagName" in node;
}

function children(node: Node): Node[] {
	return "childNodes" in node ? (node as ParentNode).childNodes : [];
}

function findElement(node: Node, tag: string): Element | undefined {
	for (const child of children(node)) {
		if (isElement(child) && child.tagName === tag) return child;
		const found = findElement(child, tag);
		if (found) return found;
	}
	return undefined;
}

function* walk(node: Node): Generator<Node> {
	for (const child of children(node)) {
		yield child;
		yield* walk(child);
	}
}

function unsafeUrl(value: string): boolean {
	// biome-ignore lint/suspicious/noControlCharactersInRegex: browsers drop control chars inside schemes
	const compact = value.replace(/[\u0000-\u0020]/g, "").toLowerCase();
	return /^(javascript|vbscript|data:text\/html|data:application\/xhtml)/.test(compact);
}

/** Resolve a relative URL against the uploaded file's own URL, as an iframe would have. */
function resolveUrl(value: string, fileUrl: string): string {
	const trimmed = value.trim();
	if (
		!trimmed ||
		trimmed.startsWith("#") ||
		trimmed.startsWith("/") ||
		/^[a-z][a-z0-9+.-]*:/i.test(trimmed)
	) {
		return value;
	}
	const resolved = new URL(trimmed, `https://embedded.invalid${fileUrl}`);
	return `${resolved.pathname}${resolved.search}${resolved.hash}`;
}

function rewriteCssUrls(css: string, fileUrl: string): string {
	return css.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (_m, q: string, url: string) => {
		return `url(${q}${resolveUrl(url, fileUrl)}${q})`;
	});
}

function transformSelector(selector: string): string {
	return selectorParser((root) => {
		root.walk((node) => {
			if (node.type === "tag" && node.value.toLowerCase() === "html") {
				node.replaceWith(selectorParser.className({ value: CANVAS_CLASS }));
			} else if (node.type === "tag" && node.value.toLowerCase() === "body") {
				node.replaceWith(selectorParser.className({ value: BODY_CLASS }));
			} else if (node.type === "pseudo" && node.value === ":root") {
				node.replaceWith(selectorParser.className({ value: CANVAS_CLASS }));
			} else if (node.type === "pseudo" && node.value === ":target") {
				node.replaceWith(selectorParser.className({ value: TARGET_CLASS }));
			}
		});
	}).processSync(selector);
}

/** Returns a reason string if the element/attribute set is not plain static content. */
function inspectBody(body: Element, fileUrl: string): string | undefined {
	for (const node of walk(body)) {
		if (!isElement(node)) continue;
		if (BLOCKED_ELEMENTS.has(node.tagName)) return `<${node.tagName}> element`;
		if (
			(node.tagName === "set" || node.tagName.startsWith("animate")) &&
			node.attrs.some((a) => a.name === "attributename" && /href/i.test(a.value))
		) {
			return "SVG animation of href";
		}
		for (const attr of node.attrs) {
			const name = attr.name.toLowerCase();
			if (name.startsWith("on")) return `${name} attribute`;
			if (name === "srcdoc") return "srcdoc attribute";
			if (URL_ATTRS.has(name)) {
				if (unsafeUrl(attr.value)) return `unsafe ${name} URL`;
				if (node.tagName === "use" && !attr.value.trim().startsWith("#")) return "external <use>";
				attr.value = resolveUrl(attr.value, fileUrl);
			}
			if (name === "style") {
				if (BLOCKED_CSS.some((re) => re.test(attr.value))) return "unsafe style attribute";
				attr.value = rewriteCssUrls(attr.value, fileUrl);
			}
		}
		if (
			node.tagName === "a" &&
			node.attrs.some((a) => a.name === "target" && a.value === "_blank")
		) {
			node.attrs = node.attrs.filter((a) => a.name !== "rel");
			node.attrs.push({ name: "rel", value: "noopener noreferrer" });
		}
	}
	return undefined;
}

function keptAttrs(el: Element | undefined, fileUrl: string): Record<string, string> | string {
	const out: Record<string, string> = {};
	for (const attr of el?.attrs ?? []) {
		const name = attr.name.toLowerCase();
		if (name === "class" || name === "dir" || name === "lang") out[name] = attr.value;
		if (name === "style") {
			if (BLOCKED_CSS.some((re) => re.test(attr.value))) return "unsafe style attribute";
			out.style = rewriteCssUrls(attr.value, fileUrl);
		}
	}
	return out;
}

export const SCOPE_CLASS = "embedded-document";

/** Prefix every selector so the document's CSS can only match inside the embed wrapper. */
function scopeSelector(selector: string): string {
	return selectorParser((root) => {
		root.each((sel) => {
			sel.prepend(selectorParser.combinator({ value: " " }) as never);
			sel.prepend(selectorParser.className({ value: SCOPE_CLASS }) as never);
		});
	}).processSync(selector);
}

export function prepareEmbeddedDocument(source: string, fileUrl: string): EmbeddedDocument {
	const doc = parse(source);
	const html = findElement(doc, "html");
	const head = html && findElement(html, "head");
	const body = html && findElement(html, "body");
	if (!html || !head || !body) return { ok: false, reason: "no <html>/<body>" };

	for (const node of walk(head)) {
		if (!isElement(node)) continue;
		if (node.tagName === "script") return { ok: false, reason: "<script> in head" };
		if (
			node.tagName === "link" &&
			node.attrs.some((a) => a.name === "rel" && /stylesheet|import|preload/i.test(a.value))
		) {
			return { ok: false, reason: "external stylesheet <link>" };
		}
	}
	const blocked = inspectBody(body, fileUrl);
	if (blocked) return { ok: false, reason: blocked };

	// Collect <style> from head and body, in document order, and remove them from the body.
	const styleEls: Element[] = [];
	for (const root of [head, body]) {
		for (const node of walk(root)) {
			if (isElement(node) && node.tagName === "style") styleEls.push(node);
		}
	}
	let rawCss = "";
	for (const el of styleEls) {
		for (const child of el.childNodes) {
			if ("value" in child) rawCss += `${child.value}\n`;
		}
		const parent = el.parentNode as ParentNode | null;
		if (parent) parent.childNodes = parent.childNodes.filter((n) => n !== el);
	}
	if (BLOCKED_CSS.some((re) => re.test(rawCss))) return { ok: false, reason: "unsafe CSS" };

	let css: string;
	let fontFaceCss = "";
	try {
		const root = postcss.parse(rewriteCssUrls(rawCss, fileUrl));
		root.walkAtRules("font-face", (rule) => {
			fontFaceCss += `${rule.toString()}\n`;
			rule.remove();
		});
		const bodyRules: postcss.Rule[] = [];
		root.walkRules((rule) => {
			const parent = rule.parent;
			if (parent && parent.type === "atrule" && /keyframes$/i.test((parent as postcss.AtRule).name))
				return;
			rule.selector = transformSelector(rule.selector);
			if (rule.selector.trim() === `.${BODY_CLASS}`) bodyRules.push(rule);
			rule.selector = scopeSelector(rule.selector);
		});
		// A document's body background paints the whole canvas; emulate that.
		for (const rule of bodyRules) {
			rule.walkDecls(/^background(-color)?$/, (decl) => {
				const canvasSelector = `.${CANVAS_CLASS}`;
				const clone = rule.clone({
					selector: scopeSelector(canvasSelector),
				});
				clone.removeAll();
				clone.append(decl.clone());
				rule.parent?.insertBefore(rule, clone);
			});
		}
		css = root.toString();
	} catch {
		return { ok: false, reason: "CSS parse error" };
	}

	const canvasAttrs = keptAttrs(html, fileUrl);
	const bodyAttrs = keptAttrs(body, fileUrl);
	if (typeof canvasAttrs === "string") return { ok: false, reason: canvasAttrs };
	if (typeof bodyAttrs === "string") return { ok: false, reason: bodyAttrs };

	const bodyHtml = serialize(body);
	return { ok: true, css, fontFaceCss, bodyHtml, canvasAttrs, bodyAttrs };
}
