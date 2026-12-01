//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import gleam/float
import gleam/int
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/result
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/element/keyed
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://spakshots.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = True

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = "https://drive.google.com/file/d/1YZPhdi28tLMu5on2iJTHDBGEjfV9qIKq/view?usp=sharing"

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const new_drawing_code = "fn draw(shape_slider: Int) -> List(Path) {\n  []\n}\n"

const dark_stroke_color = "#89ddff"

const light_stroke_color = "#1d4ed8"

const default_shape_slider = 10

const default_speed = 1.0

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The saved library of drawings and which one is open.
    library: data.Library,
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    // The shape_slider parameter passed to draw, in [0, 100].
    shape_slider: Int,
    // The animation speed multiplier (negative plays backward).
    speed: Float,
    // Whether the animation clock is currently playing.
    playing: Bool,
    // Whether the animation loops automatically at the end.
    loop: Bool,
    // Whether the coordinate grid overlay is visible.
    show_grid: Bool,
    // Canvas background theme: "dark", "blueprint", or "light".
    theme: String,
    // The latest parse or evaluation error, if any.
    error: Option(String),
    // Bumped when cancelling a new-drawing prompt so <select> resets to current.
    select_key: Int,
  )
}

pub type Msg {
  LoadCurrent
  SetCode(String)
  SelectDrawing(String)
  CreateDrawing(String)
  SetShapeSlider(String)
  SetSpeed(String)
  ResetClock
  TogglePlay
  ToggleLoop
  ToggleGrid
  CycleTheme
  SeekTime(String)
  ExportPng
  ExportSvg

  // Layout controls
  ToggleCode
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let library = data.load_library()
  let source = data.current_source(library)
  #(
    Model(
      library:,
      source:,
      code_open: True,
      shape_slider: default_shape_slider,
      speed: default_speed,
      playing: True,
      loop: False,
      show_grid: False,
      theme: "dark",
      error: None,
      select_key: 0,
    ),
    // Effects that happen automatically at the start go here.
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(LoadCurrent) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

// Parse a slider string as a Float, accepting integer strings like "1" or "-2"
// that browser range inputs emit for whole numbers.
fn parse_float(raw: String) -> Result(Float, Nil) {
  case float.parse(raw) {
    Ok(f) -> Ok(f)
    Error(Nil) -> int.parse(raw) |> result.map(int.to_float)
  }
}

fn default_stroke_for_theme(theme: String) -> String {
  case theme {
    "light" -> light_stroke_color
    _ -> dark_stroke_color
  }
}

fn to_canvas_paths(
  paths: List(Path),
  theme: String,
) -> List(render.CanvasPath) {
  let color = default_stroke_for_theme(theme)
  list.map(paths, render.to_canvas_path(_, color))
}

fn next_theme(theme: String) -> String {
  case theme {
    "dark" -> "blueprint"
    "blueprint" -> "light"
    _ -> "dark"
  }
}

fn theme_label(theme: String) -> String {
  case theme {
    "blueprint" -> "Blueprint"
    "light" -> "Paper"
    _ -> "Dark"
  }
}

// Open a drawing in the app: update state, optionally persist and re-mount the
// editor, and draw its paths (or clear the canvas and show an error if broken).
fn open_drawing(
  model: Model,
  library: data.Library,
  source: String,
  mount_editor: Bool,
  save: Bool,
) -> #(Model, Effect(Msg)) {
  let #(error, canvas_paths) = case run_source(model.shape_slider, source) {
    Ok(paths) -> #(None, to_canvas_paths(paths, model.theme))
    Error(msg) -> #(Some(msg), [])
  }
  let save_effect = case save {
    True -> effect.from(fn(_dispatch) { data.save_library(library) })
    False -> effect.none()
  }
  let mount_effect = case mount_editor {
    True -> editor.mount(source, SetCode)
    False -> effect.none()
  }
  let render_effect =
    effect.from(fn(_dispatch) {
      render.set_theme(model.theme)
      render.set_grid(model.show_grid)
      render.set_loop(model.loop)
      render.set_playing(model.playing)
      render.reset_clock()
      render.set_styled_drawing(canvas_paths)
    })
  #(
    Model(..model, library:, source:, error:),
    effect.batch([save_effect, mount_effect, render_effect]),
  )
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    ResetClock -> #(model, effect.from(fn(_dispatch) { render.reset_clock() }))

    TogglePlay -> {
      let next_playing = !model.playing
      #(
        Model(..model, playing: next_playing),
        effect.from(fn(_dispatch) { render.set_playing(next_playing) }),
      )
    }

    ToggleLoop -> {
      let next_loop = !model.loop
      #(
        Model(..model, loop: next_loop),
        effect.from(fn(_dispatch) { render.set_loop(next_loop) }),
      )
    }

    ToggleGrid -> {
      let next_grid = !model.show_grid
      #(
        Model(..model, show_grid: next_grid),
        effect.from(fn(_dispatch) { render.set_grid(next_grid) }),
      )
    }

    CycleTheme -> {
      let theme = next_theme(model.theme)
      let paths_effect = case run_source(model.shape_slider, model.source) {
        Ok(paths) -> {
          let canvas_paths = to_canvas_paths(paths, theme)
          effect.from(fn(_dispatch) {
            render.set_theme(theme)
            render.set_styled_drawing(canvas_paths)
          })
        }
        Error(_) -> effect.from(fn(_dispatch) { render.set_theme(theme) })
      }
      #(Model(..model, theme:), paths_effect)
    }

    SeekTime(raw) ->
      case parse_float(raw) {
        Error(Nil) -> #(model, effect.none())
        Ok(t) -> #(model, effect.from(fn(_dispatch) { render.seek_clock(t) }))
      }

    ExportPng -> #(
      model,
      effect.from(fn(_dispatch) { render.export_png(model.library.current) }),
    )

    ExportSvg -> #(
      model,
      effect.from(fn(_dispatch) { render.export_svg(model.library.current) }),
    )

    LoadCurrent ->
      open_drawing(model, model.library, model.source, False, False)

    // After each keystroke in the editor, save the drawing, evaluate user code,
    // and animate or report errors.
    SetCode(text) -> {
      let library = data.set_current_source(model.library, text)
      let save_effect =
        effect.from(fn(_dispatch) { data.save_library(library) })
      case run_source(model.shape_slider, text) {
        // Parsed and evaluated: convert paths and animate from the start.
        Ok(paths) -> {
          let canvas_paths = to_canvas_paths(paths, model.theme)
          #(
            Model(..model, library:, error: None, source: text),
            effect.batch([
              save_effect,
              effect.from(fn(_dispatch) {
                render.reset_clock()
                render.set_styled_drawing(canvas_paths)
              }),
            ]),
          )
        }
        // Broken (parse or evaluation): show the error while keeping the canvas.
        Error(msg) -> #(
          Model(..model, library:, error: Some(msg), source: text),
          save_effect,
        )
      }
    }

    SelectDrawing(value) ->
      case value == data.new_drawing_value {
        True -> #(
          model,
          effect.from(fn(dispatch) {
            dispatch(CreateDrawing(data.prompt_drawing_name()))
          }),
        )
        False ->
          case data.select_drawing(model.library, value) {
            Ok(#(library, source)) ->
              open_drawing(model, library, source, True, True)
            Error(Nil) -> #(model, effect.none())
          }
      }

    CreateDrawing(raw_name) ->
      case data.add_drawing(model.library, raw_name, new_drawing_code) {
        Ok(#(library, source)) ->
          open_drawing(model, library, source, True, True)
        Error(Nil) -> #(
          Model(..model, select_key: model.select_key + 1),
          effect.none(),
        )
      }

    SetShapeSlider(raw) ->
      case int.parse(raw) {
        Error(Nil) -> #(model, effect.none())
        Ok(value) ->
          case run_source(value, model.source) {
            Ok(paths) -> {
              let canvas_paths = to_canvas_paths(paths, model.theme)
              #(
                Model(..model, shape_slider: value, error: None),
                effect.from(fn(_dispatch) {
                  render.set_styled_drawing(canvas_paths)
                }),
              )
            }
            Error(msg) -> #(
              Model(..model, shape_slider: value, error: Some(msg)),
              effect.none(),
            )
          }
      }

    SetSpeed(raw) ->
      case parse_float(raw) {
        Error(Nil) -> #(model, effect.none())
        Ok(rate) -> #(
          Model(..model, speed: rate),
          effect.from(fn(_dispatch) { render.set_speed(rate) }),
        )
      }
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(view_drawing_select(model), ToggleCode),
    ]),
    view_anim(model),
  ])
}

