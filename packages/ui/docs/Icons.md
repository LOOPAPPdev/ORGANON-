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

## Inventário (296 chaves, 14 grupos)

### pessoas (21) · fonte: ICON_COMPONENTS/IMG_6578 (People)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `pessoas.pessoa` | Pessoa | `User` | — |
| `pessoas.grupo` | Grupo de pessoas | `Users` | `familia-cuidado` (rascunho) |
| `pessoas.perfil` | Perfil | `CircleUser` | — |
| `pessoas.homem` | Homem | `PersonStanding` | — |
| `pessoas.mulher` | Mulher | `PersonStanding` | — |
| `pessoas.gestante` | Gestante | `Baby` | — |
| `pessoas.familia` | Família | `Users` | `familia-cuidado` (rascunho) |
| `pessoas.crianca` | Criança | `Baby` | — |
| `pessoas.acessibilidade` | Acessibilidade | `Accessibility` | — |
| `pessoas.rosto` | Rosto / bem-estar | `Smile` | — |
| `pessoas.mente` | Mente / cognição | `Brain` | — |
| `pessoas.saude-mental` | Saúde mental | `BrainCircuit` | — |
| `pessoas.visao` | Visão | `Eye` | — |
| `pessoas.audicao` | Audição | `Ear` | — |
| `pessoas.respiracao` | Respiração / pulmões | `Wind` | — |
| `pessoas.mao` | Mão / pare | `Hand` | — |
| `pessoas.aprovar` | Aprovar / curtir | `ThumbsUp` | — |
| `pessoas.reprovar` | Reprovar | `ThumbsDown` | — |
| `pessoas.tocar` | Tocar / interação | `Pointer` | — |
| `pessoas.acenar` | Acenar / saudação | `Hand` | — |
| `pessoas.apoio` | Apoio / cuidado | `HandHeart` | `apoio` (rascunho) |

### natureza (19) · fonte: ICON_COMPONENTS/IMG_6579 (Animals & Nature)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `natureza.coelho` | Coelho | `Rabbit` | — |
| `natureza.tartaruga` | Tartaruga | `Turtle` | — |
| `natureza.cachorro` | Cachorro | `Dog` | — |
| `natureza.gato` | Gato | `Cat` | `animais-domesticos-gatos` (rascunho) |
| `natureza.passaro` | Pássaro | `Bird` | — |
| `natureza.inseto` | Inseto | `Bug` | — |
| `natureza.peixe` | Peixe | `Fish` | — |
| `natureza.pata` | Animal / pet | `PawPrint` | `animais-domesticos-gatos` (rascunho) |
| `natureza.folha` | Folha | `Leaf` | — |
| `natureza.planeta` | Planeta / global | `Earth` | — |
| `natureza.arvore` | Árvore | `TreeDeciduous` | — |
| `natureza.floresta` | Floresta | `Trees` | — |
| `natureza.flor` | Flor | `Flower` | — |
| `natureza.broto` | Broto / plantio | `Sprout` | — |
| `natureza.montanha` | Montanha | `Mountain` | — |
| `natureza.agua` | Água | `Droplet` | `agua-potavel` (rascunho) |
| `natureza.ondas` | Ondas / mar | `Waves` | — |
| `natureza.fogo` | Fogo / queimada | `Flame` | — |
| `natureza.atomo` | Ciência / átomo | `Atom` | — |

