import assert from "node:assert/strict";
import { test } from "node:test";
import { codeBlock, image, link, tableCell } from "../dist/index.js";

const AVATAR = "https://avatars.githubusercontent.com/u/24917";

test("image: width merges into an existing query with &, which Raycast honors", () => {
  assert.equal(image(`${AVATAR}?v=4`, { width: 80 }), `![](${AVATAR}?v=4&raycast-width=80)`);
});

test("image: a fragment stays last", () => {
  assert.equal(image("https://x.test/a.png?v=1#top", { width: 80 }), "![](https://x.test/a.png?v=1&raycast-width=80#top)");
});

test("image: width, height and tint use Raycast's kebab-case names (tintColor is ignored)", () => {
  assert.equal(
    image("icon.png", { width: 80, height: 40, tint: "blue" }),
    "![](icon.png?raycast-width=80&raycast-height=40&raycast-tint-color=blue)",
  );
});

test("image: raycast- parameters already in the URL are replaced, not duplicated", () => {
  assert.equal(image("a.png?raycast-width=10&v=2", { width: 80 }), "![](a.png?v=2&raycast-width=80)");
});

test("image: brackets in alt text are references, so the image doesn't break", () => {
  assert.equal(image("a.png", { alt: "a ] b" }), "![a &#93; b](a.png)");
});

test("image: spaces and parentheses in the URL are percent-encoded", () => {
  assert.equal(image("file:///Users/me/My (1).png"), "![](file:///Users/me/My%20%281%29.png)");
});

test("image: a hex tint is percent-encoded so # isn't read as a fragment (not yet checked on screen)", () => {
  assert.equal(image("a.png", { tint: "#ff0000" }), "![](a.png?raycast-tint-color=%23ff0000)");
});

test("link: the URL goes in angle brackets, which keeps an unbalanced parenthesis inside it", () => {
  assert.equal(link("Article", "https://example.com/a_(b"), "[Article](<https://example.com/a_(b>)");
});

test("link: text is escaped and kept on one line", () => {
  assert.equal(link("[1]\nnext", "https://example.com"), "[&#91;1&#93; next](<https://example.com>)");
});

test("link: < > and spaces in the URL are percent-encoded", () => {
  assert.equal(link("a", "https://x.test/a b<c>"), "[a](<https://x.test/a%20b%3Cc%3E>)");
});

test("link: for: 'clipboard' uses backslashes, which read cleanly when pasted elsewhere", () => {
  assert.equal(link("[1] a*b", "https://x.test/a b", { for: "clipboard" }), "[\\[1\\] a\\*b](https://x.test/a%20b)");
});

test("codeBlock: the fence is longer than any backtick run inside, so the block can't break open", () => {
  assert.equal(codeBlock("Before\n```\n# x\n```\nAfter"), "````\nBefore\n```\n# x\n```\nAfter\n````");
  assert.equal(codeBlock("plain", "ts"), "```ts\nplain\n```");
});

test("tableCell: | stays in its cell and a newline becomes <br>", () => {
  assert.equal(tableCell("a | b\nc"), "a &#124; b<br>c");
});

test("URLs: an entity-like &name; is written as &amp;name; so Markdown doesn't decode it (Codex review)", () => {
  assert.equal(link("x", "https://x.test/?q=&copy;"), "[x](<https://x.test/?q=&amp;copy;>)");
  assert.equal(image("https://x.test/?a=1&b=2", { width: 8 }), "![](https://x.test/?a=1&b=2&raycast-width=8)");
});

test("URLs: backslashes and control characters are percent-encoded (Codex review)", () => {
  assert.equal(link("x", "https://x.test/\\"), "[x](<https://x.test/%5C>)");
  assert.equal(image("https://x.test/a\nb"), "![](https://x.test/a%0Ab)");
});

test("tableCell: a lone carriage return can't split the row (Codex review)", () => {
  assert.equal(tableCell("a\rb"), "a<br>b");
});

test("codeBlock: a language with a newline or backtick is refused (Codex review)", () => {
  assert.throws(() => codeBlock("safe", "ts\n```\n# injected"), TypeError);
});

test("link: clipboard text escapes & too, so &copy; stays literal (Codex review)", () => {
  assert.equal(link("&copy;", "https://x.test", { for: "clipboard" }), "[\\&copy;](https://x.test)");
});

test("link: percent escapes already in the URL are kept as they are (Codex review, round 2)", () => {
  assert.equal(link("x", "https://x.test/a%28b%29"), "[x](<https://x.test/a%28b%29>)");
});

test("link: a lone carriage return in clipboard text can't split the link (Codex review, round 2)", () => {
  assert.equal(link("a\r\rb", "https://x.test", { for: "clipboard" }), "[a b](https://x.test)");
});

test("link: clipboard links skip the angle brackets unless the URL has parentheses", () => {
  assert.equal(link("Acme", "https://x.test/company/1", { for: "clipboard" }), "[Acme](https://x.test/company/1)");
  assert.equal(link("Foo", "https://x.test/wiki/Foo_(bar)", { for: "clipboard" }), "[Foo](<https://x.test/wiki/Foo_(bar)>)");
  assert.equal(link("x", "https://x.test/a)b", { for: "clipboard" }), "[x](<https://x.test/a)b>)");
});

test("link: links shown in Raycast keep the angle brackets", () => {
  assert.equal(link("Acme", "https://x.test/company/1"), "[Acme](<https://x.test/company/1>)");
});
