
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
  vein('quartzo',1650,1,'minerio',-24);vein('cobre',2320,1);
  vein('cobre',2780,2);vein('cobre',3080,1);
  /* encosta -> caverna -> descida -> abismo, veios cada vez mais raros */
  veins('titanio',[3450,4350,5250,6150,9550,10650],1,2);
  veins('titanio',[7250],1,1);
  veins('titanio',[8350],1,1); /* descida: fragmento a cada ~300px */
  veins('cobre',[3650,4750,5850,6950,9250,10450],1,2);
  veins('cobre',[8050],1,1);
  /* sem quartzo colado no destroco da encosta (fragmentos 3900-4420):
     o bolsao da prateleira em 3600 ja recompensa a subida */
  veins('quartzo',[5050,6250,7450,8650,9850,10950],1,1,'minerio',-24);
  veins('fibra',[3250],1,2,'planta',-46);veins('fibra',[4150],1,1,'planta',-46);
  veins('coral',[3350,4550,5650],1,1,'planta',-30);
  veins('sal',[3550,4650],1,1,'minerio',-13);
  /* cogumelo solitario onde ha fragmento por perto (caverna/descida),
     em par so nos trechos sem destroco: nada de pilha sobre o fragmento */
  veins('cogumelo',[5920,6520],1,1,'planta',-34); /* descida ja tem fragmento a cada ~300px */
  veins('cogumelo',[8720,10220,11220,11920],2,2,'planta',-34);
  veins('prata',[6050,9050,10050,11050],1,2);
  veins('prata',[7050,8050],1,1); /* descida apertada de fragmentos */
  veins('ouro',[8850,9850,10850,11650],1,1);
  vein('rubi',11050,1,'minerio',-30);vein('rubi',11650,1,'minerio',-30);
  vein('rubi',12150,1,'minerio',-30);
  veins('sal',[10150],1,1,'minerio',-18);veins('titanio',[11550],1,1);
  /* bioma termal: rico e perigoso */
  veins('ouro',[13050,13950,14750],1,2);veins('prata',[13450,14450],1,2);
  vein('rubi',14150,1,'minerio',-30);veins('cobre',[12850,14950],1,1);
  veins('cogumelo',[13350,14550],1,2,'planta',-34);
  veins('titanio',[13150,14650],1,1);veins('quartzo',[15150],1,1,'minerio',-30);
  /* floresta de algas gigantes */
  veins('fibra',[15650,16350,16950],2,2,'planta',-46);
  veins('coral',[15950,16750],1,1,'planta',-30);
  veins('quartzo',[16150,17050],1,1,'minerio',-30);vein('titanio',16650,2);
  veins('cobre',[16450],1,1);veins('sal',[16850],1,1,'minerio',-18);
  /* colinas de anemonas + planicie graminea */
  veins('coral',[17550,18250],1,2,'planta',-30);
  veins('sal',[17850,18650,19350],1,1,'minerio',-18);
  veins('quartzo',[18050,19050],1,1,'minerio',-30);
  veins('cobre',[18450,19550],1,2);veins('fibra',[19150,19650],1,2,'planta',-46);
  veins('titanio',[18850],1,1);veins('prata',[19250],1,1);
  /* campo de destrocos: rico, mas sem amontoar na borda leste nem sobre
     os fragmentos da nave caida (20100/20450) e o cofre selado */
  veins('titanio',[20050,20550],1,1);
  veins('cobre',[20250],1,1);
  vein('ouro',20650,1);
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
  /* formacao inicial redesenhada: dois pilares com vao central amplo e
     obvio (luz + bolhas atravessando) e topo livre pra passar por cima */
  addFormation('arco',3220,floorY(3220)+18,900,false);
  addGuide(3220,floorY(3220)-170,230);
  addCurrent(3220,floorY(3220)-170,300,58,0);
  addNode('cobre',3560,'minerio',-30);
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
  /* recompensa perto da fonte termal: ouro, mas a agua queima
     (a prata que ficava sobre o fragmento termal saiu da pilha) */
  addNode('ouro',6760,'minerio',-30);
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
  for(x=160;x<W-100;x+=rr(300,540)){
    if(x>560&&x<2740&&rnd()<0.62)continue; /* plato da base aberto */
    var set=decorSet(x);
    var anchor=set[Math.floor(rnd()*set.length)];
    var row=rnd()<0.42?-1:1;
    addDecor(anchor,x,row,rr(.8,1.14));
    var sats=2+Math.floor(rnd()*3); /* cluster vivo; o espacamento separa */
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
    {id:'scannerPickup',x:3900,y:floorY(3900)-95,ic:'radar',nome:'Scanner Danificado',pickup:1,done:0,ph:0},
    {id:'pesPato',x:4200,y:floorY(4200)-90,ic:'fin',nome:'Fragmento: Pés de Pato',done:0,ph:1},
    {id:'refinador',x:4420,y:floorY(4420)-90,ic:'flame',nome:'Fragmento: Refinador',done:0,ph:2},
    {id:'faca',x:6180,y:floorY(6180)-85,ic:'knife',nome:'Fragmento: Faca',done:0,ph:3},
    {id:'sonar',x:6620,y:floorY(6620)-85,ic:'radar',nome:'Fragmento: Sonar',done:0,ph:4},
    {id:'termal',x:6480,y:floorY(6480)-150,ic:'volcano',nome:'Fragmento: Gerador Termal',done:0,ph:5},
    {id:'lanterna',x:6940,y:floorY(6940)-85,ic:'flashlight',nome:'Fragmento: Lanterna',done:0,ph:6},
    {id:'submersivel',x:7620,y:floorY(7620)-100,ic:'sub',nome:'Fragmento: Mini-Submersível',done:0,ph:7},
    {id:'tanque',x:7980,y:floorY(7980)-125,ic:'bubbles',nome:'Fragmento: Tanque Maior',done:0,ph:8},
    {id:'cortador',x:8260,y:floorY(8260)-95,ic:'bolt',nome:'Fragmento: Cortador de Plasma',done:0,ph:9},
    {id:'traje',x:9580,y:floorY(9580)-95,ic:'goggles',nome:'Fragmento: Traje Reforçado',done:0,ph:10},
    {id:'drone',x:11020,y:floorY(11020)-300,ic:'camera',nome:'Fragmento: Drone Câmera',done:0,ph:11},
    {id:'propulsor',x:11460,y:floorY(11460)-330,ic:'rocket',nome:'Fragmento: Propulsor',done:0,ph:12},
    {id:'construtoraPickup',x:2380,y:floorY(2380)-95,ic:'crane',nome:'Ferramenta Construtora Danificada',pickup:1,done:0,ph:13},
    {id:'turbina',x:14200,y:floorY(14200)-110,ic:'swirl',nome:'Fragmento: Turbina de Fluxo',done:0,ph:14},
    {id:'transmissor',x:15800,y:floorY(15800)-330,ic:'signal',nome:'Fragmento: Transmissor de Energia',done:0,ph:15},
    {id:'coletor',x:17600,y:floorY(17600)-100,ic:'petri',nome:'Fragmento: Coletor de Amostras',done:0,ph:16},
    {id:'doca',x:19000,y:floorY(19000)-330,ic:'anchor',nome:'Fragmento: Doca do Mini-Sub',done:0,ph:17},
    {id:'subVel',x:20100,y:floorY(20100)-140,ic:'rocket',nome:'Fragmento: Propulsão do Mini-Sub',done:0,ph:18},
    {id:'subCarga',x:20450,y:floorY(20450)-120,ic:'box',nome:'Fragmento: Compartimento de Carga',done:0,ph:19}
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

/* Ambiente polido, sem amontoado: passagem de espacamento depois de montar
   o mundo. Cada deposito/decor escolhe, perto de onde o desenho colocou, o
   ponto que minimiza deslocamento + penalidade por ficar perto demais de
   outro recurso, fragmento, porta selada ou abertura de arco/tunel; depois
   algumas rodadas de reparo revisam quem ficou apertado. Os alvos levam em
   conta o tamanho desenhado de cada sprite e a faixa de profundidade:
   decor pequeno vai pra fileira de tras (menor, azulado, base mais alta),
   a frente fica so com as ancoras grandes (base mais baixa), e o deposito
   assenta no meio. Sobreposicao de borda em veio continua existindo de
   leve; pilha de centro sobre centro, nao. Contagens e densidades por
   bioma nao mudam alem do desbaste dos pontos onde fragmento e recurso
   nasciam no mesmo lugar, entao a exploracao continua lenta. */
function spaceOutWorld(){
  var NODE_W={titanio:114,cobre:110,prata:112,ouro:112,sal:67,quartzo:108,
    rubi:114,fibra:68,cogumelo:74,coral:82};
  var DECOR_W={kelp:122,coral:106,anemona:106,cristalCiano:98,cristalRoxo:98,
    cogumelo:94,chamineTermal:150,vermesTubo:150,estalactite:230,
    gramaMarinha:128,conchas:118,detritos:170,coralCerebro:150,
    clusterAnemona:152,esponjasTubo:118,ancora:150,helice:190};
  function nodeW(n){return NODE_W[n.item]*n.s}
  function decorW(d){return DECOR_W[d.type]*d.s*(d.row<0?0.78:1)}
  var anchors=[];
  fragments.forEach(function(f){anchors.push({x:f.x,y:f.y,r:116,rd:100})});
  doors.forEach(function(d){anchors.push({x:d.x,y:d.y,r:142,rd:118})});
  var openings=formations.filter(function(f){return f.kind!=='saliencia'});
  function inOpening(x,y){
    for(var i=0;i<openings.length;i++){var f=openings[i];
      if(Math.abs(x-f.x)<f.w*0.14&&y>f.yBottom-f.h*0.60)return true}
    return false;
  }
  /* grade de vizinhos: so quem esta a menos de ~460px pode apertar */
  function bucketize(list){
    var map={};
    list.forEach(function(o){
      var k=Math.floor(o.x/230);
      (map[k]=map[k]||[]).push(o);
    });
    return map;
  }
  function near(map,x,fn){
    var k0=Math.floor((x-460)/230),k1=Math.floor((x+460)/230);
    for(var k=k0;k<=k1;k++){
      var cell=map[k];if(!cell)continue;
      for(var i=0;i<cell.length;i++)fn(cell[i]);
    }
  }
  var anchorMap=bucketize(anchors);
  nodes.forEach(function(n){n.x0=n.x;n.dy0=n.y-floorY(n.x);n.w=nodeW(n)});
  decor.forEach(function(d){
    d.x0=d.x;
    if(!d.ceil&&d.s<0.70)d.row=-1; /* pequeno e fundo; frente so ancora */
    if(!d.ceil&&d.s>=0.82)d.row=1; /* ancora grande equilibra as faixas */
    d.w=decorW(d);
  });
  function nodeY(n,x){return n.dy0>-95?floorY(x)+n.dy0:n.y}
  function decorY(d,x){return floorY(x)+(d.row<0?-44:30)}
  /* ---- depositos ---- */
  function nodeViolation(n,x,placedMap){
    var y=nodeY(n,x),v=0;
    if(n.dy0>-95&&inOpening(x,y))v+=90;
    near(placedMap,x,function(q){
      if(q===n||Math.abs(q.y-y)>=115)return;
      var req=Math.max(100,(n.w+q.w)/2-4);
      var def=req-Math.abs(q.x-x);
      if(def>0)v+=def*11+def*def*0.42;
    });
    near(anchorMap,x,function(an){
      if(Math.abs(an.y-y)>=165)return;
      var def=an.r-Math.abs(an.x-x);
      if(def>0)v+=def*16+def*def*0.5;
    });
    if(n.dy0>-95){
      wrecks.forEach(function(w){
        var dx=Math.abs(x-w.x);
        if(dx<w.w*0.34)v+=(w.w*0.34-dx)*0.35;
      });
      vents.forEach(function(vt){
        var dx=Math.abs(x-vt.x);
        if(dx<92)v+=(92-dx)*0.5;
      });
    }
    return v;
  }
  function placeNode(n,placedMap){
    var win=n.dy0<=-95?190:660;
    var lo=Math.max(90,n.x0-win),hi=Math.min(W-60,n.x0+win);
    var best=n.x,bestScore=1e18;
    for(var x=lo;x<=hi;x+=6){
      var disp=Math.abs(x-n.x0);
      var score=disp*0.5+Math.max(0,disp-220)*1.4+nodeViolation(n,x,placedMap);
      if(score<bestScore){bestScore=score;best=x}
    }
    n.x=best;n.y=nodeY(n,best);
  }
  var order=nodes.slice().sort(function(a,b){
    var as=a.dy0<=-95?0:1,bs=b.dy0<=-95?0:1;
    return as-bs||a.x0-b.x0;
  });
  var placed=[];
  order.forEach(function(n){
    placeNode(n,bucketize(placed));
    placed.push(n);
  });
  for(var round=0;round<3;round++){
    var nodeMap=bucketize(nodes);
    order.forEach(function(n){placeNode(n,nodeMap)});
  }
  /* ---- decor ---- */
  var nodeMap2=bucketize(nodes);
  function decorViolation(d,x,placedMap){
    var y=decorY(d,x),v=0;
    if(inOpening(x,y))v+=80;
    var alvoMin=d.row>=0?92:72,clear=d.row>=0?-2:-10;
    var wgt=d.row>=0?8:12;
    near(nodeMap2,x,function(n){
      if(Math.abs(n.y-y)>=125)return;
      var req=Math.max(alvoMin,(n.w+d.w)/2+clear);
      var def=req-Math.abs(n.x-x);
      if(def>0)v+=def*wgt+def*def*0.3;
    });
    near(anchorMap,x,function(an){
      if(Math.abs(an.y-y)>=140)return;
      var def=(d.row>=0?an.rd:an.rd-20)-Math.abs(an.x-x);
      if(def>0)v+=def*1.6;
    });
    near(placedMap,x,function(q){
      if(q===d||Math.abs(q.y-y)>=95)return;
      var req=q.row===d.row?Math.max(84,(d.w+q.w)/2-2):30;
      var def=req-Math.abs(q.x-x);
      if(def>0)v+=def*(q.row===d.row?6:0.8)+def*def*0.3;
    });
    wrecks.forEach(function(w){
      var dx=Math.abs(x-w.x);
      if(dx<w.w*0.34)v+=(w.w*0.34-dx)*0.3;
    });
    return v;
  }
  function placeDecor(d,placedMap){
    var win=(d.type==='ancora'||d.type==='helice')?150:760;
    var lo=Math.max(70,d.x0-win),hi=Math.min(W-70,d.x0+win);
    var best=d.x,bestScore=1e18,bestViol=1e18;
    for(var x=lo;x<=hi;x+=6){
      var disp=Math.abs(x-d.x0);
      var viol=decorViolation(d,x,placedMap);
      var score=disp*0.35+Math.max(0,disp-260)*1.0+viol;
      if(score<bestScore){bestScore=score;best=x;bestViol=viol}
    }
    return {x:best,viol:bestViol};
  }
  var placedD=[];
  var dorder=decor.filter(function(d){return !d.ceil})
    .sort(function(a,b){return b.w-a.w});
  dorder.forEach(function(d){
    var res=placeDecor(d,bucketize(placedD));
    if(res.viol>=420&&d.row>=0){
      d.row=-1;d.w=decorW(d);
      res=placeDecor(d,bucketize(placedD));
    }
    /* decor pequeno que so caberia em pilha sai do cenario em vez de
       pousar em cima de um deposito (sao poucos; o bioma continua vivo) */
    if(res.viol>=900&&d.w<95){d.dropped=1;d.x=d.x0;d.y=decorY(d,d.x0);return}
    d.x=res.x;d.y=decorY(d,res.x);placedD.push(d);
  });
  for(var round2=0;round2<3;round2++){
    var decorMap=bucketize(placedD);
    placedD.forEach(function(d){
      var res=placeDecor(d,decorMap);
      d.x=res.x;d.y=decorY(d,res.x);
    });
  }
  /* reparo final dos piores pares: decor de fundo a menos de 52px de um
     deposito (ou a menos de 62px de outro decor da mesma faixa) procura
     um vao de verdade; o pequeno que nao couber sai, sem pilha */
  function decorFloorOK(d,x,placedMap){
    var y=decorY(d,x);
    if(inOpening(x,y))return false;
    var ok=true;
    near(nodeMap2,x,function(n){
      if(Math.abs(n.y-y)<125&&Math.abs(n.x-x)<(d.row>=0?76:52))ok=false;
    });
    if(!ok)return false;
    near(placedMap,x,function(q){
      if(q!==d&&q.row===d.row&&Math.abs(q.y-y)<90&&Math.abs(q.x-x)<62)ok=false;
    });
    return ok;
  }
  for(var round3=0;round3<3;round3++){
    var bad=placedD.filter(function(d){
      return !decorFloorOK(d,d.x,bucketize(placedD));
    });
    if(!bad.length)break;
    bad.forEach(function(d){
      var map=bucketize(placedD);
      if(decorFloorOK(d,d.x,map))return;
      var best=null,bestScore=1e18;
      var lo=Math.max(70,d.x0-900),hi=Math.min(W-70,d.x0+900);
      for(var x=lo;x<=hi;x+=6){
        if(!decorFloorOK(d,x,map))continue;
        var score=Math.abs(x-d.x0)+decorViolation(d,x,map)*0.4;
        if(score<bestScore){bestScore=score;best=x}
      }
      if(best!==null){d.x=best;d.y=decorY(d,best)}
      else if(round3===2&&d.w<75)d.dropped=1;
    });
    placedD=placedD.filter(function(d){return !d.dropped});
  }
  decor=decor.filter(function(d){return !d.dropped});
}
spaceOutWorld();
/* medicao do espacamento (verificacao): distancias horizontais minimas
   entre centros na mesma faixa de altura, por tipo de par */
function spaceReport(){
  var minNN=1e9,minND=1e9,minNDF=1e9,minNDB=1e9,minNF=1e9,minDD=1e9;
  nodes.forEach(function(a){
    nodes.forEach(function(b){
      if(a===b)return;
      if(Math.abs(a.y-b.y)<115)minNN=Math.min(minNN,Math.abs(a.x-b.x));
    });
    decor.forEach(function(d){
      if(d.ceil)return;
      if(Math.abs(a.y-d.y)<125){
        minND=Math.min(minND,Math.abs(a.x-d.x));
        if(d.row>=0)minNDF=Math.min(minNDF,Math.abs(a.x-d.x));
        else minNDB=Math.min(minNDB,Math.abs(a.x-d.x));
      }
    });
    fragments.forEach(function(f){
      if(Math.abs(a.y-f.y)<165)minNF=Math.min(minNF,Math.abs(a.x-f.x));
    });
  });
  decor.forEach(function(a){
    if(a.ceil)return;
    decor.forEach(function(b){
      if(a===b||b.ceil||a.row!==b.row)return;
      if(Math.abs(a.y-b.y)<90)minDD=Math.min(minDD,Math.abs(a.x-b.x));
    });
  });
  return {nodes:nodes.length,decor:decor.length,
    decorFront:decor.filter(function(d){return d.row>=0}).length,
    minNodeNode:Math.round(minNN),minNodeDecor:Math.round(minND),
    minNodeDecorFront:Math.round(minNDF),minNodeDecorBack:Math.round(minNDB),
    minNodeFragment:Math.round(minNF),minDecorDecor:Math.round(minDD)};
}

/* ================= som ================= */
var AC=null,masterGain=null,ambientGain=null,ambientStarted=false;
function audio(){
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}
  if(AC&&!masterGain){
    masterGain=AC.createGain();masterGain.gain.value=soundOn?volumeLevel:0;
    masterGain.connect(AC.destination);
    startAmbient();
  }
  if(AC&&AC.state==='suspended')AC.resume();
  return AC;
}
function applyVolume(){
  if(masterGain)masterGain.gain.setTargetAtTime(soundOn?volumeLevel:0,AC.currentTime,0.05);
}
/* ambiente subaquatico gerado: ruido filtrado ondulando + grave profundo,
   sem nenhum arquivo externo. Dentro da base o mar fica abafado. */
