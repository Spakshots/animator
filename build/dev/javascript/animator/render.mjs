//# sourceMappingURL=render.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import {
  setDrawing as set_drawing,
  setStyledDrawing as set_styled_drawing,
  setSpeed as set_speed,
  resetClock as reset_clock,
  setPlaying as set_playing,
  setLoop as set_loop,
  setGrid as set_grid,
  setTheme as set_theme,
  seekClock as seek_clock,
  exportPng as export_png,
  exportSvg as export_svg,
} from "./canvas.mjs";
import {
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import { sinDeg as sin_deg, cosDeg as cos_deg } from "./math_ffi.mjs";
import * as $shape from "./shape.mjs";
import {
  Arc,
  Bezier,
  Circle,
  Colored,
  Filled,
  Glowing,
  Hsl,
  Line,
  Point,
  Polygon,
  Polyline,
  Rgb,
} from "./shape.mjs";

export {
  export_png,
  export_svg,
  reset_clock,
  seek_clock,
  set_drawing,
  set_grid,
  set_loop,
  set_playing,
  set_speed,
  set_styled_drawing,
  set_theme,
};

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end) =>
  new RenderPath(points, thickness, color, start, end);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;

export class CanvasPath extends $CustomType {
  constructor(points, thickness, color, glow, filled, start, end) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.glow = glow;
    this.filled = filled;
    this.start = start;
    this.end = end;
  }
}
export const CanvasPath$CanvasPath = (points, thickness, color, glow, filled, start, end) =>
  new CanvasPath(points, thickness, color, glow, filled, start, end);
export const CanvasPath$isCanvasPath = (value) => value instanceof CanvasPath;
export const CanvasPath$CanvasPath$points = (value) => value.points;
export const CanvasPath$CanvasPath$0 = (value) => value.points;
export const CanvasPath$CanvasPath$thickness = (value) => value.thickness;
export const CanvasPath$CanvasPath$1 = (value) => value.thickness;
export const CanvasPath$CanvasPath$color = (value) => value.color;
export const CanvasPath$CanvasPath$2 = (value) => value.color;
export const CanvasPath$CanvasPath$glow = (value) => value.glow;
export const CanvasPath$CanvasPath$3 = (value) => value.glow;
export const CanvasPath$CanvasPath$filled = (value) => value.filled;
export const CanvasPath$CanvasPath$4 = (value) => value.filled;
export const CanvasPath$CanvasPath$start = (value) => value.start;
export const CanvasPath$CanvasPath$5 = (value) => value.start;
export const CanvasPath$CanvasPath$end = (value) => value.end;
export const CanvasPath$CanvasPath$6 = (value) => value.end;

function sample_bezier_loop(
  loop$p0,
  loop$p1,
  loop$p2,
  loop$p3,
  loop$steps,
  loop$total,
  loop$i,
  loop$acc
) {
  while (true) {
    let p0 = loop$p0;
    let p1 = loop$p1;
    let p2 = loop$p2;
    let p3 = loop$p3;
    let steps = loop$steps;
    let total = loop$total;
    let i = loop$i;
    let acc = loop$acc;
    let $ = i > steps;
    if ($) {
      return $list.reverse(acc);
    } else {
      let t = divideFloat($int.to_float(i), total);
      let u = 1.0 - t;
      let uu = u * u;
      let tt = t * t;
      let uuu = uu * u;
      let ttt = tt * t;
      let c1 = (3.0 * uu) * t;
      let c2 = (3.0 * u) * tt;
      let x = (((uuu * p0.x) + (c1 * p1.x)) + (c2 * p2.x)) + (ttt * p3.x);
      let y = (((uuu * p0.y) + (c1 * p1.y)) + (c2 * p2.y)) + (ttt * p3.y);
      loop$p0 = p0;
      loop$p1 = p1;
      loop$p2 = p2;
      loop$p3 = p3;
      loop$steps = steps;
      loop$total = total;
      loop$i = i + 1;
      loop$acc = listPrepend(new Point(x, y), acc);
    }
  }
}

function sample_bezier(p0, p1, p2, p3, steps) {
  let total = $int.to_float(steps);
  return sample_bezier_loop(p0, p1, p2, p3, steps, total, 0, $List$Empty$const);
}

function sample_arc_loop(
  loop$center,
  loop$radius,
  loop$start_angle,
  loop$sweep,
  loop$steps,
  loop$total,
  loop$i,
  loop$acc
) {
  while (true) {
    let center = loop$center;
    let radius = loop$radius;
    let start_angle = loop$start_angle;
    let sweep = loop$sweep;
    let steps = loop$steps;
    let total = loop$total;
    let i = loop$i;
    let acc = loop$acc;
    let $ = i > steps;
    if ($) {
      return $list.reverse(acc);
    } else {
      let angle = start_angle + (sweep * (divideFloat($int.to_float(i), total)));
      let pt = new Point(
        center.x + (radius * cos_deg(angle)),
        center.y + (radius * sin_deg(angle)),
      );
      loop$center = center;
      loop$radius = radius;
      loop$start_angle = start_angle;
      loop$sweep = sweep;
      loop$steps = steps;
      loop$total = total;
      loop$i = i + 1;
      loop$acc = listPrepend(pt, acc);
    }
  }
}

