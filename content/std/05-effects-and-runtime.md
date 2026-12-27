# Effects and runtime

Calling an `effect fn` produces work to run later. Use `run` to execute it. An effect that requires `Io` can write through a real descriptor or a test provider without changing the operation itself.

```silk
import std.io { Io, IoError, printlnEff }
import std.io.blocking { BlockingIo }

effect fn announce() ! IoError ? Io {
  run printlnEff("ready")
}

fn main() -> i32 {
  var output = BlockingIo.new()
  var result = run announce() |> Effect.provide(&mut output) |> Effect.result()
  return match result { .Ok(_) => 0, .Err(_) => 1 }
}
```

## Providers and failures

`Effect.provide` supplies a service for the work it wraps. `Effect.result()` exposes typed success or failure as a `Result`. `Effect.exit()` can also report interruption. A typed failure handler such as `Effect.catchAll` does not turn interruption into a successful value.

`std.effects.with` takes an effect and a mutable service reference. `std.effects.retry` takes a factory for a fresh effect and a retry count. The factory receives the attempt number starting at zero. Only typed failures cause a retry. Use it for operations that are safe to repeat, such as [looking up a price](/docs/guides/effects-in-silk).

## Schedulers and fibers

| API from `std.runtime` | Use |
| --- | --- |
| `LocalScheduler.new(a)` | Drive fibers on one thread. `step` runs one ready fiber. `advanceAndRun` advances virtual time and runs ready work. |
| `WorkStealingScheduler.new(syncAlloc, workers)` | Distribute work across worker threads. Construction can fail. |
| `fork` and `forkLocal` | Start work that can move between threads or must stay local, respectively. |
| `Fiber` | `poll` checks for an exit, `join` waits for the result, and `interrupt` requests interruption and waits for the exit. |
| `FiberScope` | Group child fibers and tie their lifetime to the scope. |
| `Queue`, `Deferred`, `Latch`, `Semaphore` | Exchange items, complete a single result, wait on a count, or limit concurrent work. |

See [Schedule two reminders](/docs/guides/concurrent-io) for a local example. A fiber waiting on `sleepMs` yields to other work. A blocking system call can stall its thread. `std.io.evented.EventedIo` supports readiness polling with `pollOnce` or a reactor thread. Use `std.io.mock.MockIo` to [test short reads and writes](/docs/guides/testing-with-providers).

## Threads and shared state

`std.thread.spawnWith` takes a thread-safe allocator, an argument, and an entry function. Use `ThreadScope` for work that borrows from its enclosing scope. `std.sync` exports `Arc` for shared ownership, `Mutex` and `RwLock` for protected access, and atomic types such as `AtomicUsize`. Sharing ownership alone does not serialize mutations.

For explicit state machines, `std.machine` provides actors with `send`, snapshots, and resumption. See the [state machine example](https://github.com/silk-lang/silk/tree/main/examples/state_machine).