function startAmbient(){
  if(!AC||ambientStarted)return;ambientStarted=true;
  var len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0),last=0;
  for(var i=0;i<len;i++){var w=Math.random()*2-1;last=(last+0.02*w)/1.02;d[i]=last*3.2}
  var src=AC.createBufferSource();src.buffer=buf;src.loop=true;
  var filt=AC.createBiquadFilter();filt.type='lowpass';filt.frequency.value=420;filt.Q.value=0.6;
  ambientGain=AC.createGain();ambientGain.gain.value=0;
  src.connect(filt);filt.connect(ambientGain);ambientGain.connect(masterGain);src.start();
  var lfo=AC.createOscillator(),lfoG=AC.createGain();
  lfo.frequency.value=0.09;lfoG.gain.value=140;
  lfo.connect(lfoG);lfoG.connect(filt.frequency);lfo.start();
  var subOsc=AC.createOscillator(),subG=AC.createGain();
  subOsc.type='sine';subOsc.frequency.value=54;subG.gain.value=0.012;
  subOsc.connect(subG);subG.connect(masterGain);subOsc.start();
}
function tickAmbient(){
  if(!AC||!ambientGain)return;
  var target=!playing?0:(interiorMode?0.016:0.05);
  ambientGain.gain.setTargetAtTime(target,AC.currentTime,0.8);
}
function tone(f0,f1,dur,type,vol){
  if(!soundOn||!audio())return;
  var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(masterGain||AC.destination);o.start(t);o.stop(t+dur+.02);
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
  unlock:function(){[659,880,1175].forEach(function(f,i){setTimeout(function(){tone(f,f,.22,'triangle',.12)},i*120)})},
  door:function(){tone(240,95,.38,'triangle',.15);
    setTimeout(function(){tone(120,64,.3,'sine',.16)},170);
    setTimeout(function(){tone(660,660,.07,'square',.04)},430)},
  ui:function(){tone(880,880,.045,'sine',.028)},
  bubble:function(){tone(500+Math.random()*500,900+Math.random()*500,.16,'sine',.022)}
};

