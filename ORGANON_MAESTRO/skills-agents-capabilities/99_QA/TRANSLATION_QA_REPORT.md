# Relatório de qualidade da tradução (Fase 2, parcial)

Plugin avaliado: `pequenos-negocios`. Palavras traduzidas: 5.0%.

| Verificação | Resultado |
|---|---|
| Arquivos após a renomeação | 214 de 214 |
| Skills descobertas no Claude Code 2.1.357 | 44 de 44, com os nomes novos |
| `name` igual ao nome da pasta | 44 de 44 |
| Links Markdown internos | 0 quebrados |
| Nomes antigos de skills | 0. "restock" ainda aparece como verbo em textos em inglês |
| `claude plugin validate` | plugin e marketplace aprovados |
| Instalação pelo marketplace, em configuração isolada | ok |
| Paridade com a origem nos 3 Markdown completos | títulos, tabelas, listas, códigos e números iguais |
| Descrições de ativação | 44 traduzidas, todas com até 1.024 caracteres |

## Pendências

1. Traduzir o corpo de 43 skills e 166 arquivos de apoio. A lista está em `00_GOVERNANCE/TRANSLATION_MANIFEST.md`.
2. Trocar o título `## Business context` e seus campos em todos os arquivos de uma só vez. É um contrato lido por várias skills; mudar só uma parte quebraria a leitura.
3. Traduzir a seção "One connector, two registrations", citada pelo nome no roteador e no mapa de conectores.
4. Testar com um modelo se as frases em português ativam a skill certa. Só a descoberta foi testada.
5. Traduzir os outros 21 plugins.

## Atenção ao conteúdo

As skills de impostos usam regras federais dos EUA (1099, W-9). A tradução preserva essa lógica; ela não atende às regras fiscais brasileiras.
