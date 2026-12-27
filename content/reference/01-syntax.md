# Syntax and control flow

A `.silk` file starts with its [imports](/docs/reference/modules). Other top-level declarations may appear in any order. Only the entry file's `main` starts the program.

```silk
fn main() -> i32 {
  const limit = 5
  var total: i32 = 0
  for (var i = 0; i < limit; i++) {
    if (i == 2) { continue }
    total += i
  }
  return total == 8 ? 0 : 1
}
```

## Bindings and statements

- Use `const` for a binding you won't reassign and `var` for one you will. A local `const` can hold a value computed at runtime.
- Write a type after the name, as in `var total: i32 = 0`, or let the initializer determine it. A declaration such as `var count: usize` needs a value before the first read.
- Use `_ = expression` to discard the result. To release an owned value immediately, use [`drop(value)`](/docs/reference/ownership).
- Use `//` for a line comment or `/* ... */` for a block comment.

Names are case-sensitive. C keywords such as `int` and `double` still name types, so choose different names for functions and variables.

A complete statement ends at a line break, before `}` or at the end of the file. A trailing semicolon is an error. A `for` header needs both semicolons, even in `for (;;) {}`.

Start a return value on the same line as `return`. Keep `(` for a call, `[` for indexing and postfix `++` or `--` on the same line as their operand. An unfinished expression can continue on the next line. A line beginning with `.` or `|>` continues a chain. A leading `*` starts a dereference, so put multiplication at the end of the preceding line when wrapping a product.

## Branches and loops

Use `if (condition) { ... } else { ... }` for statements. To select a value, write `condition ? yes : no` or use [`match`](/docs/reference/patterns). Both alternatives of `?:` need a common type.

`while (condition)` checks its condition before each iteration. In `for (start; condition; step)`, the start runs once and the step follows each completed iteration. `continue` skips to the step in a `for` loop or to the next condition in a `while` loop. `break` leaves the loop.

## Entry and exit

A plain `fn main() -> i32` returns the process status. Reaching the end of `main` gives zero. Without a result annotation, `fn main()` also exits with zero.

```silk
fn main() -> Result<i32, u8> {
  return .Ok(0)
}
```

An entry can return a `Result` or a lazy `Effect`, or use `effect fn main` directly. The runtime executes a returned effect once. An integer success sets the status, other successes give zero, and an unhandled `.Err` or `fail` gives one. Supply all required [services](/docs/reference/effects) before the effect reaches the entry point.
