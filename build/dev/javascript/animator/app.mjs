//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $option from "../gleam_stdlib/gleam/option.mjs";
import { Some, Option$None$const } from "../gleam_stdlib/gleam/option.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $keyed from "../lustre/lustre/element/keyed.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(library, source, code_open, shape_slider, speed, playing, loop, show_grid, theme, error, select_key) {
    super();
    this.library = library;
    this.source = source;
    this.code_open = code_open;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.playing = playing;
    this.loop = loop;
    this.show_grid = show_grid;
    this.theme = theme;
    this.error = error;
    this.select_key = select_key;
  }
}
export const Model$Model = (library, source, code_open, shape_slider, speed, playing, loop, show_grid, theme, error, select_key) =>
  new Model(library,
  source,
  code_open,
  shape_slider,
  speed,
  playing,
  loop,
  show_grid,
  theme,
  error,
  select_key);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$library = (value) => value.library;
export const Model$Model$0 = (value) => value.library;
export const Model$Model$source = (value) => value.source;
export const Model$Model$1 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$2 = (value) => value.code_open;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$4 = (value) => value.speed;
export const Model$Model$playing = (value) => value.playing;
export const Model$Model$5 = (value) => value.playing;
export const Model$Model$loop = (value) => value.loop;
export const Model$Model$6 = (value) => value.loop;
export const Model$Model$show_grid = (value) => value.show_grid;
export const Model$Model$7 = (value) => value.show_grid;
export const Model$Model$theme = (value) => value.theme;
export const Model$Model$8 = (value) => value.theme;
export const Model$Model$error = (value) => value.error;
export const Model$Model$9 = (value) => value.error;
export const Model$Model$select_key = (value) => value.select_key;
export const Model$Model$10 = (value) => value.select_key;

export class LoadCurrent extends $CustomType {}
export const Msg$LoadCurrent$const = new LoadCurrent();
export const Msg$LoadCurrent = () => Msg$LoadCurrent$const;
export const Msg$isLoadCurrent = (value) => value instanceof LoadCurrent;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class CreateDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$CreateDrawing = ($0) => new CreateDrawing($0);
export const Msg$isCreateDrawing = (value) => value instanceof CreateDrawing;
export const Msg$CreateDrawing$0 = (value) => value[0];

export class SetShapeSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShapeSlider = ($0) => new SetShapeSlider($0);
export const Msg$isSetShapeSlider = (value) => value instanceof SetShapeSlider;
export const Msg$SetShapeSlider$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class ResetClock extends $CustomType {}
export const Msg$ResetClock$const = new ResetClock();
export const Msg$ResetClock = () => Msg$ResetClock$const;
export const Msg$isResetClock = (value) => value instanceof ResetClock;

export class TogglePlay extends $CustomType {}
export const Msg$TogglePlay$const = new TogglePlay();
export const Msg$TogglePlay = () => Msg$TogglePlay$const;
export const Msg$isTogglePlay = (value) => value instanceof TogglePlay;

export class ToggleLoop extends $CustomType {}
export const Msg$ToggleLoop$const = new ToggleLoop();
export const Msg$ToggleLoop = () => Msg$ToggleLoop$const;
export const Msg$isToggleLoop = (value) => value instanceof ToggleLoop;

export class ToggleGrid extends $CustomType {}
export const Msg$ToggleGrid$const = new ToggleGrid();
export const Msg$ToggleGrid = () => Msg$ToggleGrid$const;
export const Msg$isToggleGrid = (value) => value instanceof ToggleGrid;

export class CycleTheme extends $CustomType {}
export const Msg$CycleTheme$const = new CycleTheme();
export const Msg$CycleTheme = () => Msg$CycleTheme$const;
export const Msg$isCycleTheme = (value) => value instanceof CycleTheme;

export class SeekTime extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SeekTime = ($0) => new SeekTime($0);
export const Msg$isSeekTime = (value) => value instanceof SeekTime;
export const Msg$SeekTime$0 = (value) => value[0];

export class ExportPng extends $CustomType {}
export const Msg$ExportPng$const = new ExportPng();
export const Msg$ExportPng = () => Msg$ExportPng$const;
export const Msg$isExportPng = (value) => value instanceof ExportPng;

