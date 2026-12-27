# Compiler and targets

Give `silk` a source file to compile it directly. For an application with package dependencies, generated code or custom targets, run [`silk build`](/docs/projects/tasks) from its project directory.

## Compile a file

Save this as `answer.silk`.

```silk exit=42
fn main() -> i32 {
  return 42
}
```

```sh
silk -O2 -o answer answer.silk
./answer
echo $?
```

The program returns `42` as its exit status. It prints nothing. Without `--root`, imports resolve from the entry file's directory. Use `--root src` for a nested entry such as `src/tools/main.silk`. Direct compilation skips package manifests and tasks.

## Choose an output

| Option | Effect |
| --- | --- |
| `-fsyntax-only` | Parse and check declarations without generating code |
| `-c` | Write a relocatable object without linking |
| `-o path` | Choose the output file |
| `-g` | Include debug information |
| `--dump=ssa` | Inspect the compiler's intermediate representation |
| `--trace` | Show compilation timings and cache hits |

For example, `silk -O2 -c -o answer.o answer.silk` stops before linking. To compile a Silk program together with a C file, pass both files, as in `silk -I include -o app main.silk helper.c`. The `-I` option adds a header search directory. For exported functions, use `--emit-header` to generate [C declarations](/docs/reference/c-interop) before compiling any C source that includes them.

## Choose the platform and backend

In a direct invocation, `--target` takes a target triple. In a project, `--target` normally selects a named build, and its `targetTriple` field sets the platform.

```sh
silk --target wasm32-unknown-unknown --backend=direct -O2 -o answer.wasm answer.silk
```

This target has no operating system. Keep hosted file, process and terminal code out of a freestanding build. For the direct Wasm backend, `--cfg wasmHostImports` lets the embedding host supply unresolved functions through the `env` module.

Silk uses the direct backend by default on x86-64 Linux and Apple Silicon macOS. It normally selects LLVM for other targets, including Wasm. Specify `--backend=direct` or `--backend=llvm` to choose explicitly. Cross-linking can require target libraries and linker tools even when compiling an object succeeds. The LLVM backend needs Clang for linking. Put it on `PATH` or set `SILK_CLANG` to its executable path.

## Keep bounds checks when optimizing

At `-O0` Silk checks indexes and subslices of arrays, slices and `str` at runtime. Optimized builds omit those checks by default. Use `silk build -O2 -fbounds-checks` to keep them. Raw pointer operations and C files are outside those checks.

## Reuse compiled code

The compiler shares reusable artifacts under `$SILK_HOME/cache/v1`, normally `~/.silk/cache/v1`. `silk warm -O2` precompiles common standard modules for that configuration. This is optional. Each project keeps its outputs and test records in `.silk-cache/`. Use `silk build --cache-dir ./scratch` to put project state and compiler caches in a separate directory.
