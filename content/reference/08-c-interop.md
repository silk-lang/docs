# C interop

Use `import c` in the import block of a Silk file. Angle brackets select a system header and quotes can name a header beside your source. Keep C preprocessor directives such as `#include` in C files and headers.

## Call a C function

```silk
import c <stdlib.h> as libc

fn main() -> i32 {
  const value = unsafe { libc.abs(-42) }
  return value == 42 ? 0 : 1
}
```

The header makes declarations available under `libc`. You can also select a name directly with `import c <stdlib.h> { abs }`. Imported C functions require an unsafe context. Check each function's preconditions before the call. For instance, the absolute value of the most negative C `int` cannot fit in an `int`.

Silk imports C structs, unions, enums, typedefs and constant object-like macros. For a function with a known signature you can write an `extern fn` declaration directly. In either case the linker needs the implementation.

## Call in both directions

Create the following files together. The Silk entry calls `adjust` in C. That function calls back into Silk to double the input and then adds two.

In `offsets.h`, declare the C entry.

```c
#define OFFSET 2
int adjust(int n);
```

In `main.silk`, import the header and export the callback.

```silk fragment
import c "offsets.h" as offsets

pub unsafe export fn silk_twice(n: i32) -> i32 {
  return n * 2
}

fn main() -> i32 {
  const answer = unsafe { offsets.adjust(20) }
  return answer == 42 ? 0 : 1
}
```

In `offsets.c`, include the header that Silk will generate.

```c
#include "offsets.h"
#include "silk_exports.h"

int adjust(int n) {
  return silk_twice(n) + OFFSET;
}
```

Generate the header before compiling the C source, then link both files.

```sh
silk -fsyntax-only --emit-header silk_exports.h main.silk
silk -o demo main.silk offsets.c
./demo
```

`pub` controls visibility to Silk modules. `unsafe export fn` puts a symbol under its exact name in the linked program. Choose a unique name. Exported functions must be ordinary, non-generic functions with C-compatible signatures.

## Pointers and ownership

A raw pointer such as `*u8` or `*const u8` has no checked lifetime. Dereferencing one requires `unsafe`. Before a call, establish the buffer size, mutability, who frees it and whether the callee keeps the pointer. A `str` carries a length and can contain zero bytes. A C API expecting a terminated string needs a suitable buffer.

Keep unsafe code close to the operation that needs it. [Borrowed references](/docs/reference/ownership) still require valid storage and exclusive access for `&mut` across the call.
