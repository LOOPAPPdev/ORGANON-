# Aplicação da lógica da Palantir ao POLIS Parlament

A principal aplicação da Palantir ao POLIS Parlament é transformar dados legislativos em um sistema de apoio à decisão institucional. O produto deve começar por decisões e workflows concretos, criar uma ontologia do processo legislativo, conectar análise a ações institucionais e tornar a rastreabilidade parte da experiência.

A Palantir descreve sua Ontology como uma estrutura que integra dados, lógica, ações e segurança para representar decisões e workflows, e não apenas para catalogar dados . A adaptação ao Legislativo deve preservar essa lógica operacional, mas substituir o foco militar ou empresarial por deliberação, análise legislativa, políticas públicas e controle institucional.

## 1. Começar pela decisão parlamentar crítica

O POLIS Parlament não deve vender “IA para Câmaras”. Deve responder a perguntas institucionais específicas, como:

•quais problemas públicos uma proposição pretende enfrentar?

•quais evidências sustentam a justificativa?

•quais atores, territórios e políticas são afetados?

•quais matérias anteriores se relacionam com a proposta?

•quais argumentos são favoráveis, contrários ou ainda não fundamentados?

•quais informações faltam antes de uma comissão emitir parecer?

•quais experiências de outros municípios são comparáveis?

A unidade inicial de valor deve ser uma investigação legislativa concluída com fontes verificáveis. O resultado não é apenas um resumo. É uma estrutura que ajuda uma comissão ou assessoria a compreender uma matéria e decidir quais análises precisam ser feitas em seguida.

### Aplicação prática

Escolher uma comissão e um fluxo, por exemplo:

Plain Text

Projeto de lei recebido → análise do problema → identificação de atores e evidências → comparação com legislação relacionada → perguntas pendentes → checklist de análise da comissão → relatório para discussão e parecer

Esse fluxo permite medir tempo, qualidade, uso recorrente e confiança. Também evita começar pela promessa ampla de “inteligência sistêmica para todo o Legislativo”.

## 2. Criar uma ontologia institucional

A ontologia do POLIS Parlament deve representar o mundo legislativo e os problemas públicos associados a ele. A estrutura inicial pode conter:

|   |   |
|---|---|
|Tipo|Exemplos|
|Documento|ata, pauta, projeto, parecer, emenda, relatório, estudo|
|Matéria|projeto de lei, requerimento, indicação, veto, audiência|
|Ator|parlamentar, comissão, órgão público, entidade, grupo afetado|
|Território|município, bairro, região, equipamento público|
|Problema|mobilidade, saúde, habitação, orçamento, infraestrutura|
|Indicador|custo, cobertura, prazo, população afetada, resultado|
|Evento|apresentação, emenda, votação, audiência, sanção, veto|
|Intervenção|política, programa, obra, alteração normativa, fiscalização|
|Evidência|dado, estudo, depoimento, contrato, referência normativa|
|Argumento|justificativa, objeção, premissa, consequência alegada|
|Resultado|meta, efeito observado, risco, lacuna, hipótese|

A pesquisa acadêmica sobre deliberação pública mostra que uma ontologia pode estruturar e relacionar etapas do processo deliberativo, informação legal, participantes e argumentos . Pesquisa recente sobre knowledge graphs e LLMs em sistemas legislativos também aponta que grafos podem organizar relações entre leis, artigos e contexto legislativo, enquanto o modelo de linguagem fica restrito a tarefas apoiadas por dados estruturados .

### Princípio de modelagem

O documento é a porta de entrada. A matéria é o objeto legislativo. O problema público é o objeto de investigação. A decisão institucional é o resultado pretendido.

Isso permite que o POLIS responda perguntas transversais sem perder a fonte original. Uma ata pode ser conectada a uma comissão, a uma votação, a uma política pública e a um indicador territorial.

## 3. Conectar análise a workflows

A análise deve produzir ações institucionais. O POLIS Parlament deve converter um achado em um próximo passo, como:

•abrir tarefa para verificar uma fonte;

•solicitar estudo técnico;

•registrar uma evidência contraditória;

•incluir uma matéria relacionada no dossiê;

•encaminhar pergunta a uma secretaria;

•criar checklist para o parecer;

•registrar premissa que precisa de validação;

•acompanhar indicador após a aprovação de uma política.

A adaptação mais importante da Palantir é esta: dados e análise só geram valor quando entram em um ciclo operacional. No caso parlamentar, a ação não deve ser uma ordem automática. Deve ser uma tarefa de análise, deliberação, consulta ou controle sob responsabilidade humana.

## 4. Fazer da rastreabilidade um recurso central

