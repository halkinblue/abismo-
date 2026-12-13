'use strict';
/* ================= dados ================= */
var ITEMS={
  titanio:{nome:'Titânio',cor:'#cbd5e1'}, cobre:{nome:'Cobre',cor:'#f59e0b'},
  quartzo:{nome:'Quartzo',cor:'#a5f3fc'}, prata:{nome:'Prata',cor:'#e2e8f0'},
  ouro:{nome:'Ouro',cor:'#facc15'}, rubi:{nome:'Cristal Rubi',cor:'#e879f9'},
  fibra:{nome:'Fibra de Kelp',cor:'#4ade80'}, cogumelo:{nome:'Cogumelo Luminoso',cor:'#c084fc'},
  coral:{nome:'Coral Cérebro',cor:'#fb923c'}, sal:{nome:'Sal',cor:'#f8fafc'},
  peixeBolha:{nome:'Peixe-Bolha',cor:'#fda4af'}, peixeCru:{nome:'Peixe Cru',cor:'#7dd3fc'},
  peixeAssado:{nome:'Peixe Assado',cor:'#fdba74'}, agua:{nome:'Água Filtrada',cor:'#38bdf8'},
  kit:{nome:'Kit Médico',cor:'#f43f5e'}, scannerQuebrado:{nome:'Scanner Danificado',cor:'#5eead4'},
  lingoteTitanio:{nome:'Lingote de Titânio',cor:'#e2e8f0'}, lingoteCobre:{nome:'Lingote de Cobre',cor:'#fb923c'},
  ligaPrata:{nome:'Liga de Prata',cor:'#fde68a'}, isca:{nome:'Isca de Predador',cor:'#fda4af'},
  marcador:{nome:'Marcador de Mapa',cor:'#fdba74'}, bateria:{nome:'Bateria',cor:'#22d3ee'},
  bateriaVazia:{nome:'Bateria Vazia',cor:'#64748b'}, geradorTermalItem:{nome:'Gerador Termal',cor:'#f97316'},
  placaTitanio:{nome:'Placa de Titânio',cor:'#bae6fd'}, circuito:{nome:'Circuito',cor:'#4ade80'},
  nucleoEnergia:{nome:'Núcleo de Energia',cor:'#facc15'}, peixeEstragado:{nome:'Peixe Estragado',cor:'#84cc16'},
  racao:{nome:'Ração Energética',cor:'#fb923c'}, tanqueReserva:{nome:'Tanque Reserva de O₂',cor:'#67e8f9'},
  construtoraQuebrada:{nome:'Construtora Danificada',cor:'#fbbf24'},
  turbinaItem:{nome:'Turbina de Fluxo',cor:'#5eead4'}, amostra:{nome:'Amostra Biológica',cor:'#a3e635'}
};
var ITEM_WEIGHT={lingoteTitanio:2,lingoteCobre:2,ligaPrata:2,placaTitanio:2,circuito:1,
  nucleoEnergia:2,scannerQuebrado:2,construtoraQuebrada:2,geradorTermalItem:4,turbinaItem:3,kit:1,agua:1};
