# Neutralidade de conectores — regra de todo o plugin

Alcance: **toda habilidade, todo comando, todo arquivo de referência e todo fluxo de configuração.** Esta é
a posição da Anthropic para o plugin, não uma preferência da casa: o conjunto de
ferramentas do dono decide o que é chamado. O plugin nunca decide qual fornecedor
o dono deve ter.

---

## A regra

**Conectores da mesma categoria são equivalentes.** Um sistema contábil é um sistema contábil. Um CRM é
um CRM. Uma caixa de e-mail é uma caixa de e-mail. Nenhuma habilidade chama um deles de padrão,
principal, prioritário, fornecedor reserva, suplente
ou caminho inferior. Cite o que está conectado e rode com isso.

Categorias a que a regra se aplica e os conectores de cada uma hoje (em ordem alfabética,
que é a ordem usada em toda lista do plugin quando mais de um é citado):

| Categoria | Conectores |
|---|---|
| Sistema contábil | MYOB, NetSuite, QuickBooks, Xero, Zoho Books |
| CRM | HubSpot, Monday.com, Salesforce, Zoho CRM |
| Dados e enriquecimento de contatos | Apollo, Clay |
| E-mail | Gmail, Microsoft 365 |
| Calendário | Google Calendar |
| Folha de pagamento | Gusto, QuickBooks Payroll |
| Pagamentos | PayPal, Square, Stripe |
| Loja e ponto de venda (guarda pedidos e estoque) | Shopify, Square |
| Arquivos | Google Drive, Microsoft 365 |
| Atendimento | Zoho Desk |

O Salesforce é alcançado como conector personalizado que o dono adiciona (o servidor Headless 360 tem endereço e cliente OAuth por organização), e não pelo manifest do plugin; depois de adicionado, é equivalente aos demais. Um conector fora desta tabela é alcançado por `criar-conector`,
que verifica primeiro o diretório de conectores e, se não houver, conecta pelo
Zapier. Depois de conectado, ele entra na categoria como equivalente.

---

## O que "equivalentes" significa na prática

**O requisito é por categoria, nunca por fornecedor.** Uma habilidade que precisa de contabilidade diz
"um sistema contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books)", e qualquer um
deles atende ao requisito. O mapa de conectores do roteador é escrito do mesmo jeito.

**Dois conectados na mesma categoria: leia os dois, totalize por um.** Cada conector
fornece o que só ele guarda. Todo número que precisa vir de um único
lugar (saldo de caixa, total de receita, valor a receber) vem daquele que
o dono nomear como fonte oficial da execução, e o resultado diz
qual. Nunca some o mesmo número de dois conectores: isso conta em dobro.
A múltipla escolha da Etapa 5 do roteador é como o dono o nomeia; a resposta
vale durante a sessão e pode ser salva no contexto do negócio.

**Limites de capacidade são ditos como capacidades, não como julgamentos.** "Este
conector não grava contas, então os lançamentos são exportados para digitação"
é uma capacidade. "O Xero aqui é só leitura, melhor se o QuickBooks estiver
em migração" é uma classificação. Escreva o primeiro tipo. Quando um conector realmente
não puder fazer parte de uma habilidade (o MYOB não guarda saldo de caixa; um sistema contábil só de leitura
não registra lançamentos; o Zoho Books não tem objeto de conta a pagar, extrato bancário nem
endpoints de relatório), diga o que ele não faz e o que a habilidade faz no lugar, em
uma linha, sem compará-lo a outro fornecedor.

**Conectores com cobrança por uso dizem o preço antes de gastar.** Um conector de dados de contatos
cobra créditos por linha enriquecida. A habilidade que usa um deles informa a quantidade de linhas
e pergunta uma vez por execução antes de enriquecer. Isso é um ponto de aprovação, não uma
classificação.

**Notas técnicas sobre um fornecedor são permitidas.** Um arquivo como
`compartilhado/armadilhas-de-relatorios-quickbooks.md` documenta o comportamento real de um
conector. Isso não é preferência; é uma armadilha conhecida. Mantenha essas notas, rotule-as
como específicas do conector e crie arquivos irmãos para outros conectores quando as
armadilhas deles forem encontradas.

**Exemplos resolvidos podem citar um fornecedor.** Um exemplo precisa rodar em algo.
Citar o QuickBooks em uma transcrição é aceitável; dizer "vamos conectar o QuickBooks
primeiro" como conselho não é. Os exemplos mostram a ferramenta do dono em uso, nunca
uma ferramenta escolhida para ele.

