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

## Inventário (357 chaves, 17 grupos)

### pessoas (21) · fonte: ICON_COMPONENTS/IMG_6578 (People)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `pessoas.pessoa` | Pessoa | `User` | `usuario` (aprovado) |
| `pessoas.grupo` | Grupo de pessoas | `Users` | `familia-cuidado` (aprovado) |
| `pessoas.perfil` | Perfil | `CircleUser` | `usuario` (aprovado) |
| `pessoas.homem` | Homem | `PersonStanding` | `cidadao` (aprovado) |
| `pessoas.mulher` | Mulher | `PersonStanding` | `mulher` (aprovado) |
| `pessoas.gestante` | Gestante | `Baby` | `gestacao` (aprovado) |
| `pessoas.familia` | Família | `Users` | `familia-cuidado` (aprovado) |
| `pessoas.crianca` | Criança | `Baby` | `infancia` (aprovado) |
| `pessoas.acessibilidade` | Acessibilidade | `Accessibility` | — |
| `pessoas.rosto` | Rosto / bem-estar | `Smile` | — |
| `pessoas.mente` | Mente / cognição | `Brain` | `saude-mental-neurologia` (aprovado) |
| `pessoas.saude-mental` | Saúde mental | `BrainCircuit` | `saude-mental-cuidado` (aprovado) |
| `pessoas.visao` | Visão | `Eye` | — |
| `pessoas.audicao` | Audição | `Ear` | — |
| `pessoas.respiracao` | Respiração / pulmões | `Wind` | `saude-respiratoria` (aprovado) |
| `pessoas.mao` | Mão / pare | `Hand` | `ajuda` (aprovado) |
| `pessoas.aprovar` | Aprovar / curtir | `ThumbsUp` | `aprovacao` (aprovado) |
| `pessoas.reprovar` | Reprovar | `ThumbsDown` | — |
| `pessoas.tocar` | Tocar / interação | `Pointer` | — |
| `pessoas.acenar` | Acenar / saudação | `Hand` | `voto` (aprovado) |
| `pessoas.apoio` | Apoio / cuidado | `HandHeart` | `apoio` (aprovado) |

### natureza (19) · fonte: ICON_COMPONENTS/IMG_6579 (Animals & Nature)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `natureza.coelho` | Coelho | `Rabbit` | — |
| `natureza.tartaruga` | Tartaruga | `Turtle` | `biodiversidade-marinha` (aprovado) |
| `natureza.cachorro` | Cachorro | `Dog` | `animais-domesticos-caes` (aprovado) |
| `natureza.gato` | Gato | `Cat` | `animais-domesticos-gatos` (rascunho) |
| `natureza.passaro` | Pássaro | `Bird` | `aves-fauna-silvestre` (aprovado) |
| `natureza.inseto` | Inseto | `Bug` | — |
| `natureza.peixe` | Peixe | `Fish` | `pesca` (aprovado) |
| `natureza.pata` | Animal / pet | `PawPrint` | `animais-domesticos-gatos` (rascunho) |
| `natureza.folha` | Folha | `Leaf` | `vegetacao` (aprovado) |
| `natureza.planeta` | Planeta / global | `Earth` | `relacoes-exteriores` (aprovado) |
| `natureza.arvore` | Árvore | `TreeDeciduous` | `arvore` (aprovado) |
| `natureza.floresta` | Floresta | `Trees` | `florestas` (aprovado) |
| `natureza.flor` | Flor | `Flower` | — |
| `natureza.broto` | Broto / plantio | `Sprout` | `lavoura-campo-2` (aprovado) |
| `natureza.montanha` | Montanha | `Mountain` | `montanhas` (aprovado) |
| `natureza.agua` | Água | `Droplet` | `agua-potavel` (aprovado) |
| `natureza.ondas` | Ondas / mar | `Waves` | `oceano` (aprovado) |
| `natureza.fogo` | Fogo / queimada | `Flame` | `incendio-erupcao` (aprovado) |
| `natureza.atomo` | Ciência / átomo | `Atom` | — |

