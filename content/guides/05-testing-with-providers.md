# Test I/O with a provider

Make the code under test require `Io`. In a test, supply a `MockIo` and inspect the bytes that it recorded. You can also control the size of each write and make one fail on demand.

## Simulate a short write and a failure

Save this as `output.silk` and run `silk test output.silk`. To print `ready` to standard output instead, compile it with `silk -o output output.silk` and run `./output`.

```silk
import std.io { Io, IoError, writeAll }
import std.io.blocking { BlockingIo }
test import std.io.mock { MockIo }
test import std.testing { expectEqual, expectErr, expectOk, expectStrEq, testAlloc }

effect fn send() -> usize ! IoError ? Io {
  return run writeAll(1, "ready")
}

test "the whole message survives short writes" ! IoError {
  var mock = MockIo.new(testAlloc())
  mock.setMaxChunk(2)
  var n = run send() |> Effect.provide(&mut mock)
  expectEqual(n, 5usize)
  expectStrEq(mock.stdoutStr(), "ready", "complete message")
}

test "a broken pipe reaches the caller" {
  var mock = MockIo.new(testAlloc())
  _ = expectOk(mock.failNext(IoError.BrokenPipe))
  var outcome = run send() |> Effect.provide(&mut mock) |> Effect.result()
  expectEqual(expectErr(outcome), IoError.BrokenPipe)
}

fn main() -> i32 {
  var output = BlockingIo.new()
  var sent = run send() |> Effect.provide(&mut output) |> Effect.result()
  return match sent { .Ok(_) => 0, .Err(_) => 1 }
}
```

The first test forces `writeAll` to send five bytes in chunks of at most two. It checks the final bytes, so it catches a writer that sends a prefix twice. The second test converts a typed failure into a `Result` with `Effect.result()` so it can check the exact error.

## Test the read side

Use `mock.seedFd(7, "ready")` to set the initial input and `mock.feedFd` to append more. Check the result of each setup call with `expectOk`. For tests that need real files, use `tempDir()` from [std.testing](/docs/std/development-tools).
