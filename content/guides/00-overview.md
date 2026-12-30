# Guides

Each guide solves one small task. For a complete program, save the code as `main.silk` and run it from a terminal.

```sh
silk -o demo main.silk
./demo
```

## Work with data

- [Count and format text](/docs/guides/text-and-formatting) measures UTF-8 and prints named fields.
- [Sort and search a collection](/docs/guides/collections) uses a growable vector and borrowed slices.
- [Find and read files](/docs/guides/files-and-directories) selects Markdown files from a directory.
- [Convert TOML to JSON](/docs/guides/json-and-toml) uses a struct as the common format.
- [Validate data with schemas](/docs/guides/schemas) checks service settings, maps JSON keys and converts text to an enum.

## Work with effects and I/O

- [Effects in Silk](/docs/guides/effects-in-silk) builds a checkout quote with retries and a fallback price.
- [Test I/O with a provider](/docs/guides/testing-with-providers) simulates short writes and errors.
- [Schedule two reminders](/docs/guides/concurrent-io) runs two fibers with a virtual clock.
- [Read an HTTP response](/docs/guides/http) checks a status and a header, then shows how to send a request.

Looking for a module? Browse the [standard library](/docs/std/overview).
