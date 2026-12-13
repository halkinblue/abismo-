
/* ================= inventário (painel) + máquinas com slots =================
   Regra de ouro igual à do fabricador: nenhum botão fica mudo. Colocar item
   numa máquina tira do inventário na hora e mostra dos dois lados; retirar
   devolve. Sem energia, a máquina pausa avisando — nunca trava "pra sempre". */
var ITEM_META={
  agua:{ic:'drop',cat:'uso',use:'Beber',hint:'Sede +60'},
  peixeAssado:{ic:'meal',cat:'uso',use:'Comer',hint:'Fome +55 e buff de nado/O₂ por 90 s'},
  racao:{ic:'bento',cat:'uso',use:'Comer',hint:'Fome +70 e buff forte por 150 s'},
  peixeCru:{ic:'fish',cat:'uso',use:'Comer cru',hint:'Fome +22, sede −6. Asse no fabricador pra ganhar buff. Estraga com o tempo!'},
  peixeEstragado:{ic:'sick',cat:'uso',use:'Comer (eca)',hint:'Fome +15, vida −8. Melhor: combustível do biorreator'},
  peixeBolha:{ic:'puffer',cat:'uso',hint:'Fabrique Água Filtrada com ele (Fabricar → Comida e água)'},
  kit:{ic:'cross',cat:'uso',use:'Usar kit',hint:'Vida +50'},
  tanqueReserva:{ic:'tank',cat:'uso',use:'Usar tanque',hint:'Oxigênio +45 na hora'},
  isca:{ic:'hook',cat:'uso',use:'Jogar isca',hint:'Distrai tubarão e serpente (tecla Q)'},
  marcador:{ic:'pin',cat:'uso',use:'Colocar marcador',hint:'Farol no fundo do mar (tecla M)'},
  bateria:{ic:'battery',cat:'uso',use:'Usar bateria',hint:'Mini-sub, drone e cortador +55 de energia'},
  titanio:{ic:'hex',cat:'materiais',hint:'Base, equipamentos e 3 viram Lingote no refinador'},
  cobre:{ic:'hex',cat:'materiais',hint:'Eletrônica, boia solar e 3 viram Lingote no refinador'},
  quartzo:{ic:'diamond',cat:'materiais',hint:'Vidro, lâminas, lentes e circuitos'},
  prata:{ic:'hex',cat:'materiais',hint:'2 Prata + 1 Ouro viram Liga de Prata no refinador'},
  ouro:{ic:'hex',cat:'materiais',hint:'2 Prata + 1 Ouro viram Liga de Prata no refinador'},
  rubi:{ic:'diamond',cat:'materiais',hint:'Cristal do fundo do abismo'},
  fibra:{ic:'kelp',cat:'materiais',hint:'Base, kits, pés de pato — e combustível do biorreator'},
  cogumelo:{ic:'mushroom',cat:'materiais',hint:'Kit médico, biomods e amostra pro laboratório'},
  coral:{ic:'coral',cat:'materiais',hint:'Biomods e amostra pro laboratório'},
  sal:{ic:'spark',cat:'materiais',hint:'Tempero da Ração Energética'},
  amostra:{ic:'petri',cat:'materiais',hint:'Analise no Laboratório de Amostras da base'},
  lingoteTitanio:{ic:'ingot',cat:'componentes',hint:'Lamine em Placas de Titânio no fabricador'},
  lingoteCobre:{ic:'ingot',cat:'componentes',hint:'Vira Circuito com Quartzo no fabricador'},
  ligaPrata:{ic:'ingot',cat:'componentes',hint:'Material de ponta pro drone'},
  placaTitanio:{ic:'plate',cat:'componentes',hint:'Estrutura de equipamentos avançados'},
  circuito:{ic:'circuit',cat:'componentes',hint:'Eletrônica pra sonar, laboratório e drone'},
  nucleoEnergia:{ic:'core',cat:'componentes',hint:'Coração do mini-sub e do propulsor'},
  bateriaVazia:{ic:'batteryLow',cat:'componentes',hint:'Recarregue na Estação de Recarga da base'},
  scannerQuebrado:{ic:'radar',cat:'especiais',hint:'Repare no fabricador (1 Titânio + 1 Cobre)'},
  construtoraQuebrada:{ic:'crane',cat:'especiais',hint:'Repare no fabricador (1 Cobre + 1 Titânio) pra construir a base'},
  geradorTermalItem:{ic:'volcano',cat:'especiais',hint:'Instale na fonte termal da caverna com PEGAR/E'},
  turbinaItem:{ic:'swirl',cat:'especiais',hint:'Instale numa correnteza de passagem com PEGAR/E'}
};
var INV_CATS=[['uso',''+icon('meal')+' Comida, água e uso rápido'],['materiais',''+icon('hex')+' Minérios e materiais'],
  ['componentes',''+icon('ingot')+' Lingotes e componentes'],['especiais',''+icon('crane')+' Itens especiais']];
var EQUIP_NAMES={construtora:''+icon('crane')+' Construtora',scanner:''+icon('radar')+' Scanner',pesPato:''+icon('fin')+' Pés de Pato (dash)',
  lanterna:''+icon('flashlight')+' Lanterna',faca:''+icon('knife')+' Faca',tanque:''+icon('bubbles')+' Tanque Maior',cortador:''+icon('bolt')+' Cortador de Plasma',
  mochila:''+icon('backpack')+' Mochila Reforçada',traje:''+icon('goggles')+' Traje Reforçado',propulsor:''+icon('rocket')+' Propulsor',
  submersivel:''+icon('sub')+' Mini-Sub',drone:''+icon('camera')+' Drone',coletor:''+icon('petri')+' Coletor de Amostras',
  biomodCalor:''+icon('thermo')+' Adaptação ao Calor',biomodFolego:''+icon('lungs')+' Adaptação de Fôlego',
  biomodVelocidade:''+icon('leg')+' Adaptação de Nado',biomodDigestao:''+icon('meal')+' Adaptação de Digestão'};
function itemIcon(k){return icon((ITEM_META[k]&&ITEM_META[k].ic)||'hex')}
function showPanelFeedback(which,msg,cls){
  if(which==='machine'){machineMsg=msg;machineMsgCls=cls||''}
  else{invMsg=msg;invMsgCls=cls||''}
  var el=$(which==='machine'?'machineFeedback':'invFeedback');
  if(el){el.innerHTML=msg;el.className='panelFeedback '+(cls||'')}
}
function setMachineMsg(msg,cls){showPanelFeedback('machine',msg,cls)}
function refreshOpenPanels(){
  if(!$('machineModal').classList.contains('hidden'))renderMachine();
  if(!$('invModal').classList.contains('hidden'))renderInventory();
  if(!$('craftModal').classList.contains('hidden'))renderCraft();
}

