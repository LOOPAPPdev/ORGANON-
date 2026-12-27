# Origem do pacote

| Campo | Valor |
|---|---|
| Pacote | Senior Engineering Partner 1.28.0 |
| Autor | Brian Greenberg |
| Licença | Apache-2.0 (`LICENSE`, `NOTICE`) |
| Origem | Arquivo enviado pelo dono em 2026-12-27, igual a `legacy/abap/plugins/vendor/senior-engineering-partner` |
| Copiado | `SKILL.md`, `references/`, `scripts/`, `LICENSE`, `NOTICE`, sem alteração |
| Fora | `.github`, `evals`, `docs` e manifests do pacote: não são usados pela skill |
| Criado aqui | `references/my-environment.md` e este arquivo |
| Auditoria | Sem hooks, sem MCP, sem settings e sem caracteres invisíveis. Os scripts não rodam sozinhos |

Verificação repetível, na raiz do repositório:

```bash
(cd .claude/skills/senior-engineering-partner && sha256sum -c --quiet SHA256SUMS) && python3 -I .claude/skills/senior-engineering-partner/scripts/skill-lint.py .claude/skills/senior-engineering-partner/SKILL.md
```

Para atualizar: audite o pacote novo, troque os arquivos, gere `SHA256SUMS` e registre a versão aqui.
