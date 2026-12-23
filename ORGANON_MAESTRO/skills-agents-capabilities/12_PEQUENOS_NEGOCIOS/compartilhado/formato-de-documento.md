# Preferência de formato de documento — padrão e exceção de todo o plugin

**Alcance:** habilidades que entregam ao dono um documento feito para sair da
conversa: uma proposta, um anúncio de vaga, um pacote de contratação. Isto não trata de
painéis, listas de ligações nem de nada lido uma vez e usado dentro da conversa:
a regra de entrega de `compartilhado/estilo-do-artefato.md` já cobre esses casos, e
este arquivo não os altera.

---

## A preferência

Definida uma vez em `configurar-pequeno-negocio`, guardada no diretório de memória da sessão do Cowork
como a linha `Preferência de saída` do bloco `## Contexto do negócio` (o formato do bloco
está em `habilidades/configurar-pequeno-negocio/referencias/lista-de-configuracao.md`). Os
seis valores salvos são `artefatos visuais`, `docx`, `md`, `notion`, `canva`, `o melhor para a
habilidade`; as seis opções abaixo correspondem a eles nessa ordem:

Seis opções, perguntadas como múltipla escolha:

- **Uma página com estilo aqui (artefato HTML)** — o padrão, e o que a maioria dos donos
  quer na maior parte do tempo. Fácil de ver, fácil de compartilhar por link, nada para
  baixar.
- **Documentos Word (.docx)** — para donos que imprimem, enviam por e-mail como anexo ou
  precisam editar à mão no Word antes de enviar.
- **Arquivos simples de markdown ou texto** — para donos que colam o conteúdo nas
  próprias ferramentas (um site de vagas, um ATS, um CMS) em vez de enviar um arquivo como está.
- **Páginas do Notion** — o documento é criado como página pelo conector do
  Notion, em um destino que o dono indica, sem nunca sobrescrever uma página
  existente. Se o Notion não estiver conectado nesta execução, diga isso e use o artefato
  HTML; não trave a entrega. As regras de gravação são as mesmas que
  `compartilhado/estilo-do-artefato.md` define para a preferência `notion`.
- **Canva Docs** — o documento é criado como Canva Doc pelo conector do
  Canva, um design novo a cada execução, com a data no nome e o conteúdo colocado
  literalmente. Se o Canva não estiver conectado nesta execução, diga isso e use o
  artefato HTML; não trave a entrega. As regras de gravação e os
  limites de conteúdo (sem tabelas, gráficos ou links em um Canva Doc) são os que
  `compartilhado/estilo-do-artefato.md` define para a preferência `canva`.
- **O que servir melhor no momento** — o dono aceita deixar a decisão para o julgamento
  em cada documento. Trate como se não houvesse preferência.

## O padrão

**Sem preferência salva, ou "o que servir melhor no momento" → artefato HTML.**
Toda habilidade que este arquivo governa apresenta por padrão o documento como um artefato no
estilo da casa e nada mais, a menos que a preferência salva do dono diga
outra coisa, ou que um mecanismo posterior específico exija um arquivo real seja qual for
a preferência (abaixo).

## A exceção — quando um arquivo real é exigido seja qual for a preferência

Uma preferência declarada por HTML nunca remove um arquivo que o *mecanismo* exige;
ela só remove arquivos que existiam apenas como formato de cortesia. Na prática:

- **Envio para assinatura eletrônica** (DocuSign) precisa de um documento real para anexar:
  produza-o mesmo que a preferência seja só HTML, e diga isso em uma linha:
  *"Este ainda precisa de um arquivo real para o DocuSign. Vou fazer o .docx para
  isso; a página continua aí para você revisar primeiro."*
- **Um destino que só aceita arquivo** (o campo de envio de um site de vagas, o formato
  de envio do portal de um financiador) funciona do mesmo jeito: a exigência do destino
  vence, dita com clareza, uma vez.

Essa distinção é a razão deste arquivo: **a preferência decide a
cópia de cortesia; uma exigência externa real nunca é opcional.**

## Habilidades que isto governa hoje

- `criar-proposta` — Etapa 5. DOCX e PDF são produzidos só quando a
  preferência pede; o artefato HTML é o padrão e sempre
  oferecido.
- `criar-vaga` — o anúncio da vaga e o guia de entrevista seguem a
  preferência (os dois costumam ser colados ou lidos, não arquivados); a carta-proposta
  continua sendo um arquivo real por padrão, porque a Fase 6 a encaminha ao
  DocuSign: é a regra de exceção acima, não uma exceção a ela.

**Deixados de fora de propósito:** o DOCX com marcações de `revisar-contrato` (um formato
de revisão jurídica que o dono pede explicitamente, não um padrão), o XLSX de `criar-relatorio`
/`entregar-relatorios` (um anexo de dados de trabalho, não uma escolha de estilo de
documento) e `escrever-propostas-para-editais` (os portais dos financiadores ditam o formato
de envio, não o dono). Aplicar uma preferência de gosto pessoal a um arquivo que um
terceiro exige em um formato específico seria a correção errada.

## Se a preferência não estiver definida quando uma habilidade rodar

Pergunte uma vez, de forma breve, como em qualquer outra falta de contexto:
*"Uma pergunta rápida: você quer isto como página aqui, documento Word, página do Notion ou do Canva,
ou depende?"*
Guarde a resposta como a linha `Preferência de saída` no bloco `## Contexto do negócio`
para nunca perguntar de novo. Não
trave a entrega por causa da resposta: use o artefato HTML por padrão nesta execução
se o dono estiver no meio de uma tarefa e preferir responder depois.
