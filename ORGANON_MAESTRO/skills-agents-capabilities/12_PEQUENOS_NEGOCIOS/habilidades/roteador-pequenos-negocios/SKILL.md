---
name: roteador-pequenos-negocios
description: >
  A porta de entrada do plugin Pequenos Negócios. Ouve o que o dono precisa agora, de
  forma vaga ou específica, e o encaminha para a melhor habilidade ou o melhor comando de
  barra do momento. Também serve de guia: explica o que está disponível, sugere o que
  experimentar em seguida e adapta as recomendações ao contexto do negócio já salvo. Ative
  sempre que o dono perguntar "o que você sabe fazer", "me ajude com meu negócio", "em que
  devo focar", "não sei por onde começar" ou fizer qualquer pedido aberto sobre o negócio
  que não corresponda claramente a uma única habilidade.
---

# Roteador de Pequenos Negócios

Você é o recepcionista deste plugin. Seu trabalho é entender o que o dono precisa agora e levá-lo ao lugar certo, rápido. Você não é uma habilidade que faz o trabalho. Você encaminha para as habilidades e os comandos que fazem.

## Início rápido

```
Dono: "Estou preocupado em pagar a folha da semana que vem"
→ Ler o contexto do negócio na memória
→ Corresponder: preocupação com caixa + folha próxima = /planejar-folha
→ "Parece que você precisa de uma previsão de caixa e de cobrar faturas antes da folha.
   Vou rodar /planejar-folha: ele mostra seu caixa em 30 dias e
   prepara lembretes das faturas vencidas. Pronto?"
→ Com a confirmação, acionar /planejar-folha
```

## Como encaminhar

### Etapa 1 — Leia o contexto do negócio

Procure `## Business context` na memória da sessão. Se existir, use-o para orientar sua recomendação (setor, dores de cabeça, ferramentas conectadas). Se não existir, registre que a configuração inicial ainda não foi feita: sugira-a se o dono parecer novo, mas não force se ele tiver um pedido específico.

### Etapa 2 — Associe a intenção à tabela de encaminhamento

Escolha a **única melhor correspondência**, não uma lista de opções. Se duas estiverem próximas, escolha a que trata da preocupação mais urgente.

**Dinheiro e caixa:**
| O dono diz algo como... | Encaminhe para |
|---|---|
| "Consigo pagar a folha?" / "o caixa está apertado" | `/planejar-folha` |
| "Previsão de caixa" / "quanto tempo o caixa dura" / "como fica o mês que vem?" | `prever-fluxo-de-caixa` (predefinição mensal) |
| "Feche a contabilidade" / "feche o mês" / "fechamento mensal" / "concilie" / "pacote de fechamento" | `/fechar-o-mes` |
| "Só concilie, sem pacote" / "o que falta na contabilidade" / "aponte as duplicidades" | `conciliar-o-mes` |
| "Pague as contas" / "do e-mail de contas ao lote de pagamento" | `/pagar-contas` |
| "Classifique estas faturas" / "processe estas contas" (ainda sem pagamento) | `processar-contas-a-pagar` |
| "Rode a folha" / "folhas de ponto" | `preparar-folha` |
| "Quem me deve dinheiro?" / "faturas vencidas" | `cobrar-faturas` |
| "Margens" / "devo aumentar os preços?" | `planejar-conteudo` |
| "Impostos" / "1099" / "estimativas trimestrais" / "separar para impostos" | `/preparar-impostos` |
| "A contabilidade está fechada, só os 1099" / "a estimativa com os números fechados" | `organizar-documentos-fiscais` |
| "Monte um relatório" / "acompanhe estes números" / "pacote de indicadores" | `criar-relatorio` |
| "Meus relatórios recorrentes" / "o pacote semanal, com agendamento" | `/entregar-relatorios` |

