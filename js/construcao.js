
/* ================= modo construção híbrido =================
   Fora: peças livres no platô (solar, transmissor, doca) + estrutura em corte
   lateral (sala, corredor, cúpula, escada, fundação, janela, antepara, reforço),
   empilhável num andar de cima. Dentro: máquinas em espaços do chão; salas
   novas ampliam o interior caminhável de verdade. Fantasma verde/âmbar/vermelho
   sempre com o motivo (material, espaço, energia, integridade). Mover é grátis;
   desmontar devolve metade dos materiais. Perigo pausado enquanto constrói. */
var STRUCT_DEF={
  sala:{nome:'Sala Habitat',ic:'home',spr:'salaHabitat',w:380,custo:{titanio:4,quartzo:1},integ:-3,slots:3,
    desc:'Sala nova encostada na base: +3 espaços de máquina dentro.'},
  corredor:{nome:'Corredor',ic:'brick',spr:'corredor',w:360,custo:{titanio:3},integ:-2,slots:2,
    desc:'Liga salas e amplia o interior: +2 espaços de máquina.'},
  cupula:{nome:'Cúpula de Observação',ic:'dome',spr:'cupula',w:380,custo:{titanio:3,quartzo:3},integ:-4,slots:2,
    desc:'Cúpula de vidro pra ver o mar de dentro: +2 espaços, −4 de integridade.'},
  escada:{nome:'Escada Vertical',ic:'ladder',spr:'escadaVertical',w:170,custo:{titanio:2},integ:-1,slots:1,
    desc:'Acesso ao andar de cima: sala empilhada precisa dela ao lado. +1 espaço.'},
  fundacao:{nome:'Fundação',ic:'crane',spr:'fundacao',w:380,custo:{titanio:2},integ:3,slots:0,
    desc:'Plataforma com pernas: +3 de integridade e sustenta sala em cima.'},
  janela:{nome:'Janela Redonda',ic:'window',spr:'janelaRedonda',w:150,custo:{quartzo:2,titanio:1},integ:-2,slots:0,attach:1,
    desc:'Vidro na parede de uma sala: vista de dentro, −2 de integridade.'},
  antepara:{nome:'Porta Antepara',ic:'door',spr:'antepara',w:190,custo:{titanio:2,cobre:1},integ:2,slots:0,attach:1,
    desc:'Porta reforçada que isola um trecho: +2 de integridade.'},
  reforco:{nome:'Painel de Reforço',ic:'shield',spr:'reforco',w:190,custo:{titanio:3},integ:4,slots:0,attach:1,
    desc:'Chapa estrutural: +4 de integridade pra empilhar salas e vidro.'}
};
var EXT_MODULES=['solar','transmissor','doca'];
var INT_MACHINES=['fabricadorBase','refinador','armario','aquario','laboratorio','purificador',
  'biorreator','recarga','canteiro','sonar','suporteVida','bancoBaterias'];
var ROW_H=252;
var extPos={},structPieces=[],intPos={},buildUsed=false;
var buildUI={active:false,ctx:'ext',sel:null,mode:'place',ghostOff:560,ghostRow:0,ghostSlot:0};
var interiorView={rx:0,totalW:1,floorY:0,rh:1};

/* Interior amplo e organizado: a sala inicial ja nasce grande, com 12
   espacos de chao bem espacados em zonas por funcao (oficina, armazenamento,
   laboratorio, vida/plantio). Salas/corredores/cupula acrescentam espacos
   a direita, na zona de expansao. Nenhuma maquina fica por cima da outra:
   cada uma tem sua baia com placa de nome, e o botao Organizar (modo
   construcao dentro) devolve tudo pra zona certa. */
var INT_ORDER=['fabricadorBase','refinador','recarga','bancoBaterias','armario',
  'laboratorio','sonar','suporteVida','purificador','aquario','canteiro','biorreator'];
