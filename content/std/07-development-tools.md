# Development tools

Silk programs can use the same argument parser, build tasks, and test utilities as the toolchain. Import each module for the part of the workflow you need.

## Command lines and builds

Use `std.cli` to describe options and positional arguments with a `CliSpec<T>` at compile time. Parsing, help, and shell completion use the same specification. Text fields borrow their argument strings. For ordered or repeated options and forms like `-Idir`, use `std.cli.table`. See the [CLI example](https://github.com/silk-lang/silk/tree/main/examples/cli_app).

`std.build.Build` registers executables with `addExe`, tests with `addTest`, and named work with `task` or `taskCli`. Use `step` for a cached operation like generating source. See the [tasks example](https://github.com/silk-lang/silk/tree/main/examples/tasks_app).

## Tests and diagnostics

Import assertions from `std.testing` with `test import`. Run the file with `silk test path/to/file.silk`.

| Need | API |
| --- | --- |
| Compare values | `expectEqual`, `expectStrEq`, `expectDeepEq` |
| Inspect a result | `expectOk` returns the success value. `expectErr` returns the failure. |
| Allocate inside a test | `testAlloc()` supplies the test allocator. |
| Isolate file operations | `tempDir()` returns a temporary directory owner on hosted targets. |
| Capture a panic | `expectPanic` runs a callable with a replacement for the ambient `Panic` service in `std.panic`. |

See [Test I/O with a provider](/docs/guides/testing-with-providers) for a complete test file.

## Benchmarks and tracing

`std.bench.measure` runs a batch function over multiple samples. Check its checksum to catch unexpected results. `std.bench.summarize` accepts sample durations and caller-owned scratch storage. Use `std.bench.report` or `std.bench.history` to report and compare runs.

`std.trace.Recorder` captures events, intervals, and counters. `std.trace.perfetto` writes a native trace, and `std.trace.otlp` handles OpenTelemetry export data. See the [tracing example](https://github.com/silk-lang/silk/tree/main/examples/trace).

## Version and repository data

`std.semver.Version.parse` reads a version. Choose `VersionRange.parseNpm` or `parseCargo` for a range, then call `matches` or `bestMatch`. `std.npm.config` reads npm configuration. `std.git.refs`, `std.git.objects`, and `std.git.fetch` work with Git references, objects, and fetches.

## WebAssembly hosts

Use `std.wasm.bridge` and `std.wasm.codec` for values crossing the guest boundary. `std.wasm.handles` provides checked handles, and `std.wasm.async_bridge` defines deferred completion, cancellation, and stream polling. On the host, `std.wasm.bindgen` generates a TypeScript interface. See the [Wasm bridge example](https://github.com/silk-lang/silk/tree/main/examples/wasm_bridge).