### clima (15) · fonte: ICON_COMPONENTS/IMG_6579 (Animals & Nature)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `clima.sol` | Sol | `Sun` | — |
| `clima.nascer-do-sol` | Nascer do sol | `Sunrise` | — |
| `clima.por-do-sol` | Pôr do sol | `Sunset` | — |
| `clima.lua` | Lua / noite | `Moon` | — |
| `clima.estrelas` | Brilho | `Sparkles` | — |
| `clima.nuvem` | Nublado | `Cloud` | — |
| `clima.chuva` | Chuva | `CloudRain` | — |
| `clima.neve` | Neve | `CloudSnow` | — |
| `clima.tempestade` | Tempestade | `CloudLightning` | — |
| `clima.parcialmente-nublado` | Parcialmente nublado | `CloudSun` | — |
| `clima.vento` | Vento | `Wind` | — |
| `clima.frio` | Frio | `Snowflake` | — |
| `clima.tornado` | Tornado | `Tornado` | — |
| `clima.temperatura` | Temperatura | `Thermometer` | — |
| `clima.arco-iris` | Arco-íris | `Rainbow` | — |

### alimentacao (13) · fonte: ICON_COMPONENTS/IMG_6580 (Food & Drinks)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `alimentacao.refeicao` | Refeição | `Utensils` | — |
| `alimentacao.colher` | Colher | `Utensils` | — |
| `alimentacao.cafe` | Café | `Coffee` | — |
| `alimentacao.bebida-quente` | Bebida quente | `CupSoda` | — |
| `alimentacao.caneca` | Caneca | `Coffee` | — |
| `alimentacao.lanche` | Lanche / merenda | `Sandwich` | — |
| `alimentacao.vinho` | Vinho | `Wine` | — |
| `alimentacao.leite` | Leite | `Milk` | — |
| `alimentacao.fruta` | Fruta | `Apple` | — |
| `alimentacao.legume` | Legume | `Carrot` | — |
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
| `atividade.musica` | Música | `Music` | — |
| `atividade.esporte-adaptado` | Esporte adaptado | `Accessibility` | — |
| `atividade.trofeu` | Competição | `Trophy` | — |
| `atividade.yoga` | Yoga / meditação | `Flower2` | — |
| `atividade.pesca` | Pesca | `Fish` | — |
| `atividade.vela` | Vela / náutica | `Sailboat` | — |

### transporte (24) · fonte: ICON_COMPONENTS/IMG_6583 (Travel & Places)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `transporte.aviao` | Avião | `Plane` | — |
| `transporte.passagem` | Passagem | `Ticket` | — |
| `transporte.viagem` | Viagem | `Luggage` | — |
| `transporte.carro` | Carro | `Car` | — |
| `transporte.carro-eletrico` | Carro elétrico | `Zap` | — |
| `transporte.volante` | Direção | `CarFront` | — |
| `transporte.estrada` | Estrada | `Route` | — |
| `transporte.desvio` | Desvio | `Signpost` | — |
| `transporte.combustivel` | Combustível | `Fuel` | — |
| `transporte.recarga` | Recarga elétrica | `PlugZap` | — |
| `transporte.caminhao` | Caminhão | `Truck` | — |
| `transporte.onibus` | Ônibus | `BusFront` | — |
| `transporte.trem` | Trem / metrô | `TrainFront` | — |
| `transporte.bonde` | Bonde / VLT | `TramFront` | — |
| `transporte.barco` | Barco | `Ship` | — |
| `transporte.veleiro` | Veleiro | `Sailboat` | — |
| `transporte.capacete` | Capacete | `HardHat` | — |
| `transporte.patinete` | Patinete | `Bike` | — |
| `transporte.bicicleta` | Bicicleta | `Bike` | — |
| `transporte.moto` | Moto | `Bike` | — |
| `transporte.carrinho-bebe` | Carrinho de bebê | `Baby` | — |
| `transporte.cadeira-rodas` | Cadeira de rodas | `Accessibility` | — |
| `transporte.foguete` | Foguete / lançamento | `Rocket` | — |
| `transporte.ambulancia` | Ambulância | `Ambulance` | — |

