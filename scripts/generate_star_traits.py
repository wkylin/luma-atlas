"""Generate explicitly sourced, incomplete trait flags from the audited HYG v4.0 cross-match."""
import csv, gzip, json, re, sys
from pathlib import Path

with Path('docs/data/star-catalogue-audit.csv').open(encoding='utf-8', newline='') as f:
    audit = list(csv.DictReader(f))
with gzip.open(sys.argv[1], 'rt', encoding='utf-8', newline='') as f:
    stars = {row['hip']: row for row in csv.DictReader(f) if row['hip']}
variables = [row['project_name'] for row in audit if stars[row['hip']]['var']]
spectroscopic = [row['project_name'] for row in audit if re.search(r'\bSB\b', stars[row['hip']]['spect'], re.I)]
# Independently checked well-known multiple systems; source citations in docs/star-data-and-projection.md.
additional_multiple = ['Regulus', 'Algieba', 'Sirius', 'Castor', 'Algol']
output = Path('src/atlas/data/starTraits.ts')
output.write_text('// Derived from HYG v4.0; these flags are incomplete. See docs/star-data-and-projection.md.\n'
                  'const variable = new Set<string>(' + json.dumps(variables, ensure_ascii=False) + ');\n'
                  'const multiple = new Set<string>(' + json.dumps(sorted(set(spectroscopic + additional_multiple)), ensure_ascii=False) + ');\n'
                  'export function starTraits(name: string) { return { variable: variable.has(name), multiple: multiple.has(name) }; }\n', encoding='utf-8')
print(f'Generated {len(variables)} variability flags and {len(set(spectroscopic + additional_multiple))} multiple-system flags.')
