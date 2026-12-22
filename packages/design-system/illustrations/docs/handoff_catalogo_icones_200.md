# Handoff Spec: Catálogo de ícones de políticas públicas (lotes 1 e 2: 200 ícones)

## Visão geral

**Origem.** A imagem `IMG_7241.jpeg` é uma grade de 35 colunas × 20 linhas (700 ícones) do sistema de ilustração do **Performance.gov**, criado pela Pentagram (equipe de Paula Scher) para o governo dos EUA. Segundo o case da Pentagram e o post do próprio Performance.gov, o governo não tem departamento de arte nem verba para ilustradores, então a equipe criou o sistema com Midjourney treinado em arte original do projeto: mais de 1.500 ícones, e cerca de 1.000 saídas citadas no post oficial. O objetivo era ligar metas estratégicas (saúde, habitação, educação etc.) a imagens da vida pública, organizando a informação por tema e não por órgão. O projeto gerou polêmica no meio de design pelo uso de IA generativa (Creative Bloq, Fast Company).

**Seu objetivo.** Catalogar os ícones por significado para reproduzir um conjunto próprio, diverso, para sites do governo brasileiro: políticas públicas e instituições sociais do cotidiano.

**Escopo.** Lote 1: linhas 1 e 2 completas + linha 3, colunas 1–30 (100 ícones, em ordem). Lote 2: 100 ícones **escolhidos por cobertura temática** nas linhas 3 a 16 (seção "Lote 2"). IDs seguem o seu CSV (`IMG7241-LL-CC`).

**Limites desta leitura.** A imagem é pequena (1640×886; cada ícone tem ~40 px). Classifiquei por inspeção ampliada 5×. Confiança: 34 alta, 36 média, 30 baixa. Os de baixa estão marcados `review_required = sim` no CSV.

## Estilo visual (para reproduzir)

| Atributo | Especificação |
|---|---|
| Técnica | Colagem/guache: formas planas recortadas, bordas irregulares, textura de pincel seco, sem contorno uniforme |
| Fundo | Branco, ícone centralizado, ~70–80% da célula |
| Composição | 3 famílias: (a) glifo isolado, (b) glifo em quadro de cor chapada (pulmões, moeda, carro), (c) colagem de blocos geométricos (bairros, cidades) |
| Paleta | Vermelho-laranja dominante, azul real e azul-noite; amarelo e verde só como acento; preto para silhueta e contraste |
| Perspectiva | Frontal ou perfil, sem sombra projetada, sem gradiente |
| Pessoas | Figuras sem rosto detalhado, formadas por blocos de cor; rostos só nos retratos |
| Animais | Perfil lateral, cor chapada (vermelho ou azul) |

### Tokens de cor (aproximados)

Medi a mediana por matiz na imagem, que está comprimida em JPEG e por isso sai mais apagada do que o olho vê. Os valores "sugerido" são ajustes meus; confirme com o arquivo vetorial ou amostrando o original.

| Token | Medido | Sugerido | Uso |
|---|---|---|---|
| `icon-red` | #AD4137 | #E2452F | Destaque principal, corações, casas, animais |
| `icon-blue` | #365AA1 | #2F55C9 | Corpo de ícones, água, saúde |
| `icon-navy` | #222768 | #1B1E6B | Silhuetas, contraste, prédios |
| `icon-ink` | #120B17 | #111111 | Sombras, linhas, mapas |
| `icon-yellow` | — | #F2C230 | Acento pontual (moeda, mão, cartela) |
| `icon-green` | — | #3E7A4A | Acento raro (casas rurais) |
| `bg` | #FFFFFF | #FFFFFF | Fundo |

## Taxonomia encontrada (100 ícones)

