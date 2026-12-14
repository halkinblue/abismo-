
/* ================= save / load, opcoes, tutorial =================
   Save automatico no navegador (localStorage), versionado e validado:
   save corrompido ou de versao futura e ignorado com aviso, sem travar
   o jogo. Opcoes (volume, mudo, qualidade) ficam em chave separada. */
var SAVE_KEY='abismo-save-v1',SETTINGS_KEY='abismo-settings-v1',SAVE_VERSION=1;
var settings={volume:0.8,muted:false,quality:'alta',tutorialDone:false};
try{
  var rawSet=localStorage.getItem(SETTINGS_KEY);
  if(rawSet){var ps=JSON.parse(rawSet);if(ps&&typeof ps==='object')
    Object.keys(settings).forEach(function(k){if(ps[k]!==undefined)settings[k]=ps[k]});}
}catch(e){}
function saveSettings(){
  try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings))}catch(e){}
}
function syncSoundUI(){
  $('btnSound').textContent=soundOn?'Som':'Mudo';
  $('optMute').textContent=soundOn?'Mudo':'Som ligado';
  $('optVolume').value=Math.round(volumeLevel*100);
}
function applySettings(){
  volumeLevel=clamp(+settings.volume||0,0,1);
  soundOn=!settings.muted;
  qualityLeve=settings.quality==='leve';
  $('optQuality').value=qualityLeve?'leve':'alta';
  syncSoundUI();applyVolume();resize();
}
applySettings();

