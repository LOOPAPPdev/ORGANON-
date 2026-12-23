# Fontes de dados

Correspondência exata entre cada seção do pulso e a ferramenta MCP que a produz. **Dispare todas as chamadas em um só lote paralelo**; não puxe em série.

## Caixa e finanças (o sistema contábil)

O sistema contábil que estiver conectado alimenta esta seção: MYOB, NetSuite, QuickBooks, Xero ou Zoho Books, como equivalentes (`../../../compartilhado/neutralidade-de-conectores.md`). A tabela do QuickBooks vem primeiro só por ser a mais longa; as de Xero, NetSuite, MYOB e Zoho Books, abaixo, cobrem as mesmas métricas. Os valores levam o código da moeda do negócio (`../../../compartilhado/moeda-e-pais.md`); os limites estão nessa moeda.

### QuickBooks

| Métrica | Ferramenta | Observações |
|---|---|---|
| Saldo de caixa / banco | `cash_flow_quickbooks_account` | Saldo atual; mostre a variação contra a semana anterior, se houver |
| Receita do mês até agora | `profit_loss_quickbooks_account` | Mês atual contra o anterior. Leia receita e despesas das linhas do relatório ou de `monthlyBreakdown`; os campos de topo `totalExpenses`, `grossProfit` e `grossProfitMargin` da resposta informam 0 / 100% contra linhas reais (um defeito no formato da resposta), então nunca os leia |
| Recebíveis em aberto | Lista de faturas do QuickBooks | Filtre por abertas/não pagas |
| Contas a receber por idade | Lista de faturas do QuickBooks | Agrupe por dias desde o vencimento: 0–30, 31–60, 61+ |
| Faturas vencidas | Lista de faturas do QuickBooks | Filtre por due_date há > 30 dias; cite cliente + valor + dias de atraso |

**Tratamento do estado do sistema contábil**: se a leitura de caixa retornar um erro, uma resposta vazia ou um estado "não conectado", marque toda a seção Caixa como "n/d — sistema contábil indisponível" (dizendo qual) e continue. Não tente de novo.

### Xero

| Métrica | Ferramenta | Observações |
|---|---|---|
| Saldo de caixa / banco | `get_cash_position` | O mesmo papel da leitura de caixa do QuickBooks |
| Receita do mês até agora, tendência do resultado | `get_profit_and_loss` | Mês atual contra o anterior |
| Recebíveis, contas a receber por idade, vencidas | `get_aged_receivables` | Cite cliente + valor + dias de atraso. (`get_contacts_and_receivables` está obsoleta no servidor do Xero; não a chame) |

### NetSuite

| Métrica | Ferramenta | Observações |
|---|---|---|
| Caixa, recebíveis, resultado | `ns_runReport` / `ns_runCustomSuiteQL` | As mesmas métricas, a mesma seção |

### MYOB

| Métrica | Ferramenta | Observações |
|---|---|---|
| Receita do mês até agora, tendência do resultado | `myob_get_profit_loss` | Resolva primeiro o ano fiscal com `myob_get_financial_year_dates` |
| Recebíveis, vencidos | `myob_get_outstanding_customer_balances` | Não existe saldo de caixa no MYOB; deixe a linha de caixa como "não disponível no MYOB" |

### Zoho Books

Toda chamada recebe `organization_id` de `list_organizations`.

| Métrica | Ferramenta | Observações |
|---|---|---|
| Saldo de caixa / banco | `list_bank_accounts` com `filter_by=Status.Active` | Some `current_balance` das contas de banco e caixa (`bcy_balance` é o mesmo valor na moeda-base). Não há endpoint de histórico, então a variação semanal precisa do valor salvo do pulso anterior ou é omitida |
| Receita do mês até agora | `list_invoices` com `date_start`/`date_end` do mês e `response_option=3` | Retorna a contagem e o `total` somado; é receita faturada, não resultado: diga isso. O Zoho Books não expõe endpoint de relatório de resultado |
| Recebíveis em aberto | `list_invoices` com `status=unpaid` e `response_option=3` | `balance` somado |
| Contas a receber por idade, faturas vencidas | `list_invoices` com `status=overdue`, ordenado por `due_date` | Cada uma traz `due_days` ("Overdue by 323 days"), `customer_name`, `balance`, `email`; distribua você mesmo em faixas pelo vencimento |

O Zoho Desk é um conector separado, com outro ID de organização; ele alimenta a seção de atendimento abaixo, não esta.

## Receita e vendas (PayPal / Square / Stripe)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Total de repasses em 7 dias | Transações do PayPal | Some os repasses concluídos na janela |
| Tendência de vendas | Transações do PayPal | Estes 7 dias contra os 7 anteriores; calcule a variação |
| Transações com falha / pendentes | Transações do PayPal | Aponte toda > 200 (moeda do negócio; `limites.md`) |
| Repasses do Square | Square (se conectado) | Igual ao PayPal: soma + tendência |
| Receita do Stripe | `list_invoices` do Stripe (se conectado) | Faturas pagas na janela |
| Pagamentos com falha no Stripe | Leitura da API do Stripe — charges/payment intents (se conectado) | Cobranças com falha na janela; aponte toda > 200 (moeda do negócio) |
| Contestações do Stripe | Leitura da API do Stripe — disputes (se conectado) | Toda contestação aberta na janela vai para a lista de atenção, pelo nome |

Use os conectores de pagamento disponíveis. Se PayPal e Square estiverem conectados, relate o total e o valor por fonte.

