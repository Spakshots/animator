//# sourceMappingURL=data.mjs.map
import * as $json from "../gleam_json/gleam/json.mjs";
import * as $decode from "../gleam_stdlib/gleam/dynamic/decode.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

export class Library extends $CustomType {
  constructor(drawings, current) {
    super();
    this.drawings = drawings;
    this.current = current;
  }
}
export const Library$Library = (drawings, current) =>
  new Library(drawings, current);
export const Library$isLibrary = (value) => value instanceof Library;
export const Library$Library$drawings = (value) => value.drawings;
export const Library$Library$0 = (value) => value.drawings;
export const Library$Library$current = (value) => value.current;
export const Library$Library$1 = (value) => value.current;

const library_key = "animator.library";

/**
 * Sentinel value for the "New drawing..." option in the drawing selector.
 */
export const new_drawing_value = "__new_drawing__";

function default_library() {
  let _block;
  let $ = $examples.all;
  if ($ instanceof $Empty) {
    _block = "";
  } else {
    let name = $.head[0];
    _block = name;
  }
  let current = _block;
  return new Library($examples.all, current);
}

function ensure_valid_library(library) {
  let $ = library.drawings;
  if ($ instanceof $Empty) {
    return default_library();
  } else {
    let first_name = $.head[0];
    let missing_examples = $list.filter(
      $examples.all,
      (ex) => {
        return !$list.any(
          library.drawings,
          (entry) => { return entry[0] === ex[0]; },
        );
      },
    );
    let drawings = $list.append(library.drawings, missing_examples);
    let valid_current = $list.any(
      drawings,
      (entry) => { return entry[0] === library.current; },
    );
    if (valid_current) {
      return new Library(drawings, library.current);
    } else {
      return new Library(drawings, first_name);
    }
  }
}

function decode_drawing() {
  return $decode.field(
    "name",
    $decode.string,
    (name) => {
      return $decode.field(
        "source",
        $decode.string,
        (source) => { return $decode.success([name, source]); },
      );
    },
  );
}

function decode_library() {
  return $decode.field(
    "drawings",
    $decode.list(decode_drawing()),
    (drawings) => {
      return $decode.field(
        "current",
        $decode.string,
        (current) => { return $decode.success(new Library(drawings, current)); },
      );
    },
  );
}

/**
 * Restore the drawing library from localStorage, falling back to examples.all
 * if there is no saved library or it cannot be decoded.
 */
export function load_library() {
  let $ = storage_get(library_key);
  if ($ instanceof Ok) {
    let raw = $[0];
    let $1 = $json.parse(raw, decode_library());
    if ($1 instanceof Ok) {
      let library = $1[0];
      return ensure_valid_library(library);
    } else {
      return default_library();
    }
  } else {
    return default_library();
  }
}

/**
 * Persist the drawing library as JSON in localStorage under a single key.
 */
export function save_library(library) {
  let _pipe = $json.object(
    listPrepend(
      ["current", $json.string(library.current)],
      listPrepend(
        [
          "drawings",
          $json.array(
            library.drawings,
            (entry) => {
              let name = entry[0];
              let source = entry[1];
              return $json.object(
                listPrepend(
                  ["name", $json.string(name)],
                  listPrepend(
                    ["source", $json.string(source)],
                    $List$Empty$const,
                  ),
                ),
              );
            },
          ),
        ],
        $List$Empty$const,
      ),
    ),
  );
  let _pipe$1 = $json.to_string(_pipe);
  return ((_capture) => { return storage_set(library_key, _capture); })(_pipe$1);
}

/**
 * Return the source code of the currently selected drawing.
 */
export function current_source(library) {
  let $ = $list.key_find(library.drawings, library.current);
  if ($ instanceof Ok) {
    let source = $[0];
    return source;
  } else {
    let $1 = library.drawings;
    if ($1 instanceof $Empty) {
      return "";
    } else {
      let source = $1.head[1];
      return source;
    }
  }
}

/**
 * Replace the source code of the currently selected drawing.
 */
export function set_current_source(library, source) {
  let drawings = $list.map(
    library.drawings,
    (entry) => {
      let $ = entry[0] === library.current;
      if ($) {
        return [entry[0], source];
      } else {
        return entry;
      }
    },
  );
  return new Library(drawings, library.current);
}

/**
 * Switch to an existing named drawing, returning the updated library and its source.
 */
export function select_drawing(library, name) {
  return $result.map(
    $list.key_find(library.drawings, name),
    (source) => { return [new Library(library.drawings, name), source]; },
  );
}

function name_taken(drawings, candidate) {
  return (candidate === new_drawing_value) || $list.any(
    drawings,
    (entry) => { return entry[0] === candidate; },
  );
}

function unique_name(loop$drawings, loop$base, loop$suffix) {
  while (true) {
    let drawings = loop$drawings;
    let base = loop$base;
    let suffix = loop$suffix;
    let candidate = ((base + " (") + $int.to_string(suffix)) + ")";
    let $ = name_taken(drawings, candidate);
    if ($) {
      loop$drawings = drawings;
      loop$base = base;
      loop$suffix = suffix + 1;
    } else {
      return candidate;
    }
  }
}

/**
 * Add a new drawing with the given name and initial source, or return Error(Nil)
 * if the name is empty/cancelled.
 */
export function add_drawing(library, raw_name, default_source) {
  let trimmed = $string.trim(raw_name);
  if (trimmed === "") {
    return new Error(undefined);
  } else {
    let _block;
    let $ = name_taken(library.drawings, trimmed);
    if ($) {
      _block = unique_name(library.drawings, trimmed, 2);
    } else {
      _block = trimmed;
    }
    let name = _block;
    let drawings = $list.append(
      library.drawings,
      listPrepend([name, default_source], $List$Empty$const),
    );
    return new Ok([new Library(drawings, name), default_source]);
  }
}