/* ---------- inventário ---------- */
function openInventory(){
  if(!playing)return;
  invMsg='';invMsgCls='';
  renderInventory();
  openModal('invModal');
}
function renderInventory(){
  var w=invWeight(),cap=capacity();
  $('invWeightFill').style.width=clamp(cap?w/cap*100:0,0,100)+'%';
  $('invWeightBar').className='weightBar'+(w>=cap?' full':'');
  $('invWeightTxt').innerHTML=''+icon('backpack')+' Peso da mochila: '+w+' / '+cap+
    (inSub?' (compartimento do mini-sub)':equip.mochila?' (mochila reforçada)':'')+
    (w>=cap?' — CHEIA! Guarde minérios no armário da base ou use consumíveis.':'');
  $('invSub').textContent='Toque em Comer, Beber ou Usar pra usar na hora. '+
    'Minérios e lingotes vão pras máquinas da base — no refinador, você coloca nos slots um a um.';
  var fb=$('invFeedback');
  fb.innerHTML=invMsg;fb.className='panelFeedback '+invMsgCls+(invMsg?'':' hidden');
  var body=$('invBody');var html='';
  var eq=Object.keys(EQUIP_NAMES).filter(function(k){return equip[k]});
  if(eq.length){
    html+='<div class="secTitle">'+icon('goggles')+' EQUIPADO EM VOCÊ</div><div class="equipRow">'+
      eq.map(function(k){return '<span class="equipChip">'+EQUIP_NAMES[k]+'</span>'}).join('')+'</div>';
  }
  var total=0;Object.keys(ITEMS).forEach(function(k){total+=inv[k]});
  if(!total){
    html+='<div class="emptyState"><span class="big">'+icon('backpack')+'</span>Mochila vazia.<br>'+
      'Aperte PEGAR/E nos depósitos e peixes do recife pra coletar Titânio, Quartzo e comida.</div>';
  }
  INV_CATS.forEach(function(cat){
    var keys=Object.keys(ITEMS).filter(function(k){
      return inv[k]>0&&ITEM_META[k]&&ITEM_META[k].cat===cat[0]});
    if(!keys.length)return;
    html+='<div class="secTitle">'+cat[1]+'</div><div class="invGrid">';
    keys.forEach(function(k){
      var m=ITEM_META[k],peso=ITEM_WEIGHT[k]||1;
      html+='<div class="invCard"><div class="ic">'+icon(m.ic)+'</div>'+
        '<div class="nome">'+ITEMS[k].nome+'</div>'+
        '<div class="qty">×'+inv[k]+'</div>'+
        '<div class="meta">Peso '+peso+' cada · '+(peso*inv[k])+' no total<br>'+m.hint+
        (k==='peixeCru'?'<br>'+icon('hourglass')+' Estraga em '+Math.ceil(spoilT)+' s':'')+'</div>'+
        (m.use?'<button class="invUseBtn" data-act="use" data-k="'+k+'">'+m.use+' · ×'+inv[k]+'</button>':'')+
        '</div>';
    });
    html+='</div>';
  });
  if(base&&(equip.refinador||equip.armario)){
    html+='<button class="shortcutBtn" data-act="goto-machines">'+icon('modules')+' Operar as máquinas da base (refinador, armário…) →</button>';
  }
  if(markers.length){
    html+='<div class="secTitle">'+icon('pin')+' BEACONS COLOCADOS ('+markers.length+'/6) — nome, cor e distância no HUD</div>';
    markers.forEach(function(m,i){
      var dist=Math.round(Math.hypot(m.x-P.x,m.y-P.y)/10);
      html+='<div class="feedRow"><div class="ic" style="color:'+(m.cor||'#fdba74')+'">'+icon('pin')+'</div>'+
        '<div class="info"><div class="nome">'+(m.nome||'Marco')+'</div>'+
        '<div class="meta">'+dist+' m de você · '+(m.on?'visível no HUD':'desligado no HUD')+
        ' · PEGAR perto dele recolhe</div></div>'+
        '<button class="addBtn'+(m.on?'':' blocked')+'" data-act="beacon-toggle" data-k="'+i+'">'+
        (m.on?'Desligar':'Ligar')+'</button>'+
        '<button class="addBtn" data-act="beacon-rename" data-k="'+i+'">Renomear</button></div>';
    });
  }
  body.innerHTML=html;
}
$('invBody').addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('[data-act]'):null;
  if(!b)return;
  var act=b.getAttribute('data-act'),k=b.getAttribute('data-k');
  if(act==='use'){
    if(k==='isca'||k==='marcador'){closeModal('invModal');useItem(k);return}
    useItem(k);
  }else if(act==='goto-machines'){
    closeModal('invModal');openCraft('modulos');
  }else if(act==='beacon-toggle'){
    var bm=markers[parseInt(k,10)];
    if(bm){bm.on=!bm.on;toast('Beacon "'+bm.nome+'" '+(bm.on?'ligado no HUD':'desligado no HUD'));
      renderInventory()}
  }else if(act==='beacon-rename'){
    var br=markers[parseInt(k,10)];
    if(br){
      var cur=BEACON_NOMES.findIndex(function(n){return br.nome.indexOf(n)===0});
      br.nome=BEACON_NOMES[(cur+1)%BEACON_NOMES.length]+' '+(parseInt(k,10)+1);
      toast('Beacon renomeado pra "'+br.nome+'"');
      renderInventory();
    }
  }
});
$('btnInv').onclick=function(){audio();openInventory()};

/* ---------- energia explicada (por que ligou / por que pausou) ---------- */
function powerExplain(id){
  var def=moduleDef(id),nome=def?def.nome:id;
  var raw=powerGenRaw(),use=powerUse(),gen=powerGen();
  var ahead=0;
  for(var i=0;i<MODULE_PRIORITY.length;i++){
    var m=MODULE_PRIORITY[i];
    if(m===id)break;
    if(equip[m])ahead+=MODULE_USE[m]||0;
  }
  var precisa=ahead+(MODULE_USE[id]||0);
  var baseTxt=''+icon('bolt')+' Energia da base: '+powerSummary()+
    (daylight<0.4?' · '+icon('moon')+' noite: boias solares paradas, bateria segura':'');
  if(modulePowered(id))
    return {ok:true,txt:baseTxt+'\n'+icon('check')+' '+nome+' LIGADO (precisa de '+precisa+
      ' contando os módulos prioritários; a base entrega '+gen+').'};
  var fixes=[];
  fixes.push('construa outra Boia Solar no Construir (B): +40 de dia cada, pode ter várias (você tem '+solarCount()+')');
  if(daylight<0.4)fixes.push('de dia as boias voltam a gerar forte');
  if(equip.biorreator&&bioFuel<=0)fixes.push('alimente o Biorreator com fibra/peixe');
  if(!equip.bancoBaterias)fixes.push('o Banco de Baterias dobra a bateria (60 → 120)');
  if(!thermalCount())fixes.push('instale o Gerador Termal numa fonte (+60 dia e noite)');
  if(!turbineCount())fixes.push('instale a Turbina de Fluxo numa correnteza (+28 dia e noite)');
  return {ok:false,txt:baseTxt+'\n'+icon('pause')+' '+nome+' SEM ENERGIA: precisa de '+precisa+
    ' (módulos prioritários consomem '+ahead+' antes dele) e a base só entrega '+gen+
    '. Pra resolver: '+fixes.slice(0,3).join(' · ')+'.'};
}
function energyHTML(id){
  var ex=powerExplain(id);
  return '<div class="energyLine'+(ex.ok?'':' off')+'" id="mEnergy">'+
    ex.txt.replace(/\n/g,'<br>')+'</div>';
}
function naBaseMachine(){return !!(base&&baseArea())}
function longeMsg(nome){
  return 'Você está longe da base: vá até lá pra usar '+nome+
    ' (colocar, retirar, fundir e coletar só na base). Aqui você só vê o estado.';
}

