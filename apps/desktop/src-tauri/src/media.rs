use serde_json::Value;

#[tauri::command]
pub async fn player(
    action: String,
    seconds: Option<f64>,
    known: Option<String>,
) -> Result<Value, String> {
    if !matches!(
        action.as_str(),
        "read" | "previous" | "toggle" | "next" | "seek"
    ) {
        return Err("Kontrol tidak tersedia".into());
    }
    let position = seconds.unwrap_or_default().clamp(0.0, 86400.0);
    tauri::async_runtime::spawn_blocking(move || {
        query(&action, position, known.as_deref()).map_err(|e| e.to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg(target_os = "macos")]
fn query(action: &str, seconds: f64, _: Option<&str>) -> std::io::Result<Value> {
    // Pass controls as arguments, never interpolate text into the automation script.
    let output = std::process::Command::new("/usr/bin/osascript")
        .args([
            "-l",
            "JavaScript",
            "-e",
            include_str!("player.js"),
            action,
            &seconds.to_string(),
        ])
        .output()?;
    if !output.status.success() {
        return Err(std::io::Error::other(
            "Izinkan Calio mengontrol pemutar di Privacy & Security → Automation.",
        ));
    }
    Ok(serde_json::from_slice(&output.stdout)?)
}

#[cfg(windows)]
fn query(action: &str, seconds: f64, known: Option<&str>) -> windows::core::Result<Value> {
    use std::time::SystemTime;
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSessionManager as SessionManager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
    };
    let manager = SessionManager::RequestAsync()?.join()?;
    let Ok(session) = manager.GetCurrentSession() else {
        return Ok(Value::Null);
    };
    let info = session.GetPlaybackInfo()?;
    let playing = info.PlaybackStatus()? == Status::Playing;
    let controls = info.Controls()?;
    let toggle = controls.IsPlayPauseToggleEnabled()?;
    if action != "read" {
        let request = match action {
            "previous" => session.TrySkipPreviousAsync()?,
            "next" => session.TrySkipNextAsync()?,
            "seek" => session.TryChangePlaybackPositionAsync((seconds * 1e7) as i64)?,
            _ if toggle => session.TryTogglePlayPauseAsync()?,
            _ if playing => session.TryPauseAsync()?,
            _ => session.TryPlayAsync()?,
        };
        return Ok(Value::Bool(request.join()?));
    }
    let meta = session.TryGetMediaPropertiesAsync()?.join()?;
    let title = meta.Title()?.to_string();
    if title.is_empty() {
        return Ok(Value::Null);
    }
    let artist = meta.Artist()?.to_string();
    let album = meta.AlbumTitle()?.to_string();
    let source = session.SourceAppUserModelId()?.to_string();
    let id = format!("{source}\n{artist}\n{album}\n{title}");
    let mut duration = 0.0;
    let mut position = 0.0;
    if let Ok(timeline) = session.GetTimelineProperties() {
        duration = timeline.EndTime()?.Duration as f64 / 1e7;
        position = timeline.Position()?.Duration as f64 / 1e7;
        if playing {
            let now = SystemTime::now()
                .duration_since(SystemTime::UNIX_EPOCH)
                .unwrap_or_default()
                .as_secs_f64();
            let updated = timeline.LastUpdatedTime()?.UniversalTime as f64 / 1e7 - 11644473600.0;
            let rate = info
                .PlaybackRate()
                .and_then(|rate| rate.Value())
                .unwrap_or(1.0);
            if updated > 0.0 {
                position += (now - updated).max(0.0) * rate;
            }
        }
    }
    let art = if known == Some(id.as_str()) {
        None
    } else {
        artwork(&meta).ok()
    };
    Ok(serde_json::json!({
        "id": id, "title": title, "artist": artist, "album": album,
        "source": source, "art": art, "duration": duration, "position": position, "playing": playing,
        "previous": controls.IsPreviousEnabled()?, "next": controls.IsNextEnabled()?,
        "seek": controls.IsPlaybackPositionEnabled()?,
        "toggle": toggle || if playing { controls.IsPauseEnabled()? } else { controls.IsPlayEnabled()? }
    }))
}

#[cfg(windows)]
fn artwork(
    meta: &windows::Media::Control::GlobalSystemMediaTransportControlsSessionMediaProperties,
) -> windows::core::Result<String> {
    use base64::{engine::general_purpose::STANDARD, Engine};
    use windows::Storage::Streams::DataReader;
    let stream = meta.Thumbnail()?.OpenReadAsync()?.join()?;
    let size = stream.Size()?;
    if size == 0 || size > 2 * 1024 * 1024 {
        return Ok(String::new());
    }
    let reader = DataReader::CreateDataReader(&stream.GetInputStreamAt(0)?)?;
    let mut bytes = vec![0; reader.LoadAsync(size as u32)?.join()? as usize];
    reader.ReadBytes(&mut bytes)?;
    let mime = if bytes.starts_with(b"\x89PNG") {
        "image/png"
    } else {
        "image/jpeg"
    };
    Ok(format!("data:{mime};base64,{}", STANDARD.encode(bytes)))
}
