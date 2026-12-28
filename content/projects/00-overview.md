# Create and run a project

A project can start with a single file, `src/main.silk`. Run project commands from the directory that contains `src`.

## Start from an empty directory

```sh
silk init hello
cd hello
silk run
```

You should see `Hello, Silk!`. The initializer works offline. It creates `src/main.silk` and, if needed, a `.gitignore` for `/.silk-cache/`. In an existing directory, `silk init` leaves ignore rules alone and refuses to overwrite the entry file or initialize over a manifest or task file.

For a walkthrough of `src/main.silk`, see [Your first program](/docs/get-started/your-first-program).

## Build and run

```sh
silk build
silk run
silk run -- --help
```

`silk build` prints the executable path. In this project it is `.silk-cache/out/app`. `silk run` builds when needed, then runs the executable. Everything after `--` goes to your program, so the last command passes `--help` to `main`. This example ignores arguments.

Run `silk build --watch` to rebuild after edits. To see what the compiler reused, run `silk build --trace`. Keep `.silk-cache/` out of version control. It holds local outputs, build state and test results.

## Add files as you need them

| To do this | Add |
| --- | --- |
| Split code into modules | Another `.silk` file under `src` and an [import](/docs/projects/dependencies) |
| Use a local or Git package | [`silk.toml`](/docs/projects/dependencies) in the project directory |
| Define more entry points or a release task | [`tasks.silk`](/docs/projects/tasks) beside `src` |
| Generate files before compilation | A [build step](/docs/projects/build-plans) in `tasks.silk` |
| Run several projects together | [`silk.work.toml`](/docs/projects/workspaces) in their common parent |

To try someone else's tool without adding it to this project, [run a remote task](/docs/projects/remote-tasks). To check what a library function can do, review its [import permissions](/docs/projects/permissions).

For an isolated file outside a project, use the [compiler directly](/docs/tools/compiler).
