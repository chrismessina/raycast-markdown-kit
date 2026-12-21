# Changelog

## Unreleased

`link(text, url, { for: "clipboard" })` leaves out the angle brackets around the URL unless
the URL has parentheses, so a pasted link reads `[Acme](https://example.com/acme)` instead of
`[Acme](<https://example.com/acme>)`. Links shown in Raycast are unchanged.

## 0.1.1

The first version built and uploaded by GitHub Actions, with npm provenance linking the
package to the commit and workflow run that produced it. No code changes since 0.1.0.

## 0.1.0

First release: `escapeMarkdown`, `image`, `link`, `codeBlock` and
`tableCell`, each checked on screen in Raycast 2.18.1.
