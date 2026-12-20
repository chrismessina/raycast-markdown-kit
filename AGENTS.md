# AGENTS.md

`@chrismessina/raycast-markdown-kit`: helpers for writing Markdown that Raycast's `Detail` and
`List.Item.Detail` render as intended. It exports `escapeMarkdown`, `image`, `link`, `codeBlock`
and `tableCell`. See `README.md` for the API and the rendering rules behind each one.

## Every rule is checked on screen

Raycast's renderer is not CommonMark. For example, `\[` renders as math, and `:fire:` becomes an
emoji even when escaped. A rule that passes a unit test can still render wrong. Before you change
how a helper writes Markdown, render the new output in Raycast and look at it. The test extension
is `/Users/messina/src/tries/2026-12-19-raycast-markdown`: `npm run dev`, then **Markdown
Screenshot Pages**. Its page 5 renders this package's own output from the local checkout. Record
the Raycast version you checked against in the README and the CHANGELOG.

Do not add a Raycast import or a runtime dependency. The package must stay usable in tests run
outside Raycast and cheap to adopt.

## Releasing

Releases run in GitHub Actions; nothing is uploaded from your machine.

1. Put the release notes under one `## Unreleased` heading at the top of `CHANGELOG.md`, and
   push them to `main`. The workflow refuses to run without that heading.
2. Run `gh workflow run release.yml -R chrismessina/raycast-markdown-kit -f version=x.y.z`.
   It bumps the version, runs `npm run build && npm test`, commits, tags, creates the GitHub
   release, and then `publish.yml` uploads to npm through trusted publishing, with provenance.
   If a run stops partway, run the same command again; it resumes.
3. Check the result with `npm view @chrismessina/raycast-markdown-kit dist-tags`. npm can take a
   few minutes to list a new version.

The shared release workflow lives in `chrismessina/raycast-harness`
(`.github/workflows/npm-library-release.yml`), and `release.yml` runs it from `@main`, so a
change there applies to the next release here. `publish.yml` separately pins the harness scripts
it uploads with, through `RX_HARNESS_SHA`; bumping that SHA means bumping it in every library repo.

## Consumers

Bookface is the first extension to use the package. When a release changes what a helper writes,
check its consumers' tests, which assert on the exact Markdown.
