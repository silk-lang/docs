# Modules and visibility

Each `.silk` file defines one module. Its path below the source root gives it a name. The compiler starts at the entry file and follows imports. A file outside that graph takes no part in the build.

## Import another file

Save these two files in the same directory. In `stats.silk`, mark both the type and the field `pub` so another module can construct a reading.

```silk fragment
pub struct Reading { pub value: i32 }

pub fn twice(reading: &Reading) -> i32 {
  return reading.value * 2
}
```

In `main.silk`, import the module under a short name and bring its type into local scope.

```silk fragment
import stats as S { Reading }

fn main() -> i32 {
  var sample: Reading = { 21 }
  return S.twice(&sample) == 42 ? 0 : 1
}
```

```sh
silk -o demo main.silk
./demo
```

Only the entry file needs to appear on the command line. With direct compilation, the root defaults to its directory. Use `--root` to choose another directory.

## Names and paths

`import geo.point` resolves to either `geo/point.silk` or `geo/point/mod.silk` under the root. Providing both is ambiguous. Spelling and case must match the path. Imports use dotted names and cannot form cycles.

| Import | Available names |
| --- | --- |
| `import geo.point` | Namespace `point` |
| `import geo.point as P` | Namespace `P` |
| `import geo.point { Point, make as origin }` | Local names `Point` and `origin` |
| `import geo.point as P { Point }` | Both `P` and `Point` |

Keep imports together before other declarations. Wildcards are invalid. Several imports of the same module may select different names. Use an alias to resolve any local name collision. A `test import` is active only under [`silk test`](/docs/tools/testing).

## Limit a selective import

A selective import can end with a single-line `with { host: ... }` assertion. For example, `import codec { decode } with { host: none }` fails the build if Silk detects host operations through `decode`. Separate imports from the same module keep their own limits. See [Import permissions](/docs/projects/permissions) for named resources, diagnostics and the limits of static checking.

## Publish an API

Top-level declarations and struct fields are private by default. A public function must expose types its callers can name. A public enum makes its variants public.

Regular imports stay local to the file. Re-export a selection with `pub import geo.point { Point }` or a namespace with `pub import geo.point as P`. Both preserve the original declaration's identity.

## Standard library and packages

`import std.io` looks in the toolchain's standard library. [C header imports](/docs/reference/c-interop) use `import c`.

A [dependency alias](/docs/projects/dependencies) in `silk.toml` names the package's `lib.silk` under its source root. If the alias is `greeting`, write `import greeting { message }`. Only the public declarations and re-exports of that entry are available. An import like `greeting.english` cannot reach an internal file.
