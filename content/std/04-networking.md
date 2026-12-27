# Networking

Use `std.net` for TCP and UDP. Use `std.http` for a complete HTTP/1.x exchange, or `std.http.https` for a verified HTTPS request. The native socket APIs target 64-bit Linux and macOS.

## Addresses and sockets

`IpAddress.parse` takes a bare IP address. `Endpoint.parse` takes an address and a port, such as `"127.0.0.1:8080"` or `"[::1]:8080"`. `resolve(host, port, endpoints[..])` fills caller storage and returns a count. Numeric literals bypass DNS. Hostnames use the blocking system resolver.

| Task | API |
| --- | --- |
| Connect with a time limit | `TcpStream.connectTimeoutMs(endpoint, timeoutMs)` |
| Bind a listener on a free loopback port | `TcpListener.bind(Endpoint.loopback(0), backlog)`, then `listener.localAddress()` |
| Accept with a time limit | `listener.acceptTimeoutMs(timeoutMs)` returns `.Ok(.None)` on timeout. |
| Transfer a complete buffer | `stream.readExact` and `stream.writeAll` can time out after partial progress. |
| Poll for progress | `stream.tryRead` and `stream.tryWrite` return an empty option when the descriptor needs to wait. |
| Receive a datagram | `UdpSocket.receiveFrom` returns its source and length. A short buffer consumes the datagram and reports `Truncated`. |

Timeouts are in milliseconds. Zero polls and a negative value waits indefinitely. Dropping the owner closes the socket. `shutdownWrite` leaves the read side available.

## HTTP clients

- `http.get(a, address)` returns a `Result<Message, HttpError>`. Check `message.head()` for status and headers, and `message.body()` for bytes. A redirect or error status is still a response. See [Read an HTTP response](/docs/guides/http).
- `http.request` takes a method, URL, headers, body, and options. The defaults limit the transfer body to 16 MiB and allow 10 seconds per connection attempt or socket I/O call. DNS can block separately.
- `std.http.content` handles content coding. Set a separate output limit for decompressed bytes.
- `std.http.pool.plain` and `std.http.https.pool` reuse idle connections. `getFollowing(address, maxRedirects)` follows same-origin GET redirects within a limit. Use `std.http.multi` or `std.http.multi_https` for several requests in flight.
- `std.http.http2.Session` manages streams over an existing transport. For HTTPS, negotiate `h2` with ALPN first.

`std.uri` handles URI syntax and `std.uri.percent` handles escaping. Convert a Unicode URL to ASCII explicitly with `std.url.international.toAscii` before making a request.

## Servers and WebSockets

`std.http.serve.Server.bind` creates a listener. Pass a `Handler` and a `Stop` to `run`, or a `SocketHandler` to `runSockets` for WebSocket upgrades. `std.http.serve_tls` adds HTTPS. On the client, `std.http.websocket_client` and `std.http.websocket_https` manage buffered sessions. Keep the input buffer from the opening exchange because it may already hold frame bytes.

## TLS and cryptography

| Use | Import | OpenSSL 3 link flags |
| --- | --- | --- |
| Verified TLS or HTTPS client | `std.tls` or `std.http.https` | `-lcrypto` |
| TLS or HTTPS server | `std.tls.server` or `std.http.serve_tls` | `-lssl -lcrypto` |
| Authenticated encryption, signatures, or key agreement | `std.crypto.openssl` | `-lcrypto` |

`Client.connect(socket, host)` consumes a connected TCP stream and verifies the peer against the host and the configured trust store. The default trust paths respect `SSL_CERT_FILE` and `SSL_CERT_DIR`. Read the [TLS guide](https://github.com/silk-lang/silk/tree/main/stdlib/tls) before configuring a private CA or a client certificate.

For hashes, HMAC, and key derivation without OpenSSL, import `std.crypto.digest`, `std.crypto.hmac`, `std.crypto.hkdf`, or `std.crypto.pbkdf2`.
