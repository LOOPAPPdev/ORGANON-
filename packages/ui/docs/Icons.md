# Ícones semânticos ORGANON

> GERADO por packages/ui/scripts/icons.mjs a partir de src/icons/semantic-icons.json. Não edite: altere o JSON e rode o script.

```text
chave semântica ──► resolveIcon("saude.vacina")
   │                    ├─ variant="ui"            → Lucide <Syringe/>        (interface, botões, listas)
   │                    └─ variant="illustration"  → <Illustration/> do kit   (cards, infográficos)
   │                                                  └─ SVG pendente → Lucide da categoria em tile
   └─ fonte: src/icons/semantic-icons.json  ·  gerado: src/icons/generated.ts
```

## Uso

```tsx
import { SemanticIcon, Illustration, resolveIcon } from '@organon/ui';

<SemanticIcon name="saude.vacina" />                          // interface, role="img", rótulo do registro
<SemanticIcon name="lugares.escola" variant="illustration" /> // card/infográfico
<SemanticIcon name="status.sucesso" decorative />             // ao lado de texto que já diz o mesmo
<Illustration name="agua-potavel" size="lg" />                 // direto pelo slug do kit
```

## Regras

- MUST usar a chave semântica, não o nome do Lucide, em telas de produto.
- MUST NOT copiar arte de terceiros. As capturas de ICON_COMPONENTS servem só como inventário de significados.
- WHEN o ícone informa algo, THEN ele tem rótulo (role="img"). WHEN está ao lado de texto igual, THEN `decorative`.
- WHEN falta um significado, THEN acrescente no JSON e rode `node scripts/icons.mjs`.

## Inventário (343 chaves, 16 grupos)

### pessoas (21) · fonte: ICON_COMPONENTS/IMG_6578 (People)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `pessoas.pessoa` | Pessoa | `User` | `usuario` (rascunho) |
| `pessoas.grupo` | Grupo de pessoas | `Users` | `familia-cuidado` (rascunho) |
| `pessoas.perfil` | Perfil | `CircleUser` | `usuario` (rascunho) |
| `pessoas.homem` | Homem | `PersonStanding` | `cidadao` (rascunho) |
| `pessoas.mulher` | Mulher | `PersonStanding` | `mulher` (rascunho) |
| `pessoas.gestante` | Gestante | `Baby` | `gestacao` (rascunho) |
| `pessoas.familia` | Família | `Users` | `familia-cuidado` (rascunho) |
| `pessoas.crianca` | Criança | `Baby` | `infancia` (rascunho) |
| `pessoas.acessibilidade` | Acessibilidade | `Accessibility` | — |
| `pessoas.rosto` | Rosto / bem-estar | `Smile` | — |
| `pessoas.mente` | Mente / cognição | `Brain` | `saude-mental-neurologia` (rascunho) |
| `pessoas.saude-mental` | Saúde mental | `BrainCircuit` | `saude-mental-cuidado` (rascunho) |
| `pessoas.visao` | Visão | `Eye` | — |
| `pessoas.audicao` | Audição | `Ear` | — |
| `pessoas.respiracao` | Respiração / pulmões | `Wind` | `saude-respiratoria` (rascunho) |
| `pessoas.mao` | Mão / pare | `Hand` | `ajuda` (rascunho) |
| `pessoas.aprovar` | Aprovar / curtir | `ThumbsUp` | `aprovacao` (rascunho) |
| `pessoas.reprovar` | Reprovar | `ThumbsDown` | — |
| `pessoas.tocar` | Tocar / interação | `Pointer` | — |
| `pessoas.acenar` | Acenar / saudação | `Hand` | `voto` (rascunho) |
| `pessoas.apoio` | Apoio / cuidado | `HandHeart` | `apoio` (rascunho) |