var INT_ZONES=[
  {nome:''+icon('wrench')+' Oficina',de:0,ate:3,cor:'#f59e0b'},
  {nome:''+icon('box')+' Armazenamento',de:4,ate:4,cor:'#38bdf8'},
  {nome:''+icon('microscope')+' Laboratório',de:5,ate:6,cor:'#c084fc'},
  {nome:''+icon('kelp')+' Vida & plantio',de:7,ate:11,cor:'#4ade80'}
];
var INT_SPR={bancoBaterias:'recarga'};
function intZoneForSlot(i){
  for(var z=0;z<INT_ZONES.length;z++)
    if(i>=INT_ZONES[z].de&&i<=INT_ZONES[z].ate)return INT_ZONES[z];
  return {nome:''+icon('home')+' Expansão',de:12,ate:1e9,cor:'#5eead4'};
}
function interiorGeom(){
  var vw=VW||1200,vh=VH||700;
  var u=clamp(Math.min(vw,vh)/780,0.6,1.12);
  var slotW=Math.round(340*u),margin=Math.round(slotW*0.95);
  var total=totalSlots(),totalW=margin*2+total*slotW;
  var rx=totalW<=vw?(vw-totalW)/2:clamp(vw/2-interiorX*totalW,vw-totalW,0);
  return {u:u,slotW:slotW,margin:margin,total:total,totalW:totalW,
    rh:vh,floorY:vh*0.865,rx:rx};
}
function organizeInterior(silent){
  var placed=0;
  INT_ORDER.forEach(function(id,i){
    if(equip[id]&&i<totalSlots()){intPos[id]=i;placed++}
  });
  if(!silent){
    sfx.build();
    toast(placed?''+icon('broom')+' Interior organizado: '+placed+' máquina(s) nas zonas certas '+
      '(oficina · armazenamento · laboratório · vida)':'Nenhuma máquina dentro ainda pra organizar','gold');
    if(typeof renderBuildBar==='function'&&buildUI.active)renderBuildBar();
  }
  return placed;
}
function totalSlots(){
  var n=12;
  structPieces.forEach(function(p){n+=STRUCT_DEF[p.kind].slots||0});
  return n;
}
function freeSlots(){
  var used=Object.keys(intPos).filter(function(k){return equip[k]}).length;
  return totalSlots()-used;
}
function baseIntegrity(){
  var v=10;
  structPieces.forEach(function(p){v+=STRUCT_DEF[p.kind].integ});
  if(equip.doca)v-=2;
  return v;
}
function intSlotFrac(i){
  var g=interiorGeom();
  return (g.margin+(i+0.5)*g.slotW)/g.totalW;
}
function assignIntSlot(id){
  if(intPos[id]!==undefined)return intPos[id];
  var pref=INT_ORDER.indexOf(id);
  var taken={};
  Object.keys(intPos).forEach(function(k){if(equip[k]||k===id)taken[intPos[k]]=1});
  var total=totalSlots(),best=-1,bd=1e9;
  for(var i=0;i<total;i++){
    if(taken[i])continue;
    var d=Math.abs(i-pref);
    if(d<bd){bd=d;best=i}
  }
  if(best<0)best=total; /* sem espaco: fica no fim ate construir sala (receita barra antes) */
  intPos[id]=best;
  return best;
}
function buoyOffOk(off,exceptRef){
  if(!base)return false;
  var wx=base.x+off;
  if(wx<500||wx>3220)return false;
  if(Math.abs(off)<240)return false; /* lugar da boia sinalizadora */
  return !solarPanels.some(function(p){
    return p!==exceptRef&&Math.abs(p.off-off)<225});
}
function freeBuoyOff(){
  var cand=[-560,560,-840,840,-1120,1120,-1400,1400,-1680,1680,-1960,1960];
  for(var i=0;i<cand.length;i++)if(buoyOffOk(cand[i],null))return cand[i];
  for(var off=-1500;off<=2600;off+=60)if(buoyOffOk(off,null))return off;
  return null; /* superficie cheia: nao empilha boia em cima de boia */
}
function nextBuoyOff(from){
  var cand=[from+280,from-280,from+560,from-560];
  for(var i=0;i<cand.length;i++)if(buoyOffOk(cand[i],null))return cand[i];
  return freeBuoyOff();
}
function buoyPieces(){
  return solarPanels.map(function(p){
    return {type:'ext',id:'solar',ref:p,off:p.off,row:0,w:250,nome:'Boia Solar'}});
}
function extDefaultOff(id){
  var m=moduleDef(id),off=m?m.off:560;
  var guard=0;
  while(extOverlap(id,off,0,extWidth(id),null)&&guard<40){off+=240;guard++}
  return off;
}
function assignExtDefault(id){
  if(id==='solar')return;
  if(!extPos[id])extPos[id]={off:extDefaultOff(id),row:0};
}
function extWidth(id){
  if(STRUCT_DEF[id])return STRUCT_DEF[id].w;
  var m=moduleDef(id);return m?m.w:220;
}
function extPiecesList(except){
  var list=[{type:'habitat',id:'base',off:0,row:0,w:392,nome:'Módulo Habitat'}];
  EXT_MODULES.forEach(function(id){
    if(id==='solar')return; /* boia flutua na superficie, fora do plato */
    if(equip[id]&&extPos[id])list.push({type:'ext',id:id,off:extPos[id].off,row:extPos[id].row,
      w:extWidth(id),nome:moduleDef(id).nome});
  });
  structPieces.forEach(function(p){
    list.push({type:'struct',kind:p.kind,ref:p,off:p.off,row:p.row,w:STRUCT_DEF[p.kind].w,
      nome:STRUCT_DEF[p.kind].nome});
  });
  if(except)list=list.filter(function(p){return p!==except&&!(except.ref&&p.ref===except.ref)&&
    !(!except.ref&&except.type==='ext'&&p.type==='ext'&&p.id===except.id)});
  return list;
}
function extOverlap(id,off,row,w,except){
  var attach=STRUCT_DEF[id]&&STRUCT_DEF[id].attach;
  return extPiecesList(except).some(function(p){
    if(p.row!==row)return false;
    var overlap=Math.min(off+w/2,p.off+p.w/2)-Math.max(off-w/2,p.off-p.w/2);
    if(overlap<=24)return false;
    if(attach&&(p.type==='habitat'||(p.type==='struct'&&!STRUCT_DEF[p.kind].attach)))return false;
    return true;
  });
}
function supportBelow(off,w){
  return extPiecesList(null).filter(function(p){
    if(p.row!==0)return false;
    if(!(p.type==='habitat'||p.type==='struct'))return false;
    if(p.type==='struct'&&STRUCT_DEF[p.kind].attach)return false;
    var overlap=Math.min(off+w/2,p.off+p.w/2)-Math.max(off-w/2,p.off-p.w/2);
    return overlap>w*0.38;
  });
}
function costText(custo){
  return Object.keys(custo).map(function(k){
    return custo[k]+'× '+ITEMS[k].nome+' (tem '+availText(k,custo[k])+')';
  }).join(' · ');
}
function missingText(custo){
  return Object.keys(custo).filter(function(k){return avail(k)<custo[k]})
    .map(function(k){return (custo[k]-avail(k))+'× '+ITEMS[k].nome+
      ' (tem '+availText(k,custo[k])+' · '+(ITEM_SOURCE[k]||'explore o mar')+')'}).join(' · ');
}
function recipeLockReason(r){
  if(!r||!r.precisa)return '';
  if(r.precisa.indexOf('frag:')===0&&!scanned[r.precisa.slice(5)])
    return ''+icon('lock')+' '+(r.dicaBloqueio||'Escaneie o fragmento pra desbloquear.');
  if(r.precisa.indexOf('equip:')===0&&!equip[r.precisa.slice(6)])
    return ''+icon('lock')+' '+(r.dicaBloqueio||'Instale o módulo anterior primeiro.');
  return '';
}
function buildValidity(){
  var sel=buildUI.sel;
  if(!sel)return {ok:false,reason:'Escolha uma peça na lista pra posicionar.'};
  if(sel.type==='info')
    return {ok:false,reason:sel.desc};
  if(buildUI.mode==='dismantlePick')
    return {ok:false,reason:'Toque numa peça construída pra desmontar (devolve metade dos materiais).'};
  if(buildUI.mode==='dismantleTarget')return dismantleValidity(sel);
  var moving=buildUI.mode==='move';
  var custo=sel.custo||{};
  if(!moving){
    var lock=recipeLockReason(sel.recipe);
    if(lock)return {ok:false,reason:lock};
    if(!canAfford({custo:custo}))
      return {ok:false,reason:'Sem material: falta '+missingText(custo)+'.'};
  }
  if(buildUI.ctx==='int'){
    var slot=buildUI.ghostSlot;
    if(slot<0||slot>=totalSlots())
      return {ok:false,reason:'Sem espaço: o interior tem '+totalSlots()+
        ' espaços. Construa uma Sala/Corredor por fora pra ampliar.'};
    var occ=Object.keys(intPos).filter(function(k){
      return equip[k]&&intPos[k]===slot&&!(moving&&k===sel.id)});
    if(occ.length){
      var nm=moduleDef(occ[0]);
      return {ok:false,reason:'Espaço ocupado por '+(nm?nm.nome:occ[0])+
        ' — escolha outro espaço do chão ou mova/desmonte aquela máquina.'};
    }
    var use=MODULE_USE[sel.id]||0;
    if(!moving&&use&&powerGenRaw()<powerUse()+use)
      return {ok:true,warn:true,reason:''+icon('bolt')+' Sem energia suficiente agora (gera '+powerGenRaw()+
        ', usaria '+(powerUse()+use)+'): a máquina fica desligada até gerar mais — '+
        'construa outra Boia Solar aqui fora (+40 de dia cada).'};
    return {ok:true,reason:'Espaço livre no chão do interior.'};
  }
  /* exterior: boia solar flutua na superficie, cabo ate a base */
  if(sel.id==='solar'){
    var soff=buildUI.ghostOff,swx=base.x+soff;
    var sref=moving&&sel.piece?sel.piece.ref:null;
    if(swx<500||swx>3220)
      return {ok:false,reason:'Fora da área da base: a boia flutua na superfície sobre o platô do recife.'};
    if(Math.abs(soff)<240)
      return {ok:false,reason:'Aí fica a boia sinalizadora da base — afaste a boia solar um pouco (◀ ▶).'};
    if(!buoyOffOk(soff,sref))
      return {ok:false,reason:'Boia encostando em outra boia solar — afaste com ◀ ▶ pra cada uma ter seu espaço na superfície.'};
    if(moving)
      return {ok:true,reason:'Movendo a boia na superfície (grátis): o cabo acompanha até a base.'};
    return {ok:true,reason:'Boia Solar nº '+(solarCount()+1)+' na superfície, cabo até a base: +40 de dia, zero à noite (bateria segura). Geração agora vai pra '+
      (powerGenRaw()+solarEach())+' · consumo '+powerUse()+'.'};
  }
  var off=buildUI.ghostOff,row=buildUI.ghostRow,w=extWidth(sel.id||sel.kind);
  var wx=base.x+off;
  if(wx<500||wx>3220)
    return {ok:false,reason:'Fora da área da base: posicione no grande platô de areia do recife.'};
  if(row===0&&Math.abs(floorY(wx+w/2)-floorY(wx-w/2))>95)
    return {ok:false,reason:'Chão inclinado demais aqui — procure o trecho plano do platô.'};
  var except=moving?sel.piece:null;
  if(extOverlap(sel.id||sel.kind,off,row,w,except))
    return {ok:false,reason:'Sem espaço: encostando em outra peça. Afaste com ◀ ▶ ou arrastando.'};
  var def=STRUCT_DEF[sel.kind];
  if(def&&def.attach){
    var sup=extPiecesList(except).some(function(p){
      if(p.row!==row)return false;
      if(!(p.type==='habitat'||(p.type==='struct'&&!STRUCT_DEF[p.kind].attach)))return false;
      return Math.min(off+w/2,p.off+p.w/2)-Math.max(off-w/2,p.off-p.w/2)>w*0.4;
    });
    if(!sup)return {ok:false,reason:def.nome+' vai na parede de uma sala, corredor, cúpula ou do habitat.'};
  }
  if(row===1){
    var below=supportBelow(off,w);
    if(!below.length)
      return {ok:false,reason:'Andar de cima precisa de apoio: sala, corredor, habitat ou fundação embaixo.'};
    var onFoundation=below.some(function(p){return p.type==='struct'&&p.kind==='fundacao'});
    var hasStair=structPieces.some(function(p){
      return p.kind==='escada'&&Math.abs(p.off-off)<w/2+300});
    if(!onFoundation&&!hasStair&&sel.kind!=='escada')
      return {ok:false,reason:'Sem acesso ao andar de cima: construa uma Escada Vertical ao lado primeiro.'};
  }
  if(moving&&sel.type==='struct'&&sel.piece&&sel.piece.ref&&sel.piece.ref.row===0&&
     !(def&&def.attach)){
    var orfa=structPieces.some(function(q){
      if(q.row!==1||q===sel.piece.ref)return false;
      var qw=STRUCT_DEF[q.kind].w;
      var apoiava=Math.min(q.off+qw/2,sel.piece.ref.off+w/2)-
        Math.max(q.off-qw/2,sel.piece.ref.off-w/2)>qw*0.38;
      var apoia=Math.min(q.off+qw/2,off+w/2)-Math.max(q.off-qw/2,off-w/2)>qw*0.38;
      return apoiava&&!apoia&&
        !extPiecesList(sel.piece).some(function(p){
          return p.row===0&&p.type!=='ext'&&
            Math.min(q.off+qw/2,p.off+p.w/2)-Math.max(q.off-qw/2,p.off-p.w/2)>qw*0.38});
    });
    if(orfa)return {ok:false,reason:'Tem peça apoiada em cima dessa: mover deixaria o andar de cima flutuando. Mova/desmonte a de cima primeiro.'};
  }
  var integDelta=moving?0:(def?def.integ:(sel.id==='doca'?-2:0));
  var integAfter=baseIntegrity()+integDelta;
  if(integAfter<0)
    return {ok:false,reason:'Integridade ficaria '+integAfter+': a base vazaria! '+
      'Construa Fundação (+3), Antepara (+2) ou Painel de Reforço (+4) antes.'};
  var use2=MODULE_USE[sel.id]||0;
  if(!moving&&use2&&powerGenRaw()<powerUse()+use2)
    return {ok:true,warn:true,reason:''+icon('bolt')+' Sem energia suficiente agora (gera '+powerGenRaw()+
      ', usaria '+(powerUse()+use2)+'): fica desligado até gerar mais.'};
  if(integAfter<=2&&integDelta<0)
    return {ok:true,warn:true,reason:''+icon('warn')+' Integridade baixa depois disso ('+integAfter+
      '): reforce com fundação/antepara antes de empilhar mais vidro ou salas.'};
  return {ok:true,reason:row===1?'Apoiado no andar de cima.':'Chão plano do platô, espaço livre.'};
}
function dismantleValidity(sel){
  if(!sel||!sel.existing)return {ok:false,reason:'Escolha uma peça construída pra desmontar.'};
  if(sel.type==='int'||sel.type==='ext'){
    var id=sel.id;
    if(id==='refinador'&&(refineJob||refineOut||
        Object.keys(refineStage.inputs).some(function(k){return refineStage.inputs[k]>0})))
      return {ok:false,reason:'Refinador em uso: colete o lingote ou cancele/retire os minérios dos slots antes de desmontar.'};
    if(id==='armario'&&Object.keys(storage).some(function(k){return storage[k]>0}))
      return {ok:false,reason:'Armário com itens guardados: retire tudo antes de desmontar.'};
    if(id==='biorreator'&&bioFuel>0)
      return {ok:false,reason:'Biorreator com combustível queimando ('+Math.ceil(bioFuel)+
        ' s): espere acabar pra desmontar.'};
    if(id==='laboratorio'&&(labJob||labStage))
      return {ok:false,reason:'Laboratório em uso: termine ou cancele a análise e retire a amostra do slot antes de desmontar.'};
    if(id==='purificador'&&prod.purifReady>0)
      return {ok:false,reason:'Purificador com água pronta no slot: colete antes de desmontar.'};
    if(id==='canteiro'&&prod.cantReady.length)
      return {ok:false,reason:'Canteiro com colheita pronta: colha antes de desmontar.'};
    if(id==='aquario'&&prod.aquaReady.length)
      return {ok:false,reason:'Aquário com peixe pronto: colete antes de desmontar.'};
    if(id==='fabricadorBase'&&craftQueue.length)
      return {ok:false,reason:'Fabricador com fila andando: espere terminar pra desmontar.'};
    if(id==='solar'&&solarCount()<=1)
      return {ok:true,warn:true,reason:''+icon('warn')+' É sua única boia solar: sem ela a base vive só da bateria e apaga à noite.'};
    if(id==='solar')
      return {ok:true,reason:'Desmontar devolve metade dos materiais. Restam '+(solarCount()-1)+
        ' boia(s) gerando +'+((solarCount()-1)*40)+' de dia.'};
    return {ok:true,reason:'Desmontar devolve metade dos materiais.'};
  }
  var p=sel.piece.ref,def=STRUCT_DEF[p.kind];
  var integAfter=baseIntegrity()-def.integ;
  if(integAfter<0)
    return {ok:false,reason:'Integridade ficaria '+integAfter+' sem essa peça: a base vazaria. Reforce antes.'};
  if(def.slots){
    var usedSlots=Object.keys(intPos).filter(function(k){return equip[k]}).length;
    if(usedSlots>totalSlots()-def.slots)
      return {ok:false,reason:'As máquinas ocupam o espaço dessa sala: desmonte ou mova máquinas antes.'};
  }
  var supports=extPiecesList(null).some(function(q){
    return q.row===1&&q!==sel.piece&&
      Math.min(q.off+q.w/2,p.off+def.w/2)-Math.max(q.off-q.w/2,p.off-def.w/2)>q.w*0.38 &&
      p.row===0;
  });
  if(supports&&p.row===0)
    return {ok:false,reason:'Tem peça apoiada em cima dessa: desmonte a de cima primeiro.'};
  return {ok:true,reason:'Desmontar devolve metade dos materiais.'};
}
function refundText(custo){
  var parts=Object.keys(custo).map(function(k){
    var n=Math.floor(custo[k]/2);return n?n+'× '+ITEMS[k].nome:null;
  }).filter(Boolean);
  return parts.length?parts.join(' · '):'nenhum material (peça barata)';
}
function payCost(custo){return payStock(custo)}
function refundCost(custo){
  Object.keys(custo).forEach(function(k){inv[k]+=Math.floor(custo[k]/2)});
}
function buildPaletteItems(){
  var items=[];
  if(buildUI.ctx==='int'){
    items.push({type:'organize',id:'organizar',nome:'Organizar por zonas',ic:'broom',custo:{},
      desc:'Devolve cada máquina pra sua zona: oficina, armazenamento, laboratório e vida/plantio. Grátis e na hora.',
      existing:false});
    INT_MACHINES.forEach(function(id){
      var r=recipeById(id);
      items.push({type:'int',id:id,recipe:r,nome:r.nome,ic:r.ic,custo:r.custo,desc:r.desc,
        existing:!!equip[id]});
    });
  }else{
    EXT_MODULES.forEach(function(id){
      var r=recipeById(id);
      if(id==='solar'){
        items.push({type:'ext',id:id,recipe:r,ic:r.ic,custo:r.custo,desc:r.desc,
          nome:r.nome+(solarCount()?' ×'+solarCount():''),existing:false});
        return;
      }
      items.push({type:'ext',id:id,recipe:r,nome:r.nome,ic:r.ic,custo:r.custo,desc:r.desc,
        existing:!!equip[id]});
    });
    Object.keys(STRUCT_DEF).forEach(function(kind){
      var d=STRUCT_DEF[kind];
      var count=structPieces.filter(function(p){return p.kind===kind}).length;
      items.push({type:'struct',kind:kind,nome:d.nome+(count?' ×'+count:''),ic:d.ic,
        custo:d.custo,desc:d.desc,existing:false});
    });
    items.push({type:'info',id:'turbina',ic:'swirl',custo:{},
      nome:'Turbina de Fluxo'+(turbineCount()?' ×'+turbineCount():''),
      desc:'Não vai no platô: fabrique e instale numa correnteza livre (arco, caverna, algas) com PEGAR. +28 dia e noite cada; várias somam.',
      existing:false});
  }
  return items;
}
function renderBuildBar(){
  if(!buildUI.active)return;
  $('buildTitle').innerHTML=buildUI.ctx==='int'?
    ''+icon('hammer')+' Construir dentro da base':''+icon('hammer')+' Construir fora da base';
  $('buildInfo').innerHTML=''+icon('bolt')+' '+powerSummary()+
    ' · '+icon('brick')+' integridade '+baseIntegrity()+
    ' · '+icon('sofa')+' espaços livres '+freeSlots()+'/'+totalSlots()+
    ' · perigo pausado'+
    (powerAdvice()?'<br><b>'+powerAdvice()+'</b>':'');
  var pal=$('buildPalette');pal.innerHTML='';
  buildPaletteItems().forEach(function(it){
    var b=document.createElement('button');
    var isSel=buildUI.sel&&buildUI.sel.type===it.type&&
      (it.type==='struct'?buildUI.sel.kind===it.kind:buildUI.sel.id===it.id)&&
      buildUI.mode!=='dismantlePick';
    var lock=it.recipe?recipeLockReason(it.recipe):'';
    var missing=!it.existing&&it.type!=='info'&&!canAfford({custo:it.custo});
    b.className='buildCard'+(isSel?' sel':'')+(it.existing?' owned':'')+
      (lock?' locked':(missing?' missing':''));
    b.innerHTML=icon(it.ic)+' '+it.nome+'<small>'+
      (it.type==='organize'?'grátis · arruma as zonas':
      it.existing?'✓ construído — toque pra mover':
        lock?''+icon('lock')+' bloqueado':missing?'faltam materiais':
        it.id==='solar'?'+40 de dia cada · '+costText(it.custo):
        costText(it.custo)||'informação')+'</small>';
    b.onclick=function(){selectBuildItem(it)};
    pal.appendChild(b);
  });
  var sel=buildUI.sel,v=buildValidity();
  var info='';
  if(buildUI.mode==='dismantlePick'){
    info=icon('warn')+' <b>Desmontar:</b> toque numa peça construída '+
      (buildUI.ctx==='int'?'no chão do interior':'no platô')+
      ' pra ver o que recupera. Toque em Desmontar de novo pra voltar.';
  }else if(sel){
    info='<b>'+(sel.ic||'')+' '+(sel.nome||'')+'</b> — '+(sel.desc||'')+'<br>';
    if(buildUI.mode==='move')info+='Movendo (grátis): arraste, use ◀ ▶'+
      (buildUI.ctx==='ext'?' e ▲ Andar':'')+', depois confirme. ';
    else if(buildUI.mode==='dismantleTarget')
      info+='Recupera: '+refundText(sel.custo||{})+'. Ou toque em Mover pra reposicionar grátis. ';
    else if(sel.type!=='info')info+='Custo: '+costText(sel.custo||{})+'. ';
    var def=STRUCT_DEF[sel.kind];
    if(def)info+='Integridade '+(def.integ>=0?'+':'')+def.integ+
      (def.slots?' · +'+def.slots+' espaços dentro':'')+'. ';
    if(sel.id&&MODULE_USE[sel.id])info+='Consome '+MODULE_USE[sel.id]+' de energia. ';
    if(sel.id==='solar')info+='Você tem '+solarCount()+' boia(s): +'+(solarCount()*40)+
      ' de dia no total, zero à noite (bateria '+Math.round(baseBattery)+'/'+batteryCap()+' segura). ';
    info+='<span class="'+(v.ok?(v.warn?'warn':'ok'):'bad')+'">'+v.reason+'</span>';
  }else{
    info=buildUI.ctx==='int'?
      'Escolha uma máquina e toque no espaço do chão onde ela vai ficar. Máquina já construída: toque nela pra mover.':
      'Escolha uma peça e arraste o fantasma pelo platô (◀ ▶ ajusta, ▲ troca de andar). Peça construída: toque pra mover.';
  }
  $('buildSel').innerHTML=info;
  var conf=$('buildConfirm');
  conf.innerHTML=buildUI.mode==='dismantleTarget'?'Desmontar e recuperar':
    buildUI.mode==='move'?'Confirmar novo lugar':
    v.ok&&v.warn?'Construir mesmo assim '+icon('warn')+'':'Construir aqui';
  conf.className=v.ok?(v.warn?'warnBtn':''):'blocked';
  $('buildUp').style.display=buildUI.ctx==='ext'?'':'none';
  $('buildMove').classList.toggle('hidden',
    !(buildUI.sel&&buildUI.sel.existing&&buildUI.mode==='dismantleTarget'));
  $('buildDismantle').className=buildUI.mode==='dismantlePick'?'on':'';
  $('buildDismantle').textContent=buildUI.mode==='dismantlePick'?'Cancelar desmontar':'Desmontar';
}
function selectBuildItem(it){
  audio();
  if(it.type==='organize'){organizeInterior();return}
  if(it.type==='info'){
    buildUI.sel=it;buildUI.mode='place';
    toast(inv.turbinaItem?'Turbina na mochila: leve até uma correnteza livre e instale com PEGAR':
      scanned.turbina?'Fabrique a Turbina num fabricador e instale numa correnteza livre (+28 cada, somam; você tem '+turbineCount()+')':
      ''+icon('lock')+' Escaneie o fragmento da turbina no destroço termal','gold');
    renderBuildBar();return;
  }
  if(it.existing){
    buildUI.sel=it;buildUI.mode='move';
    if(it.type==='ext'&&extPos[it.id]){
      buildUI.ghostOff=extPos[it.id].off;buildUI.ghostRow=extPos[it.id].row;
      it.piece=extPiecesList(null).filter(function(p){return p.type==='ext'&&p.id===it.id})[0];
    }
    if(it.type==='int')buildUI.ghostSlot=intPos[it.id]!==undefined?intPos[it.id]:0;
    toast('Movendo '+it.nome+': escolha o novo lugar e confirme (grátis)');
  }else{
    buildUI.sel=it;buildUI.mode='place';
    if(buildUI.ctx==='int'){
      var prefI=INT_ORDER.indexOf(it.id),free=-1,bdI=1e9;
      for(var i=0;i<totalSlots();i++){
        var occ=Object.keys(intPos).some(function(k){return equip[k]&&intPos[k]===i});
        if(!occ&&Math.abs(i-prefI)<bdI){bdI=Math.abs(i-prefI);free=i}
      }
      buildUI.ghostSlot=free>=0?free:0;
    }else if(buildUI.ghostOff===undefined)buildUI.ghostOff=560;
    if(it.id==='solar'&&!buoyOffOk(buildUI.ghostOff,null))
      buildUI.ghostOff=freeBuoyOff();
  }
  sfx.scanTick();
  renderBuildBar();
}
function confirmBuild(){
  if(!buildUI.active)return;
  var sel=buildUI.sel,v=buildValidity();
  if(!v.ok){sfx.scanTick();toast(v.reason,'bad');renderBuildBar();return}
  if(buildUI.mode==='dismantleTarget'){doDismantle(sel);return}
  buildUsed=true;
  if(buildUI.mode==='move'){
    if(sel.type==='ext'&&sel.piece&&sel.piece.ref)sel.piece.ref.off=buildUI.ghostOff;
    else if(sel.type==='ext')extPos[sel.id]={off:buildUI.ghostOff,row:buildUI.ghostRow};
    else if(sel.type==='int')intPos[sel.id]=buildUI.ghostSlot;
    else if(sel.type==='struct'&&sel.piece&&sel.piece.ref){
      sel.piece.ref.off=buildUI.ghostOff;sel.piece.ref.row=buildUI.ghostRow;
    }
    sfx.build();toast(sel.nome+' movido pro novo lugar','gold');
    buildUI.mode='place';buildUI.sel=null;
    refreshInv();checkQuests();renderBuildBar();return;
  }
  payCost(sel.custo||{});
  if(sel.type==='struct'){
    structPieces.push({kind:sel.kind,off:buildUI.ghostOff,row:buildUI.ghostRow});
    if(sel.kind==='sala')discover('salaBase');
    if(sel.kind==='cupula')discover('cupulaBase');
    if(sel.kind==='fundacao'||sel.kind==='reforco'||sel.kind==='antepara')discover('fundacaoBase');
    burst(base.x+buildUI.ghostOff,floorY(base.x+buildUI.ghostOff)-(buildUI.ghostRow?ROW_H:0)-110,'#fcd34d',26);
    toast(sel.nome+' construído! Integridade '+baseIntegrity()+
      (STRUCT_DEF[sel.kind].slots?' · interior agora tem '+totalSlots()+' espaços':''),'gold');
  }else if(sel.type==='ext'&&sel.id==='solar'){
    solarPanels.push({off:buildUI.ghostOff,row:0});syncGen();discover('solar');
    burst(base.x+buildUI.ghostOff,96,'#fcd34d',26);
    toast('Boia Solar nº '+solarCount()+' flutuando na superfície, cabo ligado na base! '+
      powerSummary()+(powerGenRaw()<powerUse()?' — construa outra pra folga':''),'gold');
    /* continua selecionada e pula pro proximo espaco: fazer varias sem trabalho */
    buildUI.ghostOff=nextBuoyOff(buildUI.ghostOff)||buildUI.ghostOff;
    sel.nome='Boia Solar ×'+solarCount();
  }else if(sel.type==='ext'){
    equip[sel.id]=1;extPos[sel.id]={off:buildUI.ghostOff,row:buildUI.ghostRow};
    discover(sel.id);
    burst(base.x+buildUI.ghostOff,floorY(base.x+buildUI.ghostOff)-110,'#fcd34d',26);
    toast(sel.nome+' posicionado onde você escolheu!','gold');
    buildUI.sel=null;
  }else if(sel.type==='int'){
    equip[sel.id]=1;intPos[sel.id]=buildUI.ghostSlot;
    discover(sel.id==='fabricadorBase'?'base':sel.id);
    toast(sel.nome+' instalado no espaço '+(buildUI.ghostSlot+1)+' do interior!','gold');
    if(sel.id==='refinador')toast('Refinador pronto: saia do modo construção, abra ele e coloque 3 minérios nos slots','gold');
    buildUI.sel=null;
  }
  sfx.build();refreshInv();checkQuests();renderBuildBar();
}
function doDismantle(sel){
  var v=dismantleValidity(sel);
  if(!v.ok){toast(v.reason,'bad');renderBuildBar();return}
  refundCost(sel.custo||{});
  if(sel.type==='struct'&&sel.piece&&sel.piece.ref){
    structPieces=structPieces.filter(function(p){return p!==sel.piece.ref});
  }else if(sel.id==='solar'&&sel.piece&&sel.piece.ref){
    solarPanels=solarPanels.filter(function(p){return p!==sel.piece.ref});
    syncGen();
  }else{
    equip[sel.id]=0;
    if(sel.type==='ext')delete extPos[sel.id];
    if(sel.type==='int')delete intPos[sel.id];
    if(sel.id==='biorreator')bioFuel=0;
  }
  buildUsed=true;
  sfx.build();
  toast(sel.nome+' desmontado — recuperou '+refundText(sel.custo||{}),'gold');
  buildUI.sel=null;buildUI.mode='place';
  refreshInv();checkQuests();renderBuildBar();
}
function dismantleButton(){
  if(!buildUI.active)return;
  audio();
  if(buildUI.mode==='dismantlePick'){
    buildUI.mode='place';buildUI.sel=null;renderBuildBar();return;
  }
  if(buildUI.sel&&buildUI.sel.existing&&buildUI.mode==='move'){
    buildUI.mode='dismantleTarget';
    renderBuildBar();return;
  }
  buildUI.mode='dismantlePick';buildUI.sel=null;
  toast('Toque numa peça construída pra desmontar');
  renderBuildBar();
}
function pickDismantleAt(worldX,slot,worldY){
  var target=null;
  if(buildUI.ctx==='int'){
    var id=Object.keys(intPos).filter(function(k){return equip[k]&&intPos[k]===slot})[0];
    if(id){
      var r=recipeById(id);
      target={type:'int',id:id,recipe:r,nome:r.nome,ic:r.ic,custo:r.custo,desc:r.desc,existing:true};
    }
  }else{
    var off=worldX-base.x,best=null,bd=1e9;
    var wantRow=(worldY!==undefined&&worldY<floorY(worldX)-ROW_H*0.55)?1:0;
    extPiecesList(null).concat(buoyPieces()).forEach(function(p){
      if(p.type==='habitat')return;
      var d=Math.abs(p.off-off)+(p.row===wantRow?0:10000);
      if(Math.abs(p.off-off)<p.w/2+70&&d<bd){bd=d;best=p}
    });
    if(best){
      if(best.type==='ext'){
        var r2=recipeById(best.id);
        target={type:'ext',id:best.id,recipe:r2,nome:r2.nome,ic:r2.ic,custo:r2.custo,
          desc:r2.desc,existing:true,piece:best};
      }else{
        var d2=STRUCT_DEF[best.kind];
        target={type:'struct',kind:best.kind,nome:d2.nome,ic:d2.ic,custo:d2.custo,
          desc:d2.desc,existing:true,piece:best};
      }
    }
  }
  if(!target){toast('Nenhuma peça construída aí — toque direto numa peça','bad');return}
  buildUI.sel=target;buildUI.mode='dismantleTarget';
  sfx.scanTick();renderBuildBar();
}
function enterBuildMode(){
  if(!playing||modalOpen)return;
  if(!equip.construtora){
    toast('Você precisa da Ferramenta Construtora: pegue no destroço da borda do recife e repare na cápsula','bad');
    return;
  }
  if(!base){
    toast('Construa o Módulo Habitat primeiro (Fabricar → Base) no platô de areia','bad');
    return;
  }
  if(!interiorMode&&!baseArea()){
    toast('Vá até perto da sua base (ou entre nela) pra construir','bad');
    return;
  }
  buildUI.active=true;
  buildUI.ctx=interiorMode?'int':'ext';
  buildUI.sel=null;buildUI.mode='place';
  if(buildUI.ctx==='ext'){
    buildUI.ghostOff=clamp(Math.round((P.x-base.x)/20)*20,-1300,2400);
    if(Math.abs(buildUI.ghostOff)<320)buildUI.ghostOff=560;
    buildUI.ghostRow=0;
  }else{
    var gg=interiorGeom();
    buildUI.ghostSlot=clamp(Math.floor((interiorX*gg.totalW-gg.margin)/gg.slotW),0,totalSlots()-1);
  }
  $('buildBar').classList.remove('hidden');
  $('hud').classList.add('building');
  sfx.build();
  toast(buildUI.ctx==='int'?
    ''+icon('hammer')+' Construindo dentro: escolha a máquina e toque no espaço do chão. Perigo pausado':
    ''+icon('hammer')+' Construindo fora: arraste o fantasma pelo platô, ▲ empilha andar. Perigo pausado','gold');
  renderBuildBar();
}
function exitBuildMode(silent){
  if(!buildUI.active)return;
  buildUI.active=false;buildUI.sel=null;buildUI.mode='place';
  $('buildBar').classList.add('hidden');
  $('hud').classList.remove('building');
  if(!silent)toast('Modo construção fechado');
}
function toggleBuildMode(){
  if(buildUI.active)exitBuildMode();
  else enterBuildMode();
}
$('btnBuild').onclick=function(){audio();toggleBuildMode()};
$('buildConfirm').onclick=function(){audio();confirmBuild()};
$('buildExit').onclick=function(){audio();exitBuildMode()};
$('buildDismantle').onclick=dismantleButton;
$('buildMove').onclick=function(){
  var sel=buildUI.sel;
  if(!sel||!sel.existing)return;
  buildUI.mode='move';
  if(sel.type==='struct'&&sel.piece){buildUI.ghostOff=sel.piece.off;buildUI.ghostRow=sel.piece.row}
  if(sel.type==='ext'&&sel.piece&&sel.piece.ref){buildUI.ghostOff=sel.piece.ref.off;buildUI.ghostRow=0}
  else if(sel.type==='ext'&&extPos[sel.id]){buildUI.ghostOff=extPos[sel.id].off;buildUI.ghostRow=extPos[sel.id].row}
  if(sel.type==='int')buildUI.ghostSlot=intPos[sel.id]||0;
  toast('Movendo '+sel.nome+': escolha o novo lugar e confirme (grátis)');
  renderBuildBar();
};
$('buildLeft').onclick=function(){nudgeGhost(-1)};
$('buildRight').onclick=function(){nudgeGhost(1)};
$('buildUp').onclick=function(){
  if(buildUI.ctx!=='ext')return;
  buildUI.ghostRow=buildUI.ghostRow?0:1;sfx.scanTick();renderBuildBar();
};
function nudgeGhost(dir){
  audio();
  if(buildUI.ctx==='int')
    buildUI.ghostSlot=clamp(buildUI.ghostSlot+dir,0,Math.max(0,totalSlots()-1));
  else buildUI.ghostOff=clamp(buildUI.ghostOff+dir*60,-1500,2600);
  sfx.scanTick();renderBuildBar();
}
/* arrastar/tocar no cenario move o fantasma; no modo desmontar, escolhe a peca */
var buildDrag=false;
canvas.addEventListener('pointerdown',function(e){
  if(buildUI.active){if(!modalOpen){buildDrag=true;buildPointerAt(e)}return}
  if(!playing||modalOpen||interiorMode||inSub||droneMode)return;
  /* clique/toque no proprio recurso: se ele esta ao alcance do
     mergulhador, coleta/pega na hora, igual apertar PEGAR/E */
  var wx=e.clientX+cam.x,wy=e.clientY+cam.y,hit=false;
  nodes.forEach(function(n){
    if(n.charges>0&&Math.hypot(n.x-wx,n.y-wy)<105&&
       Math.hypot(n.x-P.x,n.y-P.y)<218)hit=true;
  });
  if(!hit)critters.forEach(function(c){
    if(c.respawnT<=0&&Math.hypot(c.x-wx,c.y-wy)<85&&
       Math.hypot(c.x-P.x,c.y-P.y)<218)hit=true;
  });
  if(!hit)fragments.forEach(function(f){
    if(!f.done&&Math.hypot(f.x-wx,f.y-wy)<95&&
       Math.hypot(f.x-P.x,f.y-P.y)<230)hit=true;
  });
  if(hit){audio();actionHeld=true;pressAction();
    setTimeout(function(){actionHeld=false},120)}
});
canvas.addEventListener('pointermove',function(e){
  if(!buildUI.active||!buildDrag||modalOpen)return;
  if(buildUI.mode==='dismantlePick'||buildUI.mode==='dismantleTarget')return;
  buildPointerAt(e);
});
['pointerup','pointercancel'].forEach(function(ev){
  canvas.addEventListener(ev,function(){buildDrag=false});
});
function buildPointerAt(e){
  if(buildUI.ctx==='int'){
    var g=interiorGeom();
    var slot=clamp(Math.floor((e.clientX-g.rx-g.margin)/g.slotW),0,totalSlots()-1);
    if(buildUI.mode==='dismantlePick'){pickDismantleAt(0,slot);return}
    buildUI.ghostSlot=slot;
  }else{
    var wx=e.clientX+cam.x;
    if(buildUI.mode==='dismantlePick'){pickDismantleAt(wx,0,e.clientY+cam.y);return}
    buildUI.ghostOff=clamp(Math.round((wx-base.x)/20)*20,-1500,2600);
  }
  renderBuildBar();
}

