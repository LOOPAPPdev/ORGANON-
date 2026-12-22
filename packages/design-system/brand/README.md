# Marca ÓRGANON (BRAND-1)

Fonte: Canva `DAHeZZXltuU`, lido pelo conector em 2026-12-22. Recortes da folha 2000×2000.
ÓRGANON é a marca central. POLIS, ABAP e EOP são subprodutos.

| Arquivo | Uso |
|---|---|
| `organon-lockup-blue.png` | Marca principal sobre fundos claros |
| `organon-lockup-black.png` | Marca sobre fundos escuros ou em impressão P&B |
| `organon-symbol-blue.png` · `organon-symbol-black.png` | Símbolo "Ó" (app, avatar, espaço curto) |
| `organon-wordmark.png` | Wordmark sem fundo (cabeçalhos, rodapés) |
| `organon-icon-512.png` · `favicon.ico` | Ícone de app e favicon |
| `organon-lockup-{blue,black}.svg` · `organon-symbol-{blue,black}.svg` | **Vetor** usado pelo `<Logo>` (nítido em qualquer densidade) |

**Vetores (fato):** feitos a partir dos PNG oficiais com `scripts/vectorize.py` (2026-12-22, auditoria P6): letras traçadas com potrace, fundo e quadrado como retângulos exatos. Diferença medida contra o PNG: 0,04–0,74 % dos pixels. Os cantos agora são transparentes. **Não** são o vetor original do Canva: quando o arquivo original existir, substitua estes quatro SVG.

| Token | Valor | Origem |
|---|---|---|
| `--color-brand-canvas` / `--color-bg` | #FBFAFA | fundo da página no Canva |
| `--color-brand-blue` / `--color-action` | #2965B0 | retângulo azul |
| `--color-brand-black` / `--color-text` | #000000 | retângulo preto |
| `--color-brand-on-blue` | branco 57 % sobre azul | texto do logo (opacidade 0,57) |
| `--color-brand-on-black` | branco 57 % sobre preto | texto do logo |
| `--color-brand-wordmark` | preto 57 % sobre o fundo | wordmark solto |

Tipografia do logo: caixa-alta com serifas finas, peso bold, letras espaçadas ("Ó R G A N O N").
Fato: o Canva expõe só o `fontRef` `YAFcfoWfqbc`, sem o nome. Hipótese: família do tipo Copperplate. Por isso o logo é imagem, não texto.
Limitação: recortes de JPG; as bordas têm leve ruído. Pendência: exportar SVG/PNG do Canva (o plano Free não exporta fundo transparente).