| Categoria | Qtde | Uso sugerido no gov.br |
|---|---|---|
| habitação | 18 | Habitação, moradia popular, regularização fundiária, urbanismo |
| forma abstrata | 9 | Decorativo ou marcador neutro; evitar como ícone de serviço |
| saúde | 9 | SUS, saúde mental, saúde da mulher e da criança, medicamentos |
| pessoas e comunidade | 8 | Assistência social, famílias, diversidade, cidadania |
| meio ambiente | 6 | Meio ambiente, florestas, clima, biomas |
| instituições e governo | 6 | Órgãos públicos, serviços ao cidadão |
| educação | 5 | Educação básica e superior, leitura, bibliotecas |
| energia e clima | 5 | Energia, clima, meteorologia |
| agropecuária | 5 | Agricultura, pecuária, pesca, agricultura familiar |
| economia e finanças | 4 | Benefícios sociais, renda, tributos, poupança |
| território | 4 | Estados e regiões (substituir por mapas das UFs brasileiras) |
| animais | 4 | Bem-estar animal, fauna, zoonoses |
| tecnologia e conectividade | 3 | Governo digital, inclusão digital, internet |
| trabalho e indústria | 3 | Trabalho, indústria, obras, desenvolvimento econômico |
| dados e indicadores | 3 | Transparência, painéis, estatísticas |
| transporte | 2 | Transporte, mobilidade, aviação civil |
| participação cívica | 2 | Voto, ouvidoria, participação social |
| desastres e emergências | 1 | Defesa civil, queimadas, emergências |
| cultura e religião | 1 | Patrimônio, cultura, igrejas |
| mobilidade e sinalização | 1 | Localização, sinalização, mapas |
| justiça | 1 | Justiça, direitos, defensoria |

**Leitura:** a grade mistura temas de política federal dos EUA (habitação, saúde, meio ambiente) com formas genéricas. `habitação` tem 18 ícones porque o sistema precisa variar muito o mesmo tema para evitar repetição.

## Catálogo do lote 1

Colunas: ID, categoria, significado provável, o que se vê, confiança. Alternativas e variantes estão no CSV.

