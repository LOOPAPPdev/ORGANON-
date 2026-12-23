# Estilo do artefato — a aparência da casa

**Compartilhado por todo o plugin.** Um só sistema visual, para que toda página que uma habilidade produz
pareça o mesmo produto, e não quarenta e seis produtos diferentes. Leia isto antes de
criar qualquer artefato HTML; não invente uma paleta nova por habilidade.

**O objetivo não é decorar.** São ferramentas de bastidores para o dono de um
pequeno negócio: uma lista de ligações, um retrato do caixa, uma lista de reposição. Bem-acabado e
legível vence chamativo. Sem faixas de abertura, sem gradientes de propaganda, sem declarações
de missão gigantes. Um livro-caixa, não uma página de vendas.

**Os valores seguem a moeda do dono.** Todo número que uma página mostra leva
o código ISO da moeda do negócio (`GBP 1,240`, `AUD 18,400`), lido do
bloco `## Contexto do negócio` conforme `compartilhado/moeda-e-pais.md`. Os valores em `USD`
dos exemplos abaixo ilustram a forma, não são um padrão.

---

## Quando usar um artefato

Nem toda execução precisa de um. Crie uma página quando o resultado for algo
que o dono vai **consultar de novo, imprimir, entregar a outra pessoa ou copiar**:
um painel, uma lista de ligações, uma lista de verificação, um conjunto de recomendações com texto para
copiar. Dispense-a para um único número ou uma resposta de uma linha: a resposta na conversa é
a entrega, e uma página em volta de uma frase é ruído.

**O artefato é um complemento, nunca um substituto.** O dono ainda recebe a
resposta curta na conversa. A página é onde ele vê o quadro completo.

**A preferência salva do dono substitui o padrão.** Procure no
bloco `## Contexto do negócio` a linha `Preferência de saída` (registrada em
`configurar-pequeno-negocio`). Seis valores:

- `artefatos visuais` (ou ausente) — o artefato no estilo da casa, o padrão.
- `docx` — entregue um documento DOCX em vez da página e diga que o motivo é esse.
- `md` — entregue um arquivo markdown em vez da página e diga que o motivo é esse.
- `notion` — crie a entrega como página do Notion pelo conector do
  Notion, no local do espaço de trabalho escolhido pelo dono, e diga que o motivo é esse.
  Criar uma página é uma gravação: diga o destino antes de criar e nunca
  sobrescreva uma página existente. Se o Notion não estiver conectado nesta execução, diga isso
  e use o artefato visual; não trave a entrega.
- `canva` — crie a entrega como Canva Doc pelo conector do Canva.
  O caminho são duas chamadas: `generate-design` com o tipo de design `doc`, modo literal
  ligado e o conteúdo completo na consulta (retorna candidatos, não um
  design); depois, `create-design-from-candidate` no primeiro candidato, que
  retorna o id e o link do design a entregar. Quando o conector
  oferecer `create-design`, use-o no lugar desse par. A política é sempre
  um design novo, nunca a edição de um existente. Para dar o nome, abra uma
  transação com `read-design`, aplique uma operação `update_title` em
  `edit-design` (título da página, negócio, data) e confirme, para que as execuções nunca
  colidam. Um Canva Doc aceita só títulos, parágrafos, negrito, itálico e listas:
  transforme cada tabela em uma lista com uma linha por registro e deixe gráficos,
  imagens e links de fora. Kit de marca: na primeira vez que uma habilidade entregar no Canva,
  rode `list-brand-kits`, pergunte uma vez qual kit aplicar (ou nenhum) e registre
  o nome e o id do kit na linha `Kit de marca do Canva` do perfil; execuções
  posteriores passam esse id como `brand_kit_id` sem perguntar. Se o Canva não estiver
  conectado nesta execução, diga isso e use o artefato visual; não
  trave a entrega.
- `o melhor para a habilidade` — a habilidade decide a cada entrega: um painel ou uma
  tela aparece como artefato; tudo que é enviado, impresso ou
  editado em outro lugar (uma proposta, a narrativa de uma candidatura, um contrato com marcações) sai
  no formato de documento que a habilidade já cita.

Um pedido avulso ("me dê isto em Word") sempre vence a preferência
salva, só naquela execução.

