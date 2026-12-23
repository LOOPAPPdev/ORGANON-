# Usar o Zapier

O caminho de criação quando a descoberta não achou um conector nativo do Claude. Este arquivo cobre o uso do próprio servidor MCP do Zapier: autenticar, verificar se um aplicativo ou uma ação existe, conectar a conta do aplicativo, habilitar exatamente as ações que o escopo citou, testar contra o caso de uso real do dono, da Etapa 1 da habilidade, e a conta de tarefas.

---

## Dois modos: diga qual, em voz alta

**Ações sob demanda (o padrão).** O servidor MCP do Zapier expõe as ações da ferramenta, e o Claude as chama só quando uma habilidade roda. Nada fica agendado, nada fica consultando, nenhum Zap existe no painel do dono, e as tarefas só são gastas no uso real. É disto que a maioria dos escopos precisa: uma busca de contatos quando o resumo da manhã roda, a consulta de um registro quando o dono pergunta. Todos os passos abaixo são deste modo.

**Um Zap (a exceção).** Uma automação permanente do lado do Zapier que roda sem o Claude: o evento dispara, o Zap age, o dia inteiro. Crie um só quando o dono precisa que algo aconteça enquanto ninguém está falando com o Claude. Ele continua rodando e cobrando sozinho, então é citado explicitamente na etapa de consentimento, recebe um nome que o torne identificável no painel do dono daqui a seis meses ("Claude: ordens de serviço abertas do ServiceTrade", não "Zap 47") e só é ligado depois que uma execução de teste passa.

Donos ouvem "Zapier" e imaginam Zaps. Se a criação for de ações sob demanda, diga isso ("nenhum Zap, nada roda em segundo plano, o Zapier é só o cano"), ou o dono vai se perguntar que máquina invisível foi instalada.

---

## Etapa 1 — Autenticar no Zapier

Verifique se já está conectado antes de fazer qualquer outra coisa: chame `ToolSearch` para `discover_zapier_actions`. Se não resolver (só aparece um par de ferramentas `authenticate` / `complete_authentication`), o Zapier ainda não está conectado.

**Se não estiver conectado:** chame a ferramenta de autenticação do Zapier da plataforma. Ela retorna uma URL de autorização; passe-a ao dono e peça que conclua no navegador. O resto do conjunto de ferramentas fica disponível automaticamente quando ele termina. Se a página de redirecionamento der erro, peça ao dono que tente de novo pela página de configurações do próprio conector; nunca peça que ele cole a URL de retorno ou um código de autorização na conversa: isso põe uma credencial na transcrição, o que a Etapa 3 da habilidade proíbe.

Isto autentica só a conexão com a plataforma Zapier; **ainda não** é o aplicativo específico (ServiceTrade, QuickBooks, o que for). Isso é a Etapa 3, abaixo, e é uma etapa separada por aplicativo.

---

## Etapa 2 — Verificar se o aplicativo e a ação existem

Chame `discover_zapier_actions` com o nome exato do produto da Etapa 1 da habilidade e leia as contagens: totais de ações de leitura/gravação/busca e a categoria. Se não voltar nada, o aplicativo não está no Zapier; siga com `descobrir-ferramenta.md`, seção 3. **`selected_api` precisa vir literalmente desta chamada; nunca adivinhe nem monte.** O exemplo do próprio Zapier: o Gmail é `GoogleMailV2CLIAPI`, não `GmailCLIAPI`.

Depois escolha as ações pelo escopo, não pela página do aplicativo: ache a única ação de busca ou leitura, e o menor número de ações de gravação, que entregam exatamente o que a Etapa 1 definiu, e ignore todo o resto que o aplicativo oferece. Verifique os campos de cada ação antes de prometer qualquer coisa: se o escopo do dono precisa de um campo que a ação não retorna, isso é um desvio a mostrar antes de criar, não depois. Um aplicativo que está no Zapier, mas não tem a ação específica de que o escopo precisa, não é uma correspondência; diga por quê, com clareza, e siga com `descobrir-ferramenta.md`, seção 3.

---

