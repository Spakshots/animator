//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

import examples
import gleam/dynamic/decode
import gleam/int
import gleam/json
import gleam/list
import gleam/result
import gleam/string

const library_key = "animator.library"

/// Sentinel value for the "New drawing..." option in the drawing selector.
pub const new_drawing_value = "__new_drawing__"

pub type Library {
  Library(drawings: List(#(String, String)), current: String)
}

// ── Library state & persistence ──────────────────────────────────────────────

fn default_library() -> Library {
  let current = case examples.all {
    [#(name, _), ..] -> name
    [] -> ""
  }
  Library(drawings: examples.all, current:)
}

fn ensure_valid_library(library: Library) -> Library {
  case library.drawings {
    [] -> default_library()
    [#(first_name, _), ..] -> {
      let missing_examples =
        list.filter(examples.all, fn(ex) {
          !list.any(library.drawings, fn(entry) { entry.0 == ex.0 })
        })
      let drawings = list.append(library.drawings, missing_examples)
      let valid_current =
        list.any(drawings, fn(entry) { entry.0 == library.current })
      case valid_current {
        True -> Library(drawings:, current: library.current)
        False -> Library(drawings:, current: first_name)
      }
    }
  }
}

fn decode_drawing() -> decode.Decoder(#(String, String)) {
  use name <- decode.field("name", decode.string)
  use source <- decode.field("source", decode.string)
  decode.success(#(name, source))
}

fn decode_library() -> decode.Decoder(Library) {
  use drawings <- decode.field("drawings", decode.list(decode_drawing()))
  use current <- decode.field("current", decode.string)
  decode.success(Library(drawings:, current:))
}

/// Restore the drawing library from localStorage, falling back to examples.all
/// if there is no saved library or it cannot be decoded.
pub fn load_library() -> Library {
  case storage_get(library_key) {
    Error(Nil) -> default_library()
    Ok(raw) ->
      case json.parse(raw, decode_library()) {
        Ok(library) -> ensure_valid_library(library)
        Error(_) -> default_library()
      }
  }
}

/// Persist the drawing library as JSON in localStorage under a single key.
pub fn save_library(library: Library) -> Nil {
  json.object([
    #("current", json.string(library.current)),
    #(
      "drawings",
      json.array(library.drawings, fn(entry) {
        let #(name, source) = entry
        json.object([
          #("name", json.string(name)),
          #("source", json.string(source)),
        ])
      }),
    ),
  ])
  |> json.to_string
  |> storage_set(library_key, _)
}

/// Return the source code of the currently selected drawing.
pub fn current_source(library: Library) -> String {
  case list.key_find(library.drawings, library.current) {
    Ok(source) -> source
    Error(Nil) ->
      case library.drawings {
        [#(_, source), ..] -> source
        [] -> ""
      }
  }
}

/// Replace the source code of the currently selected drawing.
pub fn set_current_source(library: Library, source: String) -> Library {
  let drawings =
    list.map(library.drawings, fn(entry) {
      case entry.0 == library.current {
        True -> #(entry.0, source)
        False -> entry
      }
    })
  Library(..library, drawings:)
}

/// Switch to an existing named drawing, returning the updated library and its source.
pub fn select_drawing(
  library: Library,
  name: String,
) -> Result(#(Library, String), Nil) {
  use source <- result.map(list.key_find(library.drawings, name))
  #(Library(..library, current: name), source)
}

fn name_taken(drawings: List(#(String, String)), candidate: String) -> Bool {
  candidate == new_drawing_value
  || list.any(drawings, fn(entry) { entry.0 == candidate })
}

fn unique_name(
  drawings: List(#(String, String)),
  base: String,
  suffix: Int,
) -> String {
  let candidate = base <> " (" <> int.to_string(suffix) <> ")"
  case name_taken(drawings, candidate) {
    True -> unique_name(drawings, base, suffix + 1)
    False -> candidate
  }
}

/// Add a new drawing with the given name and initial source, or return Error(Nil)
/// if the name is empty/cancelled.
pub fn add_drawing(
  library: Library,
  raw_name: String,
  default_source: String,
) -> Result(#(Library, String), Nil) {
  let trimmed = string.trim(raw_name)
  case trimmed {
    "" -> Error(Nil)
    _ -> {
      let name = case name_taken(library.drawings, trimmed) {
        True -> unique_name(library.drawings, trimmed, 2)
        False -> trimmed
      }
      let drawings = list.append(library.drawings, [#(name, default_source)])
      Ok(#(Library(drawings:, current: name), default_source))
    }
  }
}

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String
