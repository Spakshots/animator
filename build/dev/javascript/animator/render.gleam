//// Convert each shape into a list of points and styling attributes for canvas.mjs.

import gleam/float
import gleam/int
import gleam/list
import shape.{
  type Color, type Path, type Point, type Shape, Arc, Bezier, Circle, Colored,
  Filled, Glowing, Hsl, Line, Point, Polygon, Polyline, Rgb,
}

/// One path as canvas.mjs setDrawing consumes it (field by field): the
/// polyline, stroke colour/width, and the start and end times (in tenths of a second)
/// between which the reveal runs — so the renderer's clock needs no shape
/// knowledge.
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    start: Float,
    end: Float,
  )
}

/// Extended render path supporting optional neon glow and translucent fill.
pub type CanvasPath {
  CanvasPath(
    points: List(Point),
    thickness: Float,
    color: String,
    glow: Float,
    filled: Bool,
    start: Float,
    end: Float,
  )
}

@external(javascript, "./math_ffi.mjs", "sinDeg")
fn sin_deg(deg: Float) -> Float

@external(javascript, "./math_ffi.mjs", "cosDeg")
fn cos_deg(deg: Float) -> Float

// ── The canvas (canvas.mjs) ───────────────────────────────────────────────────

/// Replace the drawing being animated in the page's
/// `<canvas id="animation-canvas">` element.
@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

/// Replace the drawing using extended CanvasPath values (color, glow, fill).
@external(javascript, "./canvas.mjs", "setStyledDrawing")
pub fn set_styled_drawing(paths: List(CanvasPath)) -> Nil

/// Set the animation's speed, as a multiple of its normal speed: 1.0 is normal and
/// is where it starts, 0.0 pauses, and a negative rate plays it backward.
@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

/// Jump the animation back to its start, where the canvas is empty.
@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

/// Play or pause the animation clock.
@external(javascript, "./canvas.mjs", "setPlaying")
pub fn set_playing(playing: Bool) -> Nil

/// Enable or disable automatic looping when the clock reaches the end (or 0 in reverse).
@external(javascript, "./canvas.mjs", "setLoop")
pub fn set_loop(loop: Bool) -> Nil

/// Show or hide the world-coordinate grid overlay on the canvas.
@external(javascript, "./canvas.mjs", "setGrid")
pub fn set_grid(show: Bool) -> Nil

/// Set the canvas visual theme ("dark", "blueprint", or "light").
@external(javascript, "./canvas.mjs", "setTheme")
pub fn set_theme(theme: String) -> Nil

/// Scrub the animation clock to a specific time in tenths of a second.
@external(javascript, "./canvas.mjs", "seekClock")
pub fn seek_clock(clock: Float) -> Nil

/// Download the current canvas frame as a PNG image.
@external(javascript, "./canvas.mjs", "exportPng")
pub fn export_png(filename: String) -> Nil

/// Download the currently revealed drawing as a scalable SVG file.
@external(javascript, "./canvas.mjs", "exportSvg")
pub fn export_svg(filename: String) -> Nil

// ── Shape sampling & style extraction ─────────────────────────────────────────

pub fn render_path(path: Path, color: String) -> RenderPath {
  let styled = to_canvas_path(path, color)
  RenderPath(
    styled.points,
    styled.thickness,
    styled.color,
    styled.start,
    styled.end,
  )
}

pub fn to_canvas_path(path: Path, default_color: String) -> CanvasPath {
  let #(base_shape, color, glow, filled) =
    extract_style(path.shape, default_color, 0.0, False, False)
  CanvasPath(
    points: sample_shape(base_shape),
    thickness: path.thickness,
    color: color,
    glow: glow,
    filled: filled,
    start: path.start,
    end: path.end,
  )
}

