# Sort and search a collection

Use a `Vec<T>` when the number of items can change. Work on its slice when an algorithm only needs to inspect or rearrange the existing elements.

## Find the first matching item

The program sorts four labels, then looks up the first `"pear"`. The mutable slice used by `sort` ends before `binarySearch` reads the sorted values.

```silk
import std.collections { Vec }
import std.collections.slice
import std.io
import std.mem.system { SystemAllocator }

fn main() -> i32 {
  var system = SystemAllocator.new()
  var labels = Vec<str>.new(system.allocRef())
  var input: [4]str = { "pear", "apple", "pear", "plum" }
  if let .Err(_) = labels.pushSlice(input[..]) { return 1 }
  slice.sort(labels.asMutSlice())

  var wanted: str = "pear"
  match slice.binarySearch(labels.asSlice(), &wanted) {
    .Some(i) => { io.println(labels.asSlice()[i]) },
    .None => { return 2 },
  }
  return 0
}
```

The program prints `pear`. The matching index is 1. To select both copies, take the range from `lowerBound` up to `upperBound`. Use the same order for sorting and searching.

## Keep borrowed data valid

The vector owns a list of `str` views. Here each view points at a string literal. When you split a file into lines, keep the file buffer alive while using those views. To keep the text independently, copy it into a `ByteBuf`.

Growing a vector may move its storage. Take a fresh slice after adding elements. If you already know how many items you will add, `reserve(n)` makes space for `n` additional items.

For lookup by key or membership tests, see [Maps and sets](/docs/std/memory-and-collections).
