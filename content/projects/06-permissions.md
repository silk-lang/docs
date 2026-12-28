# Import permissions

Use `silk permissions --why` to see which host operations an imported function may reach. Add an import limit to catch changes during a build. To restrict what a running process can actually access, use a [sandbox](/docs/projects/remote-tasks).

## Compare two imports

Start in an empty directory with a `src` folder and no task file. The permission tools require `/usr/bin/python3` version 3.11 or newer. Save this module as `src/palette.silk`.

```silk fragment
import std.env
import std.mem.system { SystemAllocator }

pub fn label() -> str<'static> {
  return "Ready"
}

pub fn noColor() -> bool {
  var sys = SystemAllocator.new()
  return match env.get(sys.allocRef(), "NO_COLOR") {
    .Ok(value) => match value {
      .Some(_) => true,
      .None => false,
    },
    .Err(_) => false,
  }
}
```

In `src/main.silk`, import both functions and call only `label`. The same syntax works with a [package alias](/docs/projects/dependencies).

```silk fragment
import palette { label } with { host: none }
import palette { noColor } with { host: [env.read("NO_COLOR")] }

fn main() -> i32 {
  return label() == "Ready" ? 0 : 1
}
```

Run the report from the directory containing `src`.

```sh
silk build
silk permissions --why
silk permissions --json > before.json
```

The report separates the entry point's calls from what each binding could do. Look for these lines.

```text
entry no host operations found
palette.label (line 1) no host operations found
palette.noColor (line 2) env.read("NO_COLOR")
  palette.noColor -> std.env.host.get
```

`main` never calls `noColor`. You can remove that import and keep `label` without taking on the environment read in this report.

## Catch an unexpected change

Keep both imports for this experiment. In `palette.silk` only, change `"NO_COLOR"` to `"TERM"`. Run the build and compare the findings with the saved report.

```sh
silk build
silk permissions --diff before.json --why
```

Both commands now exit with an error. The diagnostic points to the second import and names `env.read("TERM")`. The diff shows the added and removed reads. Restore `"NO_COLOR"` before continuing.

Each `with { host: ... }` sets a maximum for every name in that selective import. Keep the suffix on one line. Use separate imports for different limits.

| Limit | What the check accepts |
| --- | --- |
| `none` | No detected host operations |
| `[env.read("NO_COLOR")]` | A read of that specific variable |
| `[fs.read]` | File reads, including paths supplied at runtime |
| `[fs.read("settings.json"), env.read("NO_COLOR")]` | Reads of those two resources when the compiler can identify them |

A limit never grants access to a file or variable. Unknown calls can fail a narrow limit. Native code linked into an application shares the application's access.

## Keep a project policy

A consuming project can check a binding even without adding an assertion in source. For this example, create `silk.toml` beside `src`.

```toml
[package]
name = "demo"

[policy.imports.palette]
label = []
noColor = ["env.read"]
```

The table uses the imported module or dependency alias and the original exported names. An empty list forbids detected host operations. Both the table and the source limit must pass. Here the source still restricts `noColor` to `NO_COLOR`. Changing the table entry to `noColor = []` makes the build fail.

## Check a target in CI

Use `silk permissions --strict --json` to fail on policy violations, reported opaque or unknown calls and unresolved resource arguments. Save the JSON if you want to compare it after upgrading a dependency.

For a project configured by `tasks.silk`, supply an existing [build request](/docs/projects/build-plans). After a trusted build of target `hello`, for example, inspect its request with this command.

```sh
silk permissions --request .silk-cache/requests/request.json --target hello --why
```

The report reads the selected files without running task configuration. Creating a plan can run configuration, so only generate or replay requests you trust. To inspect a standalone file, use `silk permissions src/main.silk --why`. Direct file mode skips package resolution.

## Interpret the results

Silk caches call information with compiled modules and rechecks limits against the current policy. A private helper edit can change a report even when the public API stays the same. Editor hover can show the last report for a matching source buffer. Refresh it after editing dependencies.

The analysis covers selected standard library operations. Indirect calls, providers, generics and dynamic paths can lose precision. `native.opaque` can indicate foreign code or an unsafe module. Implicit runtime access can go unreported. A clean report cannot prove that code is safe to execute.

For an unfamiliar local checkout, put `--sandbox` first, as in `silk task --sandbox greet --name Ada`. On [supported Linux hosts](/docs/projects/remote-tasks), `build`, `run`, `test` and `plan` also accept this option. Silk copies local Silk sources and manifests into a disposable offline project. Build subprocesses run inside that environment. Build products are discarded. Projects needing extra data files, Git downloads, external tools or Python-based permission checks inside the guest may fail.