| ID | Categoria | Significado | Elementos visíveis | Conf. |
|---|---|---|---|---|
| 01-01 | habitação | casa / abrigo | casa verde de telhado em A com faixas pretas horizontais | média |
| 01-02 | transporte | aviação / transporte aéreo | avião azul-escuro de perfil | alta |
| 01-03 | tecnologia e conectividade | telecomunicações / satélite | antena parabólica azul sobre monte amarelo | média |
| 01-04 | tecnologia e conectividade | internet / conectividade sem fio | símbolo wi-fi azul | alta |
| 01-05 | trabalho e indústria | planejamento técnico / engenharia | compasso e lápis cruzados, vermelho e azul | média |
| 01-06 | educação | leitura / educação básica | livro aberto azul | alta |
| 01-07 | habitação | comunidade / bairro | colagem de casas coloridas (vermelho, azul, amarelo) | média |
| 01-08 | forma abstrata | marcador / ponto genérico | círculo azul-escuro com textura de pincel | baixa |
| 01-09 | habitação | edifício / construção | bloco vermelho em forma de casa estreita com traços diagonais | baixa |
| 01-10 | tecnologia e conectividade | busca / acesso externo | quadro vermelho com seta azul diagonal e lupa | baixa |
| 01-11 | saúde | saúde mental / neurologia | cérebro vermelho e azul com linhas de energia | média |
| 01-12 | saúde | saúde cardiovascular | coração anatômico vermelho e azul | alta |
| 01-13 | saúde | saúde respiratória | pulmões azuis em quadro laranja | alta |
| 01-14 | saúde | medicamentos / farmácia | frasco azul com cruz branca e tampa vermelha | alta |
| 01-15 | economia e finanças | benefício financeiro / renda | moeda laranja com $ e escudo amarelo | média |
| 01-16 | território | unidade federativa (silhueta) | silhueta preta/azul/laranja de estado (parece Oklahoma, EUA) | baixa |
| 01-17 | território | unidade federativa (silhueta) | silhueta de estado com borda irregular (parece Oklahoma, EUA) | baixa |
| 01-18 | meio ambiente | árvore / arborização | árvore de copa azul e tronco vermelho | alta |
| 01-19 | meio ambiente | vegetação / bosque | copa azul-escura densa e recortada | média |
| 01-20 | meio ambiente | palmeira / litoral | forma vermelha em guarda-sol sobre base preta | baixa |
| 01-21 | meio ambiente | florestas / reflorestamento | três pinheiros azuis | alta |
| 01-22 | pessoas e comunidade | diversidade / grupos populacionais | colagem de rostos escuros sobre fundo vermelho | média |
| 01-23 | energia e clima | energia solar / sol | sol de raios finos com centro laranja | alta |
| 01-24 | energia e clima | calor / alerta | estrela de pontas vermelha | média |
| 01-25 | meio ambiente | clima árido / semiárido | cacto azul sobre linha vermelha | alta |
| 01-26 | saúde | saúde mental / neurociência | cérebro azul e vermelho com halo | média |
| 01-27 | agropecuária | pecuária / bovinos | cabeça de boi azul sobre triângulo vermelho | alta |
| 01-28 | habitação | bairro / cidade (colagem) | colagem geométrica preto/vermelho/azul com casa central | média |
| 01-29 | agropecuária | pecuária leiteira / gado | vaca azul de perfil | alta |
| 01-30 | habitação | bairro / cidade (colagem) | colagem de blocos com casas e janelas | média |
| 01-31 | animais | animais domésticos / cães | cão vermelho de patas azuis em pé | alta |
| 01-32 | agropecuária | pesca / pescado | peixe vermelho-laranja estilizado | alta |
| 01-33 | pessoas e comunidade | cidadão / trabalhador | figura de cabeça azul e corpo em blocos vermelhos | baixa |
| 01-34 | animais | fauna silvestre | cabeça de animal vermelha de orelhas pontudas | baixa |
| 01-35 | agropecuária | lavoura / campo | faixa azul-escura com listras verticais | baixa |
| 02-01 | desastres e emergências | incêndio / erupção | explosão vermelho-laranja com chamas ao redor de abertura escura | média |
| 02-02 | saúde | cuidado / doação | coração dividido em azul e vermelho | média |
| 02-03 | saúde | saúde materna e infantil | figura azul embalando bebê, painel de texto e círculo | alta |
| 02-04 | pessoas e comunidade | família / cuidado | duas figuras sobrepostas, vermelha e azul | média |
| 02-05 | instituições e governo | sede de governo / prédio público | fachada branca com colunas em quadro azul | média |
| 02-06 | instituições e governo | prédio público / instituição | edifício laranja com portal azul-escuro | baixa |
| 02-07 | instituições e governo | prédio público clássico | fachada branca sobre fundo laranja | média |
| 02-08 | cultura e religião | patrimônio histórico / catedral | torres góticas azuis sobre base | média |
| 02-09 | energia e clima | clima / previsão do tempo | nuvem azul com sol laranja | alta |
| 02-10 | trabalho e indústria | indústria / fábrica | chaminés vermelhas sobre linhas de água | média |
| 02-11 | trabalho e indústria | emprego / trabalho | maleta vermelha com faixa amarela | alta |
| 02-12 | pessoas e comunidade | acolhimento / apoio social | duas figuras se abraçando, azul e vermelho | alta |
| 02-13 | habitação | prédio residencial / vida urbana | edifício azul de janelas brancas com antena | alta |
| 02-14 | habitação | casa | casa de telhado preto e portas azuis | alta |
| 02-15 | habitação | bairro / comunidade | colagem de casas coloridas | média |
| 02-16 | habitação | lar / moradia | casa em colagem com sol amarelo | média |
| 02-17 | educação | livros / acervo | livros vermelhos e azuis inclinados | baixa |
| 02-18 | educação | livros / conhecimento | pilha de livros azul-escuro e vermelho | baixa |
| 02-19 | forma abstrata | documentos / tecnologia (incerto) | faixas vermelhas e azuis sobrepostas | baixa |
| 02-20 | dados e indicadores | estatísticas / indicadores | barras pretas, azuis e laranja | média |
| 02-21 | dados e indicadores | documentos / telas | quadros vermelhos sobrepostos | baixa |
| 02-22 | educação | escola / estudante | mochila azul com lápis vermelhos | alta |
| 02-23 | pessoas e comunidade | retrato / cidadão | rosto de cabelo escuro sobre fundo vermelho | média |
| 02-24 | pessoas e comunidade | casal / parceria | duas figuras, preta e laranja | média |
| 02-25 | agropecuária | trabalhador rural | figura vermelha de chapéu de abas largas | média |
| 02-26 | pessoas e comunidade | retrato com folha (incerto) | figura de chapéu verde e vermelho sobre fundo vermelho | baixa |
| 02-27 | saúde | saúde respiratória | pulmões azuis em quadro marrom | alta |
| 02-28 | economia e finanças | poupança / orçamento familiar | cofrinho vermelho com $ sobre pilha azul | alta |
| 02-29 | território | unidade federativa (silhueta) | silhueta preta/azul de estado (parece Massachusetts, EUA) | média |
| 02-30 | forma abstrata | montanha / geometria | triângulo vermelho | baixa |
| 02-31 | forma abstrata | montanha / geometria | triângulo azul-escuro | baixa |
| 02-32 | instituições e governo | acesso / convergência (incerto) | dois painéis azuis com setas convergindo | baixa |
| 02-33 | habitação | casa | casa azul simples de telhado preto | alta |
| 02-34 | economia e finanças | pagamento / benefício (incerto) | faixas horizontais vermelho/preto/azul | baixa |
| 02-35 | habitação | edifício / moradia | edifício azul com lateral vermelha | baixa |
| 03-01 | forma abstrata | prêmio / reconhecimento (incerto) | taça dourada em moldura azul-escura | baixa |
| 03-02 | dados e indicadores | orçamento / proporção | pizza azul e laranja | alta |
| 03-03 | forma abstrata | símbolo de linhas | linhas vermelhas em ramificação | baixa |
| 03-04 | forma abstrata | montanha / geometria | triângulo azul | baixa |
| 03-05 | instituições e governo | emblema / marco | círculo azul-escuro com símbolo vermelho | baixa |
| 03-06 | instituições e governo | tribunal / banco / instituição | templo clássico de colunas brancas | alta |
| 03-07 | habitação | casa rural | casa verde sobre fundo verde | média |
| 03-08 | habitação | casa / celeiro | construção vermelha com porta escura | média |
| 03-09 | habitação | casa (com letra P) | casa azul com letra P | baixa |
| 03-10 | meio ambiente | clima árido / semiárido | cacto azul com sol laranja | alta |
| 03-11 | habitação | casa / garagem | telhado azul com faixas escuras | média |
| 03-12 | habitação | casa de tijolos | casa vermelha de telhado preto | média |
| 03-13 | habitação | casa | casa verde escura de telhado verde-oliva | alta |
| 03-14 | habitação | casa | casa laranja com parte azul e janela branca | média |
| 03-15 | mobilidade e sinalização | localização / sinalização | placa azul com marcador vermelho | baixa |
| 03-16 | território | unidade federativa (silhueta) | silhueta preta de estado (parece Missouri, EUA) | baixa |
| 03-17 | animais | cavalo / equinos | cabeça de cavalo vermelha | média |
| 03-18 | pessoas e comunidade | cidadão | figura em pé azul e vermelha | média |
| 03-19 | participação cívica | diálogo / participação | pessoa azul com círculo/balão vermelho | média |
| 03-20 | educação | ensino superior / formatura | capelo azul | alta |
| 03-21 | participação cívica | voto / juramento / voluntariado | mão amarela em círculo azul | média |
| 03-22 | forma abstrata | cúpula / semicírculo | semicírculo laranja sobre sombra | baixa |
| 03-23 | energia e clima | sol nascente / queimada (incerto) | explosão preta sobre faixas laranja | baixa |
| 03-24 | justiça | justiça / equilíbrio | balança de dois pratos com esferas laranja e base azul | alta |
| 03-25 | saúde | saúde respiratória | pulmões com traqueia em quadro azul | alta |
| 03-26 | economia e finanças | moeda / finanças | moeda laranja com $ em quadro azul | alta |
| 03-27 | transporte | transporte rodoviário / trânsito | carro branco frontal em quadro azul | alta |
| 03-28 | forma abstrata | círculo / sol | círculo vermelho | baixa |
| 03-29 | energia e clima | sol / roda (incerto) | círculo de raios pretos com centro azul | média |
| 03-30 | animais | animais domésticos / cães | cão vermelho sentado | alta |

