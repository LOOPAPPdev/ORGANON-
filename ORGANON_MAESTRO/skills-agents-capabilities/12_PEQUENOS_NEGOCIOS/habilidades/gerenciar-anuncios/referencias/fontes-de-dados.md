# Fontes de dados

De onde vêm os números, como obtê-los sem conector e como conciliar as duas histórias que eles contam.

---

## Conectores

| Fonte | Situação | O que puxar |
|---|---|---|
| Canva | Disponível | Geração de peças criativas a partir de um briefing escrito |
| TikTok Ads | O caminho conectado nativo (TikTok MCP) | Gasto, impressões, cliques, resultados, custo por resultado: por campanha, grupo de anúncios e anúncio |
| Google Ads | Sem conector nativo; alcançado por uma conexão do Zapier criada com `criar-conector`, oferecida uma vez quando o dono anuncia lá | O que as ações conectadas do Zapier expuserem. A exportação em CSV ainda funciona quando não há conexão |
| HubSpot | Opcional, mas de grande valor | Contatos por origem, negociações fechadas por origem: a conferência da verdade sobre as alegações das plataformas |
| QuickBooks, Shopify, Square | Opcional | Receita de fato recebida no período |

**Verifique antes de supor.** Se uma chamada do TikTok ou uma ação do Zapier falhar, não tente de novo em repetição e não pare. Diga que o caminho não está disponível, mude para o caminho da exportação e siga. Nunca chame diretamente uma plataforma sem conector nativo: ela funciona por uma conexão pronta no Zapier ou por um CSV.

---

## O caminho da exportação em CSV

É o caminho comum. Trate-o como o padrão, não como a alternativa.

### O que pedir, com as palavras do dono

- **Google Ads:** "No Google Ads, vá em Campaigns, defina o período para os últimos 30 dias, clique no ícone de download, escolha CSV."
- **TikTok:** "Ads Manager, aba Campaign, Export, últimos 30 dias."

Peça também 90 dias quando a pergunta for sobre tendência e não sobre este mês. Diga por quê: "30 dias dizem onde estamos, 90 dizem para que lado está indo."

### Ler o arquivo

Os nomes de cabeçalho variam por plataforma e por configuração de exportação. Faça a correspondência, não suponha.

| O que você precisa | Nomes comuns de coluna |
|---|---|
| Gasto | `Amount spent (USD)`, `Cost`, `Total spent` |
| Impressões | `Impressions`, `Impr.` |
| Cliques | `Clicks (all)`, `Link clicks`, `Clicks` |
| Resultados | `Results`, `Conversions`, `Leads`, `Purchases` |
| Custo por resultado | `Cost per result`, `Cost / conv.` — ou calcule |
| Alcance e frequência | `Reach`, `Frequency` |
| Período | Em geral em uma linha de cabeçalho acima da tabela, não em uma coluna |

**Duas ciladas em exportações reais.** Primeira: `Results` pode significar coisas diferentes por campanha; o resultado de uma linha é um formulário de contato, o de outra é uma visualização de página. Verifique a coluna `Result type`, se existir; se não existir, diga que os resultados não são comparáveis entre campanhas em vez de somá-los. Segunda: símbolos de moeda e separadores de milhar chegam como texto. Retire-os antes de calcular.

Se faltar uma coluna de que você precisa, cite-a: "Esta exportação tem gasto e cliques, mas nenhuma coluna de conversão, então posso dizer quanto custou o tráfego e nada sobre o que ele produziu." Depois ofereça a configuração de exportação que a incluiria.

---

## Conciliar os números da plataforma com o CRM

Os dois nunca vão bater. A diferença é informação, não um erro.

**Por que as plataformas relatam mais:**

- Conversões por visualização: alguém viu o anúncio, não clicou, comprou depois
- Atribuição entre dispositivos que o CRM não consegue ver
- Janelas de atribuição, muitas vezes 7 dias após um clique e 1 dia após uma visualização
- Cada plataforma reivindica a mesma conversão quando um cliente passou por vários anúncios

**Por que o CRM relata menos:**

- O campo de origem está vazio em registros criados à mão
- Ligações e visitas à loja não trazem nenhuma origem digital
- Formulários preenchidos que nunca viraram um registro no CRM

### O método

1. Puxe os resultados relatados pela plataforma por campanha
2. Puxe os contatos e as negociações fechadas do CRM com essa origem, nas mesmas datas
3. Mostre os dois, lado a lado, identificados por quem os relatou
4. Dê ao dono um número pelo qual se guiar (o custo por trabalho fechado do CRM) e rotule o número da plataforma como limite otimista

### Relate assim

```
Redes sociais pagas — Spring Tune-Up
  Gasto                      USD 1,840
  A plataforma diz           34 conversões, USD 54 cada
  O CRM diz                  19 contatos marcados com ela, 6 viraram trabalhos
  Custo por trabalho real    USD 307
  A diferença                A plataforma conta quem viu o anúncio e ligou
                             depois. O CRM só conta o que foi marcado.
                             O número real provavelmente está entre os dois,
                             mais perto do CRM.
```

Nunca publique um único número misturado. Donos repassam esses números a sócios e credores.

---

## Quando não há rastreamento nenhum

Muitas contas pequenas anunciam sem pixel e sem evento de conversão. Cliques são o único sinal.

Diga com clareza: "Esta conta não tem rastreamento de conversão, então ninguém (nem eu, nem a plataforma) consegue dizer o que estes anúncios produziram. Podemos comparar o custo por clique entre campanhas, o que mostra que criativo ganhou atenção, e é só isso que mostra."

Depois ofereça a correção como primeira recomendação, antes de qualquer mudança de verba. Rastreamento antes de otimização; senão toda recomendação seguinte se apoia em nada.
