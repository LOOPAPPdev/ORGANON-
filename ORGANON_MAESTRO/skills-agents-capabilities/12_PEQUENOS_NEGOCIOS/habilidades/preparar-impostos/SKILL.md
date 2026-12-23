---
name: preparar-impostos
description: >
  Prepara os materiais de impostos em uma cadeia de dois elos: conciliar-o-mes confirma
  primeiro que a contabilidade está fechada e conciliada; depois
  organizar-documentos-fiscais calcula o pagamento trimestral estimado ou monta a lista
  anual de 1099-NEC e o pacote do contador com esses números fechados. Exige um sistema
  contábil (MYOB, NetSuite, QuickBooks, Xero ou Zoho Books); usa Gusto, PayPal e Stripe
  quando conectados, ou CSV enviado. Cálculo de imposto federal dos EUA; um negócio de
  fora dos EUA recebe o pacote da contabilidade fechada. Material para contador, nunca
  consultoria tributária; nada é declarado. Ative com "impostos trimestrais", "pagamento
  estimado de imposto", "quanto devo separar", "1099", "1099-NEC", "W-9", "preparação
  anual de impostos", "prepare minha contabilidade para o contador", qualquer sinal de
  prazo de imposto ou pergunta sobre lucro líquido ou renda no ano que soe como receio de
  imposto. Contabilidade do período já fechada, diz o dono: vá direto para
  organizar-documentos-fiscais.
---

Rode a cadeia de impostos. Primeiro a contabilidade, depois os materiais de impostos. A dependência não é opcional: uma estimativa calculada sobre contabilidade não conciliada é um número que o dono vai enviar ao IRS.

Interprete os argumentos:
- `--mode` (padrão: deduzir pela data — de outubro a janeiro, `both`; nos demais meses, `quarterly`) — `quarterly`, `1099` ou `both`
- `--year` (padrão: ano atual)

**Enquadramento:** abra toda entrega com "Preparado para revisão do seu contador. Não é consultoria tributária."

**Um sistema contábil é obrigatório** — MYOB, NetSuite, QuickBooks, Xero ou Zoho Books, o que estiver conectado (`../../compartilhado/neutralidade-de-conectores.md`). Sem um, peça antes de começar uma exportação do resultado e uma exportação de pagamentos por beneficiário.

**Verifique o país antes da Etapa 1.** Leia `País` no bloco `## Contexto do negócio` (`../../compartilhado/moeda-e-pais.md`). O cálculo de imposto da Etapa 2 é federal dos EUA. Se o negócio não fica nos EUA, diga isso em uma linha, rode a Etapa 1 para fechar a contabilidade e entregue ao dono o pacote da contabilidade fechada para o contador, no lugar de uma estimativa dos EUA ou de uma lista de 1099. Não rode o cálculo dos EUA.

**O Expensify, quando conectado, é só de leitura e acrescenta uma coisa que vale a pena:** as despesas
sem comprovante anexado. Mostre esse total e a quantidade junto da estimativa: uma
dedução sem comprovação é o primeiro item sobre o qual o contador vai perguntar, e é mais barato achá-la agora do que
em abril.

## Etapa 0 — Confirme o modo

Se `--mode` não foi informado, diga em uma linha o modo deduzido e deixe o dono redirecionar: "Estamos no fim de janeiro, então vou preparar a estimativa do Q4 e sua lista de 1099. Quer algo diferente?" Não faça uma entrevista de descoberta: o dono digitou /preparar-impostos.

## Etapa 1 — Primeiro a contabilidade (conciliar-o-mes)

Rode `conciliar-o-mes` nos períodos de que o trabalho de impostos depende: do início do ano até o último trimestre completo para `quarterly`, o ano fiscal inteiro para `1099`.

**Verifique antes de fechar de novo.** Confira se cada mês do período já está fechado: conciliado, sem itens abertos, com pacote produzido.