## Componente: ficha de ícone

| Prop | Tipo | Notas |
|---|---|---|
| `id` | string | `IMG7241-LL-CC` ou ID novo do seu acervo |
| `categoria` | enum | uma da taxonomia acima |
| `significado` | string | rótulo curto, 1–3 palavras para busca |
| `alt` | string | texto alternativo em pt-BR, ≤ 125 caracteres |
| `variantes` | string[] | IDs da mesma família (ex.: casas, pulmões) |
| `tamanho` | `sm` 32 / `md` 64 / `lg` 128 | `spacing`: usar tokens, não px solto |
| `formato` | svg | entregar vetorial; PNG só como prévia |

## Estados e casos limite

- **Sem ícone específico:** usar fallback neutro (ícone `forma abstrata` não serve como serviço; criar um ícone genérico de "serviço público").
- **Variantes:** sempre exibir 2–3 variantes por tema (casa, pulmões, bairro) para evitar repetição em páginas de listagem.
- **Território:** as silhuetas de estado desta grade são dos EUA (Oklahoma, Massachusetts e Missouri, com confiança baixa/média). Para o Brasil, será preciso produzir as 27 UFs e as 5 regiões.
- **Elementos culturais:** cacto/deserto, chapéu de vaqueiro, cardinal e bandeiras remetem aos EUA. Trocar por símbolos locais (cerrado, caatinga, manguezal, mandacaru, jangada).
- **Ícones de baixa confiança:** 30 dos 100; revisar antes de usar como referência de significado.