/* ================= sinais, registro e beacons =================
   Exploracao guiada sem mapa: sinais do registro apontam o proximo destino,
   cada vez mais fundo; beacons do jogador tem nome, cor e liga/desliga. */
var SIGNALS=[
  {x:2380,nome:'Destroço do recife',req:function(){return true},
   hint:'Sinal fraco a leste do platô: algo caiu na borda do recife.'},
  {x:3980,nome:'Destroço da encosta',req:function(){return equip.construtora},
   hint:'Novo sinal: destroço na encosta longa, descendo pra direita.'},
  {x:6200,nome:'Caverna de Cristal',req:function(){return equip.scanner},
   hint:'Sinal ecoando de uma caverna luminosa na encosta.'},
  {x:7980,nome:'Destroço da descida',req:function(){return equip.pesPato||scanned.pesPato},
   hint:'Sinal mais fundo: destroço na descida pro cânion.'},
  {x:11280,nome:'Grande destroço do abismo',req:function(){return maxDepth>=110},
   hint:'Sinal profundo no abismo bioluminescente. Prepare oxigênio e pressão.'},
  {x:14200,nome:'Destroço termal',req:function(){return equip.traje||equip.submersivel},
   hint:'Sinal além do abismo, no bioma termal vulcânico. Cuidado com o calor.'},
  {x:16200,nome:'Floresta de Algas Gigantes',req:function(){return P.x>12400},
   hint:'Sinal subindo pro leste: algas gigantes e correntezas.'},
  {x:17600,nome:'Destroço das anêmonas',req:function(){return P.x>15200},
   hint:'Sinal nas colinas de anêmonas.'},
  {x:19000,nome:'Planície Gramínea',req:function(){return P.x>17200},
   hint:'Sinal na planície gramínea do leste distante.'},
  {x:20150,nome:'Nave caída',req:function(){return P.x>18800},
   hint:'Sinal enorme no campo de destroços: a nave caída.'}
];
var ZONE_HINTS={
  'Recife de Corais':'raso e seguro. Titânio, quartzo e peixes de comida.',
  'Jardins de Coral e Anêmonas':'corais e anêmonas. Olho no baiacu enterrado na areia.',
  'Encosta Rochosa':'o fundo desce. Predador territorial patrulha aqui — ouça o aviso.',
  'Caverna de Cristal':'cristais e medusas elétricas. Lanterna ajuda.',
  'Cânion Profundo':'fundo e escuro. Cardumes de peixe-véu e pressão subindo.',
  'Borda do Abismo':'a queda pro abismo. Confira seu limite de pressão.',
  'Abismo Bioluminescente':'escuridão e serpente que fareja luz. Sem lanterna, ela percebe menos.',
  'Bioma Termal Vulcânico':'fontes termais e tubarão de cinzas. Calor machuca sem traje.',
  'Floresta de Algas Gigantes':'enguia elétrica entre as algas: choque se encostar.',
  'Colinas de Anêmonas':'anêmonas rosadas e raias de vidro.',
  'Planície Gramínea':'grama alta, cardumes grandes e destroços ao leste.',
  'Campo de Destroços':'a nave caída. Procure a caixa-preta piscando em vermelho nos destroços.'
};
function activeSignal(){
  if(signalIdx>=SIGNALS.length)return null;
  var sg=SIGNALS[signalIdx];
  return sg.req()?sg:null;
}
function tickExploration(dt,depth){
  zoneToastCd-=dt;predToastCd-=dt;
  if(!interiorMode&&playing){
    var zone=zoneOf(P.x,depth);
    if(zone!==lastZone){
      var first=lastZone==='';
      lastZone=zone;
      if(!first&&zoneToastCd<=0){
        zoneToastCd=5;
        toast(''+icon('log')+' Registro: '+zone+' — '+(ZONE_HINTS[zone]||''),'gold');
        tone(740,990,.22,'sine',.07);
      }
    }
  }
  var sg=activeSignal();
  if(sg&&!interiorMode&&Math.hypot(sg.x-P.x,floorY(sg.x)-140-P.y)<320){
    toast(''+icon('radar')+' Sinal alcançado: '+sg.nome+'. Explore o lugar — fragmentos e caixas de dados por perto','gold');
    sfx.unlock();
    signalIdx++;
    var next=SIGNALS[signalIdx];
    if(next)setTimeout(function(){toast(''+icon('log')+' '+next.hint,'gold')},2600);
  }
  /* aviso de predador: som-assinatura + marcador antes do perigo */
  predWarnTarget=null;
  if(!buildUI.active&&!interiorMode&&!droneMode){
    var best=null,bd=700;
    critters.forEach(function(c){
      if(['tubarao','serpente','tubaraoCinzas'].indexOf(c.type)<0||c.respawnT>0)return;
      var d=Math.hypot(c.x-P.x,c.y-P.y);
      if(d<bd){bd=d;best=c}
    });
    if(best){
      predWarnTarget=best;
      if(predToastCd<=0&&bd<620){
        predToastCd=11;
        var nome={tubarao:'Tubarão de Recife',serpente:'Serpente do Abismo',
          tubaraoCinzas:'Tubarão de Cinzas'}[best.type];
        toast(''+icon('log')+' Forma de vida agressiva próxima: '+nome+' a '+Math.round(bd/10)+
          ' m. Ouça o aviso, veja a direção e mantenha distância','bad');
        if(best.type==='serpente')tone(1500,820,.34,'square',.045);
        else if(best.type==='tubaraoCinzas')tone(82,52,.5,'sawtooth',.09);
        else tone(118,68,.45,'sawtooth',.08);
        if(navigator.vibrate)navigator.vibrate(35);
      }
    }
  }
  /* aproximando do limite de pressao */
  var limit=inSub?(equip.casco?320:235):(equip.traje?305:185);
  if(depth>limit-30&&depth<=limit&&!depthWarned&&!interiorMode){
    depthWarned=true;
    toast(''+icon('warn')+' Perto do limite de pressão ('+limit+' m): '+
      (inSub?'fabrique o Casco Reforçado pra descer mais':'o Traje Reforçado amplia pra 305 m'),'bad');
    sfx.warn();
  }
  if(depth<limit-70)depthWarned=false;
}
var BEACON_CORES=['#fdba74','#5eead4','#f9a8d4','#fde68a','#93c5fd','#c4b5fd'];
var BEACON_NOMES=['Marco','Recurso','Destroço','Caverna','Perigo','Posto avançado'];
function beaconName(i){return BEACON_NOMES[i%BEACON_NOMES.length]+' '+(Math.floor(i/BEACON_NOMES.length)+1)}

