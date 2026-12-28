#!/usr/bin/env bash
source "$(dirname "$0")/common.sh"
bash scripts/package.sh
bash scripts/dev.sh benchmark
grep -q 'CALIO PASS' dist/benchmark.log
if grep -E 'CALIO FAIL|JS ERROR|Calio/cleanup|Calio/widget|Gjs-CRITICAL|St-CRITICAL|Clutter-CRITICAL' dist/benchmark.log; then exit 1; fi
python3 - "$zipfile" <<'PY'
import json, pathlib, statistics, sys, zipfile
from datetime import datetime
samples = {}
for line in pathlib.Path('dist/benchmark.log').read_text().splitlines():
    if 'CALIO SAMPLE ' not in line: continue
    name, data = line.split('CALIO SAMPLE ')[1].split(' ',1)
    samples[name] = json.loads(data)
assert len(samples)==7 and all(len(v)==6 for v in samples.values())
p=pathlib.Path(sys.argv[1])
with zipfile.ZipFile(p) as z: size=sum(x.file_size for x in z.infolist())
out=['# Pengukuran GNOME Shell', '',datetime.now().strftime('%Y-%m-%d %H:%M'),
    '',f'Ukuran runtime {size} byte. ZIP {p.stat().st_size} byte. Cache sampul pada disk 0 byte.',
    '', 'Rerata 6 sampel per tahap, interval sekitar 1 detik. CPU dihitung terhadap satu inti. Selisih terhadap baseline.',
    '', '|Tahap|RSS Shell (MiB)|Δ MiB|CPU (%)|Δ poin %|','|---|---:|---:|---:|---:|']
for k,stage in samples.items():
    rss=statistics.mean(s['rss'] for s in stage)/1024
    cpu=statistics.mean(s['cpu'] for s in stage)
    if k=='baseline': r0,c0=rss,cpu
    out.append(f'|{k}|{rss:.2f}|{rss-r0:+.2f}|{cpu:.2f}|{cpu-c0:+.2f}|')
out+=['','Monitor virtual 1280 × 800, satu proses GNOME Shell. Tahap MPRIS menggunakan layanan uji tanpa audio. Modul uji telah dimuat saat baseline. RSS mencakup alokasi Shell, driver dan cache. Baca [metode dan batasan](PERFORMANCE.md).']
report='\n'.join(out)+'\n'
pathlib.Path('docs/BENCHMARK.md').write_text(report)
print(report)
PY
