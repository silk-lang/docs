# Workspaces and watch mode

A workspace lets several projects share build commands. Each member keeps its own files, tasks and outputs. Use [package dependencies](/docs/projects/dependencies) to make one member's code available to another.

## Name the members

For sibling projects `hello` and `salutations`, put `silk.work.toml` in their parent directory.

```toml
version = 1

[members]
app = "hello"
messages = "salutations"

[defaults]
build = ["app:build"]
test = ["app:test", "messages:test"]
```

The keys are member names. The paths point to project directories inside the workspace. At the workspace root, `silk build` and `silk test` use the matching defaults. Inside a member, those commands stay local.

```sh
silk graph build --all
silk build --all -j 4
silk test -m messages
silk run -m app
silk verify -m app -m messages
```

`--all` selects each member's default build. For tests, use `[defaults]` or repeat `-m`. Verification at the workspace root requires explicit members. Choose one member for `run`, `plan` or a named `--target`.

## Order jobs

Use `[needs]` when a job depends on work performed by another job. For example, if the app build must wait for the library tests, add this table to `silk.work.toml`.

```toml
[needs]
"app:build" = ["messages:test"]
```

Job names follow `member:build[:target]`, `member:test[:target]` or `member:task:name`. Run `silk graph build --json` to inspect the order without running project code. A job that fails blocks its dependents. Use `--fail-fast` to stop starting new jobs after any failure.

`--concurrency` limits simultaneous jobs and `-j` limits total compiler work across them. Jobs in the same member run serially. Send progress to a plain log with `--progress=plain` or suppress progress with `--progress=off`. Diagnostics remain visible.

## Rebuild on edits

```sh
silk build --all --watch
```

A watch runs immediately, then rebuilds affected members after edits. `silk test --watch` does the same for tests. Silk tracks active imports, reached manifests and observed inputs. For external tools that read additional files, declare those paths in the job's `inputs`, relative to the member directory. A custom task in a watched prerequisite chain also needs `watch = true`.

A project can have one watcher at a time. After an error, fix the file and save it to retry. Stop the watcher with Ctrl-C and restart it to pick up changed environment variables.
