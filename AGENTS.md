# Agent Development Notes

This is a Foldkit app. Read [`FOLDKIT.md`](./FOLDKIT.md) before writing any code in this project. It covers the architecture, the APIs, and the conventions the project is built on.

Foldkit owns `FOLDKIT.md` and replaces it whole on upgrade. This file is yours. Anything you want an agent to know about this project goes below, where an upgrade won't touch it.

`FOLDKIT.md` reads the line below to decide whether it has already offered to vendor the Foldkit source. Leave it in place.

subtree_prompted: true

## Project Notes

This is the Silk website: landing page, docs and releases, built from the Paper design for Silk.

- Statically generated (`ssr.build.prerender` in `vite.config.ts`). Every route that should exist as a page has to be listed in `prerenderPaths` in `src/entry.server.ts`.
- Styling is Tailwind v4. Design tokens live in `src/styles.css` and follow light and dark token sets through `prefers-color-scheme`. Type is Inter Tight (sans) and JetBrains Mono (mono), self-hosted through `@fontsource-variable`. The single accent is `--silk-signal`; change it there to recolor the site. Use the token classes (`bg-paper`, `bg-panel`, `text-ink`, `text-body`, `text-muted`, `border-rule`, `text-signal`, `bg-signal`, `text-on-signal`, `bg-code`, `label`) instead of raw colors. `band` makes a dark section and `signal-band` an accent one; everything inside reads the swapped tokens.
- Icons from the design are inline SVG in `src/icon.ts` and draw with `currentColor`.
- The devlog pages in the design are intentionally not built yet. Do not add a devlog route or link until its hosting is decided.
- The Foldkit subtree is not vendored here to keep the repository small. For reference, clone `https://github.com/foldkit/foldkit` at the tag matching the installed `foldkit` version into a scratch directory instead.
- Search (`src/search/`) runs in the browser over an index that `scripts/search-index.ts` builds from `content/` at build time and serves as `virtual:silk-search-index`. The site imports it lazily, so it downloads the first time a reader opens search. All current pages split at their level 2 and 3 headings. `/` and Cmd+K (Ctrl+K) open the dialog on every page.
- Text written for the site avoids em-dashes.
- Docs code blocks fenced as ` ```silk twoslash ` show what the Silk language server says about them: errors with their messages, a hover card on each name, inlay hints, and hovers pinned with a `//  ^?` line under the name. `// ---cut---` hides the setup lines above it and `// ---cut-after---` the lines from it on; both are still checked (`src/annotate/markers.ts`). `pnpm annotate` runs the installed `silk lsp` over those blocks and writes `src/docs/annotations.json`; run it after editing such a block or upgrading Silk, and commit the file. CI runs `node scripts/annotate.ts --check`, which fails when a block has no entry. The snippet page (`/snippet`) checks its code with the playground's language server in the browser instead.
- Every page has Open Graph and Twitter card tags (`src/entry.server.ts`) and its own 1200x630 preview image. `scripts/og-images.ts` renders the images at build time from the page title and section (`src/og.ts`) into `og/`; `pnpm dev` serves them at the same paths for previewing. Image and page URLs are absolute when `SILK_SITE_URL` is set, which the deploy workflow does.
- `scripts/llms-txt.ts` writes `/llms.txt` (an index in the llmstxt.org format), `/llms-full.txt` (every page in one file), a markdown copy of each page at `/docs/<section>/<slug>.md`, and `/llm.txt` and `/llm-full.txt` under the singular names, all from `content/` at build time.
- The legacy playground (`/playground`, `src/playground/`) compiles and runs Silk in the browser. A worker runs the Silk compiler, built for wasm32-wasip1, on an in-memory WASI host (`src/playground/wasi.ts`) and builds programs with `--backend direct`, so no server is involved. `scripts/playground.ts` uses the examples in `demos/playground` and takes the compiler and standard library from the newest GitHub release that publishes `silk-<version>-playground.tar.gz`, or from an unpacked archive named by `SILK_PLAYGROUND`; without one the page says the playground is not available in this build.
- `src/playground/language-server.ts` starts the Silk language server (`silkc lsp`) from the same toolchain in its own worker (`language-worker.ts`), over one package at `/work`. The worker blocks on standard input, so the page writes it through shared memory (`channel.ts`); that needs a cross-origin isolated page (`Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`), and without one `startLanguageServer` answers undefined. It needs a compiler from a release that includes silk-lang/silk#2747; older playground compilers stop at once because they cannot start threads.
- Every current page, including `content/std`, is hand-written. Run `pnpm catalog` to refresh the sidebar and `pnpm check:examples` with the latest development build to check links and standalone programs. The fence labels are listed in [README.md](README.md).
- [The release manifest](https://releases.silklang.org/releases.json) supplies the downloads page. Deploy runs `node scripts/versions.ts` to archive earlier GitHub releases under `.versions/`. The version picker links to these legacy standard library pages at `/v/<version>/docs/std/<slug>`. Keep them separate from current content.