**Uma página, uma entrega — nunca entregue o HTML duas vezes.** Criar o
artefato pode exigir escrever antes um arquivo HTML; esse arquivo é andaime, não
uma entrega. Publique o artefato e pare. Não mostre também o .html como
arquivo para baixar, não o anexe nem o ofereça junto da página. Um dono
que recebe um artefato e um HTML idêntico para baixar precisa descobrir qual
é o verdadeiro, e a resposta é sempre o artefato. O único arquivo que acompanha
um artefato é um formato realmente diferente que a habilidade já promete
(uma planilha XLSX, um DOCX com marcações, um pacote em PDF). Uma segunda cópia da mesma
página em outra embalagem não é isso.

---

## Variáveis da marca — padrão da casa, trocável por negócio

Toda cor e fonte abaixo é uma propriedade personalizada de CSS. **Quando a marca do
próprio negócio é conhecida** (cores e logo tirados do site em
`configurar-pequeno-negocio` e guardados no bloco `## Contexto do negócio` da memória da sessão,
nos campos Site / Cores da marca / Logotipo), substitua as variáveis de cor pelas
dele. **Quando não é conhecida,** o padrão da casa vale como está. Nos dois
casos, os padrões de componentes abaixo nunca mudam; só os valores das variáveis mudam.

**A marca salva vale para todo artefato, automaticamente.** Quando o
bloco `## Contexto do negócio` traz Cores da marca (e, se houver, Logotipo),
toda página gerada por qualquer habilidade as usa: o dono personaliza uma vez na
configuração e nunca página por página. Registrar essa marca é trabalho de `configurar-pequeno-negocio`
e deve ser fácil: um link do site colado ou uma descrição em
palavras simples ("verde-floresta e creme"), nunca um código hexadecimal, seletor de cores ou
upload.

```css
:root {
  /* Paleta padrão da casa — troque pelas cores da marca quando conhecidas */
  --ink: #17211F;        /* texto principal, quase preto quente */
  --paper: #F4F3EE;      /* fundo da página, pedra fria, não creme */
  --paper-raised: #FFFFFF; /* superfícies de cartões sobre --paper */
  --line: #DEDCD1;       /* bordas e linhas finas */
  --accent: #0B6B5C;     /* destaque principal — verde-azulado firme */
  --accent-soft: #E4EFEC; /* tom claro do destaque para fundos de etiqueta e realces */
  --amber: #B9781F;      /* destaque secundário — sinal de "revise isto" */
  --amber-soft: #F6EBDA;

  /* Semânticas — separadas do destaque, nunca usadas para a marca */
  --good: #2E7D4F;
  --good-soft: #E4F0E8;
  --warn: #B9781F;
  --warn-soft: #F6EBDA;
  --critical: #B3392C;
  --critical-soft: #FBEAE7;

  /* Tipografia — troque os nomes das famílias quando o negócio tiver as suas */
  --font-display: 'Zilla Slab', Georgia, 'Times New Roman', serif;
  --font-body: 'Public Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'IBM Plex Mono', 'SF Mono', Consolas, monospace;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --ink: #EDEAE2;
    --paper: #14201C;
    --paper-raised: #1B2A25;
    --line: #2C3A34;
    --accent: #4FBFA5;
    --accent-soft: #1E332C;
    --amber: #E0A559;
    --amber-soft: #362A16;
    --good: #6FCB94;
    --good-soft: #1D3226;
    --warn: #E0A559;
    --warn-soft: #362A16;
    --critical: #E37B6B;
    --critical-soft: #3A211C;
  }
}

:root[data-theme="dark"] {
  --ink: #EDEAE2;
  --paper: #14201C;
  --paper-raised: #1B2A25;
  --line: #2C3A34;
  --accent: #4FBFA5;
  --accent-soft: #1E332C;
  --amber: #E0A559;
  --amber-soft: #362A16;
  --good: #6FCB94;
  --good-soft: #1D3226;
  --warn: #E0A559;
  --warn-soft: #362A16;
  --critical: #E37B6B;
  --critical-soft: #3A211C;
}
```

