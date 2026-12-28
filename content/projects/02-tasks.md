# Targets and tasks

A target describes something to compile. A task is a function you run by name. Define both in `tasks.silk` at the project root. Silk compiles this file for the host before it builds the selected target.

Local tasks run with your user account's access, including during configuration. To run a task from GitHub with limited resources or declare the files your task needs, see [Run a remote task](/docs/projects/remote-tasks).

## Add a release task

This example works with the `src/main.silk` created by [`silk init`](/docs/projects/overview). Save it as `tasks.silk` beside `src`.

```silk fragment
import std.build

fn app() -> build.TargetSpec<'static> {
  return { .name = "hello", .entry = "src/main.silk" }
}

fn release(ctx: &mut build.TaskCtx) -> i32 {
  var spec = app()
  spec.opt = .O2
  return ctx.submit(spec)
}

fn configure(project: &mut build.Build) -> i32 {
  _ = project.addExe(app())
  _ = project.addTest({ .name = "unit", .entry = "src/main.silk" })
  _ = project.task("release", "Build hello with -O2", release)
  return 0
}

fn main(argc: i32, argv: **u8) -> i32 {
  return unsafe { build.runMain(argc, argv, configure) }
}
```

```sh
silk run --target hello
silk test --target unit
silk task --list
silk task release
```

The first target is the default build. The first `addTest` target is the default test suite. `ctx.submit` queues a build after the task succeeds. A task that just returns zero runs no compilation. Pass runner options before the task name and arguments to the task after its name.

## Configure a target

Set fields on the `build.TargetSpec` passed to `addExe`, `addTest` or `addTarget`.

| Field | Purpose |
| --- | --- |
| `name` | Name selected by `--target` in project commands |
| `entry` | Entry file relative to the project directory |
| `out` | Output path, useful for keeping debug and optimized binaries side by side |
| `opt`, `backend` | Optimization level such as `.O2` and backend such as `.Llvm` |
| `targetTriple` | Machine and platform to [compile for](/docs/tools/compiler) |
| `cfgs` | Flags read by `Build.cfg` |
| `cSources`, `includeDirs`, `linkFlags` | C files, header search directories and linker flags |
| `testRunner` | Custom test runner file |

In a package, `entry` must be under the source directory declared in `silk.toml`. Leave `root` unset. The host compiles only the root task file, its local helpers and the standard library. Importing a package does not execute its tasks.

## Limit dependencies

By default every declared alias is available. To let a test suite use a helper package unavailable to the executable, leave the test unrestricted and narrow the executable in `configure`.

```silk fragment
var allowed: [1]str = { "greeting" }
var spec = app()
spec.dependencies = build.only(allowed)
_ = project.addExe(spec)
```

Use this in place of the original `addExe` call with the [`greeting` dependency](/docs/projects/dependencies). An unknown name fails at target selection. Importing a disabled alias fails at the import. A zero-length list passed to `build.only` permits no package dependencies.

## Select imports at build time

Place guarded imports at the top of the source file. Apply the same guard to code that uses the imported names.

```silk fragment
static if (Build.cfg("preview")) {
  import preview { render }
}
```

Enable the flag with `silk build --cfg preview` or the target's `cfgs`. A disabled import adds no dependency to the [build plan](/docs/projects/build-plans). Import guards also accept `!Build.cfg("name")` and comparisons such as `Target.os == TargetOs.Windows`, with an optional braced `else`.