### natureza (19) · fonte: ICON_COMPONENTS/IMG_6579 (Animals & Nature)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `natureza.coelho` | Coelho | `Rabbit` | — |
| `natureza.tartaruga` | Tartaruga | `Turtle` | `biodiversidade-marinha` (rascunho) |
| `natureza.cachorro` | Cachorro | `Dog` | `animais-domesticos-caes` (rascunho) |
| `natureza.gato` | Gato | `Cat` | `animais-domesticos-gatos` (rascunho) |
| `natureza.passaro` | Pássaro | `Bird` | `aves-fauna-silvestre` (rascunho) |
| `natureza.inseto` | Inseto | `Bug` | — |
| `natureza.peixe` | Peixe | `Fish` | `pesca` (rascunho) |
| `natureza.pata` | Animal / pet | `PawPrint` | `animais-domesticos-gatos` (rascunho) |
| `natureza.folha` | Folha | `Leaf` | `vegetacao` (rascunho) |
| `natureza.planeta` | Planeta / global | `Earth` | `relacoes-exteriores` (rascunho) |
| `natureza.arvore` | Árvore | `TreeDeciduous` | `arvore` (rascunho) |
| `natureza.floresta` | Floresta | `Trees` | `florestas` (rascunho) |
| `natureza.flor` | Flor | `Flower` | — |
| `natureza.broto` | Broto / plantio | `Sprout` | `lavoura-campo-2` (rascunho) |
| `natureza.montanha` | Montanha | `Mountain` | `montanhas` (rascunho) |
| `natureza.agua` | Água | `Droplet` | `agua-potavel` (rascunho) |
| `natureza.ondas` | Ondas / mar | `Waves` | `oceano` (rascunho) |
| `natureza.fogo` | Fogo / queimada | `Flame` | `incendio-erupcao` (rascunho) |
| `natureza.atomo` | Ciência / átomo | `Atom` | — |

### clima (15) · fonte: ICON_COMPONENTS/IMG_6579 (Animals & Nature)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `clima.sol` | Sol | `Sun` | `sol` (rascunho) |
| `clima.nascer-do-sol` | Nascer do sol | `Sunrise` | `sol-nascente` (rascunho) |
| `clima.por-do-sol` | Pôr do sol | `Sunset` | `oceano` (rascunho) |
| `clima.lua` | Lua / noite | `Moon` | — |
| `clima.estrelas` | Brilho | `Sparkles` | — |
| `clima.nuvem` | Nublado | `Cloud` | `clima` (rascunho) |
| `clima.chuva` | Chuva | `CloudRain` | — |
| `clima.neve` | Neve | `CloudSnow` | — |
| `clima.tempestade` | Tempestade | `CloudLightning` | — |
| `clima.parcialmente-nublado` | Parcialmente nublado | `CloudSun` | `clima` (rascunho) |
| `clima.vento` | Vento | `Wind` | — |
| `clima.frio` | Frio | `Snowflake` | `frio` (rascunho) |
| `clima.tornado` | Tornado | `Tornado` | — |
| `clima.temperatura` | Temperatura | `Thermometer` | `calor` (rascunho) |
| `clima.arco-iris` | Arco-íris | `Rainbow` | — |

### alimentacao (13) · fonte: ICON_COMPONENTS/IMG_6580 (Food & Drinks)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `alimentacao.refeicao` | Refeição | `Utensils` | `alimentacao` (rascunho) |
| `alimentacao.colher` | Colher | `Utensils` | — |
| `alimentacao.cafe` | Café | `Coffee` | — |
| `alimentacao.bebida-quente` | Bebida quente | `CupSoda` | — |
| `alimentacao.caneca` | Caneca | `Coffee` | — |
| `alimentacao.lanche` | Lanche / merenda | `Sandwich` | — |
| `alimentacao.vinho` | Vinho | `Wine` | — |
| `alimentacao.leite` | Leite | `Milk` | `pecuaria-leiteira` (rascunho) |
| `alimentacao.fruta` | Fruta | `Apple` | `alimentacao` (rascunho) |
| `alimentacao.legume` | Legume | `Carrot` | `hortifruti` (rascunho) |
| `alimentacao.cozinhar` | Cozinhar | `CookingPot` | — |
| `alimentacao.pipoca` | Pipoca | `Popcorn` | — |
| `alimentacao.bolo` | Bolo / aniversário | `Cake` | — |

