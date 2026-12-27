# Testing

Put a named `test` block beside the code it exercises. `silk test` discovers tests in the entry module and the modules it imports. Ordinary builds leave test blocks out.

## Run a test

Save this as `score.silk`. The `test import` makes the assertion helper available only during testing.

```silk test
test import std.testing { expectEqual }

fn score(wins: i32, draws: i32) -> i32 {
  return 3 * wins + draws
}

test "a draw adds one point" {
  expectEqual(score(2, 1), 7)
}

test "no games means no points" {
  expectEqual(score(0, 0), 0)
}
```

```sh
silk test score.silk -v
silk test score.silk --filter draw
```

The first command finds two tests. The second selects the test whose name contains `draw`. In a project, use `silk test` for the default suite or `silk test --target unit` for a [named suite](/docs/projects/tasks). A file test uses the nearest manifest whose source directory contains the file, unless you set `--root` explicitly.

## Choose an assertion

Import helpers from `std.testing`. Pass the actual value first.

| Helper | Use |
| --- | --- |
| `expectEqual(actual, expected)` | Stop this test if the values differ |
| `expectEq(actual, expected, message)` | Include a message on failure |
| `expectDeepEq(&actual, &expected)` | Compare nested values and show the differing field |
| `expectStrEq(actual, expected, message)` | Compare strings |
| `expectOk(result)` | Extract the success value or fail the test |
| `checkEqual(actual, expected)` | Record a failure and continue |
| `skip(reason)` | Report why the test cannot run |

For a fallible test, write `test "name" ! MyError { ... }`. A failure that reaches the runner fails the test. Use `testAlloc()` for allocations the runner should track and `expectOk(tempDir())` for an isolated temporary directory on a hosted system.

For a worked example with simulated short writes and failures, see [Test I/O with a provider](/docs/guides/testing-with-providers).

## Control execution and output

```sh
silk test score.silk --no-cache --leak-check
silk test score.silk --format json
silk test score.silk --format tap --timeout 30
```

The default runner reuses successful results when the code and observed inputs still match. Use `--no-cache` to force a fresh run when testing untracked inputs. `--timeout` sets a time limit in seconds per test. JSON and TAP output require a single job. For continuous feedback in a project, run `silk test --watch`.

## Run in WebAssembly

```sh
silk test score.silk --target wasm32-unknown-unknown --backend=direct
```

This uses the direct backend to avoid an external Wasm linker. The tests run in Node.js, which must be on `PATH`. The test and its imports must work without an operating system. A trap fails the affected test and the runner can continue with the next one.
