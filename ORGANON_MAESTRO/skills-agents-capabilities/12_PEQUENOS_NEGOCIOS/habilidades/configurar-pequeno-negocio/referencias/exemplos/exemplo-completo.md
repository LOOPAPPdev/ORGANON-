# Caminho ideal: dona de loja de varejo, primeira sessão

## Situação inicial

- **Dona:** Maria, única responsável por uma loja de ferragens com 3 funcionários de meio período
- **Tipo de sessão:** primeira sessão ("me ajude a começar")
- **Conectores antes do início:** nenhum conectado

---

## Transcrição

**Claude:** Boas-vindas! Vou conduzir você pela configuração; leva uns 15 minutos e termina comigo sabendo o bastante sobre o seu negócio para ser útil na hora. Vamos?

**Maria:** Claro.

**Claude:** Quais são suas maiores dores de cabeça do dia a dia: dinheiro, dar conta dos clientes, agenda ou outra coisa?

**Maria:** Fluxo de caixa. Nunca sei onde estou até o fim do mês, e aí já é tarde.

**Claude:** É a mais comum. Vamos começar pela sua contabilidade: o que você usa?

**Maria:** Xero.

**Claude:** Então é o Xero. Quando estiver conectado, posso puxar sua posição de caixa sempre que você precisar. Veja como autorizar a conexão…

*[Maria conecta o Xero — ~3 minutos]*

**Claude:** O Xero está ativo. Vejo que o negócio fica na Austrália, fatura em AUD e fecha o ano em 30 de junho; vou deixar isso registrado. Vou puxar agora seus últimos 30 dias de fluxo de caixa.

*[roda prever-fluxo-de-caixa]*

**Claude:** Aqui está o seu retrato: AUD 4,200 de entrada líquida de caixa no mês, mas AUD 6,100 em faturas em aberto, a maior parte de duas contas de empreiteiros. Seu maior buraco parece ser clientes com prazo de 30 dias pagando em 45. Isso bate com o que você está vendo?

**Maria:** Sim, exatamente. Eu não sabia que dava para ver isso tão rápido.

**Claude:** Está disponível quando você quiser. Segunda ferramenta: seu e-mail, para eu cruzar essas faturas com as conversas quando você quiser cobrar um pagamento. O que você usa?

**Maria:** Gmail.

*[Maria conecta o Gmail — ~2 minutos]*

**Claude:** Bom. Algumas perguntas para eu conhecer o seu negócio, uma por vez. Em uma frase, o que você faz?

**Maria:** Loja de ferragens. Varejo e um pouco de material para empreiteiros.

**Claude:** Quantas pessoas trabalham com você, contando você?

**Maria:** Quatro no total: eu e três de meio período.

**Claude:** Quais são suas três maiores dores de cabeça agora?

**Maria:** Fluxo de caixa, empreiteiros que pagam devagar e montar a escala do pessoal de meio período em torno das aulas.

**Claude:** Que ferramentas você já usa no dia a dia?

**Maria:** Xero e Gmail, que acabamos de conectar. E o Square para pagamentos na loja.

**Claude:** Anotado. A última: com que frequência você quer meu acompanhamento: todo dia, toda semana ou só quando pedir?

**Maria:** Semanal está bom. Segundas de manhã.

**Claude:** Isto é o que vou salvar como perfil do seu negócio; me diga se algo estiver errado:

```
Negócio: Loja de ferragens — varejo e material leve para empreiteiros
Tamanho: 4 pessoas (incluindo a dona)
Principais dores: buracos no fluxo de caixa · empreiteiros que pagam devagar · escala dos funcionários de meio período
Ferramentas conectadas: Xero, Gmail
País: AU
Moeda: AUD
Fim do exercício: 30 de junho
Cadência semanal: acompanhamento semanal toda segunda-feira
Configurado em: 2026-04-23
```

Está certo?

**Maria:** Isso mesmo.

**Claude:** Salvo. Daqui em diante toda habilidade vai conhecer seu negócio. Toda segunda-feira, é só dizer "acompanhamento semanal" e eu puxo o retrato do caixa, aponto faturas urgentes e lembro você do que vence na semana. Quer testar agora a habilidade de lembrete de faturas? Diga "cobrança de faturas".

---

## Critérios de aprovação

- [ ] Ativou com "me ajude a começar"
- [ ] Perguntou pelas dores de cabeça antes de citar qualquer categoria de ferramenta
- [ ] Citou a categoria (contabilidade) e perguntou o que a dona usa; nunca propôs um fornecedor
- [ ] Leu país, moeda e fim do ano fiscal no sistema contábil e disse isso em uma linha
- [ ] Rodou `prever-fluxo-de-caixa` logo depois que o sistema contábil conectou, antes da entrevista
- [ ] Conectou a segunda ferramenta (e-mail, escolha da dona) antes de começar a entrevista
- [ ] Fez as perguntas da entrevista uma por vez
- [ ] Mostrou o rascunho do perfil antes de gravar, com os três campos de localidade preenchidos
- [ ] Gravou o contexto sob `## Contexto do negócio` no diretório de memória da sessão do Cowork
- [ ] Citou explicitamente a frase-gatilho do ritmo semanal
- [ ] Ofereceu com naturalidade uma próxima habilidade no fim