### lugares (12) · fonte: ICON_COMPONENTS/IMG_6583 (Travel & Places)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `lugares.mapa` | Mapa | `Map` | — |
| `lugares.local` | Localização | `MapPin` | — |
| `lugares.casa` | Casa / moradia | `House` | — |
| `lugares.bairro` | Bairro / cidade | `Building2` | `bairro-cidade` (rascunho) |
| `lugares.loja` | Loja / comércio | `Store` | — |
| `lugares.predio` | Prédio | `Building` | — |
| `lugares.escola` | Escola | `School` | `escola-estudante` (rascunho) |
| `lugares.hospital` | Hospital | `Hospital` | `pronto-atendimento` (rascunho) |
| `lugares.orgao-publico` | Órgão público | `Landmark` | — |
| `lugares.fabrica` | Fábrica / indústria | `Factory` | — |
| `lugares.fazenda` | Fazenda | `Tractor` | — |
| `lugares.acampamento` | Abrigo temporário | `Tent` | — |

### objetos (82) · fonte: ICON_COMPONENTS/IMG_6584, IMG_6585, IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `objetos.lapis` | Editar | `Pencil` | — |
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
| `objetos.busca` | Buscar | `Search` | — |
| `objetos.microfone` | Microfone | `Mic` | — |
| `objetos.enviar` | Enviar | `Send` | — |
| `objetos.caixa-entrada` | Caixa de entrada | `Inbox` | — |
| `objetos.arquivo-morto` | Arquivar | `Archive` | — |
| `objetos.documento` | Documento | `File` | — |
| `objetos.prancheta` | Formulário | `Clipboard` | — |
| `objetos.recibo` | Recibo | `Receipt` | — |
| `objetos.calendario` | Calendário | `Calendar` | — |
| `objetos.livro` | Livro / leitura | `BookOpen` | — |
| `objetos.biblioteca` | Biblioteca | `Library` | — |
| `objetos.jornal` | Notícia | `Newspaper` | — |
| `objetos.formatura` | Ensino superior | `GraduationCap` | `escola-estudante` (rascunho) |
| `objetos.compasso` | Projeto técnico | `DraftingCompass` | — |
| `objetos.globo` | Globo / geografia | `Globe` | — |
| `objetos.cracha` | Identificação | `IdCard` | — |
| `objetos.imagem` | Imagem | `Image` | — |
| `objetos.premio` | Prêmio | `Award` | — |
| `objetos.trofeu` | Troféu | `Trophy` | — |
| `objetos.medalha` | Medalha | `Medal` | — |
| `objetos.extintor` | Extintor | `FireExtinguisher` | — |
| `objetos.guarda-chuva` | Proteção | `Umbrella` | — |
| `objetos.megafone` | Anúncio | `Megaphone` | — |
| `objetos.escudo` | Segurança | `Shield` | — |
| `objetos.bandeira` | Bandeira / meta | `Flag` | — |
| `objetos.chegada` | Linha de chegada | `FlagTriangleRight` | — |
| `objetos.sino` | Notificação | `Bell` | — |
| `objetos.etiqueta` | Etiqueta | `Tag` | — |
| `objetos.calculadora` | Calculadora | `Calculator` | — |
| `objetos.lanterna` | Lanterna | `Flashlight` | — |
| `objetos.qrcode` | QR code | `QrCode` | — |
| `objetos.codigo-barras` | Código de barras | `Barcode` | — |
| `objetos.camera` | Câmera | `Camera` | — |
| `objetos.telefone` | Telefone | `Phone` | — |
| `objetos.video` | Vídeo | `Video` | — |
| `objetos.email` | E-mail | `Mail` | — |
| `objetos.configuracoes` | Configurações | `Settings` | — |
| `objetos.sacola` | Compra | `ShoppingBag` | — |
| `objetos.carrinho` | Carrinho | `ShoppingCart` | — |
| `objetos.cartao` | Cartão / pagamento | `CreditCard` | — |
| `objetos.carteira` | Carteira | `Wallet` | — |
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
| `objetos.maleta` | Trabalho | `Briefcase` | — |
| `objetos.kit-medico` | Primeiros socorros | `BriefcaseMedical` | `pronto-atendimento` (rascunho) |
| `objetos.lampada` | Ideia / energia | `Lightbulb` | — |
| `objetos.ventilador` | Ventilação | `Fan` | — |
| `objetos.luminaria` | Luminária | `LampDesk` | — |
| `objetos.sirene` | Alerta / emergência | `Siren` | — |
| `objetos.tomada` | Energia elétrica | `Plug` | — |
| `objetos.porta` | Entrada | `DoorOpen` | — |
| `objetos.janela` | Janela | `AppWindow` | — |
| `objetos.torneira` | Torneira | `Droplets` | `agua-potavel` (rascunho) |
| `objetos.chuveiro` | Chuveiro | `ShowerHead` | — |
| `objetos.cama` | Cama / leito | `Bed` | — |
| `objetos.sofa` | Sofá | `Sofa` | — |
| `objetos.cadeira` | Cadeira | `Armchair` | — |
| `objetos.geladeira` | Geladeira | `Refrigerator` | — |
| `objetos.vaso-sanitario` | Saneamento | `Toilet` | — |
| `objetos.festa` | Festa | `PartyPopper` | — |
| `objetos.fogos` | Celebração | `Sparkles` | — |

