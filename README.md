# Silk documentation

This repository builds the [Silk](https://github.com/silk-lang/silk) website with Foldkit and Tailwind CSS. The current language, project, tool and library guides live in [content](content). Start with [installation](content/get-started/01-install.md) and [your first program](content/get-started/02-your-first-program.md).

## Develop

Use Node 24.11 or newer and the pnpm version in `package.json`. Install a current development build of Silk to run examples and generate language server annotations.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

For an offline site build, set `SILK_RELEASES=fixture`. This uses sample release data and omits the legacy browser compiler.

## Edit a page

Each page is a Markdown file under `content/<section>/`. The number in `book/02-ownership.md` sets the sidebar order. The URL is `/docs/book/ownership`. Give each page one level-one heading. The sidebar uses that heading as the title and labels `00-overview.md` as “Overview”.

- Use root-relative links such as `/docs/reference/effects`. When consolidating pages, add redirects in [public/_redirects](public/_redirects).
- Use ordinary Markdown. The renderer rejects raw HTML, frontmatter, task lists and text directives. Put literal syntax in code spans.
- Run `pnpm catalog` after adding, removing, renaming or retitling a page. It parses every page and regenerates [the sidebar](src/docs/written.ts).
- If you edit a `silk twoslash` block, run `pnpm annotate` and commit [the annotations](src/docs/annotations.json). This calls the installed `silk lsp`.
- The build derives search, page previews, Markdown downloads, `/llms.txt` and `/llms-full.txt` from the catalog and content.

## Check examples

Run `pnpm check:examples`. The checker validates internal page links and runs standalone Silk blocks in temporary directories. It never runs shell snippets. Use these fence labels.

| Label              | What the checker does                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| `silk`             | Build and run a complete program. Expect status zero. Run any named tests and check contracts.   |
| `silk exit=42`     | Expect the program to exit with the given status.                                                |
| `silk test-part`   | Combine all such blocks on the page in order and run them as one test file.                      |
| `silk test`        | Run a test file without an entry point.                                                          |
| `silk verify`      | Check a contract example without an entry point.                                                 |
| `silk error=V0071` | Require compilation to fail with that code.                                                      |
| `silk fragment`    | Skip an excerpt or a file that requires additional setup. Check the full walkthrough separately. |

Add `twoslash` after the language for editor annotations. For example, `silk twoslash error=V0071` also displays the diagnostic inline.

## Check the site

```sh
pnpm exec oxfmt --check .
node scripts/annotate.ts --check
pnpm typecheck
pnpm lint
pnpm test
pnpm build:site
pnpm preview
```

The build writes `dist/client`. See [AGENTS.md](AGENTS.md) and [FOLDKIT.md](FOLDKIT.md) for application conventions.

## Releases and deployment

[scripts/releases.ts](scripts/releases.ts) reads the [installer manifest](https://releases.silklang.org/releases.json) for the downloads page and `/releases/index.json`. The page shows recent builds and the installer pin. The index includes every build.

The legacy browser playground and code image tool use the earlier WebAssembly compiler from GitHub releases. The legacy standard library archive is separate from current pages. Run `node scripts/versions.ts` to populate `.versions/` for the archive at `/v`.

[Deploy](.github/workflows/deploy.yml) publishes static assets to Cloudflare with [Alchemy](https://alchemy.run). It runs on pushes to `main`, manual and release dispatches, and hourly when either release channel changes. It requires the `CLOUDFLARE_API_TOKEN` secret and `CLOUDFLARE_ACCOUNT_ID` variable. Set `SILK_DOCS_DOMAIN` for a custom domain in that account. The first deploy also creates the Alchemy state store Worker.
