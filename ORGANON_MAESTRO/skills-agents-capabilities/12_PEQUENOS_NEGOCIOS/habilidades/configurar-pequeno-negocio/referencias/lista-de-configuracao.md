# Lista de configuração

## As sete perguntas da entrevista

Faça uma por vez. Espere a resposta completa antes de seguir. Um complemento é aceitável se a resposta for vaga; não aprofunde além disso.

1. **Setor e tipo de negócio.** "Que tipo de negócio você tem? Me diga em uma frase."
2. **Tamanho da equipe.** "Quantas pessoas trabalham com você, contando você?"
3. **Três maiores dores de cabeça.** "Quais são suas três maiores dores de cabeça agora: aquilo que come seu tempo ou tira seu sono?"
4. **Ferramentas já em uso.** "Que ferramentas você já usa no dia a dia? Seu programa de contabilidade, e-mail, loja online ou ponto de venda, um CRM, o chat da equipe…" Pergunte por categoria, nunca pelo nome do produto. Quem cita os fornecedores é o dono.
5. **Ritmo preferido.** "Como você quer meu acompanhamento: todo dia, toda semana ou só quando pedir?"
6. **Site e visual da marca.** Rode o fluxo de captura e prévia da habilidade `definir-estilo-da-marca` (Etapas 2–3 de lá): um link colado do site puxa sozinho logotipo, cores e slogan; sem site, uma descrição em palavras simples ("verde-floresta e creme") é traduzida em cores. Nunca códigos hexadecimais, seletores nem envio de arquivos. A página de boas-vindas da Etapa 6 serve também como prévia ao vivo.
7. **Formato de saída.** Rode a Etapa 4 de `definir-estilo-da-marca`, a múltipla escolha de seis opções: artefatos visuais (padrão) / documentos do Word / markdown / páginas do Notion / Canva Docs / o melhor para a habilidade. Guarde a resposta literalmente como um destes: `artefatos visuais`, `docx`, `md`, `notion`, `canva`, `o melhor para a habilidade`.

Se o dono tiver pouco tempo, reduza às perguntas 1, 3 e 4: são as três que alimentam mais habilidades adiante. As perguntas puladas ficam com o padrão (páginas visuais para a saída).

---

## Matriz de prioridade de conectores

Leve a dor de cabeça citada pelo dono às duas **categorias** de ferramenta que devem ser ligadas primeiro. O plugin nunca recomenda um fornecedor dentro de uma categoria (`../../../compartilhado/neutralidade-de-conectores.md`): pergunta o que o dono já usa e conecta isso.

| Principal dor de cabeça | Primeira categoria | Segunda categoria | Receita que prova valor |
|---|---|---|---|
| Fluxo de caixa / faturamento | Sistema contábil | Pagamentos ou ponto de venda | `prever-fluxo-de-caixa` |
| Acompanhamento de clientes | CRM | E-mail | `priorizar-contatos` — o ganho rápido de crescimento, ordena a quem retornar primeiro |
| Contratação / anúncios de vaga | E-mail | Calendário | `criar-vaga` |
| Manter a organização | Área de trabalho (configuração de pastas) | E-mail | Demonstração da estrutura de pastas na área de trabalho |
| Agenda sobrecarregada | Calendário | E-mail | `ver-pulso-do-negocio` |
| Vender online / estoque | Loja ou ponto de venda (guarda pedidos e estoque) | Sistema contábil | `planejar-estoque` |
| Geral / não sabe | E-mail | Sistema contábil | `prever-fluxo-de-caixa` |

Uma terceira categoria opcional para a linha de acompanhamento de clientes: **dados de contatos e enriquecimento**, que preenche o porte e o setor da empresa quando os contatos do CRM não trazem um registro de empresa. É medida (créditos por linha), então nunca é o primeiro pedido e nunca é citada aqui por fornecedor. Se o dono já tiver uma, conecte-a depois do CRM e `priorizar-contatos` a usa; se não, a receita roda sem ela.

**Como preencher uma categoria.** Pergunte o que o dono usa nela: *"O que você usa para a contabilidade?"* Depois um destes três, nesta ordem, dito uma vez com a troca em uma linha:

1. **Temos o conector** (veja a tabela de categorias em `../../../compartilhado/neutralidade-de-conectores.md`): oriente a conexão.
2. **Não temos**: ofereça `criar-conector`, que consulta o diretório de conectores e, se não houver, conecta pelo Zapier. Diga o que a conexão libera e quanto custa em tempo de configuração.
3. **O dono não quer a conexão pelo Zapier ou não tem ferramenta nessa categoria**: rode o caminho sem conectores da receita (CSV, texto colado) e passe à próxima categoria. Cite a categoria, não um produto, ao dizer o que a aprofundaria.

Nunca sugira que o dono mude para uma ferramenta que temos. Se ele perguntar "qual devo escolher?", isso é um convite explícito: descreva o que cada conector da categoria libera, com o mesmo número de palavras para cada um, em ordem alfabética, e deixe a escolha com ele.

---

## Escolha da receita

Rode a receita que prova valor logo depois que o **primeiro** conector estiver ativo; não espere o segundo. Se já houver conectores ativos no início da sessão, rode a receita correspondente à principal dor de cabeça do dono antes de começar a entrevista. Organizado por categoria, seja qual for o conector que a preenche:

1. Qualquer sistema contábil, ou qualquer conector de pagamentos ou ponto de venda → `prever-fluxo-de-caixa`
2. Qualquer CRM → `priorizar-contatos` (ordena os contatos abertos, recomenda os retornos de hoje; nada é gravado de volta)
3. Qualquer conector de loja ou ponto de venda que guarde pedidos e estoque → `planejar-estoque` (um conector só de pagamentos, sem dados de estoque, pertence ao degrau 1)
4. Qualquer conector de e-mail → procure e-mails não lidos ligados a faturas, mostre os 3 principais
5. Calendário → `ver-pulso-do-negocio`
6. Só a área de trabalho → conduza a configuração de pastas na área de trabalho, crie a estrutura recomendada

