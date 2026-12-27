# Values and functions

Replace `src/main.silk` with a function that decides whether an order fits and a caller that prints the answer.

```silk
import std.io

fn canReserve(items: i32, count: i32) -> bool {
  return count > 0 && count <= items
}

fn main() {
  const items = 3
  if (canReserve(items, 2)) { io.println("Available") }
}
```

Run `silk run`. It prints `Available`. The local `const` binding gives the initial stock a name. Each argument is an `i32`, and the result of `&&` is a `bool`. Both conditions must hold for the function to return true.

Try changing the second argument. With `0` the order is empty. With `4` it exceeds the stock. In both cases the program finishes without printing a line. With `3` it prints `Available` because an order may take the last item.

Checking availability twice still gives the same answer. Next, [record a reservation](/docs/book/ownership) so the second order sees how much is left.
