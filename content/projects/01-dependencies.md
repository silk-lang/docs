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

## Pin a Git dependency

To use the example library from Git instead, replace the `[dependencies]` table in `hello/silk.toml`.

```toml
[dependencies]
greeting = { git = "https://github.com/silk-lang/silk.git", rev = "4a646dd22cc3e1726de098bf821794565ae077ad", path = "examples/packages/salutations" }
```

Use a full 40- or 64-digit hexadecimal commit ID. Branches, tags, version ranges and abbreviated IDs are rejected. Omit `path` when the package is at the repository root.

The first active import needs `git` on `PATH` and a server that allows fetching the exact commit. Silk checks the commit and saves the checkout under `$SILK_HOME/git/<rev>`, normally `~/.silk/git/<rev>`. Later builds can reuse it offline. Keep the checkout read-only. Source paths and local dependencies inside it must stay in the checkout.

[Targets](/docs/projects/tasks) can restrict which aliases a build may use. The compiler opens only packages reached by active imports.
