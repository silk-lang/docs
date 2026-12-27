# Count and format text

A `str` borrows bytes. Its `len` counts bytes, so advancing one position can land in the middle of a UTF-8 character. Use `std.text.utf8` to read Unicode scalar values and `std.text.segmentation` to find grapheme boundaries for editing or selection.

## Count Unicode scalars

This program measures the same word two ways. `utf8.next` updates the byte offset on each successful read. It returns `.Ok(.None)` at the end and `.Err` for invalid input.

```silk
import std.collections { ByteBuf }
import std.fmt
import std.io
import std.mem.system { SystemAllocator }
import std.text.utf8

struct Size {
  pub bytes: usize,
  pub scalars: usize,
}

fn main() -> i32 {
  var text: str = "café"
  var pos: usize = 0
  var size: Size = { .bytes = text.len, .scalars = 0 }
  while (true) {
    match utf8.next(text, &mut pos) {
      .Ok(value) => {
        if let .None = value { break }
        size.scalars += 1
      },
      .Err(_) => { return 1 },
    }
  }

  var system = SystemAllocator.new()
  var line = ByteBuf.new(system.allocRef())
  match fmt.formatToBuf(&mut line, "{bytes} bytes, {scalars} scalars", &size) {
    .Ok(_) => { io.println(line.asStr()) },
    .Err(_) => { return 2 },
  }
  return 0
}
```

```text
5 bytes, 4 scalars
```

## Choose what to count

The final `é` takes two bytes. A visually identical spelling can use `e` followed by a combining accent. Those two scalars form one grapheme. For a cursor that moves by one grapheme, call `segmentation.nextGrapheme(text, start)` at a valid boundary and use the returned byte offset.

`fmt.formatToBuf` uses the public field names of `Size` in the template. `line.asStr()` borrows the formatted bytes. Keep `line` alive while using that view. See [Text and data formats](/docs/std/text-and-data) for other ways to write output.
