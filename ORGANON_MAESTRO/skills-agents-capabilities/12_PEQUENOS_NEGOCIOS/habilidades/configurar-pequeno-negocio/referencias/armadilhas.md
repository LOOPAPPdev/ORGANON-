# Armadilhas

## Armadilha: pular a etapa que prova valor quando uma conexão demora demais

**Por que importa:** se o dono conecta uma ferramenta, mas o Claude vai direto para a entrevista, o momento da descoberta nunca chega. A etapa que prova valor é o que faz o dono acreditar que vale a pena terminar a configuração, e é o que separa esta habilidade de um exercício de preencher formulário.

### ✗ Errado

> "Ótimo, o QuickBooks está conectado! Agora vou fazer algumas perguntas sobre o seu negócio."

Pula a receita por completo. O dono sai sem saber o que acabou de ligar.

### ✓ Certo

> "O QuickBooks está ativo. Vou puxar seus últimos 30 dias de fluxo de caixa; leva uns 10 segundos."
> *[roda prever-fluxo-de-caixa, mostra os resultados]*
> "É isso que podemos fazer sempre que você quiser conferir os números. Agora, algumas perguntas sobre o seu negócio…"

A demonstração roda antes da entrevista, sempre, sem exceção.

---

## Armadilha: despejar as cinco perguntas da entrevista de uma vez

**Por que importa:** cinco perguntas juntas parecem um formulário, não uma conversa. Donos respondem por alto ou desistem. Um ritmo de conversa produz respostas mais ricas e mais entrevistas completas.

### ✗ Errado

> "Para configurar, preciso de: (1) Que tipo de negócio você tem? (2) Quantos funcionários? (3) Quais são suas maiores dores de cabeça? (4) Que ferramentas você usa? (5) Com que frequência quer acompanhamento?"

### ✓ Certo

Faça cada pergunta, receba a resposta completa e só então faça a próxima. Reduza a três (setor, dores de cabeça, ferramentas) se o dono mostrar que tem pressa; nunca pule essas três.

---

## Armadilha: gravar o contexto sem mostrar o perfil antes

**Por que importa:** gravações silenciosas parecem invasivas e tiram do dono a chance de corrigir respostas mal entendidas. Mostrar o rascunho do perfil é também uma confirmação natural de que o Claude entendeu direito, e muitas vezes traz à tona uma correção que o dono não teria oferecido.

### ✗ Errado

> "Certo, salvei o perfil do seu negócio!"

Sem prévia, sem aprovação: o dono não sabe o que foi gravado.

### ✓ Certo

> "Isto é o que vou salvar como perfil do seu negócio; me diga se algo precisa de correção:"
>
> ```
> Negócio: Lakewood Hardware — loja de ferragens de varejo
> Tamanho: 4 pessoas (incluindo o dono)
> Principais dores: buracos no fluxo de caixa · empreiteiros que pagam devagar · escala dos funcionários de meio período
> Ferramentas conectadas: QuickBooks, Gmail
> País: US
> Moeda: USD
> Fim do exercício: 31 de dezembro
> Cadência semanal: acompanhamento semanal toda segunda-feira
> Configurado em: 2026-04-23
> ```
>
> "Está certo? Salvo assim que você confirmar."

Mostre o bloco, espere a aprovação e só então grave.

---

## Armadilha: vender a plataforma em vez da capacidade

**Por que importa:** donos já sabem o que HubSpot, QuickBooks, Gmail e Calendar fazem. Quando a recomendação parece uma página de produto ("HubSpot — um só lugar para cada contato, cliente, negociação e conversa…"), ela soa como anúncio, não como conselho. O dono se desliga exatamente quando precisamos da atenção dele.

### ✗ Errado

> "1. HubSpot (CRM) — Um só lugar para cada contato, cliente, negociação e conversa. Quando estiver ligado, posso priorizar para quem ligar hoje, redigir acompanhamentos, registrar notas da sua caixa de entrada e achar negociações esfriando.
>
> 2. Gmail — É no e-mail que mora a maior parte do caos: compromissos enterrados em conversas, dúvidas de clientes à espera de resposta, coisas escapando. Conectar sua caixa me deixa mostrar o que de fato precisa de resposta…"

Parece marketing do HubSpot e do Gmail. Estão tentando vender ao dono.

### ✓ Certo

> "Para acompanhar clientes, as duas peças que eu gostaria de ter são um CRM e a sua caixa de entrada.
>
> O que você usa de CRM hoje?"
>
> *(Dono: "Pipedrive.")*
>
> "Entendi; ainda não temos um conector do Pipedrive. Há dois caminhos: posso conectar o Pipedrive pelo Zapier, o que leva uns dez minutos de configuração, e então a pontuação de contatos e os acompanhamentos redigidos funcionam de dentro dele. Ou você exporta seus contatos em CSV sempre que quiser uma lista de ligações, e eu trabalho a partir disso. Qual prefere?"

Diz a função, pergunta o que o dono usa sem citar um fornecedor, oferece a conexão pelo Zapier e a alternativa com a troca de cada uma em uma linha e deixa a decisão com o dono. Nunca sugere mudar para um CRM que por acaso temos. Se o dono perguntar "que CRM devo escolher?", isso é um convite explícito: descreva o que cada conector da categoria libera, em ordem alfabética e com o mesmo número de palavras, e deixe a pessoa escolher.

---

## Armadilha: recomendar um fornecedor porque é o que temos

**Por que importa:** o plugin é neutro. Um dono que usa Xero e ouve "conecte o QuickBooks primeiro" entende que a ferramenta dele é de segunda classe, e um dono sem ferramenta contábil que ouve para adotar uma específica ouve um anúncio. Os dois casos são errados. A regra é `../../../compartilhado/neutralidade-de-conectores.md`.

### ✗ Errado

> "Vamos conectar o QuickBooks primeiro; assim posso puxar sua posição de caixa quando você quiser."

### ✓ Certo

> "Vamos começar pela sua contabilidade: o que você usa?"
>
> *(Dono: "Xero.")*
>
> "Então é o Xero. Veja como autorizar a conexão…"

Pergunte pela categoria, conecte o que ele citar. Se ele não tiver nada na categoria, diga o que o caminho sem conectores oferece e cite a categoria ("quando você tiver uma ferramenta contábil conectada, isto fica mais profundo"), não um produto.