/* ---------- abrir/fechar máquina ---------- */
var MACHINE_TITLES={
  refinador:[''+icon('flame')+' Refinador de Metais','Coloque os minérios nos slots um a um — sai da mochila primeiro e completa do armário. Com a medida completa, funda e colete o lingote.'],
  biorreator:[''+icon('flask')+' Biorreator','Adicione combustível da mochila ou do armário: cada item gera 35 de energia por +75 s.'],
  laboratorio:[''+icon('microscope')+' Laboratório de Amostras','Coloque 1 amostra no slot (mochila ou armário), analise por 8 s e revele o catálogo e receitas.'],
  recarga:[''+icon('battery')+' Estação de Recarga','Recarregue a bateria vazia da mochila ou do armário e pegue ela cheia.'],
  purificador:[''+icon('drop')+' Purificador de Água','Produz Água Filtrada sozinho (1 a cada ~40 s, guarda até 3). Colete do slot de saída.'],
  canteiro:[''+icon('sprout')+' Canteiro de Algas','Cultiva Fibra de Kelp e Cogumelos (1 a cada ~55 s, guarda até 3). Colha do slot de saída.'],
  aquario:[''+icon('fish')+' Aquário / Incubadora','Cria peixes ao longo do tempo (1 a cada ~65 s, guarda até 2). Colete do slot de saída.'],
  armario:[''+icon('cabinet')+' Armário de Armazenamento','Guarde e retire item a item. Na base, o que está aqui conta pro crafting junto com a mochila — não precisa retirar pra fabricar.']
};
function openMachine(id,fromCraft){
  machineId=id;machineFromCraft=!!fromCraft;
  machineMsg='';machineMsgCls='';
  normalizeRefineJob();
  if(fromCraft)$('craftModal').classList.add('hidden');
  renderMachine();
  openModal('machineModal');
}
function closeMachine(){
  $('machineModal').classList.add('hidden');
  machineId=null;
  modalOpen=!!document.querySelector('.overlay:not(.hidden):not(#startScreen)');
}
function backToCraft(){
  closeMachine();
  renderCraft(true);
  openModal('craftModal');
}
$('machineClose').onclick=closeMachine;
$('machineX').onclick=closeMachine;
$('machineBack').onclick=backToCraft;
function renderMachine(){
  if(!machineId)return;
  var t=MACHINE_TITLES[machineId]||['Máquina',''];
  $('machineTitle').innerHTML=t[0];
  $('machineSub').innerHTML=t[1];
  $('machineBack').classList.toggle('hidden',!machineFromCraft);
  var fb=$('machineFeedback');
  fb.innerHTML=machineMsg;fb.className='panelFeedback '+machineMsgCls+(machineMsg?'':' hidden');
  var body=$('machineBody');
  var scroll=body.scrollTop;
  if(machineId==='refinador')body.innerHTML=refinerHTML();
  else if(machineId==='biorreator')body.innerHTML=bioHTML();
  else if(machineId==='laboratorio')body.innerHTML=labHTML();
  else if(machineId==='recarga')body.innerHTML=recargaHTML();
  else if(machineId==='armario')body.innerHTML=armarioHTML();
  else body.innerHTML=producerHTML(machineId);
  body.scrollTop=scroll;
  updateMachineUI();
}

