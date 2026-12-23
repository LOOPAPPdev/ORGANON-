# Armadilhas

Casos-limite em que a habilidade `manter-crm` tem mais chance de produzir dados ruins no CRM. Cada entrada usa o padrão Certo / Errado.

---

## Armadilha: criar um contato duplicado quando o e-mail já está no HubSpot com outra grafia de maiúsculas

**Por que importa:** o HubSpot elimina duplicatas pela correspondência exata do e-mail. `Sarah.Lin@acme.com` e `sarah.lin@acme.com` são tratados como distintos, mas um dono que já criou um deles verá uma duplicata surgir em silêncio. Isso destrói a confiança dele na habilidade.

### ✗ Errado

> Procurei `Sarah.Lin@acme.com` no HubSpot — nenhuma correspondência. Criando novo contato: Sarah Lin (Sarah.Lin@acme.com).

O novo contato é criado; o contato `sarah.lin@acme.com` que o dono já tinha agora tem uma duplicata.

### ✓ Certo

> Procurei `sarah.lin@acme.com` no HubSpot (sem distinguir maiúsculas) — nenhuma correspondência. Criando novo contato: Sarah Lin (sarah.lin@acme.com). Aviso antes de gravar.

Sempre converta o e-mail para minúsculas antes da busca. Anuncie a criação para que o dono pegue os erros.

---

## Armadilha: gravar a conversa de e-mail inteira como corpo da atividade

**Por que importa:** as atividades do HubSpot são superfícies de sinal para leitura rápida, não um arquivo de transcrições. Uma conversa de 12 mensagens colada no corpo da atividade é inútil; um resumo de três frases do que foi combinado permite agir.

### ✗ Errado

> **Corpo da atividade:**
> *De: Sarah Lin — qui, 9 de abr…*
> *Oi! Dando sequência à nossa ligação, aqui estão as especificações que discutimos…*
> *[mais 1,200 palavras]*

O dono passa direto por isso toda vez.

### ✓ Certo

> **Corpo da atividade:** Sarah confirmou o escopo da expansão do Q2 — 50 licenças, USD 18K de valor anual do contrato, início em 1º de junho. Ela envia a SOW assinada até sexta. Nenhuma pergunta em aberto.

O resumo cita as decisões, os números e o próximo passo.

---

## Armadilha: criar automaticamente uma negociação quando a certa não pode ser identificada

**Por que importa:** negociações duplicadas são muito difíceis de desembaraçar no HubSpot: dividem o histórico de atividades, confundem os relatórios, e o dono em geral só percebe semanas depois, quando uma previsão parece errada.

### ✗ Errado

> Nenhuma negociação aberta encontrada para Sarah Lin na Acme. Criando nova negociação: "Acme — nova oportunidade" e registrando a ligação nela.

Agora há duas negociações da Acme e o dono não faz ideia de qual é a real.

### ✓ Certo

> Nenhuma negociação aberta encontrada para Sarah Lin na Acme. Em qual negociação devo registrar isto? Opções: (1) Acme Q2 Expansion (ganha em fev), (2) Acme Renewal 2027 (aberta). Ou prefere não registrar por enquanto?

Pergunte. Nunca crie uma negociação em nome do dono.

---

## Armadilha: tentar identificar registros em um portal vazio

**Por que importa:** um portal novo do HubSpot devolve zero contatos e zero negociações, e toda etapa de identificação então "falha" de um jeito que parece um problema de dados. A habilidade começa a propor contatos a criar e negociações em que registrar, e o dono acaba com um CRM semeado por uma execução de registro em vez da própria configuração dele.

### ✗ Errado

> Nenhum contato encontrado para sarah@acme.com. Criando contato. Nenhuma negociação aberta encontrada — em qual negociação devo registrar isto? (nenhuma listada)

O portal não tem nada dentro. Não há negociação para escolher.

### ✓ Certo

> Seu CRM ainda não tem contatos nem negociações — parece novo em folha. Posso manter este registro de ligações no CRM em planilha até ele ter dados (no HubSpot, também posso iniciar a configuração dele próprio). Qual prefere?

Verifique primeiro as contagens (Etapa 3). Um portal vazio é uma questão de configuração, não um problema de identificação. Não use a marca `onboarded` de `get_user_details` como teste: um portal cheio de contatos ainda pode informar `onboarded: false`. A marca diz se a configuração guiada do HubSpot rodou, não se há dados.

---

## Armadilha: propor uma mudança de fase com base na linguagem de um e-mail

**Por que importa:** "Vamos seguir em frente" em um e-mail nem sempre significa "avance para ganha". Clientes dizem isso quando seguem em frente com a avaliação ou com uma etapa de compras. Os donos têm um contexto que a habilidade não tem. Avançar a fase automaticamente é destrutivo para o funil.

### ✗ Errado

> O e-mail de Sarah diz "vamos seguir em frente". Propondo `dealstage` → Closed Won. Gravando agora.

### ✓ Certo

> Alerta: o e-mail de Sarah de 18 de abr ("vamos seguir em frente com a avaliação da Anthropic") pode indicar mudança de fase. A fase atual é "Proposal Sent". Quer avançá-la? Não mudo a fase sem sua autorização explícita.

Mostre a evidência, segure a gravação.

---

## Armadilha: sobrescrever na limpeza um próximo passo definido pelo dono

**Por que importa:** o dono pode ter definido um próximo passo que reflete um contexto que a habilidade não vê: um telefonema, uma conversa no Slack, uma nota particular. Sobrescrevê-lo porque um e-mail recente sugere outra coisa apaga trabalho de verdade.

### ✗ Errado

> `hs_next_step` hoje diz "esperar a revisão jurídica". O último e-mail de Sarah diz "vamos marcar a revisão de preços". Atualizando `hs_next_step` para "marcar a revisão de preços".

### ✓ Certo

> `hs_next_step` hoje diz "esperar a revisão jurídica" (definido por você há 3 dias). O e-mail de Sarah de 19 de abr sugere que uma revisão de preços também é necessária. Proponho acrescentar ou substituir? Atual → Proposto: "esperar a revisão jurídica" → "esperar a revisão jurídica; depois marcar a revisão de preços". Aprova?

Mostre o valor atual, proponha a mudança de forma explícita, espere a aprovação.