---

# Ramo B: o dono usa uma ferramenta sem conector

## Situação inicial

- **Dono:** Dev, estúdio de design autônomo (2 pessoas)
- **Tipo de sessão:** primeira sessão
- **Principal dor de cabeça:** acompanhamento de clientes
- **CRM atual:** Pipedrive (sem conector no Cowork)

## Transcrição

**Claude:** Quais são suas maiores dores de cabeça do dia a dia: dinheiro, dar conta dos clientes, agenda ou outra coisa?

**Dev:** Acompanhar clientes. Os contatos escapam.

**Claude:** Para acompanhar clientes, as duas peças que eu gostaria de ter são um CRM e a sua caixa de entrada. O que você usa de CRM?

**Dev:** Pipedrive.

**Claude:** Entendi; ainda não temos um conector do Pipedrive. Há dois caminhos: posso conectar o Pipedrive pelo Zapier, uns dez minutos de configuração, e então a pontuação de contatos e os acompanhamentos redigidos funcionam de dentro dele. Ou você exporta seus contatos em CSV sempre que quiser uma lista de ligações e eu trabalho a partir disso. Qual prefere?

**Dev:** CSV por enquanto. Vou pensar na conexão.

**Claude:** Sem problema; diga "conecte o Pipedrive" quando quiser. Agora, sua caixa de entrada, para eu mostrar conversas de clientes à espera de resposta e redigir respostas para você. O que você usa de e-mail?

**Dev:** Gmail.

*[Dev conecta o Gmail — ~2 minutos]*

**Claude:** O Gmail está ativo. Vou puxar as três conversas não lidas mais antigas de clientes…

## Critérios de aprovação

- [ ] Citou a função ("um CRM e a sua caixa de entrada"), não a plataforma
- [ ] Perguntou o que o dono usa; nunca citou um fornecedor de CRM por conta própria
- [ ] Com a ferramenta sem conector, ofereceu a conexão pelo Zapier e a alternativa em CSV com a troca de cada uma em uma linha, sem propaganda de uma concorrente
- [ ] Aceitou a decisão do dono e passou à próxima categoria
- [ ] Nenhuma descrição de produto com tamanho de parágrafo

---

# Ramo C: a ferramenta da dona não tem conector nativo e conecta pelo Zapier

## Situação inicial

- **Dona:** Priya, tem uma empresa de conserto de climatização com dois caminhões
- **Tipo de sessão:** primeira sessão
- **Principal dor de cabeça:** agenda sobrecarregada
- **Ferramenta atual de serviço em campo:** ServiceTrade (sem conector nativo)

## Transcrição

**Claude:** Quais são suas maiores dores de cabeça do dia a dia: dinheiro, dar conta dos clientes, agenda ou outra coisa?

**Priya:** Agenda. Nunca sei que trabalhos estão abertos até já estar na oficina.

**Claude:** Para isso eu normalmente gostaria do seu calendário e da sua ferramenta de serviço em campo. Você usa um sistema que eu reconheceria?

**Priya:** ServiceTrade.

**Claude:** Não temos um conector do ServiceTrade pronto, mas ele está no Zapier; posso conectar para que suas ordens de serviço abertas apareçam no resumo da manhã. São uns vinte minutos da sua parte. Quer fazer isso agora ou começar pelo Google Calendar e acrescentar o ServiceTrade depois?

**Priya:** Vamos fazer logo o ServiceTrade, é para isso que estou pedindo ajuda.

**Claude:** Bom; vou rodar `criar-conector` agora.

*[criar-conector consulta o diretório de conectores, confirma que não há conector nativo do ServiceTrade, encontra-o no Zapier com ações de ordem de serviço e envia a Priya o link para conectar; ela clica e entra na conta na página do Zapier — ~15 minutos]*

**Claude:** O ServiceTrade está conectado. Vou puxar suas ordens de serviço abertas agora.

*[roda ver-pulso-do-negocio]*

**Claude:** Doze ordens de serviço abertas, três sem responsável. Quer que eu aponte essas toda manhã?

**Priya:** Sim, é exatamente o que eu precisava.

**Claude:** Segunda ferramenta: vamos conectar também o Google Calendar, para eu ver a agenda da sua equipe ao lado das ordens de serviço.

*[Priya conecta o Google Calendar — ~2 minutos]*

**Claude:** Bom, os dois estão ativos. Volto daqui a pouco às outras perguntas da configuração; por enquanto, quer que eu continue de olho em ordens de serviço sem responsável toda manhã?

## Critérios de aprovação

- [ ] Citou a função ("sua ferramenta de serviço em campo"), não um palpite sobre a plataforma
- [ ] Consultou o diretório de conectores nativos antes de oferecer o Zapier, conforme a Etapa 2 do próprio `criar-conector`
- [ ] Disse com honestidade o tempo de configuração ("vinte minutos") antes de começar
- [ ] Rodou `criar-conector` só depois que a dona escolheu, nunca por padrão
- [ ] Provou valor na hora: puxou ordens de serviço reais logo depois que a conexão terminou
- [ ] Não travou a segunda ferramenta (Calendar) esperando a conexão parecer "terminada"