/* ---------- refinador ---------- */
function refineRecipe(){
  var r=null;REFINE.forEach(function(x){if(x.id===refineStage.recipe)r=x});
  return r||REFINE[0];
}
function stageTotal(){
  var n=0;Object.keys(refineStage.inputs).forEach(function(k){n+=refineStage.inputs[k]});return n;
}
function stageNeeded(){
  var r=refineRecipe(),n=0;
  Object.keys(r.custo).forEach(function(k){n+=r.custo[k]});return n;
}
function stageMissing(){
  var r=refineRecipe(),out=[];
  Object.keys(r.custo).forEach(function(k){
    var falta=r.custo[k]-(refineStage.inputs[k]||0);
    if(falta>0)out.push({k:k,falta:falta});
  });
  return out;
}
function slotHTML(k,filled,label,act,pop){
  return '<'+(act?'button':'div')+' class="slot '+(filled?'filled':'')+(pop?' pop':'')+'"'+
    (act?' data-act="'+act+'" data-k="'+k+'"':'')+'>'+
    '<span class="ic">'+(filled?itemIcon(k):icon('slotEmpty'))+'</span>'+
    '<span class="nm">'+ITEMS[k].nome+'</span>'+
    '<span class="st">'+label+'</span></'+(act?'button':'div')+'>';
}
function refinerHTML(){
  var r=refineRecipe(),naBase=naBaseMachine();
  var html='';
  if(!naBase)html+='<div class="energyLine off">'+longeMsg('o refinador')+'</div>';
  html+='<div class="machineCols"><div class="machineBox">';
  html+='<h3>1 · ESCOLHA O QUE FUNDIR</h3><div class="recipePick">';
  REFINE.forEach(function(x){
    var formula=Object.keys(x.custo).map(function(k){
      return x.custo[k]+'× '+ITEMS[k].nome}).join(' + ');
    html+='<button class="recipePickBtn'+(x.id===r.id&&!refineJob&&!refineOut?' on':'')+
      '" data-act="pick-recipe" data-k="'+x.id+'">'+icon('ingot')+' '+x.nome+
      '<small>'+formula+' → 1 lingote · '+x.tempo+' s de fundição</small></button>';
  });
  html+='</div>';
  /* slots de entrada expandidos: 3 titanio = 3 slots visiveis */
  var busy=refineJob||refineOut;
  var activeRecipe=refineJob?REFINE.filter(function(x){return x.id===refineJob.id})[0]:r;
  html+='<h3 style="margin-top:12px">2 · SLOTS DE ENTRADA</h3><div class="slotRow">';
  Object.keys(activeRecipe.custo).forEach(function(k){
    for(var i=0;i<activeRecipe.custo[k];i++){
      if(refineJob){
        html+=slotHTML(k,true,modulePowered('refinador')?''+icon('flame')+' fundindo':''+icon('pause')+' pausado');
      }else if(refineOut){
        html+=slotHTML(k,false,'slot vazio');
      }else{
        var filled=i<(refineStage.inputs[k]||0);
        html+=slotHTML(k,filled,filled?'✓ colocado · toque pra retirar':'slot vazio',
          filled?'remove-refine':null,filled&&window.__slotPop===k);
      }
    }
  });
  html+='<div class="slotArrow">→</div>';
  /* slot de saida */
  if(refineOut){
    html+='<div class="slot out ready pop"><span class="ic">'+icon('ingot')+'</span><span class="nm">'+
      ITEMS[refineOut.id].nome+'</span><span class="st">'+icon('check')+' PRONTO pra coletar</span></div>';
  }else if(refineJob){
    html+='<div class="slot out"><span class="ic">'+icon('flame')+'</span><span class="nm">'+
      ITEMS[refineJob.id].nome+'</span><span class="st" id="mOutSt">fundindo…</span></div>';
  }else{
    html+='<div class="slot out"><span class="ic">'+icon('ingot')+'</span><span class="nm">'+r.nome+
      '</span><span class="st">slot de saída</span></div>';
  }
  html+='</div>';
  window.__slotPop=null;
  if(refineOut){
    html+='<div class="slotCount">'+icon('check')+' 1 '+ITEMS[refineOut.id].nome+
      ' pronto no slot de saída (peso '+(ITEM_WEIGHT[refineOut.id]||1)+
      ' · mochila '+invWeight()+'/'+capacity()+')</div>';
    html+='<button class="bigAction teal'+(naBase?'':' blocked')+
      '" data-act="collect-refine">'+icon('down')+' Coletar '+ITEMS[refineOut.id].nome+' pro inventário</button>';
  }else if(refineJob){
    var powered=modulePowered('refinador');
    html+='<div class="progWrap"><div class="progBar'+(powered?'':' paused')+'" id="mBar">'+
      '<i id="mBarFill"></i></div><div class="progTxt'+(powered?'':' paused')+'" id="mLive"></div></div>';
    html+='<button class="ghostBtn" data-act="cancel-refine">'+icon('warn')+' Cancelar fundição e recuperar os minérios</button>';
  }else{
    var miss=stageMissing(),placed=stageTotal(),need=stageNeeded();
    html+='<div class="slotCount" id="mLive">'+placed+'/'+need+' colocados'+
      (miss.length?' — falta '+miss.map(function(m){
        return m.falta+'× '+ITEMS[m.k].nome}).join(' + '):' — medida completa! ✓')+'</div>';
    var canMelt=naBase&&!miss.length&&modulePowered('refinador');
    html+='<button class="bigAction'+(canMelt?'':' blocked')+'" data-act="start-refine">'+icon('flame')+' '+
      (miss.length?'Fundir (faltam '+miss.map(function(m){return m.falta+'× '+ITEMS[m.k].nome}).join(' + ')+')':
       !modulePowered('refinador')?'Fundir (sem energia agora)':'Fundir agora · '+r.tempo+' s')+'</button>';
    if(placed>0)
      html+='<button class="ghostBtn" data-act="return-stage">↩ Devolver os '+placed+
        ' minério(s) dos slots pro inventário</button>';
  }
  html+='</div>';
  /* inventario ao lado */
  html+='<div class="machineBox"><h3>'+icon('backpack')+' SEU INVENTÁRIO</h3>'+
    '<p class="hint">Adicionar coloca 1 no slot na hora: sai da mochila primeiro e '+
    'completa do armário. Retirar devolve pra onde veio.</p>';
  ['titanio','cobre','prata','ouro'].forEach(function(k){
    var inRecipe=!!r.custo[k];
    var staged=refineStage.inputs[k]||0;
    var full=inRecipe&&staged>=r.custo[k];
    html+='<div class="feedRow"><div class="ic">'+itemIcon(k)+'</div><div class="info">'+
      '<div class="nome">'+ITEMS[k].nome+' · mochila ×'+inv[k]+
      (stockShared()?' + armário ×'+(storage[k]||0):'')+'</div>'+
      '<div class="meta">'+(busy?'refinador ocupado agora':
        inRecipe?'nos slots '+staged+'/'+r.custo[k]+(full?' · medida completa ✓':''):
        'não entra em '+r.nome+' — troque o lingote ao lado')+'</div></div>'+
      (staged>0&&!busy?'<button class="removeBtn" data-act="remove-refine" data-k="'+k+'">− Retirar</button>':'')+
      '<button class="addBtn'+((!busy&&inRecipe&&!full&&avail(k)>0)?'':' blocked')+
      '" data-act="add-refine" data-k="'+k+'">+ Adicionar</button></div>';
  });
  html+='<p class="hint">Onde achar: Titânio e Quartzo no recife · Cobre na borda do recife · '+
    'Prata nas cavernas · Ouro na descida pro abismo.</p>';
  html+='</div></div>';
  html+=energyHTML('refinador');
  return html;
}
function addToRefine(k){
  var r=refineRecipe();
  if(!naBaseMachine()){setMachineMsg(longeMsg('o refinador'),'bad');sfx.scanTick();return}
  if(refineOut){setMachineMsg('O slot de saída está ocupado: colete o '+ITEMS[refineOut.id].nome+' primeiro.','bad');sfx.scanTick();return}
  if(refineJob){setMachineMsg('O refinador já está fundindo '+ITEMS[refineJob.id].nome+' ('+Math.ceil(refineJob.t)+' s'+(modulePowered('refinador')?'':' — pausado sem energia')+'). Espere, ou cancele pra recuperar os minérios.','bad');sfx.scanTick();return}
  if(!r.custo[k]){
    setMachineMsg(ITEMS[k].nome+' não entra em '+r.nome+'. Troque o lingote em “1 · Escolha o que fundir” — '+
      (k==='titanio'?'Titânio faz Lingote de Titânio':k==='cobre'?'Cobre faz Lingote de Cobre':'Prata + Ouro fazem Liga de Prata')+'.','bad');
    sfx.scanTick();return;
  }
  if((refineStage.inputs[k]||0)>=r.custo[k]){
    setMachineMsg('Medida de '+ITEMS[k].nome+' completa: '+r.custo[k]+'/'+r.custo[k]+' nos slots. '+
      (stageMissing().length?'Falta '+stageMissing().map(function(m){return m.falta+'× '+ITEMS[m.k].nome}).join(' + ')+'.':'Agora é só fundir!'),'gold');
    sfx.scanTick();return;
  }
  var from=consumeOne(k);
  if(!from){
    setMachineMsg('Você não tem '+ITEMS[k].nome+' '+stockWhereText()+'. Onde achar: '+(ITEM_SOURCE[k]||'explore o mar')+'.','bad');
    sfx.scanTick();return;
  }
  refineStage.inputs[k]=(refineStage.inputs[k]||0)+1;
  if(from==='armario'){refineStage.fromStorage=refineStage.fromStorage||{};
    refineStage.fromStorage[k]=(refineStage.fromStorage[k]||0)+1}
  window.__slotPop=k;
  sfx.collect();if(navigator.vibrate)navigator.vibrate(25);
  refreshInv();renderMachine();
  setMachineMsg('✓ 1 '+ITEMS[k].nome+' saiu '+(from==='armario'?'do armário':'da mochila')+
    ' (mochila ×'+inv[k]+' · armário ×'+(storage[k]||0)+') e entrou no slot: '+
    stageTotal()+'/'+stageNeeded()+' colocados.'+
    (stageMissing().length?' Falta '+stageMissing().map(function(m){return m.falta+'× '+ITEMS[m.k].nome}).join(' + ')+'.':' Medida completa — pode fundir! '+icon('flame')+''),
    stageMissing().length?'':'gold');
}
function removeFromRefine(k){
  if(!naBaseMachine()){setMachineMsg(longeMsg('o refinador'),'bad');sfx.scanTick();return}
  if(!(refineStage.inputs[k]>0))return;
  refineStage.fromStorage=refineStage.fromStorage||{};
  var fromArm=(refineStage.fromStorage[k]||0)>0&&
    refineStage.inputs[k]-1<(refineStage.fromStorage[k]||0);
  refineStage.inputs[k]--;
  if(fromArm){refineStage.fromStorage[k]--;storage[k]=(storage[k]||0)+1}
  else inv[k]++;
  sfx.collect();refreshInv();renderMachine();
  setMachineMsg('↩ 1 '+ITEMS[k].nome+' voltou '+(fromArm?'pro armário':'pra mochila')+
    ' (mochila ×'+inv[k]+' · armário ×'+(storage[k]||0)+'). Nos slots: '+
    stageTotal()+'/'+stageNeeded()+'.');
}
function returnStage(){
  if(!naBaseMachine()){setMachineMsg(longeMsg('o refinador'),'bad');sfx.scanTick();return}
  var parts=[];
  refineStage.fromStorage=refineStage.fromStorage||{};
  Object.keys(refineStage.inputs).forEach(function(k){
    if(refineStage.inputs[k]>0){
      var doArm=Math.min(refineStage.fromStorage[k]||0,refineStage.inputs[k]);
      var daMoch=refineStage.inputs[k]-doArm;
      if(daMoch)inv[k]+=daMoch;
      if(doArm)storage[k]=(storage[k]||0)+doArm;
      parts.push(refineStage.inputs[k]+'× '+ITEMS[k].nome+
        (doArm&&daMoch?' ('+daMoch+' mochila + '+doArm+' armário)':
         doArm?' (pro armário)':' (pra mochila)'));
      refineStage.inputs[k]=0;refineStage.fromStorage[k]=0}
  });
  sfx.collect();refreshInv();renderMachine();
  setMachineMsg('↩ Devolvido: '+parts.join(' · ')+'. Slots vazios.');
}
function startRefine(){
  var r=refineRecipe(),miss=stageMissing();
  if(!naBaseMachine()){setMachineMsg(longeMsg('o refinador'),'bad');sfx.scanTick();return}
  if(refineOut||refineJob)return;
  if(miss.length){
    setMachineMsg('Ainda não dá pra fundir: faltam '+miss.map(function(m){
      return m.falta+'× '+ITEMS[m.k].nome+' ('+stockWhereText()+': mochila ×'+inv[m.k]+
        (stockShared()?' + armário ×'+(storage[m.k]||0):'')+')'}).join(' + ')+
      '. Toque em “+ Adicionar” ao lado pra colocar nos slots.','bad');
    sfx.scanTick();return;
  }
  if(!modulePowered('refinador')){
    setMachineMsg('Medida completa ('+stageNeeded()+'/'+stageNeeded()+'), mas o refinador está SEM ENERGIA agora. '+
      'Os minérios ficam guardados nos slots — gere energia (veja o quadro '+icon('bolt')+' abaixo) e funda depois, sem perder nada.','bad');
    sfx.scanTick();return;
  }
  refineJob={id:r.id,t:r.tempo,total:r.tempo,
    inputs:JSON.parse(JSON.stringify(refineStage.inputs)),
    fromStorage:JSON.parse(JSON.stringify(refineStage.fromStorage||{}))};
  refineStage.inputs={};refineStage.fromStorage={};refinePausedWarned=false;
  sfx.craft();if(navigator.vibrate)navigator.vibrate(40);
  refreshInv();renderMachine();
  setMachineMsg(''+icon('flame')+' Fundindo '+r.nome+'… '+r.tempo+' s. Pode fechar esta tela: continua fundindo, '+
    'e o estado aparece no topo da tela. Se a energia cair, pausa avisando (não trava).','gold');
}
function cancelRefine(){
  if(!refineJob)return;
  if(!naBaseMachine()){setMachineMsg(longeMsg('o refinador'),'bad');sfx.scanTick();return}
  var parts=[];
  Object.keys(refineJob.inputs||{}).forEach(function(k){
    var doArm=Math.min((refineJob.fromStorage||{})[k]||0,refineJob.inputs[k]);
    var daMoch=refineJob.inputs[k]-doArm;
    if(daMoch)inv[k]+=daMoch;
    if(doArm)storage[k]=(storage[k]||0)+doArm;
    parts.push(refineJob.inputs[k]+'× '+ITEMS[k].nome+
      (doArm&&daMoch?' ('+daMoch+' mochila + '+doArm+' armário)':
       doArm?' (pro armário)':' (pra mochila)'));
  });
  refineJob=null;refinePausedWarned=false;
  sfx.collect();refreshInv();renderMachine();
  setMachineMsg(''+icon('warn')+' Fundição cancelada e minérios devolvidos: '+parts.join(' · ')+'.');
}
function collectRefine(){
  if(!refineOut)return;
  if(!naBaseMachine()){setMachineMsg(longeMsg('o refinador'),'bad');sfx.scanTick();return}
  if(!fits(refineOut.id,1)){
    setMachineMsg('Mochila cheia ('+invWeight()+'/'+capacity()+'): o '+ITEMS[refineOut.id].nome+
      ' pesa '+(ITEM_WEIGHT[refineOut.id]||1)+' e fica guardado no slot de saída. '+
      'Guarde minérios no armário ou use consumíveis e colete depois.','bad');
    sfx.scanTick();return;
  }
  var id=refineOut.id;refineOut=null;inv[id]++;
  sfx.unlock();if(navigator.vibrate)navigator.vibrate(40);
  refreshInv();renderMachine();checkQuests();
  setMachineMsg(''+icon('down')+' +1 '+ITEMS[id].nome+' coletado pro inventário (agora ×'+inv[id]+'). '+
    'Slots livres pra próxima fundição.','gold');
}

