"""Escreve illustrations/svg/<slug>.svg para cada slug pendente com composição (não sobrescreve SVG existente).
Uso: python3 build_batch.py [--force]"""
import json, sys, zlib, pathlib
from compose_a import C as A
from compose_b import C as Bc

HERE = pathlib.Path(__file__).resolve().parent
SVG = HERE.parent / 'svg'
MAN = HERE.parent / 'manifest.json'
COMP = {**A, **Bc}

doc = json.loads(MAN.read_text(encoding='utf-8'))
force = '--force' in sys.argv
only = set(next((a for a in sys.argv if a.startswith('--only=')), '--only=').split('=', 1)[1].split(',')) - {''}
written, missing = [], []
for it in doc['items']:
    s = it['slug']
    out = SVG / f'{s}.svg'
    if only and s not in only:
        continue
    if out.exists() and not (force and s in COMP and it['origem'].startswith('lote')):
        continue
    if s not in COMP:
        missing.append(s); continue
    seed = zlib.crc32(s.encode()) % 97 + 1
    body = '\n'.join(COMP[s])
    out.write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
<defs><filter id="rough-{s}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="{seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.5"/></filter></defs>
<g filter="url(#rough-{s})">
{body}
</g></svg>
''', encoding='utf-8')
    it['status'] = 'rascunho'
    it['origem'] = f"lote {it['lote']} (comando_handoff_geracao_em_lote), gerado em 2026-12-22"
    written.append(s)
MAN.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'escritos: {len(written)} · sem composição: {missing}')
