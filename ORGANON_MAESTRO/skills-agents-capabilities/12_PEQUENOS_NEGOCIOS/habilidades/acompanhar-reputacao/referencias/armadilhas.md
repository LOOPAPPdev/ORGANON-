# Armadilhas — acompanhar-reputacao

## Armadilha: publicar uma resposta sem aprovação

**Por que importa:** a resposta a uma avaliação é permanente, pública e atribuída
ao dono pelo nome. É lida por todo cliente futuro que encontrar a avaliação.
Não existe versão de "corrigimos na próxima execução" que desfaça isso.

### ✗ Errado

Redigir oito respostas, publicar todas e depois mostrar ao dono o que saiu.

### ✓ Certo

Apresente cada rascunho ao lado da avaliação que responde e obtenha um sim para
aquele antes de publicá-lo. Aprove um por vez: uma aprovação em lote de oito
respostas públicas é como a errada vai ao ar.

---

## Armadilha: misturar médias de notas entre plataformas

**Por que importa:** o 4.3 do Google e o 4.0 do Yelp descrevem populações diferentes
de avaliadores. A média das duas é um número que não existe em lugar nenhum, e o
dono vai repeti-lo a um cliente ou pintá-lo em um caminhão.

### ✗ Errado

> Sua nota geral é 4.2 em 45 avaliações.

### ✓ Certo

> Google: 4.3 (34 avaliações), contra 4.6 no trimestre passado.
> Yelp: 4.0 (11 visíveis). Grupos de avaliadores diferentes; sem média entre eles.

---

## Armadilha: tratar uma leitura parcial da web como completa

**Por que importa:** páginas públicas de avaliações se dividem, cortam e reordenam. Um
relatório feito com a primeira página parece o quadro inteiro, então o dono
conclui que não há reclamações novas quando há três na página dois.

### ✗ Errado

> Avaliações do Yelp: 6

### ✓ Certo

> Yelp (web, parcial): 6 — a página mostra só as mais recentes

Depois peça uma exportação, uma vez. Leva dois minutos do dono e corrige toda
execução seguinte.

---

## Armadilha: ordenar clientes que sumiram só pelo silêncio

**Por que importa:** uma lista ordenada pelo maior intervalo se enche de clientes anuais
perfeitamente satisfeitos e de compradores únicos que nunca voltariam. O
dono trabalha o topo da lista, acha inútil e para de usá-la.

### ✗ Errado

Ordenar todos os clientes por dias desde o último pedido e entregar 200 nomes.

### ✓ Certo

Meça cada cliente contra o próprio intervalo mediano e depois ordene pelo valor
passado. Quinze nomes para quem o dono vai mesmo ligar vencem duzentos para quem não
vai. Ponha no topo, seja qual for o valor, quem deixou uma avaliação ruim e depois
sumiu: a pessoa disse o que estava errado e saiu mesmo assim.

---

## Armadilha: oferecer um desconto que o dono nunca autorizou

**Por que importa:** uma mensagem de reconquista que promete 20% de desconto é um compromisso
que o dono tem de honrar quando ela chega. Redigi-la antes de perguntar transforma um problema de
perda de clientes em um problema de margem, e o dono descobre quando o cliente
usa o desconto.

### ✗ Errado

> Oi, Dana, sentimos sua falta. Aqui vão 20% de desconto no próximo serviço.

Ninguém concordou com 20%.

### ✓ Certo

Pergunte o que está na mesa antes de redigir: uma oferta, uma mensagem simples ou uma ligação
do dono. Redija só dentro dessa resposta e diga com clareza quando uma ligação
vence um cupom: um e-mail para quem gastou USD 9,000 parece mala direta.

---

## Armadilha: discutir com um avaliador em público

**Por que importa:** o público não é o avaliador. É o próximo cliente que
lê a troca e decide como este negócio se comporta quando provocado. Uma
réplica correta e bem fundamentada ainda perde esse leitor.

### ✗ Errado

> Nossos registros mostram que o técnico chegou dentro da janela agendada, e nossa
> política diz claramente que pedidos de peças levam de 5-7 dias úteis.

### ✓ Certo

Corrija um ponto factual, ofereça um caminho real de contato e pare. Menos de 60
palavras. Se a avaliação viola as regras da plataforma, explique ao dono com
honestidade o caminho de remoção, inclusive que a maioria dos pedidos é recusada, em vez
de prometer que ela vai sair.

---

## Armadilha: limites do PayPal nas buscas de contestações

**Por que importa:** a API de contestações do PayPal limita com rigor janelas de datas com muitas contestações. Novas tentativas em silêncio gastam o tempo do usuário sem retorno.

### ✗ Errado
Tentar de novo 3× automaticamente sem avisar. O usuário vê um indicador girando por 30+ segundos antes de um erro.

### ✓ Certo
No primeiro erro de limite, pule o PayPal, acrescente `PayPal: rate-limited — not included` à seção Fontes e continue com os demais conectores. Mencione que o usuário pode tentar de novo com uma janela de datas menor.

---

## Armadilha: citações literais parafraseadas ou resumidas

**Por que importa:** o dono precisa ver as palavras reais do cliente, não a interpretação do Claude. A paráfrase destrói a credibilidade do relatório.

### ✗ Errado
**Tema: envio lento** (8 sinais)
> Os clientes relataram que as entregas chegaram mais tarde do que o esperado.

### ✓ Certo
**Tema: envio lento** (8 sinais)
> "Pedi há 2 semanas e ainda nada; isso é inaceitável." — [Gmail]
> "O pacote atrasou 10 dias e o suporte nunca respondeu." — [Zoho Desk]

---

## Armadilha: tratar 0 chamados no HubSpot como erro

**Por que importa:** portais de teste e contas novas têm 0 chamados de forma legítima. Mostrar um aviso cria ruído e desgasta a confiança.

### ✗ Errado
> ⚠️ O HubSpot retornou 0 chamados. Verifique sua conexão ou suas permissões.

### ✓ Certo
Registre `HubSpot tickets: 0` na seção Fontes e continue. Só aponte um problema de conector se a própria autenticação falhar.

---

## Armadilha: lista de palavras do Gmail estreita demais

**Por que importa:** clientes não usam palavras padrão de reclamação. Uma experiência de 1 estrela aparece muitas vezes como "demorou uma eternidade" ou "nunca mais", não como "decepcionado".

### ✗ Errado
Procurar só por: `refund cancel unhappy`

### ✓ Certo
Use a lista completa de `fontes.md`, que inclui expressões como "demorou uma eternidade" e "nunca mais" ("took forever" e "never again"). Deixe a extração de temas separar o sinal do ruído: incluir demais custa menos do que perder um tema.
