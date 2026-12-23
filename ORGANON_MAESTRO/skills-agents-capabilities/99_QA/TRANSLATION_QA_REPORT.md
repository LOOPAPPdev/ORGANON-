# Relatório de qualidade da tradução (Fase 2, parcial)

Plugin avaliado: `pequenos-negocios`. Palavras traduzidas: 100.0%.

| Verificação | Resultado |
|---|---|
| Arquivos após a renomeação | 214 de 214 |
| Skills descobertas no Claude Code 2.1.357 | 44 de 44, com os nomes novos |
| `name` igual ao nome da pasta | 44 de 44 |
| Links Markdown internos | 0 quebrados. Há 2 textos `design.canva.ai/...` que são exemplos literais da origem, não links |
| Nomes antigos de skills | 0 |
| `claude plugin validate` | plugin e marketplace aprovados |
| Instalação pelo marketplace, em configuração isolada | ok |
| Paridade com a origem nos 211 Markdown completos | mesma quantidade de títulos, linhas de tabela e blocos de código. Diferenças aceitas: datas numéricas escritas por extenso e rótulos traduzidos |
| Descrições de ativação | 44 traduzidas, todas com até 1.024 caracteres |

## Teste de ativação

Cada frase foi enviada a um modelo real, em um turno, só com a ferramenta de skills liberada. Conectores desligados.

| Plugin e modelo | Resultado |
|---|---|
| Traduzido, modelo padrão da sessão | 17 de 18 frases ativaram a skill esperada |
| Traduzido, modelo pequeno | 7 de 16 |
| Original em inglês, modelo pequeno | 0 de 10. São as frases equivalentes às que falharam no traduzido, mais uma |

Nenhuma frase ativou uma skill errada. A frase que falhou, "veja meu e-mail", falha igual no original ("check my email"): o modelo procura antes um conector de e-mail. "Organize minha caixa de entrada" ativa `organizar-emails`.

## Contrato de contexto

O título `## Business context`, os campos e os valores salvos mudaram juntos em todos os arquivos.

| Original | Português |
|---|---|
| `## Business context` | `## Contexto do negócio` |
| Business, Size, Website, Logo | Negócio, Tamanho, Site, Logotipo |
| Top headaches, Connected tools | Principais dores, Ferramentas conectadas |
| Country, Currency, Financial year end | País, Moeda, Fim do exercício |
| Weekly cadence, Onboarded | Cadência semanal, Configurado em |
| Brand colors, Canva brand kit | Cores da marca, Kit de marca do Canva |
| Output preference, Notion destination | Preferência de saída, Destino no Notion |
| `visual artifacts`, `best for skill` | `artefatos visuais`, `o melhor para a habilidade` |

Um perfil gravado pelo plugin em inglês não é lido por este plugin. Nesse caso, rode `configurar-pequeno-negocio` de novo.

## Pendências

1. Testar a ativação das outras 27 skills e a execução completa dos fluxos. O teste cobriu só a escolha da skill.
2. Testar com conectores reais. Nenhum foi usado.
3. Traduzir os outros 21 plugins, o README da raiz e as descrições do marketplace.

## Atenção ao conteúdo

As skills de impostos usam regras federais dos EUA (1099, W-9). A tradução preserva essa lógica; ela não atende às regras fiscais brasileiras.
