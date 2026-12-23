# Relatório de integridade da importação (Fase 1)

Origem: commit `cda82fc853026cda5cfac488ea6d931cf5c89859`. Claude Code usado nos testes: 2.1.357.

| Verificação | Resultado |
|---|---|
| Arquivos copiados | 1288 de 1288 |
| SHA-256 e permissão de execução | 0 divergências |
| Arquivos a mais ou a menos | 0, exceto derivados e relatórios |
| 12 categorias pedidas | 12 presentes |
| Small Business | 214 de 214 arquivos, 44 skills |
| JSON válidos | todos |
| Links relativos em Markdown | 2.846 verificados. Só os 11 do README original em `UPSTREAM_ROOT` não resolvem; o README derivado os corrige |
| `claude plugin validate` | 22 de 22 plugins e o marketplace aprovados, com avisos |
| Descoberta no Claude Code | origem = destino: 22 plugins, 202 skills listadas, 216 itens de barra, 5 agentes |
| Instalação pelo marketplace | testada com `small-business` e `sales`, em configuração isolada |
| Arquivos preexistentes do ORGANON | nenhum alterado |
| `legacy-guard` e `ds-gate` | ok |

## Por que 256 arquivos SKILL.md e 202 skills listadas

- 27 são subskills aninhadas do `zoom-plugin`, abertas pela skill principal.
- 27 têm `user-invocable: false` na origem. Elas não entram na lista de comandos do usuário.

## Diferenças em relação à estrutura esperada

- Na versão importada, `small-business` não tem `commands/` nem `agents/`. Ele tem `skills/` e `shared/`.

## Não testado

- Execução das skills com um modelo.
- Conexão real com os serviços MCP.
- Execução dos 26 scripts Python.
- Instalação individual dos outros 20 plugins.

## Teste prévio para a Fase 2

Plugins mínimos, carregados no Claude Code 2.1.357:

| Conversão | Funciona? | Condição |
|---|---|---|
| `skills/` → `habilidades/` | Sim | declarar em `plugin.json` |
| `commands/` → `comandos/` | Sim | declarar em `plugin.json` |
| `agents/` → `agentes/` | Sim | declarar cada arquivo em `plugin.json` |
| Nome da skill, como `roteador-pequenos-negocios` | Sim | atualizar as referências |
| `SKILL.md` → `HABILIDADE.md` | **Não** | a skill não é descoberta |
| `HABILIDADE.md` + link simbólico `SKILL.md` | Sim, em Linux | não testado em Windows nem no claude.ai |