/* ---------- biorreator / laboratório / recarga / produtores / armário ---------- */
function feedRowsHTML(keys,act,metaFn){
  return keys.map(function(k){
    return '<div class="feedRow"><div class="ic">'+itemIcon(k)+'</div><div class="info">'+
      '<div class="nome">'+ITEMS[k].nome+' · mochila ×'+inv[k]+
      (stockShared()?' + armário ×'+(storage[k]||0):'')+'</div>'+
      '<div class="meta">'+metaFn(k)+'</div></div>'+
      '<button class="addBtn'+(avail(k)>0?'':' blocked')+'" data-act="'+act+'" data-k="'+k+'">+ Adicionar</button></div>';
  }).join('');
}
function bioHTML(){
  var naBase=naBaseMachine(),html='';
  if(!naBase)html+='<div class="energyLine off">'+longeMsg('o biorreator')+'</div>';
  html+='<div class="machineCols"><div class="machineBox"><h3>TANQUE DE COMBUSTÍVEL</h3>'+
    '<div class="slotRow"><div class="slot '+(bioFuel>0?'filled':'')+'"><span class="ic">'+icon('flask')+'</span>'+
    '<span class="nm">Combustível</span><span class="st" id="mOutSt">'+
    (bioFuel>0?''+icon('bolt')+' gerando 35':'vazio')+'</span></div></div>'+
    '<div class="progWrap"><div class="progBar"><i id="mBarFill"></i></div>'+
    '<div class="progTxt" id="mLive"></div></div>'+
    '<p class="hint">Enquanto tiver combustível, o biorreator gera 35 de energia pra base — '+
    'é o que segura o refinador e as outras máquinas à noite.</p></div>';
  html+='<div class="machineBox"><h3>'+icon('backpack')+' SEU INVENTÁRIO</h3>'+
    '<p class="hint">Adicionar tira 1 da mochila (ou do armário) e vira +75 s de energia na hora.</p>'+
    feedRowsHTML(['peixeEstragado','fibra','cogumelo','peixeCru'],'add-bio',function(k){
      return k==='peixeEstragado'?'perfeito pra cá: peixe estragado vira energia':'+75 s de energia';
    })+'</div></div>';
  html+=energyHTML('biorreator');
  return html;
}
function labHTML(){
  var naBase=naBaseMachine(),html='';
  if(!naBase)html+='<div class="energyLine off">'+longeMsg('o laboratório')+'</div>';
  html+='<div class="machineCols"><div class="machineBox"><h3>SLOT DE AMOSTRA</h3><div class="slotRow">';
  if(labJob){
    html+='<div class="slot filled"><span class="ic">'+itemIcon(labJob.item)+'</span>'+
      '<span class="nm">'+ITEMS[labJob.item].nome+'</span><span class="st">'+
      (modulePowered('laboratorio')?''+icon('microscope')+' analisando':''+icon('pause')+' pausado')+'</span></div>';
  }else if(labStage){
    html+='<button class="slot filled" data-act="remove-lab"><span class="ic">'+itemIcon(labStage)+
      '</span><span class="nm">'+ITEMS[labStage].nome+'</span>'+
      '<span class="st">✓ no slot · toque pra retirar</span></button>';
  }else{
    html+='<div class="slot"><span class="ic">'+icon('slotEmpty')+'</span><span class="nm">Amostra</span>'+
      '<span class="st">slot vazio</span></div>';
  }
  html+='<div class="slotArrow">→</div><div class="slot out"><span class="ic">'+icon('microscope')+'</span>'+
    '<span class="nm">Dados: '+labData+'</span><span class="st">'+
    (labUnlocks<1?'1ª análise: Ração Energética':labUnlocks<2?'2ª: Tanque Reserva de O₂':
     labUnlocks<6?'análise '+(labUnlocks+1)+': biomod novo':'catálogo e receitas revelados')+
    '</span></div></div>';
  if(labJob){
    var powered=modulePowered('laboratorio');
    html+='<div class="progWrap"><div class="progBar'+(powered?'':' paused')+'" id="mBar">'+
      '<i id="mBarFill"></i></div><div class="progTxt'+(powered?'':' paused')+'" id="mLive"></div></div>';
    html+='<button class="ghostBtn" data-act="cancel-lab">'+icon('warn')+' Cancelar análise e recuperar a amostra</button>';
  }else{
    var can=naBase&&labStage&&modulePowered('laboratorio');
    html+='<div class="slotCount" id="mLive">'+(labStage?'1/1 amostra colocada — pode analisar':
      '0/1 — adicione uma amostra do inventário ao lado')+'</div>';
    html+='<button class="bigAction'+(can?'':' blocked')+'" data-act="start-lab">'+icon('microscope')+' '+
      (!labStage?'Analisar (slot vazio)':!modulePowered('laboratorio')?'Analisar (sem energia agora)':
       'Analisar agora · 8 s')+'</button>';
  }
  html+='</div>';
  html+='<div class="machineBox"><h3>'+icon('backpack')+' SEU INVENTÁRIO</h3>'+
    '<p class="hint">Adicionar tira 1 da mochila (ou do armário) e coloca no slot. Amostras do Coletor valem igual.</p>'+
    feedRowsHTML(['amostra','cogumelo','coral','quartzo','prata','ouro','rubi'],'add-lab',function(){
      return labStage||labJob?'slot ocupado':'vai pro slot de amostra';
    })+'</div></div>';
  html+=energyHTML('laboratorio');
  return html;
}
function recargaHTML(){
  var naBase=naBaseMachine(),html='';
  if(!naBase)html+='<div class="energyLine off">'+longeMsg('a estação de recarga')+'</div>';
  html+='<div class="machineCols"><div class="machineBox"><h3>SLOTS DE BATERIA</h3><div class="slotRow">'+
    '<div class="slot '+(avail('bateriaVazia')>0?'filled':'')+'"><span class="ic">'+icon('batteryLow')+'</span>'+
    '<span class="nm">Bateria Vazia</span><span class="st">entrada · mochila ×'+inv.bateriaVazia+
    (stockShared()?' + armário ×'+(storage.bateriaVazia||0):'')+'</span></div>'+
    '<div class="slotArrow">→</div>'+
    '<div class="slot out '+(inv.bateria>0?'ready':'')+'"><span class="ic">'+icon('battery')+'</span>'+
    '<span class="nm">Bateria Cheia</span><span class="st">saída · ×'+inv.bateria+' na mochila</span></div></div>';
  var can=naBase&&avail('bateriaVazia')>0&&modulePowered('recarga');
  html+='<div class="slotCount" id="mLive">'+(avail('bateriaVazia')>0?
    avail('bateriaVazia')+' bateria(s) vazia(s) esperando recarga'+
      (stockShared()&&storage.bateriaVazia?' ('+inv.bateriaVazia+' mochila + '+storage.bateriaVazia+' armário)':''):
    'Nenhuma bateria vazia: use uma bateria cheia (inventário) pra ela voltar vazia')+'</div>';
  html+='<button class="bigAction'+(can?'':' blocked')+'" data-act="do-recarga">'+icon('battery')+' '+
    (!avail('bateriaVazia')?'Recarregar (sem bateria vazia)':
     !modulePowered('recarga')?'Recarregar (sem energia agora)':'Recarregar 1 bateria')+'</button>';
  html+='<p class="hint" style="margin-top:9px">Perto da estação, o mini-sub, o drone e o cortador '+
    'também recarregam sozinhos.</p></div>';
  html+='<div class="machineBox"><h3>'+icon('backpack')+' SEU INVENTÁRIO</h3>'+
    '<p class="hint">A bateria cheia é usada pelo botão '+icon('backpack')+' Inventário: mini-sub, drone e cortador +55.</p>'+
    '<div class="feedRow"><div class="ic">'+icon('battery')+'</div><div class="info"><div class="nome">Bateria · na mochila ×'+
    inv.bateria+'</div><div class="meta">cheia, pronta pra usar</div></div></div>'+
    '<div class="feedRow"><div class="ic">'+icon('batteryLow')+'</div><div class="info"><div class="nome">Bateria Vazia · mochila ×'+
    inv.bateriaVazia+(stockShared()?' + armário ×'+(storage.bateriaVazia||0):'')+
    '</div><div class="meta">esperando recarga</div></div></div></div></div>';
  html+=energyHTML('recarga');
  return html;
}
var PRODUCERS={
  purificador:{ic:'drop',out:'agua',max:3,tempo:40,prog:function(){return prod.purificador},
    ready:function(){return prod.purifReady},readyList:function(){
      var a=[];for(var i=0;i<prod.purifReady;i++)a.push('agua');return a},
    verbo:'Coletar água',fazendo:'Purificando água'},
  canteiro:{ic:'sprout',max:3,tempo:55,prog:function(){return prod.canteiro},
    ready:function(){return prod.cantReady.length},readyList:function(){return prod.cantReady},
    verbo:'Colher',fazendo:'Cultivando'},
  aquario:{ic:'fish',max:2,tempo:65,prog:function(){return prod.aquario},
    ready:function(){return prod.aquaReady.length},readyList:function(){return prod.aquaReady},
    verbo:'Coletar peixes',fazendo:'Criando peixes'}
};
function producerHTML(id){
  var P2=PRODUCERS[id],naBase=naBaseMachine(),html='';
  if(!naBase)html+='<div class="energyLine off">'+longeMsg('esta máquina')+'</div>';
  var list=P2.readyList();
  html+='<div class="machineCols"><div class="machineBox"><h3>SLOTS DE SAÍDA ('+
    list.length+'/'+P2.max+')</h3><div class="slotRow">';
  for(var i=0;i<P2.max;i++){
    if(i<list.length){
      html+='<div class="slot out ready"><span class="ic">'+itemIcon(list[i])+'</span>'+
        '<span class="nm">'+ITEMS[list[i]].nome+'</span><span class="st">'+icon('check')+' pronto</span></div>';
    }else{
      html+='<div class="slot out"><span class="ic">'+icon('slotEmpty')+'</span><span class="nm">Saída '+(i+1)+
        '</span><span class="st">vazio</span></div>';
    }
  }
  html+='</div>';
  var powered=modulePowered(id),full=list.length>=P2.max;
  html+='<div class="progWrap"><div class="progBar'+(powered||full?'':' paused')+'" id="mBar">'+
    '<i id="mBarFill"></i></div><div class="progTxt'+(powered||full?'':' paused')+'" id="mLive"></div></div>';
  var can=naBase&&list.length>0;
  html+='<button class="bigAction teal'+(can?'':' blocked')+'" data-act="collect-prod" data-k="'+id+'">'+icon('down')+' '+
    (list.length?P2.verbo+' ('+list.length+') pro inventário':P2.verbo+' (nada pronto ainda)')+'</button>';
  html+='</div>';
  html+='<div class="machineBox"><h3>'+icon('backpack')+' SEU INVENTÁRIO</h3>'+
    '<p class="hint">Esta máquina produz sozinha com energia — você só coleta do slot de saída. '+
    'Mochila: '+invWeight()+'/'+capacity()+' de peso.</p>';
  var rel=id==='purificador'?['agua']:id==='canteiro'?['fibra','cogumelo']:['peixeBolha','peixeCru'];
  rel.forEach(function(k){
    html+='<div class="feedRow"><div class="ic">'+itemIcon(k)+'</div><div class="info">'+
      '<div class="nome">'+ITEMS[k].nome+' · na mochila ×'+inv[k]+'</div>'+
      '<div class="meta">'+(ITEM_META[k]?ITEM_META[k].hint:'')+'</div></div></div>';
  });
  html+='</div></div>';
  html+=energyHTML(id);
  return html;
}
var STORAGE_TYPES=['titanio','cobre','quartzo','prata','ouro','rubi','sal','fibra','cogumelo','coral',
  'lingoteTitanio','lingoteCobre','ligaPrata','placaTitanio','circuito','nucleoEnergia','bateria','bateriaVazia'];
