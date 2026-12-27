# Memory and collections

Start with `SystemAllocator.new()` from `std.mem.system`. Pass `system.allocRef()` to functions that take an `AllocRef`. The allocator must outlive everything that uses its storage, including values returned by helper functions.

## Choose storage

| Type | Use | Operations |
| --- | --- | --- |
| `ByteBuf` | Owned, growable bytes | `pushBytes`, `pushStr`, `asBytes`, `asStr` |
| `Vec<T>` | Ordered elements | `push`, `pop`, `get`, `asSlice`, `asMutSlice` |
| `HashMap<K, V>` | Values indexed by key | `insert`, `get`, `getMut`, `remove` |
| `HashSet<K>` | Unique keys | `insert`, `contains`, `remove` |
| `ColumnList<T>` | Public fields of a copyable struct stored in separate columns | `push`, `get`, `set`, `columnMut` |

Import these types from `std.collections`. `new(a)` creates an empty collection. `withCapacity(a, count)` can fail when reserving storage. `reserve(n)` budgets additional entries. Growth can invalidate old views, so borrow again once the collection has stopped changing.

## Maps and sets

`HashMap.insert` returns `Result<Option<V>, AllocError>`. After checking for allocation failure, inspect the option to distinguish a new key from a replacement.

```silk
import std.collections { HashMap }
import std.io
import std.mem.system { SystemAllocator }

fn main() -> i32 {
  var system = SystemAllocator.new()
  var colors = HashMap<str, str>.new(system.allocRef())
  if let .Err(_) = colors.insert("sky", "blue") { return 1 }
  var previous = match colors.insert("sky", "gray") {
    .Ok(old) => old,
    .Err(_) => { return 2 },
  }
  if let .Some(value) = previous { io.println(value) }
  return 0
}
```

The program prints `blue`. The map now holds `gray`. A set needs only the key, and its `insert` reports whether the key was new. Borrowed keys must remain alive and unchanged in either collection. For repeated text keys, `std.mem.intern.StringInterner` owns one copy per spelling and returns IDs valid within that pool.

## Vectors and slices

`Vec.fromSlice` and `pushSlice` copy elements. For owned elements, `append(&mut source)` moves the elements and empties the source. `remove(i)` preserves order. `swapRemove(i)` fills the hole with the last element. `clear()` keeps capacity for reuse.

Use `std.collections.slice` for in-place sorting, searching, and reversing. `sort` is unstable. `binarySearch` returns the first matching index. Use the same comparison for `sortBy` and `binarySearchBy`. See [Sort and search a collection](/docs/guides/collections).

## Other allocators

Use `std.mem.arena` to group allocations with one lifetime. Once every borrower is finished, `resetRetainingCapacity` keeps storage for another batch and `resetFreeAll` releases it. Use `std.mem.general` for a general allocator and `std.mem.metrics` for allocation measurements. For a function that requires `SyncAllocRef`, `SystemAllocator.syncAllocRef()` supplies a thread-safe reference.