## Acessibilidade

- Todo ícone decorativo: `aria-hidden="true"`. Ícone que carrega significado: `role="img"` + `aria-label`.
- Nunca usar cor como único sinal; vermelho e azul precisam de contraste ≥ 3:1 contra o fundo (WCAG 1.4.11).
- Texto alternativo em português, descrevendo a política pública, não o desenho ("Saúde da mulher e da criança", não "figura azul com bebê").
- Colagens detalhadas perdem legibilidade abaixo de 48 px; definir tamanho mínimo ou versão simplificada.

## Pontos de atenção para uso em governo

1. **Não reutilizar os ícones originais.** São obra da Pentagram para o governo dos EUA; use esta grade como referência de **significado e estilo**, não como fonte de arquivos.
2. **Origem por IA.** O sistema original foi gerado com Midjourney e causou debate público. Se você for gerar com IA, defina antes a política de uso, direitos autorais e revisão humana do órgão.
3. **Padrão visual do governo federal.** Conferir o Padrão Digital de Governo (gov.br) antes de fixar paleta e estilo.
4. **Diversidade de representação.** Para o seu contexto, planejar variações de pele, idade, deficiência, gênero e território nos ícones de pessoas.

## Lote 2: 100 ícones estratégicos

### Critérios de seleção

1. **Um por tema.** Escolhi um ícone por política pública ou instituição, e deixei de fora variantes quase idênticas (casas, pulmões, cérebros, triângulos).
2. **Rotina do cidadão.** Priorizei o que aparece no dia a dia: atendimento, água, transporte, escola, saúde, benefícios, documentos, ouvidoria.
3. **Reprodutíveis e legíveis.** Preferi formas simples e reconhecíveis em 48 px. A confiança é 38 alta, 52 média e 10 baixa.
4. **Âncoras de estilo.** Incluí colagens (6-19, 9-7) para mostrar a família visual mais complexa.
5. **Adaptáveis ao Brasil.** Marquei na coluna `adaptacao_br` o que tem símbolo dos EUA para trocar (Capitólio, Casa Branca, mapa dos EUA, ônibus escolar, bonde).
6. **Não escolhi** silhuetas de estados dos EUA nem emblemas sem significado claro.

### Cobertura por categoria (200 ícones)

| Categoria | Lote 1 | Lote 2 | Total |
|---|---|---|---|
| habitação | 18 | 8 | 26 |
| saúde | 9 | 10 | 19 |
| pessoas e comunidade | 8 | 7 | 15 |
| instituições e governo | 6 | 9 | 15 |
| meio ambiente | 6 | 5 | 11 |
| transporte | 2 | 7 | 9 |
| educação | 5 | 4 | 9 |
| forma abstrata | 9 | 0 | 9 |
| energia e clima | 5 | 4 | 9 |
| serviços e atendimento | 0 | 9 | 9 |
| animais | 4 | 4 | 8 |
| território | 4 | 3 | 7 |
| agropecuária | 5 | 2 | 7 |
| dados e indicadores | 3 | 3 | 6 |
| economia e finanças | 4 | 1 | 5 |
| água e saneamento | 0 | 5 | 5 |
| tecnologia e conectividade | 3 | 1 | 4 |
| trabalho e indústria | 3 | 1 | 4 |
| participação cívica | 2 | 2 | 4 |
| lazer, esporte e cultura | 0 | 3 | 3 |
| ciência e tecnologia | 0 | 3 | 3 |
| desastres e emergências | 1 | 1 | 2 |
| justiça | 1 | 1 | 2 |
| comunicação | 0 | 2 | 2 |
| cultura e religião | 1 | 0 | 1 |
| mobilidade e sinalização | 1 | 0 | 1 |
| defesa e segurança | 0 | 1 | 1 |
| alimentação | 0 | 1 | 1 |
| assistência social | 0 | 1 | 1 |
| relações internacionais | 0 | 1 | 1 |
| interface | 0 | 1 | 1 |