function armarioHTML(){
  var naBase=naBaseMachine(),html='';
  if(!naBase)html+='<div class="energyLine off">'+longeMsg('o armário')+'</div>';
  html+='<div class="machineCols"><div class="machineBox"><h3>'+icon('backpack')+' MOCHILA ('+
    invWeight()+'/'+capacity()+' de peso)</h3>';
  var naMochila=STORAGE_TYPES.filter(function(k){return inv[k]>0});
  if(!naMochila.length)html+='<p class="hint">Nada guardável na mochila agora (minérios, lingotes e componentes).</p>';
  naMochila.forEach(function(k){
    html+='<div class="feedRow"><div class="ic">'+itemIcon(k)+'</div><div class="info">'+
      '<div class="nome">'+ITEMS[k].nome+' ×'+inv[k]+'</div>'+
      '<div class="meta">guardado no armário: ×'+(storage[k]||0)+'</div></div>'+
      '<button class="addBtn" data-act="store-one" data-k="'+k+'">Guardar 1 →</button></div>';
  });
  if(naMochila.length)
    html+='<button class="ghostBtn" data-act="store-all">Guardar tudo de uma vez</button>';
  html+='</div><div class="machineBox"><h3>'+icon('cabinet')+' ARMÁRIO</h3>';
  var guardados=STORAGE_TYPES.filter(function(k){return (storage[k]||0)>0});
  if(!guardados.length)html+='<p class="hint">Armário vazio. Guarde o excedente pra explorar mais leve.</p>';
  guardados.forEach(function(k){
    html+='<div class="feedRow"><div class="ic">'+itemIcon(k)+'</div><div class="info">'+
      '<div class="nome">'+ITEMS[k].nome+' ×'+storage[k]+'</div>'+
      '<div class="meta">na mochila: ×'+inv[k]+' · peso '+(ITEM_WEIGHT[k]||1)+' cada</div></div>'+
      '<button class="removeBtn" data-act="take-one" data-k="'+k+'">← Retirar 1</button></div>';
  });
  if(guardados.length)
    html+='<button class="ghostBtn" data-act="take-all">Retirar tudo (até encher a mochila)</button>';
  html+='<p class="hint" style="margin-top:9px">'+icon('check')+' Na base, o que está no armário '+
    'conta pro crafting junto com a mochila (fabricador, refinador, laboratório…), '+
    'consumindo da mochila primeiro. Fora da base, só a mochila conta.</p>';
  html+='</div></div>';
  return html;
}