### tecnologia (21) · fonte: ICON_COMPONENTS/IMG_6585, IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `tecnologia.chip` | Processador | `Cpu` | — |
| `tecnologia.memoria` | Memória | `MemoryStick` | — |
| `tecnologia.cartao-sd` | Armazenamento | `HardDrive` | — |
| `tecnologia.disco` | Mídia | `Disc3` | — |
| `tecnologia.monitor` | Monitor | `Monitor` | — |
| `tecnologia.laptop` | Notebook | `Laptop` | — |
| `tecnologia.servidor` | Servidor | `Server` | — |
| `tecnologia.celular` | Celular | `Smartphone` | — |
| `tecnologia.tablet` | Tablet | `Tablet` | — |
| `tecnologia.relogio-inteligente` | Relógio inteligente | `Watch` | — |
| `tecnologia.teclado` | Teclado | `Keyboard` | — |
| `tecnologia.fone` | Fone de ouvido | `Headphones` | — |
| `tecnologia.atendimento` | Atendimento | `Headset` | — |
| `tecnologia.alto-falante` | Alto-falante | `Speaker` | — |
| `tecnologia.tv` | Televisão | `Tv` | — |
| `tecnologia.radio` | Rádio | `Radio` | — |
| `tecnologia.satelite` | Satélite | `Satellite` | — |
| `tecnologia.antena` | Sinal / antena | `RadioTower` | — |
| `tecnologia.wifi` | Conectividade | `Wifi` | — |
| `tecnologia.bateria` | Bateria | `BatteryFull` | — |
| `tecnologia.banco-dados` | Dados | `Database` | — |

### saude (11) · fonte: ICON_COMPONENTS/IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `saude.estetoscopio` | Consulta médica | `Stethoscope` | `pronto-atendimento` (rascunho) |
| `saude.termometro` | Febre | `Thermometer` | — |
| `saude.vacina` | Vacinação | `Syringe` | — |
| `saude.curativo` | Curativo | `Bandage` | — |
| `saude.mascara` | Máscara | `Shield` | — |
| `saude.remedio` | Medicamento | `Pill` | — |
| `saude.laboratorio` | Laboratório | `FlaskConical` | — |
| `saude.exames` | Exames | `TestTubes` | — |
| `saude.frasco` | Frasco de remédio | `Pill` | — |
| `saude.coracao` | Cardiologia | `HeartPulse` | `apoio` (rascunho) |
| `saude.pronto-atendimento` | Pronto atendimento | `Hospital` | `pronto-atendimento` (rascunho) |

