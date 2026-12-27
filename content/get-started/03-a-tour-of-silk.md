# A tour of Silk

A shop has three items. Can it fill an order for two? The function below asks for the amount available through an interface. That lets us try the calculation with a shelf in memory.

Replace `src/main.silk` in the [starter project](/docs/get-started/your-first-program) with this program.

```silk
import std.io
import std.effects { with }

interface Stock {
  fn available(self: &mut Self) -> i32
}

enum OrderError : u8 { SoldOut = 1 }

effect fn order(count: i32) -> i32 ! OrderError ? Stock {
  const left = Stock.available()
  if (count > left) { fail OrderError.SoldOut }
  return left - count
}

struct Shelf { items: i32 }

impl Stock for Shelf {
  fn available(self: &mut Self) -> i32 {
    return self.items
  }
}

effect fn main() -> i32 ! OrderError {
  var shelf = Shelf { .items = 3 }
  var ready = order(2) |> with(&mut shelf)
  const left = run ready
  if (left == 1) { io.println("One left") }
  return 0
}
```

```sh
silk run
```

```text
One left
```

## Read the signature

| Part of `order` | Meaning |
| --- | --- |
| `count: i32` | The caller passes a signed 32-bit integer. This example assumes a positive order. |
| `-> i32` | Success gives the number that would remain. |
| `! OrderError` | The calculation can fail with `OrderError.SoldOut`. |
| `? Stock` | Running it needs a provider for the `Stock` interface. |

Calling `order(2)` builds an effect. The pipeline passes it to `with`, which supplies a mutable borrow of the shelf. Only `run ready` calls `available`. The implementation reads the quantity and leaves the shelf unchanged.

## Try the failure path

Change `order(2)` to `order(4)`. The `fail` exits the effect before subtraction. Since `main` also declares `! OrderError`, the failure reaches the entry point and the program exits with status 1.

To change the stock after a successful order, continue with [the inventory tutorial](/docs/book/overview). For the rules behind `run` and `with`, see [Effects](/docs/reference/effects).