/* ================= interior de destroço (mini-dungeon) ================= */
var WRECK_LOOT=[
  {caixa:{cobre:2,quartzo:1},cofre:{prata:1,ouro:1}},
  {caixa:{titanio:3,cobre:1},cofre:{prata:2,cobre:2}},
  {caixa:{prata:2,quartzo:2},cofre:{ouro:2,placaTitanio:1}},
  {caixa:{ouro:2,rubi:1},cofre:{ligaPrata:1,nucleoEnergia:1}},
  {caixa:{ouro:2,prata:2},cofre:{rubi:2,nucleoEnergia:1}},
  {caixa:{prata:2,fibra:2},cofre:{ouro:2,circuito:1}},
  {caixa:{placaTitanio:2,circuito:1},cofre:{nucleoEnergia:2,rubi:1}}
];
function nearestWreck(){
  var best=null,bd=430;
  wrecks.forEach(function(w,i){
    var d=Math.hypot(w.x-P.x,(w.y||floorY(w.x)-100)-P.y);
    if(d<bd){bd=d;best={w:w,idx:i}}
  });
  return best;
}
/* Caixa-preta da nave: nada de interior de destroco. Cada destroco tem sua
   caixa assentada nos detritos, luz vermelha piscando SOS. Segurar PEGAR/E
   abre a parte de dados; o compartimento selado pede o cortador. O conteudo
   e exatamente o que o destroco liberava, registrado sem pop-up. */
