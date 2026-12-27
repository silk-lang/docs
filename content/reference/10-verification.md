# Contracts and verification

A contract specifies what callers must supply and what a function promises in return. `silk verify` checks these claims across possible inputs. Ordinary builds ignore the clauses, so code that handles untrusted input still needs runtime validation.

## Function clauses

Write each clause between the function signature and the opening brace of its body. A function can have several preconditions and postconditions.

| Clause | Meaning |
| --- | --- |
| `requires { condition }` | A caller must establish this before the call |
| `ensures { condition }` | The function must establish this on return |
| `ensures .Ok(n) { n <= 9 }` | The condition applies only to that returned variant |

In a postcondition, `result` names the returned value. Use `old(expr)` for the value an expression had on entry. On an effect function, postconditions describe a successful run. Contract expressions can inspect data but cannot change memory visible to the caller.

## Describe a change in place

This cursor advances only if the requested number of bytes fits. The first postcondition says it never moves backward or past the end. The others fix the end position and specify the exact change for success and failure.

```silk
struct Cursor { at: usize, end: usize }

impl Cursor {
  fn advance(self: &mut Self, amount: usize) -> bool
    requires { self.at <= self.end }
    ensures { old(self.at) <= self.at && self.at <= self.end }
    ensures { self.end == old(self.end) }
    ensures { self.at == old(self.at) + (result ? amount : 0) }
  {
    if (amount > self.end - self.at) { return false }
    self.at += amount
    return true
  }
}

fn main() -> i32 {
  var cursor: Cursor = { 3, 8 }
  if (!cursor.advance(4)) { return 1 }
  if (cursor.advance(2)) { return 2 }
  return cursor.at == 7 ? 0 : 3
}
```

Save this as `main.silk` and run `silk verify main.silk`. The subtraction is safe because the precondition puts the cursor at or before the end.

Try replacing the guard with `if (self.at + amount > self.end) { return false }`. The example calls still work. But when both positions are 1 and `amount` is the largest `usize`, the sum wraps to zero. The verifier can then show a violation of the first postcondition.

## Loop clauses

A `while`, `while let` or `for` loop can have clauses after its header. Enclose the body in braces when using clauses.

- `invariant { i <= data.len }` states a fact that must hold before the first iteration and after every iteration. A `while let` invariant must hold before matching, so it cannot use the pattern bindings.
- `decreases { data.len - i }` gives an integer measure that must get smaller on every iteration. The verifier compares it as unsigned. At most one such clause can appear on a loop.

Without a termination argument, a proof can be `partial`. That covers only calls that return. See [Contracts and proofs](/docs/tools/verification) for a worked example, report statuses and command options.