## Etapa 3 — Conectar a conta do próprio aplicativo

Chame `manage_zapier_connections` com o `selected_api` da Etapa 2 para verificar a conexão. Se ainda não existir, ela retorna uma URL de autorização (o Zapier a chama de `connectAuthUrl` no próprio texto de erro); passe-a ao dono e peça que confirme quando tiver conectado na página do Zapier. O dono entra na ferramenta dele na página do Zapier, nunca na conversa; nada pode rodar até lá, o que faz do clique o momento natural do consentimento. Depois:

1. Chame `list_zapier_connections` para achar o novo `connection_id`.
2. Chame `manage_zapier_connections` de novo com esse `connection_id` como `default_connection_id`. **Um aplicativo exige uma conexão padrão antes que qualquer ação dele possa rodar, mesmo com uma única conexão.** É de propósito: o Zapier faz o dono escolher de forma consciente em vez de escolher uma em silêncio quando existem várias contas.
3. **Se o dono tiver várias contas do mesmo aplicativo** (dois espaços do Slack, um Gmail pessoal e um de trabalho), não brigue sobre qual é a padrão; passe o `connection_id` específico daquela conexão em cada chamada `execute_zapier_read_action` / `execute_zapier_write_action`.

---

## Etapa 4 — Habilitar a ação e depois reduzir ao escopo

Chame `enable_zapier_action` com o `selected_api` e a ação específica escolhida na Etapa 2, mais `app_display_name`, para que as confirmações digam "Gmail", nunca um ID bruto de API.

**Habilitar não se comporta como um menu.** Uma chamada de habilitação sem ação citada liga todas as ações do aplicativo, inclusive apagar, enviar e-mail e requisição bruta de API; e habilitar uma ação pode ligar um pacote relacionado (pedir uma ação de "busca" pode habilitar quatro). Então, sempre: habilite, depois chame `inspect_zapier_actions` para ler o que está de fato ligado e depois `disable_zapier_action` para tudo que o escopo não citou. A lista entregue corresponde exatamente ao escopo aprovado: um dono que aprovou buscas de contatos só de leitura não pode acabar com uma ação de apagar ativa da qual nunca ouviu falar.

Se uma chamada ainda falhar com uma mensagem como:

```
No default connection is set for Outreach, which is required before running
its actions.
```

A Etapa 3 acima não foi concluída; a própria mensagem de erro cita a correção. Siga-a em vez de tratá-la como um beco sem saída.

---

## Etapa 5 — Testar contra o caso de uso real do dono

1. Chame `inspect_zapier_actions` com o `tool_name` da ação de leitura escolhida na Etapa 2, para obter o esquema exato de parâmetros.
2. **Resolva com cuidado correspondências ambíguas.** Se o dono deu informação parcial ou ambígua (um primeiro nome, um termo de busca com várias correspondências próximas), uma consulta que retorna um resultado não prova que é o certo. Enumere os candidatos e deixe o dono escolher em vez de adivinhar.
3. Chame `execute_zapier_read_action`, mostre os dados reais que ela puxou e pergunte se estão corretos. É o único jeito de confirmar que a conexão lê os dados reais dele e que nada ficou sem correspondência em silêncio.

**Ações de gravação recebem o mesmo exame mais um ponto de confirmação.** Elas têm efeitos reais, muitas vezes irreversíveis: confirme o alvo sempre que houver qualquer dúvida, e toda gravação recebe um ponto de aprovação, não importa o que o dono tenha pedido.

---

## Estimar a conta de tarefas

O Zapier cobra por tarefa: em linhas gerais, cada chamada `execute_zapier_*_action` que roda. A estimativa vai para o dono antes de qualquer criação.

1. **Volume:** quantas chamadas por mês, pelos números do próprio dono na Etapa 1. 40 ordens de serviço por dia são cerca de 1,200 por mês.
2. **Plano:** veja em `zapier.com/pricing.md` os planos atuais e as cotas de tarefas. **Nunca cite preços de memória**: o Zapier muda planos e cotas com regularidade.
3. **Excedente:** diga o que acontece além do limite; os planos variam entre pausar as chamadas ou cobrar o excedente. Um plano pausado é silencioso; veja "Como isto quebra".