export class ExportSvg extends $CustomType {}
export const Msg$ExportSvg$const = new ExportSvg();
export const Msg$ExportSvg = () => Msg$ExportSvg$const;
export const Msg$isExportSvg = (value) => value instanceof ExportSvg;

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

const default_speed = 1.0;

const default_shape_slider = 10;

const dark_stroke_color = "#89ddff";

const light_stroke_color = "#1d4ed8";

const new_drawing_code = "fn draw(shape_slider: Int) -> List(Path) {\n  []\n}\n";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://spakshots.github.io/animator/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = true;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "https://drive.google.com/file/d/1YZPhdi28tLMu5on2iJTHDBGEjfV9qIKq/view?usp=sharing";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let library = $data.load_library();
  let source = $data.current_source(library);
  return [
    new Model(
      library,
      source,
      true,
      default_shape_slider,
      default_speed,
      true,
      false,
      false,
      "dark",
      Option$None$const,
      0,
    ),
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from(
            (dispatch) => { return dispatch(Msg$LoadCurrent$const); },
          ),
          $List$Empty$const,
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function parse_float(raw) {
  let $ = $float.parse(raw);
  if ($ instanceof Ok) {
    return $;
  } else {
    let _pipe = $int.parse(raw);
    return $result.map(_pipe, $int.to_float);
  }
}

function default_stroke_for_theme(theme) {
  if (theme === "light") {
    return light_stroke_color;
  } else {
    return dark_stroke_color;
  }
}

function to_canvas_paths(paths, theme) {
  let color = default_stroke_for_theme(theme);
  return $list.map(
    paths,
    (_capture) => { return $render.to_canvas_path(_capture, color); },
  );
}

function next_theme(theme) {
  if (theme === "dark") {
    return "blueprint";
  } else if (theme === "blueprint") {
    return "light";
  } else {
    return "dark";
  }
}

function theme_label(theme) {
  if (theme === "blueprint") {
    return "Blueprint";
  } else if (theme === "light") {
    return "Paper";
  } else {
    return "Dark";
  }
}

function open_drawing(model, library, source, mount_editor, save) {
  let _block;
  let $1 = run_source(model.shape_slider, source);
  if ($1 instanceof Ok) {
    let paths = $1[0];
    _block = [Option$None$const, to_canvas_paths(paths, model.theme)];
  } else {
    let msg = $1[0];
    _block = [new Some(msg), $List$Empty$const];
  }
  let $ = _block;
  let error = $[0];
  let canvas_paths = $[1];
  let _block$1;
  if (save) {
    _block$1 = $effect.from((_) => { return $data.save_library(library); });
  } else {
    _block$1 = $effect.none();
  }
  let save_effect = _block$1;
  let _block$2;
  if (mount_editor) {
    _block$2 = $editor.mount(source, (var0) => { return new SetCode(var0); });
  } else {
    _block$2 = $effect.none();
  }
  let mount_effect = _block$2;
  let render_effect = $effect.from(
    (_) => {
      $render.set_theme(model.theme);
      $render.set_grid(model.show_grid);
      $render.set_loop(model.loop);
      $render.set_playing(model.playing);
      $render.reset_clock();
      return $render.set_styled_drawing(canvas_paths);
    },
  );
  return [
    new Model(
      library,
      source,
      model.code_open,
      model.shape_slider,
      model.speed,
      model.playing,
      model.loop,
      model.show_grid,
      model.theme,
      error,
      model.select_key,
    ),
    $effect.batch(
      listPrepend(
        save_effect,
        listPrepend(mount_effect, listPrepend(render_effect, $List$Empty$const)),
      ),
    ),
  ];
}

export function update(model, msg) {
  if (msg instanceof LoadCurrent) {
    return open_drawing(model, model.library, model.source, false, false);
  } else if (msg instanceof SetCode) {
    let text = msg[0];
    let library = $data.set_current_source(model.library, text);
    let save_effect = $effect.from(
      (_) => { return $data.save_library(library); },
    );
    let $ = run_source(model.shape_slider, text);
    if ($ instanceof Ok) {
      let paths = $[0];
      let canvas_paths = to_canvas_paths(paths, model.theme);
      return [
        new Model(
          library,
          text,
          model.code_open,
          model.shape_slider,
          model.speed,
          model.playing,
          model.loop,
          model.show_grid,
          model.theme,
          Option$None$const,
          model.select_key,
        ),
        $effect.batch(
          listPrepend(
            save_effect,
            listPrepend(
              $effect.from(
                (_) => {
                  $render.reset_clock();
                  return $render.set_styled_drawing(canvas_paths);
                },
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ];
    } else {
      let msg$1 = $[0];
      return [
        new Model(
          library,
          text,
          model.code_open,
          model.shape_slider,
          model.speed,
          model.playing,
          model.loop,
          model.show_grid,
          model.theme,
          new Some(msg$1),
          model.select_key,
        ),
        save_effect,
      ];
    }
  } else if (msg instanceof SelectDrawing) {
    let value = msg[0];
    let $ = value === $data.new_drawing_value;
    if ($) {
      return [
        model,
        $effect.from(
          (dispatch) => {
            return dispatch(new CreateDrawing($data.prompt_drawing_name()));
          },
        ),
      ];
    } else {
      let $1 = $data.select_drawing(model.library, value);
      if ($1 instanceof Ok) {
        let library = $1[0][0];
        let source = $1[0][1];
        return open_drawing(model, library, source, true, true);
      } else {
        return [model, $effect.none()];
      }
    }
  } else if (msg instanceof CreateDrawing) {
    let raw_name = msg[0];
    let $ = $data.add_drawing(model.library, raw_name, new_drawing_code);
    if ($ instanceof Ok) {
      let library = $[0][0];
      let source = $[0][1];
      return open_drawing(model, library, source, true, true);
    } else {
      return [
        new Model(
          model.library,
          model.source,
          model.code_open,
          model.shape_slider,
          model.speed,
          model.playing,
          model.loop,
          model.show_grid,
          model.theme,
          model.error,
          model.select_key + 1,
        ),
        $effect.none(),
      ];
    }
  } else if (msg instanceof SetShapeSlider) {
    let raw = msg[0];
    let $ = $int.parse(raw);
    if ($ instanceof Ok) {
      let value = $[0];
      let $1 = run_source(value, model.source);
      if ($1 instanceof Ok) {
        let paths = $1[0];
        let canvas_paths = to_canvas_paths(paths, model.theme);
        return [
          new Model(
            model.library,
            model.source,
            model.code_open,
            value,
            model.speed,
            model.playing,
            model.loop,
            model.show_grid,
            model.theme,
            Option$None$const,
            model.select_key,
          ),
          $effect.from(
            (_) => { return $render.set_styled_drawing(canvas_paths); },
          ),
        ];
      } else {
        let msg$1 = $1[0];
        return [
          new Model(
            model.library,
            model.source,
            model.code_open,
            value,
            model.speed,
            model.playing,
            model.loop,
            model.show_grid,
            model.theme,
            new Some(msg$1),
            model.select_key,
          ),
          $effect.none(),
        ];
      }
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetSpeed) {
    let raw = msg[0];
    let $ = parse_float(raw);
    if ($ instanceof Ok) {
      let rate = $[0];
      return [
        new Model(
          model.library,
          model.source,
          model.code_open,
          model.shape_slider,
          rate,
          model.playing,
          model.loop,
          model.show_grid,
          model.theme,
          model.error,
          model.select_key,
        ),
        $effect.from((_) => { return $render.set_speed(rate); }),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof ResetClock) {
    return [model, $effect.from((_) => { return $render.reset_clock(); })];
  } else if (msg instanceof TogglePlay) {
    let next_playing = !model.playing;
    return [
      new Model(
        model.library,
        model.source,
        model.code_open,
        model.shape_slider,
        model.speed,
        next_playing,
        model.loop,
        model.show_grid,
        model.theme,
        model.error,
        model.select_key,
      ),
      $effect.from((_) => { return $render.set_playing(next_playing); }),
    ];
  } else if (msg instanceof ToggleLoop) {
    let next_loop = !model.loop;
    return [
      new Model(
        model.library,
        model.source,
        model.code_open,
        model.shape_slider,
        model.speed,
        model.playing,
        next_loop,
        model.show_grid,
        model.theme,
        model.error,
        model.select_key,
      ),
      $effect.from((_) => { return $render.set_loop(next_loop); }),
    ];
  } else if (msg instanceof ToggleGrid) {
    let next_grid = !model.show_grid;
    return [
      new Model(
        model.library,
        model.source,
        model.code_open,
        model.shape_slider,
        model.speed,
        model.playing,
        model.loop,
        next_grid,
        model.theme,
        model.error,
        model.select_key,
      ),
      $effect.from((_) => { return $render.set_grid(next_grid); }),
    ];
  } else if (msg instanceof CycleTheme) {
    let theme = next_theme(model.theme);
    let _block;
    let $ = run_source(model.shape_slider, model.source);
    if ($ instanceof Ok) {
      let paths = $[0];
      let canvas_paths = to_canvas_paths(paths, theme);
      _block = $effect.from(
        (_) => {
          $render.set_theme(theme);
          return $render.set_styled_drawing(canvas_paths);
        },
      );
    } else {
      _block = $effect.from((_) => { return $render.set_theme(theme); });
    }
    let paths_effect = _block;
    return [
      new Model(
        model.library,
        model.source,
        model.code_open,
        model.shape_slider,
        model.speed,
        model.playing,
        model.loop,
        model.show_grid,
        theme,
        model.error,
        model.select_key,
      ),
      paths_effect,
    ];
  } else if (msg instanceof SeekTime) {
    let raw = msg[0];
    let $ = parse_float(raw);
    if ($ instanceof Ok) {
      let t = $[0];
      return [model, $effect.from((_) => { return $render.seek_clock(t); })];
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof ExportPng) {
    return [
      model,
      $effect.from((_) => { return $render.export_png(model.library.current); }),
    ];
  } else if (msg instanceof ExportSvg) {
    return [
      model,
      $effect.from((_) => { return $render.export_svg(model.library.current); }),
    ];
  } else {
    return [
      new Model(
        model.library,
        model.source,
        !model.code_open,
        model.shape_slider,
        model.speed,
        model.playing,
        model.loop,
        model.show_grid,
        model.theme,
        model.error,
        model.select_key,
      ),
      $effect.none(),
    ];
  }
}

function toggle_btn_class(active) {
  if (active) {
    return "icon-btn active";
  } else {
    return "icon-btn";
  }
}

function view_controls(model) {
  let _block;
  let $ = model.playing;
  if ($) {
    _block = "⏸";
  } else {
    _block = "▶";
  }
  let play_icon = _block;
  let _block$1;
  let $1 = model.playing;
  if ($1) {
    _block$1 = "Pause animation";
  } else {
    _block$1 = "Play animation";
  }
  let play_title = _block$1;
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("controls-row"), $List$Empty$const),
        listPrepend(
          $html.button(
            listPrepend(
              $attr.class$("icon-btn"),
              listPrepend(
                $attr.attribute("title", play_title),
                listPrepend(
                  $event.on_click(Msg$TogglePlay$const),
                  $List$Empty$const,
                ),
              ),
            ),
            listPrepend($html.text(play_icon), $List$Empty$const),
          ),
          listPrepend(
            $html.button(
              listPrepend(
                $attr.class$("icon-btn"),
                listPrepend(
                  $attr.attribute("title", "Restart animation"),
                  listPrepend(
                    $event.on_click(Msg$ResetClock$const),
                    $List$Empty$const,
                  ),
                ),
              ),
              listPrepend($html.text("↺"), $List$Empty$const),
            ),
            listPrepend(
              $html.button(
                listPrepend(
                  $attr.class$(toggle_btn_class(model.loop)),
                  listPrepend(
                    $attr.attribute("title", "Toggle loop"),
                    listPrepend(
                      $event.on_click(Msg$ToggleLoop$const),
                      $List$Empty$const,
                    ),
                  ),
                ),
                listPrepend($html.text("↻"), $List$Empty$const),
              ),
              listPrepend(
                $html.label(
                  listPrepend(
                    $attr.class$("control timeline-control"),
                    $List$Empty$const,
                  ),
                  listPrepend(
                    $html.span(
                      listPrepend(
                        $attr.class$("control-label"),
                        $List$Empty$const,
                      ),
                      listPrepend($html.text("Time"), $List$Empty$const),
                    ),
                    listPrepend(
                      $html.input(
                        listPrepend(
                          $attr.id("timeline-scrubber"),
                          listPrepend(
                            $attr.type_("range"),
                            listPrepend(
                              $attr.class$("control-slider"),
                              listPrepend(
                                $attr.attribute("min", "0"),
                                listPrepend(
                                  $attr.attribute("max", "100"),
                                  listPrepend(
                                    $attr.attribute("step", "0.1"),
                                    listPrepend(
                                      $attr.value("0"),
                                      listPrepend(
                                        $event.on_input(
                                          (var0) => {
                                            return new SeekTime(var0);
                                          },
                                        ),
                                        $List$Empty$const,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                      listPrepend(
                        $html.span(
                          listPrepend(
                            $attr.id("timeline-readout"),
                            listPrepend(
                              $attr.class$("control-value timeline-readout"),
                              $List$Empty$const,
                            ),
                          ),
                          listPrepend(
                            $html.text("0.0s / 0.0s"),
                            $List$Empty$const,
                          ),
                        ),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                ),
                $List$Empty$const,
              ),
            ),
          ),
        ),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("controls-row"), $List$Empty$const),
          listPrepend(
            $html.label(
              listPrepend($attr.class$("control"), $List$Empty$const),
              listPrepend(
                $html.span(
                  listPrepend($attr.class$("control-label"), $List$Empty$const),
                  listPrepend($html.text("Shape"), $List$Empty$const),
                ),
                listPrepend(
                  $html.input(
                    listPrepend(
                      $attr.type_("range"),
                      listPrepend(
                        $attr.class$("control-slider"),
                        listPrepend(
                          $attr.attribute("min", "0"),
                          listPrepend(
                            $attr.attribute("max", "100"),
                            listPrepend(
                              $attr.value($int.to_string(model.shape_slider)),
                              listPrepend(
                                $attr.attribute("data-test-id", "shape-slider"),
                                listPrepend(
                                  $event.on_input(
                                    (var0) => {
                                      return new SetShapeSlider(var0);
                                    },
                                  ),
                                  $List$Empty$const,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                  listPrepend(
                    $html.span(
                      listPrepend(
                        $attr.class$("control-value"),
                        $List$Empty$const,
                      ),
                      listPrepend(
                        $html.text($int.to_string(model.shape_slider)),
                        $List$Empty$const,
                      ),
                    ),
                    $List$Empty$const,
                  ),
                ),
              ),
            ),
            listPrepend(
              $html.label(
                listPrepend($attr.class$("control"), $List$Empty$const),
                listPrepend(
                  $html.span(
                    listPrepend(
                      $attr.class$("control-label"),
                      $List$Empty$const,
                    ),
                    listPrepend($html.text("Speed"), $List$Empty$const),
                  ),
                  listPrepend(
                    $html.input(
                      listPrepend(
                        $attr.type_("range"),
                        listPrepend(
                          $attr.class$("control-slider"),
                          listPrepend(
                            $attr.attribute("min", "-3"),
                            listPrepend(
                              $attr.attribute("max", "3"),
                              listPrepend(
                                $attr.attribute("step", "0.1"),
                                listPrepend(
                                  $attr.value($float.to_string(model.speed)),
                                  listPrepend(
                                    $attr.attribute(
                                      "data-test-id",
                                      "speed-slider",
                                    ),
                                    listPrepend(
                                      $event.on_input(
                                        (var0) => { return new SetSpeed(var0); },
                                      ),
                                      $List$Empty$const,
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                    listPrepend(
                      $html.span(
                        listPrepend(
                          $attr.class$("control-value"),
                          $List$Empty$const,
                        ),
                        listPrepend(
                          $html.text($float.to_string(model.speed) + "×"),
                          $List$Empty$const,
                        ),
                      ),
                      $List$Empty$const,
                    ),
                  ),
                ),
              ),
              listPrepend(
                $html.div(
                  listPrepend($attr.class$("tool-buttons"), $List$Empty$const),
                  listPrepend(
                    $html.button(
                      listPrepend(
                        $attr.class$(toggle_btn_class(model.show_grid)),
                        listPrepend(
                          $attr.attribute("title", "Toggle coordinate grid"),
                          listPrepend(
                            $event.on_click(Msg$ToggleGrid$const),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                      listPrepend($html.text("Grid"), $List$Empty$const),
                    ),
                    listPrepend(
                      $html.button(
                        listPrepend(
                          $attr.class$("icon-btn"),
                          listPrepend(
                            $attr.attribute("title", "Switch canvas theme"),
                            listPrepend(
                              $event.on_click(Msg$CycleTheme$const),
                              $List$Empty$const,
                            ),
                          ),
                        ),
                        listPrepend(
                          $html.text(theme_label(model.theme)),
                          $List$Empty$const,
                        ),
                      ),
                      listPrepend(
                        $html.button(
                          listPrepend(
                            $attr.class$("icon-btn"),
                            listPrepend(
                              $attr.attribute("title", "Export PNG"),
                              listPrepend(
                                $event.on_click(Msg$ExportPng$const),
                                $List$Empty$const,
                              ),
                            ),
                          ),
                          listPrepend($html.text("PNG"), $List$Empty$const),
                        ),
                        listPrepend(
                          $html.button(
                            listPrepend(
                              $attr.class$("icon-btn"),
                              listPrepend(
                                $attr.attribute("title", "Export SVG"),
                                listPrepend(
                                  $event.on_click(Msg$ExportSvg$const),
                                  $List$Empty$const,
                                ),
                              ),
                            ),
                            listPrepend($html.text("SVG"), $List$Empty$const),
                          ),
                          $List$Empty$const,
                        ),
                      ),
                    ),
                  ),
                ),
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

function view_error(error) {
  if (error instanceof Some) {
    let msg = error[0];
    return $html.div(
      listPrepend(
        $attr.class$("error-banner"),
        listPrepend($attr.attribute("role", "alert"), $List$Empty$const),
      ),
      listPrepend($html.text(msg), $List$Empty$const),
    );
  } else {
    return $element.none();
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  let canvas_area_class = "canvas-area theme-" + model.theme;
  return $html.div(
    listPrepend($attr.class$("right-col"), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$(canvas_area_class), $List$Empty$const),
        listPrepend(
          view_reveal_code(model),
          listPrepend(
            $html.canvas(
              listPrepend(
                $attr.id("animation-canvas"),
                listPrepend($attr.class$("canvas"), $List$Empty$const),
              ),
            ),
            listPrepend(view_error(model.error), $List$Empty$const),
          ),
        ),
      ),
      listPrepend(view_controls(model), $List$Empty$const),
    ),
  );
}

function view_drawing_select(model) {
  let drawing_options = $list.map(
    model.library.drawings,
    (entry) => {
      let name = entry[0];
      return $html.option(
        listPrepend(
          $attr.value(name),
          listPrepend(
            $attr.selected(name === model.library.current),
            $List$Empty$const,
          ),
        ),
        name,
      );
    },
  );
  let new_option = $html.option(
    listPrepend(
      $attr.value($data.new_drawing_value),
      listPrepend($attr.selected(false), $List$Empty$const),
    ),
    "New drawing...",
  );
  let select_el = $html.select(
    listPrepend(
      $attr.class$("drawing-select"),
      listPrepend(
        $attr.attribute("data-test-id", "drawing-select"),
        listPrepend(
          $attr.value(model.library.current),
          listPrepend(
            $event.on_change((var0) => { return new SelectDrawing(var0); }),
            $List$Empty$const,
          ),
        ),
      ),
    ),
    $list.append(drawing_options, listPrepend(new_option, $List$Empty$const)),
  );
  return $keyed.fragment(
    listPrepend(
      [$int.to_string(model.select_key), select_el],
      $List$Empty$const,
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend(
          $editor.view_panel(view_drawing_select(model), Msg$ToggleCode$const),
          $List$Empty$const,
        ),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      590,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 18012,
        end: 18061,
        pattern_start: 18023,
        pattern_end: 18028
      }
    )
  }
  return undefined;
}
