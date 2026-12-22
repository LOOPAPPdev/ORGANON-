# Marca ÓRGANON (BRAND-1)

Fonte: Canva `DAHeZZXltuU`, lido pelo conector em 2026-12-22. Recortes da folha 2000×2000.
ÓRGANON é a marca central. POLIS, ABAP e EOP são subprodutos.

**O logo é só o escrito** (decisão do dono, 2026-12-22): sem caixa, sem quadrado, sem símbolo "Ó".

| Arquivo | Uso |
|---|---|
| `organon-wordmark.svg` | **Logo oficial**, vetor de uma cor. Fonte do `<Logo>` e do Odoo |
| `organon-wordmark.png` | Recorte do Canva: origem do vetor e logo da empresa no Odoo |
| `organon-icon-512.png` · `favicon.ico` | Ícone de app e favicon (premissa: o ícone quadrado continua só aqui) |

| `<Logo size>` | Altura | Uso |
|---|---|---|
| `sm` | 16 | rodapé, barra compacta |
| `md` | 20 | toolbar |
| `lg` | 28 | login |
| `xl` | 48 | hero, capa |

**Vetor (fato):** traçado do PNG com `scripts/vectorize.py` (potrace, 12 contornos). **Não** é o contorno original da fonte: quando o SVG ou PDF original chegar, substitua `organon-wordmark.svg` e rode o build.

| Token | Valor | Origem |
|---|---|---|
| `--color-brand-canvas` / `--color-bg` | #FBFAFA | fundo da página no Canva |
| `--color-brand-blue` / `--color-action` | #2965B0 | retângulo azul |
| `--color-brand-black` / `--color-text` | #000000 | retângulo preto |
| `--color-brand-on-blue` | branco 57 % sobre azul | texto do logo (opacidade 0,57) |
| `--color-brand-on-black` | branco 57 % sobre preto | texto do logo |
| `--color-brand-wordmark` | preto 57 % sobre o fundo | wordmark solto |

Tipografia do logo: caixa-alta com serifas finas, peso bold, letras espaçadas ("Ó R G A N O N").
Fato: o Canva expõe só o `fontRef` `YAFcfoWfqbc`, sem o nome. Hipótese: família do tipo Copperplate. Por isso o logo é vetor, não texto.
