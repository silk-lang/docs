# Ownership and borrowing

Passing a value can copy it, move it to a new owner or lend it through a reference. The parameter type tells you which access a function needs.

## Copy or move

Numbers, shared references, `str` and ordinary structs made entirely of copyable fields can be copied. A by-value use leaves the original available.

An `owned struct`, an `owned enum`, a type with a `Drop` implementation or a value containing a move-only field transfers ownership on a by-value use. A second read of the moved value is an error. To keep the original, pass a reference when the callee only needs temporary access.

```silk
owned struct Ticket { number: i32 }

fn valid(ticket: &Ticket) -> bool {
  return ticket.number > 0
}

fn redeem(ticket: Ticket) -> i32 {
  return ticket.number
}

fn main() -> i32 {
  var ticket: Ticket = { 42 }
  if (!valid(&ticket)) { return 1 }
  const number = redeem(ticket)
  return number == 42 ? 0 : 1
}
```

Here `valid` borrows the ticket. `redeem` takes it. Reading `ticket.number` after that call would use a moved value.

## References and last use

`&T` shares read access. `&mut T` grants exclusive access. Use `*` to read or write through a reference. Field access follows a reference automatically.

```silk
fn increment(value: &mut i32) {
  *value += 1
}

fn main() -> i32 {
  var count = 41
  const snapshot = &count
  const before = *snapshot
  increment(&mut count)
  return count == before + 1 ? 0 : 1
}
```

The shared borrow ends after the last read through `snapshot`. Using `*snapshot` again after `increment` would keep the borrow live across the write. A copy of the number in `before` can be kept independently.

You can limit an exclusive borrow to named fields. For example, `&mut Ledger.{ tail, sum }` in a function parameter lets the function change those fields while the caller keeps a shared borrow of `head`.

## Lifetimes in signatures

A lifetime names how long borrowed data must stay valid. Use one name to connect an input and a result, and distinct names for independent sources.

```silk
struct Label<'a> { text: str<'a> }

fn select<'a, 'b>(left: &'a i32, right: &'b i32) -> &'a i32 {
  return left
}

fn main() -> i32 {
  var outer = 42
  var kept = &outer
  {
    var inner = 7
    kept = select(&outer, &inner)
  }
  return *kept == 42 ? 0 : 1
}
```

The return type ties `kept` only to `outer`. An annotation cannot extend the life of local storage. In a struct, a plain `str` field requires program-lifetime data. Use `str<'a>` as in `Label` for text borrowed from the caller.

## Cleanup

Implement `Drop` with `fn drop(self: &mut Self)` to release a resource. Silk cleans up live owners in reverse order when their scope ends, including on early return, `try` or `fail`. A move transfers that responsibility. Use `drop(value)` to end ownership early. Calling a destructor directly as a method is an error.

Closures and [effects](/docs/reference/effects) may store their captures on the stack. Moving captures into a closure doesn't guarantee that its storage can escape. Use `Closure.alloc` or `Effect.alloc` with an allocator for a heap-owned environment, or `Effect.allocIn` for one tied to an arena. The stored references must remain valid for every use. For an example, see [Schedule two reminders](/docs/guides/concurrent-io).