function num(v,def){return (typeof v==='number'&&isFinite(v))?v:def}
function obj(v){return (v&&typeof v==='object'&&!Array.isArray(v))?v:{}}
function arr(v){return Array.isArray(v)?v:[]}
function collectSave(){
  return {
    v:SAVE_VERSION,savedAt:Date.now(),
    P:{x:P.x,y:P.y,vida:P.vida,fome:P.fome,sede:P.sede,o2:P.o2,o2max:P.o2max,face:P.face},
    inv:inv,equip:equip,discovered:discovered,scanned:scanned,storage:storage,
    questIdx:questIdx,maxDepth:maxDepth,won:won,signalIdx:signalIdx,
    base:base,extPos:extPos,structPieces:structPieces,intPos:intPos,buildUsed:buildUsed,
    baseBattery:baseBattery,turbinePos:turbinePos,dayT:dayT,
    solarPanels:solarPanels,thermalPlants:thermalPlants,turbines:turbines,
    interiorMode:interiorMode,interiorX:interiorX,
    markers:markers,refineStage:refineStage,refineOut:refineOut,refineJob:refineJob,
    refinedCount:refinedCount,bioFuel:bioFuel,labData:labData,labUnlocks:labUnlocks,
    labJob:labJob,labStage:labStage,labStageFromStorage:labStageFromStorage,
    prod:prod,trackedRecipe:trackedRecipe,
    craftQueue:craftQueue.map(function(q){return {id:q.r.id,t:q.t,total:q.total,paid:q.paid||null}}),
    buff:buff,buffEver:buffEver,knifeDur:knifeDur,cutterBatt:cutterBatt,spoilT:spoilT,
    sub:sub?{x:sub.x,y:sub.y}:null,inSub:inSub,subEnergy:subEnergy,droneBattery:droneBattery,
        seenRouteHint:seenRouteHint,seenCurrent:seenCurrent,
    gameLog:gameLog.slice(0,60),unreadLog:unreadLog,
    nodes:nodes.map(function(n){return [n.charges,Math.round(n.regenT||0)]}),
    fragmentsDone:fragments.filter(function(f){return f.done}).map(function(f){return f.id}),
    doorsOpen:doors.map(function(d){return d.open?1:0}),
    wrecksLoot:wrecks.map(function(w){return [w.caixaDone?1:0,w.cofreDone?1:0]})
  };
}
var saveTagTimer=null;
function showSaved(){
  var el=$('saveTag');if(!el)return;
  var d=new Date();
  el.innerHTML=''+icon('save')+' Salvo '+String(d.getHours()).padStart(2,'0')+':'+
    String(d.getMinutes()).padStart(2,'0');
  el.classList.add('show');
  clearTimeout(saveTagTimer);
  saveTagTimer=setTimeout(function(){el.classList.remove('show')},2600);
}
function saveGame(manual){
  if(!playing&&!manual)return false;
  try{
    localStorage.setItem(SAVE_KEY,JSON.stringify(collectSave()));
    showSaved();
    return true;
  }catch(e){
    if(manual)toast('Não consegui salvar neste navegador (armazenamento cheio ou bloqueado)','bad');
    return false;
  }
}
function readSave(){
  var raw=null;
  try{raw=localStorage.getItem(SAVE_KEY)}catch(e){}
  if(!raw)return null;
  try{
    var d=JSON.parse(raw);
    if(!d||typeof d!=='object'||typeof d.v!=='number'||d.v>SAVE_VERSION||!d.P)
      throw new Error('invalido');
    return d;
  }catch(e){
    try{
      localStorage.setItem(SAVE_KEY+'-corrompido',raw);
      localStorage.removeItem(SAVE_KEY);
    }catch(e2){}
    return {corrupt:true};
  }
}
function applySave(d){
  var sp=obj(d.P);
  P.x=clamp(num(sp.x,P.x),46,W-46);P.y=clamp(num(sp.y,P.y),52,H);
  P.vx=P.vy=0;P.vida=clamp(num(sp.vida,100),1,100);
  P.fome=clamp(num(sp.fome,82),0,100);P.sede=clamp(num(sp.sede,78),0,100);
  P.o2max=clamp(num(sp.o2max,100),100,220);P.o2=clamp(num(sp.o2,100),0,P.o2max);
  P.face=sp.face<0?-1:1;
  var sinv=obj(d.inv);
  Object.keys(ITEMS).forEach(function(k){inv[k]=Math.max(0,Math.floor(num(sinv[k],0)))});
  equip=obj(d.equip);discovered=obj(d.discovered);scanned=obj(d.scanned);
  storage={};
  Object.keys(ITEMS).forEach(function(k){
    storage[k]=Math.max(0,Math.floor(num(obj(d.storage)[k],0)))});
  questIdx=clamp(Math.floor(num(d.questIdx,0)),0,QUESTS.length);
  maxDepth=num(d.maxDepth,0);won=!!d.won;
  signalIdx=clamp(Math.floor(num(d.signalIdx,0)),0,SIGNALS.length);
  base=(d.base&&typeof d.base.x==='number'&&isFinite(d.base.x))?
    {x:clamp(d.base.x,500,3220),y:0}:null;
  if(base)base.y=floorY(base.x)-110;
  extPos=obj(d.extPos);
  structPieces=arr(d.structPieces).filter(function(pp){
    return pp&&STRUCT_DEF[pp.kind]&&typeof pp.off==='number'});
  intPos=obj(d.intPos);
  /* maquinas sem posicao ou duplicadas ganham a baia da zona certa */
  var seenSlot={};
  INT_ORDER.forEach(function(id){
    if(!equip[id])return;
    var sl=intPos[id];
    if(typeof sl!=='number'||sl<0||sl>=totalSlots()||seenSlot[sl]){
      delete intPos[id];assignIntSlot(id);sl=intPos[id];
    }
    seenSlot[sl]=1;
  });
  buildUsed=!!d.buildUsed;
  baseBattery=clamp(num(d.baseBattery,50),0,120);
  turbinePos=d.turbinePos||null;
  solarPanels=[];
  arr(d.solarPanels).forEach(function(pp){
    if(pp&&typeof pp.off==='number'&&isFinite(pp.off)&&base&&
       buoyOffOk(pp.off,null))solarPanels.push({off:pp.off,row:0});
  });
  thermalPlants=arr(d.thermalPlants).filter(function(x){return typeof x==='number'});
  turbines=arr(d.turbines).filter(function(t){
    return t&&typeof t.x==='number'&&typeof t.y==='number'});
  if(!solarPanels.length&&equip.solar)
    solarPanels=[{off:(extPos.solar&&typeof extPos.solar.off==='number'&&
      Math.abs(extPos.solar.off)>=240)?extPos.solar.off:-560,row:0}];
  if(extPos.solar)delete extPos.solar;
  if(!thermalPlants.length&&equip.geradorTermal){
    var tv0=thermalVent();if(tv0)thermalPlants=[tv0.x];
  }
  if(!turbines.length&&equip.turbina&&turbinePos)turbines=[turbinePos];
  turbinePos=turbines[0]||null;
  syncGen();
  dayT=((num(d.dayT,0.3)%1)+1)%1;
  interiorMode=!!d.interiorMode&&!!base;
  interiorX=clamp(num(d.interiorX,0.1),0.02,0.98);
  /* saves antigos dentro de destroco: acorda do lado de fora, sem interior */
  markers=arr(d.markers).filter(function(m){
    return m&&typeof m.x==='number'&&isFinite(m.x)&&typeof m.y==='number'&&isFinite(m.y)
  }).slice(0,6);
  refineStage=obj(d.refineStage);
  if(!refineStage.recipe)refineStage={recipe:'lingoteTitanio',inputs:{},fromStorage:{}};
  refineStage.inputs=obj(refineStage.inputs);
  refineStage.fromStorage=obj(refineStage.fromStorage);
  var rrStage=null;REFINE.forEach(function(x){if(x.id===refineStage.recipe)rrStage=x});
  if(!rrStage){refineStage={recipe:'lingoteTitanio',inputs:{},fromStorage:{}};rrStage=REFINE[0]}
  Object.keys(refineStage.inputs).forEach(function(k){
    var teto=rrStage.custo[k]||0;
    refineStage.inputs[k]=clamp(Math.floor(num(refineStage.inputs[k],0)),0,teto);
    refineStage.fromStorage[k]=clamp(Math.floor(num(refineStage.fromStorage[k],0)),0,refineStage.inputs[k]);
    if(!refineStage.inputs[k])delete refineStage.inputs[k];
  });
  refineOut=d.refineOut&&ITEMS[d.refineOut.id]?d.refineOut:null;
  refineJob=d.refineJob&&d.refineJob.id?d.refineJob:null;
  refinedCount=num(d.refinedCount,0);bioFuel=num(d.bioFuel,0);
  labData=num(d.labData,0);labUnlocks=num(d.labUnlocks,0);
  labJob=d.labJob&&ITEMS[d.labJob.item]?d.labJob:null;
  if(labJob){labJob.total=clamp(num(labJob.total,8),1,60);
    labJob.t=clamp(num(labJob.t,labJob.total),0,labJob.total)}
  if(labJob)labJob.fromStorage=!!labJob.fromStorage;
  labStage=d.labStage&&ITEMS[d.labStage]?d.labStage:null;
  labStageFromStorage=!!labStage&&!!d.labStageFromStorage;
  var spr=obj(d.prod);
  prod={purificador:num(spr.purificador,0),purifReady:num(spr.purifReady,0),
    canteiro:num(spr.canteiro,0),cantReady:arr(spr.cantReady),
    aquario:num(spr.aquario,0),aquaReady:arr(spr.aquaReady)};
  trackedRecipe=d.trackedRecipe&&recipeById(d.trackedRecipe)?d.trackedRecipe:null;
  craftQueue=arr(d.craftQueue).map(function(q){
    var r=q&&recipeById(q.id);if(!r)return null;
    return {r:r,t:num(q.t,recipeTempo(r)),total:num(q.total,recipeTempo(r)),
      paid:q.paid&&typeof q.paid==='object'?{mochila:obj(q.paid.mochila),armario:obj(q.paid.armario)}:null};
  }).filter(Boolean);
  buff=obj(d.buff);if(typeof buff.t!=='number')buff={t:0,speed:1,o2:1,nome:''};
  buffEver=!!d.buffEver;knifeDur=num(d.knifeDur,100);
  cutterBatt=num(d.cutterBatt,100);spoilT=num(d.spoilT,0);
  sub=d.sub&&typeof d.sub.x==='number'?{x:d.sub.x,y:num(d.sub.y,300),vx:0,vy:0}:null;
  inSub=!!d.inSub&&!!sub;subEnergy=clamp(num(d.subEnergy,100),0,100);
  droneMode=false;drone=null;droneBattery=clamp(num(d.droneBattery,100),0,100);
  seenRouteHint=!!d.seenRouteHint;seenCurrent=!!d.seenCurrent;
  gameLog=arr(d.gameLog).filter(function(e){return e&&e.msg}).slice(0,60);
  unreadLog=Math.max(0,Math.floor(num(d.unreadLog,0)));
  $('logDot').classList.toggle('hidden',!unreadLog);
  var sn=arr(d.nodes);
  if(sn.length===nodes.length)nodes.forEach(function(n,i){
    if(Array.isArray(sn[i])){n.charges=clamp(Math.floor(num(sn[i][0],3)),0,n.maxCharges);
      n.regenT=num(sn[i][1],0)}
  });
  var fd=arr(d.fragmentsDone);
  fragments.forEach(function(f){f.done=fd.indexOf(f.id)>=0?1:0});
  arr(d.doorsOpen).forEach(function(v,i){if(doors[i])doors[i].open=v?1:0});
  arr(d.wrecksLoot).forEach(function(v,i){
    if(wrecks[i]&&Array.isArray(v)){wrecks[i].caixaDone=v[0]?1:0;wrecks[i].cofreDone=v[1]?1:0}
  });
  cam.x=clamp(P.x-VW/2,0,Math.max(0,W-VW));cam.y=clamp(P.y-VH/2,0,Math.max(0,H-VH));
  refreshInv();questText();
}

