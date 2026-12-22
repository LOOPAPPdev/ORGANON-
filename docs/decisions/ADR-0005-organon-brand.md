# ADR-0005 — Marca central ÓRGANON e paleta BRAND-1

- **Estado:** aceito
- **Data:** 2026-12-22
- **Quem decidiu:** o dono do produto, por mensagem nesta sessão ("atualizar o design system global para que tenha essa nova paleta padrão, fundo igual do Canva, cores de azul e preto"; "a marca central é ORGANON, POLIS é subproduto"; "o design system permanece, só muda o nome para ORGANON"). O agente só registra.
- **Altera:** ADR-0001 só nos valores de cor abaixo. O DS continua o mesmo pacote, agora chamado Design System ORGANON.

## Decisão
| Token | Antes (SOT Muse) | Agora (Canva `DAHeZZXltuU`) |
|---|---|---|
| `--color-bg` · `--color-on-action` · `--color-on-danger` | #FCFCFC | #FBFAFA |
| `--color-action` · `--viz-1` | #005AC0 | #2965B0 |
| `--color-text` | #111112 | #000000 |
| novos `--color-brand-*` | — | canvas, blue, black, on-blue, on-black, wordmark |

- ÓRGANON é a marca central. POLIS, ABAP e EOP são subprodutos.
- O catálogo é `/design-system`. `/polis/design-system` redireciona (301).
- O logo vem de `@organon/design-system/brand` e entra pelo componente `Logo` de `@organon/ui`, no shell web e no Odoo (`eop_theme`).

## Consequências
- O teste do DS mantém a semente do SOT e aplica só estas trocas (`BRAND_1`). Outra diferença falha.
- Contraste AA continua aprovado (teste `contraste AA dos pares semânticos`).
- Pendências: nome da fonte do logo (o Canva só expõe o `fontRef`); exportar ativos em SVG/PNG transparente (o plano Free do Canva bloqueia); rampa `--viz-2..4` ainda derivada do azul antigo.

## Emenda 1 (2026-12-22): logo só com o escrito
- **Quem decidiu:** o dono ("logo mudou", "priorize só o escrito, faça o logo com minha fonte em SVG").
- O logo é o wordmark em vetor, de uma cor. Os arquivos `organon-lockup-*` e `organon-symbol-*` saíram do pacote (estão no histórico do Git).
- `<Logo>` perdeu `variant` e `tone` e ganhou `size`. O Odoo usa o mesmo wordmark (login, barra, empresa).
- **Premissa:** o ícone de app e o favicon seguem quadrados, porque a palavra não se lê em 16–32 px.
- **Fato:** o vetor é o contorno original, extraído do PDF do Canva. A fonte é Copperplate Gothic LT Pro 31AB (resolve BRAND-1a).
- **Limite:** a fonte é licenciada; o repositório guarda só o contorno da palavra.