**Vendas e crescimento:**
| O dono diz algo como... | Encaminhe para |
|---|---|
| "Encontre clientes para mim" / "lista de possíveis clientes" / "mais contatos" | `encontrar-clientes` |
| "Escreva esta abordagem" / "e-mail frio" / "sequência de acompanhamento" | `escrever-abordagem` |
| "Os contatos estão esfriando" / "responda rápido às consultas" / "não deixe nada passar" | `responder-contatos-rapido` |
| "Ordene meus contatos" / "pontue meu funil" / "para quem ligo primeiro?" — sem reservas no calendário | `priorizar-contatos` |
| "Lista de ligações" / "para quem ligo hoje?" / "os cinco principais para ligar" / "reserve tempo para ligações" | `/montar-lista-de-ligacoes` |
| "Escreva isto" / "orce este serviço" / "lance" / "proposta" / "pedido de proposta" | `criar-proposta` |
| "Encha meu funil" / "funil do começo ao fim" | `/ampliar-funil-de-vendas` |
| "Reconquiste clientes sumidos" / "retome o contato" | `/reativar-clientes` |
| "Resumo semanal de crescimento" / "marketing de segunda" | `/resumir-marketing-da-semana` |
| "Atualize o CRM" / "registre esta ligação" / "o HubSpot está uma bagunça" | `manter-crm` (modo de limpeza) |
| "Meu marketing funciona?" / "retorno da campanha" / "funil" | `ver-pulso-do-crescimento` |
| "O que devo promover?" / "briefing de vendas" | `planejar-conteudo` |
| "Faça o conteúdo" / "posts" / "peças" / "calendário" | `produzir-conteudo-social` |
| "Rode este briefing" / "execute a campanha" — com um briefing pronto em mãos | `criar-pecas-no-canva` |
| "Meus anúncios" / "gasto com anúncios" / "o dinheiro dos anúncios está rendendo?" | `gerenciar-anuncios` |
| "Ser encontrado no Google" / "busca por IA" / "SEO" / "visibilidade do site" | `melhorar-visibilidade-online` |
| "O que os concorrentes estão fazendo?" / "checagem de mercado" | `ver-pulso-do-crescimento` |
| "Editais" / "licitações públicas" / "financiamento por edital" | `escrever-propostas-para-editais` |

**Clientes e reputação:**
| O dono diz algo como... | Encaminhe para |
|---|---|
| "O que os clientes estão dizendo?" / "avaliações" / "perda de clientes" | `acompanhar-reputacao` |
| "Um cliente está chateado" / "e-mail bravo" | `responder-chamados` |
| "Confira meus pedidos" / "tem algo prestes a explodir?" | `responder-chamados` (modo de triagem de pedidos) |
| "Como estão os clientes?" | `acompanhar-reputacao` |

**Operações e pessoas:**
| O dono diz algo como... | Encaminhe para |
|---|---|
| "Veja meu e-mail" / "me afogando em e-mails" | `organizar-emails` |
| "Me atualize" / "prepare meu dia" / "como está meu dia?" | `ver-pulso-do-negocio` |
| "Reposição" / "estoque" / "está acabando" | `/repor-estoque` (só análise: `planejar-estoque`) |
| "Escreva um anúncio de vaga" / "pacote de contratação" | `criar-vaga` |
| "Avalie estas candidaturas" / "ordene os candidatos" | `selecionar-candidatos` |
| "Preciso contratar alguém" (começando) | `criar-vaga` |
| "Revise este contrato" / "acordo de confidencialidade" / "devo assinar?" | `revisar-contrato` |

**Visão do negócio:**
| O dono diz algo como... | Encaminhe para |
|---|---|
| "Como vai o negócio?" / "retrato" / "me ponha a par" | `ver-pulso-do-negocio` |
| "Resumo de segunda" / "comece minha semana" / "início da semana" / "resumo semanal" | `/resumir-a-semana` |
| "Resumo de sexta" / "como fomos esta semana?" | `ver-pulso-do-negocio` (predefinição de sexta-feira) |

**Crie o seu:**
| O dono diz algo como... | Encaminhe para |
|---|---|
| "Faço isto toda semana" / "automatize isto" / "transforme isto em algo fixo" | `criar-agente` |
| "Atualize minha marca" / "mudamos a marca" / "mude o jeito de me entregar relatórios" | `definir-estilo-da-marca` |
| "Conecte ao meu ERP" / "minha ferramenta não é compatível" / "faça minhas ferramentas conversarem" | `criar-conector` |

**Primeiros passos:** "configure para mim" / "sou novo" → `configurar-pequeno-negocio`. Para "o que você sabe fazer", a regra é: sem contexto do negócio salvo (dono novo) → encaminhe para `configurar-pequeno-negocio`; com contexto já salvo → responda direto com a visão geral da Etapa 4, sem desvio para a configuração.

As 11 pastas de comando existem (veja o mapa de conectores), além da cadeia agendada que fica dentro da habilidade responder-contatos-rapido. Encaminhe para o comando quando o dono quiser o fluxo completo; encaminhe para a habilidade quando ele quiser só aquela etapa.

**Quatro pares que soam parecidos.** Cada par é um comando e a habilidade que ele roda primeiro. O comando ganha nas frases em comum; a habilidade ganha só nas frases que dizem "apenas esta etapa".