/* ---------- progresso ao vivo, sem reconstruir os botões ---------- */
function updateMachineUI(){
  if(!machineId||$('machineModal').classList.contains('hidden'))return;
  var live=$('mLive'),fill=$('mBarFill'),bar=$('mBar'),out=$('mOutSt'),en=$('mEnergy');
  if(en&&machineId!=='armario'){
    var ex=powerExplain(machineId);
    en.innerHTML=ex.txt.replace(/\n/g,'<br>');
    en.className='energyLine'+(ex.ok?'':' off');
  }
  function setBar(pct,paused){
    if(fill)fill.style.width=clamp(pct,0,100)+'%';
    if(bar)bar.className='progBar'+(paused?' paused':'');
    if(live)live.className=(live.className.indexOf('slotCount')>=0?'slotCount':'progTxt')+(paused?' paused':'');
  }
  if(machineId==='refinador'&&refineJob){
    var powered=modulePowered('refinador');
    setBar((1-refineJob.t/refineJob.total)*100,!powered);
    if(live)live.innerHTML=powered?
      ''+icon('flame')+' Fundindo '+ITEMS[refineJob.id].nome+'… faltam '+Math.ceil(refineJob.t)+' s':
      ''+icon('pause')+' PAUSADO sem energia — faltam '+Math.ceil(refineJob.t)+' s guardados. '+
      'Não se perde: gere energia pra continuar, ou cancele e recupere os minérios.';
    if(out)out.innerHTML=powered?'fundindo… '+Math.ceil(refineJob.t)+' s':''+icon('pause')+' pausado';
  }else if(machineId==='laboratorio'&&labJob){
    var lp=modulePowered('laboratorio');
    setBar((1-labJob.t/(labJob.total||8))*100,!lp);
    if(live)live.innerHTML=lp?
      ''+icon('microscope')+' Analisando '+ITEMS[labJob.item].nome+'… faltam '+Math.ceil(labJob.t)+' s':
      ''+icon('pause')+' PAUSADO sem energia — faltam '+Math.ceil(labJob.t)+' s guardados.';
  }else if(machineId==='biorreator'){
    setBar(bioFuel/300*100,bioFuel<=0);
    if(live)live.innerHTML=bioFuel>0?
      ''+icon('bolt')+' Gerando 35 de energia — combustível pra mais '+Math.ceil(bioFuel)+' s':
      ''+icon('pause')+' Sem combustível: adicione fibra, cogumelo ou peixe do inventário.';
    if(out)out.innerHTML=bioFuel>0?''+icon('bolt')+' gerando 35 · '+Math.ceil(bioFuel)+' s':'vazio';
  }else if(PRODUCERS[machineId]){
    var P2=PRODUCERS[machineId],powered2=modulePowered(machineId),full=P2.ready()>=P2.max;
    setBar(full?100:P2.prog()/P2.tempo*100,!powered2&&!full);
    if(live)live.innerHTML=full?
      ''+icon('check')+' Slots de saída cheios ('+P2.max+'/'+P2.max+') — colete pra voltar a produzir.':
      powered2?''+icon('hourglass')+' '+P2.fazendo+'… próximo em '+
        Math.max(0,Math.ceil(P2.tempo-P2.prog()))+' s ('+P2.ready()+'/'+P2.max+' prontos)':
      ''+icon('pause')+' PAUSADO sem energia — produção guardada em '+
        Math.round(P2.prog()/P2.tempo*100)+'%. Gere energia pra continuar.';
  }
}

