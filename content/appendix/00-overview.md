# Silk quick reference

These are short forms for looking up syntax. Follow the section links for complete examples. For help with an error code, see [diagnostics](/docs/appendix/diagnostics).

## Declarations and values

| Form | Meaning |
| --- | --- |
| `const n = 42` | Bind a value |
| `var n: usize = 0` | Bind a mutable value of a given type |
| `_ = f()` | Discard the result |
| `fn f(x: i32) -> i32` | Function taking and returning an integer |
| `fn f<T: Read>(x: &T)` | Generic function with an interface bound |
| `type Count = u32` | Alias a type |
| `[4]u8` | Array of four bytes |
| `a[lo..hi]` | Slice from `lo` up to, excluding, `hi` |
| `str` | Read-only string view |
| `@cast<u32>(n)` | Convert to `u32` |

See [values and types](/docs/reference/values) and [functions and interfaces](/docs/reference/functions).

## Control flow

| Form | Meaning |
| --- | --- |
| `if (ok) { ... } else { ... }` | Branch on a condition |
| `ok ? a : b` | Choose a value |
| `for (var i = 0; i < n; i++) { ... }` | Count up to `n` |
| `while (ok) { ... }` | Test before each iteration |
| `if let .Some(x) = item { ... }` | Enter the block on a match |
| `while let .Some(x) = next() { ... }` | Repeat while the pattern matches |
| `match item { .Some(x) => x, .None => 0 }` | Cover every case |
| `try read()` | Unwrap success or propagate absence or failure |
| `value \|> f(x)` | Call `f(value, x)` |

See [syntax and control flow](/docs/reference/syntax) and [enums and patterns](/docs/reference/patterns).

## Access and work

| Form | Meaning |
| --- | --- |
| `&x`, `&mut x` | Shared or exclusive borrow |
| `*r` | Access the referenced value |
| `&'a T` | Reference valid for lifetime `'a` |
| `drop(x)` | End ownership early |
| `move \|n\| n + x` | Capture by value in a closure |
| `Effect<T ! E ? S>` | Deferred work producing `T`, with failure type `E` and service `S` |
| `run task` | Execute an effect |
| `fail err` | End a run with a typed failure |
| `static if (Build.cfg("fast")) { ... }` | Include code for `--cfg fast` |
| `ensures { result <= limit }` | State a postcondition for `silk verify` |

See [ownership and borrowing](/docs/reference/ownership), [effects and services](/docs/reference/effects), [compile-time evaluation](/docs/reference/static-evaluation) and [verification](/docs/reference/verification).