/* ================= UI helpers ================= */
function $(id){return document.getElementById(id)}
/* Interface limpa: toda mensagem do jogo vai pro registro (aba Registros
   do catalogo). Na tela, no maximo UM aviso curto e discreto por vez, e so
   pro urgente (oxigenio, predador, dano, erro da acao). O resto acende o
   pontinho de novidade no botao do catalogo. */
var gameLog=[],unreadLog=0,lastToastMsg='',lastToastAt=0;
function logIcon(msg,cls){
  if(/sinal|registro/i.test(msg))return ''+icon('log')+'';
  if(/desbloque|fragmento/i.test(msg))return ''+icon('unlock')+'';
  if(/objetivo/i.test(msg))return ''+icon('star')+'';
  if(/catalogo|catálogo/i.test(msg))return ''+icon('fish')+'';
  if(/coletado|caixa de dados|compartimento/i.test(msg))return ''+icon('box')+'';
  if(/pronto|constru|instalad|fabricad/i.test(msg))return ''+icon('check')+'';
  if(cls==='bad')return ''+icon('warn')+'';
  if(cls==='gold')return ''+icon('sparkles')+'';
  return '•';
}
function addLog(msg,cls){
  gameLog.unshift({t:Date.now(),msg:String(msg),cls:cls||'',ic:logIcon(msg,cls)});
  if(gameLog.length>90)gameLog.length=90;
  unreadLog++;
  var dot=$('logDot');
  if(dot)dot.classList.remove('hidden');
}
function toast(msg,cls){
  var now=Date.now();
  if(msg===lastToastMsg&&now-lastToastAt<5000)return;
  lastToastMsg=msg;lastToastAt=now;
  addLog(msg,cls);
  var modalFeedback=false;
  if(typeof showCraftFeedback==='function'&&!$('craftModal').classList.contains('hidden')){
    showCraftFeedback(msg,cls);modalFeedback=true;
  }
  if(typeof showPanelFeedback==='function'){
    if(!$('machineModal').classList.contains('hidden')){showPanelFeedback('machine',msg,cls);modalFeedback=true}
    else if(!$('invModal').classList.contains('hidden')){showPanelFeedback('inv',msg,cls);modalFeedback=true}
  }
  if(modalFeedback)return;
  var urgent=!/ic-(log|radar)/.test(String(msg).slice(0,40))&&
    !/novo no cat[aá]logo|desbloque|descobr|sinal|registro/i.test(msg)&&
    (cls==='bad'||/oxig|predador|mordeu|dano|sem energia|press[aã]o|queim|calor|estrag|cr[ií]tic|vazaria|desmai/i.test(msg));
  if(!urgent)return;
  var box=$('toasts');box.innerHTML='';
  var short=String(msg).split(/[.!]/)[0];
  if(short.length>66)short=short.slice(0,64)+'…';
  var d=document.createElement('div');d.className='toast '+(cls||'');
  d.innerHTML=logIcon(msg,cls)+' '+short;
  box.appendChild(d);
  setTimeout(function(){d.style.opacity='0';d.style.transition='opacity .4s'},2100);
  setTimeout(function(){d.remove()},2550);
}
function discover(id){
  if(discovered[id])return;discovered[id]=1;
  var e=null;CATALOG.forEach(function(c){if(c.id===id)e=c});
  if(e){toast('Novo no catálogo: '+e.nome,'gold')} /* descoberta silenciosa: so registro + pontinho */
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
  cap.innerHTML=''+icon('backpack')+' '+wNow+'/'+capNow+(inSub?' (mini-sub)':'')+' · Inventário';
  cap.setAttribute('aria-label','Abrir inventário');
  cap.onclick=function(){if(typeof openInventory==='function')openInventory()};
  if(wNow>=capNow)cap.style.borderColor='rgba(244,63,94,.8)';
  box.appendChild(cap);
  var bi=$('btnInv');if(bi)bi.innerHTML=''+icon('backpack')+' Inventário '+wNow+'/'+capNow;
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
  if((k==='isca'||k==='marcador')&&(interiorMode||inSub||droneMode)){
    toast(interiorMode?'Dentro da base não dá: saia pela escotilha pra usar isso no mar':
      'Saia do '+(inSub?'mini-sub':'drone')+' pra usar isso','bad');return;
  }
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
/* Estoque compartilhado na base (regra do Marcos): estando na base com
   armário instalado, fabricador, refinador, laboratório, biorreator,
   recarga e construção contam mochila + armário juntos. Fora da base,
   só a mochila conta. Consumo sempre mochila primeiro, armário completa. */
function stockShared(){return !!(base&&equip.armario&&(interiorMode||baseArea()))}
function stockOf(k){return {mochila:inv[k]||0,armario:stockShared()?(storage[k]||0):0}}
function avail(k){var s2=stockOf(k);return s2.mochila+s2.armario}
function availText(k,need){
  var s2=stockOf(k),txt=(s2.mochila+s2.armario)+'/'+need;
  if(stockShared()&&s2.armario>0)txt+=' · '+s2.mochila+' mochila + '+s2.armario+' armário';
  return txt;
}
function stockWhereText(){return stockShared()?'na mochila e no armário':'na mochila'}
function canAfford(r){return Object.keys(r.custo).every(function(k){return avail(k)>=r.custo[k]})}
/* consome o custo (mochila primeiro, armário completa) e devolve a divisão
   paga, pra cancelar/devolver exatamente pra onde veio, sem duplicar */
function payStock(custo){
  var paid={mochila:{},armario:{}};
  Object.keys(custo).forEach(function(k){
    var need=custo[k],fromInv=Math.min(inv[k]||0,need);
    inv[k]-=fromInv;need-=fromInv;
    if(fromInv)paid.mochila[k]=fromInv;
    if(need>0){storage[k]=(storage[k]||0)-need;paid.armario[k]=need}
  });
  return paid;
}
function refundStock(paid,custo){
  if(!paid){Object.keys(custo||{}).forEach(function(k){inv[k]+=custo[k]});return}
  Object.keys(paid.mochila||{}).forEach(function(k){inv[k]+=paid.mochila[k]});
  Object.keys(paid.armario||{}).forEach(function(k){storage[k]=(storage[k]||0)+paid.armario[k]});
}
function paidFromArmario(paid){
  var n=0;Object.keys((paid&&paid.armario)||{}).forEach(function(k){n+=paid.armario[k]});return n;
}
/* 1 item pras máquinas de slot: mochila primeiro, armário completa.
   Devolve 'mochila' | 'armario' | null (não tem em nenhum dos dois) */
function consumeOne(k){
  if((inv[k]||0)>0){inv[k]--;return 'mochila'}
  if(stockShared()&&(storage[k]||0)>0){storage[k]--;return 'armario'}
  return null;
}
function refundOne(k,from){
  if(from==='armario')storage[k]=(storage[k]||0)+1;else inv[k]++;
}
function nearPod(){return Math.hypot(P.x-POD.x,P.y-POD.y)<340}
function baseArea(){
  if(!base)return false;
  /* area da base = pegada real do habitat e das pecas construidas.
     Antes ia de -980 a +2220 fixo: a 200 m da base o armario ainda
     contava pro crafting e dava pra operar maquina de longe. Boia
     solar na superficie nao estende a area de crafting. */
  var mn=-620,mx=620;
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
  if(r.id==='solar'&&typeof freeBuoyOff==='function'&&freeBuoyOff()===null)
    return 'semBoia';
  if(!canAfford(r))return 'semRecurso';
  return 'ok';
}
function questText(){
  $('objectiveText').innerHTML=questIdx<QUESTS.length?QUESTS[questIdx].txt:
    'Explore livremente e complete o catálogo ('+Object.keys(discovered).length+'/'+CATALOG.length+')';
}
function checkQuests(){
  while(questIdx<QUESTS.length&&QUESTS[questIdx].test()){
    toast('Objetivo cumprido!','gold');sfx.craft();questIdx++;
    if(questIdx>=QUESTS.length&&!won){won=true;openModal('winModal')}
  }
  questText();
}
