# Convert TOML to JSON

When a configuration has a known shape, decode it into a struct and encode the same fields as JSON. The two codecs use the public field names.

```silk
import std.io
import std.mem.system { SystemAllocator }
import std.schema.json
import std.toml

struct Settings {
  pub retries: u32,
  pub enabled: bool,
}

fn main() -> i32 {
  var system = SystemAllocator.new()
  var input: str = "retries = 3\nenabled = true\n"
  var settings = match toml.decode<Settings>(system.allocRef(), input) {
    .Ok(value) => value,
    .Err(_) => { return 1 },
  }

  var buffer: [128]u8 = {}
  var written = match json.encodeInto(&settings, buffer[..]) {
    .Ok(n) => n,
    .Err(_) => { return 2 },
  }
  io.println(buffer[0..written])
  return 0
}
```

```json
{"retries":3,"enabled":true}
```

## Handle the two failures separately

The first error means decoding failed. Try changing `true` to an invalid TOML token. The second error comes from encoding. Shrink the array to `[8]u8` to see what happens when the JSON cannot fit. Only use the returned prefix on success.

## Choose a document model

Use `std.toml.parse` or `std.json.JsonDoc.parse` for a document whose keys you discover at runtime. A typed conversion preserves the fields you model. It does not preserve comments or whitespace.

To limit `retries` or use a different JSON key for it, see [Validate data with schemas](/docs/guides/schemas). See [Text and data formats](/docs/std/text-and-data) for other formats.
