# Run a remote task

Use `silk x` to run a named [task](/docs/projects/tasks) from a Git repository without adding a dependency to your project. Start with `--inspect` to see what the author declares. For a tool that needs no access to your files or environment, run it with `--deny-all`.

## Try a greeting from GitHub

Execution requires **Linux x86-64** with glibc, user namespaces, bubblewrap with `--disable-userns` and libseccomp. The installed tools use `/usr/bin/python3` (3.11 or newer) and `/usr/bin/git`. On Debian 13, the packages are `python3`, `git`, `bubblewrap` and `libseccomp2`. Inspection works without the sandbox. If the sandbox cannot start, Silk refuses to run the task.

Try this from an empty directory. The commit selects a specific copy of the [example project](https://github.com/silk-lang/silk/tree/481fabf26bd4ddcd9ef5fade976497b5de373a6c/examples/tasks_app).

```sh
tool=github:silk-lang/silk@481fabf26bd4ddcd9ef5fade976497b5de373a6c
silk x --inspect "$tool" --path examples/tasks_app
silk x --deny-all "$tool" --path examples/tasks_app greet -- --name Ada
```

Inspection fetches the source and reads metadata without compiling or running `tasks.silk`. This example reports `"declared": {}`. You can still run `greet` by name with no caller resources. The second command prints the review on standard error and `Hello, Ada` on standard output.

Run the same task again from the cache, even when disconnected.

```sh
silk x --locked --offline --deny-all "$tool" --path examples/tasks_app greet -- --name Ada
```

Silk checks the cached source and task executable before reuse. The task runs again inside the sandbox. A missing snapshot fails in offline mode.

## Select a project and task

Put runner options before the task name. Silk removes one optional `--` after the name and forwards the remaining arguments to the task.

| Selection | Example |
| --- | --- |
| Release or range from [Git tags](/docs/projects/dependencies) | `'github:owner/tools@^1.2.0'` |
| Project inside a repository | `--path tools/formatter` |
| Member of a [workspace](/docs/projects/workspaces) | `--member docs` |
| Another HTTPS Git host | `--allow-host git.example.org https://git.example.org/owner/tools.git@1.2.0` |
| Git dependency of the current project | `silk x --deny-all dep:codec check` |

Use a public repository. The fetcher rejects redirects, symlinks and submodules and does not use your Git credentials.

A versioned `dep:codec` needs a selection in the project's `silk.lock`. Its task runs in a separate process with its own grants. Remote tasks must compile from the selected tree and the installed standard library. Tasks that submit a build request or require other workspace jobs are unsupported.

## Read the review

Silk compiles the host in one sandbox, then runs it in another. Three parts of the review answer different questions.

| Review line | Meaning |
| --- | --- |
| Whole task host may use | Operations found across configuration and all compiled tasks. A sibling task can account for a file operation here. |
| Author requests | The files, output directory and variable names the author declared for this task. |
| Granted | The resources Silk will actually expose for this run. |

For example, the greeting host includes a generator that writes a file. The greeting still works with empty grants. `native.opaque` means Silk cannot determine everything the code might do. All native code in the task process can use every grant.

On the first interactive run without flags, choose `o` to allow once, `r` to remember the request, `e` to decide item by item or `d` to cancel. To run with empty grants, use `--deny-all`. Remembered decisions are specific to the caller directory, code, task, arguments, toolchain and sandbox profile. A different revision or invocation needs a new review. List decisions and revoke one by its digest.

```sh
silk permissions --list
silk permissions --revoke DIGEST
```

## Declare what a task needs

Register a `format` task in `tasks.silk` and declare its requests in `silk.toml`. The runner can only grant items in this table. Without a declaration, the task gets no caller resources.

```toml
[package]
name = "tools"
version = "1.2.0"

[tasks.format]
about = "Format source files"
read = ["src/"]
create = ["formatted/"]
env = ["NO_COLOR"]
```

The task starts in its own read-only project at `/project`. With all three requests granted, it can do the following.

- Read a snapshot of the caller's `src/` under `/work/src/`.
- Write new files under `/out/`. After a successful run, Silk checks the staged tree and copies files to `formatted/` in the caller's directory. Interactive runs show the names first. Only one output directory is supported. Existing files cannot be overwritten. If a later file conflicts, earlier copies can remain.
- Read `NO_COLOR` if the caller set it. Silk remembers the name only.

Network access, child processes and caller stdin are denied. Review subdirectories for secrets before granting them. A task can print any granted data or copy it into its outputs. Inspect generated files before using them. Isolation is experimental and has no aggregate disk quota.

## Repeat a run in CI

A full commit and `--deny-all` work in CI as shown in the greeting example. For a version range, create an explicit task lock during review and commit it. Without `--lock`, Silk keeps the selection under `$SILK_HOME/task-locks`, separate from package dependencies.

```sh
tool='github:owner/tools@^1.2.0'
silk x --inspect --lock format.lock "$tool"
silk x --locked --lock format.lock --deny-all "$tool" format -- --check
```

Replace the example repository and task with yours. Use `--update` in place of `--locked` on an interactive execution to review a new selection. A lock fixes the source. The runner still needs an explicit decision in CI.

For a task that needs access, replace `--deny-all` with `--policy /trusted/format.toml`. To get the `Subject` digest, run the exact command with `--deny-all` in the same directory on the runner. Silk prints it during review even if the task fails for lack of access. A policy can grant a subset of the requests. This one permits input and a variable while withholding output creation.

```toml
subject = "replace with the 64-character subject digest"
[allow]
read = ["src/"]
env = ["NO_COLOR"]
```

Keep the policy and `SILK_HOME` outside untrusted checkouts. If you want to review the code you link into an application, see [Import permissions](/docs/projects/permissions).
