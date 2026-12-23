# Lista de auditoria

Tudo que verificar em uma varredura e como ordenar o que voltar.

Roda em qualquer site público sem conector. Busque as páginas, leia o HTML e registre o que está lá.

---

## O que buscar

| Alvo | Por quê |
|---|---|
| Página inicial | Títulos, principais alegações, dados estruturados, navegação |
| Cada página de serviço ou categoria | As páginas que deveriam aparecer para o que os clientes buscam |
| Páginas de localidades | A busca local depende de que existam e sejam distintas |
| Contato e sobre | Onde ficam horários, endereço, área de atendimento e credenciais |
| Blog ou materiais, itens recentes | Se o conteúdo está em dia e se responde a perguntas reais |
| `/robots.txt` | Regras dos robôs, inclusive os de IA |
| `/sitemap.xml` | Se as páginas podem sequer ser descobertas |
| `/llms.txt` | Em geral ausente — isso é um achado |

Cite tudo que não puder ser alcançado. Um 404 em uma página ligada ao menu principal já é um achado.

---

## Verificações técnicas

| Verificação | Aprovado é assim |
|---|---|
| Regras do robots | Nenhum bloqueio geral que barre por acidente robôs de busca ou de IA |
| Sitemap | Presente, atual, com URLs reais, citado no robots.txt |
| HTTPS | Site inteiro, sem conteúdo misto |
| Exibe sem JavaScript | Conteúdo principal presente na resposta em HTML bruto |
| Tags canônicas | Uma por página, apontando para si mesma, a menos que haja consolidação proposital |
| Formato no celular | Legível e tocável na largura do telefone |
| Velocidade da página | Conteúdo principal visível em alguns segundos em uma conexão normal |
| Links quebrados | Nenhum na navegação principal nem nas páginas que geram dinheiro |
| Conteúdo duplicado | Não o mesmo parágrafo em dez páginas de localidades com a cidade trocada |

---

## Verificações na página, por página

| Verificação | Aprovado é assim |
|---|---|
| Tag de título | Presente, única, menos de cerca de 60 caracteres, diz o que é a página |
| Metadescrição | Presente, única, menos de cerca de 155 caracteres, parece escrita por uma pessoa |
| H1 | Exatamente um, igual ao assunto da página |
| Ordem dos cabeçalhos | H2s e H3s em um encaixe sensato, não escolhidos pela aparência |
| Texto alternativo da imagem | Descreve a imagem, não é uma lista de palavras-chave |
| Links internos | Páginas que geram dinheiro alcançáveis em dois cliques a partir da inicial |
| Contagem de palavras | O bastante para responder à pergunta. Sem número-alvo: página magra é sintoma, não a doença |
| Dados de contato | Nome, endereço e telefone consistentes em todas as páginas |

---

## Verificações de conteúdo

- Cada página responde a uma pergunta que um cliente de fato digitaria ou faria em voz alta?
- Os fatos de que um cliente precisa (faixa de preço, área de atendimento, horários, o que está incluído) estão declarados com clareza ou enterrados em texto de marketing?
- Algo é contradito em outra parte do site? Dois telefones diferentes é comum e caro.
- Algo está desatualizado? Preços, equipe, áreas de atendimento, ano dos direitos autorais.
- Há uma página para cada serviço real ou uma página que lista tudo?

---

## Verificações fora do site

| Fonte | Por que importa |
|---|---|
| Google Business Profile | Reivindicado, completo, horários corretos, categorias certas |
| Diretórios do setor | Cadastros específicos do ramo que assistentes e busca leem |
| Plataformas de avaliação | Presença e atualidade, não só número de estrelas |
| Citações locais | Nome, endereço e telefone exatamente iguais aos do site |

Dados que não batem entre cadastros são uma das causas mais comuns de um negócio ser descrito errado tanto pela busca quanto pelos assistentes.

---

## Pontuação

Pontue todo achado em dois eixos. Ordene primeiro por impacto.

| Impacto | Significado |
|---|---|
| Alto | Impede por completo a descoberta ou declara algo falso sobre o negócio |
| Médio | Reduz o desempenho de uma página ou a exatidão com que é entendida |
| Baixo | Melhora real, sem urgência |

| Esforço | Significado |
|---|---|
| Pequeno | Um arquivo, um campo, menos de uma hora |
| Médio | A reescrita de uma página ou um lote de edições |
| Grande | Estrutural: páginas novas, mudança de modelo, um desenvolvedor |

A ordem usual, que vale para a maioria dos sites pequenos:

1. Desbloquear robôs barrados por acidente — alto impacto, pequeno esforço
2. Corrigir conteúdo que só aparece com JavaScript — alto impacto, varia
3. Corrigir fatos errados ou contraditórios — alto impacto, pequeno esforço
4. Acrescentar dados estruturados do schema.org — alto impacto, pequeno esforço
5. Publicar o llms.txt — médio impacto, pequeno esforço
6. Reivindicar e completar os cadastros do negócio — alto impacto, médio esforço
7. Corrigir títulos e metadescrições — médio impacto, pequeno esforço
8. Reescrever conteúdo magro ou que não responde — alto impacto, grande esforço

---

## Relatar a auditoria

Cinco achados no corpo. Todo o resto em um apêndice.

```
Okonkwo Mechanical — Auditoria de visibilidade em buscas e em IA
Varredura em 2026-07-27 · 14 páginas · okonkwomechanical.com

Em uma linha: as pessoas leem o site sem problema, mas os robôs de IA estão
bloqueados por uma linha no robots.txt e não há dados estruturados em lugar nenhum, então
os assistentes não conseguem confirmar fatos básicos sobre o negócio.

Corrija estes cinco, em ordem:

1. robots.txt bloqueia GPTBot e ClaudeBot            Alto impacto · 10 minutos
2. Nenhuma marcação schema.org em nenhuma página     Alto impacto · 1 hora
3. Área de atendimento diz "tri-state" — sem cidades Alto impacto · 30 minutos
4. Horários errados no Google Business Profile       Alto impacto · 15 minutos
5. Sem llms.txt                                      Médio impacto · 20 minutos

Mais nove achados no apêndice, nenhum urgente.

O que não pude verificar: o portal do cliente em /account está atrás de um login.
```

**Nenhuma nota geral.** Um número único convida à comparação com um número de concorrente que não existe e esconde que correção importa.
