# Test the remaining stock

Add an import from `std.testing` and a named test block. The complete `src/main.silk` is now as follows.

```silk
import std.io
test import std.testing { expectEqual }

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

test "a refused order leaves the stock alone" {
  var shelf = Shelf { .items = 3 }
  expectEqual(reserve(&mut shelf, 2), true)
  expectEqual(reserve(&mut shelf, 2), false)
  expectEqual(shelf.items, 1)
}
```

```sh
silk test
```

The runner reports one passing test. It creates its own shelf, checks the outcome of each call, then checks the remaining quantity. The test block stays out of the executable built by `silk run`.

Change the final expectation from `1` to `0` and rerun the test. The failing assertion tells you exactly which value differs. Restore `1` and run it once more.

The test and `reserve` need access to the count. The user interface only needs to create a shelf and request an order. [Split the program into modules](/docs/book/modules) to express that boundary.
