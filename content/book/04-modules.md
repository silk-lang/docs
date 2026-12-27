# Separate the stock rules

Create `src/inventory.silk`. Move the type, the reservation function and the test into it. Add a public function that creates a stocked shelf.

```silk fragment
test import std.testing { expectEqual }

pub struct Shelf {
  items: i32,
}

pub fn stocked(items: i32) -> Shelf {
  return Shelf { .items = items }
}

pub fn reserve(shelf: &mut Shelf, count: i32) -> bool {
  if (count <= 0 || count > shelf.items) { return false }
  shelf.items -= count
  return true
}

test "a refused order leaves the stock alone" {
  var shelf = Shelf { .items = 3 }
  expectEqual(reserve(&mut shelf, 2), true)
  expectEqual(reserve(&mut shelf, 2), false)
  expectEqual(shelf.items, 1)
}
```

Replace `src/main.silk` with the caller.

```silk fragment
import std.io
import inventory { stocked, reserve }

fn main() {
  var shelf = stocked(3)
  if (reserve(&mut shelf, 2)) { io.println("Reserved") }
  if (!reserve(&mut shelf, 2)) { io.println("Refused") }
}
```

```sh
silk fmt --check src
silk test
silk run
```

The test still passes, and the program still prints `Reserved` followed by `Refused`. The test runner reaches the test through the import in `main`.

The `pub` declarations make the type and functions available to other modules. The field `items` stays private. A caller can use the shelf returned by `stocked` without importing the type by name or accessing the count directly.

For practice, add a test in `inventory.silk` that reserves exactly three items and checks the count is zero. Then try a zero-sized order. See [Testing](/docs/tools/testing) for running individual tests and [Modules](/docs/reference/modules) for visibility rules.