## Funil (HubSpot)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Funil por fase | `search_crm_objects` type=deals (`get_crm_objects` precisa de IDs explícitos; veja `../../../compartilhado/formatos-de-chamada.md`) | Agrupe por fase; some o valor |
| Negociações fechadas na semana | `search_crm_objects` | Filtre closedate na janela, fase = closed-won |
| Negociações que esfriaram | `search_crm_objects` | Filtre `notes_last_updated` > 7 dias atrás, fase aberta. É a "Last Activity Date" do HubSpot em negociações; não existe propriedade `hs_last_activity_date` nem `hs_lastactivitydate` |
| Novos contatos da semana | `search_crm_objects` | Filtre createdate na janela |
| Negociações paradas/atrasadas | `search_crm_objects` | Negociações abertas com closedate < hoje |

## Compromissos (Google Calendar)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Itens principais da semana | `list_events` | Filtre pela semana atual; mostre reuniões com clientes, prazos, reservas importantes |
| Próximos 7 dias | `list_events` | Visão para a frente; destaque tudo que envolva gente de fora |

## Lista de atenção (Gmail ou Microsoft 365)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Conversas urgentes | `search_threads` | Consulta: `is:important OR is:starred` nos últimos 7 dias |
| Escalonamentos de clientes | `search_threads` | Consulta: termos como "reclamação", "cancelar", "reembolso", "urgente" e, em inglês, "escalation," "complaint," "cancel," "refund," "urgent" nos últimos 7 dias |
| Pedidos com prazo | `search_threads` | Consulta: `is:unread` + palavras como "prazo", "hoje" e, em inglês, "deadline," "ASAP," "today" |

**Alternativa do Gmail**: se a chamada do Gmail der erro (autenticação instável), pule a Lista de atenção em silêncio e acrescente "Gmail indisponível" ao apêndice. Não mostre o erro no corpo do pulso.

## Sinais internos (Slack / Teams)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Conversas urgentes | Busca do Slack (se conectado) | Conversas com @menções ou sinais de urgência em canais relevantes para o dono |
| Itens de ação | Busca do Slack | Mensagens dirigidas ao dono ou marcadas para acompanhamento |

Toda seção daqui para baixo segue a mesma regra: inclua só se o conector estiver disponível; omita a seção inteira se não estiver.

## Comércio (Shopify, se conectado)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Pedidos, receita, tendência de vendas | `list-orders`, `run-analytics-query` | Estes 7 dias contra os 7 anteriores |
| Problemas de entrega | `list-orders` filtrado por não enviados além do prazo | Pedidos citados na lista de atenção |

## Entregas (Square, se conectado)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Problemas de entrega | API de pedidos do Square por `make_api_request` | O mesmo tratamento de lista de atenção do Shopify |

## Folha de pagamento (Gusto, se conectado)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Próxima folha | `list_payrolls` / `list_pay_periods` | Data e valor esperado: o maior compromisso de caixa da semana |

## Anúncios (TikTok Ads, se conectado)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Gasto com anúncios, resultados, custo por resultado | Relatórios do TikTok (`report_integrated_get`) | Últimos 7 dias contra os 7 anteriores; fica ao lado da tendência de vendas |

## Gasto de cartão (Ramp / Expensify, se conectados)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Gasto de cartão da semana | Ramp `ramp_get_transactions` | Some na janela; destaque toda transação individual > 500 (moeda do negócio) |
| Saldo da conta | Ramp `ramp_get_ramp_business_account_balance` | Só leitura |
| Gasto de cartão + comprovantes faltantes | Expensify `Search` | Só leitura; conte despesas sem comprovante |

## Assinaturas (DocuSign, se conectado)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Envelopes não assinados | `getEnvelopes` filtrado pela situação enviado | Aponte todo envelope sem assinatura há > 3 dias, pelo nome |

## Sinais internos (RingEx Chat, se conectado)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Mensagens urgentes da equipe | `read_team_chat` | O mesmo papel do Slack: palavras de escalonamento, conversas que precisam do dono. Só chat: não há dados de ligações aqui |

## Atendimento ao cliente (Zoho Desk, se conectado)

| Métrica | Ferramenta | Observações |
|---|---|---|
| Chamados abertos, escalonamentos | `getTickets` (`status`, `priority`, `sortBy=recentThread`) / `getTicketsMetrics` | Conte os abertos; aponte todo chamado > 48h sem solução e toda prioridade High, pelo nome. `getTickets` rejeita um parâmetro `include`; peça campos extras com `fields` |

## Varredura de riscos

Rode estas junto com as buscas de métricas; não espere as métricas terminarem primeiro.

| Risco | Fonte | Condição de disparo |
|---|---|---|
| Recebíveis vencidos | Faturas do sistema contábil / recebíveis por idade | due_date há > 30 dias, não paga |
| Negociações paradas | HubSpot | Negociação aberta, sem atividade há 7+ dias |
| Negociações atrasadas | HubSpot | Negociação aberta, closedate no passado |
| Conversas de e-mail urgentes | Gmail ou Microsoft 365 | `is:important` ou palavras de escalonamento |
| Pagamentos com falha | PayPal / Square / Stripe | Com falha ou pendente > 200 (moeda do negócio) |
| Nova contestação | Stripe / PayPal | Toda contestação aberta na janela: sempre um item da lista de atenção |
| Envelope antigo sem assinatura | DocuSign | Envelope enviado e sem assinatura há > 3 dias |
| Comprovantes faltantes se acumulando | Expensify | 5+ despesas sem comprovante na janela |

## Paralelismo

Tudo acima deve disparar em um só lote de chamadas. Um pulso completo costuma ter 8–15 chamadas paralelas. Se uma der erro, as demais seguem normalmente e a fonte que falhou aparece em "Fontes indisponíveis" no fim do pulso.
