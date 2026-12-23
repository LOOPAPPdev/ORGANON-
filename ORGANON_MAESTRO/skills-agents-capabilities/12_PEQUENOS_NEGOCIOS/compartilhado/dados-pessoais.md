# Dados pessoais — o que nunca sai do sistema de origem

**Compartilhado por todo o plugin.** Os sistemas conectados de folha, RH, impostos, contabilidade, pagamentos
e atendimento retornam mais sobre uma pessoa do que qualquer entrega precisa.
A regra é a mesma em toda habilidade: use um campo para fazer o trabalho, nunca
o reproduza.

---

## Nunca reproduzidos, em nenhum resultado

Nem na conversa, nem em um artefato HTML, nem em uma página do Notion ou do Canva, nem em uma
planilha, nem em uma nota de CRM, nem em um rascunho de e-mail, nem em uma linha de registro:

- Números do Social Security, identificações fiscais individuais e números de identidade nacional. O
  EIN de uma empresa em um 1099 é a única exceção prevista.
- Datas de nascimento.
- Endereços residenciais de funcionários e prestadores. O local de trabalho é aceitável.
- Números completos de cartão, CVVs e datas de validade. Os últimos quatro dígitos identificam um
  cartão; nada além disso é necessário.
- Números completos de conta bancária e de roteamento, do negócio ou de quem ele
  paga. Os últimos quatro dígitos ou o nome do banco são o limite.
- Imagens ou números de documentos oficiais e passaportes, e qualquer dado de um I-9.

Quando o resultado de uma ferramenta traz um destes (os dados de funcionários do Gusto e do QuickBooks Payroll
trazem data de nascimento, marcações de SSN e endereços residenciais; o registro de um fornecedor ou cartão traz o número
completo), ele é lido para a etapa que precisa dele e descartado. Não é copiado
em anotações de trabalho, não é repetido para confirmar e não é deixado em uma
página gerada.

---

## Restritos ao resultado que precisa deles

- **Pagamento por pessoa** (valor-hora, horas, bruto, líquido, descontos) aparece só em
  resultados de folha e de impostos — `preparar-folha`, `planejar-folha`,
  `organizar-documentos-fiscais` e as linhas de lançamento em `conciliar-o-mes` — nunca
  em um resumo, um retrato, um resultado de contratação ou um rascunho para clientes.
- **Detalhes médicos, de deficiência, de motivo de afastamento e de grupo protegido** vistos em
  um currículo, um pedido de folga ou um chamado não são levados a nenhuma pontuação,
  nota ou resultado. Valem as regras de seleção justa de `selecionar-candidatos`.
- **Dados de contato de clientes** vão só para onde a etapa da habilidade os envia:
  o CRM oficial ou o rascunho endereçado àquele cliente. Nunca para uma
  mensagem em canal compartilhado nem para um artefato destinado a um público maior.

---

## Quando o dono pedir mesmo assim

Diga que o campo não é reproduzido por este plugin e indique o sistema de
origem, onde ele fica sob os próprios controles de acesso. Uma linha, sem sermão.

---

## Habilidades que isto governa primeiro

`preparar-folha`, `planejar-folha`, `selecionar-candidatos`, `organizar-documentos-fiscais`,
`processar-contas-a-pagar`, `responder-chamados` e `conciliar-o-mes`. Todas as
outras habilidades aplicam a regra no momento em que um conector retorna um dos campos
acima.
