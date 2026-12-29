use serde_json::{json, Value};
use std::sync::{LazyLock, Mutex};
use std::time::Instant;
use sysinfo::{Disks, Networks, System};

struct Counters {
    system: System,
    networks: Networks,
    last: Option<Instant>,
}

static COUNTERS: LazyLock<Mutex<Counters>> = LazyLock::new(|| {
    Mutex::new(Counters {
        system: System::new(),
        networks: Networks::new(),
        last: None,
    })
});

fn battery_info() -> Option<Value> {
    let manager = battery::Manager::new().ok()?;
    let cell = manager.batteries().ok()?.flatten().next()?;
    Some(json!({
        "charge": cell.state_of_charge().value * 100.0,
        "health": cell.state_of_health().value * 100.0,
        "state": format!("{:?}", cell.state()),
        "watts": cell.energy_rate().value.abs(),
        "seconds": cell.time_to_empty().or_else(|| cell.time_to_full()).map(|t| t.value),
    }))
}

fn sample() -> Value {
    let mut data = COUNTERS.lock().unwrap_or_else(|e| e.into_inner());
    data.system.refresh_cpu_usage();
    data.system.refresh_memory();
    data.networks.refresh(true);
    let elapsed = data
        .last
        .replace(Instant::now())
        .map(|t| t.elapsed().as_secs_f64().max(0.01));
    let mut down = 0;
    let mut up = 0;
    for (_, net) in &data.networks {
        down += net.received();
        up += net.transmitted();
    }
    let system = &data.system;
    let volume = std::env::current_exe().ok().and_then(|path| {
        let disks = Disks::new_with_refreshed_list();
        let disk = disks
            .list()
            .iter()
            .filter(|d| path.starts_with(d.mount_point()))
            .max_by_key(|d| d.mount_point().as_os_str().len())?;
        Some(json!({"total":disk.total_space(), "free":disk.available_space()}))
    });
    json!({
        "cpu": elapsed.map(|_| system.global_cpu_usage()),
        "model": system.cpus().first().map(|c| c.brand()),
        "cores": system.cpus().iter().map(|c| c.cpu_usage()).collect::<Vec<_>>(),
        "memory": system.used_memory(), "total": system.total_memory(),
        "uptime": System::uptime(), "disk": volume, "battery": battery_info(),
        "download": elapsed.map(|s| down as f64/s), "upload": elapsed.map(|s| up as f64/s)
    })
}

#[tauri::command]
pub async fn snapshot() -> Result<Value, String> {
    tauri::async_runtime::spawn_blocking(sample)
        .await
        .map_err(|e| e.to_string())
}
