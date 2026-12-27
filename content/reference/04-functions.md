# Functions and interfaces

A function declares parameter types and, after `->`, the result type. Omit the arrow for a function that returns `void`. A function that never returns can declare `-> never`.

## Calls and pipes

```silk
fn clamp(value: i32, low: i32, high: i32) -> i32 {
  if (value < low) { return low }
  return value > high ? high : value
}

fn twiceValue(value: i32) -> i32 {
  return value * 2
}

fn main() -> i32 {
  const score = 62 |> clamp(0, 50) |> twiceValue
  return score == 100 ? 0 : 1
}
```

A pipe passes its left side as the first argument. The chain above means `twiceValue(clamp(62, 0, 50))`. The remaining arguments keep their written order.

## Methods and operators

Use `impl Type` for operations on one type. The receiver `self: Self` takes the value, `self: &Self` borrows it for reading and `self: &mut Self` borrows it for writing.

```silk
struct Point { x: i32, y: i32 }

impl Point {
  fn add(self: Self, other: Point) -> Point {
    return { self.x + other.x, self.y + other.y }
  }

  fn scale(self: Self, k: i32) -> Point {
    return { self.x * k, self.y * k }
  }
}

fn main() -> i32 {
  const start: Point = { 1, 2 }
  const step: Point = { 2, 3 }
  const end = start + step * 2
  return end.x == 5 && end.y == 8 ? 0 : 1
}
```

Arithmetic on a struct uses methods named `add`, `sub`, `mul`, `div` and `neg`. Multiplication by a number uses `scale` in either order. In the example, `step * 2` calls `step.scale(2)`. These operators require an inherent method on a non-generic struct with a value or shared receiver. A method that needs exclusive access must be called explicitly.

## Generics and dispatch

```silk
interface Sized {
  fn size(self: &Self) -> i32
}

struct Row { count: i32 }

impl Sized for Row {
  fn size(self: &Self) -> i32 { return self.count }
}

fn twice<T: Sized>(item: &T) -> i32 {
  return item.size() * 2
}

fn inspect(item: &dyn Sized) -> i32 {
  return item.size()
}

fn main() -> i32 {
  var row: Row = { 21 }
  return twice(&row) == 42 && inspect(&row) == 21 ? 0 : 1
}
```

- A bound such as `T: Sized` makes the interface's operations available on `T`. The compiler specializes `twice` for the concrete type inferred from `&row`.
- A reference such as `&dyn Sized` selects the implementation at runtime. Use `&mut dyn Sized` for methods that need mutable access.
- An interface method with a body supplies a default. An implementation must define each method without a default. If two interfaces compete for a name, qualify the call, as in `Sized.size(&row)`.

Type parameters can also appear on data types. Write explicit arguments when the inputs don't establish the type. Trailing parameters can have defaults such as `Pair<A, B = i32>`. For a function call, the compiler infers type arguments before applying defaults.

## Closures

```silk
fn main() -> i32 {
  var total = 0
  var add: mut fn(i32) -> i32 = |n| {
    total += n
    return total
  }
  _ = add(12)
  return add(30) == 42 ? 0 : 1
}
```

A closure normally borrows captured locals. Use `move |n| ...` to capture by value. The annotation above supplies the parameter type. You can also write `|n: i32| -> i32 { ... }`.

| Callable | Capture access |
| --- | --- |
| `fn(A) -> R` | May read captures and can be copied |
| `mut fn(A) -> R` | May change captures and needs exclusive access for each call |
| `once fn(A) -> R` | A call consumes the closure, which may move values out of its captures |

For concurrency, `send fn` permits transferring a closure to another thread. A `sync fn` permits concurrent calls and requires captures that can be shared. See [effects and runtime](/docs/std/effects-and-runtime) for the thread and fiber APIs.

A C function pointer uses `*fn(A) -> R` and has no capture environment. See [ownership](/docs/reference/ownership) for closures that outlive the function that created them.