### atividade (15) · fonte: ICON_COMPONENTS/IMG_6581, IMG_6582 (Activity)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `atividade.futebol` | Futebol | `Volleyball` | — |
| `atividade.basquete` | Basquete | `CircleDot` | — |
| `atividade.tenis` | Tênis | `Volleyball` | — |
| `atividade.academia` | Academia | `Dumbbell` | — |
| `atividade.corrida` | Corrida | `Footprints` | — |
| `atividade.caminhada` | Caminhada | `Footprints` | — |
| `atividade.ciclismo` | Ciclismo | `Bike` | — |
| `atividade.natacao` | Natação | `Waves` | — |
| `atividade.jogos` | Jogos | `Gamepad2` | — |
| `atividade.musica` | Música | `Music` | `musica` (rascunho) |
| `atividade.esporte-adaptado` | Esporte adaptado | `Accessibility` | — |
| `atividade.trofeu` | Competição | `Trophy` | `esporte` (rascunho) |
| `atividade.yoga` | Yoga / meditação | `Flower2` | — |
| `atividade.pesca` | Pesca | `Fish` | `pesca` (rascunho) |
| `atividade.vela` | Vela / náutica | `Sailboat` | `nautica` (rascunho) |

### transporte (24) · fonte: ICON_COMPONENTS/IMG_6583 (Travel & Places)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `transporte.aviao` | Avião | `Plane` | `aviacao` (rascunho) |
| `transporte.passagem` | Passagem | `Ticket` | — |
| `transporte.viagem` | Viagem | `Luggage` | — |
| `transporte.carro` | Carro | `Car` | `transporte-individual` (rascunho) |
| `transporte.carro-eletrico` | Carro elétrico | `Zap` | — |
| `transporte.volante` | Direção | `CarFront` | `transporte-rodoviario` (rascunho) |
| `transporte.estrada` | Estrada | `Route` | `rodovias` (rascunho) |
| `transporte.desvio` | Desvio | `Signpost` | — |
| `transporte.combustivel` | Combustível | `Fuel` | — |
| `transporte.recarga` | Recarga elétrica | `PlugZap` | — |
| `transporte.caminhao` | Caminhão | `Truck` | `logistica` (rascunho) |
| `transporte.onibus` | Ônibus | `BusFront` | `transporte-coletivo` (rascunho) |
| `transporte.trem` | Trem / metrô | `TrainFront` | `transporte-ferroviario` (rascunho) |
| `transporte.bonde` | Bonde / VLT | `TramFront` | `transporte-publico-urbano` (rascunho) |
| `transporte.barco` | Barco | `Ship` | `transporte-maritimo` (rascunho) |
| `transporte.veleiro` | Veleiro | `Sailboat` | `nautica` (rascunho) |
| `transporte.capacete` | Capacete | `HardHat` | — |
| `transporte.patinete` | Patinete | `Bike` | — |
| `transporte.bicicleta` | Bicicleta | `Bike` | — |
| `transporte.moto` | Moto | `Bike` | — |
| `transporte.carrinho-bebe` | Carrinho de bebê | `Baby` | — |
| `transporte.cadeira-rodas` | Cadeira de rodas | `Accessibility` | — |
| `transporte.foguete` | Foguete / lançamento | `Rocket` | `ciencia-e-tecnologia` (rascunho) |
| `transporte.ambulancia` | Ambulância | `Ambulance` | — |

### lugares (12) · fonte: ICON_COMPONENTS/IMG_6583 (Travel & Places)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `lugares.mapa` | Mapa | `Map` | `mapa-nacional` (rascunho) |
| `lugares.local` | Localização | `MapPin` | `localizacao` (rascunho) |
| `lugares.casa` | Casa / moradia | `House` | `casa` (rascunho) |
| `lugares.bairro` | Bairro / cidade | `Building2` | `bairro-cidade` (rascunho) |
| `lugares.loja` | Loja / comércio | `Store` | — |
| `lugares.predio` | Prédio | `Building` | `predio-residencial` (rascunho) |
| `lugares.escola` | Escola | `School` | `escola-estudante` (rascunho) |
| `lugares.hospital` | Hospital | `Hospital` | `pronto-atendimento` (rascunho) |
| `lugares.orgao-publico` | Órgão público | `Landmark` | `sede-de-governo` (rascunho) |
| `lugares.fabrica` | Fábrica / indústria | `Factory` | `industria` (rascunho) |
| `lugares.fazenda` | Fazenda | `Tractor` | `casa-celeiro` (rascunho) |
| `lugares.acampamento` | Abrigo temporário | `Tent` | `abrigo` (rascunho) |

