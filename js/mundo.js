/* ================= mundo ================= */
function addNode(item,x,kind,dy){addNodeAt(item,x,floorY(x)+(dy===undefined?-30:dy),kind)}
function addNodeAt(item,x,y,kind){
  /* cada deposito tem 3 cargas: cheio -> parcial -> esgotado, renascendo carga a carga */
  nodes.push({item:item,x:x,y:y,kind:kind||'minerio',charges:3,maxCharges:3,regenT:0,
    regenEvery:x<3400?100:(x<7600?120:145),ph:rr(0,6.28),s:rr(.88,1.12),pingT:0});
}
/* Formacoes de pedra: o desenho E a colisao. Cada sprite tem elipses que
   acompanham as partes solidas visiveis e deixam o vao (arco/tunel) livre.
   Fracoes medidas nos pixels dos sprites: [cx/w, cyDoFundo/h, rx/w, ry/h] */
var FORM_ASPECT={arco:0.676,saliencia:0.648,tunel:0.713};
var FORM_COLLIDERS={
  arco:[[-0.01,0.74,0.44,0.25],[-0.34,0.05,0.13,0.07],[0.32,0.05,0.135,0.07]],
  saliencia:[[0,0.62,0.47,0.30],[0.08,0.34,0.30,0.18]],
  tunel:[[0,0.80,0.48,0.20],[0,0.18,0.48,0.20]]
};
function addFormation(kind,x,yBottom,w,flip){
  var h=w*FORM_ASPECT[kind];
  formations.push({kind:kind,x:x,yBottom:yBottom,w:w,h:h,flip:!!flip,ph:rr(0,6.28)});
  FORM_COLLIDERS[kind].forEach(function(c){
    rocks.push({x:x+(flip?-c[0]:c[0])*w,y:yBottom-c[1]*h,rx:c[2]*w,ry:c[3]*h});
  });
  return {x:x,yBottom:yBottom,w:w,h:h,top:yBottom-h};
}
function addGuide(x,y,r){guides.push({x:x,y:y,r:r||170,ph:rr(0,6.28)})}
function addCurrent(x,y,r,fx,fy){currents.push({x:x,y:y,r:r,fx:fx,fy:fy||0})}
function buildWorld(){
  seed=987654;nodes=[];critters=[];rocks=[];decor=[];particles=[];fragments=[];wrecks=[];
  groups=[];doors=[];markers=[];bait=null;dashTrail=[];sonarRings=[];
  formations=[];guides=[];currents=[];fgDecor=[];
  var i,x;
  /* recursos em veios e canteiros naturais, bem espalhados pelo mar maior:
     nada de pilha de recurso junto da capsula — explorar leva tempo */
  function vein(item,cx,n,kind,dy,gap){
    for(var j=0;j<n;j++){
      var vx=cx+(j-(n-1)/2)*(gap||rr(74,118))+rr(-16,16);
      addNode(item,vx,kind,dy);
    }
  }
  function veins(item,centers,nMin,nMax,kind,dy){
    centers.forEach(function(cx){vein(item,cx+rr(-90,90),Math.round(rr(nMin,nMax)),kind,dy)});
  }
  /* recife / plato da base: o suficiente pra comecar, andando bastante */
  vein('titanio',920,2);vein('titanio',1620,2);vein('titanio',2280,1);
  vein('quartzo',1260,1,'minerio',-24);vein('quartzo',2060,1,'minerio',-24);
  vein('fibra',820,2,'planta',-46);vein('fibra',1920,2,'planta',-46);vein('fibra',2560,1,'planta',-46);
  vein('coral',720,1,'planta',-30);vein('coral',1520,1,'planta',-30);vein('coral',2420,1,'planta',-30);
  vein('sal',1080,1,'minerio',-13);vein('sal',1880,1,'minerio',-13);
  vein('cobre',2780,2);vein('cobre',3080,1);
  /* encosta -> caverna -> descida -> abismo, veios cada vez mais raros */
  veins('titanio',[3450,4350,5250,6150,7250,8350,9550,10650],1,2);
  veins('cobre',[3650,4750,5850,6950,8050,9250,10450],1,2);
  veins('quartzo',[3850,5050,6250,7450,8650,9850,10950],1,1,'minerio',-24);
  veins('fibra',[3250,4150],1,2,'planta',-46);
  veins('coral',[3350,4550,5650],1,1,'planta',-30);
  veins('sal',[3550,4650],1,1,'minerio',-13);
  veins('cogumelo',[5920,6520,7620,8720,10220,11220,11920],2,2,'planta',-34);
  veins('prata',[6050,7050,8050,9050,10050,11050],1,2);
  veins('ouro',[8850,9850,10850,11650],1,1);
  vein('rubi',11050,1,'minerio',-30);vein('rubi',11650,1,'minerio',-30);
  vein('rubi',12150,1,'minerio',-30);
  /* bioma termal: rico e perigoso */
  veins('ouro',[13050,13950,14750],1,2);veins('prata',[13450,14450],1,2);
  vein('rubi',14150,1,'minerio',-30);veins('cobre',[12850,14950],1,1);
  veins('cogumelo',[13350,14550],1,2,'planta',-34);
  /* floresta de algas gigantes */
  veins('fibra',[15650,16350,16950],2,2,'planta',-46);
  veins('coral',[15950,16750],1,1,'planta',-30);
  veins('quartzo',[16150,17050],1,1,'minerio',-30);vein('titanio',16650,2);
  /* colinas de anemonas + planicie graminea */
  veins('coral',[17550,18250],1,2,'planta',-30);
  veins('sal',[17850,18650,19350],1,1,'minerio',-18);
  veins('quartzo',[18050,19050],1,1,'minerio',-30);
  veins('cobre',[18450,19550],1,2);veins('fibra',[19150,19650],1,2,'planta',-46);
  /* campo de destrocos */
  veins('titanio',[20050,20550],2,2);veins('cobre',[20250,20650],1,2);
  vein('prata',20450,1);vein('ouro',20650,1);
  /* ===== pedras exploraveis: rotas por baixo, por cima e por dentro =====
     Pedra em primeiro plano (detalhada, com sombra) e solida e colide igual
     ao desenho; pedra de fundo e apagada e so cenario. Vaos tem luz e
     plantas guiando, pra entrada e saida serem obvias. */
  /* bolsao a esquerda da capsula: explorar pra tras tambem recompensa */
  addFormation('arco',340,floorY(340)+16,560,false);
  addGuide(340,floorY(340)-120,150);
  addNode('sal',165,'minerio',-18);addNode('coral',120,'planta',-34);
  /* logo depois do inicio: arco grande na encosta, rota baixa pelo vao
     ou rota alta pelas saliencias com bolsao de quartzo e cobre */
  addFormation('saliencia',2880,400,460,false);
  addFormation('arco',3220,floorY(3220)+18,760,false);
  addGuide(3220,floorY(3220)-150,210);
  addCurrent(3220,floorY(3220)-150,270,58,0);
  addNode('cobre',3220,'minerio',-30);
  addFormation('saliencia',3680,500,500,true);
  addNodeAt('quartzo',3600,182);addNodeAt('cobre',3770,182);
  addFormation('saliencia',4080,650,480,false);
  addNodeAt('titanio',4080,342);
  /* encosta: prateleira alta e tunel-janela com cache dentro */
  addFormation('saliencia',4550,1010,540,true);
  addNodeAt('fibra',4550,672,'planta');
  addFormation('tunel',5050,floorY(5050)+16,700,false);
  addGuide(5050,floorY(5050)-245,170);
  addCurrent(5050,floorY(5050)-245,240,-46,0);
  addNodeAt('cobre',4980,floorY(5050)-215);addNodeAt('quartzo',5130,floorY(5050)-215);
  /* caverna luminosa: boca em arco, teto de saliencias (galeria por cima
     com prata e cogumelo), saida pelo tunel-janela ou por cima do teto */
  addFormation('arco',5620,floorY(5620)+16,640,false);
  addGuide(5620,floorY(5620)-140,190);
  addCurrent(5620,floorY(5620)-140,250,48,0);
  addFormation('saliencia',6050,1310,580,false);
  addFormation('saliencia',6500,1310,580,true);
  addFormation('saliencia',6950,1310,580,false);
  addNodeAt('cogumelo',6050,945,'planta');addNodeAt('prata',6500,940);
  addNodeAt('quartzo',6950,945);
  addFormation('tunel',7180,floorY(7180)+16,760,true);
  addGuide(7180,floorY(7180)-265,180);
  addCurrent(7180,floorY(7180)-265,260,62,14);
  /* recompensa perto da fonte termal: ouro e prata, mas a agua queima */
  addNode('ouro',6680,'minerio',-30);addNode('prata',6440,'minerio',-30);
  /* descida: prateleira, passagem sob saliencias com bolsao embaixo
     e rota alta por cima com prata e ouro */
  addFormation('saliencia',7520,1560,520,false);
  addNodeAt('quartzo',7520,1245);
  addFormation('saliencia',8280,2020,600,true);
  addFormation('saliencia',8720,2240,600,false);
  addNodeAt('prata',8280,1650);addNodeAt('ouro',8720,1870);
  addGuide(8500,2250,200);
  addCurrent(8500,2280,300,52,20);
  addNode('prata',8850,'minerio',-30);
  /* borda do abismo: prateleira sobre o fragmento do traje */
  addFormation('saliencia',9520,2720,540,true);
  addNodeAt('ouro',9520,2385);
  /* abismo: anel de pedra com rubi dentro da janela, arco com rubi
     embaixo e prateleira alta com ouro */
  addFormation('tunel',10520,floorY(10520)+18,860,false);
  addGuide(10520,floorY(10520)-300,210);
  addCurrent(10520,floorY(10520)-300,280,-54,0);
  addNodeAt('rubi',10520,floorY(10520)-255);
  addFormation('arco',11860,floorY(11860)+18,740,true);
  addGuide(11860,floorY(11860)-150,190);
  addNode('rubi',11860,'minerio',-30);
  addFormation('saliencia',12080,3340,460,false);
  addNodeAt('ouro',12080,3055);
  /* ===== leste: termal -> algas -> anemonas -> planicie -> destrocos ===== */
  addFormation('tunel',13600,floorY(13600)+18,820,false);
  addGuide(13600,floorY(13600)-300,210);
  addCurrent(13600,floorY(13600)-300,280,64,-10);
  addNodeAt('ouro',13600,floorY(13600)-255);
  addFormation('arco',14800,floorY(14800)+18,740,true);
  addGuide(14800,floorY(14800)-150,190);
  addFormation('saliencia',15800,1900,560,false);
  addNodeAt('quartzo',15800,1560);
  addFormation('saliencia',16600,1650,540,true);
  addNodeAt('fibra',16600,1320,'planta');
  addCurrent(16200,floorY(16200)-320,320,72,0);
  addGuide(16200,floorY(16200)-320,190);
  addFormation('arco',17800,floorY(17800)+16,680,false);
  addGuide(17800,floorY(17800)-140,190);
  addNode('coral',17800,'planta',-34);
  addFormation('saliencia',19000,880,520,false);
  addNodeAt('sal',19000,575);
  addCurrent(19000,floorY(19000)-240,280,-58,0);
  addFormation('tunel',19900,floorY(19900)+16,760,true);
  addGuide(19900,floorY(19900)-265,190);
  addNodeAt('prata',19900,floorY(19900)-225);
  /* decoracao em clusters naturais: ancora grande + satelites + preenchimento
     pequeno, em fileira de tras (menor, azulada) e da frente; cada bioma com
     seu conjunto proprio. Plato da base mais aberto. */
  var BIOME_DECOR=[
    [3200,['coralCerebro','clusterAnemona','esponjasTubo','coral','anemona','kelp','conchas']],
    [5450,['clusterAnemona','coral','anemona','kelp','coralCerebro','esponjasTubo']],
    [7000,['cristalCiano','anemona','cogumelo','clusterAnemona','cristalRoxo']],
    [10300,['cristalRoxo','cogumelo','anemona','cristalCiano','clusterAnemona']],
    [12400,['cristalRoxo','cogumelo','clusterAnemona','cristalCiano']],
    [15200,['chamineTermal','vermesTubo','chamineTermal','vermesTubo','cristalRoxo']],
    [17200,['kelp','kelp','gramaMarinha','anemona','coral']],
    [18800,['clusterAnemona','anemona','clusterAnemona','coral','conchas']],
    [19800,['gramaMarinha','gramaMarinha','kelp','conchas','coral']],
    [99999,['detritos','gramaMarinha','conchas','kelp','detritos']]
  ];
  function decorSet(x){
    for(var bi=0;bi<BIOME_DECOR.length;bi++)if(x<BIOME_DECOR[bi][0])return BIOME_DECOR[bi][1];
    return BIOME_DECOR[BIOME_DECOR.length-1][1];
  }
  function addDecor(type,x,row,scale){
    var kelpBoost=(type==='kelp')?(x>15200&&x<17200?2.5:1.22):1;
    decor.push({x:x,y:floorY(x)+6+(row<0?-14:10),type:type,row:row,
      s:scale*kelpBoost,ph:rr(0,6.28),flip:rnd()<0.5});
  }
  for(x=160;x<W-100;x+=rr(300,560)){
    if(x>560&&x<2740&&rnd()<0.62)continue; /* plato da base aberto */
    var set=decorSet(x);
    var anchor=set[Math.floor(rnd()*set.length)];
    var row=rnd()<0.42?-1:1;
    addDecor(anchor,x,row,rr(.8,1.14));
    var sats=2+Math.floor(rnd()*3);
    for(var sj=0;sj<sats;sj++){
      var sx2=x+rr(-190,190);
      if(sx2<90||sx2>W-90)continue;
      var st2=set[Math.floor(rnd()*set.length)];
      addDecor(st2,sx2,rnd()<0.5?-1:1,rr(.4,.72));
    }
    /* preenchimento pequeno: conchas, grama, pedrinhas */
    if(rnd()<0.75){
      var fill=(x>12400&&x<15200)?'vermesTubo':(rnd()<0.55?'conchas':'gramaMarinha');
      addDecor(fill,x+rr(-240,240),1,rr(.34,.55));
    }
  }
  /* teto da caverna: estalactites com cristais penduradas das saliencias */
  [5850,6280,6720,7120].forEach(function(cx){
    decor.push({x:cx+rr(-70,70),y:1185,type:'estalactite',row:-1,ceil:1,
      s:rr(.8,1.15),ph:rr(0,6.28),flip:rnd()<0.5});
  });
  /* campo de destrocos: ancora e helice como marcos do bioma */
  decor.push({x:19680,y:floorY(19680)+8,type:'ancora',row:1,s:1.15,ph:1.2,flip:false});
  decor.push({x:20580,y:floorY(20580)+8,type:'helice',row:1,s:1.25,ph:2.4,flip:true});
  decor.push({x:20260,y:floorY(20260)+8,type:'detritos',row:-1,s:1.0,ph:0.6,flip:false});
  /* primeiro plano ocasional: silhueta grande e desfocada passando na frente */
  fgDecor=[];
  for(x=900;x<W-300;x+=rr(1500,2400)){
    var fset=decorSet(x);
    fgDecor.push({x:x,type:fset[Math.floor(rnd()*fset.length)],s:rr(1.9,2.6),ph:rr(0,6.28),flip:rnd()<0.5});
  }
  /* destrocos, fragmentos, compartimentos selados e fontes */
  wrecks=[
    {x:2380,sprite:'destrocoPequeno',w:380,flip:true,nome:'Destroço do recife'},
    {x:3980,sprite:'destrocoPequeno',w:440,flip:false,nome:'Destroço da encosta'},
    {x:7980,sprite:'destrocoPequeno',w:480,flip:true,nome:'Destroço da descida'},
    {x:11280,sprite:'destrocoGrande',w:660,flip:false,nome:'Grande destroço do abismo'},
    {x:14200,sprite:'destrocoPequeno',w:480,flip:false,nome:'Destroço termal'},
    {x:17600,sprite:'destrocoPequeno',w:440,flip:true,nome:'Destroço das anêmonas'},
    {x:20150,sprite:'destrocoGrande',w:700,flip:true,nome:'Nave caída do campo de destroços'}
  ];
  wrecks.forEach(function(w){w.y=floorY(w.x)-w.w*0.24});
  fragments=[
    {id:'scannerPickup',x:3900,y:floorY(3900)-95,ic:'📡',nome:'Scanner Danificado',pickup:1,done:0,ph:0},
    {id:'pesPato',x:4200,y:floorY(4200)-90,ic:'🦶',nome:'Fragmento: Pés de Pato',done:0,ph:1},
    {id:'refinador',x:4420,y:floorY(4420)-90,ic:'🔥',nome:'Fragmento: Refinador',done:0,ph:2},
    {id:'faca',x:6180,y:floorY(6180)-85,ic:'🔪',nome:'Fragmento: Faca',done:0,ph:3},
    {id:'sonar',x:6620,y:floorY(6620)-85,ic:'📡',nome:'Fragmento: Sonar',done:0,ph:4},
    {id:'termal',x:6480,y:floorY(6480)-150,ic:'🌋',nome:'Fragmento: Gerador Termal',done:0,ph:5},
    {id:'lanterna',x:6940,y:floorY(6940)-85,ic:'🔦',nome:'Fragmento: Lanterna',done:0,ph:6},
    {id:'submersivel',x:7620,y:floorY(7620)-100,ic:'🛸',nome:'Fragmento: Mini-Submersível',done:0,ph:7},
    {id:'tanque',x:7980,y:floorY(7980)-125,ic:'🫧',nome:'Fragmento: Tanque Maior',done:0,ph:8},
    {id:'cortador',x:8260,y:floorY(8260)-95,ic:'⚡',nome:'Fragmento: Cortador de Plasma',done:0,ph:9},
    {id:'traje',x:9580,y:floorY(9580)-95,ic:'🥽',nome:'Fragmento: Traje Reforçado',done:0,ph:10},
    {id:'drone',x:11020,y:floorY(11020)-300,ic:'🎥',nome:'Fragmento: Drone Câmera',done:0,ph:11},
    {id:'propulsor',x:11460,y:floorY(11460)-330,ic:'🚀',nome:'Fragmento: Propulsor',done:0,ph:12},
    {id:'construtoraPickup',x:2380,y:floorY(2380)-95,ic:'🏗️',nome:'Ferramenta Construtora Danificada',pickup:1,done:0,ph:13},
    {id:'turbina',x:14200,y:floorY(14200)-110,ic:'🌀',nome:'Fragmento: Turbina de Fluxo',done:0,ph:14},
    {id:'transmissor',x:15800,y:floorY(15800)-330,ic:'📶',nome:'Fragmento: Transmissor de Energia',done:0,ph:15},
    {id:'coletor',x:17600,y:floorY(17600)-100,ic:'🧫',nome:'Fragmento: Coletor de Amostras',done:0,ph:16},
    {id:'doca',x:19000,y:floorY(19000)-330,ic:'⚓',nome:'Fragmento: Doca do Mini-Sub',done:0,ph:17},
    {id:'subVel',x:20100,y:floorY(20100)-140,ic:'🏎️',nome:'Fragmento: Propulsão do Mini-Sub',done:0,ph:18},
    {id:'subCarga',x:20450,y:floorY(20450)-120,ic:'📦',nome:'Fragmento: Compartimento de Carga',done:0,ph:19}
  ];
  doors=[
    {x:8085,y:floorY(8085)-92,open:0,nome:'Compartimento selado',loot:{prata:2,ouro:1},ph:1},
    {x:11405,y:floorY(11405)-98,open:0,nome:'Compartimento selado do abismo',loot:{rubi:1,ligaPrata:1},ph:2},
    {x:14350,y:floorY(14350)-98,open:0,nome:'Compartimento termal selado',loot:{ouro:2,rubi:1},ph:3},
    {x:20280,y:floorY(20280)-105,open:0,nome:'Cofre da nave caída',loot:{nucleoEnergia:1,ouro:1},ph:4}
  ];
  vents=[
    {x:6320,type:'ar'},{x:8520,type:'ar'},{x:9880,type:'ar'},
    {x:16200,type:'ar'},{x:18400,type:'ar'},{x:19600,type:'ar'},
    {x:6560,type:'termal'},
    {x:13200,type:'termal'},{x:13850,type:'termal'},
    {x:14600,type:'termal'},{x:15050,type:'termal'}
  ];
  vents.forEach(function(v){v.y=floorY(v.x);v.ph=rr(0,6.28)});
  /* vida marinha: peixes espalhados, em trios e cardumes; predadores solitarios
     com territorio proprio, bem longe um do outro */
  function addGroup(type,cx,cy,n,sp,range){
    var g={type:type,hx:cx,hy:cy,ph:rr(0,6.28),range:range||rr(280,520),dir:1,sp:sp};
    groups.push(g);
    for(var j=0;j<n;j++){
      var col=j%3,row=Math.floor(j/3);
      critters.push({type:type,group:g,
        slotX:(col-1)*120+row*64,slotY:(row-((n-1)/6))*78+(j%2)*30-15,
        x:cx+(col-1)*120,y:cy+row*64,hx:cx,hy:cy,vx:0,vy:0,ph:rr(0,6.28),swimPh:rr(0,6.28),s:rr(.8,1.18),
        dir:1,rot:0,sp:sp*rr(.9,1.1),hp:3,biteCd:0,fleeT:0,respawnT:0,fade:1});
    }
    return g;
  }
  /* zona calma (capsula + plato da base, x<CALM_X): so individuos isolados
     ocasionais nas bordas, sem cardume nem trio; a densidade cresce ao
     se afastar da base ate o normal do bioma */
  addGroup('peixeBolha',340,300,1,42,140);
  addGroup('peixeBolha',2320,330,1,42,150);
  /* anel de transicao fora do plato: trio pequeno, patrulha curta pra
     nao invadir a zona calma */
  addGroup('peixeBolha',2880,320,3,46,130);
  addGroup('peixeLanterna',4280,770,3,58,360);
  addGroup('peixeLanterna',6120,1310,5,60,330);
  addGroup('peixeLanterna',7620,1760,3,58,380);
  addGroup('peixeLanterna',9020,2420,1,56,300);
  addGroup('arraia',3120,400,1,40,200);
  addGroup('arraia',5220,1060,1,42,500);
  addGroup('arraia',7020,1410,1,42,440);
  addGroup('medusa',6050,1390,1,16,120);
  addGroup('medusa',6820,1420,1,16,120);
  addGroup('medusa',8520,2140,1,16,140);
  addGroup('medusa',10120,3180,1,16,150);
  addGroup('medusa',11520,3340,1,16,150);
  addGroup('tubarao',4580,990,1,86,560);
  addGroup('tubarao',7380,1510,1,88,540);
  addGroup('tubarao',9080,2560,1,90,520);
  addGroup('serpente',10780,3310,1,96,520);
  addGroup('serpente',11980,3390,1,98,460);
  /* especies de cada bioma: cardumes, fundos e predadores solitarios */
  addGroup('peixeVeu',3180,430,3,48,160);
  addGroup('peixeCoral',3400,560,3,52,300);
  addGroup('baiacuAreia',3580,560,1,34,220);
  addGroup('sardinhaPrisma',4650,980,7,66,420);
  addGroup('peixeBrasa',13400,3250,5,62,380);
  addGroup('peixeBrasa',14850,3050,3,60,320);
  addGroup('medusaAmbar',14050,3320,1,16,140);
  addGroup('tubaraoCinzas',14400,3300,1,92,540);
  addGroup('enguiaKelp',16200,2050,1,54,460);
  addGroup('peixeVeu',17650,1300,6,50,400);
  addGroup('raiaVidro',18100,1180,1,42,480);
  addGroup('sardinhaPrisma',19250,880,8,68,460);
  addGroup('peixeCoral',19650,920,3,52,300);
  addGroup('tubarao',20350,900,1,88,520);
  addGroup('cavaloMarinho',16050,2150,2,20,170);
  addGroup('cavaloMarinho',18050,1240,2,20,170);
  /* camadas de vida: cardume decorativo/comestivel em quase todo bioma
     (fora da zona calma do inicio) */
  addGroup('peixeVeu',8350,2380,4,50,360);
  addGroup('peixeLanterna',10850,3180,3,56,340);
  addGroup('peixeLanterna',16350,1920,3,54,340);
  addGroup('peixeCoral',19150,1010,3,52,300);
  addGroup('baiacuAreia',6850,1430,1,34,220);
  addGroup('enguiaKelp',17050,1720,1,54,420);
  [1150,19350].forEach(function(cx){
    critters.push({type:'caranguejoEremita',group:null,slotX:0,slotY:0,x:cx,y:floorY(cx)-18,
      hx:cx,hy:0,vx:0,vy:0,ph:rr(0,6.28),swimPh:0,dir:1,rot:0,sp:17,hp:2,biteCd:0,fleeT:0,respawnT:0,fade:1,s:rr(.85,1.1)});
  });
  [820,2320,3420,4820,6220,7820,9620].forEach(function(cx){
    var x=cx+rr(-140,140);
    critters.push({type:'caranguejo',group:null,slotX:0,slotY:0,x:x,y:floorY(x)-18,
      hx:x,hy:0,vx:0,vy:0,ph:rr(0,6.28),swimPh:0,dir:1,rot:0,sp:22,hp:2,s:rr(.8,1.15),biteCd:0,fleeT:0,respawnT:0,fade:1});
  });
  [13150,14050,14950].forEach(function(cx){
    critters.push({type:'caranguejoTermal',group:null,slotX:0,slotY:0,x:cx,y:floorY(cx)-18,
      hx:cx,hy:0,vx:0,vy:0,ph:rr(0,6.28),swimPh:0,dir:1,rot:0,sp:20,hp:2,s:rr(.8,1.15),biteCd:0,fleeT:0,respawnT:0,fade:1});
  });
  [15950,17950,19350,20250].forEach(function(cx){
    critters.push({type:'caranguejo',group:null,slotX:0,slotY:0,x:cx,y:floorY(cx)-18,
      hx:cx,hy:0,vx:0,vy:0,ph:rr(0,6.28),swimPh:0,dir:1,rot:0,sp:22,hp:2,s:rr(.8,1.15),biteCd:0,fleeT:0,respawnT:0,fade:1});
  });
  for(i=0;i<340;i++){x=rr(0,W);particles.push({x:x,y:rr(90,Math.max(300,floorY(x)-30)),r:rr(.8,2.6),ph:rr(0,6.28)})}
}
buildWorld();