/* ---- fluxo da tela inicial: Continuar / Novo jogo ---- */
function startPlaying(continued){
  audio();sfx.discover();tickAmbient();
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  $('startScreen').classList.add('hidden');
  $('hud').classList.remove('hidden');
  playing=true;refreshInv();questText();
  if(continued){
    toast('Save carregado — bom mergulho de volta, Marcos! O jogo salva sozinho.','gold');
  }else{
    toast('Aperte PEGAR/E nos depósitos de Titânio (cristais teal) e Quartzo pra construir o habitat no platô');
    setTimeout(function(){toast('Mochila: 24 de peso. Cada depósito tem 3 cargas e renasce carga a carga (~2 min)')},3800);
    setTimeout(function(){toast('À esquerda tem um arco com bolsão; à direita, a encosta desce até a caverna e o abismo')},7600);
  }
  saveGame(true);
}
var existingSave=readSave();
if(existingSave&&existingSave.corrupt){
  $('saveInfo').classList.remove('hidden');
  $('saveInfo').innerHTML=''+icon('warn')+' Um save anterior estava corrompido ou incompatível e foi '+
    'ignorado com segurança. Comece um novo mergulho — daqui pra frente salva sozinho.';
}else if(existingSave){
  $('btnContinue').classList.remove('hidden');
  $('btnNew').classList.remove('hidden');
  $('btnStart').classList.add('hidden');
  var sd=new Date(existingSave.savedAt||Date.now());
  $('saveInfo').classList.remove('hidden');
  $('saveInfo').innerHTML=''+icon('save')+' Save de '+sd.toLocaleDateString('pt-BR')+' às '+
    String(sd.getHours()).padStart(2,'0')+':'+String(sd.getMinutes()).padStart(2,'0')+
    ' · objetivo '+(Math.min(existingSave.questIdx+1,QUESTS.length))+'/'+QUESTS.length+
    (existingSave.base?' · base construída':' · sem base ainda')+
    ' · profundidade máx. '+Math.round(existingSave.maxDepth||0)+' m';
}
$('btnContinue').onclick=function(){
  var d=readSave();
  if(d&&!d.corrupt)applySave(d);
  startPlaying(true);
};
$('btnStart').onclick=function(){startPlaying(false)};
$('btnNew').onclick=function(){
  sfx.ui();
  $('newConfirm').classList.remove('hidden');
};
$('btnNewNo').onclick=function(){$('newConfirm').classList.add('hidden')};
$('btnNewYes').onclick=function(){
  try{localStorage.removeItem(SAVE_KEY)}catch(e){}
  startPlaying(false);
};

