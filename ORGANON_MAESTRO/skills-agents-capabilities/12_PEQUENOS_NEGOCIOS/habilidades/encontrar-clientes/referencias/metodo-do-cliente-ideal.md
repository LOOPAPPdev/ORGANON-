# Como extrair o perfil de cliente ideal

O perfil vem de clientes que já pagam, não da descrição do dono. Donos descrevem aspiração; os dados descrevem a realidade, e as duas costumam diferir de um jeito importante.

---

## O método

**1. Puxe todos os clientes com a receita associada.**

Do QuickBooks: nome do cliente, receita total, data da primeira fatura, média de dias para pagar. Do HubSpot: setor, porte, origem, duração do ciclo da negociação. De um CSV enviado: as colunas que existirem.

**2. Ordene por valor, não só por receita.**

Um cliente que vale a pena é um que paga bem, paga em dia e fica. Ordene pelos três:

```
valor = receita total x anos de casa, com desconto por pagamento lento
```

Um cliente de USD 40,000 que leva 70 dias para pagar e saiu depois de um ano não é melhor do que um de USD 22,000 no quarto ano que paga em 12 dias.

**3. Separe o quartil superior e o inferior.**

Pegue os 25% superiores e os 25% inferiores. O meio não diz nada.

**4. Ache o que os separa.**

Compare em toda dimensão disponível:

- Setor ou ofício
- Porte da empresa: funcionários, locais, faixa de receita
- Geografia: distância do dono, urbano ou rural
- Como chegaram: indicação, busca, anúncios, entrada na loja
- O que compraram primeiro
- Estação ou mês em que chegaram

O achado útil é uma dimensão em que os dois quartis realmente diferem. Se os dois se espalham por igual entre setores, setor não faz parte do perfil; diga isso em vez de incluí-lo só para completar.

**5. Declare o perfil na linguagem do dono.**

```
Os melhores clientes são assim:
  <setor ou ofício>, <faixa de porte>, <geografia>
  em geral chegam por <canal>
  a primeira compra costuma ser <produto ou serviço>

Os piores clientes são assim:
  <o contrapadrão, quando é claro>
```

O contrapadrão importa tanto quanto o padrão. "Quem tem menos de 10 funcionários sai em menos de um ano" economiza mais dinheiro do que qualquer critério de escolha.

---

## Exemplo resolvido

A exportação de clientes de um empreiteiro de climatização, 340 linhas.

**Em comum no quartil superior:** administradores de imóveis comerciais, 3 ou mais prédios, em até 25 milhas, chegaram por indicação, primeiro trabalho foi um contrato de manutenção, não um conserto.

**Em comum no quartil inferior:** residencial de um só imóvel, chegou por anúncio de busca, primeiro trabalho foi um conserto de emergência.

**Perfil devolvido:**

```
Os melhores clientes são assim:
  Administradores de imóveis comerciais com 3+ prédios, em até 25 milhas.
  Em geral chegam por indicação.
  O primeiro trabalho é um contrato de manutenção, não um chamado de emergência.

Os piores clientes são assim:
  Residencial de um só imóvel, vindo de anúncio de busca, pedindo conserto de emergência.
  Pagam uma vez e nunca voltam.
```

A correção do dono: "Certo, mas administradores com mais de uns 15 prédios vão para as grandes empresas regionais. Ponha um teto."

Essa correção vale mais do que toda a etapa de enriquecimento, e só aparece quando você mostra o perfil de volta.

---

## Quando há pouquíssimos dados

Alguns donos têm vinte clientes e nenhum CRM. O método ainda funciona, só roda à mão: leia os vinte, pergunte quais cinco ele clonaria e ache o que esses cinco têm em comum.

Com menos de cerca de dez clientes, a resposta honesta é que ainda não há padrão estatístico. Diga isso e monte o perfil pelo julgamento do dono. Não vista um palpite de análise.

---

## O que não incluir no perfil

**Nada em que o dono não possa agir.** "Empresas com cultura interna forte" não é um critério de escolha.

**Dimensões em que o topo e a base são iguais.** Incluí-las faz o perfil parecer completo e piora a busca.

**Mais de cinco critérios.** Cada filtro a mais encolhe o resultado geometricamente. Cinco costumam bastar para achar empresas parecidas; oito não acham ninguém.