var blackBoxOpen=null,blackBoxBeepCd=0;
function blackBoxPos(w){
  var x=w.x+w.w*0.56;
  return {x:x,y:floorY(x)-44};
}
function nearBlackBox(nw){
  if(!nw)return false;
  var bp=blackBoxPos(nw.w);
  return Math.hypot(bp.x-P.x,bp.y-P.y)<235;
}
function lootWeight(loot){
  return Object.keys(loot).reduce(function(a,k){
    return a+loot[k]*(ITEM_WEIGHT[k]||1)},0);
}
function startBlackBox(nw){
  var w=nw.w,loot=WRECK_LOOT[nw.idx]||WRECK_LOOT[0];
  if(blackBoxOpen&&blackBoxOpen.idx===nw.idx)return;
  if(!w.caixaDone){
    if(invWeight()+lootWeight(loot.caixa)>capacity()){
      toast('Mochila cheia pro conteúdo da caixa-preta — guarde algo e volte','bad');return;
    }
    blackBoxOpen={idx:nw.idx,stage:'caixa',t:0,total:equip.scanner?1.1:1.7};
    toast('Abrindo a caixa-preta… fique perto até terminar');
    return;
  }
  if(!w.cofreDone){
    if(!equip.cortador){
      toast('Compartimento selado da caixa-preta — precisa do Cortador de Plasma','bad');return;
    }
    if(cutterBatt<18){
      toast('Cortador sem bateria suficiente (18%) — recarregue na base','bad');return;
    }
    if(invWeight()+lootWeight(loot.cofre)>capacity()){
      toast('Mochila cheia pro compartimento selado — guarde algo e volte','bad');return;
    }
    blackBoxOpen={idx:nw.idx,stage:'cofre',t:0,total:2.3};
    toast('Cortando o compartimento selado da caixa-preta… fique perto até terminar');
    return;
  }
  toast('Caixa-preta do '+w.nome+' já aberta e registrada no catálogo');
}
function finishBlackBox(){
  var w=wrecks[blackBoxOpen.idx],loot=WRECK_LOOT[blackBoxOpen.idx]||WRECK_LOOT[0];
  var stage=blackBoxOpen.stage;blackBoxOpen=null;
  var items=stage==='caixa'?loot.caixa:loot.cofre;
  if(stage==='caixa')w.caixaDone=1;else{w.cofreDone=1;cutterBatt=Math.max(0,cutterBatt-18)}
  var txt=Object.keys(items).map(function(k){
    inv[k]+=items[k];discover(k);
    return items[k]+'× '+ITEMS[k].nome}).join(' · ');
  var bp=blackBoxPos(w);
  sfx.unlock();burst(bp.x,bp.y,'#fda4af',26);burst(bp.x,bp.y,'#5eead4',18);
  toast((stage==='caixa'?''+icon('box')+' Caixa-preta aberta ('+w.nome+'): ':''+icon('unlock')+' Compartimento selado aberto ('+w.nome+'): ')+
    txt+(stage==='cofre'?' · cortador −18%':''),'gold');
  refreshInv();checkQuests();
  if(typeof saveGame==='function')saveGame(false);
}
function tickBlackBox(dt){
  blackBoxBeepCd=Math.max(0,blackBoxBeepCd-dt);
  /* bip fraco de SOS ao aproximar de caixa ainda fechada */
  var nw=nearestWreck();
  if(nw&&playing&&!interiorMode&&(!nw.w.caixaDone||!nw.w.cofreDone)){
    var bp=blackBoxPos(nw.w);
    if(Math.hypot(bp.x-P.x,bp.y-P.y)<540&&blackBoxBeepCd<=0){
      blackBoxBeepCd=2.4;
      tone(1560,1560,.07,'sine',.03);
      setTimeout(function(){tone(1560,1560,.07,'sine',.024)},170);
      setTimeout(function(){tone(1560,1560,.12,'sine',.03)},340);
    }
  }
  if(!blackBoxOpen)return;
  var w=wrecks[blackBoxOpen.idx],bp2=blackBoxPos(w);
  if(modalOpen||inSub||droneMode||interiorMode||
     Math.hypot(bp2.x-P.x,bp2.y-P.y)>300){
    blackBoxOpen=null;return;
  }
  blackBoxOpen.t+=dt;P.collectT=0.2;
  if(Math.floor(time*9)!==Math.floor((time-dt)*9)){
    sfx.scanTick();
    burst(bp2.x+rr(-26,26),bp2.y+rr(-24,10),'#fda4af',1);
  }
  if(blackBoxOpen.t>=blackBoxOpen.total)finishBlackBox();
}
function drawBlackBox(w,idx){
  var bp=blackBoxPos(w);
  if(bp.x<cam.x-220||bp.x>cam.x+VW+220)return;
  var fy=floorY(bp.x),done=w.caixaDone&&w.cofreDone;
  ctx.fillStyle='rgba(2,16,30,.45)';
  ctx.beginPath();ctx.ellipse(bp.x,fy+8,74,11,0,0,6.29);ctx.fill();
  drawSpriteBottom(SPR.detritos,bp.x-62,fy+10,124,idx%2===0,0,0.9);
  /* caixa-preta própria: maleta laranja de voo com antena e luzes vermelhas,
     assentada e meio enterrada nos detritos do destroço */
  ctx.fillStyle='rgba(200,180,140,.28)';
  ctx.beginPath();ctx.ellipse(bp.x,fy+7,58,9,0,0,6.29);ctx.fill();
  drawSpriteBottom(SPR.caixaPreta,bp.x,fy+9,116,idx%2===1,-0.035,done?0.55:1);
  if(!done){
    /* SOS: tres piscadas curtas, pausa, repete — na luzinha da tampa */
    var ph=time%2.4,on=(ph<0.16||(ph>0.34&&ph<0.5)||(ph>0.68&&ph<0.84));
    var lx=bp.x+(idx%2===1?-26:26),ly=fy-66;
    var glow=ctx.createRadialGradient(lx,ly,2,lx,ly,on?58:26);
    glow.addColorStop(0,'rgba(244,63,94,'+(on?0.55:0.16)+')');
    glow.addColorStop(1,'rgba(244,63,94,0)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(lx,ly,on?58:26,0,6.29);ctx.fill();
    ctx.fillStyle=on?'#fb7185':'rgba(190,40,60,.75)';
    ctx.beginPath();ctx.arc(lx,ly,on?6.5:4.5,0,6.29);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.85)';
    ctx.beginPath();ctx.arc(lx-2,ly-2,1.8,0,6.29);ctx.fill();
    /* anel do sinal se expandindo */
    var ring=(time*0.42+idx*0.23)%1;
    ctx.strokeStyle='rgba(251,113,133,'+(0.4*(1-ring))+')';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(lx,ly,14+ring*74,0,6.29);ctx.stroke();
  }
  if(blackBoxOpen&&blackBoxOpen.idx===idx){
    ctx.strokeStyle='rgba(94,234,212,.95)';ctx.lineWidth=4.5;ctx.lineCap='round';
    ctx.beginPath();
    ctx.arc(bp.x,bp.y-16,58,-Math.PI/2,
      -Math.PI/2+(blackBoxOpen.t/blackBoxOpen.total)*6.283);
    ctx.stroke();
  }
  /* so o SOS vermelho no mundo; o prompt do HUD explica a caixa-preta */
}
/* gancho de verificacao (simulacao com o codigo real na prova) */
window.ABISMO={buildUI:buildUI,enterBuildMode:enterBuildMode,exitBuildMode:exitBuildMode,
  powerGenRaw:powerGenRaw,powerUse:powerUse,modulePowered:modulePowered,
  modulesOff:modulesOff,powerSummary:powerSummary,powerAdvice:powerAdvice,
  solarCount:solarCount,solarEach:solarEach,batteryCap:batteryCap,
  recipeState:recipeState,recipeById:recipeById,buoyOffOk:buoyOffOk,
  get solarPanels(){return solarPanels},set solarPanels(v){solarPanels=v;syncGen()},
  get thermalPlants(){return thermalPlants},set thermalPlants(v){thermalPlants=v;syncGen()},
  get turbines(){return turbines},set turbines(v){turbines=v;syncGen()},
  get daylight(){return daylight},set daylight(v){daylight=v},
  get dayT(){return dayT},set dayT(v){dayT=v},
  get baseBattery(){return baseBattery},set baseBattery(v){baseBattery=v},
  get bioFuel(){return bioFuel},set bioFuel(v){bioFuel=v},
  confirmBuild:confirmBuild,buildValidity:buildValidity,baseIntegrity:baseIntegrity,
  totalSlots:totalSlots,freeSlots:freeSlots,selectBuildItem:selectBuildItem,
  buildPaletteItems:buildPaletteItems,dismantleButton:dismantleButton,
  pickDismantleAt:pickDismantleAt,activeSignal:activeSignal,
  get extPos(){return extPos},get structPieces(){return structPieces},
  get intPos(){return intPos},get equip(){return equip},get inv(){return inv},
  get base(){return base},set base(v){base=v},get P(){return P},
  get markers(){return markers},get signalIdx(){return signalIdx},
  get nodes(){return nodes},get decor(){return decor},
  get fragments(){return fragments},spaceReport:spaceReport,
  organizeInterior:organizeInterior,interiorGeom:interiorGeom,
  enterBase:enterBase,nearestWreck:nearestWreck,
  blackBoxPos:blackBoxPos,startBlackBox:startBlackBox,nearBlackBox:nearBlackBox,
  get blackBoxOpen(){return blackBoxOpen},
  get interiorMode(){return interiorMode},
  set interiorX(v){interiorX=v},get interiorX(){return interiorX}};