/* ---- autosave + ambiente + bolhas ---- */
setInterval(function(){
  if(playing&&!modalOpen)saveGame(false);
  tickAmbient();
  if(playing&&!modalOpen&&!interiorMode&&Math.random()<0.35)sfx.bubble();
},8000);
setInterval(function(){
  tickAmbient();
  if(playing&&!modalOpen&&!interiorMode&&Math.random()<0.10)sfx.bubble();
},700);
document.addEventListener('visibilitychange',function(){
  if(document.hidden&&playing)saveGame(false);
});
window.addEventListener('beforeunload',function(){if(playing)saveGame(false)});
document.addEventListener('click',function(e){
  if(e.target&&e.target.closest&&e.target.closest('button'))sfx.ui();
});

/* ---- opcoes na pausa ---- */
$('btnPause').addEventListener('click',function(){if(playing)saveGame(false)});
$('optVolume').addEventListener('input',function(){
  settings.volume=this.value/100;volumeLevel=settings.volume;
  if(volumeLevel>0){settings.muted=false;soundOn=true}
  audio();applyVolume();syncSoundUI();saveSettings();
});
$('optMute').onclick=function(){
  settings.muted=!settings.muted;soundOn=!settings.muted;
  audio();applyVolume();syncSoundUI();saveSettings();
  if(soundOn)sfx.collect();
};
$('optQuality').addEventListener('change',function(){
  settings.quality=this.value;qualityLeve=this.value==='leve';
  resize();saveSettings();
  toast(qualityLeve?'Qualidade leve: menos efeitos, mais desempenho no celular':
    'Qualidade alta ativada');
});
$('btnSaveNow').onclick=function(){
  if(saveGame(true))toast(''+icon('save')+' Progresso salvo neste navegador','gold');
};
$('btnRestart').onclick=function(){$('restartConfirm').classList.remove('hidden')};
$('btnRestartNo').onclick=function(){$('restartConfirm').classList.add('hidden')};
$('btnRestartYes').onclick=function(){
  try{localStorage.removeItem(SAVE_KEY)}catch(e){}
  playing=false;
  location.reload();
};