### Catálogo do lote 2

| ID | Categoria | Significado | Elementos visíveis | Conf. | Adaptação BR |
|---|---|---|---|---|---|
| 3-33 | habitação | edifício comunitário / escola de bairro | casa de telhado triangular vermelho sobre base azul com três janelas | média | Adaptar para UBS ou escola municipal |
| 4-3 | meio ambiente | biodiversidade marinha / tartaruga | tartaruga vista de cima em azul e laranja | alta | Tartaruga-marinha brasileira |
| 4-4 | serviços e atendimento | aprovação / conclusão | marca de verificação amarela sobre quadro azul-claro | média | — |
| 4-10 | saúde | saúde mental / cuidado | cabeça azul de perfil com cruz branca | alta | — |
| 4-13 | lazer, esporte e cultura | esporte / conquista | troféu azul | alta | — |
| 4-17 | pessoas e comunidade | diversidade (abstrata) | círculo azul, semicírculo amarelo e triângulo preto lado a lado | baixa | — |
| 4-18 | instituições e governo | estação / prédio público de acesso | arco vermelho com fachada branca e colunas azuis | baixa | — |
| 4-23 | transporte | transporte individual / carro | sedan azul-escuro de perfil | alta | — |
| 5-2 | defesa e segurança | forças armadas / defesa | busto de soldado de capacete verde | alta | Uniforme das Forças Armadas brasileiras |
| 5-3 | serviços e atendimento | prazo / tempo de espera | ampulheta azul em quadro vermelho | média | — |
| 5-5 | dados e indicadores | meta / objetivo | alvo vermelho com anel | média | — |
| 5-7 | pessoas e comunidade | família / proteção da infância | adulto e criança de mãos dadas, azul e vermelho | alta | — |
| 5-12 | educação | escrita / alfabetização | lápis grande vermelho e azul | média | — |
| 5-13 | serviços e atendimento | ouvidoria / atendimento | balão de fala vermelho com barras brancas | média | — |
| 5-14 | educação | escola / universidade pública | prédio branco de colunas em quadro azul sobre base vermelha | média | — |
| 5-18 | transporte | transporte ferroviário / metrô | trem azul-escuro de perfil | alta | — |
| 5-19 | energia e clima | energia elétrica / transmissão | torre de transmissão azul | média | — |
| 5-24 | pessoas e comunidade | infância / criança | criança azul de perfil com mão levantada | média | — |
| 5-26 | pessoas e comunidade | mulher / cidadã | busto de mulher azul com coque | média | — |
| 5-27 | tecnologia e conectividade | serviços digitais / computador | monitor laranja com tela | alta | — |
| 5-28 | água e saneamento | abastecimento / reservatório | recipiente azul com água | média | — |
| 5-29 | alimentação | alimentação / merenda | maçã vermelha com folha | alta | Trocar por frutas brasileiras (banana, mamão, caju) |
| 6-1 | dados e indicadores | desempenho / medidor | velocímetro azul e vermelho | média | — |
| 6-6 | dados e indicadores | indicadores / gráfico de barras | barras vermelhas em quadro azul | alta | — |
| 6-7 | energia e clima | frio / inverno | triângulo azul acima de floco de neve | média | Contexto da região Sul; considerar geada |
| 6-8 | saúde | cuidado / saúde geral | coração vermelho com listras escuras | alta | — |
| 6-9 | saúde | maternidade / cuidado materno | figura azul com bebê no colo | média | — |
| 6-10 | serviços e atendimento | envio / crescimento | seta preta em quadro amarelo | média | — |
| 6-19 | habitação | cidade (colagem) | grade de colagem de prédios coloridos | média | Família 'colagem'; âncora de estilo |
| 6-20 | pessoas e comunidade | usuário / perfil | busto azul-claro | alta | — |
| 6-22 | transporte | logística / transporte de cargas | caminhão azul-escuro | média | — |
| 6-23 | animais | animais domésticos / gatos | gato amarelo | alta | — |
| 6-28 | saúde | pronto atendimento / hospital | cruz amarela em quadro azul | alta | Alinhar com a sinalização do SUS |
| 6-34 | animais | aves / fauna silvestre | pássaro vermelho sobre bloco azul | alta | Trocar por ave brasileira (sabiá, tucano) |
| 7-12 | saúde | gestação / pré-natal | figura vermelha em quadro azul | média | — |
| 7-17 | transporte | transporte coletivo / ônibus | ônibus ou van azul de perfil | média | — |
| 7-19 | animais | aves / paz (incerto) | pássaro cinza-azulado em voo | média | — |
| 7-20 | instituições e governo | edifício institucional / escola | prédio laranja com bandeira no topo | média | — |
| 7-21 | assistência social | ajuda / mão estendida | mão azul aberta com a palma para cima | média | — |
| 7-22 | ciência e tecnologia | pesquisa / instrumento (incerto) | instrumento vermelho e azul inclinado | baixa | — |
| 7-25 | educação | transporte escolar | ônibus escolar vermelho e amarelo | alta | Ônibus escolar brasileiro é amarelo; ajustar |
| 7-26 | transporte | transporte público urbano | bonde ou trólebus vermelho | alta | Trocar por ônibus/BRT/VLT |
| 8-2 | território | cidade portuária / orla | prédios com reflexo em listras | baixa | — |
| 8-4 | desastres e emergências | incêndio / defesa civil | casa com chamas | média | — |
| 8-8 | participação cívica | diálogo / debate | dois perfis face a face, laranja e preto | média | — |
| 8-13 | transporte | rodovias / infraestrutura viária | estrada em perspectiva, azul e vermelha | alta | — |
| 8-14 | saúde | exames de imagem / diagnóstico | aparelho de tomografia em azul e vermelho | média | — |
| 8-18 | ciência e tecnologia | ciência e tecnologia / espaço | foguete vermelho em quadro azul | alta | — |
| 8-27 | serviços e atendimento | acesso / entrada | porta azul em quadro | média | — |
| 8-28 | saúde | tratamento / medicamentos | cruz, comprimidos e figura azul | média | — |
| 8-31 | comunicação | comunicação / mensagem | balão de fala azul | alta | — |
| 9-1 | habitação | habitação coletiva | prédio vermelho de janelas em quadro azul | média | — |
| 9-2 | instituições e governo | prédio institucional (hospital ou escola) | prédio branco de janelas em quadro vermelho | média | — |
| 9-4 | território | cidade / urbanismo | skyline azul com sol vermelho | alta | — |
| 9-5 | energia e clima | petróleo e gás | plataforma vermelha sobre água | média | — |
| 9-6 | transporte | transporte marítimo / portos | navio com chaminés | média | — |
| 9-7 | habitação | bairro (colagem) | colagem de blocos com casa e figuras | média | Família 'colagem'; âncora de estilo |
| 9-12 | trabalho e indústria | servidor público / profissional | figura de terno em colagem | média | — |
| 9-19 | instituições e governo | parceria / acordo | aperto de mãos em preto e azul | alta | — |
| 9-21 | serviços e atendimento | formulário / documento | prancheta azul com linhas | alta | — |
| 9-22 | economia e finanças | pagamento / cartão | carteira ou cartão vermelho e azul | média | — |
| 9-25 | relações internacionais | relações exteriores / mundo | globo azul com continentes laranja | média | — |
| 9-33 | serviços e atendimento | documentos / arquivo | pilha de papéis azul | média | — |
| 10-2 | habitação | moradia / família | casa com figura vermelha ao lado | média | — |
| 10-4 | meio ambiente | ilhas / litoral | ilhas com palmeiras vermelhas sobre água azul | média | — |
| 10-5 | meio ambiente | oceano / costa | sol e ondas azuis | alta | — |
| 10-9 | habitação | bairro / vila | casas alinhadas sobre faixa vermelha | baixa | — |
| 10-20 | saúde | rins / doação de órgãos | rim com tubos e faixas amarelas | média | — |
| 10-24 | ciência e tecnologia | pesquisa científica (microscópio) | microscópio vermelho e azul | média | — |
| 10-26 | instituições e governo | Poder Legislativo | cúpula rosa e azul (Capitólio dos EUA) | alta | Trocar pelo Congresso Nacional |
| 10-34 | energia e clima | petróleo / gota escura | gota preta | média | — |
| 10-35 | água e saneamento | água / gota | gota azul sobre linha | alta | — |
| 11-4 | água e saneamento | água potável / torneira | torneira azul com gota | alta | — |
| 11-5 | água e saneamento | saneamento / tubulação | cano azul em L | média | — |
| 11-8 | comunicação | campanha / comunicação pública | megafone vermelho em quadro azul | alta | — |
| 11-9 | lazer, esporte e cultura | náutica / turismo | veleiro vermelho e azul | alta | — |
| 11-10 | lazer, esporte e cultura | música / cultura | nota musical vermelha em quadro azul | alta | — |
| 11-20 | habitação | atendimento domiciliar / lar | casa com pessoa na porta | média | — |
| 12-2 | instituições e governo | tribunal / banco | prédio azul de colunas brancas | média | — |
| 12-5 | pessoas e comunidade | família | adultos e criança em colagem | média | — |
| 12-7 | território | mapa nacional | mapa dos EUA em azul e vermelho | alta | Trocar pelo mapa do Brasil |
| 12-18 | pessoas e comunidade | comunidade diversa | grupo de figuras em colagem | média | — |
| 12-28 | justiça | sistema prisional / justiça criminal | grade azul com mão vermelha | média | — |
| 13-1 | agropecuária | lavoura / campo | sol sobre campo em faixas | alta | — |
| 13-7 | animais | cão de assistência (incerto) | cão com colete laranja e azul | baixa | — |
| 13-17 | saúde | saúde mental / identidade | perfil de cabeça azul | média | — |
| 13-22 | serviços e atendimento | código de barras / identificação | barras pretas em quadro | alta | — |
| 13-28 | interface | seta direcional | seta diagonal vermelha | alta | Utilitário de interface |
| 13-32 | saúde | apoio / doação | coração vermelho em moldura azul | alta | — |
| 14-5 | meio ambiente | montanhas / rios | dois picos azuis sobre água | média | — |
| 14-6 | meio ambiente | lago / paisagem (incerto) | paisagem com sol, barco e água | baixa | — |
| 14-9 | serviços e atendimento | atendimento presencial | duas pessoas conversando em mesa | alta | — |
| 15-2 | água e saneamento | higiene / lavatório | torneira sobre pia | média | — |
| 16-5 | participação cívica | consulta pública / conversas | balões vermelho e amarelo em quadro azul | média | — |
| 17-1 | educação | biblioteca / prédio público | edifício de colunas em quadro azul | baixa | — |
| 6-17 | habitação | abrigo / acolhimento | casa azul com círculo vermelho | baixa | — |
| 8-5 | instituições e governo | correios ou escola (incerto) | prédio vermelho com bandeira | baixa | — |
| 8-6 | instituições e governo | prédio governamental | casa branca em quadro azul | média | — |
| 11-1 | instituições e governo | Poder Executivo | fachada azul de colunas brancas com bandeira (Casa Branca) | alta | Trocar pelo Palácio do Planalto |
| 10-32 | agropecuária | hortifrúti / agricultura familiar | tomate vermelho com cabinho verde | alta | Trocar por produtos brasileiros (mandioca, milho) |

