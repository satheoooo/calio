#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod clipboard;
mod media;
mod metrics;
mod paste;

use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, WebviewWindow,
};

#[tauri::command]
fn layout(
    window: WebviewWindow,
    width: u32,
    height: u32,
    relocate: bool,
    focus: bool,
) -> tauri::Result<()> {
    let under_cursor = if relocate {
        let pos = window.cursor_position()?;
        window.monitor_from_point(pos.x, pos.y)?
    } else {
        None
    };
    let monitor = under_cursor
        .or(window.current_monitor()?)
        .or(window.primary_monitor()?);
    if let Some(monitor) = monitor {
        let area = monitor.work_area();
        let scale = monitor.scale_factor();
        let w = ((width.clamp(100, 1120) as f64 * scale).round() as u32).min(area.size.width);
        let h = ((height.clamp(30, 720) as f64 * scale).round() as u32).min(area.size.height);
        let x = area.position.x + ((area.size.width - w) / 2) as i32;
        window.set_size(PhysicalSize::new(w, h))?;
        window.set_position(PhysicalPosition::new(x, area.position.y))?;
    }
    if !window.is_visible()? {
        window.show()?;
    }
    if focus {
        window.set_focus()?;
    }
    Ok(())
}

fn open_panel(app: &AppHandle) {
    paste::remember_target();
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.emit("open-panel", ());
    }
}

#[tauri::command]
fn quit(app: AppHandle) {
    app.exit(0);
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            open_panel(app)
        }))
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);
            let open = MenuItem::with_id(app, "open", "Buka Calio", true, None::<&str>)?;
            let exit = MenuItem::with_id(app, "quit", "Keluar", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &exit])?;
            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("Calio")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => open_panel(app),
                    "quit" => app.exit(0),
                    _ => (),
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        open_panel(tray.app_handle());
                    }
                })
                .build(app)?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            layout,
            quit,
            metrics::snapshot,
            media::player,
            clipboard::read_clip,
            clipboard::copy_clip,
            paste::remember_target,
            paste::finish_paste
        ])
        .run(tauri::generate_context!())
        .expect("Calio gagal dimulai");
}
