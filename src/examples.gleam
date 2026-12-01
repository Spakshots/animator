//// The drawings that a browser with no saved library starts with: each one's
//// name and source.

pub const all = [
  #(
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {
  fan(30, Point(-200, -200))
}

fn fan(n: Int, start: Point) -> List(Path) {
  case n > 0 {
    True -> [Path(Line(start, Point(n * 10, 200)), 0, 30, 3), ..fan(n - 1, start)]
    False -> []
  }
}
",
  ),
  #(
    "square_spiral",
    "fn draw(shape_slider: Int) -> List(Path) {
  let turns = 20 + shape_slider / 4
  spiral(Point(0, 0), Point(1, 0), 0, turns)
}

fn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let len = { i / 2 + 1 } * 24
      let q = Point(p.x + d.x * len, p.y + d.y * len)
      [
        Path(Line(p, q), i * 3, i * 3 + 3, 3),
        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)
      ]
    }
  }
}
",
  ),
  #(
    "string_art",
    "fn draw(shape_slider: Int) -> List(Path) {
  let n = 8 + shape_slider / 10
  list.flatten([
    quadrant(1, 1, n, 0),
    quadrant(-1, 1, n, n + 1),
    quadrant(-1, -1, n, { n + 1 } * 2),
    quadrant(1, -1, n, { n + 1 } * 3),
  ])
}

fn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  strings(0, sx, sy, n, base)
}

fn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  case i > n {
    True -> []
    False -> {
      let a = Point(sx * 420 * i / n, 0)
      let b = Point(0, sy * 420 * { n - i } / n)
      let t = { base + i } * 2
      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]
    }
  }
}
",
  ),
  #(
    "tree",
    "fn draw(shape_slider: Int) -> List(Path) {
  let depth = 4 + shape_slider / 20
  branch(Point(0, 420), Point(0, -220), 0, depth)
}

fn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {
  case level == depth {
    True -> []
    False -> {
      let q = Point(p.x + d.x, p.y + d.y)
      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)
      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)
      [
        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),
        ..list.append(
          branch(q, left, level + 1, depth),
          branch(q, right, level + 1, depth),
        )
      ]
    }
  }
}
",
  ),
  #(
    "neon_mandala",
    "fn draw(shape_slider: Int) -> List(Path) {
  let petals = 8 + shape_slider / 8
  let rings =
    list.range(0, 4)
    |> list.map(fn(r) {
      let radius = 85 + r * 85
      let hue = { r * 55 + shape_slider * 2 } % 360
      Path(
        Glowing(Circle(Point(0, 0), radius), Hsl(hue, 90, 62), 18),
        r * 4,
        r * 4 + 14,
        2,
      )
    })
  let arcs =
    list.range(0, petals)
    |> list.map(fn(i) {
      let angle = i * 360 / petals
      let p = Point(cos(angle, 220), sin(angle, 220))
      let hue = { i * 360 / petals + shape_slider * 3 } % 360
      Path(
        Filled(
          Glowing(Arc(p, 110, angle - 70, angle + 70), Hsl(hue, 95, 65), 14),
          Hsl(hue, 95, 65),
        ),
        10 + i,
        24 + i,
        3,
      )
    })
  let core = [
    Path(
      Filled(Glowing(Circle(Point(0, 0), 48), Hsl(195, 100, 72), 24), Hsl(195, 100, 72)),
      0,
      10,
      3,
    ),
  ]
  list.flatten([core, rings, arcs])
}
",
  ),
  #(
    "bezier_aurora",
    "fn draw(shape_slider: Int) -> List(Path) {
  let count = 18 + shape_slider / 5
  list.range(0, count)
  |> list.map(fn(i) {
    let shift = i * 16 - count * 8
    let wave = sin(i * 22 + shape_slider * 3, 180)
    let p0 = Point(-440, shift / 2 + 120)
    let p1 = Point(-160, -280 + wave)
    let p2 = Point(160, 280 - wave)
    let p3 = Point(440, 0 - shift / 2 - 120)
    let hue = { 165 + i * 8 + shape_slider * 2 } % 360
    Path(
      Glowing(Bezier(p0, p1, p2, p3), Hsl(hue, 92, 62), 16),
      i * 2,
      i * 2 + 22,
      3,
    )
  })
}
",
  ),
  #(
    "spirograph",
    "fn draw(shape_slider: Int) -> List(Path) {
  let steps = 120
  let big_r = 240
  let small_r = 65 + shape_slider / 2
  let pen = 135
  let pts =
    list.range(0, steps + 1)
    |> list.map(fn(i) {
      let t = i * 6
      let diff = big_r - small_r
      let ratio = t * diff / small_r
      let x = cos(t, diff) + cos(ratio, pen)
      let y = sin(t, diff) - sin(ratio, pen)
      Point(x, y)
    })
  let outer_star =
    list.range(0, 12)
    |> list.map(fn(k) {
      let a = k * 30
      let rad = case k % 2 == 0 {
        True -> 430
        False -> 360
      }
      Point(cos(a, rad), sin(a, rad))
    })
  [
    Path(
      Filled(Polygon(outer_star), Hsl({ 220 + shape_slider } % 360, 80, 58)),
      0,
      18,
      2,
    ),
    Path(
      Glowing(Polyline(pts), Hsl({ 320 + shape_slider * 2 } % 360, 95, 65), 18),
      10,
      55,
      3,
    ),
  ]
}
",
  ),
]
