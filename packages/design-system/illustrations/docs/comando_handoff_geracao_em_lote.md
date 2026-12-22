# Comando de handoff: geração em lote dos 200 ícones

## 1. Estratégia recomendada

**SVG-first, com um componente React único e um sprite.** Cada ícone é um SVG pequeno, escrito a partir do manifest, validado por script e publicado como `<Icon name="agua-potavel" />`.

| Critério | A. Imagem por IA + vetorização | **B. SVG autoral em lote (recomendado)** | C. Ilustrador |
|---|---|---|---|
| Consistência entre 200 ícones | Baixa a média (varia por geração) | **Alta** (mesmos tokens, mesma grade, mesmo filtro) | Alta |
| Custo por ícone | Médio, mais retrabalho de limpeza | **Baixo** (~1,2 mil tokens por ícone) | Alto |
| Peso do arquivo | Alto depois de vetorizar | **≤ 4 KB** | Variável |
| Tema/dark mode e cores por token | Difícil | **Fácil** | Fácil |
| Acessibilidade e manutenção | Média | **Alta** (alt vem do manifest) | Alta |
| Fidelidade ao visual pintado | Alta | Média (o filtro de borda rugosa aproxima) | Alta |
| Direitos e debate sobre IA | Mais exposto | Menos exposto, mas defina política interna | Mais seguro |

Minha recomendação: **B para os 200**, e **C (ilustrador) para uns 10 ícones de capa** que precisem de acabamento artesanal. Não testei a qualidade final: ela só se confirma depois que você aprovar os âncoras (etapa 2).

**Por que um sprite e um componente, em vez de 200 componentes React:** um componente só mantém o bundle pequeno, gera o tipo `IconName` automaticamente e permite carregar o sprite uma vez com cache. Se o sprite passar de ~150 KB comprimido, divida por categoria. Se precisar de tree-shaking por ícone, gere componentes com SVGR a partir da mesma pasta `icons/`.

## 2. Fluxo completo

| Etapa | O que acontece | Portão de saída |
|---|---|---|
| 0. Setup | Copiar `kit/`, confirmar `tokens.css` com as cores oficiais | Paleta aprovada |
| 1. Lista-alvo | Cruzar o manifest com a lista de políticas e instituições brasileiras; marcar `adaptacao_br`; acrescentar as lacunas | Manifest final (CSV/JSON) |
| 2. Âncoras | Gerar 6 ícones de famílias diferentes: um glifo (`agua-potavel`), um em quadro (`pronto-atendimento`), uma colagem (`bairro-cidade`), uma pessoa (`familia-cuidado`), um animal (`animais-domesticos-gatos`), um prédio (`escola-estudante`) | **Você aprova o estilo** |
| 3. Lotes | 10 lotes de 20 por afinidade de categoria, com o guia de estilo + 2 âncoras como exemplos fixos | Lint sem erro |
| 4. QA automático | `lint_icons.py`: paleta, viewBox, tamanho, elementos proibidos, ids | 0 FAIL |
| 5. Revisão visual | Folha de contato por lote (grade 5×4 em 3 tamanhos: 32, 64, 128 px) | Aprovação por ícone |
| 6. Build | `build_sprite.py` gera `dist/sprite.svg` e `src/icon-names.ts` | Relatório de cobertura |
| 7. Publicação | `Gallery.tsx` para revisão; documentação com slug, alt e uso | Revisão de acessibilidade |

**Agrupamento dos lotes (afinidade temática):** 1 saúde (lote 1+2) · 2 saúde mental, pessoas, assistência · 3 educação, serviços, comunicação · 4 habitação · 5 instituições, justiça, participação · 6 transporte · 7 energia, água, saneamento · 8 meio ambiente, animais, agropecuária · 9 dados, economia, tecnologia, ciência · 10 território, lazer, defesa, emergências, interface.

## 3. Comando (cole e adapte)