### tempo (5) · fonte: ICON_COMPONENTS/IMG_6586 (Objects)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `tempo.ampulheta` | Prazo | `Hourglass` | — |
| `tempo.relogio` | Horário | `Clock` | — |
| `tempo.despertador` | Lembrete | `AlarmClock` | — |
| `tempo.cronometro` | Cronômetro | `Timer` | — |
| `tempo.medidor` | Indicador / desempenho | `Gauge` | — |

### simbolos (46) · fonte: ICON_COMPONENTS/IMG_6587 (Symbols)

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `simbolos.coracao` | Favorito | `Heart` | — |
| `simbolos.estrela` | Destaque | `Star` | — |
| `simbolos.paz` | Paz | `Leaf` | — |
| `simbolos.proibido` | Proibido | `Ban` | — |
| `simbolos.internet` | Internet | `Globe` | — |
| `simbolos.informacao` | Informação | `Info` | — |
| `simbolos.reciclagem` | Reciclagem | `Recycle` | — |
| `simbolos.atencao` | Atenção | `TriangleAlert` | — |
| `simbolos.raio` | Energia / rápido | `Zap` | — |
| `simbolos.brilho` | Novo | `Sparkles` | — |
| `simbolos.mais` | Adicionar | `Plus` | — |
| `simbolos.menos` | Remover | `Minus` | — |
| `simbolos.asterisco` | Obrigatório | `Asterisk` | — |
| `simbolos.seta-esquerda` | Voltar | `ArrowLeft` | — |
| `simbolos.seta-direita` | Avançar | `ArrowRight` | — |
| `simbolos.seta-cima` | Subir | `ArrowUp` | — |
| `simbolos.seta-baixo` | Descer | `ArrowDown` | — |
| `simbolos.responder` | Responder | `Reply` | — |
| `simbolos.encaminhar` | Encaminhar | `Forward` | — |
| `simbolos.dividir` | Dividir / ramificar | `Split` | — |
| `simbolos.mesclar` | Mesclar | `Merge` | — |
| `simbolos.play` | Reproduzir | `Play` | — |
| `simbolos.gravar` | Gravar | `CircleDot` | — |
| `simbolos.nota-musical` | Áudio | `Music` | — |
| `simbolos.aleatorio` | Aleatório | `Shuffle` | — |
| `simbolos.infinito` | Contínuo | `Infinity` | — |
| `simbolos.direcao` | Direção | `Navigation` | — |
| `simbolos.verificado` | Verificado | `BadgeCheck` | — |
| `simbolos.checklist` | Checklist | `ListChecks` | — |
| `simbolos.check` | Confirmar | `Check` | — |
| `simbolos.x` | Fechar | `X` | — |
| `simbolos.duvida` | Ajuda | `CircleHelp` | — |
| `simbolos.exclamacao` | Importante | `CircleAlert` | — |
| `simbolos.comentario` | Comentário | `MessageSquare` | — |
| `simbolos.conversa` | Conversa | `MessagesSquare` | — |
| `simbolos.citacao` | Citação | `Quote` | — |
| `simbolos.grade` | Grade | `LayoutGrid` | — |
| `simbolos.rede` | Rede / conexões | `Network` | — |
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
| `dados.grafico-pizza` | Proporção | `ChartPie` | — |
| `dados.grafico-barras` | Comparação | `ChartColumn` | — |
| `dados.tabela` | Tabela | `Table` | — |
| `dados.indicador` | Indicador | `Activity` | — |
| `dados.painel` | Painel | `LayoutDashboard` | — |

### status (6) · fonte: interface ORGANON

| Chave | Rótulo | Lucide | Ilustração |
|---|---|---|---|
| `status.sucesso` | Sucesso | `CircleCheck` | — |
| `status.erro` | Erro | `CircleX` | — |
| `status.alerta` | Alerta | `TriangleAlert` | — |
| `status.info` | Informação | `Info` | — |
| `status.pendente` | Pendente | `Clock` | — |
| `status.bloqueado` | Bloqueado | `Lock` | — |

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