### Notas de configuração específicas de conectores

São passos técnicos de que um conector precisa antes de a receita dele rodar. Não são preferências.

- **`profile_info_required` do QuickBooks:** se o QuickBooks retornar este estado (falta business_name ou industry), use a ferramenta `quickbooks-profile-info-update` com o nome do negócio, da pergunta 1 da entrevista, antes de rodar `prever-fluxo-de-caixa`. Não pule a receita: reúna antes a informação que falta.
- **Prontidão do portal do HubSpot:** antes de rodar `priorizar-contatos` como receita, conte os contatos com uma chamada `search_crm_objects` (limite 1; leia `total`). Zero significa que a receita ordenaria uma lista vazia: diga isso em uma linha, ofereça `manage_onboarding` (ação `SET_GOAL`) para iniciar a configuração do próprio HubSpot e só rode a receita quando houver contatos, ou com uma lista de contatos colada, se o dono preferir. `get_user_details` também retorna um indicador `onboarded`; trate-o como uma pista sobre a configuração guiada do HubSpot, não como o teste, porque um portal com centenas de contatos ainda pode informar `onboarded: false`. É um passo técnico de prontidão de um conector, não uma preferência.

### País, moeda e ano fiscal: leia primeiro do sistema contábil, depois da loja

Quando o primeiro conector contábil estiver ativo, leia o cadastro da organização antes de a receita rodar e preencha os três campos de localidade do perfil sem perguntar: QuickBooks `company_info`; Xero `get_organisation_info` e `get_organisation_financial_year`; MYOB `myob_get_financial_year_dates`; NetSuite `ns_getSubsidiaries` (país e moeda; pergunte o fim do ano fiscal se o conector não o expuser); Zoho Books `get_organization` (`country_code`, `currency_code` e `fiscal_year_start_month`, um índice de mês que começa em zero; o fim do ano fiscal é o último dia do mês anterior a ele). Use o que o conector expuser.

Se nenhum sistema contábil estiver conectado, mas houver um conector de loja ou ponto de venda, leia o cadastro da loja: Shopify `get-shop-info` (país e moeda); Square, o cadastro do lojista por `make_api_request` (`country`, `currency`). Nenhum dos dois guarda o fim do ano fiscal, então pergunte só esse campo durante a entrevista: *"Quando termina seu ano fiscal?"* Não pergunte de novo país nem moeda. As lojas são equivalentes aqui, como em todo lugar (`../../../compartilhado/neutralidade-de-conectores.md`): leia a que estiver conectada.

Se não houver nem sistema contábil nem loja conectados, ou se faltar um campo no cadastro, faça uma pergunta durante a entrevista: *"Em que país fica o negócio e em que moeda você fatura?"* O fim do ano fiscal só assume a convenção comum do país depois que o dono confirmar. A regra e os formatos dos campos estão em `../../../compartilhado/moeda-e-pais.md`.

---

## Perfil do dono — formato de gravação

Grave este bloco no diretório de memória da sessão do Cowork sob o título `## Contexto do negócio`. Todas as outras habilidades leem esta seção pelo título. Não renomeie o título nem mude os nomes dos campos.

```markdown
## Contexto do negócio

- **Negócio:** <uma frase: setor, produto/serviço>
- **Tamanho:** <número de pessoas, incluindo o dono>
- **Principais dores:** <dor de cabeça 1> · <dor de cabeça 2> · <dor de cabeça 3>
- **Ferramentas conectadas:** <lista dos conectores ativos separada por vírgulas, pelo nome do produto: "Trello", nunca um nome de registro como "pequenos-negocios:trello">
- **País:** <código ISO 3166 de duas letras, ex.: GB, AU, NZ, US, CA>
- **Moeda:** <código ISO 4217 em que o negócio fatura, ex.: GBP, AUD, USD>
- **Fim do exercício:** <dia e mês, ex.: 30 de junho, 31 de março, 31 de dezembro>
- **Cadência semanal:** <frase-gatilho e dia, ex.: "acompanhamento semanal toda segunda-feira">
- **Site:** <URL, se houver>
- **Cores da marca:** <cores primária e secundária, do site ou da descrição do dono em palavras simples, se houver>
- **Logotipo:** <URL da imagem do logotipo puxada do site, se houver>
- **Preferência de saída:** <"artefatos visuais" (padrão), "docx", "md", "notion", "canva" ou "o melhor para a habilidade">
- **Destino no Notion:** <a página-mãe ou o banco de dados que o dono indicou para a saída das habilidades, se a preferência for "notion"; perguntado uma vez, na primeira vez em que uma habilidade precisar>
- **Kit de marca do Canva:** <o nome e o id do kit de marca do Canva que o dono escolheu para a saída das habilidades, ou "nenhum", se a preferência for "canva"; perguntado uma vez, na Etapa 4 de definir-estilo-da-marca ou na primeira vez em que uma habilidade precisar>
- **Configurado em:** <YYYY-MM-DD>
```

Se já existir um arquivo de memória, acrescente ou atualize só a seção `## Contexto do negócio`. Não toque no resto.

**Sessões de retorno com um perfil antigo.** Se o bloco existir, mas não tiver as linhas País, Moeda ou Fim do exercício (perfis gravados antes de esses campos existirem), leia-as do sistema contábil, se houver um conectado; senão, faça a única pergunta de localidade e atualize só esses três campos. Não refaça a entrevista.