### clima (15) · fonte: ICON_COMPONENTS/IMG_6579 (Animals & Nature)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `clima.sol` | Sol | `Sun` | `sol` (aprovado) |
| `clima.nascer-do-sol` | Nascer do sol | `Sunrise` | `sol-nascente` (aprovado) |
| `clima.por-do-sol` | Pôr do sol | `Sunset` | `oceano` (aprovado) |
| `clima.lua` | Lua / noite | `Moon` | — |
| `clima.estrelas` | Brilho | `Sparkles` | — |
| `clima.nuvem` | Nublado | `Cloud` | `clima` (aprovado) |
| `clima.chuva` | Chuva | `CloudRain` | — |
| `clima.neve` | Neve | `CloudSnow` | — |
| `clima.tempestade` | Tempestade | `CloudLightning` | — |
| `clima.parcialmente-nublado` | Parcialmente nublado | `CloudSun` | `clima` (aprovado) |
| `clima.vento` | Vento | `Wind` | — |
| `clima.frio` | Frio | `Snowflake` | `frio` (aprovado) |
| `clima.tornado` | Tornado | `Tornado` | — |
| `clima.temperatura` | Temperatura | `Thermometer` | `calor` (aprovado) |
| `clima.arco-iris` | Arco-íris | `Rainbow` | — |

### alimentacao (13) · fonte: ICON_COMPONENTS/IMG_6580 (Food & Drinks)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `alimentacao.refeicao` | Refeição | `Utensils` | `alimentacao` (aprovado) |
| `alimentacao.colher` | Colher | `Utensils` | — |
| `alimentacao.cafe` | Café | `Coffee` | — |
| `alimentacao.bebida-quente` | Bebida quente | `CupSoda` | — |
| `alimentacao.caneca` | Caneca | `Coffee` | — |
| `alimentacao.lanche` | Lanche / merenda | `Sandwich` | — |
| `alimentacao.vinho` | Vinho | `Wine` | — |
| `alimentacao.leite` | Leite | `Milk` | `pecuaria-leiteira` (aprovado) |
| `alimentacao.fruta` | Fruta | `Apple` | `alimentacao` (aprovado) |
| `alimentacao.legume` | Legume | `Carrot` | `hortifruti` (aprovado) |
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
| `atividade.musica` | Música | `Music` | `musica` (aprovado) |
| `atividade.esporte-adaptado` | Esporte adaptado | `Accessibility` | — |
| `atividade.trofeu` | Competição | `Trophy` | `esporte` (aprovado) |
| `atividade.yoga` | Yoga / meditação | `Flower2` | — |
| `atividade.pesca` | Pesca | `Fish` | `pesca` (aprovado) |
| `atividade.vela` | Vela / náutica | `Sailboat` | `nautica` (aprovado) |

### transporte (24) · fonte: ICON_COMPONENTS/IMG_6583 (Travel & Places)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `transporte.aviao` | Avião | `Plane` | `aviacao` (aprovado) |
| `transporte.passagem` | Passagem | `Ticket` | — |
| `transporte.viagem` | Viagem | `Luggage` | — |
| `transporte.carro` | Carro | `Car` | `transporte-individual` (aprovado) |
| `transporte.carro-eletrico` | Carro elétrico | `Zap` | — |
| `transporte.volante` | Direção | `CarFront` | `transporte-rodoviario` (aprovado) |
| `transporte.estrada` | Estrada | `Route` | `rodovias` (aprovado) |
| `transporte.desvio` | Desvio | `Signpost` | — |
| `transporte.combustivel` | Combustível | `Fuel` | — |
| `transporte.recarga` | Recarga elétrica | `PlugZap` | — |
| `transporte.caminhao` | Caminhão | `Truck` | `logistica` (aprovado) |
| `transporte.onibus` | Ônibus | `BusFront` | `transporte-coletivo` (aprovado) |
| `transporte.trem` | Trem / metrô | `TrainFront` | `transporte-ferroviario` (aprovado) |
| `transporte.bonde` | Bonde / VLT | `TramFront` | `transporte-publico-urbano` (aprovado) |
| `transporte.barco` | Barco | `Ship` | `transporte-maritimo` (aprovado) |
| `transporte.veleiro` | Veleiro | `Sailboat` | `nautica` (aprovado) |
| `transporte.capacete` | Capacete | `HardHat` | — |
| `transporte.patinete` | Patinete | `Bike` | — |
| `transporte.bicicleta` | Bicicleta | `Bike` | — |
| `transporte.moto` | Moto | `Bike` | — |
| `transporte.carrinho-bebe` | Carrinho de bebê | `Baby` | — |
| `transporte.cadeira-rodas` | Cadeira de rodas | `Accessibility` | — |
| `transporte.foguete` | Foguete / lançamento | `Rocket` | `ciencia-e-tecnologia` (aprovado) |
| `transporte.ambulancia` | Ambulância | `Ambulance` | — |

