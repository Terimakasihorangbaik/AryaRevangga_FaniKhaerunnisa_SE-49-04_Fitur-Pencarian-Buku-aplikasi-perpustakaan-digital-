"""Jalankan jika CSV diganti. Aplikasi dapat dibuka langsung tanpa server."""
import csv
import json
from pathlib import Path

folder = Path(__file__).resolve().parent
with (folder/'BooksDatasetClean.csv').open(encoding='utf-8-sig', newline='') as f:
    data = [[r[k].strip() or '—' for k in ('Title','Authors','Category','Publisher')]
            for r in csv.DictReader(f) if r['Title'].strip()]
with (folder/'koleksi.js').open('w',encoding='utf8') as out:
    out.write('const koleksi = [\n')
    for row in data:
        out.write(json.dumps(row,ensure_ascii=False)+',\n')
    out.write('];\n')
