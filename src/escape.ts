export interface EscapeMarkdownOptions {
  /**
   * `"break"` (default) keeps each line, as a hard line break. `"space"` joins lines with one
   * space, for a heading, link text or a table cell.
   */
  newlines?: "break" | "space";
  /**
   * Raycast turns `:fire:` into 🔥 after parsing, so escaping alone doesn't stop it. By default an
   * empty HTML comment goes after each colon that could start a shortcode. Pass `true` to let
   * shortcodes become emoji.
   */
  emoji?: boolean;
}

/** ASCII punctuation: every character CommonMark lets a backslash escape. */
const PUNCTUATION = /[!-/:-@[-`{-~]/g;
const SHORTCODE_START = /[\w+-]/;

/**
 * Escapes text so Raycast's Detail view shows it exactly as written.
 *
 * Punctuation becomes numeric character references rather than backslash escapes, because
 * Raycast reads `\[`, `\(` and `$$` as math. Leading spaces become `&nbsp;`, so an indented line
 * can't turn into a code block, and each newline becomes a hard break.
 *
 * Use it only for Markdown shown in Raycast. Text copied elsewhere reads better with backslashes.
 */
export function escapeMarkdown(text: string, options: EscapeMarkdownOptions = {}): string {
  let value = text.replace(/\r\n?/g, "\n");
  if (options.newlines === "space") value = value.replace(/[ \t]*\n\s*/g, " ");

  value = value.replace(PUNCTUATION, (char, offset: number) => {
    const reference = `&#${char.charCodeAt(0)};`;
    const next = value[offset + 1];
    return char === ":" && !options.emoji && next !== undefined && SHORTCODE_START.test(next)
      ? `${reference}<!-- -->`
      : reference;
  });

  // An empty line would end the paragraph and collapse into its neighbors, so it holds an &nbsp;.
  return value
    .replace(/^[ \t]+/gm, (indent) => "&nbsp;".repeat(indent.replace(/\t/g, "    ").length))
    .replace(/^$/gm, () => (value === "" ? "" : "&nbsp;"))
    .replace(/\n/g, "  \n");
}

/**
 * Backslash escapes for link text copied out of Raycast. Only safe inline: it leaves `#` and `-`
 * alone, which are harmless inside a link but would start a heading or list at a line start.
 */
export function escapeLinkTextForClipboard(text: string): string {
  return text.replace(/\s*[\r\n]\s*/g, " ").replace(/[\\`*_[\]<>&]/g, "\\$&");
}