### lugares (12) · fonte: ICON_COMPONENTS/IMG_6583 (Travel & Places)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `lugares.mapa` | Mapa | `Map` | `mapa-nacional` (aprovado) |
| `lugares.local` | Localização | `MapPin` | `localizacao` (aprovado) |
| `lugares.casa` | Casa / moradia | `House` | `casa` (aprovado) |
| `lugares.bairro` | Bairro / cidade | `Building2` | `bairro-cidade` (aprovado) |
| `lugares.loja` | Loja / comércio | `Store` | — |
| `lugares.predio` | Prédio | `Building` | `predio-residencial` (aprovado) |
| `lugares.escola` | Escola | `School` | `escola-estudante` (aprovado) |
| `lugares.hospital` | Hospital | `Hospital` | `pronto-atendimento` (aprovado) |
| `lugares.orgao-publico` | Órgão público | `Landmark` | `sede-de-governo` (aprovado) |
| `lugares.fabrica` | Fábrica / indústria | `Factory` | `industria` (aprovado) |
| `lugares.fazenda` | Fazenda | `Tractor` | `casa-celeiro` (aprovado) |
| `lugares.acampamento` | Abrigo temporário | `Tent` | `abrigo` (aprovado) |

### objetos (82) · fonte: ICON_COMPONENTS/IMG_6584, IMG_6585, IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `objetos.lapis` | Editar | `Pencil` | `escrita` (aprovado) |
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
| `objetos.busca` | Buscar | `Search` | `busca` (aprovado) |
| `objetos.microfone` | Microfone | `Mic` | — |
| `objetos.enviar` | Enviar | `Send` | `envio` (rascunho) |
| `objetos.caixa-entrada` | Caixa de entrada | `Inbox` | — |
| `objetos.arquivo-morto` | Arquivar | `Archive` | `documentos-arquivo` (aprovado) |
| `objetos.documento` | Documento | `File` | `documentos-telas` (aprovado) |
| `objetos.prancheta` | Formulário | `Clipboard` | `formulario` (aprovado) |
| `objetos.recibo` | Recibo | `Receipt` | — |
| `objetos.calendario` | Calendário | `Calendar` | — |
| `objetos.livro` | Livro / leitura | `BookOpen` | `leitura` (aprovado) |
| `objetos.biblioteca` | Biblioteca | `Library` | `biblioteca` (aprovado) |
| `objetos.jornal` | Notícia | `Newspaper` | — |
| `objetos.formatura` | Ensino superior | `GraduationCap` | `escola-estudante` (aprovado) |
| `objetos.compasso` | Projeto técnico | `DraftingCompass` | `planejamento-tecnico` (aprovado) |
| `objetos.globo` | Globo / geografia | `Globe` | `relacoes-exteriores` (aprovado) |
| `objetos.cracha` | Identificação | `IdCard` | — |
| `objetos.imagem` | Imagem | `Image` | — |
| `objetos.premio` | Prêmio | `Award` | `premio` (aprovado) |
| `objetos.trofeu` | Troféu | `Trophy` | `esporte` (aprovado) |
| `objetos.medalha` | Medalha | `Medal` | — |
| `objetos.extintor` | Extintor | `FireExtinguisher` | — |
| `objetos.guarda-chuva` | Proteção | `Umbrella` | — |
| `objetos.megafone` | Anúncio | `Megaphone` | `campanha` (aprovado) |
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
| `objetos.cartao` | Cartão / pagamento | `CreditCard` | `pagamento-cartao` (aprovado) |
| `objetos.carteira` | Carteira | `Wallet` | `pagamento-cartao` (aprovado) |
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
| `objetos.mochila` | Mochila | `Backpack` | `escola-estudante` (aprovado) |
| `objetos.maleta` | Trabalho | `Briefcase` | `emprego` (aprovado) |
| `objetos.kit-medico` | Primeiros socorros | `BriefcaseMedical` | `pronto-atendimento` (aprovado) |
| `objetos.lampada` | Ideia / energia | `Lightbulb` | — |
| `objetos.ventilador` | Ventilação | `Fan` | — |
| `objetos.luminaria` | Luminária | `LampDesk` | — |
| `objetos.sirene` | Alerta / emergência | `Siren` | — |
| `objetos.tomada` | Energia elétrica | `Plug` | — |
| `objetos.porta` | Entrada | `DoorOpen` | `acesso-entrada` (aprovado) |
| `objetos.janela` | Janela | `AppWindow` | — |
| `objetos.torneira` | Torneira | `Droplets` | `agua-potavel` (aprovado) |
| `objetos.chuveiro` | Chuveiro | `ShowerHead` | `higiene` (aprovado) |
| `objetos.cama` | Cama / leito | `Bed` | — |
| `objetos.sofa` | Sofá | `Sofa` | — |
| `objetos.cadeira` | Cadeira | `Armchair` | — |
| `objetos.geladeira` | Geladeira | `Refrigerator` | — |
| `objetos.vaso-sanitario` | Saneamento | `Toilet` | `saneamento` (aprovado) |
| `objetos.festa` | Festa | `PartyPopper` | — |
| `objetos.fogos` | Celebração | `Sparkles` | — |