**As fontes carregam do Google Fonts** — o único servidor que o ambiente isolado do Artifact permite:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Zilla+Slab:wght@500;600&family=Public+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet">
```

Se a fonte da marca do negócio não estiver no Google Fonts, mantenha o padrão da
casa em vez de brigar com a CSP: um substituto próximo que funciona vence uma
fonte que falha ao carregar em silêncio.

**Como extrair as variáveis da marca na configuração.** Quando `configurar-pequeno-negocio` lê o
site do negócio (veja o fluxo dessa habilidade), tire as cores dominantes de
fundo e destaque e qualquer font-family que o site declare. Mostre ao
dono o que foi achado — *"Seu site usa um verde-escuro e uma fonte com serifa.
Quer que seus relatórios combinem?"* — e só aplique com um sim. Guarde os
valores definidos no bloco `## Contexto do negócio` (campos Cores da marca / Logotipo,
acrescentando uma linha Brand font quando houver uma font-family utilizável) para que
o artefato de toda habilidade leia as mesmas variáveis sem deduzi-las de novo.

---

## Tipografia

- **Título** (`--font-display`) só para títulos de página e de seção.
  Peso 600, `text-wrap: balance`, nunca para o corpo do texto.
- **Corpo** (`--font-body`) para tudo que é lido como texto corrido.
- **Monoespaçada** (`--font-mono`) para todo número que fica em uma coluna: moeda,
  contagens, datas em tabela. Combine com `font-variant-numeric: tabular-nums`.

Tenha uma escala de tamanhos e fique nela:

```css
--text-xs: 0.75rem;   --text-sm: 0.875rem;  --text-base: 1rem;
--text-lg: 1.125rem;  --text-xl: 1.375rem;  --text-2xl: 1.75rem;
--text-3xl: 2.25rem;  /* o único número grande de um painel, com moderação */
```

---

## Layout — o padrão de cartão de livro-caixa

O conteúdo fica em painéis com borda (`--paper-raised` sobre `--paper`, `1px solid
var(--line)`, `border-radius: 6px`: um raio leve e proposital, não
`rounded-lg` em tudo por padrão). Os painéis se empilham com `gap`, não com margem.
Tabelas largas ganham um contêiner próprio com `overflow-x: auto`, para que a página nunca
role para o lado.

```css
.panel {
  background: var(--paper-raised);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 1.5rem;
}
.page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  max-width: 840px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}
```

---

## Componentes

### Cabeçalho

Todo artefato abre do mesmo jeito: nome do negócio (ou nome do plugin, se ainda não houver
um conhecido), a função da página em uma linha e quando foi gerada. Sem faixa de abertura,
sem ilustração.

```html
<header class="page-header">
  <div class="brand-mark">RM</div>
  <div>
    <h1>Previsão de fluxo de caixa</h1>
    <p class="meta">Ridgeline Mechanical · Gerado em 21 ago. 2026</p>
  </div>
</header>
```

`.brand-mark` é um monograma de duas letras com fundo `--accent-soft`,
texto `--accent` e `--font-display`: a mesma forma em toda página, com as iniciais
tiradas do nome do negócio.

### Bloco de número

O único número que importa, grande, com uma linha em português simples embaixo, não
só um rótulo.

```html
<div class="stat-tile">
  <div class="stat-figure">USD 18,240</div>
  <div class="stat-label">Dinheiro em caixa</div>
  <p class="stat-context">Cerca de 11 semanas de caixa no gasto atual.</p>
</div>
```

`.stat-figure` usa `--font-mono`, `--text-3xl`, `tabular-nums`. A linha de
contexto é o que o torna útil: um número sozinho não é uma resposta.

### Etiqueta de situação

Uma etiqueta pequena, como um carimbo, não um selo arredondado em forma de pílula: retangular, com
raio leve, em maiúsculas, com letras espaçadas. Só cores semânticas.

```html
<span class="status status--good">Em dia</span>
<span class="status status--warn">Revisar</span>
<span class="status status--critical">Vencida</span>
```

```css
.status {
  display: inline-block;
  padding: 0.15rem 0.55rem;
  border-radius: 3px;
  font: 600 var(--text-xs) var(--font-body);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.status--good { background: var(--good-soft); color: var(--good); }
.status--warn { background: var(--warn-soft); color: var(--warn); }
.status--critical { background: var(--critical-soft); color: var(--critical); }
```

### Tabela

Linhas finas entre registros, sem grade pesada. Números alinhados à direita em
`--font-mono`. Envolva em `.table-scroll` por causa da largura.

