# Compile-time evaluation

Use a file-level `const` for a value the compiler must know. A `const fn` can compute such a value from constant inputs. It can also run with runtime inputs.

## Compute and check a size

```silk
const fn bytesFor(words: usize) -> usize {
  return words * Type.sizeOf<u32>()
}

const BUFFER_SIZE = bytesFor(8)
static assert(BUFFER_SIZE == 32)

fn main() -> i32 {
  var buffer: [BUFFER_SIZE]u8 = {}
  return buffer[31] == 0 ? 0 : 1
}
```

`static assert` rejects a false condition at compile time. For a multi-step calculation, `static { ... }` evaluates a block at compile time. Compile-time builders such as `StaticVec<T>` and `StaticStr` must stay inside that evaluation.

## Select a branch

```silk
import std.io

fn main() {
  static if (Build.cfg("verbose")) {
    io.println("verbose mode")
  } else {
    io.println("normal mode")
  }
}
```

Save the program as `main.silk`. The first run prints `normal mode` and the second prints `verbose mode`.

```sh
silk -o demo main.silk
./demo
silk --cfg verbose -o demo main.silk
./demo
```

Only the selected branch is compiled. You can also use `static if` around declarations, fields and methods. For platform decisions, query `Target.os`, `Target.arch`, `Target.ptrSize` or `Target.isLittleEndian`. Use `Build.optLevel` and `Build.debugInfo` for build settings.

## Generate work from fields

A `static for` can generate a separate operation for each visible field or enum variant. The compiler chooses the fields. The generated code can still read runtime data.

```silk
struct Report { pub passed: u32, pub skipped: u32, pub name: str }

fn count(report: &Report) -> u32 {
  var total = 0u32
  static for (field in Type.fields<Report>()) {
    static if (field.isInt) {
      total += Type.field(report, field)
    }
  }
  return total
}

fn main() -> i32 {
  var report: Report = { 40, 2, "checks" }
  return count(&report) == 42 ? 0 : 1
}
```

The two integer fields contribute to `total`. No addition is generated for `name`. Use `Type.variants<E>()` to iterate over an enum's alternatives. See the [schema example](https://github.com/silk-lang/silk/tree/main/examples/json_schema) for a larger use of reflection.
