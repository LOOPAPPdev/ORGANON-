# Descoberta

Este arquivo dá instruções para descobrir formas de conectar à ferramenta citada, em uma ordem específica. Quando uma seção achar uma correspondência, pare; não é preciso seguir os outros caminhos. Na maior parte das vezes algo já existe, e achá-lo leva dez minutos contra uma hora de criação.

---

## 1. Procurar conectores nativos do Claude

**Principal — `ToolSearch`.** Verifique se o Claude já alcança esta ferramenta:

1. Chame `ToolSearch` com o nome exato do produto como consulta, ex.: `ToolSearch({query: "ServiceTrade", max_results: 5})`.
2. Se não voltar nada relevante, tente mais uma vez com a categoria do fornecedor em vez da marca (ex.: `"field service management"`).

`ToolSearch` só acha conectores já configurados para esta sessão; não achar aqui não exclui que exista um servidor que apenas ainda não foi acrescentado. Um resultado pode voltar em dobro, como a entrada do próprio dono e como o registro `pequenos-negocios:<name>` do plugin; isso é um conector: use a entrada que estiver autorizada, a do dono se ambas estiverem (`../../../compartilhado/neutralidade-de-conectores.md`, "Um conector, dois registros").

**Secundário — procure no registro MCP.** Se `ToolSearch` voltar vazio, verifique se existe um servidor MCP para esta ferramenta em algum lugar do ecossistema aberto:

1. Procure em `ToolSearch` uma ferramenta `SearchMcpRegistry`; alguns ambientes a oferecem de forma nativa. Se estiver disponível, chame-a com o nome do produto.
2. Se não, chame `WebFetch` em `https://registry.modelcontextprotocol.io/v0.1/servers?search=<exact product name>`, uma API pública, sem autenticação, com os mesmos dados.

Se qualquer um dos acima achar uma correspondência, esta é a resposta: orientar o dono na conexão é o trabalho inteiro, e o melhor resultado. Se não, siga para a seção 2.

---

## 2. Procurar conexões no Zapier

**Caminho principal — o MCP do Zapier está presente.** Este plugin o declara em `.mcp.json`, então este costuma ser o caso:

1. Chame `ToolSearch` para `discover_zapier_actions`, a ferramenta do próprio Zapier para descobrir aplicativos e ações, e depois rode-a com o nome exato do produto da Etapa 1.
2. Se estiver listado, verifique o gatilho ou a ação específica de que este caso de uso precisa, não só se o aplicativo está no Zapier. Um aplicativo que está no Zapier, mas não tem a única ação que o escopo exige, não é uma correspondência: diga isso com clareza e siga para a seção 3.

**Alternativa — o MCP do Zapier não está instalado ou não responde.** Verifique diretamente o diretório público de aplicativos:

1. Use WebFetch em `zapier.com/apps/<product-slug>/integrations.md` (o espelho em markdown, não a página HTML) para ver se o aplicativo está listado e com o que se integra.
2. Trate isto como menos confiável do que o caminho do MCP: confirma que o aplicativo existe no Zapier, mas não que gatilho ou ação específica está disponível. Confirme isso quando a conexão MCP estiver disponível.
3. Se ainda não estiver claro que superfície usar, `zapier.com/llms.txt` e `zapier.com/.well-known/ai-catalog.json` são os índices do próprio Zapier, legíveis por máquina, das superfícies de descoberta dele (MCP, SDK, diretório de aplicativos): um mapa de onde procurar, não uma ferramenta de busca em si.

**Adequação e custo.** O Zapier é adequado quando a necessidade é uma consulta ou uma ação sob demanda, o volume é baixo ou a alternativa é uma criação própria frágil. É inadequado para puxar grandes volumes de dados históricos ou onde quer que um custo por tarefa se acumule: o Zapier cobra por tarefa. Veja em `zapier.com/pricing.md` os planos e como as tarefas são cobradas antes de se comprometer com este caminho; a estimativa vai para o dono (`usar-zapier.md`, "Estimar a conta de tarefas").

Se nenhuma conexão for achada para este aplicativo ou serviço, siga para a seção 3.

---

## 3. Procurar uma API documentada

A maioria dos SaaS modernos tem uma API, mesmo quando a página de preços não a menciona. Isto serve de contexto sobre o que é tecnicamente possível; nunca é um caminho para criar à mão, conforme a regra da própria habilidade.