### objetos (82) · fonte: ICON_COMPONENTS/IMG_6584, IMG_6585, IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `objetos.lapis` | Editar | `Pencil` | `escrita` (rascunho) |
| `objetos.tesoura` | Recortar | `Scissors` | — |
| `objetos.regua` | Medir | `Ruler` | — |
| `objetos.clipe` | Anexo | `Paperclip` | — |
| `objetos.link` | Link | `Link` | — |
| `objetos.lixeira` | Excluir | `Trash2` | — |
| `objetos.marcador` | Salvar | `Bookmark` | — |
| `objetos.alfinete` | Fixar | `Pin` | — |
| `objetos.cadeado` | Bloqueado | `Lock` | — |
| `objetos.chave` | Chave / acesso | `Key` | — |
| `objetos.som` | Som | `Volume2` | — |
| `objetos.busca` | Buscar | `Search` | `busca` (rascunho) |
| `objetos.microfone` | Microfone | `Mic` | — |
| `objetos.enviar` | Enviar | `Send` | `envio` (rascunho) |
| `objetos.caixa-entrada` | Caixa de entrada | `Inbox` | — |
| `objetos.arquivo-morto` | Arquivar | `Archive` | `documentos-arquivo` (rascunho) |
| `objetos.documento` | Documento | `File` | `documentos-telas` (rascunho) |
| `objetos.prancheta` | Formulário | `Clipboard` | `formulario` (rascunho) |
| `objetos.recibo` | Recibo | `Receipt` | — |
| `objetos.calendario` | Calendário | `Calendar` | — |
| `objetos.livro` | Livro / leitura | `BookOpen` | `leitura` (rascunho) |
| `objetos.biblioteca` | Biblioteca | `Library` | `biblioteca` (rascunho) |
| `objetos.jornal` | Notícia | `Newspaper` | — |
| `objetos.formatura` | Ensino superior | `GraduationCap` | `escola-estudante` (rascunho) |
| `objetos.compasso` | Projeto técnico | `DraftingCompass` | `planejamento-tecnico` (rascunho) |
| `objetos.globo` | Globo / geografia | `Globe` | `relacoes-exteriores` (rascunho) |
| `objetos.cracha` | Identificação | `IdCard` | — |
| `objetos.imagem` | Imagem | `Image` | — |
| `objetos.premio` | Prêmio | `Award` | `premio` (rascunho) |
| `objetos.trofeu` | Troféu | `Trophy` | `esporte` (rascunho) |
| `objetos.medalha` | Medalha | `Medal` | — |
| `objetos.extintor` | Extintor | `FireExtinguisher` | — |
| `objetos.guarda-chuva` | Proteção | `Umbrella` | — |
| `objetos.megafone` | Anúncio | `Megaphone` | `campanha` (rascunho) |
| `objetos.escudo` | Segurança | `Shield` | — |
| `objetos.bandeira` | Bandeira / meta | `Flag` | — |
| `objetos.chegada` | Linha de chegada | `FlagTriangleRight` | — |
| `objetos.sino` | Notificação | `Bell` | — |
| `objetos.etiqueta` | Etiqueta | `Tag` | — |
| `objetos.calculadora` | Calculadora | `Calculator` | — |
| `objetos.lanterna` | Lanterna | `Flashlight` | — |
| `objetos.qrcode` | QR code | `QrCode` | — |
| `objetos.codigo-barras` | Código de barras | `Barcode` | `codigo-de-barras` (rascunho) |
| `objetos.camera` | Câmera | `Camera` | — |
| `objetos.telefone` | Telefone | `Phone` | — |
| `objetos.video` | Vídeo | `Video` | — |
| `objetos.email` | E-mail | `Mail` | — |
| `objetos.configuracoes` | Configurações | `Settings` | — |
| `objetos.sacola` | Compra | `ShoppingBag` | — |
| `objetos.carrinho` | Carrinho | `ShoppingCart` | — |
| `objetos.cartao` | Cartão / pagamento | `CreditCard` | `pagamento-cartao` (rascunho) |
| `objetos.carteira` | Carteira | `Wallet` | `pagamento-cartao` (rascunho) |
| `objetos.presente` | Presente | `Gift` | — |
| `objetos.pacote` | Pacote / entrega | `Package` | — |
| `objetos.ferramentas` | Ferramentas | `Wrench` | — |
| `objetos.martelo` | Obra | `Hammer` | — |
| `objetos.pincel` | Pintura | `Paintbrush` | — |
| `objetos.paleta` | Arte | `Palette` | — |
| `objetos.teatro` | Teatro / cultura | `Theater` | — |
| `objetos.quebra-cabeca` | Integração | `Puzzle` | — |
| `objetos.dado` | Sorte / acaso | `Dice5` | — |
| `objetos.brinquedo` | Brinquedo | `ToyBrick` | — |
| `objetos.impressora` | Impressora | `Printer` | — |
| `objetos.mochila` | Mochila | `Backpack` | `escola-estudante` (rascunho) |
| `objetos.maleta` | Trabalho | `Briefcase` | `emprego` (rascunho) |
| `objetos.kit-medico` | Primeiros socorros | `BriefcaseMedical` | `pronto-atendimento` (rascunho) |
| `objetos.lampada` | Ideia / energia | `Lightbulb` | — |
| `objetos.ventilador` | Ventilação | `Fan` | — |
| `objetos.luminaria` | Luminária | `LampDesk` | — |
| `objetos.sirene` | Alerta / emergência | `Siren` | — |
| `objetos.tomada` | Energia elétrica | `Plug` | — |
| `objetos.porta` | Entrada | `DoorOpen` | `acesso-entrada` (rascunho) |
| `objetos.janela` | Janela | `AppWindow` | — |
| `objetos.torneira` | Torneira | `Droplets` | `agua-potavel` (rascunho) |
| `objetos.chuveiro` | Chuveiro | `ShowerHead` | `higiene` (rascunho) |
| `objetos.cama` | Cama / leito | `Bed` | — |
| `objetos.sofa` | Sofá | `Sofa` | — |
| `objetos.cadeira` | Cadeira | `Armchair` | — |
| `objetos.geladeira` | Geladeira | `Refrigerator` | — |
| `objetos.vaso-sanitario` | Saneamento | `Toilet` | `saneamento` (rascunho) |
| `objetos.festa` | Festa | `PartyPopper` | — |
| `objetos.fogos` | Celebração | `Sparkles` | — |