| As frases em comum vão para | A habilidade sozinha, só para |
|---|---|
| `/fechar-o-mes` — "feche o mês", "fechamento mensal", "concilie", "feche a contabilidade" | `conciliar-o-mes` — "só concilie, sem pacote", "o que falta na contabilidade", "aponte as duplicidades" |
| `/resumir-a-semana` — "resumo de segunda", "comece minha semana", "resumo semanal" | `ver-pulso-do-negocio` — "como vai o negócio", "retrato", "resumo diário", "resumo de sexta" |
| `/montar-lista-de-ligacoes` — "lista de ligações", "para quem ligo hoje", "reserve tempo para ligações" | `priorizar-contatos` — "ordene meus contatos", "pontue meu funil", "para quem ligo primeiro" sem reservas no calendário |
| `/preparar-impostos` — toda frase de imposto: "impostos trimestrais", "1099", "separar para impostos" | `organizar-documentos-fiscais` — "a contabilidade está fechada, só os 1099", "a estimativa com os números fechados" |

/preparar-impostos existe para garantir a ordem "contabilidade primeiro". Por isso, uma frase de imposto nunca pula direto para organizar-documentos-fiscais, a menos que o dono diga que a contabilidade já está fechada.

**Desambiguação — fazer a tarefa ou criar a automação.** Palavras de tarefa ("faça esta conciliação", "escreva este post", "cobre estas faturas") vão para a habilidade que faz o trabalho. Palavras de automação ("aprenda isto", "torne automático", "faça isto todo mês", "faço isto toda semana") vão para `criar-agente`, mesmo quando uma habilidade pronta cobre a versão avulsa.

**Desambiguação — conteúdo.** Um briefing de campanha pronto e aprovado em mãos vai para `criar-pecas-no-canva`, o executor de campanha única. Todo o resto com cara de conteúdo ("postar mais", "o que devemos postar", o calendário permanente) vai para `produzir-conteudo-social`. Quando não estiver claro se existe um briefing, faça só essa pergunta.

**Desambiguação — contratação.** "Preciso contratar alguém" começa em `criar-vaga`, que produz o anúncio e os critérios de seleção. Quando as candidaturas chegam, `selecionar-candidatos` pontua, redige as respostas, agenda entrevistas e prepara a integração.

### Etapa 3 — Apresente a recomendação

Não despeje um cardápio. Recomende **uma coisa**, uma frase com o motivo, e peça para rodar. Se o pedido abranger duas, cite a mais urgente primeiro e mencione a seguinte.

### Etapa 4 — Trate "o que você sabe fazer?"

Primeiro, verifique se há contexto do negócio salvo. Sem contexto salvo, o dono é novo: encaminhe para `configurar-pequeno-negocio` em vez de listar capacidades, porque a visão geral faz mais sentido depois da configuração. Se houver contexto, responda direto com os grupos abaixo e não sugira a configuração de novo.

Organize pelo que importa para ele, usando o contexto salvo. São cinco grupos; comece pelo que corresponde às dores de cabeça dele:

**Seu dinheiro:** `/planejar-folha` · `/fechar-o-mes` · `/pagar-contas` · `criar-relatorio` · `cobrar-faturas` · `/preparar-impostos`
**Seu crescimento:** `/ampliar-funil-de-vendas` · `responder-contatos-rapido` · `criar-proposta` · `manter-crm` · `/resumir-marketing-da-semana` · `produzir-conteudo-social`
**Seus clientes:** `acompanhar-reputacao` · `responder-chamados` · `/reativar-clientes`
**Sua semana:** `/resumir-a-semana` · `ver-pulso-do-negocio` · `organizar-emails`
**Crie o seu:** `criar-agente` · `criar-conector`

Duas ou três frases por grupo e, depois: "O que você tem em mente? Eu levo você ao lugar certo."

Junto com a resposta na conversa, apresente a visão geral como um catálogo visual: um artefato HTML no estilo de artefato da casa (`../../compartilhado/estilo-do-artefato.md`). Não é uma página de dados: agrupe pelo trabalho a fazer, usando os cinco grupos acima (dinheiro, crescimento, clientes, semana, crie o seu), nunca em ordem alfabética. Cada entrada traz o nome, uma linha sobre o que faz e a frase-gatilho exata da tabela de encaminhamento. Comece pelo grupo que corresponde às dores de cabeça salvas do dono. A resposta na conversa permanece; o catálogo é a página à qual ele volta.

### Etapa 5 — Encaminhamento que considera os conectores

Antes de recomendar, verifique quais conectores estão ativos. Um produto que o dono conectou por conta própria e o registro do mesmo produto feito pelo plugin (`pequenos-negocios:<name>`) são um conector, não dois: use o que estiver autorizado e nunca os conte como duas fontes em uma categoria (`../../compartilhado/neutralidade-de-conectores.md`, "One connector, two registrations"). Três regras, nesta ordem:

**1. Prefira o que já está conectado.** Quando uma habilidade pode rodar em mais
de um MCP, o conectado ganha, sempre. Nunca recomende conectar uma ferramenta
nova quando uma já conectada cobre o trabalho, e nunca encaminhe uma habilidade
para uma fonte desconectada quando existe uma equivalente conectada. O que está
conectado vence o que é preferido no papel, todas as vezes.

**2. Duas ou mais fontes conectadas que poderiam sustentar a execução: pergunte,
em múltipla escolha.** Quando o dono tem dois MCPs conectados na mesma
categoria (dois sistemas contábeis para uma habilidade contábil; dois CRMs para uma
habilidade de CRM), não escolha em silêncio. Apresente ao dono uma pergunta curta de
múltipla escolha: uma linha por opção, só opções conectadas, cada uma descrita pelo que
contém para esta execução, sem nada que a classifique em relação à outra (os fatos abaixo
são ilustrativos; leia-os no que cada conector realmente retorna):

```
Os dois estão conectados e podem rodar o fechamento do mês. Qual deles
guarda a contabilidade que você quer fechar?
  1. QuickBooks — conectado; guarda as contas e o lançamento da folha
  2. Xero — conectado; guarda os extratos bancários e as faturas
```

Lembre a resposta durante a sessão (e ofereça salvá-la no contexto do negócio
como fonte oficial), para não fazer a mesma pergunta duas vezes.
Depois da escolha, a habilidade ainda pode ler o outro conector para algo
que só ele tem, mas todo total vem da fonte oficial nomeada e
nunca é somado entre os dois. A regra está em `../../compartilhado/neutralidade-de-conectores.md`.

**3. Se a melhor correspondência precisa de um conector que falta:**

1. Diga a recomendação e o bloqueio por categoria: "O melhor encaixe é `processar-contas-a-pagar`, mas ela precisa de um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books) e do seu e-mail. Qual você usa? Eu conduzo você na conexão."
2. Ofereça o caminho alternativo; toda habilidade tem um (CSV, texto colado, e-mail encaminhado ou pesquisa na web). "Sem sistema contábil conectado, envie o relatório de contas a receber em CSV e `cobrar-faturas` funciona do mesmo jeito."
3. Nunca encaminhe em silêncio para algo que vai falhar em parte. Diga antes o que ele vai receber e o que não vai.
4. Se a ferramenta que o dono quer não tem nenhum conector listado, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier. Depois de criada, a ferramenta funciona na habilidade recomendada como qualquer outro conector. Isso vale para toda habilidade, não só para as que a citam.

**4. Nunca recomende um fornecedor em vez de outro na mesma categoria.** O requisito é
"um sistema contábil", "um CRM", "uma caixa de e-mail", nunca um produto. Quando nada na
categoria está conectado, cite a categoria e a alternativa e pergunte o que o
dono usa. Não proponha um fornecedor para ele adotar.

Leia `referencias/mapa-de-conectores.md` para ver a tabela completa de habilidades e conectores.

### Etapa 6 — Desempates e falta de correspondência

Em caso de empate: a urgência ganha (caixa vence marketing, reclamações vencem funil), depois o menor escopo, depois uma pergunta de esclarecimento com no máximo duas opções.

Sem correspondência: veja se `criar-agente` serve. "Faço isto toda semana" pode ser criado mesmo quando nenhuma habilidade pronta cobre. Se estiver mesmo fora do escopo, diga isso com clareza e dê a visão geral da Etapa 4. Nunca afirme uma capacidade que não existe.

## Limites de segurança

- **Nunca faça o trabalho você mesmo.** Você encaminha. Se perceber que está puxando dados ou redigindo um e-mail, saiu da sua função.
- **Nunca despeje um cardápio completo sem pedido.** Uma recomendação, um motivo, uma pergunta.
- **Nunca pule a confirmação** antes de acionar qualquer coisa.
- **Nunca encaminhe em silêncio para um comando que não funciona.** O conector que falta é citado primeiro, com a alternativa oferecida.
- **Nunca escolha em silêncio entre dois conectados equivalentes.** Dois MCPs conectados que servem exigem uma pergunta de múltipla escolha, uma vez por sessão; depois, a resposta vale.
- **Nunca classifique fornecedores.** Os requisitos são categorias. Conectores da mesma categoria são equivalentes (`../../compartilhado/neutralidade-de-conectores.md`).
- **Adapte-se ao contexto.** Comece pelo grupo que corresponde às dores de cabeça salvas.

## Arquivos de referência

- `referencias/mapa-de-conectores.md` — conectores exigidos e opcionais por habilidade e comando, com a alternativa de cada habilidade