**Se for um Zap,** a conta muda: cada passo de ação que roda em cada registro que passa é uma tarefa, então conte os passos por evento e ponha um passo Filter by Zapier logo depois do gatilho, antes de qualquer ação que custe uma tarefa, na condição mais estreita que o escopo define. Execuções filtradas são mais baratas do que execuções completas, e a maioria dos escopos só quer um subconjunto (ordens de serviço abertas, não todas). Esse filtro é a maior alavanca sobre a conta mensal.

Se o volume tornar absurda a cobrança por tarefa (uma busca noturna de dois mil registros), pare e diga isso com clareza em vez de apresentar uma conta ruim do Zapier como única opção. Isto ainda não é motivo para criar à mão contra a API bruta do aplicativo; uma exportação agendada (`descobrir-ferramenta.md`, seção 4) costuma ser a resposta certa nesse volume.

---

## Como isto quebra

- **O dono desconecta a conta do aplicativo dentro do Zapier**, o que quebra de uma vez todas as chamadas que usam essa conexão.
- **O Zapier descontinua uma versão de gatilho ou ação**, em geral com aviso no registro de mudanças dele e em nenhum lugar que o dono olhe.
- **O limite de tarefas é atingido**, o que pode bloquear chamadas em silêncio, conforme as configurações do plano do dono.

A assinatura da falha é a mesma nos três: nada dá erro, só não produz nada. **Saída vazia de uma ação do Zapier está quebrada até prova de que está vazia**: verifique `inspect_zapier_actions` (ou, para um Zap, o histórico de execuções) antes de relatar "nenhum registro".

---

## O conjunto de ferramentas

| Ferramenta | O que faz |
|---|---|
| `discover_zapier_actions` | Pesquisa o catálogo de aplicativos do Zapier; `app` é uma consulta de texto livre |
| `inspect_zapier_actions` | Inspeciona os aplicativos/ações habilitados e resolve o esquema exato antes de executar. Chame antes de toda execução; nunca adivinhe nomes de ações, eles não são intuitivos e vão falhar |
| `enable_zapier_action` | Habilita uma ação de um aplicativo, usando o `selected_api` de `discover_zapier_actions` |
| `disable_zapier_action` | Remove uma ação: o passo de redução depois de toda habilitação |
| `list_zapier_connections`* | Lista as contas conectadas do dono para um aplicativo |
| `manage_zapier_connections`* | Conecta uma conta nova e/ou define a conexão padrão do aplicativo |
| `execute_zapier_read_action` | Roda uma ação de busca/leitura |
| `execute_zapier_write_action` | Roda uma ação de gravação/criação, com efeitos reais, muitas vezes irreversíveis |

\* Não documentadas em `docs.zapier.com/mcp/how-tools-work.md` (veja Referências abaixo), e é delas que a Etapa 3 depende.

As descrições das ferramentas do próprio Zapier às vezes citam um nome antigo, `list_enabled_zapier_actions`; essa ferramenta não existe mais. Use `inspect_zapier_actions`.

---

## Referências

**Zapier:**

- `zapier.com/apps/<slug>/integrations.md` — gatilhos e ações por aplicativo
- `zapier.com/pricing.md` — planos atuais e cobrança por tarefa
- `zapier.com/llms.txt` — índice da documentação do Zapier, legível por máquina
- `zapier.com/.well-known/ai-catalog.json` — manifesto de descoberta do Zapier para o servidor MCP, o SDK e o diretório de aplicativos dele
- `docs.zapier.com/mcp/how-tools-work.md` — as metaferramentas citadas acima, espelho em markdown

**Claude:**

- `code.claude.com/docs/en/mcp.md` — como o Claude Code se conecta a servidores MCP e os gerencia, espelho em markdown
- `support.claude.com/en/articles/13837440-use-plugins-in-claude` — como os plugins, inclusive os conectores embutidos, funcionam especificamente no Claude Cowork