/* ---- tutorial guiado dos primeiros objetivos ---- */
var tutorialLast=0;
function tutorialTarget(){
  if(questIdx===0){
    var want=inv.titanio<4?'titanio':'quartzo',best=null,bd=1e12;
    nodes.forEach(function(n){
      if(n.item!==want||n.charges<=0)return;
      var d=Math.abs(n.x-P.x);if(d<bd){bd=d;best=n}
    });
    return best?{x:best.x,txt:'depósito de '+ITEMS[want].nome+' — aperte PEGAR/E nele'}:null;
  }
  if(questIdx===1)return {x:2380,txt:'destroço do recife com a Ferramenta Construtora'};
  if(questIdx===2)return {x:1500,txt:'platô de areia — construa o habitat aqui (Fabricar)'};
  if(questIdx<=5)return {x:base?base.x:1500,
    txt:questIdx===3?'sua base — PEGAR perto do habitat entra':
      questIdx===4?'sua base — instale a Boia Solar na superfície':'sua base — abra '+icon('hammer')+' Construir (B)'};
  if(questIdx===6)return {x:3980,txt:'destroço da encosta, descendo pra direita'};
  return null;
}
function updateTutorial(){
  var el=$('tutorialHint');if(!el)return;
  if(settings.tutorialDone||questIdx>6||!playing){el.classList.add('hidden');return}
  if(time-tutorialLast<0.3)return;tutorialLast=time;
  var t=tutorialTarget();
  if(!t){el.classList.add('hidden');return}
  var dx=t.x-P.x,dist=Math.round(Math.abs(dx)/10);
  var arrow=interiorMode?''+icon('home')+'':(dist<12?''+icon('down')+'':(dx>0?'▶':'◀'));
  el.classList.remove('hidden');
  el.innerHTML=''+icon('compass')+' '+arrow+(interiorMode?'':' '+dist+' m')+' · '+t.txt+
    ' <button id="tutorialClose" aria-label="Fechar dicas do tutorial">✕</button>';
  var cb=$('tutorialClose');
  if(cb)cb.onclick=function(){
    settings.tutorialDone=true;saveSettings();
    el.classList.add('hidden');
    toast('Dicas do tutorial desligadas — o objetivo continua no topo');
  };
}

/* ganchos de verificacao do pacote novo */
window.ABISMO.saveGame=saveGame;
window.ABISMO.readSave=readSave;
window.ABISMO.applySave=applySave;
window.ABISMO.collectSave=collectSave;
window.ABISMO.startPlaying=startPlaying;
Object.defineProperty(window.ABISMO,'gameLog',{get:function(){return gameLog}});
Object.defineProperty(window.ABISMO,'unreadLog',{get:function(){return unreadLog}});
window.ABISMO.renderCatalog=renderCatalog;
window.ABISMO.setCatalogTab=function(t){catalogTab=t;renderCatalog()};
Object.defineProperty(window.ABISMO,'playing',{get:function(){return playing}});
