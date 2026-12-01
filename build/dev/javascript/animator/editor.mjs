//# sourceMappingURL=editor.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import { mountEditor as do_mount } from "./editor_ffi.mjs";
import {
  toList,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

class RefEntry extends $CustomType {
  constructor(signature, description) {
    super();
    this.signature = signature;
    this.description = description;
  }
}

/**
 * Mount a CodeMirror editor showing text, routing every edit through on_change.
 * Mounting tears down any previous editor itself, so re-mounting just calls this
 * again — there is no separate unmount.
 * Mounting an editor doesn't change the animation. To animate the text in a
 * new editor, the caller has to update the animation too.
 */
export function mount(text, on_change) {
  return $effect.from(
    (dispatch) => {
      return do_mount(text, (t) => { return dispatch(on_change(t)); });
    },
  );
}

function list_functions() {
  return listPrepend(
    new RefEntry(
      "list.map(list, fn(a) -> b) -> List(b)",
      "each element through `fn`",
    ),
    listPrepend(
      new RefEntry(
        "list.filter(list, fn(a) -> Bool) -> List(a)",
        "only the elements `fn` says True to",
      ),
      listPrepend(
        new RefEntry(
          "list.append(list, list) -> List(a)",
          "one list after the other",
        ),
        listPrepend(
          new RefEntry("list.length(list) -> Int", "the number of elements"),
          listPrepend(
            new RefEntry(
              "list.flatten(List(List(a))) -> List(a)",
              "the inner lists, end to end",
            ),
            listPrepend(
              new RefEntry(
                "list.range(start: Int, stop: Int) -> List(Int)",
                "integers from `start` up to `stop - 1`",
              ),
              listPrepend(
                new RefEntry(
                  "list.reverse(list) -> List(a)",
                  "elements in reverse order",
                ),
                $List$Empty$const,
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

function ref_group(title, entries) {
  return $html.div(
    listPrepend($attr.class$("reference-group"), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("reference-group-title"), $List$Empty$const),
        listPrepend($html.text(title), $List$Empty$const),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("reference-rows"), $List$Empty$const),
          $list.map(
            entries,
            (e) => {
              return $html.div(
                listPrepend($attr.class$("reference-row"), $List$Empty$const),
                listPrepend(
                  $html.code(
                    listPrepend(
                      $attr.class$("reference-sig"),
                      $List$Empty$const,
                    ),
                    listPrepend($html.text(e.signature), $List$Empty$const),
                  ),
                  listPrepend(
                    $html.span(
                      listPrepend(
                        $attr.class$("reference-desc"),
                        $List$Empty$const,
                      ),
                      listPrepend($html.text(e.description), $List$Empty$const),
                    ),
                    $List$Empty$const,
                  ),
                ),
              );
            },
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function functions() {
  return toList([
    new RefEntry(
      "random(min: Int, max: Int) -> Int",
      "a random int in [min, max)",
    ),
    new RefEntry("abs(n: Int) -> Int", "the absolute value of `n`"),
    new RefEntry("sin(deg: Int, scale: Int) -> Int", "round(sin(deg) * scale)"),
    new RefEntry("cos(deg: Int, scale: Int) -> Int", "round(cos(deg) * scale)"),
    new RefEntry("sqrt(n: Int) -> Int", "integer square root of `n`"),
    new RefEntry("clamp(val, min, max) -> Int", "clamps `val` to [min, max]"),
    new RefEntry("min(a: Int, b: Int) -> Int", "smaller of `a` and `b`"),
    new RefEntry("max(a: Int, b: Int) -> Int", "larger of `a` and `b`"),
    new RefEntry(
      "Point(x: Int, y: Int)",
      "a point on the canvas: (0, 0) is the center, x and y run from -500 to 500, and y grows downward",
    ),
    new RefEntry("Line(start: Point, end: Point)", "a straight-line shape"),
    new RefEntry("Circle(center: Point, radius: Int)", "a circle shape"),
    new RefEntry(
      "Arc(center: Point, radius: Int, start_angle: Int, end_angle: Int)",
      "a circular arc in degrees",
    ),
    new RefEntry(
      "Bezier(p0: Point, p1: Point, p2: Point, p3: Point)",
      "a cubic Bezier curve from p0 to p3",
    ),
    new RefEntry("Polyline(points: List(Point))", "an open connected polyline"),
    new RefEntry("Polygon(points: List(Point))", "a closed polygon"),
    new RefEntry("Rgb(r: Int, g: Int, b: Int)", "an RGB color (0..255)"),
    new RefEntry(
      "Hsl(h: Int, s: Int, l: Int)",
      "an HSL color (h: 0..359, s/l: 0..100)",
    ),
    new RefEntry("Colored(shape, color)", "strokes a shape in `color`"),
    new RefEntry(
      "Glowing(shape, color, blur: Int)",
      "adds a neon glow of `blur` (0..60) to a shape",
    ),
    new RefEntry(
      "Filled(shape, color)",
      "fills and strokes a shape with `color`",
    ),
    new RefEntry(
      "Path(shape, start: Int, end: Int, thickness: Int)",
      "draws a shape between times `start` and `end`, in 1/10 s (end <= start draws it instantly)",
    ),
  ]);
}

function inputs() {
  return listPrepend(
    new RefEntry("shape_slider: Int", "the shape slider value, in [0, 100]"),
    $List$Empty$const,
  );
}

function view_reference_panel() {
  return $html.details(
    listPrepend($attr.class$("reference"), $List$Empty$const),
    listPrepend(
      $html.summary(
        listPrepend($attr.class$("reference-summary"), $List$Empty$const),
        listPrepend($html.text("Built-ins"), $List$Empty$const),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("reference-body"), $List$Empty$const),
          listPrepend(
            ref_group("Inputs", inputs()),
            listPrepend(
              ref_group("Functions", functions()),
              listPrepend(
                ref_group("Lists", list_functions()),
                $List$Empty$const,
              ),
            ),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

/**
 * The code panel that sits beside the drawing: the live editor and a reference
 * of the built-in inputs and functions. The latest code that runs is rendered
 * continuously, so there is no explicit apply step.
 */
export function view_panel(drawing_select, on_collapse) {
  return $html.div(
    listPrepend($attr.class$("code-panel"), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-header"), $List$Empty$const),
        listPrepend(
          $html.span(
            listPrepend($attr.class$("code-title"), $List$Empty$const),
            listPrepend($html.text("draw code"), $List$Empty$const),
          ),
          listPrepend(
            drawing_select,
            listPrepend(
              $html.button(
                listPrepend(
                  $attr.class$("icon-btn"),
                  listPrepend(
                    $attr.attribute("title", "Hide code"),
                    listPrepend($event.on_click(on_collapse), $List$Empty$const),
                  ),
                ),
                listPrepend($html.text("⟨"), $List$Empty$const),
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("code-editor-wrap"), $List$Empty$const),
          listPrepend(
            $element.unsafe_raw_html(
              "",
              "div",
              listPrepend(
                $attr.id("code-editor"),
                listPrepend($attr.class$("code-editor"), $List$Empty$const),
              ),
              "",
            ),
            $List$Empty$const,
          ),
        ),
        listPrepend(view_reference_panel(), $List$Empty$const),
      ),
    ),
  );
}