### tecnologia (21) · fonte: ICON_COMPONENTS/IMG_6585, IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `tecnologia.chip` | Processador | `Cpu` | — |
| `tecnologia.memoria` | Memória | `MemoryStick` | — |
| `tecnologia.cartao-sd` | Armazenamento | `HardDrive` | — |
| `tecnologia.disco` | Mídia | `Disc3` | — |
| `tecnologia.monitor` | Monitor | `Monitor` | `servicos-digitais` (rascunho) |
| `tecnologia.laptop` | Notebook | `Laptop` | `servicos-digitais` (rascunho) |
| `tecnologia.servidor` | Servidor | `Server` | — |
| `tecnologia.celular` | Celular | `Smartphone` | — |
| `tecnologia.tablet` | Tablet | `Tablet` | — |
| `tecnologia.relogio-inteligente` | Relógio inteligente | `Watch` | — |
| `tecnologia.teclado` | Teclado | `Keyboard` | — |
| `tecnologia.fone` | Fone de ouvido | `Headphones` | — |
| `tecnologia.atendimento` | Atendimento | `Headset` | `atendimento-presencial` (rascunho) |
| `tecnologia.alto-falante` | Alto-falante | `Speaker` | — |
| `tecnologia.tv` | Televisão | `Tv` | — |
| `tecnologia.radio` | Rádio | `Radio` | — |
| `tecnologia.satelite` | Satélite | `Satellite` | `telecomunicacoes` (rascunho) |
| `tecnologia.antena` | Sinal / antena | `RadioTower` | `telecomunicacoes` (rascunho) |
| `tecnologia.wifi` | Conectividade | `Wifi` | `internet` (rascunho) |
| `tecnologia.bateria` | Bateria | `BatteryFull` | — |
| `tecnologia.banco-dados` | Dados | `Database` | — |

