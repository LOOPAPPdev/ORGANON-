#!/usr/bin/env python3
"""Inventory every Odoo Community module from its __manifest__.py.

Reads only manifests and the file tree (no Odoo import). Writes:
  inventory/modules.json   one record per module
  inventory/MODULES.md     table grouped by category, with reuse score

Usage: python3 -I scripts/inventory.py <odoo_core_dir> <out_dir>
"""
import ast
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

MODEL_RE = re.compile(r"""^\s*_(name|inherit)\s*=\s*(\[[^\]]*\]|['"][^'"]+['"])""", re.M)


def read_manifest(path: Path) -> dict:
    return ast.literal_eval(path.read_text(encoding="utf-8"))


def models_of(mod_dir: Path) -> tuple[list[str], list[str]]:
    """Return (models defined, models extended) from Python sources."""
    defined, extended = set(), set()
    for py in (mod_dir / "models").glob("*.py") if (mod_dir / "models").is_dir() else []:
        txt = py.read_text(encoding="utf-8", errors="ignore")
        for kind, val in MODEL_RE.findall(txt):
            names = ast.literal_eval(val)
            names = [names] if isinstance(names, str) else names
            (defined if kind == "name" else extended).update(names)
    return sorted(defined), sorted(extended - defined)


def layer(name: str, m: dict) -> str:
    if name.startswith("test_") or name.startswith("test-") or "test" in m.get("category", "").lower():
        return "test"
    if name.startswith("l10n_"):
        return "localization"
    if name.startswith(("theme_", "website_")) or m.get("category", "").startswith("Website"):
        return "website"
    if m.get("application"):
        return "application"
    if m.get("auto_install"):
        return "bridge"
    return "technical"


def main(core: Path, out: Path) -> None:
    roots = [core / "odoo" / "addons", core / "addons"]
    mods = {}
    for root in roots:
        for mf in sorted(root.glob("*/__manifest__.py")):
            d = mf.parent
            m = read_manifest(mf)
            defined, extended = models_of(d)
            mods[d.name] = {
                "name": d.name,
                "title": m.get("name", d.name),
                "summary": m.get("summary", ""),
                "category": m.get("category", "Uncategorized"),
                "license": m.get("license", "LGPL-3"),
                "application": bool(m.get("application")),
                "auto_install": bool(m.get("auto_install")),
                "depends": m.get("depends", []),
                "path": str(d.relative_to(core)),
                "layer": layer(d.name, m),
                "has_controllers": (d / "controllers").is_dir(),
                "has_static": (d / "static").is_dir(),
                "models_defined": defined,
                "models_extended": extended,
            }
    rdeps = defaultdict(set)
    for n, m in mods.items():
        for dep in m["depends"]:
            rdeps[dep].add(n)
    for n, m in mods.items():
        m["used_by"] = len(rdeps[n])
    out.mkdir(parents=True, exist_ok=True)
    (out / "modules.json").write_text(json.dumps(list(mods.values()), indent=1, ensure_ascii=False) + "\n")

    layers = Counter(m["layer"] for m in mods.values())
    lic = Counter(m["license"] for m in mods.values())
    lines = [
        "# Inventário de módulos — Odoo Community",
        "",
        "> GERADO por `odoo-eop/scripts/inventory.py`. Não edite: rode `odoo-eop/scripts/inventory.sh`.",
        "",
        f"Total: **{len(mods)}** módulos. Camadas: " + " · ".join(f"{k} {v}" for k, v in layers.most_common()) + ".",
        "",
        "Licenças: " + " · ".join(f"{k} {v}" for k, v in lic.most_common()) + ".",
        "",
        "## Top 40 por reuso (quantos módulos dependem dele)",
        "",
        "| Módulo | Título | Usado por | Modelos próprios |",
        "|---|---|---:|---:|",
    ]
    for m in sorted(mods.values(), key=lambda m: -m["used_by"])[:40]:
        lines.append(f"| `{m['name']}` | {m['title']} | {m['used_by']} | {len(m['models_defined'])} |")
    lines += ["", "## Aplicações (application=True)", "", "| Módulo | Título | Categoria | Depende de |", "|---|---|---|---|"]
    for m in sorted((m for m in mods.values() if m["layer"] == "application"), key=lambda m: m["category"]):
        lines.append(f"| `{m['name']}` | {m['title']} | {m['category']} | {', '.join(m['depends'][:6])} |")
    lines += ["", "## Todos os módulos por camada", ""]
    for lay, _ in layers.most_common():
        names = sorted(n for n, m in mods.items() if m["layer"] == lay)
        lines += [f"<details><summary><b>{lay}</b> ({len(names)})</summary>", "", ", ".join(f"`{n}`" for n in names), "", "</details>", ""]
    (out / "MODULES.md").write_text("\n".join(lines))
    print(f"inventory: {len(mods)} modules -> {out}")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())
