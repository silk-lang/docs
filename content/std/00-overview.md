# Standard library

Import the module that owns an operation, or select specific names in braces. For example, `std.text` provides `trimAscii`, while `std.collections` exports the growable byte buffer `ByteBuf`.

```silk
import std.collections { ByteBuf }
import std.io
import std.mem.system { SystemAllocator }
import std.text

fn main() -> i32 {
  var system = SystemAllocator.new()
  var message = ByteBuf.new(system.allocRef())
  if let .Err(_) = message.pushStr("Hello, ") { return 1 }
  if let .Err(_) = message.pushStr(text.trimAscii("  Silk  ")) { return 1 }
  io.println(message.asStr())
  return 0
}
```

## Find a module

| Task | Reference |
| --- | --- |
| Allocate a buffer, sort a slice, look up a key | [Memory and collections](/docs/std/memory-and-collections) |
| Work with Unicode, format text, parse documents, encode or compress bytes | [Text and data formats](/docs/std/text-and-data) |
| Read a file, write a log, run a process, measure time | [I/O and system APIs](/docs/std/io-and-system) |
| Resolve a host, open a socket, send HTTP, use TLS | [Networking](/docs/std/networking) |
| Provide a service, run fibers, coordinate threads | [Effects and runtime](/docs/std/effects-and-runtime) |
| Work with numbers, vectors, colors, and transforms | [Numbers and graphics](/docs/std/numbers-and-graphics) |
| Build a CLI, test, benchmark, trace, or call a Wasm guest | [Development tools](/docs/std/development-tools) |

## Read a signature

- `str` and `&[u8]` borrow storage. Keep the owner alive and unchanged while using a view.
- `Option<T>` represents a value or its absence. `Result<T, E>` carries a value or a reason for failure. For a fallible iterator, `.Ok(.None)` means the input ended successfully.
- Owned collections take an allocator reference and free storage on drop. Create the allocator before its collections.
- A function that writes to a caller's buffer often returns a byte count. Read only that prefix.

## Look up a declaration

In an editor running `silk lsp`, type `import std.` for module completion. Hover over a name for its signature or jump to its definition. In the [library source](https://github.com/silk-lang/silk/tree/main/stdlib), `std.text.utf8` maps to `text/utf8.silk` and `std.collections` maps to `collections/mod.silk`. Use the library shipped with your compiler for the exact API of your build.
