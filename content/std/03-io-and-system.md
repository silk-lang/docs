# I/O and system APIs

For a line of terminal output, call `io.println(text)` from `std.io`. To handle failures or replace the destination in tests, use an effect that requires `Io`. To work with a stream supplied by the caller, take a `Reader` or `Writer`.

## Streams and files

| Need | API |
| --- | --- |
| Write a complete byte slice | `std.io.writeAll(fd, data)` uses the `Io` service. `std.io.writer.writeAll(writer, data)` takes a writer. |
| Read one byte | `BufferedReader.readByte()` returns an optional byte or an error. An empty option means EOF. |
| Copy between streams | `std.io.buffered.transfer` takes a reader, writer, scratch space, and byte limit. Flush the writer explicitly. |
| Read a whole file | `std.fs.readFile(a, path)` returns an owned `ByteBuf` or `FsError`. |
| Read at an offset | `std.fs.reading.File.open` opens a regular file. `readAt(offset, buffer)` leaves the shared file position alone. |
| Publish a file | `std.fs.writeFileAtomic` writes a temporary sibling and renames it into place. `writeFileAtomicParts` accepts several pieces. |
| Scan a directory | `std.fs.glob.scan` returns owned relative paths. See [Find and read files](/docs/guides/files-and-directories). |

A failed write may already have sent a prefix. Buffering also means that dropping a writer can lose pending bytes. Flush before waiting for a reply. For tests, [replace the provider](/docs/guides/testing-with-providers) to check partial transfers.

## Paths and processes

`std.path.parent`, `fileName`, `stem`, and `extension` borrow parts of a path. `join` and `normalize` create owned buffers. Use `canonicalize` when the operation should consult the filesystem. Normalizing a path alone cannot enforce directory confinement.

`std.env` provides `get`, `listVars`, `cwd`, and `currentExe`. Pass an argument slice and optional working directory to `std.proc.run`. Use `runCapture` for output or `Child.spawnPiped` for a live child. Check process status separately from errors starting the command.

## Logging, clocks, and random data

- `std.log` provides an ambient `Logger` interface. `StderrLogger` writes diagnostics, while `MemoryLogger` retains records for assertions.
- `std.time.Instant.now()` gives a monotonic mark for elapsed time. `unixNowSecs` and `unixNowNs` read wall time. `std.time.civil` handles RFC 3339, and `std.time.zone` handles time zones.
- `std.random.fillBytes` fills caller storage from OS entropy and can fail. Use `std.random.seeded` for reproducible simulations. Keep seeded output out of secrets and keys.

Low-level modules such as `std.os.fs` and `std.os.signal_watch` depend on the host. Check availability for your target before using them in portable code.