### saude (11) · fonte: ICON_COMPONENTS/IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `saude.estetoscopio` | Consulta médica | `Stethoscope` | `pronto-atendimento` (rascunho) |
| `saude.termometro` | Febre | `Thermometer` | `calor` (rascunho) |
| `saude.vacina` | Vacinação | `Syringe` | — |
| `saude.curativo` | Curativo | `Bandage` | — |
| `saude.mascara` | Máscara | `Shield` | — |
| `saude.remedio` | Medicamento | `Pill` | `medicamentos` (rascunho) |
| `saude.laboratorio` | Laboratório | `FlaskConical` | `pesquisa-cientifica` (rascunho) |
| `saude.exames` | Exames | `TestTubes` | `exames-de-imagem` (rascunho) |
| `saude.frasco` | Frasco de remédio | `Pill` | `medicamentos` (rascunho) |
| `saude.coracao` | Cardiologia | `HeartPulse` | `apoio` (rascunho) |
| `saude.pronto-atendimento` | Pronto atendimento | `Hospital` | `pronto-atendimento` (rascunho) |

### tempo (5) · fonte: ICON_COMPONENTS/IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `tempo.ampulheta` | Prazo | `Hourglass` | `prazo` (rascunho) |
| `tempo.relogio` | Horário | `Clock` | — |
| `tempo.despertador` | Lembrete | `AlarmClock` | — |
| `tempo.cronometro` | Cronômetro | `Timer` | — |
| `tempo.medidor` | Indicador / desempenho | `Gauge` | `desempenho` (rascunho) |

### simbolos (46) · fonte: ICON_COMPONENTS/IMG_6587 (Symbols)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `simbolos.coracao` | Favorito | `Heart` | `cuidado-saude-geral` (rascunho) |
| `simbolos.estrela` | Destaque | `Star` | `emblema` (rascunho) |
| `simbolos.paz` | Paz | `Leaf` | `aves-paz` (rascunho) |
| `simbolos.proibido` | Proibido | `Ban` | — |
| `simbolos.internet` | Internet | `Globe` | — |
| `simbolos.informacao` | Informação | `Info` | — |
| `simbolos.reciclagem` | Reciclagem | `Recycle` | — |
| `simbolos.atencao` | Atenção | `TriangleAlert` | — |
| `simbolos.raio` | Energia / rápido | `Zap` | `energia-eletrica` (rascunho) |
| `simbolos.brilho` | Novo | `Sparkles` | — |
| `simbolos.mais` | Adicionar | `Plus` | — |
| `simbolos.menos` | Remover | `Minus` | — |
| `simbolos.asterisco` | Obrigatório | `Asterisk` | — |
| `simbolos.seta-esquerda` | Voltar | `ArrowLeft` | — |
| `simbolos.seta-direita` | Avançar | `ArrowRight` | `seta-direcional` (rascunho) |
| `simbolos.seta-cima` | Subir | `ArrowUp` | — |
| `simbolos.seta-baixo` | Descer | `ArrowDown` | — |
| `simbolos.responder` | Responder | `Reply` | — |
| `simbolos.encaminhar` | Encaminhar | `Forward` | — |
| `simbolos.dividir` | Dividir / ramificar | `Split` | — |
| `simbolos.mesclar` | Mesclar | `Merge` | `acesso-convergencia` (rascunho) |
| `simbolos.play` | Reproduzir | `Play` | — |
| `simbolos.gravar` | Gravar | `CircleDot` | `circulo` (rascunho) |
| `simbolos.nota-musical` | Áudio | `Music` | — |
| `simbolos.aleatorio` | Aleatório | `Shuffle` | — |
| `simbolos.infinito` | Contínuo | `Infinity` | — |
| `simbolos.direcao` | Direção | `Navigation` | — |
| `simbolos.verificado` | Verificado | `BadgeCheck` | `aprovacao` (rascunho) |
| `simbolos.checklist` | Checklist | `ListChecks` | — |
| `simbolos.check` | Confirmar | `Check` | `aprovacao` (rascunho) |
| `simbolos.x` | Fechar | `X` | — |
| `simbolos.duvida` | Ajuda | `CircleHelp` | — |
| `simbolos.exclamacao` | Importante | `CircleAlert` | — |
| `simbolos.comentario` | Comentário | `MessageSquare` | `comunicacao` (rascunho) |
| `simbolos.conversa` | Conversa | `MessagesSquare` | `consulta-publica` (rascunho) |
| `simbolos.citacao` | Citação | `Quote` | `ouvidoria` (rascunho) |
| `simbolos.grade` | Grade | `LayoutGrid` | — |
| `simbolos.rede` | Rede / conexões | `Network` | `simbolo-de-linhas` (rascunho) |
| `simbolos.rota` | Fluxo / caminho | `Route` | — |
| `simbolos.ajustes` | Filtros | `SlidersHorizontal` | — |
| `simbolos.cubo` | 3D / modelo | `Box` | — |
| `simbolos.porcentagem` | Porcentagem | `Percent` | — |
| `simbolos.funcao` | Fórmula | `Sigma` | — |
| `simbolos.lista` | Lista | `List` | — |
| `simbolos.raiz` | Matemática | `Radical` | — |
| `simbolos.onda` | Sinal | `AudioWaveform` | — |