Em uma Câmara, confiança institucional é mais importante que fluidez conversacional. Cada resposta precisa mostrar:

•documento de origem;

•página, seção ou trecho;

•data e versão da fonte;

•método de extração;

•usuário que revisou;

•distinção entre fato, inferência e hipótese;

•alterações feitas no resultado;

•limitações e lacunas identificadas.

O relatório da GPAI sobre transparência algorítmica no setor público trata transparência como capacidade de obter, monitorar, testar e avaliar a lógica, os procedimentos e o desempenho de sistemas algorítmicos . Para o POLIS, isso significa que auditoria não pode ser apenas uma tela administrativa. Ela deve aparecer no relatório, na conversa com o agente e no fluxo de aprovação.

## 5. Arquitetura adaptada

A arquitetura mínima pode ser organizada em quatro camadas:

Plain Text

Fontes autorizadas ↓ Data & Document Layer ↓ Institutional Ontology ↓ Analysis + Evidence Layer ↓ Committee Workflows ↓ Reports, tasks, review and institutional memory

### Componentes do MVP

1.Ingestão documental: upload de documentos reais autorizados.

2.Extração: matérias, atores, eventos, problemas, indicadores e referências.

3.Grafo institucional: relações entre documentos, matérias, atores e problemas.

4.Agente contextual: perguntas respondidas dentro do corpus autorizado.

5.Evidence view: resposta ao lado do trecho de origem.

6.Committee workspace: tarefas, checklist, pendências e revisão humana.

7.Relatório exportável: síntese, evidências, conflitos, lacunas e histórico.

8.Auditoria: usuários, fontes, consultas, versões e alterações.

## 6. O que o POLIS Parlament não deve copiar

A Palantir não deve ser copiada como modelo de centralização ilimitada de dados ou como promessa de previsão automática da sociedade. O POLIS Parlament deve evitar:

•construir uma base nacional antes de provar um fluxo local;

•centralizar dados pessoais sem necessidade institucional;

•transformar correlação em causalidade;

•produzir recomendação partidária ou eleitoral;

•automatizar a decisão de parlamentares ou comissões;

•esconder as limitações por trás de uma interface conversacional;

•tratar o grafo como vantagem competitiva automática;

•depender de raspagem não autorizada de portais municipais.

A referência correta é a integração entre contexto, dados, lógica, ação e governança. O domínio, os limites e a responsabilidade são diferentes.

## 7. MVP recomendado: Committee Intelligence

O primeiro produto pode ser chamado de POLIS Committee Intelligence.

### Escopo

•uma Câmara;

•uma comissão;

•um tema de política pública;

•15 a 30 documentos;

•cinco a dez usuários;

•60 a 90 dias;

•um fluxo de análise de matéria até relatório de comissão.

### Entregável principal

Um workspace que transforma uma proposição em:

1.mapa de atores e problemas;

2.cronologia legislativa;

3.matriz de evidências;

4.relações com matérias e normas existentes;

5.argumentos favoráveis, contrários e pendentes;

6.perguntas de investigação;

7.checklist para análise ou parecer;

8.relatório com fontes e trilha de revisão.

### Métricas

•redução do tempo mediano de análise;

•percentual de afirmações com fonte verificável;

•número de correções humanas;

•usuários que concluem a primeira análise;

•retorno semanal;

•análises reutilizadas em novas matérias;

•tarefas concluídas a partir dos achados;

•aceitação de uma proposta comercial formal.

## Decisão recomendada

O POLIS Parlament deve usar a Palantir como referência de arquitetura operacional, especialmente na combinação de ontologia, workflows, ações e governança. O caminho recomendado é construir primeiro uma camada de inteligência para uma comissão, provar que ela melhora uma decisão legislativa real e só depois expandir para observatório institucional, comparação entre municípios e cenários de políticas públicas.

A tese de produto é:

O POLIS Parlament transforma matérias legislativas em contextos de decisão verificáveis e acionáveis para comissões e instituições legislativas.

Essa tese é mais específica, mensurável e defensável do que “aplicar IA ao Legislativo”.

## References

[[1] The Ontology system — Palantir Documentation](https://palantir.com/docs/foundry/architecture-center/ontology-system/)

[[2] Supporting public decision making in policy deliberations: an ontological approach](https://link.springer.com/article/10.1007/s12351-010-0081-3)

[[3] Leveraging Knowledge Graphs and LLMs to Support and Monitor Legislative Systems](https://doi.org/10.1145/3627673.3680268)

[[4] Algorithmic Transparency in the Public Sector — GPAI](https://wp.oecd.ai/app/uploads/2025/05/algorithmic-transparency-in-the-public-sector.pdf)