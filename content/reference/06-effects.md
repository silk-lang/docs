# Effects and services

Calling an `effect fn` captures its arguments. The body runs when a caller uses `run`. An effect can declare both the failures it may produce and the services it needs.

For a hands-on introduction, build a checkout quote in [Effects in Silk](/docs/guides/effects-in-silk).

## Read a signature

In `effect fn read() -> i32 ! ReadError ? Sensor`, a successful run gives an `i32`. The `!` introduces a list of possible error types and `?` introduces a list of required services. The call `read()` produces an `Effect<i32 ! ReadError ? Sensor>`.

```silk
enum ReadError { Empty }

interface Sensor {
  fn sample(self: &mut Self) -> i32
}

struct Probe { calls: i32 }

impl Sensor for Probe {
  fn sample(self: &mut Self) -> i32 {
    self.calls++
    return 21
  }
}

effect fn read() -> i32 ! ReadError ? Sensor {
  const n = Sensor.sample()
  if (n == 0) { fail ReadError.Empty }
  return n
}

fn main() -> i32 {
  var probe: Probe = { 0 }
  var pending = read()
  if (probe.calls != 0) { return 1 }
  var ready = pending |> Effect.provide(&mut probe)
  const answer = run ready |> Effect.map(|n| n * 2) |> Effect.catch<ReadError>(|err| 0)
  return answer == 42 && probe.calls == 1 ? 0 : 1
}
```

`Effect.provide` supplies the receiver for `Sensor.sample()`. The provider must stay valid until the work finishes. The first check shows that constructing the effect does no sampling. The second checks that running the chain sampled exactly once.

The standard library offers a shorter form for supplying one mutable service. With `import std.effects { with }`, write `var ready = pending |> with(&mut probe)`. This keeps the effect's failures and any remaining services. If you run a user-defined pipeline directly, group it as `run (pending |> with(&mut probe))`.

## Compose and recover

| Operation | What happens during a run |
| --- | --- |
| `Effect.map` | Transform a success |
| `Effect.flatMap` | Use a success to construct and run the next effect |
| `Effect.mapErr` | Translate the failure value |
| `Effect.catch<E>` | Handle errors of type `E` with a replacement value or effect |
| `Effect.catchAll` | Handle all typed failures |
| `Effect.result()` in a pipe | Return a [`Result`](/docs/reference/patterns) for explicit inspection |

A `fail` ends the current run. A named effect must declare every failure it propagates. An inline `effect { ... }` infers its result, failures and required services from the body. Handle outstanding failures and provide services before running the effect in an ordinary function.

## Several failures or services

List types with commas, as in `! NetworkError, DecodeError ? Client, Cache`. Each list is called a row. Duplicates and order make no difference. `Effect.catch<NetworkError>` handles every case of that type and leaves `DecodeError` for the caller. With multiple error types, `Effect.result()` uses a tagged error value such as `Errors<NetworkError, DecodeError>`.

Use `!E` for a generic failure row and `?R` for a generic service row. This helper handles one failure type while preserving all the others.

```silk fragment
effect fn offline<!E, ?R>(task: Effect<i32 ! NetworkError, E ? R>) -> i32 ! E ? R {
  return run task |> Effect.catch<NetworkError>(|err| 0)
}
```

Each input row can have one unknown remainder. A remainder can be empty. The [effect rows example](https://github.com/silk-lang/silk/tree/main/examples/effect_rows) combines two effects and handles their errors separately.

## Choosing a service

- `? Sensor` requests mutable access. Use `? const Sensor` for a shared provider.
- When one provider implements several interfaces, select the one to supply with `Effect.provide<Sensor>`.
- To distinguish two providers of one interface, define a type such as `type Backup = Brand<.backup, Sensor>` and supply `brand(.backup, &mut second)` for that requirement.
- An `ambient interface` has a stateless default implementation. It can be called from ordinary functions without listing a requirement. Providing an override for an effect restores the previous binding after the run.

See [Test I/O with a provider](/docs/guides/testing-with-providers) for a mock service and the [services example](https://github.com/silk-lang/silk/tree/main/examples/effects) for default, explicit and branded providers in one program.