fn extract_style(
  s: Shape,
  color: String,
  glow: Float,
  filled: Bool,
  has_color: Bool,
) -> #(Shape, String, Float, Bool) {
  case s {
    Colored(inner, c) -> {
      let next_color = case has_color {
        True -> color
        False -> color_to_css(c)
      }
      extract_style(inner, next_color, glow, filled, True)
    }
    Glowing(inner, c, blur) -> {
      let next_color = case has_color {
        True -> color
        False -> color_to_css(c)
      }
      let next_glow = float.max(glow, blur)
      extract_style(inner, next_color, next_glow, filled, True)
    }
    Filled(inner, c) -> {
      let next_color = case has_color {
        True -> color
        False -> color_to_css(c)
      }
      extract_style(inner, next_color, glow, True, True)
    }
    _ -> #(s, color, glow, filled)
  }
}

fn color_to_css(c: Color) -> String {
  case c {
    Rgb(r, g, b) ->
      "rgb("
      <> int.to_string(r)
      <> ", "
      <> int.to_string(g)
      <> ", "
      <> int.to_string(b)
      <> ")"
    Hsl(h, s, l) ->
      "hsl("
      <> int.to_string(h)
      <> ", "
      <> int.to_string(s)
      <> "%, "
      <> int.to_string(l)
      <> "%)"
  }
}

fn sample_shape(s: Shape) -> List(Point) {
  case s {
    Line(a, b) -> [a, b]
    Circle(center, radius) -> sample_arc(center, radius, 0.0, 360.0, 72)
    Arc(center, radius, start_angle, end_angle) -> {
      let span = float.absolute_value(end_angle -. start_angle)
      let steps = int.clamp(float.round(span /. 5.0), 12, 360)
      sample_arc(center, radius, start_angle, end_angle, steps)
    }
    Bezier(p0, p1, p2, p3) -> sample_bezier(p0, p1, p2, p3, 48)
    Polyline(pts) -> pts
    Polygon(pts) ->
      case pts {
        [] | [_] -> pts
        [first, ..] -> list.append(pts, [first])
      }
    Colored(inner, _) | Glowing(inner, _, _) | Filled(inner, _) ->
      sample_shape(inner)
  }
}

fn sample_arc(
  center: Point,
  radius: Float,
  start_angle: Float,
  end_angle: Float,
  steps: Int,
) -> List(Point) {
  case radius <=. 0.0 || steps <= 0 {
    True -> []
    False -> {
      let total = int.to_float(steps)
      sample_arc_loop(center, radius, start_angle, end_angle -. start_angle, steps, total, 0, [])
    }
  }
}

fn sample_arc_loop(
  center: Point,
  radius: Float,
  start_angle: Float,
  sweep: Float,
  steps: Int,
  total: Float,
  i: Int,
  acc: List(Point),
) -> List(Point) {
  case i > steps {
    True -> list.reverse(acc)
    False -> {
      let angle = start_angle +. sweep *. { int.to_float(i) /. total }
      let pt =
        Point(
          center.x +. radius *. cos_deg(angle),
          center.y +. radius *. sin_deg(angle),
        )
      sample_arc_loop(center, radius, start_angle, sweep, steps, total, i + 1, [
        pt,
        ..acc
      ])
    }
  }
}

fn sample_bezier(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  steps: Int,
) -> List(Point) {
  let total = int.to_float(steps)
  sample_bezier_loop(p0, p1, p2, p3, steps, total, 0, [])
}

fn sample_bezier_loop(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  steps: Int,
  total: Float,
  i: Int,
  acc: List(Point),
) -> List(Point) {
  case i > steps {
    True -> list.reverse(acc)
    False -> {
      let t = int.to_float(i) /. total
      let u = 1.0 -. t
      let uu = u *. u
      let tt = t *. t
      let uuu = uu *. u
      let ttt = tt *. t
      let c1 = 3.0 *. uu *. t
      let c2 = 3.0 *. u *. tt
      let x = uuu *. p0.x +. c1 *. p1.x +. c2 *. p2.x +. ttt *. p3.x
      let y = uuu *. p0.y +. c1 *. p1.y +. c2 *. p2.y +. ttt *. p3.y
      sample_bezier_loop(p0, p1, p2, p3, steps, total, i + 1, [
        Point(x, y),
        ..acc
      ])
    }
  }
}