### dados (6) · fonte: ICON_COMPONENTS/IMG_6587 (Symbols)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `dados.grafico-linha` | Tendência | `ChartLine` | — |
| `dados.grafico-pizza` | Proporção | `ChartPie` | `orcamento` (rascunho) |
| `dados.grafico-barras` | Comparação | `ChartColumn` | `estatisticas` (rascunho) |
| `dados.tabela` | Tabela | `Table` | `pagamento-beneficio` (rascunho) |
| `dados.indicador` | Indicador | `Activity` | `indicadores` (rascunho) |
| `dados.painel` | Painel | `LayoutDashboard` | `indicadores` (rascunho) |

### status (6) · fonte: interface ORGANON

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `status.sucesso` | Sucesso | `CircleCheck` | `aprovacao` (rascunho) |
| `status.erro` | Erro | `CircleX` | — |
| `status.alerta` | Alerta | `TriangleAlert` | — |
| `status.info` | Informação | `Info` | — |
| `status.pendente` | Pendente | `Clock` | `prazo` (rascunho) |
| `status.bloqueado` | Bloqueado | `Lock` | — |

### governo (16) · fonte: ICONS (kit de 200, categorias de política pública)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `governo.executivo` | Poder Executivo | `Landmark` | `poder-executivo` (rascunho) |
| `governo.legislativo` | Poder Legislativo | `Landmark` | `poder-legislativo` (rascunho) |
| `governo.judiciario` | Justiça | `Scale` | `justica` (rascunho) |
| `governo.tribunal` | Tribunal | `Gavel` | `tribunal-banco` (rascunho) |
| `governo.ouvidoria` | Ouvidoria | `MessageSquareWarning` | `ouvidoria` (rascunho) |
| `governo.voto` | Voto | `Vote` | `voto` (rascunho) |
| `governo.participacao` | Participação social | `MessagesSquare` | `dialogo-participacao` (rascunho) |
| `governo.consulta-publica` | Consulta pública | `MessageSquareText` | `consulta-publica` (rascunho) |
| `governo.parceria` | Parceria | `Handshake` | `parceria` (rascunho) |
| `governo.servidor` | Servidor público | `UserRound` | `servidor-publico` (rascunho) |
| `governo.forcas-armadas` | Forças Armadas | `Shield` | `forcas-armadas` (rascunho) |
| `governo.defesa-civil` | Defesa Civil | `Siren` | `incendio-defesa-civil` (rascunho) |
| `governo.sistema-prisional` | Sistema prisional | `Grid3x3` | `sistema-prisional` (rascunho) |
| `governo.relacoes-exteriores` | Relações exteriores | `Globe` | `relacoes-exteriores` (rascunho) |
| `governo.unidade-federativa` | Estado / UF | `Map` | `unidade-federativa` (rascunho) |
| `governo.patrimonio` | Patrimônio histórico | `Church` | `patrimonio-historico` (rascunho) |