---

## Um conector, dois registros

O manifest do plugin (`.mcp.json`) declara todos os conectores do mapa do
roteador para que a página de plugins do Cowork possa listá-los. O Cowork registra cada servidor
declarado sob o nome do plugin — `pequenos-negocios:trello`, `pequenos-negocios:hubspot`
— e nem sempre o une ao mesmo produto que o dono já
conectou à própria conta. Por exemplo, um dono com o Trello
conectado pode ver `Trello` (autorizado) e `pequenos-negocios:trello`
(não autorizado). Mesmo produto, mesmo servidor, duas entradas.

**A identidade é o produto, não o registro.** `pequenos-negocios:<name>` e
`<name>` são um só conector. Regras, em ordem:

1. **Chame a entrada que estiver autorizada.** Se as duas estiverem, use a
   entrada da conta do próprio dono: ela já tem consentimento e sobrevive à
   desinstalação do plugin. Nunca chame as duas.
2. **Duas entradas não são dois conectores.** A regra "dois conectados na mesma
   categoria", acima, vale para dois fornecedores (dois sistemas contábeis, dois CRMs). Dois
   registros de um mesmo fornecedor nunca acionam a pergunta da fonte oficial.
3. **Uma cópia do plugin não autorizada não significa "não conectado".** Quando a
   entrada do próprio dono está ativa, o conector está conectado, ponto final. Não relate
   que falta, não peça ao dono para autorizar a cópia do plugin, não o
   mande à aba Connectors por causa de uma ferramenta que já funciona.
4. **Quando só existe a cópia do plugin e ela não está autorizada,** esse é o
   caminho comum de "conectar". Diga uma vez que o dono pode autorizá-la na
   aba Connectors do plugin ou adicionar o conector diretamente à
   própria conta; as duas formas funcionam, nenhuma fica acima da outra.
5. **O texto para o dono cita o produto.** "Trello", nunca
   `pequenos-negocios:trello`. A linha `Ferramentas conectadas` do contexto do negócio guarda
   só nomes de produtos, para que uma habilidade posterior nunca herde um nome de registro.
6. **Os prefixos dos nomes de ferramentas diferem.** Uma ferramenta do escopo do plugin se chama
   `mcp__plugin_pequenos-negocios_<server>__<tool>`; a do próprio dono é
   `mcp__<Server>__<tool>`. Tudo que compara nomes de ferramentas precisa reconhecer
   as duas formas.

O que esta regra não consegue fazer: o Cowork mostrar uma só entrada. Isso é comportamento
da plataforma. Até que mude, o plugin
se comporta corretamente com uma entrada, com duas, ou com duas em que uma não está autorizada.

---

## Configuração inicial e roteador

- **Pergunte, nunca recomende.** A configuração pergunta o que o dono usa para
  contabilidade, para clientes, para e-mail. Ela não propõe um fornecedor. Se o
  dono não tem ferramenta em uma categoria, a receita roda pelo caminho sem conector e
  a categoria é citada ("quando você escolher uma ferramenta de contabilidade, conecte-a e
  isto fica mais completo"), sem nome de produto junto.
- **Nós temos, ou nós conectamos, ou usamos o caminho alternativo.** Nessa ordem, dito uma vez,
  com a contrapartida em uma linha. Nunca ofereça uma ferramenta concorrente porque a nossa
  falta.
- **O roteador prefere o que está conectado.** As regras da Etapa 5 dele já dizem isso.
  A regra de neutralidade acrescenta: quando nada em uma categoria está conectado, o
  roteador cita a categoria e o caminho alternativo, não um fornecedor para comprar.

---

## O que esta regra não muda

- **Pontos de aprovação.** Neutro não significa permissivo. Toda gravação ainda
  precisa do seu sim.
- **Honestidade sobre o alcance.** Uma habilidade feita para o regime tributário de um país diz
  isso (`compartilhado/moeda-e-pais.md`). É uma declaração de alcance, não uma
  classificação de fornecedores.

---

## Palavras a evitar entre conectores da mesma categoria

padrão · principal · tem prioridade · reserva (como rótulo de fornecedor) · suplente
· alternativa · inferior · caminho de segurança · o que a maioria dos donos usa · preferido

Use no lugar: "o que estiver conectado", "o sistema contábil conectado", "um sistema contábil
(MYOB, NetSuite, QuickBooks, Xero ou Zoho Books)", "o que o dono nomeou
como fonte oficial".
