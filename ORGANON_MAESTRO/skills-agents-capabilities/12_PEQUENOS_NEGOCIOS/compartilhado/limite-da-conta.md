# Limite da conta — um repositório de documentos conectado não é do dono por padrão

**Compartilhado por todo o plugin.** A falha que isto evita: `escrever-propostas-para-editais`
não tem conector de fonte de oportunidades, recorre ao Google Drive,
e o Drive ligado à sessão pertence a outra
empresa. A habilidade lê anotações confidenciais de projetos de outra organização e
as trata como o histórico do dono. Nada no conector diz
de quem é o Drive.

## As regras

1. **Um repositório de documentos (Google Drive, M365, Notion, Dropbox) é entrada só para
   os arquivos do próprio dono.** Antes da primeira leitura, confirme que é dele:
   o domínio de e-mail ou o nome de exibição da conta conectada corresponde ao
   bloco `## Contexto do negócio` (nome do negócio, domínio do site), ou o
   dono indicou a pasta ou o arquivo nesta sessão. Se ainda não houver
   contexto do negócio, ou a conta não corresponder, pare e pergunte em uma
   linha — "O Drive conectado aqui parece ser de <account>; é seu, ou
   devo usar um arquivo enviado?" — e não leia nada até a resposta.
2. **Busque pelo nome, nunca navegue.** Toda consulta a um repositório leva o
   nome do negócio, o nome do programa ou projeto, ou o nome exato do arquivo que o
   dono informou. "Arquivos recentes" e listagens de pastas sem filtro nunca são um
   caminho de descoberta.
3. **A falta de um conector de dados nunca leva a um repositório de documentos.** Sem
   fonte de oportunidades, sem CRM, sem sistema contábil: use pesquisa na web quando houver fonte
   pública, um arquivo enviado ou uma pergunta ao dono. Nunca significa
   "procure no Drive algo parecido".
4. **Tudo que veio de um repositório que não corresponde é descartado, não
   resumido.** Se uma leitura já ocorreu antes de perceber a divergência,
   diga isso, retire-a do material de trabalho e não leve nada dela a uma
   entrega.

## Habilidades que isto governa primeiro

`escrever-propostas-para-editais` (envios anteriores do Drive ou M365). As mesmas quatro
regras estão ligadas à primeira leitura em `criar-proposta`, `revisar-contrato`,
`criar-vaga`, `selecionar-candidatos`, `organizar-emails`, `responder-contatos-rapido`,
`escrever-abordagem` e `cobrar-faturas`. Uma caixa de e-mail é um repositório de documentos para
este fim: um Gmail ou Microsoft 365 conectado só é do dono quando o
endereço corresponde ao contexto do negócio ou o dono o indica.
