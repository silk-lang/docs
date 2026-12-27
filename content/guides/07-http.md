# Read an HTTP response

Start with a fixed response so you can try status codes and headers without a running server. Then use the same header lookup with a live request.

## Inspect a response head

```silk
import std.http
import std.io

fn main() -> i32 {
  var raw: str = "HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: 2\r\n\r\nok"
  var head = match http.parseResponse(raw) {
    .Ok(value) => value,
    .Err(_) => { return 1 },
  }
  if (head.status != 200) return 2
  match head.header("content-type") {
    .Some(value) => { io.println(value) },
    .None => { return 3 },
  }
  return 0
}
```

The program prints `text/plain`. Header names are case insensitive. `header` returns the first matching value. To see repeated fields, call `head.headers()` and iterate with `next()`. The parsed head borrows the input.

## Make a request

For a plaintext HTTP URL, call `http.get` with an allocator and the address. This function returns the status even for a redirect or a server error. A failed connection or malformed response takes the error path.

```silk fragment
import std.http
import std.mem.allocator { AllocRef }

fn status(a: AllocRef, address: str) -> Result<u16, http.HttpError> {
  var response = try http.get(a, address)
  var head = try response.head()
  return .Ok(head.status)
}
```

`response` owns the message. Use `response.body()` for the bytes after transfer framing, and keep the owner alive while reading the body or head. Compressed content needs a separate decoding step.

## Use HTTPS

Import `std.http.https` and call `https.get` for an HTTPS URL. Link OpenSSL 3's libcrypto with `silk -lcrypto -o client main.silk`. Check the trust store on the machine running the program. See [Networking](/docs/std/networking) for limits, redirect policy, connection reuse, and servers.
