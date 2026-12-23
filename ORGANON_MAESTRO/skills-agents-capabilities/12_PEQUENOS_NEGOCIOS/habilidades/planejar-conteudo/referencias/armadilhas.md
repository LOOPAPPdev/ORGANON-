# Armadilhas

## Armadilha: confundir correlação com causa

Os dados de vendas mostram que um produto teve pico em março. Isso não significa que o marketing de março causou o pico; pode ser demanda sazonal.

**Por que importa:** se você promove com força um produto lento só porque ele vendeu bem uma vez, gasta energia criativa em algo que não interessa de verdade ao público.

### ✗ Errado
"As peças venderam 10 unidades em março. Promova-as com força em maio, porque março funcionou."

### ✓ Certo
"As peças vendem bem em março. Verifique se é demanda sazonal (presentes na época do imposto?) ou um pico isolado. Se for sazonal, prepare-se para março do ano que vem. Se for isolado, não dê peso demais."

---

## Armadilha: ignorar produtos de baixa velocidade e alta margem

A receita é tentadora. Um serviço de baixo volume e alta margem (como consultoria) pode gerar menos receita total que um produto barato e comum, mas é muito mais lucrativo.

**Por que importa:** se você se fixa nos campeões de volume e ignora os líderes de margem, prioriza ocupação em vez de lucro.

### ✗ Errado
"Os pacotes de serviço venderam USD 500 no total, mas os combos de peças venderam USD 2000. Promova as peças."

### ✓ Certo
"Pergunte: qual traz mais lucro por unidade? Os pacotes de serviço podem ter 70% de margem × USD 500 = USD 350 de lucro. Os combos de peças podem ter 20% de margem × USD 2000 = USD 400 de lucro. Agora a história é outra."

---

## Armadilha: referências sazonais que não servem ao seu nicho

"O varejo tem pico em novembro" vale para muitos, mas não para todos. Um serviço de declaração de impostos tem pico em março; uma empresa de piscinas, em maio.

**Por que importa:** referências genéricas levam ao erro. Pergunte sempre ao usuário: "Esta sazonalidade corresponde à sua realidade?"

### ✗ Errado
"As referências do setor dizem que o Q4 é o pico do varejo. Você é uma empresa de piscinas. Promova com força no Q4 mesmo assim."

### ✓ Certo
"Empresas de piscinas têm pico de maio a agosto. As referências do Q4 não se aplicam. Confirme com o usuário: 'Suas vendas têm pico de maio a agosto?'"

---

## Armadilha: perder o quadro composto

"O que está vendendo" pode ser por receita, margem, velocidade, valor do cliente ao longo do tempo ou retenção. Métricas diferentes contam histórias diferentes.

**Por que importa:** escolha a métrica errada e você prioriza produtos que parecem bons uma vez, mas não trazem clientes recorrentes.

### ✗ Errado
Supor que "mais vendido" = maior receita. Ordenar só por receita.

### ✓ Certo
"Como você mede o sucesso? Receita? Lucro? Valor do cliente ao longo do tempo? Recompra?" Depois ordene pela métrica escolhida, ou combine várias para equilibrar.

---

## Armadilha: não considerar limites de estoque

Um produto pode estar voando das prateleiras, mas, se o estoque está baixo, promovê-lo com força pode causar falta e frustração.

**Por que importa:** você quer gerar vendas, não experiências ruins para o cliente.

### ✗ Errado
"As vendas das peças estão fortes. Promova-as mais."

### ✓ Certo
"As vendas das peças estão fortes, mas o estoque caiu para 5 unidades. Aponte: 'Antes de promover, confirme o estoque. Considere promover uma alternativa parecida ou pausar até a reposição.'"

---

## Armadilha: perfil do QuickBooks não configurado antes do primeiro uso

Usuários novos do QuickBooks costumam pular a configuração do perfil do negócio (setor, nome). Quando você tenta puxar o resultado, o conector retorna o erro `profile_info_required`.

**Por que importa:** um erro sem saída frustra o usuário. A checagem prévia evita perda de tempo.

### ✗ Errado
Usuário: "O que devo postar?"
Habilidade: [chama profit_loss_quickbooks_account] → Erro: "Profile required"
Usuário: [confuso, não sabe o que fazer]

### ✓ Certo
Usuário: "O que devo postar?"
Habilidade: [chama company-info] → Industry = "Unknown"
Habilidade: "Preciso do seu setor para usar as referências certas. Em que setor você atua?"
Usuário: [informa o setor]
Habilidade: [chama quickbooks-profile-info-update] → Perfil atualizado
Habilidade: [agora chama profit_loss_quickbooks_account com sucesso]

---

## Armadilha: limite de requisições do PayPal em chamadas repetidas

Se você chamar `list_transactions` várias vezes em sequência rápida (ex.: percorrendo intervalos de datas), o PayPal pode limitar as requisições e retornar erros 429.

**Por que importa:** sem lógica de nova tentativa, a habilidade falha no meio da análise, quando deveria reduzir o alcance sem quebrar.

### ✗ Errado
Chamar list_transactions → erro 429 → a habilidade quebra

### ✓ Certo
Chamar list_transactions → erro 429 → esperar 30 segundos → tentar de novo → se continuar bloqueado, oferecer alternativa: "O PayPal está limitando as requisições por enquanto. Quer mudar para QuickBooks/Square ou seguir com dados parciais?"
