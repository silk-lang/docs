# Effects in Silk

A Silk effect is a value you can pass to a function, combine with other effects, and run later. Its type tells you what it produces, how it can fail, and what it needs.

```silk fragment
Effect<u32 ! PriceError ? Catalog>
```

Read this as “returns a price in cents, can fail with `PriceError`, and needs a `Catalog`.”

## Build a checkout quote

Our test catalog is busy twice, then returns a unit price of 700 cents. Calling `unitPrice()` creates the effect. Only `run` executes its body.

Create `quote.silk` with the code below. Append each subsequent Silk block to the same file.

```silk test-part
import std.effects { retry, with }
import std.testing { expectEqual }

enum PriceError : u8 { Busy = 1 }

interface Catalog {
  fn lookup(self: &mut Self) -> u32
}

struct TestCatalog { calls: u32 }

impl Catalog for TestCatalog {
  fn lookup(self: &mut Self) -> u32 {
    self.calls++
    return self.calls < 3 ? 0u32 : 700u32
  }
}

effect fn unitPrice() -> u32 ! PriceError ? Catalog {
  const cents = Catalog.lookup()
  if (cents == 0) { fail PriceError.Busy }
  return cents
}

effect fn addShipping(subtotal: u32) -> u32 {
  return subtotal + 500u32
}
```

## Compose first, run later

Use `map` to calculate the subtotal for three items and `flatMap` to pass it to another effect. The first two lookups fail, so only the third price reaches the calculation.

```silk test-part
test "three items and shipping" {
  var catalog = TestCatalog { .calls = 0 }
  const quote = retry(|_| unitPrice(), 2u32)
    |> Effect.map(|price| price * 3u32)
    |> Effect.flatMap(|subtotal| addShipping(subtotal))

  expectEqual(catalog.calls, 0u32)

  const total = run (quote |> with(&mut catalog))
    |> Effect.catch<PriceError>(|_| 0u32)

  expectEqual(catalog.calls, 3u32)
  expectEqual(total, 2600u32)
}
```

The first assertion shows that building the quote made no calls. At `run`, `with` supplies the catalog. Each retry gets a fresh effect from the factory `|_| unitPrice()`, and all attempts share the same catalog. The third attempt succeeds, giving us 3 × 700 cents plus 500 cents for shipping.

## Handle a failed lookup

Start with a fresh catalog and allow just one retry. Both attempts fail, so `Effect.catch<PriceError>` supplies a cached unit price of 650 cents.

```silk test-part
test "fall back to a cached price after two failed lookups" {
  var catalog = TestCatalog { .calls = 0 }
  const pending = retry(|_| unitPrice(), 1u32) |> with(&mut catalog)
  const price = run pending |> Effect.catch<PriceError>(|_| 650u32)

  expectEqual(catalog.calls, 2u32)
  expectEqual(price, 650u32)
}
```

## Write your own higher-order function

An effect that consumes an owned resource may run only once. A function that runs its input twice can require `Reusable` in its signature. Silk checks that guarantee at compile time.

```silk test-part
fn sumTwoRuns(task: Reusable<Effect<u32>>) -> u32 {
  return (run task) + (run task)
}

test "two identical orders" {
  expectEqual(sumTwoRuns(addShipping(2100u32)), 5200u32)
}
```

Each run adds 500 cents to 2,100 cents. The two orders total 5,200 cents.

Run all three tests from the directory containing `quote.silk`.

```sh
silk test quote.silk -v
```

See [Effects and services](/docs/reference/effects) for the language rules and [Effects and runtime](/docs/std/effects-and-runtime) for the standard library helpers.