1. Use WebFetch em `docs.<vendor>.com` ou `developer.<vendor>.com`; a maioria dos fornecedores publica a documentação da API em um desses.
2. Se nenhum resolver, procure "API" na base de conhecimento do suporte do fornecedor e verifique nas configurações da conta do dono se há uma seção de chaves de API: uma seção de chaves é prova de que existe uma, mesmo sem documentação.
3. Se ainda não houver nada, procure perguntas sobre integração no fórum da comunidade do fornecedor; a existência de uma API costuma aparecer lá antes de ser documentada oficialmente.

O que estabelecer depois de achada (autenticação, endpoints e limites; pule a documentação do SDK, os tutoriais e as páginas de marketing):

| Pergunta | Por que importa |
|---|---|
| Método de autenticação | OAuth e tokens servem. Só senha é um problema que vale apontar. |
| Limites de requisições | Define se uma busca diária é viável |
| Os endpoints específicos necessários | Não a API inteira, só o que a Etapa 1 definiu |
| Se o plano do dono inclui acesso à API | Muitas vezes restrito a planos superiores; verifique antes de criar |
| Se há suporte a gravação | Define o que é possível e que pontos de aprovação são necessários |
| O registro de mudanças | Com que frequência a API quebra: contexto sobre a confiabilidade geral da ferramenta, mesmo que nada seja criado contra ela |

**Verifique cedo o plano contratado.** Criar contra uma API que a assinatura do dono não inclui é uma tarde perdida, e acontece muito.

**Com ou sem API documentada, isto nunca encerra a busca: é contexto para o que você vai dizer em seguida, nunca um caminho de criação.** Siga para a seção 4.

---

## 4. Procurar uma exportação agendada

Subestimada e muitas vezes a melhor resposta.

Muitos sistemas conseguem enviar um relatório por e-mail ou depositar um CSV em horário marcado: diário, semanal, mensal. Se a necessidade é "puxar as ordens de serviço toda manhã", uma exportação agendada para uma caixa vigiada resolve com quase nada para quebrar e nada para conectar do lado do Claude; o dono configura nas próprias configurações.

Onde procurar: configurações de relatórios, relatórios agendados, assinaturas, entrega automática.

**Não é uma opção inferior.** Não tem tokens para expirar, nem limites de requisições, nem mudanças de API do fornecedor, nem conta por tarefa. Para uma necessidade de uma vez por dia, muitas vezes é estritamente melhor do que uma integração ao vivo. O ponto fraco é a demora e um modo de falha silencioso; a configuração e a verificação de dados velhos estão em `caminhos-de-conexao.md`, seção 3.

---

## 5. Nada, de verdade

Mais raro do que parece, mas real: alguns sistemas antigos, instalados no local ou setoriais, não têm nenhuma superfície externa.

Diga isso com honestidade e dê as opções que restam:

```
Resposta direta: o JobBoss instalado no local não tem API e não está no Zapier. Nada
limpo aqui.

Duas coisas funcionariam:
  - Ele consegue exportar para CSV à mão. Se você soltar esse arquivo toda semana, tudo
    adiante funciona a partir dele.
  - Há um recurso de relatório agendado que envia um PDF por e-mail. Mais trabalhoso de ler,
    mas automático.

O CSV é mais confiável. Quer tentar esse?
```

Um não honesto com um contorno é mais útil do que uma criação frágil de raspagem de tela que o dono não consegue manter.

---

## Relatar o achado

Antes de criar qualquer coisa, declare o que foi achado e o que isso significa em tempo:

```
O ServiceTrade não está no diretório de conectores do Claude, mas está no Zapier,
com buscas de ordens de serviço que cobrem o que você precisa.

Uma coisa: no seu volume isto cai no plano pago do Zapier. É bom saber
antes de criarmos.

A configuração leva uns vinte minutos da sua parte. Quer que eu conduza você?
```

Lembre a regra da habilidade: mesmo quando a descoberta acha uma API limpa e documentada, isso é contexto, não um caminho de criação; o caminho de criação é o Zapier, ou uma exportação agendada quando o Zapier não tem a ferramenta.

Custo, esforço e impedimento em três linhas. Basta para o dono decidir.
