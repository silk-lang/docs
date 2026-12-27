# Values and types

A type can describe the storage itself or a view into someone else's storage. For example, `[4]u8` stores four bytes and `&[u8]` borrows a sequence of bytes.

## Numbers

| Type | Meaning |
| --- | --- |
| `bool` | `true` or `false` |
| `u8`, `u16`, `u32`, `u64`, `u128` | Unsigned integers of the indicated width |
| `i8`, `i16`, `i32`, `i64`, `i128` | Signed integers of the indicated width |
| `usize`, `isize` | Unsigned or signed pointer-sized integers |
| `f32`, `f64` | Single or double precision floating point |

Other widths are available from `u1` through `u2048` and `i2` through `i2048`. For example, `u12` holds 0 through 4095. Integer arithmetic can wrap. Choose a width large enough for intermediate results, or check the inputs before computing them.

A suffix fixes a literal's type, as in `12u64`. Use `@cast<T>(value)` for an explicit conversion. A float-to-integer cast drops the fraction, clamps out-of-range results to the nearest bound and maps NaN to zero.

## Structs and arrays

```silk
struct Packet {
  sequence: u32,
  data: [4]u8,
}

fn sum(bytes: &[u8]) -> u32 {
  var total = 0u32
  for (var i: usize = 0; i < bytes.len; i++) {
    total += bytes[i]
  }
  return total
}

fn main() -> i32 {
  var packet: Packet = { .sequence = 1, .data = { 10, 20, 30 } }
  return sum(packet.data[1..3]) == 50 && packet.data[3] == 0 ? 0 : 1
}
```

A positional struct initializer supplies every field in declaration order. A named initializer uses `.field = value`. Omitted fields and trailing array elements get zero values, so their types must permit zero. `{}` initializes the whole value that way. Give each nested aggregate its own braces.

A fixed array uses `[N]T`. Write `[_]T` to infer the count from an initializer. A slice `data[lo..hi]` includes `lo` and stops before `hi`. Omit either end to use the start or end of the sequence. `data[..]` selects all elements without copying them.

For a function parameter, `[N]T` follows C's array-to-pointer rule. Take `&[N]T` to borrow an array of exactly that length or `&[T]` to accept a slice of any length.

## Slices and text

A slice stores a pointer and a length. Read `.len` for the element count. Use `&[T]` for read access and `&mut [T]` to modify elements. The forms `[]const T` and `[]T` also denote read-only and mutable slices. The [borrow rules](/docs/reference/ownership) keep views tied to their backing storage.

A string literal defaults to `str`, a read-only byte view. `.len` and indices count bytes. Equality compares contents. A slice can split a multibyte character, so choose boundaries carefully when processing text.

```silk
fn main() -> i32 {
  const name = "Silk"
  return name.len == 4 && name[1..] == "ilk" ? 0 : 1
}
```

## Bounds

A constant index outside a fixed array is a compile error. Runtime checks for other indices and ranges default to on at `-O0` and off in optimized builds. Set `-fbounds-checks` or `-fno-bounds-checks` explicitly to override the default. Raw pointers have no bounds checks. To prove an index stays in range, see [contracts and verification](/docs/reference/verification).
