# Run a remote task

Use `silk x` to run a named [task](/docs/projects/tasks) from a Git repository without adding a dependency to your project. Start with `--inspect` to see what the author declares. For a tool that needs no access to your files or environment, run it with `--deny-all`.

## Try a greeting from GitHub

Sandboxed execution requires **Linux x86-64** with glibc, user namespaces, bubblewrap with `--disable-userns` and libseccomp. The installed tools use `/usr/bin/python3` (3.11 or newer) and `/usr/bin/git`. On Debian 13, the packages are `python3`, `git`, `bubblewrap` and `libseccomp2`. Inspection works without the sandbox. If the sandbox cannot start, Silk refuses to run a sandboxed task. It never switches to native execution automatically.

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

A versioned `dep:codec` needs a selection in the project's `silk.lock`. Its task runs in a separate process with its own grants. By default the task must compile from the selected tree and the installed standard library.

## Build or start a web app

Choose the narrowest mode that works. An author can request a mode under `[tasks.NAME]` in `silk.toml`. Only the caller can approve it.

| Mode | What the task can do |
| --- | --- |
| `isolated` (default) | Run with the approved files and variables. No subprocesses or sockets. |
| `build` | Submit targets and run build subprocesses with Silk and its standard library in an offline Linux sandbox. |
| `native` | Run as your user, including external build tools, network downloads and listening sockets. |

Suppose your project registers a `bundle` task that submits a Silk target and a `serve` task that starts a web server. Add these tables to the manifest.

```toml
[tasks.bundle]
mode = "build"

[tasks.serve]
about = "Build the app with Node and start a loopback HTTP server"
mode = "native"
```

Both modes run `silk task` in a fresh writable copy of the verified repository. Build mode can run workspace prerequisites. The sandbox has no Node installation or network. To return files from a build, request a create directory and stage the files in `/out`. Silk discards the temporary project on exit.

For a repository you trust, substitute its name and version here. If the author omitted the mode, put `--native` or `--build` before the task name to request it yourself.

```sh
tool=github:owner/tools@1.2.0
silk x --inspect "$tool"
silk x "$tool" serve -- --port 3000
```

**Native execution gives all code your account's access.** Configuration and dependencies can read secrets, change files anywhere you can and use the network. Individual grants cannot limit them. Even with `--offline`, which only controls source resolution, a native task can download and run other code. Review the source and its dependencies before approving.

Type `allow all` to run once, `remember all` to approve future matching runs or press Enter to deny. For code you already trust, `silk x --allow-all "$tool" serve -- --port 3000` selects native execution without a prompt for this run only. A package cannot set this flag. Open the address the server prints and use Ctrl+C to stop it.

A saved decision covers the same directory, revision, task, arguments, mode and toolchain. It cannot pin downloads made by the task. Use `silk permissions --list` to find the digest of a grant and `silk permissions --revoke DIGEST` to remove it.

## Read the review

For isolated and build tasks, Silk analyzes the task host in a sandbox. This analysis can miss operations in later build steps. Three parts of the review answer different questions.

| Review line | Meaning |
| --- | --- |
| Whole task host may use | Operations found across configuration and all compiled tasks. A sibling task can account for a file operation here. |
| Author requests | The files, output directory and variable names the author declared for this task. |
| Granted | The resources Silk will actually expose for this run. |

For example, the greeting host includes a generator that writes a file. The greeting still works with empty grants. `native.opaque` means Silk cannot determine everything the code might do. All native code in the task process can use every grant.

At the sandbox prompt, choose `o` to allow once, `r` to remember the request, `e` to decide item by item or `d` to cancel. Use `--deny-all` to run an isolated task with empty grants. It refuses build and native requests.

## Declare what a task needs

Register a `format` task in `tasks.silk` and declare its requests in `silk.toml`. For isolated and build tasks, the runner can only grant items in this table. Without a declaration, the task gets no caller resources.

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

This isolated task starts in its own read-only project at `/project`. With all three requests granted, it can do the following.

- Read a snapshot of the caller's `src/` under `/work/src/`.
- Write new files under `/out/`. After a successful run, Silk checks the staged tree and copies files to `formatted/` in the caller's directory. A one-time interactive grant lets you confirm the names before copying. Remembering the grant also approves future copies to the declared directory. Only one output directory is supported. Existing files cannot be overwritten. If a later file conflicts, earlier copies can remain.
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

CI ignores saved decisions and rejects `--allow-all`. A build policy also needs `mode = "build"` under `[allow]`. For a native task the only entry under `[allow]` must be `mode = "native"`. This grants unrestricted access to the runner. Use a dedicated worker for trusted code.

Keep the policy and `SILK_HOME` outside untrusted checkouts. If you want to review the code you link into an application, see [Import permissions](/docs/projects/permissions).
