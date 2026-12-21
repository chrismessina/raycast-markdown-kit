# @chrismessina/raycast-markdown-kit

Markdown helpers for Raycast's Detail view: show text exactly as written, size and tint images,
and build links, tables and code blocks that don't break. No runtime dependencies, and no
`@raycast/api` import, so every function runs in plain Node and in tests.

Companion to [`@chrismessina/raycast-kit`](https://github.com/chrismessina/raycast-kit).

## Install

```bash
npm install @chrismessina/raycast-markdown-kit
```

## At a glance

```ts
import { codeBlock, escapeMarkdown, image, link, tableCell } from "@chrismessina/raycast-markdown-kit";

escapeMarkdown("[Chorus]\nHello (hello)");             // two literal lines, no math
image(cover, { alt: title, width: 120 });               // safe with or without an existing ?query
image("icon.png", { width: 32, tint: "blue" });         // tinted
link(title, url);                                       // parentheses in the URL can't end the link
link(title, url, { for: "clipboard" });                 // readable when pasted into another app
codeBlock(readme, "md");                                // backticks inside can't break it open
`| ${tableCell(name)} | ${tableCell(notes)} |`;         // | and newlines stay in the cell
```

## Why this exists

Raycast's renderer isn't plain Markdown, and the usual escaping makes things worse:

- **A backslash before `[` or `(` starts math.** Raycast reads `\[…\]`, `\(…\)` and `$$…$$` as
  LaTeX. Most escapers, including the popular npm packages, write `\[` and `\(`, so a lyric
  like `[Chorus] Hello (hello)` renders as centered italic math. `escapeMarkdown` writes numeric
  character references (`&#91;`) instead.
- **`:fire:` becomes 🔥 even when escaped**, because Raycast converts shortcodes after parsing.
  `escapeMarkdown` inserts an empty HTML comment after each colon that could start one. Pass
  `{ emoji: true }` to allow emoji.
- **A second `?` hides the image size.** `url?v=4?raycast-width=80` renders at full size.
  `image` merges size and tint into the existing query.
- **`raycast-tintColor` does nothing.** Raycast's docs show it in an example, but only
  `raycast-tint-color` works.
- **Three backticks around text that contains three backticks break open.** `codeBlock`
  computes a longer fence.

Every behavior above was checked on screen in Raycast 2.18.1. Bare URLs such as
`https://example.com` still become links after escaping. There's no option to stop that yet.

## API

### `escapeMarkdown(text, options?)`

Text to show exactly as written in Raycast. Every ASCII punctuation character becomes a
numeric character reference, leading spaces become `&nbsp;` (so an indented line can't become
a code block), and each newline becomes a hard break.

- `newlines: "space"` joins lines with one space, for a heading or link text.
- `emoji: true` lets `:shortcodes:` become emoji.

Use it only for Markdown shown in Raycast. For Markdown copied elsewhere, use
`link(text, url, { for: "clipboard" })` for links.

### `image(src, options?)`

`alt`, `width`, `height` (points) and `tint` (a color name or hex value). Existing `raycast-`
parameters in the URL are replaced. Spaces and parentheses in the URL are percent-encoded.

### `link(text, url, options?)`

The URL goes in angle brackets, so parentheses in it can't end the link early.
`for: "clipboard"` escapes the text with backslashes instead of references, and uses angle
brackets only when the URL has parentheses, so a pasted link looks ordinary:
`[Acme](https://example.com/acme)`. Raycast's Detail view opens web links but does nothing
with `raycast://` deeplinks.

### `codeBlock(body, language?)` and `tableCell(text)`

A fence longer than any backtick run in the body, and text for one table cell with `|`
escaped and newlines as `<br>`.

## Credits

The idea of escaping with character references instead of backslashes comes from
[`@muhammadrizo-y/raycast-toolkit`](https://github.com/muhammadrizo-y/raycast-toolkit) (MIT).

## License

MIT