### tecnologia (21) · fonte: ICON_COMPONENTS/IMG_6585, IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `tecnologia.chip` | Processador | `Cpu` | — |
| `tecnologia.memoria` | Memória | `MemoryStick` | — |
| `tecnologia.cartao-sd` | Armazenamento | `HardDrive` | — |
| `tecnologia.disco` | Mídia | `Disc3` | — |
| `tecnologia.monitor` | Monitor | `Monitor` | `servicos-digitais` (aprovado) |
| `tecnologia.laptop` | Notebook | `Laptop` | `servicos-digitais` (aprovado) |
| `tecnologia.servidor` | Servidor | `Server` | — |
| `tecnologia.celular` | Celular | `Smartphone` | — |
| `tecnologia.tablet` | Tablet | `Tablet` | — |
| `tecnologia.relogio-inteligente` | Relógio inteligente | `Watch` | — |
| `tecnologia.teclado` | Teclado | `Keyboard` | — |
| `tecnologia.fone` | Fone de ouvido | `Headphones` | — |
| `tecnologia.atendimento` | Atendimento | `Headset` | `atendimento-presencial` (aprovado) |
| `tecnologia.alto-falante` | Alto-falante | `Speaker` | — |
| `tecnologia.tv` | Televisão | `Tv` | — |
| `tecnologia.radio` | Rádio | `Radio` | — |
| `tecnologia.satelite` | Satélite | `Satellite` | `telecomunicacoes` (rascunho) |
| `tecnologia.antena` | Sinal / antena | `RadioTower` | `telecomunicacoes` (rascunho) |
| `tecnologia.wifi` | Conectividade | `Wifi` | `internet` (aprovado) |
| `tecnologia.bateria` | Bateria | `BatteryFull` | — |
| `tecnologia.banco-dados` | Dados | `Database` | — |

