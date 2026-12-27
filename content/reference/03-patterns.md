# Enums and patterns

An enum gives each alternative a name. A plain enum can specify its integer representation, as in `enum Mode : u8 { Read = 1, Write = 2 }`. A tagged enum can carry different data in each variant.

Use `Type.enumFrom<Mode>(n)` to turn a number into an `Option<Mode>`. An unknown value gives `.None`.

## Match a value

```silk
enum Event {
  Stop,
  Bytes(u32),
  Retry { count: u32, delay: u32 },
}

fn cost(event: Event) -> u32 {
  return match event {
    .Stop => 0,
    .Bytes(n) => n,
    .Retry { count, delay: ms } => count * ms,
  }
}

fn main() -> i32 {
  const next = Event.Retry { count: 3, delay: 50 }
  return cost(next) == 150 ? 0 : 1
}
```

Use `Event.Retry` to name the variant explicitly. In a pattern or a context with an expected enum type, the shorter `.Retry` works. In the pattern above, `delay: ms` binds the field named `delay` to a local called `ms`. Use `_` to ignore a value and `..` to skip remaining fields.

A `match` accepts a tagged or plain enum, a boolean or an integer and must cover every possibility. Use a final `_` arm for the remaining cases. A block arm can end in the expression that supplies its value, or leave the function with `return`. Matching a reference such as `&event` borrows its payload, so a binding like `n` then holds a reference and `*n` reads the number.

## Select one case

Use `if let` to enter a branch only when a pattern matches. Use `while let` to repeat until the first mismatch. The pattern's bindings are local to the matching body.

```silk
fn next(left: &mut i32) -> Option<i32> {
  if (*left == 0) { return .None }
  *left -= 1
  return .Some(*left)
}

fn main() -> i32 {
  var left = 3
  var sum = 0
  while let .Some(n) = next(&mut left) {
    sum += n
  }
  if let .Some(_) = next(&mut left) { return 1 }
  return sum == 3 ? 0 : 1
}
```

## Propagate absence or failure

Every module has `Option<T>` and `Result<T, E>` without an import. Use `Option` for a missing value and `Result` when the caller needs a reason.

```silk
enum ReadError { Empty }

fn first(bytes: &[u8]) -> Result<u8, ReadError> {
  if (bytes.len == 0) { return .Err(.Empty) }
  return .Ok(bytes[0])
}

fn main() -> Result<i32, ReadError> {
  var data: [2]u8 = { 42, 7 }
  const answer = try first(data[..])
  return .Ok(answer == 42 ? 0 : 1)
}
```

In an ordinary function, `try` unwraps `.Some(value)` or `.Ok(value)`. A `.None` or `.Err(error)` returns early, so the enclosing return type must support that outcome. For operations that run later or require a provider, see [effects and services](/docs/reference/effects).
