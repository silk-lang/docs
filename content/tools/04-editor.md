# Formatting and editor setup

Use `silk fmt` to format Silk and C sources and `silk lsp` for live diagnostics, completion and navigation. Both tools ship with the compiler.

## Format files

```sh
silk fmt src
silk fmt --stdout src/main.silk
silk fmt --check src
```

By default the formatter edits files in place. `--stdout` previews the result. `--check` leaves files unchanged and returns status one if any would change. For an editor that pipes the buffer through a command, use `silk fmt --stdin --lang=silk`. To format C from standard input, select `--lang=c`.

The formatter accepts `.silk`, `.c`, `.h` and `.i` files. Use `--indent 4` to change the default two-space indentation, `--tabs` for tabs or `--width 80` to adjust when a single-line block wraps.

## Connect a language server

Configure the editor to start `silk` with the argument `lsp` over standard input and output. For example, in the Helix `languages.toml` file, define the server and associate it with the Silk language.

```toml
[language-server.silk-lsp]
command = "silk"
args = ["lsp"]

[[language]]
name = "silk"
file-types = ["silk"]
scope = "source.silk"
roots = ["silk.toml", "tasks.silk", ".git"]
language-servers = ["silk-lsp"]
```

Silk's server also handles C sources and headers. It discovers `compile_commands.json` for C projects. Go to definition works across Silk modules, `std` imports and imported C headers.

## Resolve missing imports

The server looks for the nearest `silk.toml` whose source directory contains the open file. Without one, it looks for the nearest directory with `main.silk` or `tasks.silk`. It enables the package's declared aliases during analysis. A [target](/docs/projects/tasks) can restrict these further during compilation.

The server never runs tasks or downloads Git packages. Run `silk build` from the project directory to fetch reached dependencies and create generated files. If standard imports still fail, check which compiler and standard library the editor uses.

## Inspect server logs

```sh
silk lsp --help
```

Add `--log-level debug --log-file silk-lsp.log` to the server arguments in your editor for a diagnostic log. The default is `warn` on standard error. To point the server at a specific installation, pass `--silk` and `--stdlib` or set `SILK_BIN` and `SILK_STDLIB`.