/* ---------- cliques das máquinas (delegação: sobrevive à reconstrução) ---------- */
$('machineBody').addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('[data-act]'):null;
  if(!b)return;
  var act=b.getAttribute('data-act'),k=b.getAttribute('data-k');
  audio();
  if(act==='pick-recipe'){
    if(refineJob||refineOut){
      setMachineMsg(refineOut?'Colete o '+ITEMS[refineOut.id].nome+' do slot de saída antes de trocar de receita.':
        'Espere a fundição terminar (ou cancele) pra trocar de receita.','bad');sfx.scanTick();return;
    }
    if(refineStage.recipe!==k&&stageTotal()>0){
      setMachineMsg('Você já colocou '+stageTotal()+' minério(s) nos slots desta receita. '+
        'Devolva pro inventário antes de trocar o lingote.','bad');sfx.scanTick();return;
    }
    refineStage.recipe=k;sfx.collect();renderMachine();
    var r=refineRecipe();
    setMachineMsg('Receita: '+Object.keys(r.custo).map(function(x){
      return r.custo[x]+'× '+ITEMS[x].nome}).join(' + ')+' → 1 '+r.nome+
      '. Adicione os minérios do inventário ao lado.');
  }
  else if(act==='add-refine')addToRefine(k);
  else if(act==='remove-refine')removeFromRefine(k);
  else if(act==='return-stage')returnStage();
  else if(act==='start-refine')startRefine();
  else if(act==='cancel-refine')cancelRefine();
  else if(act==='collect-refine')collectRefine();
  else if(act==='add-bio'){
    if(!naBaseMachine()){setMachineMsg(longeMsg('o biorreator'),'bad');sfx.scanTick();return}
    var fromBio=consumeOne(k);
    if(!fromBio){setMachineMsg('Você não tem '+ITEMS[k].nome+' '+stockWhereText()+'. Fibra vem do kelp do recife; peixe, dos cardumes.','bad');sfx.scanTick();return}
    bioFuel+=75;discover('biorreator');sfx.craft();
    refreshInv();renderMachine();
    setMachineMsg('✓ 1 '+ITEMS[k].nome+' saiu '+(fromBio==='armario'?'do armário':'da mochila')+
      ' (mochila ×'+inv[k]+' · armário ×'+(storage[k]||0)+') e virou combustível: '+
      ''+icon('bolt')+' 35 de energia por mais 75 s (total '+Math.ceil(bioFuel)+' s).','gold');
  }
  else if(act==='add-lab'){
    if(!naBaseMachine()){setMachineMsg(longeMsg('o laboratório'),'bad');sfx.scanTick();return}
    if(labJob){setMachineMsg('O laboratório já está analisando '+ITEMS[labJob.item].nome+' ('+Math.ceil(labJob.t)+' s).','bad');sfx.scanTick();return}
    if(labStage){setMachineMsg('O slot já tem 1 '+ITEMS[labStage].nome+'. Toque no slot pra retirar antes de trocar a amostra.','bad');sfx.scanTick();return}
    var fromLab=consumeOne(k);
    if(!fromLab){setMachineMsg('Você não tem '+ITEMS[k].nome+' '+stockWhereText()+'. Onde achar: '+(ITEM_SOURCE[k]||'explore o mar')+'.','bad');sfx.scanTick();return}
    labStage=k;labStageFromStorage=fromLab==='armario';window.__slotPop=k;sfx.collect();
    refreshInv();renderMachine();
    setMachineMsg('✓ 1 '+ITEMS[k].nome+' saiu '+(fromLab==='armario'?'do armário':'da mochila')+
      ' (mochila ×'+inv[k]+' · armário ×'+(storage[k]||0)+') e entrou no slot: 1/1. Agora analise (8 s).','gold');
  }
  else if(act==='remove-lab'){
    if(!naBaseMachine()){setMachineMsg(longeMsg('o laboratório'),'bad');sfx.scanTick();return}
    if(labStage){var nm=ITEMS[labStage].nome,voltaArm=labStageFromStorage;
      refundOne(labStage,voltaArm?'armario':'mochila');labStage=null;labStageFromStorage=false;
      sfx.collect();refreshInv();renderMachine();
      setMachineMsg('↩ '+nm+' voltou '+(voltaArm?'pro armário':'pra mochila')+'. Slot vazio.')}
  }
  else if(act==='start-lab'){
    if(!naBaseMachine()){setMachineMsg(longeMsg('o laboratório'),'bad');sfx.scanTick();return}
    if(!labStage){setMachineMsg('Slot vazio: adicione 1 amostra do inventário ao lado primeiro.','bad');sfx.scanTick();return}
    if(!modulePowered('laboratorio')){
      setMachineMsg('Amostra no slot (1/1), mas o laboratório está SEM ENERGIA agora. Ela fica guardada no slot — gere energia e analise depois.','bad');
      sfx.scanTick();return;
    }
    labJob={item:labStage,t:8,total:8,fromStorage:labStageFromStorage};
    labStage=null;labStageFromStorage=false;labPausedWarned=false;
    sfx.scanTick();refreshInv();renderMachine();
    setMachineMsg(''+icon('microscope')+' Analisando '+ITEMS[labJob.item].nome+'… 8 s. Se a energia cair, pausa avisando.','gold');
  }
  else if(act==='cancel-lab'){
    if(!labJob)return;
    if(!naBaseMachine()){setMachineMsg(longeMsg('o laboratório'),'bad');sfx.scanTick();return}
    var nm2=ITEMS[labJob.item].nome,voltaArm2=!!labJob.fromStorage;
    refundOne(labJob.item,voltaArm2?'armario':'mochila');
    labJob=null;labPausedWarned=false;
    sfx.collect();refreshInv();renderMachine();
    setMachineMsg(''+icon('warn')+' Análise cancelada e amostra devolvida: 1 '+nm2+
      (voltaArm2?' pro armário.':' pra mochila.'));
  }
  else if(act==='do-recarga'){
    if(!naBaseMachine()){setMachineMsg(longeMsg('a estação de recarga'),'bad');sfx.scanTick();return}
    if(avail('bateriaVazia')<=0){setMachineMsg('Nenhuma bateria vazia '+stockWhereText()+'. Use uma bateria cheia pelo inventário pra ela voltar vazia.','bad');sfx.scanTick();return}
    if(!modulePowered('recarga')){setMachineMsg('A estação está SEM ENERGIA agora — a bateria vazia fica onde está. Gere energia e tente de novo.','bad');sfx.scanTick();return}
    var fromBat=consumeOne('bateriaVazia');inv.bateria++;sfx.unlock();
    refreshInv();renderMachine();
    setMachineMsg(''+icon('battery')+' Bateria recarregada (vazia saiu '+(fromBat==='armario'?'do armário':'da mochila')+
      '): cheia ×'+inv.bateria+' na mochila · vazias mochila ×'+inv.bateriaVazia+
      ' + armário ×'+(storage.bateriaVazia||0)+'.','gold');
  }
  else if(act==='collect-prod'){
    if(!naBaseMachine()){setMachineMsg(longeMsg('esta máquina'),'bad');sfx.scanTick();return}
    var got=[];
    if(k==='purificador'){
      while(prod.purifReady>0&&fits('agua',1)){inv.agua++;prod.purifReady--;got.push('Água Filtrada')}
    }else if(k==='canteiro'){
      prod.cantReady=prod.cantReady.filter(function(x){
        if(fits(x,1)){inv[x]++;got.push(ITEMS[x].nome);return false}return true});
    }else if(k==='aquario'){
      prod.aquaReady=prod.aquaReady.filter(function(x){
        if(fits(x,1)){if(x==='peixeCru')addRawFish(1);else inv[x]++;got.push(ITEMS[x].nome);return false}return true});
    }
    if(got.length){sfx.collect();refreshInv();renderMachine();checkQuests();
      setMachineMsg(''+icon('down')+' Coletado pro inventário: '+got.join(' · ')+'.','gold')}
    else{setMachineMsg('Nada coletado: mochila cheia ('+invWeight()+'/'+capacity()+
      ') ou nada pronto. Guarde minérios no armário e volte.','bad');sfx.scanTick()}
  }
  else if(act==='store-one'||act==='take-one'||act==='store-all'||act==='take-all'){
    if(!naBaseMachine()){setMachineMsg(longeMsg('o armário'),'bad');sfx.scanTick();return}
    var moved=0,detail='';
    if(act==='store-one'&&inv[k]>0){inv[k]--;storage[k]=(storage[k]||0)+1;moved=1;
      detail='1 '+ITEMS[k].nome+' guardado (mochila ×'+inv[k]+' · armário ×'+storage[k]+')'}
    if(act==='take-one'&&(storage[k]||0)>0){
      if(!fits(k,1)){setMachineMsg('Mochila cheia ('+invWeight()+'/'+capacity()+'): '+ITEMS[k].nome+
        ' pesa '+(ITEM_WEIGHT[k]||1)+' e continua guardado no armário.','bad');sfx.scanTick();return}
      storage[k]--;inv[k]++;moved=1;
      detail='1 '+ITEMS[k].nome+' retirado (mochila ×'+inv[k]+' · armário ×'+storage[k]+')';
    }
    if(act==='store-all')STORAGE_TYPES.forEach(function(x){
      if(inv[x]){storage[x]=(storage[x]||0)+inv[x];moved+=inv[x];inv[x]=0}});
    if(act==='take-all')STORAGE_TYPES.forEach(function(x){
      while((storage[x]||0)>0&&fits(x,1)){inv[x]++;storage[x]--;moved++}});
    sfx.collect();refreshInv();renderMachine();
    setMachineMsg(moved?'✓ '+(detail||moved+' item(ns) movido(s)')+'. Mochila: '+invWeight()+'/'+capacity()+' de peso.':
      'Nada movido: mochila cheia ou nada pra mover.',moved?'gold':'bad');
  }
});