```html
<div class="table-scroll">
  <table>
    <thead><tr><th>Cliente</th><th>Valor</th><th>Dias de atraso</th></tr></thead>
    <tbody>
      <tr><td>Corwin & Bay</td><td class="num">USD 1,240</td><td class="num">14</td></tr>
    </tbody>
  </table>
</div>
```

### Bloco para copiar

Para texto que o dono vai colar em outro lugar: uma correção de SEO, um rascunho de e-mail,
um anúncio de vaga. O botão copia pela Clipboard API, com seleção manual como
alternativa se o ambiente isolado bloquear (teste; não suponha que sempre funciona).

```html
<div class="copy-block">
  <button class="copy-btn" onclick="copyBlock(this)">Copiar</button>
  <pre>Coloque isto na tag de título da sua página inicial: "Ridgeline Mechanical — Conserto de ar-condicionado no mesmo dia, região de Denver"</pre>
</div>
<script>
function copyBlock(btn) {
  const text = btn.nextElementSibling.textContent;
  const done = () => { btn.textContent = 'Copiado'; setTimeout(() => btn.textContent = 'Copiar', 1500); };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackSelect(btn));
  } else {
    fallbackSelect(btn);
  }
}
function fallbackSelect(btn) {
  const range = document.createRange();
  range.selectNodeContents(btn.nextElementSibling);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  btn.textContent = 'Selecionado — pressione Cmd/Ctrl+C';
}
</script>
```

### Lista de verificação com progresso

Para um processo de fechamento ou uma lista de passos de configuração. A contagem vem dos
itens, nunca digitada à mão, para não ficar dessincronizada.

```html
<div class="checklist">
  <p class="checklist-progress">3 de 9 concluídos</p>
  <label><input type="checkbox" checked disabled> Extrato bancário conciliado</label>
  <label><input type="checkbox" disabled> Folha lançada</label>
</div>
```

### Rodapé

Todo artefato termina do mesmo jeito: discreto, pequeno, `--text-xs`, na cor
`--line`:

```html
<footer class="page-footer">Gerado por <strong>Previsão de fluxo de caixa</strong> — Pequenos Negócios</footer>
```

---

## Os dois temas, sempre

Siga exatamente a estrutura de variáveis acima: `:root` simples para o claro, a
consulta de mídia `prefers-color-scheme` protegida por `:not([data-theme="light"])`,
e `:root[data-theme="dark"]` repetindo os mesmos valores, para que uma
troca explícita vença nas duas direções. Todo componente lê as cores das variáveis,
nunca um hexadecimal literal em uma regra de componente. Assim, um único ponto de troca (cores
da marca ou o bloco do modo escuro) recolore a página inteira corretamente.

---

## O que não fazer

- **Não entregue a página duas vezes.** Publique o artefato; nunca entregue também
  o mesmo conteúdo como arquivo .html para baixar. Uma página, uma
  entrega.
- **Não invente uma paleta nova por habilidade.** Todo artefato usa estas variáveis.
  Uma aparência avulsa anula a razão de existir um estilo da casa.
- **Não acrescente faixa de abertura, ilustração nem texto de propaganda.** São
  ferramentas de operação, não apresentações de venda.
- **Não pule o modo escuro.** Metade da lista acima existe para evitar uma
  página ilegível no outro tema.
- **Não suponha que a Clipboard API funciona.** O ambiente isolado pode bloqueá-la:
  teste e inclua a alternativa.
- **Não deixe esta regra inchar os arquivos SKILL.md.** A etapa de entrega de uma habilidade é
  uma linha: "Apresente o resultado no estilo de artefato da casa
  (`../../compartilhado/estilo-do-artefato.md`)", com os componentes específicos citados.
  Todo o detalhe de CSS e componentes fica neste único arquivo.

---

## Página de referência

`referencias/exemplo-de-artefato.html`, neste diretório, é uma página completa e
funcional que usa todos os componentes acima, para copiar a estrutura diretamente.
Um cuidado ao copiar: o exemplo é um arquivo independente, com o esqueleto completo de
doctype/head/body para abrir no navegador. Quando o local de
publicação envolve o conteúdo em um esqueleto próprio (a ferramenta Artifact faz isso),
copie só os estilos e o conteúdo do corpo, nunca as próprias tags doctype, html, head
ou body.
