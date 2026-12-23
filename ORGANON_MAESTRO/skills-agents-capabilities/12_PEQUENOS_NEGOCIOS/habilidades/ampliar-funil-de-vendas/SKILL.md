---
name: ampliar-funil-de-vendas
description: >
  Enche o funil do começo ao fim sem o dono precisar vigiar: lê o mercado e a concorrência
  para dar contexto, monta uma lista ordenada de possíveis clientes com nome e o motivo de
  cada um, escreve abordagens personalizadas na voz do dono e registra cada contato no
  CRM. Encadeia encontrar-clientes, escrever-abordagem e manter-crm depois de uma leitura
  de mercado feita na web, com aprovação do dono em cada passagem. Use sempre que o dono
  quiser mais funil, e não uma parte específica dele, inclusive "preciso de mais
  contatos", "encha meu funil", "para quem devo ligar e o que digo", "ache clientes como
  os meus melhores e fale com eles", "monte uma lista de possíveis clientes e escreva os
  e-mails" ou "as vendas pararam, faça algo andar". Use quando o dono quiser negócios
  novos em geral, e não só uma lista ou um único e-mail.
---

Rode a cadeia de criação de funil: uma leitura do mercado pela web para dar contexto, depois `encontrar-clientes` para a lista, `escrever-abordagem` para o texto e `manter-crm` para o registro. Cada habilidade mantém seus próprios pontos de aprovação, e este comando não afrouxa nenhum deles.

Conectores: Apollo (ou Clay) mais HubSpot é o caminho completo. O e-mail (Gmail ou Microsoft 365) acrescenta o envio. O Zoom acrescenta ao registro da Etapa 4 as ligações gravadas de descoberta e de venda: só leitura, só reuniões que o dono organizou ou de que participou, e a lista de gravações cobre uma janela de um mês por chamada, então uma varredura pede mês a mês em vez de um intervalo que ela não consegue retornar. Sem nenhum deles, entram pesquisa na web e um CSV de clientes enviado, saem uma lista em ordem e abordagens redigidas para o dono enviar à mão, e o registro fica em uma planilha. É uma execução de verdade.

## Etapa 1 — Primeiro o contexto do mercado (pesquisa na web)

Rode esta parte aqui mesmo e limite-a ao que ajuda a escolher o público; não é um resumo semanal completo. Percorra fontes públicas sobre os concorrentes do dono e o mercado: sites e preços, anúncios e redes sociais, vagas de emprego e notícias.

**Entra:** a lista de concorrentes acompanhados, se existir, mais fontes públicas. Dados de negociações ganhas e perdidas do HubSpot, quando conectado, que são o sinal mais preciso disponível e não são públicos.

**Sai:** o que mudou no mercado, quais concorrentes aparecem nas negociações perdidas e para onde a demanda se move. Fatos observados e inferências rotulados em separado, sempre.

**Aprovação:** mostre a leitura ao dono e pergunte se ela muda quem procurar. Uma pergunta. Se nada relevante mudou, diga isso em três linhas e siga: um mercado parado é uma resposta válida e não trava a cadeia.

## Etapa 2 — Montar a lista (encontrar-clientes)

Acione o fluxo da habilidade `encontrar-clientes`, levando o contexto da Etapa 1 como entrada para a escolha do público.

**Entra:** a base real de clientes do dono vinda do QuickBooks, do HubSpot ou de um CSV enviado, mais a leitura do mercado. O perfil de cliente ideal é deduzido de quem realmente paga, nunca pedido em abstrato.

**Sai:** 40 a 60 empresas em ordem, com uma pessoa nomeada, um motivo para ligar e uma pontuação de adequação, sinal e facilidade de contato em cada uma. Contatos inferidos marcados como inferidos.

**Aprovação:** o dono tem uma rodada de correção do perfil antes de a lista ser montada: "sim, mas não as que têm menos de 10 funcionários" vale mais que qualquer enriquecimento. Depois ele aprova a lista antes que qualquer texto seja escrito.

**Aprovação:** gravar a lista no HubSpot precisa de um sim próprio, com a quantidade de contatos e empresas declarada. Recusar é aceitável; o XLSX é a entrega.

## Etapa 3 — Escrever a abordagem (escrever-abordagem)

Acione o fluxo da habilidade `escrever-abordagem` com a lista aprovada.

**Entra:** os possíveis clientes em ordem, com seus motivos, mais o perfil de voz compartilhado. Se não houver perfil, ele é criado com 15 a 30 mensagens enviadas pelo próprio dono antes de se escrever uma palavra.

**Sai:** uma sequência fundamentada por possível cliente: primeira mensagem com menos de 120 palavras, todo contato com um motivo novo para existir, verificada no teste de texto genérico antes que o dono a veja.

**Aprovação:** o dono lê a mensagem um inteira, passa os olhos no formato do resto e depois edita. Espere edições. Toda correção volta para o perfil de voz, para não precisar ser feita duas vezes.

**Aprovação:** o envio precisa de um sim explícito para aquele lote específico, dizendo quantas mensagens, para quem, em que cronograma, de qual conta. Aprovar a mensagem um não é aprovar as seguintes: confirme-as em separado ou deixe-as como rascunho.

