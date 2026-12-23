# Exemplo resolvido — Okonkwo Mechanical, julho

Ray Okonkwo dirige a Okonkwo Mechanical, uma empresa de climatização com quatro técnicos. O Canva
Pro está conectado. Sem Shopify (é um negócio de serviços, não de varejo). O HubSpot
está no Starter, então a preparação social não está disponível e o caminho do CSV é usado.

O perfil de voz já está criado e é o de `../../../../compartilhado/perfil-de-voz.md`:
frases curtas, contrações, "o trabalho" e não "soluções", nunca "entrar em contato".

---

## Execução 1 — o calendário permanente

```
Dono: "Nosso Facebook ficou parado. Você consegue nos fazer voltar a postar?"
```

Abra o calendário existente. Ainda não há um, então diga isso e defina uma cadência
antes de redigir qualquer coisa:

```
Não há nada registrado ainda, então este é o primeiro calendário.

Vocês são uma oficina de quatro técnicos com um gerente administrativo, então três posts por semana é
realista e dois é confortável. Eu começaria com dois e acrescentaria o terceiro quando
estiver pegando. Faz sentido?
```

Ray escolhe dois por semana durante 30 dias, no Facebook e no Instagram. Oito posts, mais
um e-mail sobre renovações do plano de serviço.

Calendário apresentado, com a coluna Caminho fazendo o trabalho dela:

| Data | Canal | Caminho | Tema | Tipo de peça | Ângulo |
|---|---|---|---|---|---|
| 8 de jul | Feed do Instagram | Canva (social) | Útil | Post quadrado | "o que aquele barulho significa" |
| 8 de jul | Facebook | Reaproveita o IG de 8 de jul | Útil | 1200×630 | o mesmo |
| 11 de jul | E-mail | Só texto | Oferta | Corpo de e-mail | "seu plano renova em 1º de ago" |
| 15 de jul | Feed do Instagram | Canva (social) | Prova | Post quadrado | Instalação da Kirby Street, antes e depois |
| 18 de jul | Feed do Instagram | Canva (social) | Oferta | Post quadrado | "as vagas de revisão de julho estão abertas" |
| 22 de jul | Feed do Instagram | Canva (social) | Pessoas | Post quadrado | Marcus entrando na equipe |
| 25 de jul | Feed do Instagram | Canva (social) | Útil | Post quadrado | "por que o andar de cima é sempre mais quente" |
| 29 de jul | Feed do Instagram | Canva (social) | Prova | Post quadrado | Plano comercial de seis prédios |

Reafirme a divisão antes de seguir:

```
Seis linhas passam pelo Canva. Uma linha reaproveita o design de 8 de jul, então
não custa geração. Uma linha é e-mail só de texto. Posso fechar assim?
```

---

## O orçamento de geração

```
Orçamento de geração deste lote:
  Linhas do Canva:       6
  Candidatos por linha:  3
  Total de designs:      18
  Chamadas de API (aprox.): ~90

O limite do Canva é de 100 requisições por minuto. Uma linha por vez com
intervalo de 30 segundos, isto leva cerca de 2 minutos. Prossigo?
```

Ray diz sim no padrão. Fixado em 3 para a sessão.

---

## Inventário de espaços — onde o primeiro problema apareceu

O post de prova de 15 de jul usa um modelo de antes e depois com duas imagens. Ray enviou uma
foto.

```
O modelo de antes e depois tem 2 espaços de imagem — Before_Image e
After_Image. Você me enviou uma foto (kirby_after.jpg). Como devo preencher
Before_Image?

  1. Você me envia a foto do antes
  2. Trocar por um modelo de uma imagem só neste post
```

Ele acha a foto do antes. Os dois envios são consultados até o sucesso, os dois IDs de material são
registrados e só então a geração começa. Sem isso, o segundo espaço teria
mostrado uma paisagem de banco de imagens e o post teria parecido pronto.

---

## Geração, uma linha por vez

A linha 1 dispara três candidatos em paralelo, exporta os três para PNGs permanentes
e cada um é olhado. O candidato 2 volta com o título em
texto lorem padrão do modelo: só esse candidato é gerado de novo, não a linha.
Três boas opções são apresentadas em um único carrossel, Ray escolhe uma e vem a
pausa de 30 segundos antes da linha 2.

Na linha 4, o Canva devolve um erro de limite de uso. É o primeiro da sessão, então espere
60 segundos e repita só aquele candidato. Dá certo. Nada é anunciado a
Ray por um pico passageiro; custa um minuto e nenhuma decisão.

Se tivesse batido uma segunda vez, a execução teria parado e perguntado:

```
O Canva está nos limitando. Situação:
  Gerados:  posts 1-4 (12 designs)
  Faltam:   posts 5-6 (6 designs ainda não gerados)

  1. Baixar para um candidato em cada um dos dois últimos — termina agora
  2. Pausar e retomar em uma hora, quando a cota se renovar
  3. Parar aqui e seguir para as legendas com o que temos
```

---

## Texto, na voz de Ray

Ancorado no perfil antes de cada legenda, não só da primeira.

8 de jul, Instagram:

```
Aquele barulho quando o ar liga costuma ser a turbina, não o
compressor. Conserto barato se você pega cedo. Nada barato se não pega.

Se o seu tá fazendo isso, manda um vídeo — quase sempre dá pra saber pelo som.

#hvac #okonkwomechanical #homemaintenance
```

Frases curtas, contrações, chega ao ponto na segunda linha. O que ela
não diz: "entrar em contato", "estamos animados", "soluções". Essas estão na lista do que ele nunca
usa e são a primeira coisa que ele teria apontado.

11 de jul, e-mail, só texto, sem nenhum Canva por perto:

```
Assunto: Seu plano de serviço renova em 1º de ago
Pré-cabeçalho: Nada a fazer, a menos que queira mudar algo

Oi, Dana,

Resposta direta: seu plano renova em 1º de ago pelo mesmo valor do ano passado.
Você não precisa fazer nada.

Se você pôs mais uma unidade ou quer passar pro plano comercial, me avisa
antes do dia 25 que eu ajusto.

Obrigado, Ray
```

---

## Preparação

HubSpot Starter significa sem preparação social, então roda o caminho do CSV:

```
Seu plano do HubSpot não inclui agendamento social, então aqui está um CSV para
importar no Buffer ou no Later — as mesmas datas, legendas e imagens:

  content-calendar-july.csv

Duas coisas a saber antes de importar:
  - A linha do Facebook de 8 de jul reutiliza a imagem do Instagram, recortada em 1200×630
  - Nada é publicado até você importar e clicar em agendar

O e-mail de 11 de jul está acima. Cole na sua ferramenta de e-mail quando
estiver pronto — não deixei nada na fila em lugar nenhum.
```

---

## Execução 2 — três semanas depois

O calendário é aberto primeiro, não refeito:

```
Desde a nossa última conversa:
  Publicados:         6 posts (8 de jul – 25 de jul)
  Ainda na fila:      2 posts (até 29 de jul)
  Lacuna começa em:   30 de jul

O antes e depois da Kirby Street teve, de longe, o maior número de comentários.
Quer que eu estenda a partir de 30 de jul com mais posts de prova, os mesmos dois por
semana?
```

Essa é a diferença entre um gerador de campanhas e uma operação de conteúdo.