fn view_drawing_select(model: Model) -> Element(Msg) {
  let drawing_options =
    list.map(model.library.drawings, fn(entry) {
      let #(name, _) = entry
      html.option(
        [attr.value(name), attr.selected(name == model.library.current)],
        name,
      )
    })
  let new_option =
    html.option(
      [attr.value(data.new_drawing_value), attr.selected(False)],
      "New drawing...",
    )
  let select_el =
    html.select(
      [
        attr.class("drawing-select"),
        attr.attribute("data-test-id", "drawing-select"),
        attr.value(model.library.current),
        event.on_change(SelectDrawing),
      ],
      list.append(drawing_options, [new_option]),
    )
  keyed.fragment([#(int.to_string(model.select_key), select_el)])
}

fn view_anim(model: Model) -> Element(Msg) {
  let canvas_area_class = "canvas-area theme-" <> model.theme
  html.div([attr.class("right-col")], [
    html.div([attr.class(canvas_area_class)], [
      view_reveal_code(model),
      html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
      view_error(model.error),
    ]),
    view_controls(model),
  ])
}

fn toggle_btn_class(active: Bool) -> String {
  case active {
    True -> "icon-btn active"
    False -> "icon-btn"
  }
}

fn view_controls(model: Model) -> Element(Msg) {
  let play_icon = case model.playing {
    True -> "⏸"
    False -> "▶"
  }
  let play_title = case model.playing {
    True -> "Pause animation"
    False -> "Play animation"
  }
  html.div([attr.class("controls")], [
    html.div([attr.class("controls-row")], [
      html.button(
        [
          attr.class("icon-btn"),
          attr.attribute("title", play_title),
          event.on_click(TogglePlay),
        ],
        [html.text(play_icon)],
      ),
      html.button(
        [
          attr.class("icon-btn"),
          attr.attribute("title", "Restart animation"),
          event.on_click(ResetClock),
        ],
        [html.text("↺")],
      ),
      html.button(
        [
          attr.class(toggle_btn_class(model.loop)),
          attr.attribute("title", "Toggle loop"),
          event.on_click(ToggleLoop),
        ],
        [html.text("↻")],
      ),
      html.label([attr.class("control timeline-control")], [
        html.span([attr.class("control-label")], [html.text("Time")]),
        html.input([
          attr.id("timeline-scrubber"),
          attr.type_("range"),
          attr.class("control-slider"),
          attr.attribute("min", "0"),
          attr.attribute("max", "100"),
          attr.attribute("step", "0.1"),
          attr.value("0"),
          event.on_input(SeekTime),
        ]),
        html.span(
          [
            attr.id("timeline-readout"),
            attr.class("control-value timeline-readout"),
          ],
          [
            html.text("0.0s / 0.0s"),
          ],
        ),
      ]),
    ]),
    html.div([attr.class("controls-row")], [
      html.label([attr.class("control")], [
        html.span([attr.class("control-label")], [html.text("Shape")]),
        html.input([
          attr.type_("range"),
          attr.class("control-slider"),
          attr.attribute("min", "0"),
          attr.attribute("max", "100"),
          attr.value(int.to_string(model.shape_slider)),
          attr.attribute("data-test-id", "shape-slider"),
          event.on_input(SetShapeSlider),
        ]),
        html.span([attr.class("control-value")], [
          html.text(int.to_string(model.shape_slider)),
        ]),
      ]),
      html.label([attr.class("control")], [
        html.span([attr.class("control-label")], [html.text("Speed")]),
        html.input([
          attr.type_("range"),
          attr.class("control-slider"),
          attr.attribute("min", "-3"),
          attr.attribute("max", "3"),
          attr.attribute("step", "0.1"),
          attr.value(float.to_string(model.speed)),
          attr.attribute("data-test-id", "speed-slider"),
          event.on_input(SetSpeed),
        ]),
        html.span([attr.class("control-value")], [
          html.text(float.to_string(model.speed) <> "×"),
        ]),
      ]),
      html.div([attr.class("tool-buttons")], [
        html.button(
          [
            attr.class(toggle_btn_class(model.show_grid)),
            attr.attribute("title", "Toggle coordinate grid"),
            event.on_click(ToggleGrid),
          ],
          [html.text("Grid")],
        ),
        html.button(
          [
            attr.class("icon-btn"),
            attr.attribute("title", "Switch canvas theme"),
            event.on_click(CycleTheme),
          ],
          [html.text(theme_label(model.theme))],
        ),
        html.button(
          [
            attr.class("icon-btn"),
            attr.attribute("title", "Export PNG"),
            event.on_click(ExportPng),
          ],
          [html.text("PNG")],
        ),
        html.button(
          [
            attr.class("icon-btn"),
            attr.attribute("title", "Export SVG"),
            event.on_click(ExportSvg),
          ],
          [html.text("SVG")],
        ),
      ]),
    ]),
  ])
}

fn view_error(error: Option(String)) -> Element(Msg) {
  case error {
    None -> element.none()
    Some(msg) ->
      html.div([attr.class("error-banner"), attr.attribute("role", "alert")], [
        html.text(msg),
      ])
  }
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
