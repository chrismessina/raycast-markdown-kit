import { escapeLinkTextForClipboard, escapeMarkdown } from "./escape";

/**
 * Makes a URL safe as a Markdown destination: characters that could end or escape it are
 * percent-encoded, and an entity-like `&name;` is written as `&amp;name;` so Markdown doesn't
 * decode it into a different character.
 */
function destination(url: string, { keepParentheses = false } = {}): string {
  const unsafe = keepParentheses ? /[\x00-\x20\x7f\\<>]/g : /[\x00-\x20\x7f\\<>()]/g;
  return url
    .replace(unsafe, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`)
    .replace(/&(?=#?\w+;)/g, "&amp;");
}

export interface ImageOptions {
  alt?: string;
  /** Points, as `raycast-width`. */
  width?: number;
  /** Points, as `raycast-height`. */
  height?: number;
  /** A color name or hex value, as `raycast-tint-color`. Raycast ignores `raycast-tintColor`. */
  tint?: string;
}

/**
 * An image for Raycast Markdown. Size and tint merge into the URL's existing query: Raycast
 * ignores them after a second `?`. Any `raycast-` parameters already in the URL are replaced.
 */
export function image(src: string, options: ImageOptions = {}): string {
  const hashAt = src.indexOf("#");
  const beforeHash = hashAt === -1 ? src : src.slice(0, hashAt);
  const hash = hashAt === -1 ? "" : src.slice(hashAt);
  const queryAt = beforeHash.indexOf("?");
  const path = queryAt === -1 ? beforeHash : beforeHash.slice(0, queryAt);
  const params = queryAt === -1 ? [] : beforeHash.slice(queryAt + 1).split("&");

  const kept = params.filter((param) => param !== "" && !param.startsWith("raycast-"));
  if (options.width !== undefined) kept.push(`raycast-width=${options.width}`);
  if (options.height !== undefined) kept.push(`raycast-height=${options.height}`);
  if (options.tint !== undefined) kept.push(`raycast-tint-color=${encodeURIComponent(options.tint)}`);

  const url = `${path}${kept.length > 0 ? `?${kept.join("&")}` : ""}${hash}`;
  const alt = escapeMarkdown(options.alt ?? "", { newlines: "space" });
  return `![${alt}](${destination(url)})`;
}

export interface LinkOptions {
  /**
   * `"raycast"` (default) escapes the text for Raycast. `"clipboard"` uses backslashes, for
   * Markdown pasted into another app.
   */
  for?: "raycast" | "clipboard";
}

/**
 * A link. The URL goes in angle brackets, so parentheses in it can't end the link early; a
 * clipboard link uses them only when the URL has parentheses.
 * Raycast's Detail view opens web links but ignores `raycast://` deeplinks.
 */
export function link(text: string, url: string, options: LinkOptions = {}): string {
  const dest = destination(url, { keepParentheses: true });
  // Angle brackets let parentheses stay as written. Raycast always gets them; a clipboard
  // link gets them only when the URL has parentheses, so pasted links look ordinary.
  if (options.for === "clipboard") {
    const label = escapeLinkTextForClipboard(text);
    return /[()]/.test(dest) ? `[${label}](<${dest}>)` : `[${label}](${dest})`;
  }
  return `[${escapeMarkdown(text, { newlines: "space" })}](<${dest}>)`;
}

/** A fenced code block whose fence is longer than any backtick run in the body. */
export function codeBlock(body: string, language = ""): string {
  if (/[\r\n`]/.test(language)) throw new TypeError("codeBlock: language can't contain a newline or a backtick");
  const longest = Math.max(0, ...Array.from(body.matchAll(/`+/g), (run) => run[0].length));
  const fence = "`".repeat(Math.max(3, longest + 1));
  return `${fence}${language}\n${body}\n${fence}`;
}

/** Text for one table cell: `|` can't split the cell, and each newline becomes `<br>`. */
export function tableCell(text: string): string {
  return text
    .split(/\r\n?|\n/)
    .map((line) => escapeMarkdown(line))
    .join("<br>");
}
