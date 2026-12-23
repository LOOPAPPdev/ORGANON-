---
name: planejar-conteudo
description: >
  Analisa dados de vendas do PayPal e do QuickBooks para achar os campeões de venda e os
  itens parados, considera a sazonalidade e produz um briefing de conteúdo de 30 dias em
  ordem de prioridade: o que promover, que ofertas fazer, o que segurar. Entrega só
  estratégia, sem calendários nem peças. Use quando o usuário perguntar o que postar,
  quiser um plano de conteúdo, perguntar o que está vendendo ou o que promover neste mês.
---

# Estratégia de conteúdo

## Começo rápido

Quando o dono de um pequeno negócio pergunta "o que devo postar neste mês?" ou "qual é meu plano de conteúdo?", esta habilidade:

1. **Puxa dados de vendas** do QuickBooks ou do PayPal (histórico de transações, receita de produtos/serviços por data)
2. **Identifica padrões**: produtos mais vendidos, itens lentos, tendências sazonais
3. **Acrescenta contexto**: sazonalidade (informada pelo usuário ou referências do setor), desempenho passado
4. **Produz um briefing de 30 dias**: recomendações em ordem do que promover, do que segurar, de quais ofertas considerar
5. **Obtém a aprovação do dono** antes que o briefing alimente `produzir-conteudo-social` para gerar as peças

A saída é só estratégica: sem agendamento de calendário, sem peças criativas.

---

## Fluxo de trabalho

### Etapa 1: Checagem prévia (só QuickBooks)

Se usar o QuickBooks, verifique se o perfil do negócio está configurado:

1. Chame `company-info` para ver se `Industry` está preenchido
2. Se faltar ou for "Unknown":
   - Pergunte: "Preciso da categoria do seu negócio para usar as referências certas de sazonalidade. Em que setor você atua?" (ex.: varejo, serviços, SaaS)
   - Chame `quickbooks-profile-info-update` com o setor do usuário
   - Confirme: "Perfil atualizado. Pronto para puxar seus dados de vendas."
3. Se o perfil estiver definido, siga para a Etapa 2

**Nota:** PayPal e Square não exigem configuração de perfil.

### Etapa 2: Esclarecer prioridades e métricas

Quando acionada, pergunte ao usuário:

- **"Como você quer que eu meça os 'melhores desempenhos'?"**
  - Por receita total?
  - Por margem de lucro?
  - Por velocidade de vendas (com que rapidez vendem)?
  - Uma combinação dos anteriores?

- **"Você tem padrões de sazonalidade em mente?"**
  - Se sim: "Me conte sobre eles" (registre a sazonalidade que o usuário conhece)
  - Se não: "Vou usar referências do setor para sua categoria"

### Etapa 3: Puxar e analisar dados de vendas

Busque dados do conector autenticado (QuickBooks, PayPal ou Square, à escolha do usuário):

- **Intervalo de datas:** últimos 90 dias (ou o histórico completo, se houver <90 dias)
- **Extraia:** nome do produto/serviço, data da venda, receita, quantidade

**Notas por conector:**

- **QuickBooks:** busque os itens das faturas por `profit_loss_quickbooks_account` (a checagem prévia define o contexto do setor). Leia as linhas ou `monthlyBreakdown`; o `totalExpenses` da resposta informa 0 contra linhas reais, então nunca leia os campos de resumo
- **PayPal:** busque as transações do comerciante por `list_transactions`. *Limite de requisições:* se atingir o limite, espere 30 segundos e tente de novo uma vez. Se continuar bloqueado, ofereça com naturalidade: "O PayPal está limitando as requisições. Quer mudar para QuickBooks ou Square, ou sigo com os dados históricos que já puxei?"
- **Square:** exige primeiro o ID do local. Chame `make_api_request(service="locations", method="list")` para descobrir os locais disponíveis e depois busque os pedidos de cada local.

**Sem nenhum conector?** Isto ainda roda, e é um caminho previsto, não reduzido. Peça ao dono para exportar o histórico de vendas e enviá-lo. Cite a exportação pelo rótulo que ele vai ver de fato no aplicativo:

- **QuickBooks** — Reports, depois o relatório "Sales by Product/Service Detail", definido para os últimos 90 dias, exportado para Excel ou CSV
- **PayPal** — Activity, depois Download, definido para os últimos 90 dias, "Completed transactions" em CSV
- **Square** — Reports, depois Item Sales, definido para os últimos 90 dias, exportado em CSV

Qualquer um deles traz nome do produto, data, receita e, em geral, quantidade, que é tudo de que a Etapa 3 precisa. Uma lista colada do que vendeu e mais ou menos quando também funciona: diga com clareza que a leitura é mais aproximada e rode.

**Alternativa:** com <3 meses de dados, use referências de sazonalidade do setor para a categoria do negócio (ex.: varejo, serviços, comércio eletrônico)

Identifique:
- **Os 3–5 melhores** (pela métrica escolhida pelo usuário)
- **Os 3–5 mais lentos** (considere segurar ou reposicionar)
- **Em alta** (ganhando impulso nos últimos 30 dias)
- **Em queda** (perdendo impulso)

### Etapa 4: Acrescentar a sazonalidade

- **Informada pelo usuário:** se ele contou padrões sazonais, pondere as recomendações com eles
- **Referências do setor:** para categorias sem bons dados do usuário (ex.: "O Q1 é forte para serviços de impostos")
- **Momento:** aponte produtos que devem acelerar/desacelerar nos próximos 30 dias conforme os padrões sazonais

### Etapa 5: Montar o briefing de 30 dias

Estrutura:
- **Resumo executivo** (1–2 frases: "Seus mais vendidos são X e Y. A mudança sazonal para Z está começando.")
- **Promover com força** (os 2–3 principais produtos + ângulo de conteúdo recomendado, ex.: "Caso de sucesso sobre retorno", "Vídeo de como fazer")
- **Manter estável** (desempenho médio; mantenha visibilidade, mas sem grande esforço)
- **Reposicionar ou pausar** (itens lentos; considere desconto, combo ou pausa)
- **Oportunidades sazonais** (o que vem no próximo mês para o qual vale se posicionar agora)
- **Ofertas recomendadas** (estratégia de combo, desconto ou teste grátis baseada em dados)

Tamanho de exemplo: **200–400 palavras** (breve e acionável, não uma redação).

### Etapa 6: Aprovação do dono e ajustes

Apresente o briefing ao dono. Pergunte:
- "Isto combina com sua intuição?"
- "Algo a ajustar?"
- "Posso passar isto a produzir-conteudo-social para gerar as peças?"

Ajuste se preciso; depois de aprovado, retorne o briefing final como JSON estruturado (pronto para as ferramentas seguintes).

---

## Mais fontes e acionamento direto

Leia `referencias/fontes-v2.md` para a correspondência:

- **Shopify** — velocidade por SKU, desempenho por variante e imagens de produtos que vão direto para a geração de peças adiante
- **Stripe** — receita de assinaturas e recorrente, quando relevante

### Acionamento direto

Se o dono pedir um resumo de vendas, rode isto e retorne o briefing. Não o encaminhe a lugar nenhum.

## Armadilhas e casos-limite

Veja em [`referencias/armadilhas.md`](referencias/armadilhas.md) os erros comuns.

---

## Exemplos

Veja em [`referencias/exemplos/`](referencias/exemplos/) os exemplos resolvidos (SaaS, varejo, serviços).

---

## Saída

**Entregue o briefing de 30 dias conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão.** Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente o briefing como página HTML no estilo da casa: o que promover em primeiro lugar, o porquê de cada escolha com os números em tabular-nums e a decisão de canal de cada ação. O JSON estruturado para as ferramentas seguintes acompanha sem mudança; ele é uma entrada para outras habilidades, não uma segunda entrega.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; este resultado é uma página de decisão, não um texto corrido.

## Depois do briefing

O briefing de 30 dias está aprovado e pronto para virar ação. O próximo passo natural é "faça o conteúdo": `produzir-conteudo-social` transforma o briefing no calendário permanente e nos posts. Também por perto: "execute este briefing" (`criar-pecas-no-canva`), para montar uma campanha única a partir deste mesmo briefing, e "meu marketing está funcionando?" (`ver-pulso-do-crescimento`), para ver se o esforço do mês passado deu retorno. Ofereça no máximo três e pule qualquer oferta que o dono já recusou nesta sessão.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
