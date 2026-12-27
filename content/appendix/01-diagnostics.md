# Diagnostics

Start with the first reported location. The compiler gives a file and source range, a code such as `V0071`, and a description. A borrow error may also name where the borrow began and where it is used again.

## Trace a borrow conflict

The assignment below produces `V0071`. The last line reads through `view`, keeping the shared borrow live across the assignment.

```silk twoslash error=V0071
fn main() -> i32 {
  var count = 1
  const view = &count
  count += 1
  return *view
}
```

To keep the old number, copy it before the write. To observe the new number, borrow after the write.

```silk
fn main() -> i32 {
  var count = 1
  const before = count
  count += 1
  return count == before + 1 ? 0 : 1
}
```

## Common fixes

| Code | Check |
| --- | --- |
| `V0002` | Resolve the [module path](/docs/reference/modules) from the source root or the dependency's entry |
| `V0003` | Keep just one of `name.silk` and `name/mod.silk` |
| `V0005` | Break an import cycle by moving shared declarations into a third module |
| `V0006` | Put all imports before other declarations |
| `V0008` | Resolve a local import collision with `as` |
| `V0016` | Use `var` for a binding you intend to reassign |
| `V0021` | Cover the missing [match cases](/docs/reference/patterns) |
| `V0025` | Supply the [type argument](/docs/reference/functions) that the inputs leave open |
| `V0032` | Check that the surrounding return type accepts the outcome propagated by `try` |
| `V0050` | Supply the [service](/docs/reference/effects) with `Effect.provide` or declare it after `?` |
| `V0051` | Handle the typed failure or propagate it in an effect that lists it after `!` |
| `V0069` | Initialize the value on every path before reading it |
| `V0070` | Find where [ownership](/docs/reference/ownership) moved. Borrow there if the callee only needs temporary access |
| `V0072` | Keep the backing storage alive through the last use of the view |
| `V0075` | Check which input lifetime must cover a returned or stored reference |
| `V0077` | Keep the closure or effect local or give its captured environment suitable storage |
| `V0083` | Check the operation's [safety requirements](/docs/reference/c-interop) before isolating it in `unsafe` |
| `V0088` | Use `import c` for headers or `static if` for conditional compilation in Silk |
| `V0100` | Remove the trailing semicolon. Keep the two separators in `for` headers |
| `V0102` | Check a constant index against the array length. The first index is zero |
| `V0104` | Return a value on every path that reaches the end of the function |

For the full set of codes, see the compiler's [diagnostic definitions](https://github.com/silk-lang/silk/blob/main/compiler/src/lang/diag.silk).