function sample_arc(center, radius, start_angle, end_angle, steps) {
  let $ = (radius <= 0.0) || (steps <= 0);
  if ($) {
    return $List$Empty$const;
  } else {
    let total = $int.to_float(steps);
    return sample_arc_loop(
      center,
      radius,
      start_angle,
      end_angle - start_angle,
      steps,
      total,
      0,
      $List$Empty$const,
    );
  }
}

function sample_shape(loop$s) {
  while (true) {
    let s = loop$s;
    if (s instanceof Line) {
      let a = s.start;
      let b = s.end;
      return listPrepend(a, listPrepend(b, $List$Empty$const));
    } else if (s instanceof Circle) {
      let center = s.center;
      let radius = s.radius;
      return sample_arc(center, radius, 0.0, 360.0, 72);
    } else if (s instanceof Arc) {
      let center = s.center;
      let radius = s.radius;
      let start_angle = s.start_angle;
      let end_angle = s.end_angle;
      let span = $float.absolute_value(end_angle - start_angle);
      let steps = $int.clamp($float.round(span / 5.0), 12, 360);
      return sample_arc(center, radius, start_angle, end_angle, steps);
    } else if (s instanceof Bezier) {
      let p0 = s.p0;
      let p1 = s.p1;
      let p2 = s.p2;
      let p3 = s.p3;
      return sample_bezier(p0, p1, p2, p3, 48);
    } else if (s instanceof Polyline) {
      let pts = s.points;
      return pts;
    } else if (s instanceof Polygon) {
      let pts = s.points;
      if (pts instanceof $Empty) {
        return pts;
      } else if (pts.tail instanceof $Empty) {
        return pts;
      } else {
        let first = pts.head;
        return $list.append(pts, listPrepend(first, $List$Empty$const));
      }
    } else if (s instanceof Colored) {
      let inner = s.shape;
      loop$s = inner;
    } else if (s instanceof Glowing) {
      let inner = s.shape;
      loop$s = inner;
    } else {
      let inner = s.shape;
      loop$s = inner;
    }
  }
}

function color_to_css(c) {
  if (c instanceof Rgb) {
    let r = c.r;
    let g = c.g;
    let b = c.b;
    return ((((("rgb(" + $int.to_string(r)) + ", ") + $int.to_string(g)) + ", ") + $int.to_string(
      b,
    )) + ")";
  } else {
    let h = c.h;
    let s = c.s;
    let l = c.l;
    return ((((("hsl(" + $int.to_string(h)) + ", ") + $int.to_string(s)) + "%, ") + $int.to_string(
      l,
    )) + "%)";
  }
}

function extract_style(
  loop$s,
  loop$color,
  loop$glow,
  loop$filled,
  loop$has_color
) {
  while (true) {
    let s = loop$s;
    let color = loop$color;
    let glow = loop$glow;
    let filled = loop$filled;
    let has_color = loop$has_color;
    if (s instanceof Colored) {
      let inner = s.shape;
      let c = s.color;
      let _block;
      if (has_color) {
        _block = color;
      } else {
        _block = color_to_css(c);
      }
      let next_color = _block;
      loop$s = inner;
      loop$color = next_color;
      loop$glow = glow;
      loop$filled = filled;
      loop$has_color = true;
    } else if (s instanceof Glowing) {
      let inner = s.shape;
      let c = s.color;
      let blur = s.blur;
      let _block;
      if (has_color) {
        _block = color;
      } else {
        _block = color_to_css(c);
      }
      let next_color = _block;
      let next_glow = $float.max(glow, blur);
      loop$s = inner;
      loop$color = next_color;
      loop$glow = next_glow;
      loop$filled = filled;
      loop$has_color = true;
    } else if (s instanceof Filled) {
      let inner = s.shape;
      let c = s.color;
      let _block;
      if (has_color) {
        _block = color;
      } else {
        _block = color_to_css(c);
      }
      let next_color = _block;
      loop$s = inner;
      loop$color = next_color;
      loop$glow = glow;
      loop$filled = true;
      loop$has_color = true;
    } else {
      return [s, color, glow, filled];
    }
  }
}

export function to_canvas_path(path, default_color) {
  let $ = extract_style(path.shape, default_color, 0.0, false, false);
  let base_shape = $[0];
  let color = $[1];
  let glow = $[2];
  let filled = $[3];
  return new CanvasPath(
    sample_shape(base_shape),
    path.thickness,
    color,
    glow,
    filled,
    path.start,
    path.end,
  );
}

export function render_path(path, color) {
  let styled = to_canvas_path(path, color);
  return new RenderPath(
    styled.points,
    styled.thickness,
    styled.color,
    styled.start,
    styled.end,
  );
}
