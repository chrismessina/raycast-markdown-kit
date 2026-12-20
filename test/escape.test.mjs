import assert from "node:assert/strict";
import { test } from "node:test";
import { escapeMarkdown } from "../dist/index.js";

// Every expectation here was checked on screen in Raycast 2.18.1 (screenshots of 2026-12-20),
// unless the test says otherwise.

test("brackets and parentheses become references, so Raycast can't read \\[ or \\( as math", () => {
  const out = escapeMarkdown("[Chorus] (hello)");
  assert.equal(out, "&#91;Chorus&#93; &#40;hello&#41;");
  assert.doesNotMatch(out, /\\/);
});

test("each newline becomes a hard break, so lyric lines don't run together", () => {
  assert.equal(escapeMarkdown("One\nTwo\r\nThree"), "One  \nTwo  \nThree");
});

test("newlines: 'space' collapses lines for a title or a table cell", () => {
  assert.equal(escapeMarkdown("One\n\nTwo", { newlines: "space" }), "One Two");
});

test("leading spaces become &nbsp;, so four of them can't start a code block", () => {
  assert.equal(escapeMarkdown("a\n    b"), "a  \n&nbsp;&nbsp;&nbsp;&nbsp;b");
  assert.equal(escapeMarkdown("\tb"), "&nbsp;&nbsp;&nbsp;&nbsp;b");
});

test("= and - are escaped, so a line of them can't turn the line above into a heading", () => {
  assert.equal(escapeMarkdown("Title\n==="), "Title  \n&#61;&#61;&#61;");
  assert.equal(escapeMarkdown("- one"), "&#45; one");
});

test("$ is escaped, so prices never start math", () => {
  assert.equal(escapeMarkdown("$5 or $$20"), "&#36;5 or &#36;&#36;20");
});

test("HTML and entities show as typed", () => {
  assert.equal(escapeMarkdown("<b>AT&amp;T</b>"), "&#60;b&#62;AT&#38;amp&#59;T&#60;&#47;b&#62;");
});

test("emoji shortcodes stay literal by default: references alone don't stop Raycast converting them", () => {
  const out = escapeMarkdown("user:key:value and :fire:");
  assert.equal(out, "user&#58;<!-- -->key&#58;<!-- -->value and &#58;<!-- -->fire&#58;");
});

test("emoji: true lets shortcodes convert, as plain Markdown would", () => {
  assert.equal(escapeMarkdown(":fire:", { emoji: true }), "&#58;fire&#58;");
});

test("a colon not followed by a word character gets no comment", () => {
  assert.equal(escapeMarkdown("Time: 5"), "Time&#58; 5");
});

test("letters, digits, spaces and non-ASCII text pass through untouched", () => {
  assert.equal(escapeMarkdown("Café 42 — naïve 日本"), "Café 42 — naïve 日本");
  assert.equal(escapeMarkdown(""), "");
});

test("blank lines survive as &nbsp; lines, so they aren't collapsed into a paragraph break (Codex review)", () => {
  assert.equal(escapeMarkdown("a\n\n\nb"), "a  \n&nbsp;  \n&nbsp;  \nb");
  assert.equal(escapeMarkdown("\na"), "&nbsp;  \na");
});
