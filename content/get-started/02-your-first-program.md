# Your first program

Create a project in a new directory and run it.

```sh
silk init hello
cd hello
silk run
```

```text
Hello, Silk!
```

Open `src/main.silk`. This is the entire starter program.

```silk twoslash
import std.io as io

fn main() -> i32 {
  io.println("Hello, Silk!")
  return 0
}
```

The import gives the standard I/O module the local name `io`. The program starts at `main`. The call to `println` writes one line, and `return 0` tells the shell the program succeeded.

Change the greeting inside the quotes, save and run `silk run` again. End each statement with a newline. A trailing semicolon is a syntax error.

## Build and run separately

```sh
silk fmt src/main.silk
silk build
./.silk-cache/out/app
```

Silk finds `src/main.silk` automatically. The generated `.gitignore` keeps build output out of Git. You can add a [manifest](/docs/projects/dependencies) when you need dependencies or [tasks](/docs/projects/tasks) to customize the build.

Next, [take the tour](/docs/get-started/a-tour-of-silk) or [start the inventory tutorial](/docs/book/overview).
