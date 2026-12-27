# Silk language reference

For a complete example on these pages, save the code as `main.silk` and run the following commands in the same directory.

```sh
silk -o demo main.silk
./demo
```

Most examples check their result through the exit status. A successful run can be silent. Examples with multiple files give their own build instructions.

## Reading a program

- [Syntax and control flow](/docs/reference/syntax) covers statements, bindings, loops and the entry point.
- [Values and types](/docs/reference/values) covers numbers, structs, arrays, slices and text.
- [Enums and patterns](/docs/reference/patterns) covers `match`, `if let`, `while let`, `Option`, `Result` and `try`.
- [Functions and interfaces](/docs/reference/functions) covers methods, pipes, closures, generic bounds and dynamic dispatch.

## Following data and work

- [Ownership and borrowing](/docs/reference/ownership) explains when a value moves, how long references last and when cleanup runs.
- [Effects and services](/docs/reference/effects) explains deferred work, typed failures and how to supply a provider.

## Building across boundaries

- [Modules and visibility](/docs/reference/modules) covers imports, public APIs and package boundaries.
- [C interop](/docs/reference/c-interop) covers header imports, unsafe calls and symbols exported to C.
- [Compile-time evaluation](/docs/reference/static-evaluation) covers constants, configuration and reflection.
- [Contracts and verification](/docs/reference/verification) explains what `silk verify` checks and how to read a proof report.

For a compact list of spellings, see the [quick reference](/docs/appendix/overview). For a compiler error, start with [diagnostics](/docs/appendix/diagnostics).
