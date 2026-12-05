"""Export a compact HYG v4.0 J2000 subset; source and CC BY-SA attribution in docs."""
import csv, gzip, json, sys
from pathlib import Path

stars = []
with gzip.open(sys.argv[1], 'rt', encoding='utf-8', newline='') as f:
    for row in csv.DictReader(f):
        if not row['ra'] or not row['dec'] or not row['mag'] or row['id'] == '0':
            continue
        mag = float(row['mag'])
        if mag > 6.5:
            continue
        color = float(row['ci']) if row['ci'] else None
        stars.append([round(float(row['ra']), 6), round(float(row['dec']), 6), round(mag, 2), None if color is None else round(color, 2)])
path = Path('public/catalogue/hyg-v40-bright.json')
path.parent.mkdir(parents=True, exist_ok=True)
path.write_text(json.dumps(stars, separators=(',', ':')), encoding='utf-8')
print(f'Wrote {len(stars)} HYG entries to {path}')
