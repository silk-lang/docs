# Text and data formats

A `str` is a borrowed view. Offsets count bytes from zero and the end of a slice is exclusive. Use `std.text.utf8.isValid` when bytes from a file or network must be valid UTF-8.

## Search, measure, and format

| Module | Operations |
| --- | --- |
| `std.text` | `findByte`, `findStr`, `startsWith`, `endsWith`, `trimAscii`, `parseI64`, `parseU64` |
| `std.text.utf8` | `invalidOffset` finds the first encoding error. `next` reads a scalar and advances a byte offset. `append` writes one scalar to a `ByteBuf`. |
| `std.text.segmentation` | `nextGrapheme` steps over one cluster. `graphemes`, `words`, and `sentences` collect boundaries. |
| `std.text.glob` and `std.text.regex` | Match path patterns or regular expressions. |
| `std.fmt` | `writeTemplate` writes named fields to a `Writer`. `formatToBuf` appends to a `ByteBuf`. |

Use [Count and format text](/docs/guides/text-and-formatting) for a complete formatting example. For document layout, see `std.text.bidi`, `std.text.line_break`, and `std.text.script_itemization`.

## Documents and schemas

- `std.json.JsonDoc.parse(a, input)` builds an owned tree. Iterate with `doc.entries(id)` or look up a path with `std.json.pointer.resolve`. A node ID belongs to that document. `doc.asNumber(id)` retains the number's original decimal spelling.
- `std.schema` defines rules for Silk values. `Schema.validate` returns `.Ok(true)` or the first validation error. `std.schema.json` can apply the same rules when reading and writing typed records. See [Validate data with schemas](/docs/guides/schemas).
- `std.json.schema.Schema` checks a dynamic document against a JSON Schema. A validation result of `.Ok(false)` means the document failed a rule. `.Err` indicates a problem such as an unsupported keyword or allocation failure.
- `std.toml.parse` returns a `TomlDoc`. `std.toml.decode<T>` produces a typed value. See [Convert TOML to JSON](/docs/guides/json-and-toml).
- `std.yaml`, `std.xml`, `std.msgpack`, and `std.markdown` provide separate document parsers. Check the [format guides](https://github.com/silk-lang/silk/tree/main/stdlib) for the supported syntax. Typed adapters include `std.schema.yaml` and `std.schema.msgpack`.

## Binary codecs

`std.encoding.base64` supports the standard and URL alphabets. `.Standard` and `.Url` include padding. `.RawStandard` and `.RawUrl` omit it. Use `encodedLength` or `decodedLength` to size an output buffer.

```silk
import std.encoding.base64
import std.io

fn main() -> i32 {
  var output: [16]u8 = {}
  var n = match base64.encode("Silk", output[..], .Standard) {
    .Ok(count) => count,
    .Err(_) => { return 1 },
  }
  io.println(output[..n])
  return 0
}
```

This prints `U2lsaw==`. For other encodings, import `std.encoding.hex`, `std.encoding.endian`, `std.encoding.uuid`, `std.encoding.pem`, or `std.encoding.protobuf`.

## Compression and archives

`std.compress` includes DEFLATE, gzip, and zlib support. Use `std.compress.zstd`, `std.compress.brotli`, `std.compress.xz`, and `std.compress.lzma` for their respective formats. Use `std.compress.tar` or `std.compress.zip` for archive entries.

Choose a maximum output size before decoding. Keep input and output separate. Use only the returned prefix on success and discard partial output after an error. The inflate functions report failure as `.None`.