- **Já fechado** → só verifique. Confirme que a conciliação continua valendo, confirme que nada foi lançado depois do fechamento e diga isso em uma linha: "De março a junho já está fechado e continua conciliado. Seguindo para a estimativa." Não rode de novo o fechamento completo em um mês que o dono terminou na semana passada.
- **Não fechado** → rode o fechamento dos períodos abertos. Vale a aprovação da Etapa 6 do próprio `conciliar-o-mes`.
- **Fechado em parte** → feche só os meses abertos e verifique o resto.

**Entra:** os períodos do trabalho. **Sai:** lucro líquido conciliado no ano até agora, detalhe conciliado de pagamentos a fornecedores e prestadores, e uma lista do que ainda não foi resolvido.

### O bloqueio antes da Etapa 2

Não calcule nada até a contabilidade do período estar resolvida. Se ainda houver itens abertos, diga quais são e o que fazem com o valor do imposto:

> "Onze transações ainda estão sem categoria, somando USD 6,800. Até serem classificadas, sua estimativa pode errar cerca de USD 1,500 para mais ou para menos. Classifique-as, ou me diga para seguir e eu registro como premissa."

Se o dono seguir mesmo assim, isso vira uma premissa declarada na entrega, não uma nota de rodapé.

## Etapa 2 — Materiais de impostos (organizar-documentos-fiscais)

Rode `organizar-documentos-fiscais` no modo escolhido, usando só os números conciliados da Etapa 1.

- **Entra:** lucro líquido do ano até agora com a contabilidade fechada (caminho trimestral) ou detalhe conciliado de pagamentos por beneficiário (caminho do 1099).
- **Sai:** o detalhamento do pagamento estimado, com vencimento e tabela completa de premissas, ou a lista de candidatos ao 1099-NEC, com a situação do W-9 e a lista de ações para W-9 faltante, ou os dois.
- **Aprovação:** nenhuma para produzir o pacote. Nada é declarado, nunca.

Quando os dois modos rodarem, faça primeiro a preparação do 1099, que gera os itens de ação com o prazo mais próximo, e depois a estimativa trimestral.

Diga de onde veio o número: "Esta estimativa usa a contabilidade fechada até 30 de junho, não o registro bruto." Essa frase é o que faz a cadeia valer a pena.

Exemplo, Okonkwo Mechanical: "Estimativa do Q3: USD 7,240, vence em 15 de setembro. Feita com USD 92,000 de lucro líquido no ano até o fechamento de junho. Supõe faixa de 22% e empresário individual; confirme os dois com seu contador."

## O que não fazer

- **Não calcule um imposto com contabilidade não conciliada.** Essa é toda a razão de isto ser uma cadeia.
- **Não feche de novo um mês já fechado.** Verifique e siga.
- **Não dê consultoria tributária.** Todo resultado é material preparatório para um contador e diz isso no cabeçalho.
- **Não esconda uma premissa.** Faixa, tipo de empresa, impostos estaduais excluídos, deduções não aplicadas: liste todas para o contador poder ajustar.
- **Não una beneficiários automaticamente.** "John Smith" e "John A. Smith" são apontados para uma pessoa decidir.
- **Não declare nada, nunca.**

## Saída

**Entregue o pacote do contador conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão.** Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente a capa do pacote como página HTML no estilo da casa: a estimativa como bloco de número principal, com o vencimento, a tabela de premissas e a lista de verificação do contador em linhas. Abra com a frase de que não é consultoria tributária. Os documentos do pacote mantêm seus formatos.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; este resultado é uma página de revisão para o dono antes de ir ao contador.

Termine com uma lista de próximos passos para o contador: W-9 faltantes a coletar, premissas a verificar, itens contábeis abertos que podem mudar o número e os prazos a cumprir.

Depois, um fecho curto: o pacote está pronto para o contador, feito com a contabilidade fechada. O próximo passo natural é "previsão de caixa": `prever-fluxo-de-caixa` mostra se o pagamento estimado cabe no caixa no vencimento. Também por perto: "feche o mês" (`/fechar-o-mes`), para manter a estimativa do próximo trimestre com números conciliados, e "monte um relatório" (`criar-relatorio`), para acompanhar a reserva de impostos ao longo do tempo. Ofereça no máximo três e pule qualquer oferta que o dono já recusou nesta sessão.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