```text
/design-handoff-batch

PAPEL
Você é ilustrador de sistema de ícones para sites do governo brasileiro.

ENTRADA
- icones_manifest.json: use somente os itens do lote <N> (20 itens).
- Cada item tem: slug, categoria, significado, alt, elementos (referência visual),
  adaptacao_br (se houver, siga-a em vez de "elementos").
- Âncoras aprovados: icons/<ancora-1>.svg e icons/<ancora-2>.svg. Imite o estilo, não copie a composição.

ESTILO (obrigatório)
- Colagem de formas planas recortadas, bordas levemente irregulares, sem contorno uniforme.
- viewBox="0 0 96 96", ícone centralizado ocupando 70–80% da área.
- Paleta fechada: #E2452F, #2F55C9, #1B1E6B, #111111, #F2C230, #3E7A4A, #FFFFFF.
  Vermelho e azul dominam; amarelo e verde só como acento.
- Aplicar um filtro de borda rugosa (feTurbulence baseFrequency 0.05 + feDisplacementMap scale 2.5)
  num <g> com id "rough-<slug>", como em icons/agua-potavel.svg.
- Sem gradiente, sombra, texto, imagem embutida ou script.
- Pessoas: figuras de blocos, sem traços de rosto. Animais: perfil lateral, cor chapada.
- Contexto brasileiro: sem bandeira, símbolo ou paisagem dos EUA.

RESTRIÇÕES TÉCNICAS
- Arquivo por ícone: icons/<slug>.svg, no máximo 4 KB e 40 elementos.
- Não inventar slugs; não gerar ícones fora do lote.

SAÍDA
1. Os arquivos SVG do lote.
2. Rode: python scripts/lint_icons.py. Corrija os FAIL e repita até zerar.
3. Rode: python scripts/build_sprite.py.
4. Responda só com: lista de slugs gerados, FAILs corrigidos, e dúvidas de interpretação
   (itens de confiança "baixa" no manifest: escolha uma leitura e marque-a).
```

## 4. Eficiência de custo

- **Slugs repetidos:** 15 slugs terminam em número (`casa-2`, `casa-3`, `unidade-federativa-2`). Renomeie na etapa 1, porque variantes de casa, mapa e pulmão precisam de nomes que digam a diferença.
- **Prefixo fixo:** guia de estilo + 2 âncoras + regras no início do prompt, igual em todos os lotes, para aproveitar cache de prompt.
- **Lotes de 20:** permitem revisão visual rápida e limitam o retrabalho. Se um lote falhar, só ele se repete.
- **Lint antes do olho humano:** a revisão visual só vê o que já passou nas regras mecânicas.
- **Ordem:** comece pelos itens de confiança alta, deixe os de baixa para o fim, depois de revisar o original.

## 5. Estrutura do kit (`kit/`)

```text
kit/
├─ icones_manifest.json      200 itens (slug, categoria, significado, alt, elementos, adaptacao_br)
├─ tokens.css                cores e tamanhos
├─ icons/                    um SVG por slug (2 exemplos de teste)
├─ scripts/lint_icons.py     validação de estilo
├─ scripts/build_sprite.py   gera dist/sprite.svg e src/icon-names.ts
├─ src/Icon.tsx              componente único com acessibilidade
├─ src/Gallery.tsx           galeria por categoria para revisão
└─ dist/sprite.svg
```

Uso no React:

```tsx
import { Icon } from './Icon';

<Icon name="agua-potavel" size="lg" />                // role="img", alt vem do manifest
<Icon name="apoio" decorative />                      // aria-hidden, ao lado de texto
<Icon name="apoio" label="Apoio às famílias" />       // alt personalizado
```

**O que testei:** os dois scripts rodam e passam com os 2 SVGs de exemplo (`agua-potavel`, `apoio`). **O que não testei:** o componente React e a galeria (não compilei o TypeScript aqui) e a renderização do filtro de borda em navegadores.

## 6. Acessibilidade e governança

- Ícone que informa algo: `role="img"` com alt em português que descreve a **política**, não o desenho.
- Ícone decorativo ao lado de texto: `decorative`.
- Contraste mínimo 3:1 contra o fundo (WCAG 1.4.11); teste vermelho sobre azul-escuro no modo escuro.
- Registre no repositório a origem de cada ícone (referência na grade, geração própria) e a política de uso de IA do órgão.
- Se o site seguir o Padrão Digital de Governo, use este kit só para ilustração temática e mantenha os ícones de interface do padrão (confirmar no manual vigente).
