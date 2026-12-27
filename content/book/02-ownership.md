# Ownership

The stock belongs to a `Shelf`. Let the caller own it and lend it to `reserve` for one update at a time. Replace `src/main.silk`.

```silk
import std.io

struct Shelf {
  items: i32,
}

fn reserve(shelf: &mut Shelf, count: i32) -> bool {
  if (count <= 0 || count > shelf.items) { return false }
  shelf.items -= count
  return true
}

fn main() {
  var shelf = Shelf { .items = 3 }
  if (reserve(&mut shelf, 2)) { io.println("Reserved") }
  if (!reserve(&mut shelf, 2)) { io.println("Refused") }
}
```

```sh
silk run
```

```text
Reserved
Refused
```

The `var` binding permits changes. The expression `&mut shelf` gives the function exclusive access to the caller’s shelf. The first call subtracts two from three. Its borrow ends before the next call starts, so the same shelf can be borrowed again.

The guard returns `false` before changing anything if the count is invalid. The second order reaches that guard with just one item in stock. The `!` before the call negates the Boolean answer.

The output tells us the second order failed. It cannot tell us whether the function accidentally changed the count. [Write a test](/docs/book/tests) for that.