## Lacunas para o seu contexto

Temas de políticas públicas e instituições sociais que **não aparecem** nesta amostra e precisarão ser criados do zero, sem ícone de referência na grade: previdência e aposentadoria, pessoa idosa, pessoa com deficiência, povos indígenas, quilombolas e comunidades tradicionais, igualdade racial e de gênero, direitos humanos, segurança alimentar, coleta de resíduos e reciclagem, cartório e documentos civis, CRAS/CREAS, segurança pública (polícia, bombeiros), trabalho e seguro-desemprego, esporte, cultura e patrimônio brasileiros, agricultura familiar, biomas (Amazônia, Cerrado, Caatinga, Pantanal, Mata Atlântica) e mapa das 27 UFs.

Se o site seguir o Padrão Digital de Governo (gov.br), este conjunto serve como **ilustração temática** (cards, capas de tema, estados vazios). Para ícones de interface (menu, busca, fechar), mantenha o conjunto do próprio padrão; confirme no manual vigente.

## Próximos passos

1. Revisar os 30 ícones de baixa confiança do lote 1 e os 10 do lote 2 no original em alta resolução.
2. Aprovar a lista-alvo (acima) e gerar os 6 ícones âncora (ver `comando_handoff_geracao_em_lote.md`).
3. Rodar a geração em lote: 200 ícones em 10 lotes de 20.
4. Catalogar as linhas 14 a 20, que ainda não foram analisadas por completo, se quiser ampliar a referência.
