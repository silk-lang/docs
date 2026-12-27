# Editor setup

Install the [VS Code extension](https://github.com/silk-lang/silk-vscode) or follow the [Zed instructions](https://github.com/silk-lang/tree-sitter-silk#zed). Open the project directory so the editor can find the entry file and nearby modules.

For other LSP clients, use the command `silk` with the single argument `lsp` over standard input and output. If the editor cannot see your shell’s path, set the executable to the absolute path of your installed `bin/silk`.

Open `src/main.silk` and type `import std.` to see module suggestions. Hover over a module for its exports or jump to the definition of `io.println`.

The server reads local files. For projects with Git dependencies or generated sources, run `silk build` once to make those files available. See [Formatting and editor setup](/docs/tools/editor) for project discovery and server options.
