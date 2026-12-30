# Validate data with schemas

A service reads its port from a JSON key called `listen`. The port must be between 1024 and 65535, and the service can retry at most five times. Define those rules once and use them when you read JSON, change the settings in memory and write them back.

Use the [latest development build](/docs/get-started/install). Save the first block as `settings.silk` and append each following Silk block to the same file.

## Define the field rules

Start with the struct your program uses. Each key in `Schema.Struct<Settings>` names a field of that struct. Use `|>` to add rules to a field. The compiler checks the field names and combines the rules when it builds the schema constant.

```silk test-part
import std.schema as Schema
import std.schema.json as Json
test import std.testing {
  expectEqual, expectErr, expectNone, expectOk, expectSome, expectStrEqual, expectTrue,
}

struct Settings {
  pub port: u64,
  pub retries: Option<u64>,
  pub enabled: bool,
}

const PortSchema = Schema.Int |> Schema.between(1, 65535)

const SettingsSchema = Schema.Struct<Settings>({
  .port = PortSchema |> Schema.atLeast(1024) |> Schema.fromKey("listen"),
  .retries = Schema.Int |> Schema.atMost(5),
})
```

The bounds are inclusive. Adding `atLeast(1024)` tightens the range for this service. You can still reuse `PortSchema` elsewhere for port 443.

The rule on `retries` applies to the number inside `.Some`. A missing value passes as `.None`. Add `|> Schema.required()` to reject it. Leave `enabled` out of the schema and the JSON codec still reads and writes it under its own name.

## Read and write JSON

`fromKey("listen")` works in both directions. Decode the settings, inspect the Silk fields and encode the result into a buffer.

```silk test-part
test "read listen as port and write it back" {
  var input: str = "{\"listen\":8443,\"enabled\":true}"
  var settings: Settings = {}
  _ = expectOk(Json.decodeWithSchema(SettingsSchema, input, &mut settings))
  expectEqual(settings.port, 8443u64)
  expectNone(settings.retries)

  var buffer: [128]u8 = {}
  var n = expectOk(Json.encodeWithSchemaInto(SettingsSchema, &settings, buffer[..]))
  expectStrEqual(buffer[..n], "{\"listen\":8443,\"retries\":null,\"enabled\":true}")
}
```

Use the destination only after decoding succeeds. The encoder validates the value again and returns the number of bytes written. Only `buffer[..n]` holds the JSON. The absent retry count becomes `null`.

Run the test now and repeat the command as you add the remaining tests.

```sh
silk test settings.silk -v
```

## Find the failing field

If you already have a `Settings` value, call `Schema.validate` directly. It returns `.Ok(true)` or the first `Schema.ValidationError` in field declaration order. The error names the Silk field, even when JSON uses an alias.

```silk test-part
test "report the lower bound on port" {
  var settings: Settings = { .port = 80, .retries = .None, .enabled = true }
  var err = expectErr(Schema.validate(SettingsSchema, &settings))
  expectTrue(Type.isVariant(&err, .BelowMin))
  var issue = Type.payload(&err, .BelowMin)
  expectStrEqual(issue.field, "port")
  expectEqual(issue.min, 1024i64)

  var input: str = "{\"listen\":80,\"enabled\":true}"
  var failure = expectErr(Json.decodeWithSchema(SettingsSchema, input, &mut settings))
  expectTrue(Type.isVariant(&failure, .ValidationFailed))
  var cause = Type.payload(&failure, .ValidationFailed)
  expectTrue(Type.isVariant(&cause, .BelowMin))
}
```

The JSON functions wrap the same error in `.ValidationFailed(issue)`. Match that case to give the caller a specific correction. Handle malformed JSON separately.

## Add a filter or a check

Suppose port 8080 is reserved and disabled services must omit the retry count. Use `filter` for a yes or no decision with a fixed message. Use `check` when the rule needs to choose which field or message to report.

```silk test-part
const ServiceSchema = SettingsSchema
  |> Schema.filter(|s| s.port != 8080, "Port 8080 is reserved")
  |> Schema.check(|s| {
    if (!s.enabled && Type.isVariant(&s.retries, .Some)) {
      return .Some(Schema.fieldIssue("retries", "Remove retries on disabled services"))
    }
    return .None
  })

test "apply service rules after field validation" {
  var settings: Settings = { .port = 8080, .retries = .Some(2), .enabled = false }
  _ = expectOk(Schema.validate(SettingsSchema, &settings))
  var err = expectErr(Schema.validate(ServiceSchema, &settings))
  expectStrEqual(Type.payload(&err, .Custom).message, "Port 8080 is reserved")

  settings.port = 8443
  err = expectErr(Schema.validate(ServiceSchema, &settings))
  expectStrEqual(Type.payload(&err, .Custom).field, "retries")
}
```

Both callbacks borrow the settings. They run in order after the field rules and stop at the first failure. A check returns `.None` on success. Return `.Some(Schema.issue("..."))` for a general problem or use `Schema.fieldIssue` to name a field.

Pass `ServiceSchema` to the JSON functions to enforce these extra rules there too. For a long list of checks, `Schema.checks` adds them in one pass at compile time.

## Transform a value in both directions

Another source of settings might spell a switch as `"on"` or `"off"`. A schema that converts values in both directions is called a codec. Use `Schema.transform<Input, Output>` to define how to read that text as a Silk enum and how to write the enum back.

```silk test-part
enum Mode { On, Off }

const ModeSchema = Schema.transform<str, Mode>({
  .decode = |s| {
    if (s == "on") return .Ok(.On)
    if (s == "off") return .Ok(.Off)
    return .Err(Schema.issue("Expected on or off"))
  },
  .encode = |mode| .Ok(mode == .On ? "on" : "off"),
})
```

Use `Schema.scalar` to apply a field rule to a standalone value. Chain it with `Schema.compose` when its output type matches the next input type. Here the switch can be absent, but if present it must be on.

```silk test-part
const SwitchSchema = Schema.scalar<str>(Schema.String |> Schema.minLength(1))
  |> Schema.compose(ModeSchema)
  |> Schema.filter(|mode| *mode == .On, "Switch must be on")
  |> Schema.optional()

test "check the mode in both directions" {
  expectNone(expectOk(SwitchSchema.decode(.None)))
  expectEqual(expectSome(expectOk(SwitchSchema.decode(.Some("on")))), Mode.On)
  expectStrEqual(expectSome(expectOk(SwitchSchema.encode(.Some(.On)))), "on")
  _ = expectErr(SwitchSchema.decode(.Some("off")))
  _ = expectErr(SwitchSchema.encode(.Some(.Off)))
}
```

Decoding goes left to right. It checks the text length, parses the enum and tests the mode. Encoding reverses those steps, so the filter rejects `.Off` before it becomes text. The outer `optional()` lets `.None` pass through in either direction.

`Schema.Struct` entries take field rules. If a JSON field changes type, decode the JSON into a struct with a text field first, then call `ModeSchema.decode` on that field. Use `ModeSchema.encode` to get the text back before writing JSON.