### saude (11) · fonte: ICON_COMPONENTS/IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `saude.estetoscopio` | Consulta médica | `Stethoscope` | `pronto-atendimento` (aprovado) |
| `saude.termometro` | Febre | `Thermometer` | `calor` (aprovado) |
| `saude.vacina` | Vacinação | `Syringe` | — |
| `saude.curativo` | Curativo | `Bandage` | — |
| `saude.mascara` | Máscara | `Shield` | — |
| `saude.remedio` | Medicamento | `Pill` | `medicamentos` (aprovado) |
| `saude.laboratorio` | Laboratório | `FlaskConical` | `pesquisa-cientifica` (aprovado) |
| `saude.exames` | Exames | `TestTubes` | `exames-de-imagem` (aprovado) |
| `saude.frasco` | Frasco de remédio | `Pill` | `medicamentos` (aprovado) |
| `saude.coracao` | Cardiologia | `HeartPulse` | `apoio` (aprovado) |
| `saude.pronto-atendimento` | Pronto atendimento | `Hospital` | `pronto-atendimento` (aprovado) |

### tempo (5) · fonte: ICON_COMPONENTS/IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `tempo.ampulheta` | Prazo | `Hourglass` | `prazo` (aprovado) |
| `tempo.relogio` | Horário | `Clock` | — |
| `tempo.despertador` | Lembrete | `AlarmClock` | — |
| `tempo.cronometro` | Cronômetro | `Timer` | — |
| `tempo.medidor` | Indicador / desempenho | `Gauge` | `desempenho` (aprovado) |

### simbolos (46) · fonte: ICON_COMPONENTS/IMG_6587 (Symbols)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `simbolos.coracao` | Favorito | `Heart` | `cuidado-saude-geral` (aprovado) |
| `simbolos.estrela` | Destaque | `Star` | `emblema` (aprovado) |
| `simbolos.paz` | Paz | `Leaf` | `aves-paz` (aprovado) |
| `simbolos.proibido` | Proibido | `Ban` | — |
| `simbolos.internet` | Internet | `Globe` | — |
| `simbolos.informacao` | Informação | `Info` | — |
| `simbolos.reciclagem` | Reciclagem | `Recycle` | — |
| `simbolos.atencao` | Atenção | `TriangleAlert` | — |
| `simbolos.raio` | Energia / rápido | `Zap` | `energia-eletrica` (aprovado) |
| `simbolos.brilho` | Novo | `Sparkles` | — |
| `simbolos.mais` | Adicionar | `Plus` | — |
| `simbolos.menos` | Remover | `Minus` | — |
| `simbolos.asterisco` | Obrigatório | `Asterisk` | — |
| `simbolos.seta-esquerda` | Voltar | `ArrowLeft` | — |
| `simbolos.seta-direita` | Avançar | `ArrowRight` | `seta-direcional` (aprovado) |
| `simbolos.seta-cima` | Subir | `ArrowUp` | — |
| `simbolos.seta-baixo` | Descer | `ArrowDown` | — |
| `simbolos.responder` | Responder | `Reply` | — |
| `simbolos.encaminhar` | Encaminhar | `Forward` | — |
| `simbolos.dividir` | Dividir / ramificar | `Split` | — |
| `simbolos.mesclar` | Mesclar | `Merge` | `acesso-convergencia` (aprovado) |
| `simbolos.play` | Reproduzir | `Play` | — |
| `simbolos.gravar` | Gravar | `CircleDot` | `circulo` (aprovado) |
| `simbolos.nota-musical` | Áudio | `Music` | — |
| `simbolos.aleatorio` | Aleatório | `Shuffle` | — |
| `simbolos.infinito` | Contínuo | `Infinity` | — |
| `simbolos.direcao` | Direção | `Navigation` | — |
| `simbolos.verificado` | Verificado | `BadgeCheck` | `aprovacao` (aprovado) |
| `simbolos.checklist` | Checklist | `ListChecks` | — |
| `simbolos.check` | Confirmar | `Check` | `aprovacao` (aprovado) |
| `simbolos.x` | Fechar | `X` | — |
| `simbolos.duvida` | Ajuda | `CircleHelp` | — |
| `simbolos.exclamacao` | Importante | `CircleAlert` | — |
| `simbolos.comentario` | Comentário | `MessageSquare` | `comunicacao` (aprovado) |
| `simbolos.conversa` | Conversa | `MessagesSquare` | `consulta-publica` (aprovado) |
| `simbolos.citacao` | Citação | `Quote` | `ouvidoria` (aprovado) |
| `simbolos.grade` | Grade | `LayoutGrid` | — |
| `simbolos.rede` | Rede / conexões | `Network` | `simbolo-de-linhas` (aprovado) |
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
| `dados.grafico-pizza` | Proporção | `ChartPie` | `orcamento` (aprovado) |
| `dados.grafico-barras` | Comparação | `ChartColumn` | `estatisticas` (aprovado) |
| `dados.tabela` | Tabela | `Table` | `pagamento-beneficio` (aprovado) |
| `dados.indicador` | Indicador | `Activity` | `indicadores` (aprovado) |
| `dados.painel` | Painel | `LayoutDashboard` | `indicadores` (aprovado) |