**Aprovação:** possíveis clientes cujo e-mail foi inferido, e não verificado, são apontados e aprovados como grupo próprio. Devoluções em volume prejudicam o domínio de envio do dono por meses, e esse dano atinge os e-mails aos clientes reais.

Sem um conector de e-mail, tudo roda só com rascunhos, formatados para colar em qualquer lugar.

## Etapa 4 — Registrar (manter-crm)

Acione o fluxo da habilidade `manter-crm` no modo de registro.

**Entra:** todo contato enviado ou redigido, com quem, quando e em que ponto da sequência está.

**Sai:** atividade registrada no contato e na negociação certos, um próximo passo com data em toda linha aberta e os silenciosos destacados para a próxima rodada.

**Aprovação:** gravações no CRM são aprovadas. A criação de contato é anunciada antes de acontecer. Fase e valor da negociação são propostos, nunca gravados. Nada é excluído, nunca.

Sem um CRM, o registro vai para a planilha simples, para que a próxima execução saiba quem já foi contatado. Procurar alguém duas vezes com a mesma abertura é um erro visível e evitável.

## Pontos de aprovação (obrigatórios)

- Nenhuma abordagem é enviada sem aprovação explícita do lote; rascunhos até lá.
- Contatos inferidos são apontados e aprovados em separado dos verificados.
- Nenhuma gravação no CRM sem um sim, e nenhuma negociação criada sem pedido.
- Nenhum e-mail, telefone ou fato sobre concorrente fabricado entra na cadeia em etapa alguma.
- Se um conector falhar (Apollo, HubSpot, o conector de e-mail), cite-o e pergunte se deve tentar de novo, usar arquivos ou parar.

## O que não fazer

- **Não pule a etapa do mercado para chegar mais rápido à lista.** É ela que torna específicos, e não genéricos, os motivos de cada linha.
- **Não encha a lista.** Quarenta linhas pesquisadas para as quais Ray Okonkwo vai mesmo ligar valem mais que quinhentas coletadas em massa que não levam a nada.
- **Não encaixe um nome de empresa em um modelo e chame isso de personalizado.** Se a mensagem poderia ir para qualquer um trocando duas palavras, não está pronta.
- **Não trate uma aprovação como aprovação da cadeia.** A lista, o texto, o envio e a gravação no CRM são quatro decisões separadas.
- **Não envie para endereços inferidos no mesmo lote dos verificados.**
- **Não trate a falta do Apollo como bloqueio.** Pesquisa na web mais uma exportação de clientes é um caminho previsto.

## Saída

**Entregue o pacote do funil conforme a preferência de saída salva do dono; nunca use um arquivo markdown como padrão.** Verifique a `Preferência de saída` do bloco `## Contexto do negócio` (regra do guia de estilo compartilhado, `../../compartilhado/estilo-do-artefato.md`):

- **Artefato visual (o padrão):** apresente a execução como página HTML no estilo da casa: possíveis clientes achados, redigidos e enviados como blocos de número, a lista em linhas com o motivo de cada uma e uma etiqueta de contato inferido quando houver. **Cada mensagem redigida é um bloco para copiar**, para que o dono possa copiá-la e enviá-la à mão.
- **Preferência docx / md / notion / canva:** entregue o mesmo conteúdo nessa forma: um arquivo DOCX ou markdown, uma página do Notion criada pelo conector (destino indicado, sem nunca sobrescrever) ou um Canva Doc criado pelo conector do Canva (um design novo a cada execução, com a data no nome; tabelas viram listas); se o Notion ou o Canva não estiver conectado, use o artefato visual e diga que o motivo é esse.
- **O melhor para a habilidade:** use o artefato visual; este resultado é uma lista de trabalho do dono, não um texto corrido.

Termine com um resumo de um parágrafo: o que a leitura do mercado disse, quantos possíveis clientes entraram na lista e como ela foi montada, quantas mensagens foram redigidas e quantas enviadas e a quem, o que foi gravado no CRM e o que ainda depende do dono.

Depois, um fecho curto: o funil está cheio e todo contato está registrado. O próximo passo natural é "os contatos estão esfriando": `responder-contatos-rapido` pega as respostas e as novas consultas que esta abordagem gera antes que esfriem. Também por perto: "reconquiste clientes que sumiram" (`/reativar-clientes`), para os clientes já perdidos, e "meu marketing está funcionando?" (`ver-pulso-do-crescimento`), para ver se o esforço aparece nos números. Ofereça no máximo três e pule qualquer oferta que o dono já recusou nesta sessão.

## Usar uma ferramenta que não está na lista

Os conectores citados nesta habilidade são os caminhos testados, não uma barreira. Se o dono quiser que este fluxo use uma ferramenta não conectada ou não listada, ofereça `criar-conector`: ela verifica primeiro o diretório de conectores e, se não houver, conecta pelo Zapier, nunca programando à mão sobre uma API bruta. Quando a conexão existe, a ferramenta entra nesta habilidade como qualquer outro conector opcional, com os mesmos pontos de aprovação.
