// GERADO por packages/design-system/scripts/build.mjs a partir de tokens/*.json e themes/*.json. Não edite: altere a fonte DTCG e rode o build.
// Registro das ilustrações temáticas (illustrations/manifest.json). status 'pendente' = sem SVG: use o fallback semântico.
export type IllustrationSlug = 'casa-abrigo' | 'aviacao' | 'telecomunicacoes' | 'internet' | 'planejamento-tecnico' | 'leitura' | 'comunidade' | 'marcador' | 'edificio-construcao' | 'busca' | 'saude-mental-neurologia' | 'saude-cardiovascular' | 'saude-respiratoria' | 'medicamentos' | 'beneficio-financeiro' | 'unidade-federativa' | 'unidade-federativa-2' | 'arvore' | 'vegetacao' | 'palmeira' | 'florestas' | 'diversidade-grupos-populacionais' | 'energia-solar' | 'calor' | 'clima-arido-semiarido' | 'saude-mental-neurociencia' | 'pecuaria' | 'bairro-cidade' | 'pecuaria-leiteira' | 'bairro-cidade-2' | 'animais-domesticos-caes' | 'pesca' | 'cidadao-trabalhador' | 'fauna-silvestre' | 'lavoura-campo' | 'incendio-erupcao' | 'cuidado-doacao' | 'saude-materna-e-infantil' | 'familia-cuidado' | 'sede-de-governo' | 'predio-publico' | 'predio-publico-classico' | 'patrimonio-historico' | 'clima' | 'industria' | 'emprego' | 'acolhimento' | 'predio-residencial' | 'casa' | 'bairro-comunidade' | 'lar' | 'livros-acervo' | 'livros-conhecimento' | 'documentos-tecnologia' | 'estatisticas' | 'documentos-telas' | 'escola-estudante' | 'retrato' | 'casal' | 'trabalhador-rural' | 'retrato-com-folha' | 'saude-respiratoria-2' | 'poupanca' | 'unidade-federativa-3' | 'montanha-geometria' | 'montanha-geometria-2' | 'acesso-convergencia' | 'casa-2' | 'pagamento-beneficio' | 'edificio-moradia' | 'premio' | 'orcamento' | 'simbolo-de-linhas' | 'montanha-geometria-3' | 'emblema' | 'tribunal-banco-instituicao' | 'casa-rural' | 'casa-celeiro' | 'casa-3' | 'clima-arido-semiarido-2' | 'casa-garagem' | 'casa-de-tijolos' | 'casa-4' | 'casa-5' | 'localizacao' | 'unidade-federativa-4' | 'cavalo' | 'cidadao' | 'dialogo-participacao' | 'ensino-superior' | 'voto' | 'cupula' | 'sol-nascente' | 'justica' | 'saude-respiratoria-3' | 'moeda' | 'transporte-rodoviario' | 'circulo' | 'sol' | 'animais-domesticos-caes-2' | 'edificio-comunitario' | 'biodiversidade-marinha' | 'aprovacao' | 'saude-mental-cuidado' | 'esporte' | 'diversidade' | 'estacao' | 'transporte-individual' | 'forcas-armadas' | 'prazo' | 'meta' | 'familia-protecao-da-infancia' | 'escrita' | 'ouvidoria' | 'escola-universidade-publica' | 'transporte-ferroviario' | 'energia-eletrica' | 'infancia' | 'mulher' | 'servicos-digitais' | 'abastecimento' | 'alimentacao' | 'desempenho' | 'indicadores' | 'frio' | 'cuidado-saude-geral' | 'maternidade' | 'envio' | 'cidade' | 'usuario' | 'logistica' | 'animais-domesticos-gatos' | 'pronto-atendimento' | 'aves-fauna-silvestre' | 'gestacao' | 'transporte-coletivo' | 'aves-paz' | 'edificio-institucional' | 'ajuda' | 'pesquisa' | 'transporte-escolar' | 'transporte-publico-urbano' | 'cidade-portuaria' | 'incendio-defesa-civil' | 'dialogo-debate' | 'rodovias' | 'exames-de-imagem' | 'ciencia-e-tecnologia' | 'acesso-entrada' | 'tratamento' | 'comunicacao' | 'habitacao-coletiva' | 'predio-institucional' | 'cidade-urbanismo' | 'petroleo-e-gas' | 'transporte-maritimo' | 'bairro' | 'servidor-publico' | 'parceria' | 'formulario' | 'pagamento-cartao' | 'relacoes-exteriores' | 'documentos-arquivo' | 'moradia' | 'ilhas' | 'oceano' | 'bairro-vila' | 'rins' | 'pesquisa-cientifica' | 'poder-legislativo' | 'petroleo' | 'agua' | 'agua-potavel' | 'saneamento' | 'campanha' | 'nautica' | 'musica' | 'atendimento-domiciliar' | 'tribunal-banco' | 'familia' | 'mapa-nacional' | 'comunidade-diversa' | 'sistema-prisional' | 'lavoura-campo-2' | 'cao-de-assistencia' | 'saude-mental-identidade' | 'codigo-de-barras' | 'seta-direcional' | 'apoio' | 'montanhas' | 'lago' | 'atendimento-presencial' | 'higiene' | 'consulta-publica' | 'biblioteca' | 'abrigo' | 'correios-ou-escola' | 'predio-governamental' | 'poder-executivo' | 'hortifruti';
/** Slugs com SVG no sprite (rascunho ou aprovado). */
export type IllustrationName = 'casa-abrigo' | 'aviacao' | 'telecomunicacoes' | 'internet' | 'planejamento-tecnico' | 'leitura' | 'comunidade' | 'marcador' | 'edificio-construcao' | 'busca' | 'saude-mental-neurologia' | 'saude-cardiovascular' | 'saude-respiratoria' | 'medicamentos' | 'beneficio-financeiro' | 'unidade-federativa' | 'unidade-federativa-2' | 'arvore' | 'vegetacao' | 'palmeira' | 'florestas' | 'diversidade-grupos-populacionais' | 'energia-solar' | 'calor' | 'clima-arido-semiarido' | 'saude-mental-neurociencia' | 'pecuaria' | 'bairro-cidade' | 'pecuaria-leiteira' | 'bairro-cidade-2' | 'animais-domesticos-caes' | 'pesca' | 'cidadao-trabalhador' | 'fauna-silvestre' | 'lavoura-campo' | 'incendio-erupcao' | 'cuidado-doacao' | 'saude-materna-e-infantil' | 'familia-cuidado' | 'sede-de-governo' | 'predio-publico' | 'predio-publico-classico' | 'patrimonio-historico' | 'clima' | 'industria' | 'emprego' | 'acolhimento' | 'predio-residencial' | 'casa' | 'bairro-comunidade' | 'lar' | 'livros-acervo' | 'livros-conhecimento' | 'documentos-tecnologia' | 'estatisticas' | 'documentos-telas' | 'escola-estudante' | 'retrato' | 'casal' | 'trabalhador-rural' | 'retrato-com-folha' | 'saude-respiratoria-2' | 'poupanca' | 'unidade-federativa-3' | 'montanha-geometria' | 'montanha-geometria-2' | 'acesso-convergencia' | 'casa-2' | 'pagamento-beneficio' | 'edificio-moradia' | 'premio' | 'orcamento' | 'simbolo-de-linhas' | 'montanha-geometria-3' | 'emblema' | 'tribunal-banco-instituicao' | 'casa-rural' | 'casa-celeiro' | 'casa-3' | 'clima-arido-semiarido-2' | 'casa-garagem' | 'casa-de-tijolos' | 'casa-4' | 'casa-5' | 'localizacao' | 'unidade-federativa-4' | 'cavalo' | 'cidadao' | 'dialogo-participacao' | 'ensino-superior' | 'voto' | 'cupula' | 'sol-nascente' | 'justica' | 'saude-respiratoria-3' | 'moeda' | 'transporte-rodoviario' | 'circulo' | 'sol' | 'animais-domesticos-caes-2' | 'edificio-comunitario' | 'biodiversidade-marinha' | 'aprovacao' | 'saude-mental-cuidado' | 'esporte' | 'diversidade' | 'estacao' | 'transporte-individual' | 'forcas-armadas' | 'prazo' | 'meta' | 'familia-protecao-da-infancia' | 'escrita' | 'ouvidoria' | 'escola-universidade-publica' | 'transporte-ferroviario' | 'energia-eletrica' | 'infancia' | 'mulher' | 'servicos-digitais' | 'abastecimento' | 'alimentacao' | 'desempenho' | 'indicadores' | 'frio' | 'cuidado-saude-geral' | 'maternidade' | 'envio' | 'cidade' | 'usuario' | 'logistica' | 'animais-domesticos-gatos' | 'pronto-atendimento' | 'aves-fauna-silvestre' | 'gestacao' | 'transporte-coletivo' | 'aves-paz' | 'edificio-institucional' | 'ajuda' | 'pesquisa' | 'transporte-escolar' | 'transporte-publico-urbano' | 'cidade-portuaria' | 'incendio-defesa-civil' | 'dialogo-debate' | 'rodovias' | 'exames-de-imagem' | 'ciencia-e-tecnologia' | 'acesso-entrada' | 'tratamento' | 'comunicacao' | 'habitacao-coletiva' | 'predio-institucional' | 'cidade-urbanismo' | 'petroleo-e-gas' | 'transporte-maritimo' | 'bairro' | 'servidor-publico' | 'parceria' | 'formulario' | 'pagamento-cartao' | 'relacoes-exteriores' | 'documentos-arquivo' | 'moradia' | 'ilhas' | 'oceano' | 'bairro-vila' | 'rins' | 'pesquisa-cientifica' | 'poder-legislativo' | 'petroleo' | 'agua' | 'agua-potavel' | 'saneamento' | 'campanha' | 'nautica' | 'musica' | 'atendimento-domiciliar' | 'tribunal-banco' | 'familia' | 'mapa-nacional' | 'comunidade-diversa' | 'sistema-prisional' | 'lavoura-campo-2' | 'cao-de-assistencia' | 'saude-mental-identidade' | 'codigo-de-barras' | 'seta-direcional' | 'apoio' | 'montanhas' | 'lago' | 'atendimento-presencial' | 'higiene' | 'consulta-publica' | 'biblioteca' | 'abrigo' | 'correios-ou-escola' | 'predio-governamental' | 'poder-executivo' | 'hortifruti';
export type IllustrationStatus = 'pendente' | 'rascunho' | 'aprovado';
export interface IllustrationMeta { readonly alt: string; readonly categoria: string; readonly status: IllustrationStatus; readonly confianca: string }
export const ILLUSTRATIONS: Readonly<Record<IllustrationSlug, IllustrationMeta>> = {
  "casa-abrigo": {
    "alt": "Casa / abrigo",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "aviacao": {
    "alt": "Aviação / transporte aéreo",
    "categoria": "transporte",
    "status": "rascunho",
    "confianca": "alta"
  },
  "telecomunicacoes": {
    "alt": "Telecomunicações / satélite",
    "categoria": "tecnologia e conectividade",
    "status": "rascunho",
    "confianca": "média"
  },
  "internet": {
    "alt": "Internet / conectividade sem fio",
    "categoria": "tecnologia e conectividade",
    "status": "rascunho",
    "confianca": "alta"
  },
  "planejamento-tecnico": {
    "alt": "Planejamento técnico / engenharia",
    "categoria": "trabalho e indústria",
    "status": "rascunho",
    "confianca": "média"
  },
  "leitura": {
    "alt": "Leitura / educação básica",
    "categoria": "educação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "comunidade": {
    "alt": "Comunidade / bairro",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "marcador": {
    "alt": "Marcador / ponto genérico",
    "categoria": "forma abstrata",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "edificio-construcao": {
    "alt": "Edifício / construção",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "busca": {
    "alt": "Busca / acesso externo",
    "categoria": "tecnologia e conectividade",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "saude-mental-neurologia": {
    "alt": "Saúde mental / neurologia",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "média"
  },
  "saude-cardiovascular": {
    "alt": "Saúde cardiovascular",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "alta"
  },
  "saude-respiratoria": {
    "alt": "Saúde respiratória",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "alta"
  },
  "medicamentos": {
    "alt": "Medicamentos / farmácia",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "alta"
  },
  "beneficio-financeiro": {
    "alt": "Benefício financeiro / renda",
    "categoria": "economia e finanças",
    "status": "rascunho",
    "confianca": "média"
  },
  "unidade-federativa": {
    "alt": "Unidade federativa",
    "categoria": "território",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "unidade-federativa-2": {
    "alt": "Unidade federativa",
    "categoria": "território",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "arvore": {
    "alt": "Árvore / arborização",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "alta"
  },
  "vegetacao": {
    "alt": "Vegetação / bosque",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "média"
  },
  "palmeira": {
    "alt": "Palmeira / litoral",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "florestas": {
    "alt": "Florestas / reflorestamento",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "alta"
  },
  "diversidade-grupos-populacionais": {
    "alt": "Diversidade / grupos populacionais",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "média"
  },
  "energia-solar": {
    "alt": "Energia solar / sol",
    "categoria": "energia e clima",
    "status": "rascunho",
    "confianca": "alta"
  },
  "calor": {
    "alt": "Calor / alerta",
    "categoria": "energia e clima",
    "status": "rascunho",
    "confianca": "média"
  },
  "clima-arido-semiarido": {
    "alt": "Clima árido / semiárido",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "alta"
  },
  "saude-mental-neurociencia": {
    "alt": "Saúde mental / neurociência",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "média"
  },
  "pecuaria": {
    "alt": "Pecuária / bovinos",
    "categoria": "agropecuária",
    "status": "rascunho",
    "confianca": "alta"
  },
  "bairro-cidade": {
    "alt": "Bairro / cidade",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "pecuaria-leiteira": {
    "alt": "Pecuária leiteira / gado",
    "categoria": "agropecuária",
    "status": "rascunho",
    "confianca": "alta"
  },
  "bairro-cidade-2": {
    "alt": "Bairro / cidade",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "animais-domesticos-caes": {
    "alt": "Animais domésticos / cães",
    "categoria": "animais",
    "status": "rascunho",
    "confianca": "alta"
  },
  "pesca": {
    "alt": "Pesca / pescado",
    "categoria": "agropecuária",
    "status": "rascunho",
    "confianca": "alta"
  },
  "cidadao-trabalhador": {
    "alt": "Cidadão / trabalhador",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "fauna-silvestre": {
    "alt": "Fauna silvestre",
    "categoria": "animais",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "lavoura-campo": {
    "alt": "Lavoura / campo",
    "categoria": "agropecuária",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "incendio-erupcao": {
    "alt": "Incêndio / erupção",
    "categoria": "desastres e emergências",
    "status": "rascunho",
    "confianca": "média"
  },
  "cuidado-doacao": {
    "alt": "Cuidado / doação",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "média"
  },
  "saude-materna-e-infantil": {
    "alt": "Saúde materna e infantil",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "alta"
  },
  "familia-cuidado": {
    "alt": "Família / cuidado",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "média"
  },
  "sede-de-governo": {
    "alt": "Sede de governo / prédio público",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "média"
  },
  "predio-publico": {
    "alt": "Prédio público / instituição",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "predio-publico-classico": {
    "alt": "Prédio público clássico",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "média"
  },
  "patrimonio-historico": {
    "alt": "Patrimônio histórico / catedral",
    "categoria": "cultura e religião",
    "status": "rascunho",
    "confianca": "média"
  },
  "clima": {
    "alt": "Clima / previsão do tempo",
    "categoria": "energia e clima",
    "status": "rascunho",
    "confianca": "alta"
  },
  "industria": {
    "alt": "Indústria / fábrica",
    "categoria": "trabalho e indústria",
    "status": "rascunho",
    "confianca": "média"
  },
  "emprego": {
    "alt": "Emprego / trabalho",
    "categoria": "trabalho e indústria",
    "status": "rascunho",
    "confianca": "alta"
  },
  "acolhimento": {
    "alt": "Acolhimento / apoio social",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "alta"
  },
  "predio-residencial": {
    "alt": "Prédio residencial / vida urbana",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "casa": {
    "alt": "Casa",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "bairro-comunidade": {
    "alt": "Bairro / comunidade",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "lar": {
    "alt": "Lar / moradia",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "livros-acervo": {
    "alt": "Livros / acervo",
    "categoria": "educação",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "livros-conhecimento": {
    "alt": "Livros / conhecimento",
    "categoria": "educação",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "documentos-tecnologia": {
    "alt": "Documentos / tecnologia",
    "categoria": "forma abstrata",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "estatisticas": {
    "alt": "Estatísticas / indicadores",
    "categoria": "dados e indicadores",
    "status": "rascunho",
    "confianca": "média"
  },
  "documentos-telas": {
    "alt": "Documentos / telas",
    "categoria": "dados e indicadores",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "escola-estudante": {
    "alt": "Escola / estudante",
    "categoria": "educação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "retrato": {
    "alt": "Retrato / cidadão",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "média"
  },
  "casal": {
    "alt": "Casal / parceria",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "média"
  },
  "trabalhador-rural": {
    "alt": "Trabalhador rural",
    "categoria": "agropecuária",
    "status": "rascunho",
    "confianca": "média"
  },
  "retrato-com-folha": {
    "alt": "Retrato com folha",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "saude-respiratoria-2": {
    "alt": "Saúde respiratória",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "alta"
  },
  "poupanca": {
    "alt": "Poupança / orçamento familiar",
    "categoria": "economia e finanças",
    "status": "rascunho",
    "confianca": "alta"
  },
  "unidade-federativa-3": {
    "alt": "Unidade federativa",
    "categoria": "território",
    "status": "rascunho",
    "confianca": "média"
  },
  "montanha-geometria": {
    "alt": "Montanha / geometria",
    "categoria": "forma abstrata",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "montanha-geometria-2": {
    "alt": "Montanha / geometria",
    "categoria": "forma abstrata",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "acesso-convergencia": {
    "alt": "Acesso / convergência",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "casa-2": {
    "alt": "Casa",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "pagamento-beneficio": {
    "alt": "Pagamento / benefício",
    "categoria": "economia e finanças",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "edificio-moradia": {
    "alt": "Edifício / moradia",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "premio": {
    "alt": "Prêmio / reconhecimento",
    "categoria": "forma abstrata",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "orcamento": {
    "alt": "Orçamento / proporção",
    "categoria": "dados e indicadores",
    "status": "rascunho",
    "confianca": "alta"
  },
  "simbolo-de-linhas": {
    "alt": "Símbolo de linhas",
    "categoria": "forma abstrata",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "montanha-geometria-3": {
    "alt": "Montanha / geometria",
    "categoria": "forma abstrata",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "emblema": {
    "alt": "Emblema / marco",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "tribunal-banco-instituicao": {
    "alt": "Tribunal / banco / instituição",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "alta"
  },
  "casa-rural": {
    "alt": "Casa rural",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "casa-celeiro": {
    "alt": "Casa / celeiro",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "casa-3": {
    "alt": "Casa",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "clima-arido-semiarido-2": {
    "alt": "Clima árido / semiárido",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "alta"
  },
  "casa-garagem": {
    "alt": "Casa / garagem",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "casa-de-tijolos": {
    "alt": "Casa de tijolos",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "casa-4": {
    "alt": "Casa",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "casa-5": {
    "alt": "Casa",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "localizacao": {
    "alt": "Localização / sinalização",
    "categoria": "mobilidade e sinalização",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "unidade-federativa-4": {
    "alt": "Unidade federativa",
    "categoria": "território",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "cavalo": {
    "alt": "Cavalo / equinos",
    "categoria": "animais",
    "status": "rascunho",
    "confianca": "média"
  },
  "cidadao": {
    "alt": "Cidadão",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "média"
  },
  "dialogo-participacao": {
    "alt": "Diálogo / participação",
    "categoria": "participação cívica",
    "status": "rascunho",
    "confianca": "média"
  },
  "ensino-superior": {
    "alt": "Ensino superior / formatura",
    "categoria": "educação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "voto": {
    "alt": "Voto / juramento / voluntariado",
    "categoria": "participação cívica",
    "status": "rascunho",
    "confianca": "média"
  },
  "cupula": {
    "alt": "Cúpula / semicírculo",
    "categoria": "forma abstrata",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "sol-nascente": {
    "alt": "Sol nascente / queimada",
    "categoria": "energia e clima",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "justica": {
    "alt": "Justiça / equilíbrio",
    "categoria": "justiça",
    "status": "rascunho",
    "confianca": "alta"
  },
  "saude-respiratoria-3": {
    "alt": "Saúde respiratória",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "alta"
  },
  "moeda": {
    "alt": "Moeda / finanças",
    "categoria": "economia e finanças",
    "status": "rascunho",
    "confianca": "alta"
  },
  "transporte-rodoviario": {
    "alt": "Transporte rodoviário / trânsito",
    "categoria": "transporte",
    "status": "rascunho",
    "confianca": "alta"
  },
  "circulo": {
    "alt": "Círculo / sol",
    "categoria": "forma abstrata",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "sol": {
    "alt": "Sol / roda",
    "categoria": "energia e clima",
    "status": "rascunho",
    "confianca": "média"
  },
  "animais-domesticos-caes-2": {
    "alt": "Animais domésticos / cães",
    "categoria": "animais",
    "status": "rascunho",
    "confianca": "alta"
  },
  "edificio-comunitario": {
    "alt": "Edifício comunitário / escola de bairro",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "biodiversidade-marinha": {
    "alt": "Biodiversidade marinha / tartaruga",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "alta"
  },
  "aprovacao": {
    "alt": "Aprovação / conclusão",
    "categoria": "serviços e atendimento",
    "status": "rascunho",
    "confianca": "média"
  },
  "saude-mental-cuidado": {
    "alt": "Saúde mental / cuidado",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "alta"
  },
  "esporte": {
    "alt": "Esporte / conquista",
    "categoria": "lazer, esporte e cultura",
    "status": "rascunho",
    "confianca": "alta"
  },
  "diversidade": {
    "alt": "Diversidade",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "estacao": {
    "alt": "Estação / prédio público de acesso",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "transporte-individual": {
    "alt": "Transporte individual / carro",
    "categoria": "transporte",
    "status": "rascunho",
    "confianca": "alta"
  },
  "forcas-armadas": {
    "alt": "Forças armadas / defesa",
    "categoria": "defesa e segurança",
    "status": "rascunho",
    "confianca": "alta"
  },
  "prazo": {
    "alt": "Prazo / tempo de espera",
    "categoria": "serviços e atendimento",
    "status": "rascunho",
    "confianca": "média"
  },
  "meta": {
    "alt": "Meta / objetivo",
    "categoria": "dados e indicadores",
    "status": "rascunho",
    "confianca": "média"
  },
  "familia-protecao-da-infancia": {
    "alt": "Família / proteção da infância",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "alta"
  },
  "escrita": {
    "alt": "Escrita / alfabetização",
    "categoria": "educação",
    "status": "rascunho",
    "confianca": "média"
  },
  "ouvidoria": {
    "alt": "Ouvidoria / atendimento",
    "categoria": "serviços e atendimento",
    "status": "rascunho",
    "confianca": "média"
  },
  "escola-universidade-publica": {
    "alt": "Escola / universidade pública",
    "categoria": "educação",
    "status": "rascunho",
    "confianca": "média"
  },
  "transporte-ferroviario": {
    "alt": "Transporte ferroviário / metrô",
    "categoria": "transporte",
    "status": "rascunho",
    "confianca": "alta"
  },
  "energia-eletrica": {
    "alt": "Energia elétrica / transmissão",
    "categoria": "energia e clima",
    "status": "rascunho",
    "confianca": "média"
  },
  "infancia": {
    "alt": "Infância / criança",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "média"
  },
  "mulher": {
    "alt": "Mulher / cidadã",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "média"
  },
  "servicos-digitais": {
    "alt": "Serviços digitais / computador",
    "categoria": "tecnologia e conectividade",
    "status": "rascunho",
    "confianca": "alta"
  },
  "abastecimento": {
    "alt": "Abastecimento / reservatório",
    "categoria": "água e saneamento",
    "status": "rascunho",
    "confianca": "média"
  },
  "alimentacao": {
    "alt": "Alimentação / merenda",
    "categoria": "alimentação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "desempenho": {
    "alt": "Desempenho / medidor",
    "categoria": "dados e indicadores",
    "status": "rascunho",
    "confianca": "média"
  },
  "indicadores": {
    "alt": "Indicadores / gráfico de barras",
    "categoria": "dados e indicadores",
    "status": "rascunho",
    "confianca": "alta"
  },
  "frio": {
    "alt": "Frio / inverno",
    "categoria": "energia e clima",
    "status": "rascunho",
    "confianca": "média"
  },
  "cuidado-saude-geral": {
    "alt": "Cuidado / saúde geral",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "alta"
  },
  "maternidade": {
    "alt": "Maternidade / cuidado materno",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "média"
  },
  "envio": {
    "alt": "Envio / crescimento",
    "categoria": "serviços e atendimento",
    "status": "rascunho",
    "confianca": "média"
  },
  "cidade": {
    "alt": "Cidade",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "usuario": {
    "alt": "Usuário / perfil",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "alta"
  },
  "logistica": {
    "alt": "Logística / transporte de cargas",
    "categoria": "transporte",
    "status": "rascunho",
    "confianca": "média"
  },
  "animais-domesticos-gatos": {
    "alt": "Animais domésticos / gatos",
    "categoria": "animais",
    "status": "rascunho",
    "confianca": "alta"
  },
  "pronto-atendimento": {
    "alt": "Pronto atendimento / hospital",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "alta"
  },
  "aves-fauna-silvestre": {
    "alt": "Aves / fauna silvestre",
    "categoria": "animais",
    "status": "rascunho",
    "confianca": "alta"
  },
  "gestacao": {
    "alt": "Gestação / pré-natal",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "média"
  },
  "transporte-coletivo": {
    "alt": "Transporte coletivo / ônibus",
    "categoria": "transporte",
    "status": "rascunho",
    "confianca": "média"
  },
  "aves-paz": {
    "alt": "Aves / paz",
    "categoria": "animais",
    "status": "rascunho",
    "confianca": "média"
  },
  "edificio-institucional": {
    "alt": "Edifício institucional / escola",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "média"
  },
  "ajuda": {
    "alt": "Ajuda / mão estendida",
    "categoria": "assistência social",
    "status": "rascunho",
    "confianca": "média"
  },
  "pesquisa": {
    "alt": "Pesquisa / instrumento",
    "categoria": "ciência e tecnologia",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "transporte-escolar": {
    "alt": "Transporte escolar",
    "categoria": "educação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "transporte-publico-urbano": {
    "alt": "Transporte público urbano",
    "categoria": "transporte",
    "status": "rascunho",
    "confianca": "alta"
  },
  "cidade-portuaria": {
    "alt": "Cidade portuária / orla",
    "categoria": "território",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "incendio-defesa-civil": {
    "alt": "Incêndio / defesa civil",
    "categoria": "desastres e emergências",
    "status": "rascunho",
    "confianca": "média"
  },
  "dialogo-debate": {
    "alt": "Diálogo / debate",
    "categoria": "participação cívica",
    "status": "rascunho",
    "confianca": "média"
  },
  "rodovias": {
    "alt": "Rodovias / infraestrutura viária",
    "categoria": "transporte",
    "status": "rascunho",
    "confianca": "alta"
  },
  "exames-de-imagem": {
    "alt": "Exames de imagem / diagnóstico",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "média"
  },
  "ciencia-e-tecnologia": {
    "alt": "Ciência e tecnologia / espaço",
    "categoria": "ciência e tecnologia",
    "status": "rascunho",
    "confianca": "alta"
  },
  "acesso-entrada": {
    "alt": "Acesso / entrada",
    "categoria": "serviços e atendimento",
    "status": "rascunho",
    "confianca": "média"
  },
  "tratamento": {
    "alt": "Tratamento / medicamentos",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "média"
  },
  "comunicacao": {
    "alt": "Comunicação / mensagem",
    "categoria": "comunicação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "habitacao-coletiva": {
    "alt": "Habitação coletiva",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "predio-institucional": {
    "alt": "Prédio institucional",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "média"
  },
  "cidade-urbanismo": {
    "alt": "Cidade / urbanismo",
    "categoria": "território",
    "status": "rascunho",
    "confianca": "alta"
  },
  "petroleo-e-gas": {
    "alt": "Petróleo e gás",
    "categoria": "energia e clima",
    "status": "rascunho",
    "confianca": "média"
  },
  "transporte-maritimo": {
    "alt": "Transporte marítimo / portos",
    "categoria": "transporte",
    "status": "rascunho",
    "confianca": "média"
  },
  "bairro": {
    "alt": "Bairro",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "servidor-publico": {
    "alt": "Servidor público / profissional",
    "categoria": "trabalho e indústria",
    "status": "rascunho",
    "confianca": "média"
  },
  "parceria": {
    "alt": "Parceria / acordo",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "alta"
  },
  "formulario": {
    "alt": "Formulário / documento",
    "categoria": "serviços e atendimento",
    "status": "rascunho",
    "confianca": "alta"
  },
  "pagamento-cartao": {
    "alt": "Pagamento / cartão",
    "categoria": "economia e finanças",
    "status": "rascunho",
    "confianca": "média"
  },
  "relacoes-exteriores": {
    "alt": "Relações exteriores / mundo",
    "categoria": "relações internacionais",
    "status": "rascunho",
    "confianca": "média"
  },
  "documentos-arquivo": {
    "alt": "Documentos / arquivo",
    "categoria": "serviços e atendimento",
    "status": "rascunho",
    "confianca": "média"
  },
  "moradia": {
    "alt": "Moradia / família",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "ilhas": {
    "alt": "Ilhas / litoral",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "média"
  },
  "oceano": {
    "alt": "Oceano / costa",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "alta"
  },
  "bairro-vila": {
    "alt": "Bairro / vila",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "rins": {
    "alt": "Rins / doação de órgãos",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "média"
  },
  "pesquisa-cientifica": {
    "alt": "Pesquisa científica",
    "categoria": "ciência e tecnologia",
    "status": "rascunho",
    "confianca": "média"
  },
  "poder-legislativo": {
    "alt": "Poder legislativo",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "alta"
  },
  "petroleo": {
    "alt": "Petróleo / gota escura",
    "categoria": "energia e clima",
    "status": "rascunho",
    "confianca": "média"
  },
  "agua": {
    "alt": "Água / gota",
    "categoria": "água e saneamento",
    "status": "rascunho",
    "confianca": "alta"
  },
  "agua-potavel": {
    "alt": "Água potável / torneira",
    "categoria": "água e saneamento",
    "status": "rascunho",
    "confianca": "alta"
  },
  "saneamento": {
    "alt": "Saneamento / tubulação",
    "categoria": "água e saneamento",
    "status": "rascunho",
    "confianca": "média"
  },
  "campanha": {
    "alt": "Campanha / comunicação pública",
    "categoria": "comunicação",
    "status": "rascunho",
    "confianca": "alta"
  },
  "nautica": {
    "alt": "Náutica / turismo",
    "categoria": "lazer, esporte e cultura",
    "status": "rascunho",
    "confianca": "alta"
  },
  "musica": {
    "alt": "Música / cultura",
    "categoria": "lazer, esporte e cultura",
    "status": "rascunho",
    "confianca": "alta"
  },
  "atendimento-domiciliar": {
    "alt": "Atendimento domiciliar / lar",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "média"
  },
  "tribunal-banco": {
    "alt": "Tribunal / banco",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "média"
  },
  "familia": {
    "alt": "Família",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "média"
  },
  "mapa-nacional": {
    "alt": "Mapa nacional",
    "categoria": "território",
    "status": "rascunho",
    "confianca": "alta"
  },
  "comunidade-diversa": {
    "alt": "Comunidade diversa",
    "categoria": "pessoas e comunidade",
    "status": "rascunho",
    "confianca": "média"
  },
  "sistema-prisional": {
    "alt": "Sistema prisional / justiça criminal",
    "categoria": "justiça",
    "status": "rascunho",
    "confianca": "média"
  },
  "lavoura-campo-2": {
    "alt": "Lavoura / campo",
    "categoria": "agropecuária",
    "status": "rascunho",
    "confianca": "alta"
  },
  "cao-de-assistencia": {
    "alt": "Cão de assistência",
    "categoria": "animais",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "saude-mental-identidade": {
    "alt": "Saúde mental / identidade",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "média"
  },
  "codigo-de-barras": {
    "alt": "Código de barras / identificação",
    "categoria": "serviços e atendimento",
    "status": "rascunho",
    "confianca": "alta"
  },
  "seta-direcional": {
    "alt": "Seta direcional",
    "categoria": "interface",
    "status": "rascunho",
    "confianca": "alta"
  },
  "apoio": {
    "alt": "Apoio / doação",
    "categoria": "saúde",
    "status": "rascunho",
    "confianca": "alta"
  },
  "montanhas": {
    "alt": "Montanhas / rios",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "média"
  },
  "lago": {
    "alt": "Lago / paisagem",
    "categoria": "meio ambiente",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "atendimento-presencial": {
    "alt": "Atendimento presencial",
    "categoria": "serviços e atendimento",
    "status": "rascunho",
    "confianca": "alta"
  },
  "higiene": {
    "alt": "Higiene / lavatório",
    "categoria": "água e saneamento",
    "status": "rascunho",
    "confianca": "média"
  },
  "consulta-publica": {
    "alt": "Consulta pública / conversas",
    "categoria": "participação cívica",
    "status": "rascunho",
    "confianca": "média"
  },
  "biblioteca": {
    "alt": "Biblioteca / prédio público",
    "categoria": "educação",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "abrigo": {
    "alt": "Abrigo / acolhimento",
    "categoria": "habitação",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "correios-ou-escola": {
    "alt": "Correios ou escola",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "baixa"
  },
  "predio-governamental": {
    "alt": "Prédio governamental",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "média"
  },
  "poder-executivo": {
    "alt": "Poder executivo",
    "categoria": "instituições e governo",
    "status": "rascunho",
    "confianca": "alta"
  },
  "hortifruti": {
    "alt": "Hortifrúti / agricultura familiar",
    "categoria": "agropecuária",
    "status": "rascunho",
    "confianca": "alta"
  }
};
export const ILLUSTRATION_SIZES = { sm: 'var(--illus-size-sm)', md: 'var(--illus-size-md)', lg: 'var(--illus-size-lg)' } as const;