### status (6) · fonte: interface ORGANON

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `status.sucesso` | Sucesso | `CircleCheck` | `aprovacao` (aprovado) |
| `status.erro` | Erro | `CircleX` | — |
| `status.alerta` | Alerta | `TriangleAlert` | — |
| `status.info` | Informação | `Info` | — |
| `status.pendente` | Pendente | `Clock` | `prazo` (aprovado) |
| `status.bloqueado` | Bloqueado | `Lock` | — |

### governo (16) · fonte: ICONS (kit de 200, categorias de política pública)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `governo.executivo` | Poder Executivo | `Landmark` | `poder-executivo` (aprovado) |
| `governo.legislativo` | Poder Legislativo | `Landmark` | `poder-legislativo` (aprovado) |
| `governo.judiciario` | Justiça | `Scale` | `justica` (aprovado) |
| `governo.tribunal` | Tribunal | `Gavel` | `tribunal-banco` (aprovado) |
| `governo.ouvidoria` | Ouvidoria | `MessageSquareWarning` | `ouvidoria` (aprovado) |
| `governo.voto` | Voto | `Vote` | `voto` (aprovado) |
| `governo.participacao` | Participação social | `MessagesSquare` | `dialogo-participacao` (aprovado) |
| `governo.consulta-publica` | Consulta pública | `MessageSquareText` | `consulta-publica` (aprovado) |
| `governo.parceria` | Parceria | `Handshake` | `parceria` (aprovado) |
| `governo.servidor` | Servidor público | `UserRound` | `servidor-publico` (aprovado) |
| `governo.forcas-armadas` | Forças Armadas | `Shield` | `forcas-armadas` (aprovado) |
| `governo.defesa-civil` | Defesa Civil | `Siren` | `incendio-defesa-civil` (aprovado) |
| `governo.sistema-prisional` | Sistema prisional | `Grid3x3` | `sistema-prisional` (aprovado) |
| `governo.relacoes-exteriores` | Relações exteriores | `Globe` | `relacoes-exteriores` (aprovado) |
| `governo.unidade-federativa` | Estado / UF | `Map` | `unidade-federativa` (aprovado) |
| `governo.patrimonio` | Patrimônio histórico | `Church` | `patrimonio-historico` (aprovado) |

