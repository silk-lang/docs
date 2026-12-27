# Numbers and graphics

Use `std.num` for bit operations and `std.math` for floating-point functions. The geometry and color modules build on those operations to transform coordinates and pixels.

## Numbers and math

| Module | Use |
| --- | --- |
| `std.num` | Count bits with `popcount32` or `popcount64`, rotate bits, swap byte order, or inspect floating-point representations. |
| `std.num.wide_int` | Work with fixed widths up to 2048 bits. |
| `std.math` | Use constants such as `PI` and `TAU` and functions such as `sqrt`, `sin`, `cos`, and `log`. |
| `std.math.portable` | Evaluate math functions at compile time or get consistent results across targets. NaN sign and payload can vary. |

Native math libraries can differ in the last bit. Use `std.math.portable` when a table generated at compile time must agree with a calculation at runtime.

## Transforms

`std.geometry` defines `Point`, `Rect`, and `Transform` with `f64` coordinates. Angles use radians. `multiply(left, right)` applies the right transform first. This example scales the point `(2, 3)` to `(4, 6)` and then shifts it to `(14, 7)`.

```silk
import std.geometry as g
import std.io

fn main() -> i32 {
  var transform = g.multiply(g.translate(10.0, 1.0), g.scale(2.0, 2.0))
  var point = g.mapPoint(transform, g.point(2.0, 3.0))
  if (point.x != 14.0 || point.y != 7.0) return 1
  io.println("point mapped")
  return 0
}
```

## Color

`std.color.Color` stores a color space, three coordinates, and alpha. `Color.fromHex` accepts `0xRRGGBB`, and `Color.fromHexAlpha` accepts `0xRRGGBBAA`. Use `Color.parseHex` for text and check the returned option.

`color.to(space)` converts coordinates without clipping. Values can fall outside the target gamut. Use `Rgba` for straight alpha, `PremultipliedRgba` when the color components already include alpha, and `std.color.packed` for packed pixel operations.

## Vectors

`std.simd` exports `Vector`, `Mask`, and `U8x16`. `U8x16.load(data, offset)` returns an option, so handle a short final block separately. Use `lanesEqual` for a comparison mask and `select` to choose values by lane. `std.simd.cpu` reports processor features. The instructions emitted for portable vector code depend on the backend and target.