/* ================= som ================= */
var AC=null;
function audio(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}
  if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f0,f1,dur,type,vol){
  if(!soundOn||!audio())return;
  var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+dur+.02);
}
var sfx={
  collect:function(){tone(660,990,.14,'sine',.12)},
  catchFish:function(){tone(520,880,.16,'triangle',.14)},
  craft:function(){tone(523,523,.12,'triangle',.13);setTimeout(function(){tone(784,1046,.2,'triangle',.13)},110)},
  build:function(){tone(196,392,.35,'triangle',.16);setTimeout(function(){tone(587,880,.3,'triangle',.13)},180)},
  dash:function(){tone(300,900,.22,'sawtooth',.045)},
  hurt:function(){tone(160,60,.28,'sawtooth',.16)},
  eat:function(){tone(300,520,.18,'triangle',.12)},
  warn:function(){tone(880,880,.12,'square',.05)},
  discover:function(){tone(880,1318,.3,'sine',.1)},
  knife:function(){tone(1200,300,.12,'sawtooth',.06)},
  scanTick:function(){tone(1180,1180,.05,'square',.035)},
  unlock:function(){[659,880,1175].forEach(function(f,i){setTimeout(function(){tone(f,f,.22,'triangle',.12)},i*120)})}
};

/* ================= UI helpers ================= */
function $(id){return document.getElementById(id)}
function toast(msg,cls){
  if(typeof showCraftFeedback==='function'&&!$('craftModal').classList.contains('hidden'))
    showCraftFeedback(msg,cls);
  if(typeof showPanelFeedback==='function'){
    if(!$('machineModal').classList.contains('hidden'))showPanelFeedback('machine',msg,cls);
    else if(!$('invModal').classList.contains('hidden'))showPanelFeedback('inv',msg,cls);
  }
  var d=document.createElement('div');d.className='toast '+(cls||'');d.textContent=msg;
  $('toasts').appendChild(d);
  setTimeout(function(){d.style.opacity='0';d.style.transition='opacity .4s'},2800);
  setTimeout(function(){d.remove()},3300);
  while($('toasts').children.length>3)$('toasts').firstChild.remove();
}
function discover(id){
  if(discovered[id])return;discovered[id]=1;
  var e=null;CATALOG.forEach(function(c){if(c.id===id)e=c});
  if(e){toast('Novo no catálogo: '+e.nome,'gold');sfx.discover()}
}
function invWeight(){
  var w=0;Object.keys(ITEMS).forEach(function(k){w+=inv[k]*(ITEM_WEIGHT[k]||1)});return w;
}
function capacity(){return inSub?(equip.subCarga?62:40):(equip.mochila?34:24)}
function fits(item,n){return invWeight()+(ITEM_WEIGHT[item]||1)*(n||1)<=capacity()}
function addRawFish(n){
  if(inv.peixeCru<=0){spoilT=240;spoilWarned=false}
  else spoilT=Math.max(spoilT,150);
  inv.peixeCru+=n;
}
function refreshInv(){
  var box=$('inv');box.innerHTML='';
  var cap=document.createElement('button');cap.className='chip';
  var wNow=invWeight(),capNow=capacity();
  cap.innerHTML='🎒 '+wNow+'/'+capNow+(inSub?' (mini-sub)':'')+' · Inventário';
  cap.setAttribute('aria-label','Abrir inventário');
  cap.onclick=function(){if(typeof openInventory==='function')openInventory()};
  if(wNow>=capNow)cap.style.borderColor='rgba(244,63,94,.8)';
  box.appendChild(cap);
  var bi=$('btnInv');if(bi)bi.textContent='🎒 Inventário '+wNow+'/'+capNow;
  Object.keys(ITEMS).forEach(function(k){
    if(!inv[k])return;
    var consumable=['peixeAssado','peixeCru','peixeEstragado','agua','kit','isca','marcador','bateria','racao','tanqueReserva'].indexOf(k)>=0;
    var el=document.createElement(consumable?'button':'div');
    el.className='chip';
    el.innerHTML='<span class="sw" style="background:'+ITEMS[k].cor+'"></span>'+
      ITEMS[k].nome+' ×'+inv[k]+
      (k==='peixeCru'?' · estraga em '+Math.ceil(spoilT)+' s':'')+
      (consumable?' · usar':'');
    if(consumable)el.onclick=function(){useItem(k)};
    box.appendChild(el);
  });
  var canCraft=RECIPES.some(function(r){return recipeState(r)==='ok'});
  $('craftDot').classList.toggle('hidden',!canCraft);
  $('btnSonar').classList.toggle('hidden',!equip.sonar);
  $('btnDrone').classList.toggle('hidden',!equip.drone);
  $('btnDrone').textContent=droneMode?'Recolher drone':'Drone';
}
function useItem(k){
  if(!inv[k]||!playing)return;
  if(modalOpen&&$('invModal').classList.contains('hidden'))return;
  if(k==='peixeAssado'){inv[k]--;P.fome=Math.min(100,P.fome+55);
    buff={t:90,speed:1.12,o2:0.8,nome:'Bem alimentado'};buffEver=true;
    toast('Peixe assado: fome +55 · buff 90 s (nado +12%, O₂ −20%)','gold');checkQuests()}
  else if(k==='racao'){inv[k]--;P.fome=Math.min(100,P.fome+70);
    buff={t:150,speed:1.18,o2:0.7,nome:'Ração energética'};buffEver=true;
    toast('Ração energética: fome +70 · buff 150 s (nado +18%, O₂ −30%)','gold');checkQuests()}
  else if(k==='tanqueReserva'){inv[k]--;P.o2=Math.min(P.o2max,P.o2+45);
    toast('Tanque reserva: oxigênio +45','gold')}
  else if(k==='peixeCru'){inv[k]--;P.fome=Math.min(100,P.fome+22);P.sede=Math.max(0,P.sede-6);toast('Peixe cru: fome +22, sede −6 (asse pra ganhar buff)')}
  else if(k==='peixeEstragado'){inv[k]--;P.fome=Math.min(100,P.fome+15);P.vida=Math.max(1,P.vida-8);
    toast('Peixe estragado: fome +15, vida −8. Melhor usar no biorreator','bad')}
  else if(k==='agua'){inv[k]--;P.sede=Math.min(100,P.sede+60);toast('Água filtrada: sede +60')}
  else if(k==='kit'){inv[k]--;P.vida=Math.min(100,P.vida+50);toast('Kit médico: vida +50')}
  else if(k==='isca'){inv[k]--;throwBait()}
  else if(k==='marcador'){if(!placeMarker())return;inv[k]--}
  else if(k==='bateria'){
    if(subEnergy>=96&&droneBattery>=96&&cutterBatt>=96){toast('Mini-sub, drone e cortador já estão carregados');return}
    inv[k]--;inv.bateriaVazia++;
    subEnergy=Math.min(100,subEnergy+55);droneBattery=Math.min(100,droneBattery+55);
    cutterBatt=Math.min(100,cutterBatt+55);
    toast('Bateria usada: mini-sub/drone/cortador +55');
  }
  else return;
  sfx.eat();refreshInv();
  if(!$('invModal').classList.contains('hidden')&&typeof renderInventory==='function')renderInventory();
}
function canAfford(r){return Object.keys(r.custo).every(function(k){return inv[k]>=r.custo[k]})}
function nearPod(){return Math.hypot(P.x-POD.x,P.y-POD.y)<340}
function baseArea(){
  if(!base)return false;
  var mn=-980,mx=2220;
  if(typeof extPos!=='undefined')Object.keys(extPos).forEach(function(k){
    mn=Math.min(mn,extPos[k].off-420);mx=Math.max(mx,extPos[k].off+420)});
  if(typeof structPieces!=='undefined')structPieces.forEach(function(p){
    mn=Math.min(mn,p.off-460);mx=Math.max(mx,p.off+460)});
  return P.x>base.x+mn&&P.x<base.x+mx&&Math.abs(P.y-floorY(P.x))<660;
}
function nearBase(){return baseArea()}
function nearHabitat(){return base&&Math.hypot(P.x-base.x,P.y-(floorY(base.x)-110))<380}
function nearModule(id,r){
  if(!base||!equip[id])return false;var m=modulePos(id);
  return m&&Math.hypot(P.x-m.x,P.y-m.y)<(r||300);
}
function atFabricator(){return nearPod()||nearModule('fabricadorBase',330)||(interiorMode&&equip.fabricadorBase)}
/* ok | owned | locked | semBase | longe | semRecurso */
function recipeState(r){
  if(r.id==='geradorTermal'&&(equip.geradorTermalFeito||equip.geradorTermal))return 'owned';
  if(r.unico&&equip[r.id])return 'owned';
  if(r.unico&&craftQueue.some(function(j){return j.r.id===r.id}))return 'owned';
  if(r.id==='repararFaca'&&(!equip.faca||knifeDur>=98))return 'owned';
  if(r.id==='base'&&base)return 'owned';
  if(r.precisaBase&&!base)return 'semBase';
  if(r.precisa){
    if(r.precisa.indexOf('frag:')===0&&!scanned[r.precisa.slice(5)])return 'locked';
    if(r.precisa.indexOf('equip:')===0&&!equip[r.precisa.slice(6)])return 'locked';
    if(r.precisa==='scannerQuebrado'&&!inv.scannerQuebrado)return 'locked';
    if(r.precisa==='construtoraQuebrada'&&!inv.construtoraQuebrada)return 'locked';
    if(r.precisa.indexOf('lab:')===0&&labUnlocks<parseInt(r.precisa.slice(4),10))return 'locked';
  }
  if(r.local==='fabricador'&&!atFabricator())return 'longe';
  if(r.precisaBase&&!nearBase()&&!interiorMode)return 'longeBase';
  if(typeof INT_MACHINES!=='undefined'&&INT_MACHINES.indexOf(r.id)>=0&&freeSlots()<=0)
    return 'semEspaco';
  if(r.id==='doca'&&typeof baseIntegrity==='function'&&baseIntegrity()-2<0)
    return 'semIntegridade';
  if(!canAfford(r))return 'semRecurso';
  return 'ok';
}
function questText(){
  $('objectiveText').textContent=questIdx<QUESTS.length?QUESTS[questIdx].txt:
    'Explore livremente e complete o catálogo ('+Object.keys(discovered).length+'/'+CATALOG.length+')';
}
function checkQuests(){
  while(questIdx<QUESTS.length&&QUESTS[questIdx].test()){
    toast('Objetivo cumprido!','gold');sfx.craft();questIdx++;
    if(questIdx>=QUESTS.length&&!won){won=true;openModal('winModal')}
  }
  questText();
}
