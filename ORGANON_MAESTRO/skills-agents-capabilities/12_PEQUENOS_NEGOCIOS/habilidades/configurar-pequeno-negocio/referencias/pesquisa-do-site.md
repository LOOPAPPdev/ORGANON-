# Pesquisa do site

Leia isto antes de buscar o site do dono. O objetivo é substituir perguntas
da entrevista que o site já responde, não acrescentar uma fase de pesquisa à
entrevista: a configuração ainda deve terminar em 15–20 minutos.

---

## O que buscar

A página inicial mais as que existirem e tiverem link nela: sobre,
serviços ou produtos, preços, unidades, contato. Três ou quatro páginas no total
bastam; isto não é uma varredura do site inteiro.

## O que extrair

| Campo | O que alimenta |
|---|---|
| O que de fato vendem | Contexto do negócio; mais preciso do que só a frase do dono |
| Para quem vendem (consumidor, empresa, ambos; nicho específico) | Toda habilidade que redige textos para clientes |
| Área de atendimento ou unidades | Habilidades de serviço local e varejo |
| Sinais do tamanho da equipe (fotos, "nossa equipe", número de unidades) | Uma conferência da resposta da entrevista, nunca um substituto |
| Posicionamento de preço (premium, econômico, intermediário; deduzido, não chutado como número) | Habilidades de proposta e marketing |
| As palavras que usam para o próprio trabalho | Alimenta direto `compartilhado/perfil-de-voz.md`: é texto real, escrito pelo próprio dono, antes mesmo de ler qualquer e-mail |
| Cores da marca (fundo e destaque dominantes no CSS do próprio site) | O artefato de boas-vindas e todos os seguintes, conforme `compartilhado/estilo-do-artefato.md` |
| Uma font-family declarada, se for fácil de achar | O mesmo; aplicada só se existir no Google Fonts; senão, pule, nunca brigue com a CSP |

**Não deduza nada que o site não diga de fato.** "Parece premium" por causa de
uma foto é um palpite; "preços a partir de USD 200" impresso em uma página de preços é um
fato. Mantenha os dois separados no que for mostrado: diga quando algo foi
deduzido, não lido.

---

## Mostrar o que foi achado

Mostre sempre antes de guardar qualquer coisa, e seja breve: uma parede de
fatos extraídos é pior do que a entrevista que ela deveria substituir.

```
Li o seu site. Parece ser: conserto e manutenção de climatização comercial, região
metropolitana de Denver; atendimento no mesmo dia é importante para você, está em todas as
páginas. Achei um verde-escuro e uma fonte serifada grossa na sua marca.

Algo errado, ou uso isso também nos seus relatórios?
```

**Trate uma correção como esperada, não como falha.** Sites ficam velhos, e um
dono pegar um detalhe errado em dez segundos é todo o sentido de mostrar
o rascunho em vez de guardá-lo em silêncio.

---

## Extração dos elementos da marca

Puxe as duas ou três cores que de fato se repetem no site (em geral
visíveis em um cabeçalho, um botão ou o fundo de um logotipo) e qualquer font-family
declarada na folha de estilo da própria página. Não invente uma paleta a partir de uma única
foto; extraia só o que está estruturalmente presente no CSS do próprio site ou
em marcação repetida.

**Aplique só com um sim.** Mostre o achado na mesma mensagem do resumo do
negócio (veja acima) e só ligue as cores e a fonte aos elementos do artefato de
boas-vindas (`compartilhado/estilo-do-artefato.md`) se o dono confirmar. Se a
fonte declarada no site não existir no Google Fonts, mantenha a padrão da casa
em silêncio; nunca mostre uma fonte quebrada como se funcionasse.

Guarde os valores finais, não a extração bruta, nos campos Cores da marca e Logotipo do
bloco `## Contexto do negócio` (formato em [lista-de-configuracao.md](lista-de-configuracao.md)), para que
os artefatos de toda habilidade seguinte leiam os mesmos elementos prontos sem
extraí-los de novo.

---

## Quando não há site, ou o dono pula

Não diga que algo se perdeu; vá direto para a entrevista. Esta etapa é um atalho
quando existe, nunca uma exigência:

```
Sem problema; vou só fazer algumas perguntas.
```
