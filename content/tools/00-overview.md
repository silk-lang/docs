# Command-line guide

Run `silk` from a project directory for everyday work. To see the installed compiler's options, run `silk --help`.

## Project commands

| Command | Use it to |
| --- | --- |
| `silk --version --json` | Show the [installed compiler](/docs/get-started/install), commit and target |
| `silk init hello` | [Create a runnable project](/docs/projects/overview) |
| `silk build` | Compile the default target and print the output path |
| `silk run -- arg` | Build, then pass `arg` to the program |
| `silk test` | [Run tests](/docs/tools/testing) and reuse valid results |
| `silk verify` | [Check contracts](/docs/tools/verification) across project targets |
| `silk task --list` | List [custom tasks](/docs/projects/tasks) |
| `silk task release` | Run a task named `release` if the project defines it |
| `silk x --inspect github:owner/repo@1.2.0` | Read [remote task declarations](/docs/projects/remote-tasks) without running code |
| `silk update greeting` | Update a [versioned Git dependency](/docs/projects/dependencies) |
| `silk permissions --why` | Explain [host operations by import](/docs/projects/permissions) |
| `silk plan > request.json` | Save a [build request](/docs/projects/build-plans) |
| `silk compile request.json` | Compile from that request using the files on disk |
| `silk graph build --all` | Inspect [workspace jobs](/docs/projects/workspaces) without running them |

For a named target, add `--target name`. In a workspace, add `-m member` to choose a project. Put runner options before a custom task's name. For example, `silk task -m app release` runs `release` in member `app`.

## Files and editors

| Command | Use it to |
| --- | --- |
| `silk -o hello hello.silk` | [Compile a file](/docs/tools/compiler) directly |
| `silk cc -o hello hello.c` | Compile C source |
| `silk fmt src` | [Format source files](/docs/tools/editor) in place |
| `silk fmt --check src` | Check formatting without editing files |
| `silk lsp` | Start the language server over standard input and output |

## A short CI check

```sh
silk fmt --check src
silk build --progress=plain
silk test --progress=plain
silk verify
```

These check different things. The build checks the selected program, tests exercise examples and verification checks only code reached by contracts. Read the verification summary even on success. A project with no contracts also exits successfully.
