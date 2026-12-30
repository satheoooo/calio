use std::sync::Mutex;

// Only the window observed before opening Calio can receive this one paste.
static TARGET: Mutex<Option<native::Target>> = Mutex::new(None);
static PENDING: Mutex<Option<(native::Target, i64, std::time::Instant)>> = Mutex::new(None);

#[tauri::command]
pub fn remember_target() {
    *TARGET.lock().unwrap() = native::foreground().filter(|t| t.pid != std::process::id());
    PENDING.lock().unwrap().take();
}

pub fn prepare() -> bool {
    let target = TARGET.lock().unwrap().take();
    let (Some(target), Some((serial, false))) = (target, super::clipboard::sequence()) else {
        return false;
    };
    let Some(front) = native::foreground() else {
        return false;
    };
    if front != target && (front.pid != std::process::id() || !target.activate()) {
        return false;
    }
    *PENDING.lock().unwrap() = Some((target, serial, std::time::Instant::now()));
    true
}

#[tauri::command]
pub fn finish_paste() -> bool {
    let Some((target, serial, start)) = PENDING.lock().unwrap().take() else {
        return false;
    };
    start.elapsed().as_millis() < 800
        && super::clipboard::sequence() == Some((serial, false))
        && native::foreground() == Some(target)
        && target.send()
}

#[cfg(windows)]
mod native {
    use windows::Win32::{
        Foundation::HWND,
        UI::{Input::KeyboardAndMouse::*, WindowsAndMessaging::*},
    };

    #[derive(Clone, Copy, PartialEq)]
    pub struct Target {
        handle: isize,
        pub pid: u32,
    }

    pub fn foreground() -> Option<Target> {
        unsafe {
            let hwnd = GetForegroundWindow();
            let mut pid = 0;
            GetWindowThreadProcessId(hwnd, Some(&mut pid));
            if pid == 0 {
                return None;
            }
            let mut buf = [0; 80];
            let n = GetClassNameW(hwnd, &mut buf);
            let name = String::from_utf16_lossy(&buf[..n.max(0) as usize]);
            if matches!(
                name.as_str(),
                "Shell_TrayWnd"
                    | "Shell_SecondaryTrayWnd"
                    | "NotifyIconOverflowWindow"
                    | "Progman"
                    | "WorkerW"
            ) {
                return None;
            }
            Some(Target {
                handle: hwnd.0 as isize,
                pid,
            })
        }
    }
    impl Target {
        pub fn activate(self) -> bool {
            unsafe {
                let hwnd = HWND(self.handle as _);
                let mut pid = 0;
                GetWindowThreadProcessId(hwnd, Some(&mut pid));
                self.pid == pid
                    && IsWindowVisible(hwnd).as_bool()
                    && SetForegroundWindow(hwnd).as_bool()
            }
        }
        pub fn send(self) -> bool {
            let key = |vk, flags| INPUT {
                r#type: INPUT_KEYBOARD,
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: vk,
                        dwFlags: flags,
                        ..Default::default()
                    },
                },
            };
            let keys = [
                key(VK_CONTROL, Default::default()),
                key(VK_V, Default::default()),
                key(VK_V, KEYEVENTF_KEYUP),
                key(VK_CONTROL, KEYEVENTF_KEYUP),
            ];
            unsafe {
                if [VK_CONTROL, VK_SHIFT, VK_MENU, VK_LWIN, VK_RWIN, VK_V]
                    .iter()
                    .any(|k| GetAsyncKeyState(k.0 as i32) < 0)
                {
                    return false;
                }
                let sent = SendInput(&keys, std::mem::size_of::<INPUT>() as i32);
                if sent > 0 && sent < 4 {
                    SendInput(&keys[2..], std::mem::size_of::<INPUT>() as i32);
                }
                sent == 4
            }
        }
    }
}

#[cfg(target_os = "macos")]
mod native {
    use core_graphics::{
        event::{CGEvent, CGEventFlags},
        event_source::{CGEventSource, CGEventSourceStateID},
    };
    use objc2_app_kit::{NSApplicationActivationOptions, NSRunningApplication, NSWorkspace};
    #[link(name = "ApplicationServices", kind = "framework")]
    extern "C" {
        fn AXIsProcessTrusted() -> bool;
    }

    #[derive(Clone, Copy, PartialEq)]
    pub struct Target {
        pub pid: u32,
    }

    pub fn foreground() -> Option<Target> {
        let pid = NSWorkspace::sharedWorkspace()
            .frontmostApplication()?
            .processIdentifier();
        (pid > 0).then_some(Target { pid: pid as u32 })
    }
    impl Target {
        pub fn activate(self) -> bool {
            NSRunningApplication::runningApplicationWithProcessIdentifier(self.pid as i32)
                .is_some_and(|app| app.activateWithOptions(NSApplicationActivationOptions::empty()))
        }
        pub fn send(self) -> bool {
            if !unsafe { AXIsProcessTrusted() } {
                return false;
            }
            let key = |down| {
                CGEvent::new_keyboard_event(
                    CGEventSource::new(CGEventSourceStateID::HIDSystemState)?,
                    0x09,
                    down,
                )
            };
            let (Ok(down), Ok(up)) = (key(true), key(false)) else {
                return false;
            };
            for event in [down, up] {
                event.set_flags(CGEventFlags::CGEventFlagCommand);
                event.post_to_pid(self.pid as i32);
            }
            true
        }
    }
}
