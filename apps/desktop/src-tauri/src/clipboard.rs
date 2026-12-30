use arboard::{Clipboard, ImageData};
use base64::{engine::general_purpose::STANDARD, Engine};
use serde_json::{json, Value};
use std::borrow::Cow;

const IMAGE_LIMIT: usize = 2 * 1024 * 1024;
const TEXT_LIMIT: usize = 64 * 1024;
const PREFIX: &str = "data:image/png;base64,";

// None means the session cannot access the interactive desktop.
#[cfg(windows)]
pub(super) fn sequence() -> Option<(i64, bool)> {
    use windows::{
        core::w,
        Win32::System::{DataExchange::*, StationsAndDesktops::*},
    };
    unsafe {
        let desktop = OpenInputDesktop(
            DESKTOP_CONTROL_FLAGS::default(),
            false,
            DESKTOP_SWITCHDESKTOP,
        )
        .ok()?;
        CloseDesktop(desktop).ok()?;
        let private = [
            w!("ExcludeClipboardContentFromMonitorProcessing"),
            w!("CanIncludeInClipboardHistory"),
        ]
        .iter()
        .any(|format| IsClipboardFormatAvailable(RegisterClipboardFormatW(*format)).is_ok());
        Some((GetClipboardSequenceNumber() as i64, private))
    }
}

#[cfg(target_os = "macos")]
pub(super) fn sequence() -> Option<(i64, bool)> {
    use core_foundation::{
        base::{CFType, TCFType},
        boolean::CFBoolean,
        dictionary::{CFDictionary, CFDictionaryRef},
        string::CFString,
    };
    use objc2_app_kit::NSPasteboard;
    #[link(name = "CoreGraphics", kind = "framework")]
    extern "C" {
        fn CGSessionCopyCurrentDictionary() -> CFDictionaryRef;
    }
    let session = unsafe {
        let dictionary = CGSessionCopyCurrentDictionary();
        if dictionary.is_null() {
            return None;
        }
        CFDictionary::<CFString, CFType>::wrap_under_create_rule(dictionary)
    };
    if let Some(locked) = session.find(&CFString::new("CGSSessionScreenIsLocked")) {
        if locked.downcast::<CFBoolean>() == Some(CFBoolean::true_value()) {
            return None;
        }
    }
    let board = NSPasteboard::generalPasteboard();
    let private = board.types().is_some_and(|types| {
        types.iter().any(|t| {
            let name = t.to_string();
            name.contains("ConcealedType")
                || name.contains("TransientType")
                || name.contains("Password")
        })
    });
    Some((board.changeCount() as i64, private))
}

#[tauri::command]
pub fn read_clip(previous: Option<i64>) -> Value {
    let Some((sequence_number, private)) = sequence() else {
        return Value::Null;
    };
    let mut result = json!({"sequence":sequence_number});
    if previous.is_none() || previous == Some(sequence_number) || private {
        return result;
    }
    let Ok(mut board) = Clipboard::new() else {
        return json!({"sequence":previous});
    };
    if let Ok(paths) = board.get().file_list() {
        if let Ok(encoded) = serde_json::to_string(&paths) {
            if !paths.is_empty() && encoded.len() <= TEXT_LIMIT {
                result["files"] = Value::String(encoded);
            }
        }
    } else if let Ok(text) = board.get_text() {
        if text.len() <= TEXT_LIMIT {
            result["text"] = Value::String(text);
        }
    } else if let Ok(image) = board.get_image() {
        if let Some(data) = encode_image(image) {
            result["image"] = Value::String(data);
        }
    }
    drop(board);
    if sequence() != Some((sequence_number, false)) {
        return json!({"sequence":previous});
    }
    result
}

fn encode_image(image: ImageData<'_>) -> Option<String> {
    if image.bytes.len() > 32 * 1024 * 1024 {
        return None;
    }
    let mut data = Vec::new();
    let mut encoder = png::Encoder::new(&mut data, image.width as u32, image.height as u32);
    encoder.set_color(png::ColorType::Rgba);
    encoder.set_depth(png::BitDepth::Eight);
    encoder
        .write_header()
        .ok()?
        .write_image_data(&image.bytes)
        .ok()?;
    if data.len() > IMAGE_LIMIT {
        return None;
    }
    Some(format!("{PREFIX}{}", STANDARD.encode(data)))
}

#[tauri::command]
pub fn copy_clip(content: String, kind: String, paste: bool) -> Result<bool, String> {
    write_clip(content, &kind)?;
    Ok(paste && crate::paste::prepare())
}

fn write_clip(content: String, kind: &str) -> Result<(), String> {
    let fail = "Gagal menyalin";
    let mut board = Clipboard::new().map_err(|_| fail)?;
    if kind == "file" && content.len() <= TEXT_LIMIT {
        let paths: Vec<String> = serde_json::from_str(&content).map_err(|_| fail)?;
        if paths.is_empty()
            || paths
                .iter()
                .any(|s| s.contains('\0') || !std::path::Path::new(s).is_absolute())
        {
            return Err(fail.into());
        }
        return board.set().file_list(&paths).map_err(|_| fail.into());
    }
    if matches!(kind, "link" | "text") && content.len() <= TEXT_LIMIT {
        return board.set_text(content).map_err(|_| fail.into());
    }
    if kind != "image" || content.len() > IMAGE_LIMIT * 2 {
        return Err(fail.into());
    }
    let data = STANDARD
        .decode(content.strip_prefix(PREFIX).ok_or(fail)?)
        .map_err(|_| fail)?;
    let mut reader = png::Decoder::new(std::io::Cursor::new(data))
        .read_info()
        .map_err(|_| fail)?;
    let size = reader
        .output_buffer_size()
        .filter(|s| *s <= 32 * 1024 * 1024)
        .ok_or(fail)?;
    let mut bytes = vec![0; size];
    let info = reader.next_frame(&mut bytes).map_err(|_| fail)?;
    if info.color_type != png::ColorType::Rgba || info.bit_depth != png::BitDepth::Eight {
        return Err(fail.into());
    }
    board
        .set_image(ImageData {
            width: info.width as usize,
            height: info.height as usize,
            bytes: Cow::Owned(bytes),
        })
        .map_err(|_| fail.into())
}