### politicas (31) · fonte: ICONS (kit de 200, categorias de política pública)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `politicas.habitacao` | Habitação | `House` | `moradia` (aprovado) |
| `politicas.saude` | Saúde | `HeartPulse` | `cuidado-saude-geral` (aprovado) |
| `politicas.saude-mental` | Saúde mental | `Brain` | `saude-mental-cuidado` (aprovado) |
| `politicas.saude-materna` | Saúde materno-infantil | `Baby` | `saude-materna-e-infantil` (aprovado) |
| `politicas.educacao` | Educação | `GraduationCap` | `escola-universidade-publica` (aprovado) |
| `politicas.assistencia-social` | Assistência social | `HandHeart` | `ajuda` (aprovado) |
| `politicas.beneficio` | Benefício social | `HandCoins` | `beneficio-financeiro` (aprovado) |
| `politicas.renda` | Renda / poupança | `PiggyBank` | `poupanca` (aprovado) |
| `politicas.trabalho` | Trabalho e emprego | `Briefcase` | `emprego` (aprovado) |
| `politicas.agricultura` | Agricultura | `Wheat` | `lavoura-campo` (aprovado) |
| `politicas.agricultura-familiar` | Agricultura familiar | `Tractor` | `trabalhador-rural` (aprovado) |
| `politicas.pecuaria` | Pecuária | `Beef` | `pecuaria` (aprovado) |
| `politicas.meio-ambiente` | Meio ambiente | `Leaf` | `florestas` (aprovado) |
| `politicas.semiarido` | Semiárido | `Sun` | `clima-arido-semiarido` (aprovado) |
| `politicas.oceano` | Oceano e costa | `Waves` | `biodiversidade-marinha` (aprovado) |
| `politicas.energia` | Energia | `Zap` | `energia-eletrica` (aprovado) |
| `politicas.energia-solar` | Energia solar | `SunMedium` | `energia-solar` (aprovado) |
| `politicas.petroleo-gas` | Petróleo e gás | `Fuel` | `petroleo-e-gas` (aprovado) |
| `politicas.agua` | Água | `Droplet` | `agua` (aprovado) |
| `politicas.saneamento` | Saneamento | `Droplets` | `saneamento` (aprovado) |
| `politicas.mobilidade` | Mobilidade urbana | `BusFront` | `transporte-publico-urbano` (aprovado) |
| `politicas.urbanismo` | Urbanismo | `Building2` | `cidade-urbanismo` (aprovado) |
| `politicas.ciencia` | Ciência e tecnologia | `Microscope` | `pesquisa-cientifica` (aprovado) |
| `politicas.governo-digital` | Governo digital | `MonitorSmartphone` | `servicos-digitais` (aprovado) |
| `politicas.cultura` | Cultura | `Theater` | `patrimonio-historico` (aprovado) |
| `politicas.esporte` | Esporte | `Trophy` | `esporte` (aprovado) |
| `politicas.orcamento` | Orçamento | `ChartPie` | `orcamento` (aprovado) |
| `politicas.transparencia` | Transparência e dados | `ChartColumn` | `estatisticas` (aprovado) |
| `politicas.diversidade` | Diversidade | `Users` | `comunidade-diversa` (aprovado) |
| `politicas.infancia` | Infância | `Baby` | `familia-protecao-da-infancia` (aprovado) |
| `politicas.bem-estar-animal` | Bem-estar animal | `PawPrint` | `cao-de-assistencia` (aprovado) |

### navegacao (14) · fonte: Shell ORGANON (auditoria 2026-12-22: tab bar e menu da conta, Apple HIG)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `navegacao.hub` | Hub | `LayoutGrid` | — |
| `navegacao.polis` | POLIS | `Landmark` | — |
| `navegacao.projetos` | Projetos | `FolderKanban` | — |
| `navegacao.abap` | ABAP | `Bot` | — |
| `navegacao.apresentacao` | Apresentação | `Presentation` | — |
| `navegacao.administracao` | Administração | `Settings` | — |
| `navegacao.design-system` | Design System | `Palette` | — |
| `navegacao.mais` | Mais | `Ellipsis` | — |
| `navegacao.conta` | Conta | `CircleUser` | — |
| `navegacao.entrar` | Entrar | `LogIn` | — |
| `navegacao.sair` | Sair | `LogOut` | — |
| `navegacao.tema-sistema` | Tema do sistema | `SunMoon` | — |
| `navegacao.tema-claro` | Tema claro | `Sun` | — |
| `navegacao.tema-escuro` | Tema escuro | `Moon` | — |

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
