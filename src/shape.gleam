//// The drawing Path types produced by the evaluator and rendered by the
//// animator.
////
//// The canvas maps a 1000-wide box centred on the origin onto its full size, and
//// x, y, and thickness are all in those units.

/// A point in world coordinates.
pub type Point {
  Point(x: Float, y: Float)
}

/// A procedural color expressed in RGB or HSL channels.
pub type Color {
  Rgb(r: Int, g: Int, b: Int)
  Hsl(h: Int, s: Int, l: Int)
}

pub type Shape {
  Line(start: Point, end: Point)
  Circle(center: Point, radius: Float)
  Arc(center: Point, radius: Float, start_angle: Float, end_angle: Float)
  Bezier(p0: Point, p1: Point, p2: Point, p3: Point)
  Polyline(points: List(Point))
  Polygon(points: List(Point))
  Colored(shape: Shape, color: Color)
  Glowing(shape: Shape, color: Color, blur: Float)
  Filled(shape: Shape, color: Color)
}

pub type Path {
  // start and end are the times (in tenths of a second) between which the path is
  // drawn: the reveal runs linearly from nothing at start to the complete shape at
  // end. A path with end <= start appears complete the moment it starts.
  Path(shape: Shape, start: Float, end: Float, thickness: Float)
}