var ITEM_SOURCE={
  titanio:'cristais teal no recife e na encosta',cobre:'veios laranja na borda do recife e na encosta',
  quartzo:'cristais claros no recife e nas cavernas',sal:'depósitos brancos na areia do recife',
  fibra:'kelp verde do recife',coral:'corais do recife',cogumelo:'cavernas e abismo',
  prata:'pepitas prateadas nas cavernas e na descida',ouro:'pedra escura na descida e no abismo',
  rubi:'cristais roxos no fundo do abismo',peixeBolha:'cardumes do recife',
  peixeCru:'peixes e arraias (estraga em ~4 min!)',lingoteTitanio:'refinador: 3 Titânio',
  lingoteCobre:'refinador: 3 Cobre',ligaPrata:'refinador: 2 Prata + 1 Ouro',
  placaTitanio:'fabricador: 1 Lingote de Titânio rende 2',circuito:'fabricador: Lingote de Cobre + Quartzo',
  nucleoEnergia:'fabricador: Placa + Circuito',bateria:'fabricador: Cobre + Quartzo',
  peixeAssado:'asse 1 Peixe Cru no fabricador (aba Comida e água)',
  agua:'fabrique de 1 Peixe-Bolha (aba Comida e água)',
  kit:'fabrique com cogumelos e fibra (aba Comida e água)',
  isca:'fabrique com peixe cru e fibra (aba Ferramentas)',
  marcador:'fabrique com cobre e quartzo (aba Ferramentas)',
  scannerQuebrado:'destroço da encosta, à direita do recife',
  construtoraQuebrada:'destroço da borda do recife, à direita do platô',
  amostra:'colete plantas com o Coletor de Amostras'
};
var CATALOG=[
 {id:'peixeBolha',cat:'Animais',ic:'🐡',nome:'Peixe-Bolha',zona:'recife raso',desc:'Guarda água filtrada no corpo. Pegue um e fabrique água pra beber.'},
 {id:'peixeLanterna',cat:'Animais',ic:'🐠',nome:'Peixe-Lanterna',zona:'encosta',desc:'Brilha pra atrair comida — e, sem querer, mergulhadores famintos.'},
 {id:'arraia',cat:'Animais',ic:'🪽',nome:'Arraia Fantasma',zona:'recife → encosta',desc:'Plana em silêncio total. Pacífica, rende bastante comida.'},
 {id:'caranguejo',cat:'Animais',ic:'🦀',nome:'Caranguejo de Pedra',zona:'fundo arenoso',desc:'Anda pelo fundo catando restos. Comestível, com esforço.'},
 {id:'medusa',cat:'Animais',ic:'🪼',nome:'Medusa Elétrica',zona:'cavernas',desc:'Choque doloroso em quem encosta. Mantenha distância.'},
 {id:'tubarao',cat:'Animais',ic:'🦈',nome:'Tubarão de Recife',zona:'encosta · AGRESSIVO',desc:'Caça qualquer coisa que se mexa. Dash e faca são seus amigos.'},
 {id:'serpente',cat:'Animais',ic:'🐍',nome:'Serpente do Abismo',zona:'abismo · AGRESSIVA',desc:'Olhos vermelhos na escuridão. Não desça sem equipamento.'},
 {id:'cavaloMarinho',cat:'Animais',ic:'🐴',nome:'Cavalo-Marinho Dourado',zona:'algas → anêmonas',desc:'Flutua em pé entre as algas, agarrado com a cauda enrolada. Só admiração.'},
 {id:'caranguejoEremita',cat:'Animais',ic:'🐚',nome:'Caranguejo-Eremita',zona:'recife → planície',desc:'Carrega a casa nas costas e cata restos na areia. Comestível, com esforço.'},
 {id:'peixeVeu',cat:'Animais',ic:'🐠',nome:'Peixe-Véu',zona:'recife → anêmonas',desc:'Nadadeiras rosadas como véu, em cardumes calmos. Comestível.'},
 {id:'peixeCoral',cat:'Animais',ic:'🐡',nome:'Peixe-Coral',zona:'jardins de coral',desc:'Laranja vivo entre os corais, sempre em trio. Comestível.'},
 {id:'baiacuAreia',cat:'Animais',ic:'🐡',nome:'Baiacu de Areia',zona:'recife arenoso',desc:'Lento e redondo, pastando na areia. Fácil de pegar, rende bem.'},
 {id:'sardinhaPrisma',cat:'Animais',ic:'🐟',nome:'Sardinha Prisma',zona:'encosta → planície',desc:'Cardumes grandes que brilham prateados ao virar juntos.'},
 {id:'peixeBrasa',cat:'Animais',ic:'🔥',nome:'Peixe-Brasa',zona:'bioma termal',desc:'Escamas de brasa viva. Só ele e os caranguejos aguentam o calor.'},
 {id:'enguiaKelp',cat:'Animais',ic:'🪱',nome:'Enguia de Kelp',zona:'floresta de algas',desc:'Verde e comprida, some entre as algas gigantes. Pacífica.'},
 {id:'raiaVidro',cat:'Animais',ic:'🪽',nome:'Raia de Vidro',zona:'colinas de anêmonas',desc:'Quase transparente, plana sobre as anêmonas rosadas.'},
 {id:'medusaAmbar',cat:'Animais',ic:'🪼',nome:'Medusa Âmbar',zona:'bioma termal',desc:'Sino dourado e choque forte. O calor não a incomoda.'},
 {id:'caranguejoTermal',cat:'Animais',ic:'🦀',nome:'Caranguejo Termal',zona:'bioma termal',desc:'Casca vermelha de ferrugem quente, catando minerais nas fontes.'},
 {id:'tubaraoCinzas',cat:'Animais',ic:'🦈',nome:'Tubarão de Cinzas',zona:'bioma termal · AGRESSIVO',desc:'Predador solitário das fontes termais. Cinza como cinza vulcânica.'},
 {id:'kelp',cat:'Plantas',ic:'🌿',nome:'Kelp Verde',zona:'recife raso',desc:'Fonte de fibra pra base e kits médicos.'},
 {id:'cogumelo',cat:'Plantas',ic:'🍄',nome:'Cogumelo Luminoso',zona:'cavernas → abismo',desc:'Brilha roxo no escuro. Base do kit médico.'},
 {id:'coral',cat:'Plantas',ic:'🪸',nome:'Coral Cérebro',zona:'recife',desc:'Colônias duras que guardam sais e nutrientes.'},
 {id:'anemona',cat:'Plantas',ic:'🌸',nome:'Anêmona Violeta',zona:'encosta → abismo',desc:'Tentáculos que dançam na corrente. Só admiração, sem coleta.'},
 {id:'titanio',cat:'Minérios',ic:'⬢',nome:'Titânio',zona:'recife → encosta',desc:'Cristais teal incrustados em rocha escura. O metal básico da base e de quase todo equipamento.'},
 {id:'cobre',nome:'Cobre',cat:'Minérios',ic:'⬢',zona:'borda do recife',desc:'Veios laranja brilhando em rocha marrom. Condutor perfeito pra painel solar, scanner e propulsor.'},
 {id:'quartzo',nome:'Quartzo',cat:'Minérios',ic:'◆',zona:'recife → cavernas',desc:'Cristais claros sobre areia e pedra. Pra vidro da base, lâminas, lentes e circuitos.'},
 {id:'sal',nome:'Sal',cat:'Minérios',ic:'✦',zona:'areia do recife',desc:'Depósitos brancos na areia. Conserva e tempera.'},
 {id:'prata',nome:'Prata',cat:'Minérios',ic:'⬢',zona:'cavernas',desc:'Pepitas prateadas em arenito claro. Metal nobre das profundezas médias.'},
 {id:'ouro',nome:'Ouro',cat:'Minérios',ic:'⬢',zona:'borda do abismo',desc:'Pepitas douradas em pedra escura. Brilha até onde o sol não chega.'},
 {id:'rubi',nome:'Cristal Rubi',cat:'Minérios',ic:'◆',zona:'fundo do abismo',desc:'Cristais roxos em rocha negra. Energia pura do abismo, o tesouro final do mergulho.'},
 {id:'base',cat:'Base e Equipamentos',ic:'🏠',nome:'Módulo da Base',zona:'construível',desc:'Um habitat simples no fundo do mar. O começo de tudo.'},
 {id:'scanner',cat:'Base e Equipamentos',ic:'📡',nome:'Scanner',zona:'destroços',desc:'Escaneia fragmentos de tecnologia nos destroços pra desbloquear crafts.'},
 {id:'pesPato',cat:'Base e Equipamentos',ic:'🦶',nome:'Pés de Pato',zona:'fragmento na encosta',desc:'Nadadeiras que liberam o DASH pra fugir (ou alcançar) qualquer coisa.'},
 {id:'tanque',cat:'Base e Equipamentos',ic:'🫧',nome:'Tanque Maior',zona:'fragmento na descida',desc:'Oxigênio de 100 pra 160. Desça sem pressa.'},
 {id:'lanterna',cat:'Base e Equipamentos',ic:'🔦',nome:'Lanterna',zona:'fragmento na caverna',desc:'Um cone de luz forte pra enxergar no escuro do abismo.'},
 {id:'faca',cat:'Base e Equipamentos',ic:'🔪',nome:'Faca de Sobrevivência',zona:'fragmento na caverna',desc:'Defesa contra predadores. Três cortes e eles fogem.'},
 {id:'propulsor',cat:'Base e Equipamentos',ic:'🚀',nome:'Propulsor',zona:'fragmento no abismo',desc:'Nade bem mais rápido e recarregue o dash em metade do tempo.'},
 {id:'traje',cat:'Base e Equipamentos',ic:'🥽',nome:'Traje Reforçado',zona:'fragmento no abismo',desc:'Metade do dano e sem gasto extra de O₂ na pressão do fundo.'},
 {id:'refinador',cat:'Base e Equipamentos',ic:'🔥',nome:'Refinador de Metais',zona:'fragmento na encosta',desc:'Funde 3 minérios brutos num lingote, com tempo de refino. Lingotes destravam os crafts avançados.'},
 {id:'purificador',cat:'Base e Equipamentos',ic:'💧',nome:'Purificador de Água',zona:'módulo da base',desc:'Produz água filtrada sozinho, se a base tiver energia.'},
 {id:'canteiro',cat:'Base e Equipamentos',ic:'🌱',nome:'Canteiro de Algas',zona:'módulo da base',desc:'Cultiva fibra de kelp e cogumelos luminosos com o tempo.'},
 {id:'armario',cat:'Base e Equipamentos',ic:'🗄️',nome:'Armário de Armazenamento',zona:'módulo da base',desc:'Guarde o excedente de minérios e lingotes e retire quando precisar.'},
 {id:'sonar',cat:'Base e Equipamentos',ic:'📡',nome:'Sonar da Base',zona:'fragmento na caverna',desc:'Um ping revela o fragmento ou destroço mais próximo e ilumina recursos ao redor.'},
 {id:'biorreator',cat:'Base e Equipamentos',ic:'🧪',nome:'Biorreator',zona:'módulo avançado',desc:'Queima fibra, cogumelos e peixes e vira energia pra base.'},
 {id:'aquario',cat:'Base e Equipamentos',ic:'🐠',nome:'Aquário / Incubadora',zona:'módulo avançado',desc:'Cria peixes-bolha e peixes comestíveis ao longo do tempo.'},
 {id:'laboratorio',cat:'Base e Equipamentos',ic:'🔬',nome:'Laboratório de Amostras',zona:'módulo avançado',desc:'Analise amostras e revele entradas do catálogo sem precisar mergulhar até lá.'},
 {id:'recarga',cat:'Base e Equipamentos',ic:'🔋',nome:'Estação de Recarga',zona:'módulo avançado',desc:'Recarrega baterias vazias e a energia do mini-sub e do drone.'},
 {id:'geradorTermal',cat:'Base e Equipamentos',ic:'🌋',nome:'Gerador Termal',zona:'fragmento na caverna',desc:'Instale na fonte termal da caverna e gere muita energia pra base.'},
 {id:'cortador',cat:'Base e Equipamentos',ic:'⚡',nome:'Cortador de Plasma',zona:'fragmento na descida',desc:'Segure PEGAR/E pra cortar compartimentos e coletar minério rápido e em dobro. Gasta bateria; recarregue na base.'},
 {id:'submersivel',cat:'Base e Equipamentos',ic:'🛸',nome:'Mini-Submersível',zona:'fragmento na descida',desc:'Pilotável, rápido e com oxigênio próprio. Gasta energia — recarregue na base.'},
 {id:'drone',cat:'Base e Equipamentos',ic:'🎥',nome:'Drone Câmera',zona:'fragmento no abismo',desc:'Explore à frente com segurança. Alcance e bateria limitados.'},
 {id:'isca',cat:'Base e Equipamentos',ic:'🎣',nome:'Isca de Predador',zona:'fabricável',desc:'Jogue pra distrair tubarões e serpentes por alguns segundos.'},
 {id:'marcador',cat:'Base e Equipamentos',ic:'📍',nome:'Marcador de Mapa',zona:'fabricável',desc:'Farol colocável no fundo do mar. Nunca mais se perca.'},
 {id:'bateria',cat:'Base e Equipamentos',ic:'🔋',nome:'Bateria',zona:'fabricável',desc:'Energia reserva pro mini-sub e pro drone. Recarregue a vazia na estação.'},
 {id:'lingoteTitanio',cat:'Minérios',ic:'▬',nome:'Lingote de Titânio',zona:'refinador',desc:'Titânio fundido e purificado. Base dos equipamentos avançados.'},
 {id:'lingoteCobre',cat:'Minérios',ic:'▬',nome:'Lingote de Cobre',zona:'refinador',desc:'Cobre fundido, condutor perfeito pra eletrônica.'},
 {id:'ligaPrata',cat:'Minérios',ic:'▬',nome:'Liga de Prata',zona:'refinador',desc:'Prata e ouro fundidos juntos. Material de ponta pro drone.'},
 {id:'placaTitanio',cat:'Minérios',ic:'▭',nome:'Placa de Titânio',zona:'fabricador',desc:'Lingote laminado: 1 lingote rende 2 placas. Estrutura de equipamentos avançados.'},
 {id:'circuito',cat:'Minérios',ic:'⌘',nome:'Circuito',zona:'fabricador',desc:'Lingote de cobre e quartzo viram eletrônica pra sonar, laboratório e drone.'},
 {id:'nucleoEnergia',cat:'Minérios',ic:'⬣',nome:'Núcleo de Energia',zona:'fabricador',desc:'Placa e circuito combinados. Coração do mini-sub e do propulsor.'},
 {id:'mochila',cat:'Base e Equipamentos',ic:'🎒',nome:'Mochila Reforçada',zona:'fabricável',desc:'Capacidade de carga de 24 pra 34. Menos idas e vindas, mais exploração.'},
 {id:'casco',cat:'Base e Equipamentos',ic:'🛡️',nome:'Casco Reforçado',zona:'fragmento do traje',desc:'Mini-sub aguenta 320 m de pressão em vez de 235 m.'},
 {id:'racao',cat:'Base e Equipamentos',ic:'🍱',nome:'Ração Energética',zona:'laboratório',desc:'Receita do laboratório: fome cheia, nado +18% e O₂ −30% por 150 s.'},
 {id:'tanqueReserva',cat:'Base e Equipamentos',ic:'🧯',nome:'Tanque Reserva de O₂',zona:'laboratório',desc:'Receita do laboratório: +45 de oxigênio na hora, onde você estiver.'},
 {id:'construtora',cat:'Base e Equipamentos',ic:'🏗️',nome:'Ferramenta Construtora',zona:'destroço do recife',desc:'Sem ela não há base. Repare e construa o habitat no platô.'},
 {id:'salaBase',cat:'Base e Equipamentos',ic:'🏠',nome:'Sala Habitat',zona:'modo construção',desc:'Sala nova encostada na base, em corte lateral: amplia o interior caminhável com +3 espaços de máquina.'},
 {id:'cupulaBase',cat:'Base e Equipamentos',ic:'🔭',nome:'Cúpula de Observação',zona:'modo construção',desc:'Cúpula de vidro pra ver o mar de dentro da base. Consome integridade — reforce a estrutura.'},
 {id:'fundacaoBase',cat:'Base e Equipamentos',ic:'🏗️',nome:'Fundação e Reforço',zona:'modo construção',desc:'Fundação com pernas, antepara e painel de reforço aumentam a integridade e permitem empilhar salas.'},
 {id:'turbina',cat:'Base e Equipamentos',ic:'🌀',nome:'Turbina de Fluxo',zona:'destroço termal',desc:'Gera energia numa correnteza, dia e noite. Fora da base, com transmissor rende o dobro.'},
 {id:'transmissor',cat:'Base e Equipamentos',ic:'📶',nome:'Transmissor de Energia',zona:'floresta de algas',desc:'Liga geradores distantes à base sem perder metade da energia.'},
 {id:'bancoBaterias',cat:'Base e Equipamentos',ic:'🔋',nome:'Banco de Baterias',zona:'módulo avançado',desc:'Guarda o excedente do dia pra segurar a base à noite.'},
 {id:'doca',cat:'Base e Equipamentos',ic:'⚓',nome:'Doca do Mini-Sub',zona:'planície gramínea',desc:'Recarrega o mini-sub rápido ao lado da base.'},
 {id:'coletor',cat:'Base e Equipamentos',ic:'🧫',nome:'Coletor de Amostras',zona:'colinas de anêmonas',desc:'Plantas coletadas rendem amostras pro laboratório e pros biomods.'},
 {id:'biomodCalor',cat:'Base e Equipamentos',ic:'🌡️',nome:'Adaptação ao Calor',zona:'laboratório',desc:'Biomod: tolerância à água termal do bioma vulcânico.'},
 {id:'biomodFolego',cat:'Base e Equipamentos',ic:'🫁',nome:'Adaptação de Fôlego',zona:'laboratório',desc:'Biomod: oxigênio máximo +35.'},
 {id:'biomodVelocidade',cat:'Base e Equipamentos',ic:'🦵',nome:'Adaptação de Nado',zona:'laboratório',desc:'Biomod: nado +10% permanente.'},
 {id:'biomodDigestao',cat:'Base e Equipamentos',ic:'🍽️',nome:'Adaptação de Digestão',zona:'laboratório',desc:'Biomod: fome e sede caem bem mais devagar.'}
];
/* secoes: base | equip | vida.  desbloqueio: 'inicio' | 'scannerQuebrado' | fragmento escaneado */
var RECIPES=[
 {id:'base',secao:'base',ic:'🏠',nome:'Módulo Habitat',desc:'Sala habitável que dá pra entrar: máquinas dentro, geradores fora. No grande platô de areia do recife.',
  custo:{titanio:4,quartzo:2},unico:1,construir:1,precisa:'equip:construtora',
  dicaBloqueio:'Pegue e repare a Ferramenta Construtora no destroço da borda do recife.'},
 {id:'solar',secao:'base',ic:'☀️',nome:'Painel Solar',desc:'Gera 40 de energia pra base. Posicione onde quiser no platô com o 🔨 Construir (B).',
  custo:{quartzo:2,cobre:2},unico:1,precisaBase:1},
 {id:'fabricadorBase',secao:'base',ic:'🛠️',nome:'Fabricador da Base',desc:'Fabrique equipamentos na base, sem voltar à cápsula. Consome 5 de energia.',
  custo:{titanio:3,cobre:1},unico:1,precisaBase:1},
 {id:'suporteVida',secao:'base',ic:'💚',nome:'Gerador de Oxigênio',desc:'Oxigênio rápido e recuperação de vida perto do habitat. Consome 10 de energia.',
  custo:{titanio:2,fibra:2},unico:1,precisaBase:1},
 {id:'farol',secao:'base',ic:'🔆',nome:'Farol da Base',desc:'Um marcador mostra a direção da sua base de qualquer lugar do mar.',
  custo:{cobre:1,quartzo:1},unico:1,precisaBase:1},
 {id:'purificador',secao:'modulos',ic:'💧',nome:'Purificador de Água',desc:'Produz 1 Água Filtrada a cada ~40 s (guarda até 3). Consome 10 de energia.',
  custo:{titanio:2,quartzo:1,cobre:1},unico:1,precisaBase:1},
 {id:'canteiro',secao:'modulos',ic:'🌱',nome:'Canteiro de Algas',desc:'Cultiva Fibra de Kelp e Cogumelos Luminosos com o tempo. Consome 5 de energia.',
  custo:{titanio:1,fibra:2,quartzo:1},unico:1,precisaBase:1},
 {id:'armario',secao:'modulos',ic:'🗄️',nome:'Armário de Armazenamento',desc:'Guarde e retire minérios e lingotes pelo Fabricar, estando na base.',
  custo:{titanio:2},unico:1,precisaBase:1},
 {id:'refinador',secao:'modulos',ic:'🔥',nome:'Refinador de Metais',desc:'Funde minérios brutos em lingotes: coloque 3 nos slots, funda e colete. Consome 15 de energia e destrava os módulos avançados.',
  custo:{titanio:3,cobre:2,quartzo:1},unico:1,precisaBase:1,precisa:'frag:refinador',
  dicaBloqueio:'Escaneie o fragmento do refinador junto ao destroço da encosta.'},
 {id:'sonar',secao:'modulos',ic:'📡',nome:'Sonar da Base',desc:'Botão SONAR (ou tecla R): ping revela fragmento/destroço próximo e recursos ao redor. Consome 10.',
  custo:{circuito:1,quartzo:1},unico:1,precisaBase:1,precisa:'frag:sonar',
  dicaBloqueio:'Escaneie o fragmento do sonar dentro da caverna luminosa.'},
 {id:'geradorTermal',secao:'modulos',ic:'🌋',nome:'Gerador Termal',desc:'Fabrique, leve até a fonte termal da caverna e instale com PEGAR. Gera 60 de energia.',
  custo:{titanio:3,cobre:2},unico:1,precisa:'frag:termal',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento junto à fonte termal, dentro da caverna.'},
 {id:'biorreator',secao:'modulos',ic:'🧪',nome:'Biorreator',desc:'Alimente com fibra, cogumelos ou peixes pelo Fabricar: gera 35 de energia enquanto tiver combustível.',
  custo:{titanio:3,fibra:2,cobre:1},unico:1,precisaBase:1,precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador primeiro — ele destrava os módulos avançados.'},
 {id:'aquario',secao:'modulos',ic:'🐠',nome:'Aquário / Incubadora',desc:'Cria peixes-bolha e peixes comestíveis ao longo do tempo. Consome 10 de energia.',
  custo:{quartzo:2,titanio:2,fibra:1},unico:1,precisaBase:1,precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador primeiro — ele destrava os módulos avançados.'},
 {id:'laboratorio',secao:'modulos',ic:'🔬',nome:'Laboratório de Amostras',desc:'Analise amostras pelo Fabricar e revele entradas do catálogo. Consome 10 de energia.',
  custo:{circuito:1,quartzo:1,placaTitanio:1},unico:1,precisaBase:1,precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador primeiro — ele destrava os módulos avançados.'},
 {id:'recarga',secao:'modulos',ic:'🔋',nome:'Estação de Recarga',desc:'Recarrega baterias vazias e a energia do mini-sub e do drone. Consome 10 de energia.',
  custo:{circuito:1,cobre:1},unico:1,precisaBase:1,precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador primeiro — ele destrava os módulos avançados.'},
 {id:'scanner',secao:'equip',ic:'📡',nome:'Scanner (reparar)',desc:'Conserte o scanner achado nos destroços. Segure PEGAR/E num fragmento pra escanear.',
  custo:{titanio:1,cobre:1},unico:1,precisa:'scannerQuebrado',local:'fabricador',
  dicaBloqueio:'Ache o scanner danificado no destroço da encosta, à direita do recife.'},
 {id:'pesPato',secao:'equip',ic:'🦶',nome:'Pés de Pato',desc:'Libera o DASH (Espaço / botão DASH) com esteira de bolhas e nada um pouco mais rápido.',
  custo:{fibra:3,titanio:1},unico:1,precisa:'frag:pesPato',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento junto ao destroço da encosta.'},
 {id:'lanterna',secao:'equip',ic:'🔦',nome:'Lanterna',desc:'Cone de luz forte à frente. Essencial nas cavernas e no abismo.',
  custo:{cobre:1,quartzo:1},unico:1,precisa:'frag:lanterna',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento na saída da caverna luminosa.'},
 {id:'faca',secao:'equip',ic:'🔪',nome:'Faca de Sobrevivência',desc:'Ataque com X / botão FACA e colete mais rápido e com chance de rendimento extra. Gasta durabilidade; repare no fabricador.',
  custo:{titanio:1,quartzo:1},unico:1,precisa:'frag:faca',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento dentro da caverna luminosa.'},
 {id:'tanque',secao:'equip',ic:'🫧',nome:'Tanque Maior',desc:'Oxigênio máximo sobe de 100 para 160.',
  custo:{titanio:3,quartzo:1},unico:1,precisa:'frag:tanque',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento no destroço da descida, depois da caverna.'},
 {id:'cortador',secao:'equip',ic:'⚡',nome:'Cortador de Plasma',desc:'Segure PEGAR/E num compartimento selado de destroço pra abrir e pegar o loot.',
  custo:{placaTitanio:1,cobre:1,quartzo:1},unico:1,precisa:'frag:cortador',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento do cortador no destroço da descida.'},
 {id:'submersivel',secao:'equip',ic:'🛸',nome:'Mini-Submersível',desc:'Pilotável: rápido, oxigênio próprio e luz forte. Gasta energia; recarregue na base. PEGAR perto dele pra pilotar.',
  custo:{placaTitanio:3,nucleoEnergia:1,quartzo:2,prata:1},unico:1,precisa:'frag:submersivel',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento do mini-sub na descida, antes do destroço.'},
 {id:'propulsor',secao:'equip',ic:'🚀',nome:'Propulsor',desc:'Velocidade +40% e dash recarrega duas vezes mais rápido.',
  custo:{nucleoEnergia:1,placaTitanio:1,prata:1},unico:1,precisa:'frag:propulsor',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento no grande destroço do fundo do abismo.'},
 {id:'traje',secao:'equip',ic:'🥽',nome:'Traje Reforçado',desc:'Metade do dano, O₂ normal no fundo, limite de pressão de 305 m e proteção contra água termal.',
  custo:{placaTitanio:1,prata:1,fibra:1},unico:1,precisa:'frag:traje',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento na beira da queda pro abismo.'},
 {id:'drone',secao:'equip',ic:'🎥',nome:'Drone Câmera',desc:'Botão DRONE (ou tecla V): explore à frente com segurança. Alcance e bateria limitados.',
  custo:{ligaPrata:1,circuito:1,quartzo:1},unico:1,precisa:'frag:drone',local:'fabricador',
  dicaBloqueio:'Escaneie o fragmento do drone no grande destroço do abismo.'},
 {id:'agua',secao:'vida',ic:'💧',nome:'Água Filtrada',desc:'Feita do peixe-bolha. Beba tocando no item do inventário.',custo:{peixeBolha:1}},
 {id:'peixeAssado',secao:'vida',ic:'🍽️',nome:'Peixe Assado',desc:'Fome +55 e buff por 90 s: nado +12% e consumo de O₂ −20%. Coma tocando no inventário.',custo:{peixeCru:1}},
 {id:'kit',secao:'vida',ic:'✚',nome:'Kit Médico',desc:'Recupera 50 de vida. Use tocando no item do inventário.',custo:{cogumelo:2,fibra:1}},
 {id:'isca',secao:'vida',ic:'🎣',nome:'Isca de Predador',desc:'Jogue com Q ou tocando no inventário: distrai tubarão e serpente por alguns segundos.',
  custo:{peixeCru:1,fibra:1}},
 {id:'marcador',secao:'vida',ic:'📍',nome:'Marcadores de Mapa ×3',desc:'Coloque com M ou tocando no inventário. Farol no fundo do mar; PEGAR perto recolhe.',
  custo:{cobre:1,quartzo:1}},
 {id:'bateria',secao:'vida',ic:'🔋',nome:'Bateria',desc:'Toque no inventário pra recarregar o mini-sub, o drone e o cortador. A vazia volta na estação de recarga.',
  custo:{cobre:1,quartzo:1}},
 {id:'placaTitanio',secao:'componentes',ic:'▭',nome:'Placa de Titânio ×2',desc:'Lamine 1 lingote em 2 placas, estrutura dos equipamentos avançados.',
  custo:{lingoteTitanio:1},rende:2,tempo:6,local:'fabricador',precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador pra produzir lingotes e laminar placas.'},
 {id:'circuito',secao:'componentes',ic:'⌘',nome:'Circuito',desc:'Eletrônica pra sonar, laboratório, recarga e drone.',
  custo:{lingoteCobre:1,quartzo:1},tempo:8,local:'fabricador',precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador pra fundir cobre e montar circuitos.'},
 {id:'nucleoEnergia',secao:'componentes',ic:'⬣',nome:'Núcleo de Energia',desc:'Placa e circuito combinados: coração do mini-sub e do propulsor.',
  custo:{placaTitanio:1,circuito:1},tempo:10,local:'fabricador',precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador e produza placa e circuito primeiro.'},
 {id:'mochila',secao:'equip',ic:'🎒',nome:'Mochila Reforçada',desc:'Capacidade de carga de 24 pra 34 de peso. Explore mais longe sem voltar toda hora.',
  custo:{fibra:3,titanio:1},unico:1,tempo:9,local:'fabricador'},
 {id:'casco',secao:'equip',ic:'🛡️',nome:'Casco Reforçado do Mini-Sub',desc:'Pressão máxima do mini-sub sobe de 235 m pra 320 m. Sem ele, o casco range e perde energia no fundo.',
  custo:{placaTitanio:2,prata:1},unico:1,tempo:14,local:'fabricador',precisa:'frag:traje',
  dicaBloqueio:'Escaneie o fragmento do traje na beira da queda pro abismo.'},
 {id:'repararFaca',secao:'vida',ic:'🗡️',nome:'Reparar a Faca',desc:'Restaura a durabilidade da faca pra 100%.',
  custo:{titanio:1},tempo:5,local:'fabricador'},
 {id:'racao',secao:'vida',ic:'🍱',nome:'Ração Energética',desc:'Receita do laboratório: fome +70, nado +18% e O₂ −30% por 150 s.',
  custo:{peixeAssado:1,fibra:1,sal:1},tempo:7,local:'fabricador',precisa:'lab:1',
  dicaBloqueio:'Analise 1 amostra no Laboratório de Amostras pra desbloquear.'},
 {id:'tanqueReserva',secao:'vida',ic:'🧯',nome:'Tanque Reserva de O₂',desc:'Receita do laboratório: toque no inventário pra +45 de oxigênio na hora.',
  custo:{titanio:2,quartzo:1},tempo:7,local:'fabricador',precisa:'lab:2',
  dicaBloqueio:'Analise 2 amostras no Laboratório de Amostras pra desbloquear.'},
 {id:'construtora',secao:'equip',ic:'🏗️',nome:'Ferramenta Construtora (reparar)',desc:'Repare a construtora do destroço do recife pra poder construir a base.',
  custo:{cobre:1,titanio:1},unico:1,tempo:8,local:'fabricador',precisa:'construtoraQuebrada',
  dicaBloqueio:'Ache a construtora danificada no destroço da borda do recife, à direita do platô.'},
 {id:'turbina',secao:'equip',ic:'🌀',nome:'Turbina de Fluxo de Água',desc:'Fabrique e instale numa correnteza de passagem com PEGAR: gera energia dia e noite.',
  custo:{placaTitanio:1,cobre:2},unico:1,tempo:12,local:'fabricador',precisa:'frag:turbina',
  dicaBloqueio:'Escaneie o fragmento no destroço termal, além do abismo.'},
 {id:'transmissor',secao:'modulos',ic:'📶',nome:'Transmissor de Energia',desc:'Antena fora da base: usina termal e turbina longe rendem o dobro. Posicione com o 🔨 Construir (B).',
  custo:{circuito:1,cobre:1,quartzo:1},unico:1,precisaBase:1,precisa:'frag:transmissor',
  dicaBloqueio:'Escaneie o fragmento na floresta de algas gigantes.'},
 {id:'bancoBaterias',secao:'modulos',ic:'🔋',nome:'Banco de Baterias da Base',desc:'Armazena o excedente de energia e segura os módulos à noite.',
  custo:{cobre:2,quartzo:1,placaTitanio:1},unico:1,precisaBase:1,precisa:'equip:refinador',
  dicaBloqueio:'Instale o Refinador primeiro — ele destrava os módulos avançados.'},
 {id:'doca',secao:'modulos',ic:'⚓',nome:'Doca do Mini-Submersível',desc:'Doca tipo poço lunar: estacione o mini-sub pra recarregar rápido. Posicione com o 🔨 Construir (B).',
  custo:{placaTitanio:2,titanio:2,circuito:1},unico:1,precisaBase:1,precisa:'frag:doca',
  dicaBloqueio:'Escaneie o fragmento na planície gramínea, no leste distante.'},
 {id:'coletor',secao:'equip',ic:'🧫',nome:'Coletor de Amostras',desc:'Coletar plantas rende Amostras Biológicas pro laboratório analisar.',
  custo:{titanio:1,fibra:2,quartzo:1},unico:1,tempo:9,local:'fabricador',precisa:'frag:coletor',
  dicaBloqueio:'Escaneie o fragmento no destroço das colinas de anêmonas.'},
 {id:'biomodCalor',secao:'equip',ic:'🌡️',nome:'Adaptação: Tolerância ao Calor',desc:'Biomod do laboratório: água termal quase não machuca mais.',
  custo:{cogumelo:2,prata:1},unico:1,tempo:10,local:'fabricador',precisa:'lab:3',
  dicaBloqueio:'Analise 3 amostras no laboratório.'},
 {id:'biomodFolego',secao:'equip',ic:'🫁',nome:'Adaptação: Fôlego Maior',desc:'Biomod do laboratório: oxigênio máximo +35 permanente.',
  custo:{fibra:2,peixeBolha:1},unico:1,tempo:10,local:'fabricador',precisa:'lab:4',
  dicaBloqueio:'Analise 4 amostras no laboratório.'},
 {id:'biomodVelocidade',secao:'equip',ic:'🦵',nome:'Adaptação: Pernas de Nadador',desc:'Biomod do laboratório: nado +10% permanente.',
  custo:{fibra:3,cobre:1},unico:1,tempo:10,local:'fabricador',precisa:'lab:5',
  dicaBloqueio:'Analise 5 amostras no laboratório.'},
 {id:'biomodDigestao',secao:'equip',ic:'🍽️',nome:'Adaptação: Digestão Eficiente',desc:'Biomod do laboratório: fome e sede caem 35% mais devagar.',
  custo:{coral:2,sal:1},unico:1,tempo:10,local:'fabricador',precisa:'lab:6',
  dicaBloqueio:'Analise 6 amostras no laboratório.'},
 {id:'subVel',secao:'equip',ic:'🏎️',nome:'Propulsão do Mini-Sub',desc:'Upgrade do mini-sub: bem mais rápido pra cruzar o mapa gigante.',
  custo:{nucleoEnergia:1,placaTitanio:1},unico:1,tempo:14,local:'fabricador',precisa:'frag:subVel',
  dicaBloqueio:'Escaneie o fragmento na nave caída do campo de destroços.'},
 {id:'subCarga',secao:'equip',ic:'📦',nome:'Compartimento de Carga do Mini-Sub',desc:'Upgrade do mini-sub: capacidade de carga de 40 pra 62.',
  custo:{placaTitanio:2,titanio:2},unico:1,tempo:12,local:'fabricador',precisa:'frag:subCarga',
  dicaBloqueio:'Escaneie o fragmento na nave caída do campo de destroços.'}
];
/* tempo de fabricacao na fila, por secao (receita pode ter tempo proprio) */
var TEMPO_SECAO={base:16,modulos:14,equip:12,componentes:8,vida:5};
function recipeTempo(r){return r.tempo||TEMPO_SECAO[r.secao]||8}
var REFINE=[
 {id:'lingoteTitanio',nome:'Lingote de Titânio',custo:{titanio:3},tempo:14,ic:'▬'},
 {id:'lingoteCobre',nome:'Lingote de Cobre',custo:{cobre:3},tempo:14,ic:'▬'},
 {id:'ligaPrata',nome:'Liga de Prata',custo:{prata:2,ouro:1},tempo:22,ic:'▬'}
];
var QUESTS=[
 {txt:'Segure PEGAR/E nos depósitos: colete 4 Titânio e 2 Quartzo pelo recife (mochila: 24 de peso)',test:function(){return inv.titanio>=4&&inv.quartzo>=2}},
 {txt:'Pegue a Ferramenta Construtora no destroço da borda do recife (→) e repare na cápsula',test:function(){return equip.construtora}},
 {txt:'Abra Fabricar e construa o Módulo Habitat no platô de areia',test:function(){return !!base}},
 {txt:'Entre na base pela escotilha (PEGAR perto do habitat) e veja as máquinas dentro',test:function(){return interiorMode||equip.solar}},
 {txt:'Instale o Painel Solar ao lado do habitat (2 Quartzo + 2 Cobre)',test:function(){return equip.solar}},
 {txt:'Perto da base, abra 🔨 Construir (tecla B): posicione o Painel Solar ou uma Sala onde você quiser',test:function(){return typeof buildUsed!=='undefined'&&buildUsed}},
 {txt:'Nade pra direita, desça a encosta longa e ache o destroço',test:function(){return inv.scannerQuebrado>0||equip.scanner}},
 {txt:'Repare o Scanner no fabricador da cápsula ou da base',test:function(){return equip.scanner}},
 {txt:'Segure PEGAR/E no fragmento do destroço e escaneie os Pés de Pato',test:function(){return scanned.pesPato}},
 {txt:'Fabrique os Pés de Pato pra liberar o dash',test:function(){return equip.pesPato}},
 {txt:'Escaneie o Refinador no destroço da encosta e instale na base',test:function(){return equip.refinador}},
 {txt:'Abra o Refinador na base, coloque 3 Titânio nos slots, funda e colete o Lingote',test:function(){return refinedCount>0}},
 {txt:'Entre na caverna luminosa e escaneie Faca, Lanterna ou Sonar',test:function(){return scanned.faca||scanned.lanterna||scanned.sonar}},
 {txt:'Continue descendo: chegue a 150 m de profundidade',test:function(){return maxDepth>=150}},
 {txt:'Fixe uma receita no Fabricar (📌) pra rastrear ingredientes e onde achar',test:function(){return !!trackedRecipe}},
 {txt:'Cozinhe e coma um Peixe Assado pra ganhar buff de nado e O₂',test:function(){return buffEver}},
 {txt:'Despenque pro abismo e colete 1 Cristal Rubi — cuidado com o limite de pressão',test:function(){return inv.rubi>=1}},
 {txt:'Fabrique o Traje Reforçado ou o Casco do mini-sub pra aguentar a pressão do fundo',test:function(){return equip.traje||equip.casco}},
 {txt:'Escaneie e fabrique Propulsor, Traje, Mini-Sub ou Drone',test:function(){return equip.propulsor||equip.traje||equip.submersivel||equip.drone}},
 {txt:'Atravesse o abismo e explore o Bioma Termal Vulcânico (cuidado com o calor!)',test:function(){return P.x>12600}},
 {txt:'Suba pra Floresta de Algas Gigantes e as Colinas de Anêmonas no leste',test:function(){return P.x>15600}},
 {txt:'Coloque um marcador-beacon (M) num lugar importante — ele ganha nome, cor e distância no HUD',test:function(){return markers.length>0}},
 {txt:'Chegue ao Campo de Destroços e escaneie os upgrades do mini-sub',test:function(){return P.x>19800}}
];

/* ================= estado ================= */
var W=20800,H=4200,POD={x:620,y:118};
var CALM_X=2600; /* zona calma: capsula + plato da base — quase sem peixe, reposicao lenta */
var canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
var VW=0,VH=0,DPR=1;
var playing=false,modalOpen=false,soundOn=true,time=0,lastTs=0;
var qualityLeve=false,volumeLevel=0.8;
var inv={},equip={},discovered={},scanned={},questIdx=0,maxDepth=0,won=false;
Object.keys(ITEMS).forEach(function(k){inv[k]=0});
var base=null,buildMode=false,scanTarget=null,scanProgress=0,actionHeld=false;
var storage={},markers=[],bait=null,doors=[],vents=[],groups=[],dashTrail=[];
var sonarRings=[],sonarTarget=null,sonarCd=0,sonarT=0;
var refineJob=null,refinedCount=0,bioFuel=0,labJob=null,labData=0;
/* refinador com slots: stage = minérios colocados nos slots (já saíram do inventário),
   job = fundindo (inputs guardados pra cancelar e devolver), out = lingote pronto pra coletar */
var refineStage={recipe:'lingoteTitanio',inputs:{}},refineOut=null,refinePausedWarned=false;
var labStage=null,labPausedWarned=false,machineId=null,machineFromCraft=false;
var machineMsg='',machineMsgCls='',invMsg='',invMsgCls='';
var prod={purificador:0,purifReady:0,canteiro:0,cantReady:[],aquario:0,aquaReady:[]};
var sub=null,inSub=false,subEnergy=100,subFace=1,subAngle=0;
var drone=null,droneMode=false,droneBattery=100;
var doorTarget=null,doorProgress=0,fxT=0;
var formations=[],guides=[],currents=[],fgDecor=[];
var craftQueue=[],trackedRecipe=null,harvest=null;
var buff={t:0,speed:1,o2:1,nome:''},buffEver=false;
var knifeDur=100,cutterBatt=100,spoilT=0,spoilWarned=false;
var dayT=0.3,daylight=1,heat=0,labUnlocks=0;
var seenRouteHint=false,seenCurrent=false,powerLostWarned=false,pressureCreak=0;
var baseBattery=20,turbinePos=null,interiorMode=false,interiorX=0.1,interiorFace=1,interiorWalk=0,interiorMoving=0,interiorBlend=0;
var lastZone='',zoneToastCd=0,predWarnTarget=null,predToastCd=0,signalIdx=0,depthWarned=false;
var P={x:POD.x+185,y:215,vx:0,vy:0,angle:0,face:1,o2:100,o2max:100,vida:100,fome:82,sede:78,
       dashCd:0,dashT:0,hurtT:0,kick:0,collectT:0,scanT:0,turnT:0,trailT:0,kickBubble:0};
var cam={x:0,y:0},shake=0,hurtFlash=0,collectCd=0,knifeCd=0,warnCd=0;
var nodes=[],critters=[],rocks=[],decor=[],particles=[],bubbles=[],fragments=[],wrecks=[];
var keys={},joyVec={x:0,y:0,active:false};
var seed=7;
function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
function rr(a,b){return a+rnd()*(b-a)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function smooth(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
/* fundo do mar: recife raso e arenoso -> encosta -> terraço/caverna -> descida -> queda pro abismo */
var FLOOR_PTS=[[0,468],[2600,492],[3400,770],[4400,1230],[5400,1460],[6600,1630],[7600,1910],
[8600,2490],[9500,2860],[10200,3610],[12400,3670],[13800,3560],[15200,3220],[16400,2280],
[17600,1620],[18800,1240],[19800,1120],[20800,1240]];
function floorY(x){
  x=clamp(x,0,W);
  for(var i=0;i<FLOOR_PTS.length-1;i++){
    var a=FLOOR_PTS[i],b=FLOOR_PTS[i+1];
    if(x<=b[0]){
      var t=(x-a[0])/(b[0]-a[0]);t=t*t*(3-2*t);
      var y=a[1]+(b[1]-a[1])*t+Math.sin(x*0.011)*10+Math.sin(x*0.004+2)*14;
      /* grande plato arenoso e plano da base no recife */
      var pf=smooth(420,980,x)*(1-smooth(2380,2920,x));
      y=y*(1-pf)+480*pf;
      /* terraco plano sob o arco da encosta: caminho nivelado pelo vao */
      var af=smooth(2780,3050,x)*(1-smooth(3450,3720,x));
      y=y*(1-af)+705*af;
      /* terraco plano da caverna, comecando antes da boca em arco */
      var cf=smooth(5150,5450,x)*(1-smooth(6920,7380,x));
      y=y*(1-cf)+1565*cf;
      return y;
    }
  }
  return FLOOR_PTS[FLOOR_PTS.length-1][1];
}
function depthOf(y){return Math.max(0,Math.round(300*Math.pow(clamp((y-90)/3630,0,1),1.15)))}
function zoneOf(x,d){
  if(x<2600)return 'Recife de Corais';
  if(x<4300)return 'Jardins de Coral e Anêmonas';
  if(x<5450)return 'Encosta Rochosa';
  if(x<7000)return 'Caverna de Cristal';
  if(x<9050)return 'Cânion Profundo';
  if(x<10300)return 'Borda do Abismo';
  if(x<12400)return 'Abismo Bioluminescente';
  if(x<15200)return 'Bioma Termal Vulcânico';
  if(x<17200)return 'Floresta de Algas Gigantes';
  if(x<18800)return 'Colinas de Anêmonas';
  if(x<19800)return 'Planície Gramínea';
  return 'Campo de Destroços';
}
function currentAt(x){return Math.sin(time*0.38+x*0.0016)*0.6+Math.sin(time*0.13+x*0.0004)*0.4}

/* ================= sprites ================= */
function loadImg(src){var i=new Image();i.src=src;return i}
var SPR={
  recife:loadImg('assets/recife.webp'),encosta:loadImg('assets/encosta.webp'),
  abismo:loadImg('assets/abismo.webp'),termal:loadImg('assets/termal.webp'),
  algas:loadImg('assets/algas.webp'),anemonas:loadImg('assets/anemonas.webp'),
  interior:loadImg('assets/interior.webp'),
  capsula:loadImg('assets/capsula.webp'),base:loadImg('assets/base.webp'),
  destrocoGrande:loadImg('assets/destroco-grande.webp'),
  destrocoPequeno:loadImg('assets/destroco-pequeno.webp'),
  rocha:loadImg('assets/rocha.webp'),kelp:loadImg('assets/kelp.webp'),
  anemona:loadImg('assets/anemona.webp'),coral:loadImg('assets/coral.webp'),
  cristalCiano:loadImg('assets/cristal-ciano.webp'),
  cristalRoxo:loadImg('assets/cristal-roxo.webp'),
  cogumelo:loadImg('assets/cogumelo.webp'),minerio:loadImg('assets/minerio.webp'),
  peixeBolha:loadImg('assets/peixe-bolha.webp'),
  peixeLanterna:loadImg('assets/peixe-lanterna.webp'),
  arraia:loadImg('assets/arraia.webp'),medusa:loadImg('assets/medusa.webp'),
  tubarao:loadImg('assets/tubarao.webp'),serpente:loadImg('assets/serpente.webp'),
  caranguejo:loadImg('assets/caranguejo.webp'),
  moduloHabitat:loadImg('assets/modulo-habitat.webp'),
  painelSolar:loadImg('assets/painel-solar.webp'),
  fabricadorBase:loadImg('assets/fabricador-base.webp'),
  refinador:loadImg('assets/refinador.webp'),
  purificador:loadImg('assets/purificador.webp'),
  canteiro:loadImg('assets/canteiro.webp'),
  armario:loadImg('assets/armario.webp'),
  sonar:loadImg('assets/sonar.webp'),
  suporteVida:loadImg('assets/suporte-vida.webp'),
  miniSub:loadImg('assets/mini-sub.webp'),
  geradorTermal:loadImg('assets/gerador-termal.webp'),
  biorreator:loadImg('assets/biorreator.webp'),
  aquario:loadImg('assets/aquario.webp'),
  laboratorio:loadImg('assets/laboratorio.webp'),
  isca:loadImg('assets/isca.webp'),
  marcador:loadImg('assets/marcador.webp'),
  recarga:loadImg('assets/recarga.webp'),
  drone:loadImg('assets/drone.webp'),
  depositoTeal:loadImg('assets/deposito-teal.webp'),
  depositoRoxo:loadImg('assets/deposito-roxo.webp'),
  depositoCobre:loadImg('assets/deposito-cobre.webp'),
  depositoPrata:loadImg('assets/deposito-prata.webp'),
  depositoOuro:loadImg('assets/deposito-ouro.webp'),
  depositoQuartzo:loadImg('assets/deposito-quartzo.webp'),
  chamineTermal:loadImg('assets/chamine-termal.webp'),
  vermesTubo:loadImg('assets/vermes-tubo.webp'),
  estalactite:loadImg('assets/estalactite.webp'),
  gramaMarinha:loadImg('assets/grama-marinha.webp'),
  conchas:loadImg('assets/conchas.webp'),
  detritos:loadImg('assets/detritos.webp'),
  coralCerebro:loadImg('assets/coral-cerebro.webp'),
  clusterAnemona:loadImg('assets/cluster-anemona.webp'),
  esponjasTubo:loadImg('assets/esponjas-tubo.webp'),
  peixeVeuSpr:loadImg('assets/peixe-veu-spr.webp'),
  peixeCoralSpr:loadImg('assets/peixe-coral-spr.webp'),
  baiacuSpr:loadImg('assets/baiacu-spr.webp'),
  sardinhaSpr:loadImg('assets/sardinha-spr.webp'),
  peixeBrasaSpr:loadImg('assets/peixe-brasa-spr.webp'),
  enguiaSpr:loadImg('assets/enguia-spr.webp'),
  eremitaSpr:loadImg('assets/eremita-spr.webp'),
  cavaloSpr:loadImg('assets/cavalo-spr.webp'),
  arraiaAreiaSpr:loadImg('assets/arraia-areia-spr.webp'),
  fragmentoObj:loadImg('assets/fragmento-obj.webp'),
  portaSelada:loadImg('assets/porta-selada.webp'),
  turbinaSpr:loadImg('assets/turbina-spr.webp'),
  transmissorSpr:loadImg('assets/transmissor-spr.webp'),
  docaSpr:loadImg('assets/doca-spr.webp'),
  helice:loadImg('assets/helice.webp'),
  ancora:loadImg('assets/ancora.webp'),
  arcoPedra:loadImg('assets/arco-pedra.webp'),
  salienciaPedra:loadImg('assets/saliencia-pedra.webp'),
  tunelPedra:loadImg('assets/tunel-pedra.webp'),
  salaHabitat:loadImg('assets/sala-habitat.webp'),
  corredor:loadImg('assets/corredor.webp'),
  cupula:loadImg('assets/cupula.webp'),
  escadaVertical:loadImg('assets/escada-vertical.webp'),
  fundacao:loadImg('assets/fundacao.webp'),
  janelaRedonda:loadImg('assets/janela-redonda.webp'),
  docaLua:loadImg('assets/doca-lua.webp'),
  antepara:loadImg('assets/antepara.webp'),
  reforco:loadImg('assets/reforco.webp')
};
/* modulos da base alinhados ao lado do habitat, sobre o plato */
var MODULES=[
 {id:'purificador',off:-792,w:212,nome:'Purificador de Água'},
 {id:'solar',off:-562,w:232,spr:'painelSolar',nome:'Painel Solar'},
 {id:'suporteVida',off:-322,w:222,nome:'Gerador de Oxigênio'},
 {id:'base',off:0,w:392,spr:'moduloHabitat',nome:'Módulo Habitat'},
 {id:'armario',off:302,w:172,nome:'Armário'},
 {id:'fabricadorBase',off:522,w:232,nome:'Fabricador da Base'},
 {id:'refinador',off:742,w:228,nome:'Refinador de Metais'},
 {id:'canteiro',off:962,w:232,nome:'Canteiro de Algas'},
 {id:'biorreator',off:1162,w:202,nome:'Biorreator'},
 {id:'aquario',off:1372,w:248,nome:'Aquário / Incubadora'},
 {id:'laboratorio',off:1602,w:238,nome:'Laboratório de Amostras'},
 {id:'recarga',off:1812,w:202,nome:'Estação de Recarga'},
 {id:'sonar',off:2002,w:212,nome:'Sonar da Base'},
 {id:'doca',off:2242,w:270,nome:'Doca do Mini-Sub'},
 {id:'transmissor',off:-1042,w:170,nome:'Transmissor de Energia'},
 {id:'bancoBaterias',off:-1242,w:190,nome:'Banco de Baterias'}
];
function moduleDef(id){for(var i=0;i<MODULES.length;i++)if(MODULES[i].id===id)return MODULES[i];return null}
function modulePos(id){
  if(!base)return null;var m=moduleDef(id);if(!m)return null;
  if(typeof extPos!=='undefined'&&extPos[id]){
    var ex=base.x+extPos[id].off,ey=floorY(ex)-(extPos[id].row?252:0);
    return {x:ex,y:ey-m.w*0.42,floor:ey,w:m.w,def:m};
  }
  if(typeof intPos!=='undefined'&&intPos[id]!==undefined){
    var ix=base.x+(intPos[id]-(totalSlots()-1)/2)*170;
    return {x:ix,y:floorY(base.x)-120,floor:floorY(base.x),w:m.w,def:m};
  }
  var x=base.x+m.off;return {x:x,y:floorY(x)-m.w*0.42,floor:floorY(x),w:m.w,def:m};
}
function powerGenRaw(){
  var solar=equip.solar?Math.round(40*(0.15+0.85*daylight)):0;
  var distante=equip.transmissor?1:0.53;
  return solar+Math.round((equip.geradorTermal?60:0)*distante)+
    Math.round((equip.turbina?28:0)*distante)+(bioFuel>0?35:0);
}
function powerGen(){
  var raw=powerGenRaw();
  /* banco de baterias cobre o deficit enquanto tiver carga */
  if(base&&baseBattery>1&&raw<powerUse())return powerUse();
  return raw;
}
var MODULE_USE={suporteVida:10,fabricadorBase:5,refinador:15,canteiro:5,purificador:10,
  sonar:10,aquario:10,laboratorio:10,recarga:10,biorreator:5,doca:5};
var MODULE_PRIORITY=['suporteVida','fabricadorBase','refinador','canteiro','purificador',
  'sonar','aquario','laboratorio','recarga','biorreator','doca'];
function modulePowered(id){
  if(!equip[id])return false;
  var gen=powerGen();
  for(var i=0;i<MODULE_PRIORITY.length;i++){
    var m=MODULE_PRIORITY[i];
    if(!equip[m])continue;
    if(gen>=MODULE_USE[m]){if(m===id)return true;gen-=MODULE_USE[m]}
    else if(m===id)return false;
  }
  return false;
}
function modulesOff(){
  return MODULE_PRIORITY.filter(function(m){return equip[m]&&!modulePowered(m)});
}
function powerUse(){
  var u=0;
  if(equip.fabricadorBase)u+=5;if(equip.refinador)u+=15;if(equip.purificador)u+=10;
  if(equip.canteiro)u+=5;if(equip.sonar)u+=10;if(equip.suporteVida)u+=10;
  if(equip.aquario)u+=10;if(equip.laboratorio)u+=10;if(equip.recarga)u+=10;
  if(equip.biorreator)u+=5;
  return u;
}
function powerFactor(){
  var g=powerGen(),u=powerUse();
  if(g<=0)return 0;
  return g>=u?1:Math.max(0.35,g/Math.max(1,u));
}
var DIVER={
  nado:[loadImg('assets/mergulhador-nado1.webp'),
        loadImg('assets/mergulhador-nado2.webp'),
        loadImg('assets/mergulhador-nado3.webp')],
  idle:loadImg('assets/idle.webp'),
  dash:loadImg('assets/dash.webp'),
  coletar:loadImg('assets/coletar.webp'),
  scanner:loadImg('assets/scanner.webp'),
  dano:loadImg('assets/dano.webp'),
  subir:loadImg('assets/subir.webp'),
  emPe:loadImg('assets/em-pe.webp'),
  andando:loadImg('assets/andando.webp'),
  andar:[1,2,3,4,5,6,7,8].map(function(i){
    return loadImg('assets/mergulhador-andar-'+i+'.webp')})
};
/* versões tingidas do minério pra cada metal */
var tintCache={};
function tinted(img,cor){
  var key=img.src+cor;
  if(tintCache[key])return tintCache[key];
  if(!img.complete||!img.naturalWidth)return img;
  var c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  var g=c.getContext('2d');g.drawImage(img,0,0);
  g.globalCompositeOperation='multiply';g.fillStyle=cor;g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='destination-in';g.drawImage(img,0,0);
  tintCache[key]=c;return c;
}
/* silhueta pre-renderizada (cor chapada + leve desfoque) pra camadas
   intermediarias e primeiro plano sem custo por frame */
var silCache={};
function silhouette(img,cor){
  if(!img||!(img.naturalWidth||img.width))return img;
  var key=(img.src||'c')+cor;
  if(silCache[key])return silCache[key];
  var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  var sc=Math.min(1,300/iw);
  var c=document.createElement('canvas');
  c.width=Math.max(2,Math.round(iw*sc));c.height=Math.max(2,Math.round(ih*sc));
  var g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);
  g.globalCompositeOperation='source-in';g.fillStyle=cor;g.fillRect(0,0,c.width,c.height);
  var c2=document.createElement('canvas');c2.width=c.width;c2.height=c.height;
  var g2=c2.getContext('2d');
  try{g2.filter='blur(2.5px)'}catch(e){}
  g2.drawImage(c,0,0);
  silCache[key]=c2;return c2;
}
/* fundo com bordas laterais em degradê: emenda sem espelhar landmarks */
var featherCache={};
function featheredBg(img){
  if(!img.complete||!img.naturalWidth)return null;
  if(featherCache[img.src])return featherCache[img.src];
  var c=document.createElement('canvas');
  c.width=img.naturalWidth;c.height=img.naturalHeight;
  var g=c.getContext('2d');g.drawImage(img,0,0);
  g.globalCompositeOperation='destination-out';
  var fw=c.width*0.16;
  var gl=g.createLinearGradient(0,0,fw,0);
  gl.addColorStop(0,'rgba(0,0,0,1)');gl.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gl;g.fillRect(0,0,fw,c.height);
  var gr=g.createLinearGradient(c.width-fw,0,c.width,0);
  gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');
  g.fillStyle=gr;g.fillRect(c.width-fw,0,fw,c.height);
  /* faixa inferior pintada some na neblina: nao vira um segundo chao */
  var gb=g.createLinearGradient(0,c.height*0.62,0,c.height);
  gb.addColorStop(0,'rgba(0,0,0,0)');gb.addColorStop(1,'rgba(0,0,0,0.92)');
  g.fillStyle=gb;g.fillRect(0,c.height*0.62,c.width,c.height*0.38);
  featherCache[img.src]=c;return c;
}
function drawSprite(img,x,y,w,flip,rot,alpha){
  if(!img||!(img.naturalWidth||img.width))return;
  var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  var h=w*ih/iw;
  ctx.save();ctx.translate(x,y);
  if(rot)ctx.rotate(rot);
  if(flip)ctx.scale(-1,1);
  if(alpha!==undefined)ctx.globalAlpha=alpha;
  ctx.drawImage(img,-w/2,-h/2,w,h);
  ctx.restore();
  return h;
}
