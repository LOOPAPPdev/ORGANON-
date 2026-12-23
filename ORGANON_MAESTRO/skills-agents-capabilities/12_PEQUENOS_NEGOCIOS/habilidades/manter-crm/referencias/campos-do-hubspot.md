# Campos e tipos de atividade do HubSpot

Os objetos, propriedades e tipos de atividade específicos do HubSpot que a habilidade `manter-crm` lê e grava. Só os campos listados aqui estão no escopo desta habilidade; todo o resto do HubSpot fica intocado.

## Contatos — gravação

| Campo         | Uso                                                                                    |
|---------------|----------------------------------------------------------------------------------------|
| `email`       | Identificador principal para busca + eliminação de duplicatas. Sempre preenchido na criação. |
| `firstname`   | Preenchido pela assinatura do e-mail ou pelo convite da agenda, se disponível. Deixe em branco se desconhecido. |
| `lastname`    | Preenchido pela assinatura do e-mail ou pelo convite da agenda, se disponível. Deixe em branco se desconhecido. |
| `company`     | Preenchido pelo domínio da assinatura do e-mail ou pela organização da agenda, se disponível. |

Não grave nenhuma outra propriedade de contato. Responsável, estágio do ciclo de vida e origem do contato são campos administrados pelo usuário: nunca sobrescreva.

## Contatos — leitura (para busca)

| Campo         | Uso                                                                |
|---------------|--------------------------------------------------------------------|
| `email`       | Chave de busca. Correspondência exata sem distinguir maiúsculas.   |
| `firstname` · `lastname` · `company` | Mostrados ao usuário ao resolver ambiguidades. |
| `hs_object_id`| Usado para associar a negociações e atividades.                    |

## Negociações — leitura (todos os caminhos de limpeza + identificação)

| Campo                       | Uso                                                      |
|-----------------------------|----------------------------------------------------------|
| `dealname`                  | Mostrado ao usuário; usado na correspondência aproximada com o tema do e-mail/da reunião |
| `dealstage`                 | Só leitura na limpeza: sinalize divergências, nunca mude |
| `amount`                    | Lido na limpeza; sinalize se um e-mail/uma reunião recente indicar mudança |
| `closedate`                 | Lido na limpeza; sinalize se desatualizado               |
| `hs_next_step`              | Leia + proponha atualizações na limpeza                  |
| `hubspot_owner_id`          | Mostrado ao usuário; nunca alterado                      |
| `notes_last_updated`        | Usado para detectar negociações paradas. É a "Last Activity Date" do HubSpot no objeto de negociação. Não existe propriedade `hs_lastactivitydate`; não a procure |
| Contatos associados         | Usados para determinar se os participantes de e-mails/reuniões recentes estão na negociação |

## Negociações — gravação (só no caminho de limpeza, com aprovação)

| Campo           | Regra                                                            |
|-----------------|------------------------------------------------------------------|
| `hs_next_step`  | Proponha atualizações; grave só com aprovação explícita do usuário |
| `closedate`     | Proponha atualizações; grave só com aprovação explícita do usuário |
| `amount`        | Proponha atualizações; grave só com aprovação explícita do usuário |
| Assoc. de contato | Proponha incluir participantes que faltam na negociação; grave só com aprovação |

**Nunca grave** `dealstage`, `pipeline`, `hubspot_owner_id` nem propriedade personalizada alguma durante a limpeza. São administrados pelo dono.

## Atividades — gravação

| Tipo de atividade              | Usado por      | Campos preenchidos                                                       |
|--------------------------------|----------------|--------------------------------------------------------------------------|
| Atividade de e-mail (`EMAIL`)  | Caminho do e-mail | `hs_email_subject` (assunto da conversa), `hs_email_text` (resumo, não a conversa inteira), `hs_timestamp` (hora da última mensagem), contato(s) + negociação associados |
| Atividade de ligação (`CALL`)  | Caminho da ligação | `hs_call_title` (título do evento), `hs_call_body` (resumo), `hs_call_duration` (da agenda), `hs_timestamp` (início do evento), contato(s) + negociação associados |
| Nota (`NOTE`)                  | Caminho da limpeza | `hs_note_body` (ao sinalizar para revisão futura algo que não cabe em uma atualização de campo) |

Use o vocabulário padrão de atividades do HubSpot. Não invente tipos de atividade personalizados.

## Regras de associação

- Toda atividade precisa estar associada à negociação E a pelo menos um contato.
- Se um contato for criado na hora durante o registro da atividade, associe-o à negociação na mesma operação, para que a atividade apareça nas linhas do tempo do contato e da negociação.
- Não associe um contato a uma negociação em um fluxo de registro de atividade, a menos que ele seja de fato participante daquela conversa de e-mail ou reunião.
