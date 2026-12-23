# Pequenos Negócios — seu assistente de negócios com IA

**Por Anthropic**

Um plugin que dá ao Claude tudo o que ele precisa para ajudar a administrar o seu
pequeno negócio: 44 habilidades de finanças, vendas, marketing, operações e
contratação, mais um roteador que entende português simples.

Você não precisa decorar nada. Diga ao Claude o que precisa — "estou preocupado
em pagar a folha", "um cliente está bravo", "quem me deve dinheiro?" — e ele
escolhe a habilidade certa e conduz você passo a passo. Toda habilidade para
antes de agir: nada é enviado, publicado ou pago sem a sua autorização.

> **Importante**: este plugin ajuda com fluxos de trabalho de pequenos negócios, mas
> não oferece aconselhamento financeiro, tributário, jurídico ou de RH. Revise todos os
> resultados (e, quando for o caso, peça a revisão de um profissional qualificado)
> antes de usar.

---

## Como começar

1. Instale o plugin. No Claude Code, a partir da raiz do repositório ORGANON:

   ```bash
   claude plugin marketplace add ./ORGANON_MAESTRO/skills-agents-capabilities
   claude plugin install pequenos-negocios@organon-maestro
   ```

   A versão original, em inglês, está em
   [claude.com/plugins](https://claude.com/plugins/).
2. Diga **"quero começar"** — uma configuração de 15 minutos conecta as suas duas
   primeiras ferramentas, prova o valor com uma execução real, aprende sobre o seu
   negócio e registra a sua marca, para que todo relatório saia nas suas cores.
3. Daí em diante, basta descrever o que você precisa.

Ainda não conectou nenhuma ferramenta? Todas as habilidades funcionam mesmo assim:
com uma exportação CSV, um e-mail colado, um PDF enviado ou uma simples conversa.
Os conectores aprofundam o resultado, mas nunca são obrigatórios.

Já tinha conectado uma ferramenta antes de instalar? Ela pode aparecer duas vezes:
uma nos seus próprios conectores e outra na aba Connectors deste plugin.
É a mesma ferramenta. Qualquer uma das entradas funciona, o plugin usa a que
estiver autorizada e você nunca precisa conectar as duas.

---

## O que você pode dizer

**Dinheiro e caixa**
- "Consigo pagar a folha?" · "Previsão de caixa" · "Feche a contabilidade"
- "Pague as contas" · "Quem me deve dinheiro?" · "Impostos" / "1099"
- "Monte um relatório" · "Meus relatórios recorrentes, com agendamento"

**Vendas e crescimento**
- "Encontre clientes para mim" · "Para quem devo ligar?" · "Lista de ligações"
- "Escreva esta abordagem" · "Encha meu funil" · "Reconquiste clientes sumidos"
- "Orce este serviço" / "proposta" / "edital" · "Atualize o CRM"

**Marketing**
- "Meu marketing funciona?" · "Resumo semanal de crescimento"
- "Faça o conteúdo" · "Rode este briefing" · "Meus anúncios" · "SEO"
- "O que devo promover?"

**Clientes e reputação**
- "O que os clientes estão dizendo?" · "Um cliente está chateado"
- "Confira meus pedidos: tem algo prestes a explodir?"

**Operações e pessoas**
- "Veja meu e-mail" · "Me atualize" · "Resumo de segunda"
- "Reposição" / "estoque" · "Escreva um anúncio de vaga" · "Avalie estas candidaturas"
- "Revise este contrato" · "Editais" / "licitações públicas"

**Do seu jeito**
- "Atualize minha marca" — suas cores e seu logo em toda página, a partir de um link
- "Automatize isto" — transforme uma tarefa repetida em uma habilidade com nome
- "Conecte ao meu ERP" — conecte uma ferramenta que não tem conector oficial

## As 44 habilidades

**Finanças (12):** processar-contas-a-pagar · prever-fluxo-de-caixa · fechar-o-mes ·
cobrar-faturas · conciliar-o-mes · pagar-contas · preparar-folha · planejar-folha
· criar-relatorio · entregar-relatorios · preparar-impostos ·
organizar-documentos-fiscais

**Vendas e contatos (8):** montar-lista-de-ligacoes · manter-crm ·
ampliar-funil-de-vendas · encontrar-clientes · priorizar-contatos ·
escrever-abordagem · reativar-clientes · responder-contatos-rapido

**Marketing (8):** gerenciar-anuncios · criar-pecas-no-canva · planejar-conteudo ·
ver-pulso-do-crescimento · resumir-marketing-da-semana · acompanhar-reputacao ·
melhorar-visibilidade-online · produzir-conteudo-social

**Clientes e propostas (4):** revisar-contrato · escrever-propostas-para-editais ·
criar-proposta · responder-chamados

**Operações e contratação (5):** selecionar-candidatos · organizar-emails ·
planejar-estoque · criar-vaga · repor-estoque

**Resumos (2):** ver-pulso-do-negocio · resumir-a-semana

**Configuração e criação (5):** configurar-pequeno-negocio ·
roteador-pequenos-negocios · definir-estilo-da-marca · criar-agente · criar-conector

Onze delas (como fechar-o-mes e planejar-folha) são fluxos que encadeiam outras
habilidades, com um ponto de aprovação em cada etapa.

---

## Como o plugin protege você

- **Aprovação em todos os pontos.** Nada é enviado, publicado, pago ou gravado
  nos seus sistemas sem um sim explícito. Classificar contas e pagar contas são
  duas aprovações separadas. A folha fica preparada; quem aperta o botão é você.
- **Nenhum número inventado.** Um valor que não pode ser lido é relatado como
  ilegível, nunca adivinhado.
- **Seus dados continuam seus.** As habilidades leem o necessário para a execução e
  gravam só o que você aprova.

---

**Versão atual:** 1.35.4 — 2026-12-16
