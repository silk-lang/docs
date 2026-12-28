# Build steps and replay

A build step produces files that the compiler needs. A build plan records how to compile the target once those files exist. Use a plan when another process needs to repeat the compilation.

## Generate a module

Start from [Targets and tasks](/docs/projects/tasks). Add `import std.fs` at the top of `tasks.silk` and define this generator alongside `configure`.

```silk fragment
fn generate(ctx: &mut build.TaskCtx) -> i32 {
  const code = "pub fn version() -> i32 { return 1 }\n"
  return match fs.writeFileAtomic(ctx.alloc, "src/version.silk", code) {
    .Ok(_) => 0,
    .Err(_) => 1,
  }
}
```

Register the step inside `configure` before `addExe`. Reserve the output path for the generator, since it replaces the file.

```silk fragment
var inputs: [1]str = { "tasks.silk" }
var outputs: [1]str = { "src/version.silk" }
_ = project.step({
  .name = "version",
  .inputs = inputs,
  .outputs = outputs,
}, generate)
```

Run `silk build`. The new module is available to `src/main.silk` with `import version`. Run `silk build --trace` again to inspect cache reuse.

Declare each file or directory the generator reads in `inputs`. Put the names of earlier steps it depends on in `deps`. A step can also share outputs across checkouts with `.shared = true` and a versioned `.salt`. Use that only for deterministic generators that write ordinary, non-executable files. Include tool versions and configuration in the salt if they influence the result.

## Know when steps run

| Command | What `project.step` does |
| --- | --- |
| `silk build`, `silk run`, `silk test` | Uses the cache or runs the generator on a miss |
| `silk task release` | Records the step. Submitting a target alone leaves its files untouched |
| `silk plan` | Records the step without running it |
| `silk compile request.json` | Skips project configuration and all steps |

If a named task needs fresh outputs, build first or call `project.runStep` inside the selected task branch before submission. Keep that call scoped to the intended task, since an unconditional `runStep` can run even during task listing and help. Planning skips both forms.

## Save and replay a request

From the project with the `hello` target, run

```sh
silk build --target hello
silk plan --target hello > request.json
silk compile request.json
```

Planning runs project configuration. If an imported generated file is missing, build once before planning. For a package, the request records the entry, options, absolute source directories and dependency bindings reached from that target.

Replay reads the **current source files** at those locations. It skips dependency resolution, downloads and generators. It rechecks recorded Git snapshot and trust data offline. If the request names a [policy manifest](/docs/projects/permissions), keep that file available for permission checks. Only replay requests you trust. You can edit a function and replay immediately. Create a new plan after moving a package, changing build settings or adding an import that needs another dependency binding. Rebuild first if generated files need refreshing.