### politicas (31) · fonte: ICONS (kit de 200, categorias de política pública)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `politicas.habitacao` | Habitação | `House` | `moradia` (rascunho) |
| `politicas.saude` | Saúde | `HeartPulse` | `cuidado-saude-geral` (rascunho) |
| `politicas.saude-mental` | Saúde mental | `Brain` | `saude-mental-cuidado` (rascunho) |
| `politicas.saude-materna` | Saúde materno-infantil | `Baby` | `saude-materna-e-infantil` (rascunho) |
| `politicas.educacao` | Educação | `GraduationCap` | `escola-universidade-publica` (rascunho) |
| `politicas.assistencia-social` | Assistência social | `HandHeart` | `ajuda` (rascunho) |
| `politicas.beneficio` | Benefício social | `HandCoins` | `beneficio-financeiro` (rascunho) |
| `politicas.renda` | Renda / poupança | `PiggyBank` | `poupanca` (rascunho) |
| `politicas.trabalho` | Trabalho e emprego | `Briefcase` | `emprego` (rascunho) |
| `politicas.agricultura` | Agricultura | `Wheat` | `lavoura-campo` (rascunho) |
| `politicas.agricultura-familiar` | Agricultura familiar | `Tractor` | `trabalhador-rural` (rascunho) |
| `politicas.pecuaria` | Pecuária | `Beef` | `pecuaria` (rascunho) |
| `politicas.meio-ambiente` | Meio ambiente | `Leaf` | `florestas` (rascunho) |
| `politicas.semiarido` | Semiárido | `Sun` | `clima-arido-semiarido` (rascunho) |
| `politicas.oceano` | Oceano e costa | `Waves` | `biodiversidade-marinha` (rascunho) |
| `politicas.energia` | Energia | `Zap` | `energia-eletrica` (rascunho) |
| `politicas.energia-solar` | Energia solar | `SunMedium` | `energia-solar` (rascunho) |
| `politicas.petroleo-gas` | Petróleo e gás | `Fuel` | `petroleo-e-gas` (rascunho) |
| `politicas.agua` | Água | `Droplet` | `agua` (rascunho) |
| `politicas.saneamento` | Saneamento | `Droplets` | `saneamento` (rascunho) |
| `politicas.mobilidade` | Mobilidade urbana | `BusFront` | `transporte-publico-urbano` (rascunho) |
| `politicas.urbanismo` | Urbanismo | `Building2` | `cidade-urbanismo` (rascunho) |
| `politicas.ciencia` | Ciência e tecnologia | `Microscope` | `pesquisa-cientifica` (rascunho) |
| `politicas.governo-digital` | Governo digital | `MonitorSmartphone` | `servicos-digitais` (rascunho) |
| `politicas.cultura` | Cultura | `Theater` | `patrimonio-historico` (rascunho) |
| `politicas.esporte` | Esporte | `Trophy` | `esporte` (rascunho) |
| `politicas.orcamento` | Orçamento | `ChartPie` | `orcamento` (rascunho) |
| `politicas.transparencia` | Transparência e dados | `ChartColumn` | `estatisticas` (rascunho) |
| `politicas.diversidade` | Diversidade | `Users` | `comunidade-diversa` (rascunho) |
| `politicas.infancia` | Infância | `Baby` | `familia-protecao-da-infancia` (rascunho) |
| `politicas.bem-estar-animal` | Bem-estar animal | `PawPrint` | `cao-de-assistencia` (rascunho) |

## Fallback por categoria do kit (31)

| Categoria | Lucide |
|---|---|
| agropecuária | `Tractor` |
| alimentação | `Utensils` |
| animais | `PawPrint` |
| assistência social | `HandHeart` |
| ciência e tecnologia | `Microscope` |
| comunicação | `Megaphone` |
| cultura e religião | `Church` |
| dados e indicadores | `ChartColumn` |
| defesa e segurança | `Shield` |
| desastres e emergências | `Siren` |
| economia e finanças | `Coins` |
| educação | `GraduationCap` |
| energia e clima | `Zap` |
| forma abstrata | `Shapes` |
| habitação | `House` |
| instituições e governo | `Landmark` |
| interface | `LayoutGrid` |
| justiça | `Scale` |
| lazer, esporte e cultura | `Volleyball` |
| meio ambiente | `Leaf` |
| mobilidade e sinalização | `Signpost` |
| participação cívica | `Vote` |
| pessoas e comunidade | `Users` |
| relações internacionais | `Globe` |
| saúde | `HeartPulse` |
| serviços e atendimento | `Headset` |
| tecnologia e conectividade | `Wifi` |
| território | `Map` |
| trabalho e indústria | `Factory` |
| transporte | `BusFront` |
| água e saneamento | `Droplets` |
