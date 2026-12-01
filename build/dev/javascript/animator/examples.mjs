//# sourceMappingURL=examples.mjs.map
import { List$Empty$const as $List$Empty$const, prepend as listPrepend } from "./gleam.mjs";

export const all = /* @__PURE__ */ listPrepend(
  [
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {\n  fan(30, Point(-200, -200))\n}\n\nfn fan(n: Int, start: Point) -> List(Path) {\n  case n > 0 {\n    True -> [Path(Line(start, Point(n * 10, 200)), 0, 30, 3), ..fan(n - 1, start)]\n    False -> []\n  }\n}\n",
  ],
  listPrepend(
    [
      "square_spiral",
      "fn draw(shape_slider: Int) -> List(Path) {\n  let turns = 20 + shape_slider / 4\n  spiral(Point(0, 0), Point(1, 0), 0, turns)\n}\n\nfn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {\n  case i == n {\n    True -> []\n    False -> {\n      let len = { i / 2 + 1 } * 24\n      let q = Point(p.x + d.x * len, p.y + d.y * len)\n      [\n        Path(Line(p, q), i * 3, i * 3 + 3, 3),\n        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)\n      ]\n    }\n  }\n}\n",
    ],
    listPrepend(
      [
        "string_art",
        "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 8 + shape_slider / 10\n  list.flatten([\n    quadrant(1, 1, n, 0),\n    quadrant(-1, 1, n, n + 1),\n    quadrant(-1, -1, n, { n + 1 } * 2),\n    quadrant(1, -1, n, { n + 1 } * 3),\n  ])\n}\n\nfn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {\n  strings(0, sx, sy, n, base)\n}\n\nfn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {\n  case i > n {\n    True -> []\n    False -> {\n      let a = Point(sx * 420 * i / n, 0)\n      let b = Point(0, sy * 420 * { n - i } / n)\n      let t = { base + i } * 2\n      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]\n    }\n  }\n}\n",
      ],
      listPrepend(
        [
          "tree",
          "fn draw(shape_slider: Int) -> List(Path) {\n  let depth = 4 + shape_slider / 20\n  branch(Point(0, 420), Point(0, -220), 0, depth)\n}\n\nfn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {\n  case level == depth {\n    True -> []\n    False -> {\n      let q = Point(p.x + d.x, p.y + d.y)\n      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)\n      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)\n      [\n        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),\n        ..list.append(\n          branch(q, left, level + 1, depth),\n          branch(q, right, level + 1, depth),\n        )\n      ]\n    }\n  }\n}\n",
        ],
        listPrepend(
          [
            "neon_mandala",
            "fn draw(shape_slider: Int) -> List(Path) {\n  let petals = 8 + shape_slider / 8\n  let rings =\n    list.range(0, 4)\n    |> list.map(fn(r) {\n      let radius = 85 + r * 85\n      let hue = { r * 55 + shape_slider * 2 } % 360\n      Path(\n        Glowing(Circle(Point(0, 0), radius), Hsl(hue, 90, 62), 18),\n        r * 4,\n        r * 4 + 14,\n        2,\n      )\n    })\n  let arcs =\n    list.range(0, petals)\n    |> list.map(fn(i) {\n      let angle = i * 360 / petals\n      let p = Point(cos(angle, 220), sin(angle, 220))\n      let hue = { i * 360 / petals + shape_slider * 3 } % 360\n      Path(\n        Filled(\n          Glowing(Arc(p, 110, angle - 70, angle + 70), Hsl(hue, 95, 65), 14),\n          Hsl(hue, 95, 65),\n        ),\n        10 + i,\n        24 + i,\n        3,\n      )\n    })\n  let core = [\n    Path(\n      Filled(Glowing(Circle(Point(0, 0), 48), Hsl(195, 100, 72), 24), Hsl(195, 100, 72)),\n      0,\n      10,\n      3,\n    ),\n  ]\n  list.flatten([core, rings, arcs])\n}\n",
          ],
          listPrepend(
            [
              "bezier_aurora",
              "fn draw(shape_slider: Int) -> List(Path) {\n  let count = 18 + shape_slider / 5\n  list.range(0, count)\n  |> list.map(fn(i) {\n    let shift = i * 16 - count * 8\n    let wave = sin(i * 22 + shape_slider * 3, 180)\n    let p0 = Point(-440, shift / 2 + 120)\n    let p1 = Point(-160, -280 + wave)\n    let p2 = Point(160, 280 - wave)\n    let p3 = Point(440, 0 - shift / 2 - 120)\n    let hue = { 165 + i * 8 + shape_slider * 2 } % 360\n    Path(\n      Glowing(Bezier(p0, p1, p2, p3), Hsl(hue, 92, 62), 16),\n      i * 2,\n      i * 2 + 22,\n      3,\n    )\n  })\n}\n",
            ],
            listPrepend(
              [
                "spirograph",
                "fn draw(shape_slider: Int) -> List(Path) {\n  let steps = 120\n  let big_r = 240\n  let small_r = 65 + shape_slider / 2\n  let pen = 135\n  let pts =\n    list.range(0, steps + 1)\n    |> list.map(fn(i) {\n      let t = i * 6\n      let diff = big_r - small_r\n      let ratio = t * diff / small_r\n      let x = cos(t, diff) + cos(ratio, pen)\n      let y = sin(t, diff) - sin(ratio, pen)\n      Point(x, y)\n    })\n  let outer_star =\n    list.range(0, 12)\n    |> list.map(fn(k) {\n      let a = k * 30\n      let rad = case k % 2 == 0 {\n        True -> 430\n        False -> 360\n      }\n      Point(cos(a, rad), sin(a, rad))\n    })\n  [\n    Path(\n      Filled(Polygon(outer_star), Hsl({ 220 + shape_slider } % 360, 80, 58)),\n      0,\n      18,\n      2,\n    ),\n    Path(\n      Glowing(Polyline(pts), Hsl({ 320 + shape_slider * 2 } % 360, 95, 65), 18),\n      10,\n      55,\n      3,\n    ),\n  ]\n}\n",
              ],
              $List$Empty$const,
            ),
          ),
        ),
      ),
    ),
  ),
);
