# Packages and imports

An import starts at the source root of the package containing the file. A package can also import the standard library through `std` and other packages through aliases in `silk.toml`.

## Import a local module

The default source root is `src`. The path `math.stats` maps to `src/math/stats.silk` or `src/math/stats/mod.silk`. Choose one location. Use identifier names for directories and file stems.

For namespace aliases, selective imports and visibility rules, see [Modules and visibility](/docs/reference/modules).

## Share a package

Start with the [`hello` project](/docs/projects/overview). Create a sibling directory called `salutations` with its own `src` directory. In `salutations/silk.toml`, give the library a name.

```toml
[package]
name = "salutations"
```

A library exposes the public declarations of its `src/lib.silk`. For this example, put the function directly in that file.

```silk fragment
pub fn message() -> str<'static> {
  return "Hello from salutations!"
}
```

In `hello/silk.toml`, point the alias `greeting` at the directory containing the library's manifest.

```toml
[package]
name = "hello"
source = "src"

[dependencies]
greeting = { path = "../salutations" }
```

Paths are relative to the declaring manifest. Only the package name is required. It and the aliases must be ASCII identifiers. The names `std` and `c` are reserved. To use another source directory, change `source`.

Replace `hello/src/main.silk` with this code and run `silk run` from `hello`.

```silk fragment
import greeting { message }
import std.io

fn main() {
  io.println(message())
}
```

The output is `Hello from salutations!`. In the library directory, `silk build` checks `lib.silk` and its imports without writing an executable when there is no `main.silk`. Use `silk test` there to run the library's tests.

## Keep the public interface small

You can move `message` to `salutations/src/english.silk` and replace the contents of `lib.silk` with a re-export.

```silk fragment
pub import english { message }
```

Callers keep using `import greeting { message }`. They cannot import `greeting.english` or `greeting.lib`. A package's own dependencies also stay private unless explicitly re-exported. Each package resolves names against its own manifest. Avoid circular imports and give distinct packages unique names.

## Set version requirements

Give the library a version by adding `version = "1.2.0"` under `[package]` in `salutations/silk.toml`. In `hello/silk.toml`, set the application's version and declare the versions it can use.

```toml
[package]
name = "hello"
version = "1.0.0"
silk = "^0.1.0-dev.0"

[dependencies]
greeting = { path = "../salutations", version = "^1.2.0" }
```

Run `silk run` from `hello`. Silk checks the active compiler against `package.silk` before compiling the project's task file. When the import reaches `greeting`, Silk checks the library's declared version. Editing the local library still changes the next build.

The version fields are optional. Requirements use [npm-style ranges](/docs/std/development-tools). For example, `^1.2.0` accepts stable versions from `1.2.0` up to but excluding `2.0.0`. A prerelease needs an explicit prerelease comparator on the same major, minor and patch. Use `^0.1.0-dev.0` for current development builds on the `0.1.0` line. A plain `^0.1.0` excludes them. Check the [installed version](/docs/get-started/install) with `silk --version`.

## Pin a Git dependency

To try the same library from Git, replace the `[dependencies]` table in `hello/silk.toml`.

```toml
[dependencies]
greeting = { git = "github:silk-lang/silk", rev = "481fabf26bd4ddcd9ef5fade976497b5de373a6c", path = "examples/packages/salutations" }
```

`rev` takes a full 40- or 64-digit hexadecimal commit ID. Omit `path` for a package at the repository root. The GitHub shorthand expands to an HTTPS Git URL. You can also supply a public HTTPS Git URL directly.

### Review native dependencies

HTTPS and versioned Git dependencies use `/usr/bin/git` and `/usr/bin/python3` (3.11 or newer). Silk verifies the fetched snapshot and keeps it under `$SILK_HOME/sources/v1`. By default, `SILK_HOME` is `~/.silk`.

On the first `silk build` with an HTTPS dependency, expect a request to review the source. Check the origin, full commit and [package contents](https://github.com/silk-lang/silk/tree/481fabf26bd4ddcd9ef5fade976497b5de373a6c/examples/packages/salutations). Only if you trust that revision, run `silk trust DIGEST` from the same project using the digest in the diagnostic. Then repeat the build.

**This approval allows unrestricted native use in the project.** Local paths and local Git repositories are trusted inputs. Use `silk permissions --list` to inspect decisions and `silk permissions --revoke DIGEST` to remove one. To check individual bindings, see [Import permissions](/docs/projects/permissions). To run a tool with restricted access, see [Run a remote task](/docs/projects/remote-tasks).

## Select a Git release by version

For a repository that publishes version tags, replace `rev` with `version`. Substitute the repository and range you use.

```toml
[dependencies]
greeting = { git = "github:owner/salutations", version = "^1.2.0" }
```

For a root package, tag `v1.2.0` must contain `version = "1.2.0"` in the package manifest. For `path = "libs/greeting"`, use `libs/greeting/v1.2.0`. Use a full commit if two releases differ only in build metadata.

Silk resolves only active imports allowed by the [target](/docs/projects/tasks). It prefers an existing lock, then tries the highest compatible tag. If two active aliases need the same source, Silk can retry a lower version that satisfies both. A successful resolution records the selected revision and snapshot digest in `silk.lock`. Commit this file with `silk.toml`.

| Command | When to use it |
| --- | --- |
| `silk build --locked` | Require existing selections in CI. Missing snapshots can still be downloaded. |
| `silk build --locked --offline` | Require both the lock and previously fetched sources. |
| `silk update greeting` | Resolve the alias again and show the old and new selection. Review the lock change before committing it. |

If a publisher moves a locked tag to another commit, Silk rejects the update. Review the change and use an explicit commit pin when necessary. A lock records code identity. A new revision can still require a fresh trust decision.
