# Find and read files

Use `std.fs.glob` to find paths relative to a directory and `std.fs.readFile` to load a whole file. This example lists the nonempty, valid UTF-8 Markdown files in the working directory.

```silk
import std.fs
import std.fs.glob
import std.io
import std.mem.system { SystemAllocator }
import std.text.utf8

fn main() -> i32 {
  var system = SystemAllocator.new()
  var a = system.allocRef()
  var files = match glob.scan(a, ".", "*.md", glob.Options.defaults()) {
    .Ok(found) => found,
    .Err(_) => { return 1 },
  }
  var paths = files.asSlice()
  for (var i: usize = 0; i < paths.len; i++) {
    var path = paths[i].asStr()
    var data = match fs.readFile(a, path) {
      .Ok(bytes) => bytes,
      .Err(_) => { return 2 },
    }
    if (data.len() > 0 && utf8.isValid(data.asStr())) io.println(path)
  }
  return 0
}
```

## Try it in a scratch directory

Save the program as `main.silk` and run these commands in a new directory.

```sh
printf 'Hello\n' > greeting.md
touch empty.md
silk -o list main.silk
./list
```

Only `greeting.md` appears. Each iteration drops the file buffer after checking it. For a large file, use `std.fs.reading.File` and read a bounded range with `readAt`.

## Change the search

Use `"**/*.md"` for a recursive scan. By default the scanner returns regular files in byte order, skips wildcard matches for hidden names, and avoids descending through symbolic links. Use a trusted directory. A file can change between the scan and the read.

See [I/O and system APIs](/docs/std/io-and-system) for writing files and working with paths.
