# Schedule two reminders

Use a local scheduler to check the order of two delayed operations without waiting for wall time. A fiber that calls `sleepMs` gives other fibers a chance to run. The scheduler controls when the sleepers become ready.

```silk
import std.io
import std.mem.system { SystemAllocator }
import std.runtime { LocalScheduler, Runtime, sleepMs }

effect fn remind(delay: u64, message: str<'static>) -> i32 ? Runtime {
  run sleepMs(delay)
  io.println(message)
  return 0
}

fn main() -> i32 {
  var system = SystemAllocator.new()
  var a = system.allocRef()
  var scheduler = LocalScheduler.new(a)
  var later = scheduler.spawnRootOk(Effect.alloc(a, remind(20, "second")))
  var sooner = scheduler.spawnRootOk(Effect.alloc(a, remind(10, "first")))

  _ = scheduler.runUntilIdle()
  _ = scheduler.advanceAndRun(10)
  if let .None = sooner.poll() { return 1 }
  if let .Some(_) = later.poll() { return 2 }
  _ = scheduler.advanceAndRun(10)
  if let .None = later.poll() { return 3 }
  return 0
}
```

```text
first
second
```

## Drive virtual time

`Effect.alloc` gives each scheduled operation storage that survives the call to `spawnRootOk`. The two messages are literals, so both live long enough for the scheduled work.

`runUntilIdle` runs the ready work. Both fibers reach their timers at virtual time zero. Advancing ten milliseconds wakes only the second fiber you started. Its `poll()` returns `.Some` with an exit, while the other fiber still returns `.None`. The next ten milliseconds finish the remaining work.

## Choose an I/O provider

The two prints here are synchronous. A blocking read in either fiber could stall the whole scheduler. For programs that wait on descriptors, use the asynchronous functions in `std.io` with an evented provider. For repeatable tests, [supply a mock](/docs/guides/testing-with-providers). See [Effects and runtime](/docs/std/effects-and-runtime) for the scheduler and service APIs.
