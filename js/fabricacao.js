
/* ================= modais / fabricação ================= */
function openModal(id){
  if(typeof buildUI!=='undefined'&&buildUI.active)exitBuildMode(true);
  $(id).classList.remove('hidden');modalOpen=true;
}
function closeModal(id){$(id).classList.add('hidden');
  modalOpen=!!document.querySelector('.overlay:not(.hidden):not(#startScreen)')}
document.querySelectorAll('[data-close]').forEach(function(b){
  b.onclick=function(){closeModal(b.getAttribute('data-close'))};
});
/* Fabricador organizado: proximo passo, categorias, busca e filtro.
   Regra de ouro: nenhum botao fica mudo — se nao da pra fabricar, o toque
   explica o motivo, o que falta e onde conseguir. */
var CRAFT_TABS=[['proximo',''+icon('star')+' Próximo passo'],['ferramentas',''+icon('crane')+' Ferramentas'],
  ['equipamentos',''+icon('goggles')+' Equipamentos'],['base',''+icon('home')+' Base'],['modulos',''+icon('modules')+' Módulos'],
  ['componentes',''+icon('circuit')+' Componentes'],['comida',''+icon('meal')+' Comida e água'],['veiculo',''+icon('sub')+' Veículo']];
var RECIPE_CAT={
  construtora:'ferramentas',scanner:'ferramentas',faca:'ferramentas',repararFaca:'ferramentas',
  cortador:'ferramentas',coletor:'ferramentas',lanterna:'ferramentas',isca:'ferramentas',
  marcador:'ferramentas',bateria:'ferramentas',
  pesPato:'equipamentos',tanque:'equipamentos',mochila:'equipamentos',traje:'equipamentos',
  propulsor:'equipamentos',biomodCalor:'equipamentos',biomodFolego:'equipamentos',
  biomodVelocidade:'equipamentos',biomodDigestao:'equipamentos',
  base:'base',solar:'base',fabricadorBase:'base',suporteVida:'base',farol:'base',
  purificador:'modulos',canteiro:'modulos',armario:'modulos',refinador:'modulos',sonar:'modulos',
  biorreator:'modulos',aquario:'modulos',laboratorio:'modulos',recarga:'modulos',
  geradorTermal:'modulos',turbina:'modulos',transmissor:'modulos',bancoBaterias:'modulos',doca:'modulos',
  placaTitanio:'componentes',circuito:'componentes',nucleoEnergia:'componentes',
  agua:'comida',peixeAssado:'comida',kit:'comida',racao:'comida',tanqueReserva:'comida',
  submersivel:'veiculo',casco:'veiculo',subVel:'veiculo',subCarga:'veiculo',drone:'veiculo'
};
var craftTab='proximo',craftQuery='',craftOnlyNow=false;
var craftShowLocked=false,craftShowOwned=false;
function recipeCat(r){return RECIPE_CAT[r.id]||'equipamentos'}
function recipeById(id){for(var i=0;i<RECIPES.length;i++)if(RECIPES[i].id===id)return RECIPES[i];return null}
function normalizeTxt(t){
  return (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}
function showCraftFeedback(msg,cls){
  var el=$('craftFeedback');if(!el)return;
  el.innerHTML=msg;el.className=cls||'';
}
function clearCraftFeedback(){
  var el=$('craftFeedback');if(!el)return;
  el.textContent='';el.className='hidden';
}
/* receita ligada ao objetivo atual da campanha */
function objectiveRecipeId(){
  var map={0:'base',1:'construtora',2:'base',3:'solar',4:'solar',5:'solar',6:'scanner',7:'scanner',
    8:'pesPato',9:'pesPato',10:'refinador',11:'placaTitanio',12:'faca',13:'tanque',
    15:'peixeAssado',17:'traje',18:'submersivel',19:'subVel',20:'coletor',21:'subVel'};
  return map[questIdx]||null;
}
function stateRank(st){
  return {ok:0,semRecurso:1,longe:2,longeBase:2,semEspaco:2,semIntegridade:2,semBoia:2,semBase:3,locked:4,owned:5}[st]||6;
}
function sortRecipes(list){
  var obj=objectiveRecipeId();
  return list.slice().sort(function(a,b){
    var ao=a.id===obj?0:1,bo=b.id===obj?0:1;if(ao!==bo)return ao-bo;
    var at=a.id===trackedRecipe?0:1,bt=b.id===trackedRecipe?0:1;if(at!==bt)return at-bt;
    var ar=stateRank(recipeState(a)),br=stateRank(recipeState(b));if(ar!==br)return ar-br;
    return RECIPES.indexOf(a)-RECIPES.indexOf(b);
  });
}
function missingOf(r){
  return Object.keys(r.custo).filter(function(k){return avail(k)<r.custo[k]})
    .map(function(k){return {k:k,falta:r.custo[k]-avail(k)}});
}
/* explicacao completa de por que nao da (nunca um botao mudo) */
function recipeReason(r,st){
  if(st==='ok')return '';
  if(st==='owned'){
    if(r.id==='base')return 'O Módulo Habitat já está construído no platô.';
    if(r.id==='repararFaca')return equip.faca?
      'A faca está em ordem: durabilidade '+Math.round(knifeDur)+'%. Repare quando gastar.':
      'Você ainda não tem a faca: escaneie o fragmento dentro da caverna luminosa e fabrique em Ferramentas.';
    if(craftQueue.some(function(j){return j.r.id===r.id}))
      return r.nome+' já está na fila de fabricação, no topo desta tela.';
    return r.nome+' já está instalado/equipado.';
  }
  if(st==='locked')return ''+icon('lock')+' Bloqueado: '+(r.dicaBloqueio||'escaneie fragmentos nos destroços pra desbloquear.');
  if(st==='semBase')return ''+icon('lock')+' Construa o Módulo Habitat primeiro (aba Base) — antes disso, repare a Ferramenta Construtora.';
  if(st==='longe')return 'Você está longe de um fabricador. Vá até a cápsula'+
    (equip.fabricadorBase?' ou o Fabricador da Base':'')+' e toque de novo.';
  if(st==='longeBase')return 'Instale estando perto da sua base, no platô de areia.';
  if(st==='semEspaco')return 'Sem espaço dentro da base ('+totalSlots()+' espaços, todos ocupados). '+
    'Abra '+icon('hammer')+' Construir (B) por fora e construa uma Sala Habitat ou Corredor pra ampliar o interior.';
  if(st==='semIntegridade')return 'Integridade baixa demais pra doca (−2): construa Fundação, '+
    'Antepara ou Painel de Reforço no '+icon('hammer')+' Construir (B) antes.';
  if(st==='semBoia')return 'A superfície sobre a base já está cheia de boias solares ('+
    solarCount()+'). Desmonte uma no '+icon('hammer')+' Construir (B) se quiser trocar de lugar.';
  if(st==='semRecurso'){
    return 'Faltam materiais: '+missingOf(r).map(function(m){
      return m.falta+'× '+ITEMS[m.k].nome+' (tem '+availText(m.k,r.custo[m.k])+' · '+
        (ITEM_SOURCE[m.k]||'explore o mar')+')';
    }).join(' · ')+'.';
  }
  return 'Ainda não dá pra fabricar.';
}
function craftButtonLabel(r,st){
  if(st==='ok'){
    var verb=r.construir?'Construir':(r.precisaBase?'Instalar':'Fabricar agora');
    return (craftQueue.length?'Enfileirar · ':verb+' · ')+recipeTempo(r)+' s';
  }
  if(st==='owned')return r.id==='base'?'✓ Já construída':'✓ Já tenho';
  if(st==='semRecurso')return 'Faltam materiais — onde achar?';
  if(st==='locked'||st==='semBase')return ''+icon('lock')+' Bloqueado — como liberar?';
  if(st==='longe')return 'Longe do fabricador — onde ir?';
  if(st==='longeBase')return 'Precisa estar perto da base';
  if(st==='semEspaco')return 'Sem espaço dentro — construa uma sala';
  if(st==='semIntegridade')return 'Integridade baixa — reforce a base';
  if(st==='semBoia')return 'Superfície cheia de boias';
  return 'Toque pra saber o que falta';
}
function buildRecipeCard(r,opts){
  opts=opts||{};
  var st=recipeState(r);
  var row=document.createElement('div');
  row.className='recipe'+(st==='ok'?' ready':'')+
    (st==='locked'||st==='semBase'?' lockedRecipe':'')+(st==='owned'?' ownedRecipe':'');
  var badge=opts.badge||(r.id===objectiveRecipeId()?''+icon('star')+' OBJETIVO ATUAL':
    st==='ok'?''+icon('check')+' PRONTO PRA FAZER':st==='owned'?'✓ JÁ TENHO':
    st==='locked'||st==='semBase'?''+icon('lock')+' BLOQUEADO':'');
  var badgeCls=opts.badgeCls||(st==='ok'?' teal':st==='owned'||st==='locked'||st==='semBase'?' grey':'');
  var ings=Object.keys(r.custo).map(function(k){
    var falta=avail(k)<r.custo[k];
    return '<span class="ing'+(falta?' falta':'')+'">'+(falta?'✗ ':'✓ ')+ITEMS[k].nome+' '+
      availText(k,r.custo[k])+'</span>';
  }).join('')+'<span class="ing tempo">⏱ '+recipeTempo(r)+' s na fila</span>';
  var note='';
  if(st==='semRecurso'){
    note='<div class="noteLine falta">Onde achar o que falta: '+missingOf(r).map(function(m){
      return '<b>'+m.falta+'× '+ITEMS[m.k].nome+'</b> — '+(ITEM_SOURCE[m.k]||'explore o mar');
    }).join(' · ')+'</div>';
  }else if(st!=='ok'){
    note='<div class="noteLine'+(st==='owned'?' ok':'')+'">'+recipeReason(r,st)+'</div>';
  }
  if(r.multi&&genCount(r.id)>0)
    note='<div class="noteLine ok">Você já tem '+genCount(r.id)+' instalado(s) — pode fazer mais, cada um soma geração.</div>'+note;
  row.innerHTML='<div class="recipeTop"><div class="ic">'+(st==='locked'?icon('lock'):icon(r.ic))+'</div>'+
    '<div class="info">'+(badge?'<span class="badge'+badgeCls+'">'+badge+'</span>':'')+
    '<div class="nome">'+r.nome+'</div><div class="desc">'+r.desc+'</div></div></div>'+
    '<div class="ingRow">'+ings+'</div>'+note;
  var foot=document.createElement('div');foot.className='recipeFoot';
  var btn=document.createElement('button');
  btn.className='craftBtn'+(st==='owned'?' owned':st==='semRecurso'?' missing':
    st==='ok'?'':' blocked');
  btn.innerHTML=craftButtonLabel(r,st);
  btn.setAttribute('aria-label',btn.textContent+': '+r.nome);
  btn.onclick=function(){
    if(recipeState(r)==='ok'){craft(r)}
    else{sfx.scanTick();showCraftFeedback(recipeReason(r,recipeState(r)),'bad')}
  };
  foot.appendChild(btn);
  var pin=document.createElement('button');
  pin.className='pinBtn'+(trackedRecipe===r.id?' on':'');
  pin.innerHTML=trackedRecipe===r.id?''+icon('pushpin')+' Fixada':''+icon('pushpin')+' Fixar';
  pin.title='Rastrear ingredientes no topo da tela';
  pin.onclick=function(){
    trackedRecipe=trackedRecipe===r.id?null:r.id;
    showCraftFeedback(trackedRecipe?
      ''+icon('pushpin')+' Receita fixada: '+r.nome+' — os ingredientes que faltam aparecem no topo da tela.':
      'Receita desafixada.',trackedRecipe?'gold':'');
    renderCraft();checkQuests();
  };
  foot.appendChild(pin);
  row.appendChild(foot);
  return row;
}
function infoCard(ic,nome,desc,btnLabel,onclick,badge){
  var row=document.createElement('div');row.className='recipe ready';
  row.innerHTML='<div class="recipeTop"><div class="ic">'+icon(ic)+'</div><div class="info">'+
    (badge?'<span class="badge">'+badge+'</span>':'')+
    '<div class="nome">'+nome+'</div><div class="desc">'+desc+'</div></div></div>';
  var foot=document.createElement('div');foot.className='recipeFoot';
  var btn=document.createElement('button');btn.className='craftBtn';btn.innerHTML=btnLabel;
  btn.onclick=onclick;foot.appendChild(btn);row.appendChild(foot);
  return row;
}
/* cadeia do objetivo: pre-requisitos e componentes antes da receita final */
function nextStepSteps(){
  var targetId=objectiveRecipeId();
  if(!targetId)return null;
  var steps=[],seen={};
  function addPickup(r){
    if(r.precisa==='construtoraQuebrada'&&!inv.construtoraQuebrada&&!equip.construtora)
      steps.push({kind:'pickup',ic:'crane',nome:'Pegue a Ferramenta Construtora Danificada',
        desc:'Ela está no destroço da borda do recife, à direita do platô de areia. Nade até lá e aperte PEGAR (ou segure E) perto dela. Depois volte à cápsula pra reparar.'});
    if(r.precisa==='scannerQuebrado'&&!inv.scannerQuebrado&&!equip.scanner)
      steps.push({kind:'pickup',ic:'radar',nome:'Pegue o Scanner Danificado',
        desc:'Ele está no destroço da encosta, à direita do recife. Aperte PEGAR (ou E) perto dele e repare num fabricador.'});
  }
  function addRecipe(id){
    if(seen[id])return;
    var r=recipeById(id);if(!r)return;
    seen[id]=1;
    if(r.precisa&&r.precisa.indexOf('equip:')===0){
      var pre=r.precisa.slice(6);
      if(!equip[pre])addRecipe(pre);
    }
    Object.keys(r.custo).forEach(function(k){
      if(avail(k)>=r.custo[k])return;
      var sub=recipeById(k);
      if(sub&&sub.id!==r.id){addRecipe(k);return}
      var ref=null;
      REFINE.forEach(function(x){if(x.id===k)ref=x});
      if(ref&&!seen['refine:'+k]){seen['refine:'+k]=1;steps.push({kind:'refine',ref:ref})}
    });
    addPickup(r);
    steps.push({kind:'recipe',r:r});
  }
  addRecipe(targetId);
  return {target:recipeById(targetId),steps:steps};
}
function renderNextStep(box){
  var wrap=document.createElement('div');wrap.className='nextStep';
  var quest=questIdx<QUESTS.length?QUESTS[questIdx].txt:
    'Explore livremente e complete o catálogo ('+Object.keys(discovered).length+'/'+CATALOG.length+')';
  wrap.innerHTML='<div class="nsTitle">'+icon('star')+' PRÓXIMO PASSO</div><div class="nsQuest">'+quest+'</div>'+
    '<p class="nsHint">Siga os passos na ordem. Cada cartão mostra o que você tem, o que falta e onde achar — e o botão sempre responde.</p>';
  var chain=nextStepSteps();
  var stepRecipeIds=[];
  if(chain){
    chain.steps.forEach(function(step,i){
      var badge='PASSO '+(i+1)+' DE '+chain.steps.length;
      if(step.kind==='pickup'){
        wrap.appendChild(infoCard(step.ic,step.nome,step.desc,
          'Entendi — fechar e nadar até lá',function(){closeModal('craftModal')},badge+' · EXPLORAR'));
      }else if(step.kind==='refine'){
        var custo=Object.keys(step.ref.custo).map(function(k){
          return ITEMS[k].nome+' '+availText(k,step.ref.custo[k])}).join(' · ');
        wrap.appendChild(infoCard(step.ref.ic,'Refine: '+step.ref.nome,
          custo+' · coloque os minérios nos slots do refinador, funda ('+step.ref.tempo+
          ' s) e colete o lingote do slot de saída.'+
          (refineOut?' '+icon('check')+' Já tem '+ITEMS[refineOut.id].nome+' pronto pra coletar!':
           refineJob?' '+icon('flame')+' Já fundindo '+ITEMS[refineJob.id].nome+' ('+Math.ceil(refineJob.t)+' s'+
             (modulePowered('refinador')?')':' — pausado sem energia)'):''),
          equip.refinador?''+icon('flame')+' Abrir o Refinador (slots) →':'Ir pra aba Módulos →',function(){
            if(equip.refinador){refineStage.recipe=step.ref.id;openMachine('refinador',true)}
            else{craftTab='modulos';craftShowLocked=false;craftShowOwned=false;renderCraft(true)}
          },badge+' · REFINADOR'));
      }else{
        stepRecipeIds.push(step.r.id);
        wrap.appendChild(buildRecipeCard(step.r,{badge:badge}));
      }
    });
  }
  box.appendChild(wrap);
  if(trackedRecipe&&stepRecipeIds.indexOf(trackedRecipe)<0){
    var tr=recipeById(trackedRecipe);
    if(tr){
      var h=document.createElement('div');h.className='secTitle';
      h.innerHTML=''+icon('pushpin')+' RECEITA FIXADA';box.appendChild(h);
      box.appendChild(buildRecipeCard(tr,{}));
    }
  }
  var prontas=sortRecipes(RECIPES.filter(function(r){
    return recipeState(r)==='ok'&&stepRecipeIds.indexOf(r.id)<0&&r.id!==trackedRecipe;
  }));
  var h2=document.createElement('div');h2.className='secTitle';
  h2.innerHTML=''+icon('check')+' DÁ PRA FAZER AGORA'+(prontas.length?' ('+prontas.length+')':'');
  box.appendChild(h2);
  if(prontas.length){
    prontas.forEach(function(r){box.appendChild(buildRecipeCard(r,{}))});
  }else{
    var hint=document.createElement('div');hint.className='noteLine';
    hint.textContent='Nada fabricável agora com o que você tem '+stockWhereText()+' — siga o próximo passo acima ou colete os ingredientes que faltam.';
    box.appendChild(hint);
  }
  if(base&&(equip.refinador||equip.armario||equip.biorreator||equip.laboratorio||equip.recarga)){
    var sc=document.createElement('button');sc.className='shortcutBtn';
    sc.innerHTML=''+icon('modules')+' Operar módulos da base: refinador, armário, laboratório… →';
    sc.onclick=function(){craftTab='modulos';craftShowLocked=false;craftShowOwned=false;renderCraft(true)};
    box.appendChild(sc);
  }
}
function renderCraftQueue(){
  var box=$('craftQueue');
  if(!craftQueue.length){box.className='hidden';box.innerHTML='';return}
  box.className='';
  box.innerHTML='<div class="queueTitle">'+icon('hourglass')+' FILA DE FABRICAÇÃO ('+craftQueue.length+
    ') — pode enfileirar mais, o fabricador trabalha sozinho</div>';
  craftQueue.forEach(function(job,qi){
    var row=document.createElement('div');row.className='queueItem';
    row.innerHTML='<div class="ic">'+icon(job.r.ic)+'</div><div class="info"><div class="nome">'+
      (qi+1)+'. '+job.r.nome+'</div><div class="qstatus" data-qstatus="'+qi+'"></div>'+
      (qi===0?'<div class="queueBar"><i data-qbar style="width:0%"></i></div>':'')+'</div>';
    var cancel=document.createElement('button');cancel.className='pinBtn';cancel.textContent='Cancelar';
    cancel.onclick=function(){
      refundStock(job.paid,job.r.custo);
      craftQueue.splice(craftQueue.indexOf(job),1);
      toast('Cancelado e ingredientes devolvidos: '+job.r.nome);
      refreshInv();renderCraft();
    };
    row.appendChild(cancel);box.appendChild(row);
  });
  updateCraftQueueUI();
}
/* atualiza so o relogio/barra da fila, sem reconstruir a lista
   (reconstruir a cada frame destruia o botao no meio do clique) */
function updateCraftQueueUI(){
  craftQueue.forEach(function(job,qi){
    var el=document.querySelector('[data-qstatus="'+qi+'"]');
    if(el)el.textContent=qi===0?'Fabricando… faltam '+Math.ceil(job.t)+' s':
      'Na fila · '+job.total+' s de fabricação';
    if(qi===0){
      var bar=document.querySelector('[data-qbar]');
      if(bar)bar.style.width=Math.round((1-job.t/job.total)*100)+'%';
    }
  });
}
function buildCraftTabs(){
  var box=$('craftTabs');
  if(box.children.length)return;
  CRAFT_TABS.forEach(function(tab){
    var b=document.createElement('button');
    b.className='craftTab';b.setAttribute('role','tab');b.dataset.tab=tab[0];
    b.innerHTML=tab[1]+'<span class="ready hidden"></span>';
    b.onclick=function(){
      craftTab=tab[0];craftShowLocked=false;craftShowOwned=false;
      clearCraftFeedback();renderCraft(true);
    };
    box.appendChild(b);
  });
  $('craftSearch').addEventListener('input',function(){
    craftQuery=this.value;renderCraft(true);
  });
  $('craftOnlyNow').onclick=function(){
    craftOnlyNow=!craftOnlyNow;renderCraft(true);
  };
}
function updateCraftTabs(){
  buildCraftTabs();
  var searching=!!normalizeTxt(craftQuery).trim();
  Array.prototype.forEach.call($('craftTabs').children,function(b){
    var id=b.dataset.tab;
    b.className='craftTab'+(!searching&&id===craftTab?' on':'');
    var n=RECIPES.filter(function(r){
      return (id==='proximo'||recipeCat(r)===id)&&recipeState(r)==='ok';
    }).length;
    var badge=b.querySelector('.ready');
    badge.textContent=n||'';badge.className='ready'+(n?'':' hidden');
  });
  var f=$('craftOnlyNow');
  f.className=craftOnlyNow?'on':'';f.setAttribute('aria-pressed',craftOnlyNow?'true':'false');
}
function emptyState(box,msg,btnLabel,onclick){
  var d=document.createElement('div');d.className='emptyState';
  d.innerHTML='<span class="big">'+icon('bubbles')+'</span>'+msg;
  if(btnLabel){
    var b=document.createElement('button');b.className='shortcutBtn';b.innerHTML=btnLabel;
    b.onclick=onclick;d.appendChild(b);
  }
  box.appendChild(d);
}
function collapseSection(box,label,list,shown,toggle){
  if(!list.length)return;
  var b=document.createElement('button');b.className='collapseBtn';
  b.textContent=(shown?'▾ ':'▸ ')+label+' ('+list.length+')'+(shown?'':' — toque pra ver');
  b.onclick=toggle;box.appendChild(b);
  if(shown)sortRecipes(list).forEach(function(r){box.appendChild(buildRecipeCard(r,{}))});
}
function renderCraft(resetScroll){
  var off=base?modulesOff():[];
  var energia=base?' '+icon('bolt')+' Energia da base: '+powerSummary()+
    (off.length?' — DESLIGADOS por falta de energia: '+off.map(function(m){
      var d=moduleDef(m);return d?d.nome:m}).join(', '):
      powerGenRaw()>=powerUse()?' (sobrando)':'')+
    (powerAdvice()?' '+powerAdvice():''):'';
  $('craftSub').innerHTML=(atFabricator()?
    'Você está num fabricador. Comece pelo próximo passo ou escolha uma aba.':
    'Longe de um fabricador: ferramentas e equipamentos só na cápsula'+
    (base?' ou no Fabricador da Base':'')+'. Comida e água dá pra fazer em qualquer lugar.')+
    (stockShared()?' Na base, o crafting usa mochila + armário juntos (mochila primeiro).':'')+energia;
  updateCraftTabs();
  renderCraftQueue();
  var box=$('recipeList');
  var scroll=box.scrollTop;
  box.innerHTML='';
  var q=normalizeTxt(craftQuery).trim();
  if(q){
    var achadas=RECIPES.filter(function(r){
      var catLabel='';CRAFT_TABS.forEach(function(t){if(t[0]===recipeCat(r))catLabel=t[1]});
      return normalizeTxt(r.nome+' '+r.desc+' '+catLabel).indexOf(q)>=0;
    });
    if(craftOnlyNow)achadas=achadas.filter(function(r){return recipeState(r)==='ok'});
    var h=document.createElement('div');h.className='secTitle';
  h.textContent=' RESULTADOS PARA “'+craftQuery.trim()+'” ('+achadas.length+')'+
      (craftOnlyNow?' · só as que dá pra fazer agora':'');
    box.appendChild(h);
    if(achadas.length){
      sortRecipes(achadas).forEach(function(r){box.appendChild(buildRecipeCard(r,{}))});
    }else{
      emptyState(box,craftOnlyNow?
        'Nenhuma receita com esse nome dá pra fazer agora. Desligue o filtro pra ver o que falta.':
        'Nenhuma receita com esse nome. Tente “construtora”, “tanque”, “água”, “base”…',
        'Limpar a busca',function(){
          craftQuery='';$('craftSearch').value='';renderCraft(true);
        });
    }
  }else if(craftOnlyNow&&craftTab==='proximo'){
    var prontas=sortRecipes(RECIPES.filter(function(r){return recipeState(r)==='ok'}));
    var h3=document.createElement('div');h3.className='secTitle';
    h3.innerHTML=''+icon('check')+' DÁ PRA FAZER AGORA ('+prontas.length+')';
    box.appendChild(h3);
    if(prontas.length){
      prontas.forEach(function(r){box.appendChild(buildRecipeCard(r,{}))});
    }else{
      emptyState(box,'Nada fabricável agora com o que você tem '+stockWhereText()+'. '+
        'Desligue o filtro e siga o próximo passo pra saber o que coletar.',
        'Ver o próximo passo',function(){craftOnlyNow=false;renderCraft(true)});
    }
  }else if(craftTab==='proximo'){
    renderNextStep(box);
  }else{
    var daCat=RECIPES.filter(function(r){return recipeCat(r)===craftTab});
    var label='';CRAFT_TABS.forEach(function(t){if(t[0]===craftTab)label=t[1]});
    var prontasCat=daCat.filter(function(r){return recipeState(r)==='ok'}).length;
    var h4=document.createElement('div');h4.className='secTitle';
    h4.textContent=label.toUpperCase()+(prontasCat?' · '+prontasCat+' pronta'+(prontasCat>1?'s':'')+' pra fazer':'');
    box.appendChild(h4);
    var principais=daCat.filter(function(r){
      var st=recipeState(r);
      return (st!=='locked'&&st!=='semBase'&&st!=='owned')||
        r.id===objectiveRecipeId()||r.id===trackedRecipe;
    });
    if(craftOnlyNow)principais=principais.filter(function(r){return recipeState(r)==='ok'});
    if(principais.length){
      sortRecipes(principais).forEach(function(r){box.appendChild(buildRecipeCard(r,{}))});
    }else if(craftOnlyNow){
      emptyState(box,'Nada desta aba dá pra fazer agora. Desligue o filtro pra ver o que falta e onde achar.',
        'Mostrar todas desta aba',function(){craftOnlyNow=false;renderCraft(true)});
    }
    if(!craftOnlyNow){
      collapseSection(box,''+icon('lock')+' Bloqueadas — veja como liberar',
        daCat.filter(function(r){var st=recipeState(r);
          return (st==='locked'||st==='semBase')&&r.id!==objectiveRecipeId()&&r.id!==trackedRecipe}),
        craftShowLocked,function(){craftShowLocked=!craftShowLocked;renderCraft()});
      collapseSection(box,'✓ Já tenho / instalado',
        daCat.filter(function(r){return recipeState(r)==='owned'&&
          r.id!==objectiveRecipeId()&&r.id!==trackedRecipe}),
        craftShowOwned,function(){craftShowOwned=!craftShowOwned;renderCraft()});
    }
    if(craftTab==='modulos')renderBasePanels(box);
  }
  box.scrollTop=resetScroll?0:scroll;
}
function openCraft(tab){
  craftTab=tab||'proximo';
  craftQuery='';craftOnlyNow=false;craftShowLocked=false;craftShowOwned=false;
  var inp=$('craftSearch');if(inp)inp.value='';
  clearCraftFeedback();
  renderCraft(true);
  openModal('craftModal');
}
function actionRow(box,ic,nome,desc,btnLabel,disabled,onclick,reason){
  var row=document.createElement('div');row.className='recipe'+(disabled?'':' ready');
  row.innerHTML='<div class="recipeTop"><div class="ic">'+icon(ic)+'</div><div class="info">'+
    '<div class="nome">'+nome+'</div><div class="desc">'+desc+'</div></div></div>';
  var foot=document.createElement('div');foot.className='recipeFoot';
  var btn=document.createElement('button');
  btn.className='craftBtn'+(disabled?' blocked':'');
  btn.innerHTML=btnLabel;
  btn.onclick=function(){
    if(disabled){sfx.scanTick();showCraftFeedback(reason||desc,'bad')}
    else onclick();
  };
  foot.appendChild(btn);row.appendChild(foot);box.appendChild(row);
}
/* paineis da base na aba Modulos: cada maquina abre a tela propria, com slots
   de entrada/saida e o inventario ao lado (ver openMachine) */
function machineStatusLine(id){
  if(id==='refinador'){
    if(refineOut)return ''+icon('check')+' '+ITEMS[refineOut.id].nome+' pronto no slot de saída — abra e colete!';
    if(refineJob)return modulePowered('refinador')?
      ''+icon('flame')+' Fundindo '+ITEMS[refineJob.id].nome+' — faltam '+Math.ceil(refineJob.t)+' s':
      ''+icon('pause')+' PAUSADO sem energia — faltam '+Math.ceil(refineJob.t)+' s (tempo guardado, não se perde)';
    var n=0;Object.keys(refineStage.inputs).forEach(function(k){n+=refineStage.inputs[k]});
    return n?icon('basket')+' '+n+' minério(s) já colocado(s) nos slots — abra pra completar e fundir':
      'Slots vazios: coloque 3 minérios, funda e colete o lingote.';
  }
  if(id==='biorreator')return bioFuel>0?
    ''+icon('bolt')+' Gerando 35 de energia — combustível pra mais '+Math.ceil(bioFuel)+' s':
    'Sem combustível: adicione fibra, cogumelo ou peixe nos slots.';
  if(id==='laboratorio'){
    if(labJob)return modulePowered('laboratorio')?
      ''+icon('microscope')+' Analisando '+ITEMS[labJob.item].nome+' — faltam '+Math.ceil(labJob.t)+' s':
      ''+icon('pause')+' PAUSADO sem energia — faltam '+Math.ceil(labJob.t)+' s (tempo guardado)';
    return 'Dados coletados: '+labData+'. Coloque 1 amostra no slot e analise (8 s).';
  }
  if(id==='purificador')return prod.purifReady?
    ''+icon('drop')+' '+prod.purifReady+'× Água Filtrada pronta no slot de saída':
    modulePowered('purificador')?'Produzindo água… próxima em '+
      Math.max(0,Math.ceil(40-prod.purificador))+' s':''+icon('pause')+' Sem energia — produção pausada.';
  if(id==='canteiro')return prod.cantReady.length?
    ''+icon('sprout')+' Colheita pronta: '+prod.cantReady.map(function(k){return ITEMS[k].nome}).join(' · '):
    modulePowered('canteiro')?'Cultivando… próxima colheita em '+
      Math.max(0,Math.ceil(55-prod.canteiro))+' s':''+icon('pause')+' Sem energia — cultivo pausado.';
  if(id==='aquario')return prod.aquaReady.length?
    ''+icon('fish')+' Pronto pra coletar: '+prod.aquaReady.map(function(k){return ITEMS[k].nome}).join(' · '):
    modulePowered('aquario')?'Criando peixes… próximo em '+
      Math.max(0,Math.ceil(65-prod.aquario))+' s':''+icon('pause')+' Sem energia — aquário pausado.';
  if(id==='recarga')return 'Baterias vazias: '+avail('bateriaVazia')+
    (stockShared()&&storage.bateriaVazia?' ('+inv.bateriaVazia+' mochila + '+storage.bateriaVazia+' armário)':' na mochila')+
    ' · cheias na mochila: '+inv.bateria+'. Recarregue na estação.';
  if(id==='armario'){
    var g=Object.keys(storage).filter(function(k){return storage[k]>0})
      .map(function(k){return ITEMS[k].nome+' ×'+storage[k]}).join(' · ');
    return g?'Guardado: '+g:'Vazio. Guarde minérios e lingotes pra aliviar a mochila.';
  }
  return '';
}
var MACHINE_CARDS=[
  ['refinador',''+icon('flame')+'','Refinador de Metais','Abrir o Refinador (slots) →'],
  ['purificador',''+icon('drop')+'','Purificador de Água','Abrir o Purificador →'],
  ['canteiro',''+icon('sprout')+'','Canteiro de Algas','Abrir o Canteiro →'],
  ['aquario',''+icon('fish')+'','Aquário / Incubadora','Abrir o Aquário →'],
  ['biorreator',''+icon('flask')+'','Biorreator','Abrir o Biorreator →'],
  ['laboratorio',''+icon('microscope')+'','Laboratório de Amostras','Abrir o Laboratório →'],
  ['recarga',''+icon('battery')+'','Estação de Recarga','Abrir a Recarga →'],
  ['armario',''+icon('cabinet')+'','Armário de Armazenamento','Abrir o Armário →']
];
function renderBasePanels(box){
  if(!base){
    var hint=document.createElement('div');hint.className='noteLine';
    hint.textContent='Refinador, armário, biorreator e laboratório aparecem aqui depois que a base estiver construída e os módulos instalados.';
    box.appendChild(hint);
    return;
  }
  var naBase=baseArea();
  var instaladas=MACHINE_CARDS.filter(function(c){return equip[c[0]]});
  if(!instaladas.length)return;
  var h=document.createElement('div');h.className='secTitle';
  h.innerHTML=''+icon('modules')+' MÁQUINAS DA BASE — toque pra operar (slots de entrada e saída)';
  box.appendChild(h);
  if(!naBase){
    var longe=document.createElement('div');longe.className='noteLine falta';
    longe.textContent='Você está longe da base: dá pra ver o estado das máquinas, mas colocar itens, fundir e coletar só estando lá.';
    box.appendChild(longe);
  }
  instaladas.forEach(function(c){
    actionRow(box,c[1],c[2],machineStatusLine(c[0]),c[3],false,function(){
      openMachine(c[0],true);
    });
  });
  if(prod.purifReady||prod.cantReady.length||prod.aquaReady.length){
    var h3=document.createElement('div');h3.className='secTitle';
    h3.innerHTML=''+icon('box')+' PRONTO PRA COLETAR NA BASE';box.appendChild(h3);
    var partes=[];
    if(prod.purifReady)partes.push(prod.purifReady+'× Água Filtrada');
    prod.cantReady.forEach(function(k){partes.push(ITEMS[k].nome)});
    prod.aquaReady.forEach(function(k){partes.push(ITEMS[k].nome)});
    actionRow(box,''+icon('box')+'','Produção dos módulos',partes.join(' · '),'Coletar tudo',!naBase,function(){
      collectProduction();renderCraft();
    },'Vá até a sua base pra coletar a produção dos módulos.');
  }
}
/* producao dos modulos + refino + laboratorio: avanca no jogo e com qualquer painel aberto
   (menos pausa/morte). Sem energia o refino PAUSA avisando — nunca "funde pra sempre":
   o tempo restante fica guardado, continua quando a energia voltar e dá pra cancelar
   e recuperar os minérios na tela do refinador. */
function normalizeRefineJob(){
  if(!refineJob)return;
  var r=null;REFINE.forEach(function(x){if(x.id===refineJob.id)r=x});
  if(!r){refineJob=null;return}
  if(!refineJob.total||isNaN(refineJob.total))refineJob.total=r.tempo;
  if(isNaN(refineJob.t))refineJob.t=refineJob.total;
  if(!refineJob.inputs)refineJob.inputs=JSON.parse(JSON.stringify(r.custo));
  if(!refineJob.fromStorage||typeof refineJob.fromStorage!=='object')refineJob.fromStorage={};
}
function tickBaseProduction(dt){
  if(bioFuel>0){bioFuel=Math.max(0,bioFuel-dt);
    if(bioFuel===0&&typeof refreshOpenPanels==='function')refreshOpenPanels()}
    if(modulePowered('purificador')&&prod.purifReady<3){
      prod.purificador+=dt;
      if(prod.purificador>=40){prod.purificador=0;prod.purifReady++;
        toast('Purificador: Água Filtrada pronta na base');sfx.discover();
        if(typeof refreshOpenPanels==='function')refreshOpenPanels()}
    }
    if(modulePowered('canteiro')&&prod.cantReady.length<3){
      prod.canteiro+=dt;
      if(prod.canteiro>=55){prod.canteiro=0;
        prod.cantReady.push(prod.cantReady.length===2?'cogumelo':'fibra');
        toast('Canteiro: colheita pronta na base');sfx.discover();
        if(typeof refreshOpenPanels==='function')refreshOpenPanels()}
    }
    if(modulePowered('aquario')&&prod.aquaReady.length<2){
      prod.aquario+=dt;
      if(prod.aquario>=65){prod.aquario=0;
        prod.aquaReady.push(prod.aquaReady.length?'peixeCru':'peixeBolha');
        toast('Aquário: peixe pronto pra coletar na base');sfx.discover();
        if(typeof refreshOpenPanels==='function')refreshOpenPanels()}
    }
    normalizeRefineJob();
    if(refineJob){
      if(modulePowered('refinador')){
        if(refinePausedWarned){refinePausedWarned=false;
          toast(''+icon('bolt')+' Energia voltou: o refinador retomou a fundição ('+Math.ceil(refineJob.t)+' s)','gold')}
        refineJob.t-=dt;
        if(Math.random()<dt*9&&base){var rm=modulePos('refinador');
          if(rm)burst(rm.x+rr(-50,50),rm.y-40,'#fb923c',2)}
        if(refineJob.t<=0){
          var doneId=refineJob.id;
          refineJob=null;refineOut={id:doneId,n:1};refinedCount++;discover(doneId);
          toast(''+icon('flame')+' Refino pronto: 1 '+ITEMS[doneId].nome+' no slot de saída do refinador — abra e colete!','gold');
          sfx.unlock();
          if(base){var rm2=modulePos('refinador');if(rm2)burst(rm2.x,rm2.y-30,'#fcd34d',24)}
          refreshInv();checkQuests();
          if(typeof refreshOpenPanels==='function')refreshOpenPanels();
        }
      }else if(!refinePausedWarned){
        refinePausedWarned=true;
        toast(''+icon('pause')+' Refinador PAUSADO sem energia — faltam '+Math.ceil(refineJob.t)+
          ' s e o tempo fica guardado. Gere mais energia ou cancele no refinador pra recuperar os minérios','bad');
        if(typeof refreshOpenPanels==='function')refreshOpenPanels();
      }
    }
    if(labJob){
      if(modulePowered('laboratorio')){
        if(labPausedWarned){labPausedWarned=false;
          toast(''+icon('bolt')+' Energia voltou: o laboratório retomou a análise ('+Math.ceil(labJob.t)+' s)','gold')}
        labJob.t-=dt;
        if(labJob.t<=0){
          labData++;labUnlocks=labData;
          if(labData===1)toast('Laboratório desbloqueou receita: Ração Energética','gold');
          if(labData===2)toast('Laboratório desbloqueou receita: Tanque Reserva de O₂','gold');
          if(labData===3)toast('Laboratório desbloqueou biomod: Tolerância ao Calor','gold');
          if(labData===4)toast('Laboratório desbloqueou biomod: Fôlego Maior','gold');
          if(labData===5)toast('Laboratório desbloqueou biomod: Pernas de Nadador','gold');
          if(labData===6)toast('Laboratório desbloqueou biomod: Digestão Eficiente','gold');
          var fechada=null;
          for(var ci=0;ci<CATALOG.length;ci++)if(!discovered[CATALOG[ci].id]){fechada=CATALOG[ci];break}
          if(fechada){discovered[fechada.id]=1;
            toast('Laboratório revelou no catálogo: '+fechada.nome,'gold')}
          else{inv.fibra++;toast('Laboratório: catálogo completo — amostra virou Fibra de Kelp','gold')}
          sfx.unlock();labJob=null;refreshInv();
          if(typeof refreshOpenPanels==='function')refreshOpenPanels();
        }
      }else if(!labPausedWarned){
        labPausedWarned=true;
        toast(''+icon('pause')+' Laboratório PAUSADO sem energia — faltam '+Math.ceil(labJob.t)+
          ' s. Gere mais energia ou cancele pra recuperar a amostra','bad');
        if(typeof refreshOpenPanels==='function')refreshOpenPanels();
      }
    }
}
function collectProduction(){
  var got=[];
  while(prod.purifReady>0&&fits('agua',1)){inv.agua++;prod.purifReady--;got.push('Água Filtrada')}
  prod.cantReady=prod.cantReady.filter(function(k){
    if(fits(k,1)){inv[k]++;got.push(ITEMS[k].nome);return false}return true});
  prod.aquaReady=prod.aquaReady.filter(function(k){
    if(fits(k,1)){if(k==='peixeCru')addRawFish(1);else inv[k]++;got.push(ITEMS[k].nome);return false}return true});
  if(got.length){toast('Coletado: '+got.join(' · '),'gold');sfx.collect();refreshInv();checkQuests()}
  else toast('Mochila cheia ('+invWeight()+'/'+capacity()+') — guarde algo no armário','bad');
  return got.length;
}
function craft(r){
  var st=recipeState(r);
  if(st!=='ok'){sfx.scanTick();showCraftFeedback(recipeReason(r,st),'bad');return}
  if(craftQueue.length>=6){
    showCraftFeedback('Fila cheia (6 itens) — espere o fabricador terminar os primeiros.','bad');
    return;
  }
  var paid=payStock(r.custo),doArmario=paidFromArmario(paid);
  craftQueue.push({r:r,t:recipeTempo(r),total:recipeTempo(r),paid:paid});
  sfx.craft();
  toast((craftQueue.length>1?''+icon('hourglass')+' Enfileirado ('+craftQueue.length+'º na fila): '+r.nome+' · '+recipeTempo(r)+' s':
    ''+icon('hourglass')+' Fabricando '+r.nome+'… '+recipeTempo(r)+' s — acompanhe na fila no topo (dá pra enfileirar mais)')+
    (doArmario?' · usou '+doArmario+' item(ns) do armário':''));
  refreshInv();renderCraft();
}
function tickCraftQueue(dt){
  if(!craftQueue.length)return;
  var completed=false;
  while(craftQueue.length&&dt>0){
    var job=craftQueue[0];
    if(job.t>dt){job.t-=dt;dt=0}
    else{dt-=job.t;craftQueue.shift();completed=true;applyCraft(job.r)}
  }
  if(!$('craftModal').classList.contains('hidden')){
    if(completed)renderCraft(); /* so quando algo termina */
    else updateCraftQueueUI();  /* relogio/barra sem tocar nos botoes */
  }
}
function applyCraft(r){
  if(r.construir){
    buildMode=true;
    toast('Habitat fabricado! Escolha o lugar no platô de areia e confirme com PEGAR / E','gold');
    sfx.build();refreshInv();checkQuests();
    return;
  }
  var fxPos=nearModule('fabricadorBase',400)?modulePos('fabricadorBase'):{x:POD.x,y:POD.y};
  burst(fxPos.x,fxPos.y,'#7dd3fc',22);burst(fxPos.x,fxPos.y,'#fcd34d',10);
  if(r.id==='solar'){
    var buoyOff=base?freeBuoyOff():null;
    if(buoyOff===null){
      inv.quartzo+=1;inv.cobre+=2;refreshInv();
      toast('Sem espaço pra outra boia na superfície — materiais devolvidos','bad');
      return;
    }
    solarPanels.push({off:buoyOff,row:0});syncGen();discover('solar');
    burst(base.x+solarPanels[solarPanels.length-1].off,96,'#fcd34d',26);
    toast('Boia Solar nº '+solarCount()+' flutuando na superfície, cabo ligado na base! '+
      powerSummary()+(powerGenRaw()<powerUse()?' — construa outra pra folga':''),'gold');
  }else if(r.id==='geradorTermal'){
    equip.geradorTermalFeito=1;inv.geradorTermalItem++;discover('geradorTermal');
    toast('Gerador Termal pronto! Leve até uma fonte termal livre e instale com PEGAR (+60 dia e noite)','gold');
  }else if(r.id==='turbina'){
    equip.turbinaFeita=1;inv.turbinaItem++;discover('turbina');
    toast('Turbina pronta! Instale numa correnteza livre com PEGAR (+28 dia e noite)','gold');
  }else if(r.unico){
    equip[r.id]=1;
    if(typeof INT_MACHINES!=='undefined'&&INT_MACHINES.indexOf(r.id)>=0)assignIntSlot(r.id);
    if(typeof EXT_MODULES!=='undefined'&&EXT_MODULES.indexOf(r.id)>=0)assignExtDefault(r.id);
    var temCat=CATALOG.some(function(c){return c.id===r.id});
    discover(temCat?r.id:'base');
    if(r.id==='submersivel'){
      sub={x:base?base.x+260:POD.x+300,y:(base?floorY(base.x):470)-270,vx:0,vy:0};
      subEnergy=100;
      toast('Mini-Submersível pronto, estacionado perto da base! PEGAR perto dele pra pilotar','gold');
    }
    if(r.id==='drone')toast('Drone Câmera pronto! Botão DRONE ou tecla V pra explorar à frente','gold');
    if(r.id==='sonar')toast('Sonar instalado! Botão SONAR ou tecla R pra pingar','gold');
    if(r.id==='refinador')toast('Refinador instalado! Entre na base, abra o Refinador e coloque 3 minérios nos slots pra fundir','gold');
    if(r.id==='tanque'){P.o2max+=60;P.o2=P.o2max}
    if(r.id==='biomodFolego'){P.o2max+=35;P.o2=P.o2max;toast('Biomod de fôlego: O₂ máximo +35','gold')}
    if(r.id==='biomodCalor')toast('Biomod de calor: o bioma termal não te queima mais','gold');
    if(r.id==='biomodVelocidade')toast('Biomod de nado: +10% de velocidade','gold');
    if(r.id==='biomodDigestao')toast('Biomod de digestão: fome e sede bem mais lentas','gold');
    if(r.id==='construtora'){inv.construtoraQuebrada=0;toast('Construtora pronta! Construa o habitat no platô de areia','gold')}
    if(r.id==='scanner'){inv.scannerQuebrado=0;toast('Scanner pronto! Aperte PEGAR/E num fragmento pra escanear','gold')}
    else if(r.id==='pesPato'){$('btnDash').classList.remove('locked');toast('Pés de pato equipados — DASH liberado!','gold')}
    else if(r.id==='faca'){$('btnKnife').classList.remove('hidden');toast('Faca pronta: X ou botão FACA pra se defender','gold')}
    else toast(r.nome+' pronto','gold');
  }else if(r.id==='marcador'){
    inv.marcador+=3;discover('marcador');toast('3 Marcadores de Mapa prontos (tecla M pra colocar)');
  }else if(r.id==='repararFaca'){
    knifeDur=100;toast('Faca reparada: durabilidade 100%','gold');
  }else{
    inv[r.id]+=(r.rende||1);
    if(r.id==='isca')discover('isca');
    if(r.id==='bateria')discover('bateria');
    if(ITEMS[r.id])discover(r.id);
    toast(r.nome+' pronto no inventário');
  }
  if(r.id==='mochila')toast('Mochila reforçada: capacidade 34 de peso','gold');
  if(r.id==='casco')toast('Casco reforçado: mini-sub aguenta 320 m','gold');
  sfx.craft();refreshInv();checkQuests();
}
function cancelHabitatPlacement(){
  if(!buildMode)return;
  buildMode=false;
  inv.titanio+=4;inv.quartzo+=2;refreshInv();
  toast('Construção cancelada — materiais devolvidos (4 Titânio + 2 Quartzo)');
}
function placeBase(){
  if(!buildMode)return;
  if(!baseSpotValid()){
    toast('Aqui não dá: o habitat vai no grande platô de areia do recife, longe da cápsula','bad');
    return;
  }
  base={x:buildX(),y:floorY(buildX())-110};
  buildMode=false;equip.base=1;discover('base');
  extPos={};structPieces=[];intPos={};solarPanels=[];syncGen();
  sfx.build();burst(base.x,base.y,'#fcd34d',26);
  toast('Habitat construído no platô! Instale a Boia Solar (Fabricar → Base) ou toque em '+icon('hammer')+' Construir (B) pra posicionar boias na superfície e expandir a base','gold');
  refreshInv();checkQuests();
}
function buildX(){return clamp(P.x,260,W-260)}
function baseSpotValid(){
  var x=buildX();
  if(x<1080||x>1820)return false; /* grande plato de areia do recife */
  if(Math.abs(floorY(x+230)-floorY(x-230))>110)return false;
  if(Math.abs(x-POD.x)<420)return false;
  for(var i=0;i<wrecks.length;i++)if(Math.abs(x-wrecks[i].x)<520)return false;
  return true;
}
var catalogTab='Animais';
function renderCatalog(){
  if(catalogTab==='Registros')unreadLog=0; /* zera antes das abas: sem "(N novos)" fantasma */
  var cats=['Animais','Plantas','Minérios','Base e Equipamentos','Registros'];
  var tabs=$('catalogTabs');tabs.innerHTML='';
  cats.forEach(function(c){
    var b=document.createElement('button');b.className='tab'+(c===catalogTab?' on':'');
    if(c==='Registros'){
      b.innerHTML=''+icon('log')+' Registros'+(unreadLog?' ('+unreadLog+' novo'+(unreadLog>1?'s':'')+')':'');
    }else{
      var total=CATALOG.filter(function(e){return e.cat===c}).length;
      var got=CATALOG.filter(function(e){return e.cat===c&&discovered[e.id]}).length;
      b.textContent=c+' '+got+'/'+total;
    }
    b.onclick=function(){catalogTab=c;renderCatalog()};
    tabs.appendChild(b);
  });
  var grid=$('catalogGrid');grid.innerHTML='';
  if(catalogTab==='Registros'){
    $('catalogCount').textContent='Avisos, descobertas, sinais e desbloqueios do mergulho — '+
      'a tela fica limpa e tudo fica guardado aqui.';
    if(!gameLog.length){
      grid.innerHTML='<div class="emptyState"><span class="big">'+icon('log')+'</span>Nenhum registro ainda. '+
        'Explore, colete e escaneie: os avisos aparecem aqui.</div>';
    }else{
      gameLog.forEach(function(e){
        var d=new Date(e.t);
        var row=document.createElement('div');row.className='logEntry '+(e.cls||'');
        var ic=document.createElement('div');ic.className='ic';ic.innerHTML=e.ic||'•';
        var msg=document.createElement('div');msg.className='msg';msg.innerHTML=e.msg;
        var when=document.createElement('div');when.className='when';
        when.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
        row.appendChild(ic);row.appendChild(msg);row.appendChild(when);
        grid.appendChild(row);
      });
    }
    unreadLog=0;
    var dot=$('logDot');if(dot)dot.classList.add('hidden');
    return;
  }
  $('catalogCount').textContent='Descobertos: '+Object.keys(discovered).length+' de '+CATALOG.length+
    '. Aproxime-se das criaturas, colete recursos e escaneie destroços pra registrar.';
  CATALOG.filter(function(e){return e.cat===catalogTab}).forEach(function(e){
    var known=discovered[e.id];
    var card=document.createElement('div');card.className='catCard'+(known?'':' locked');
    card.innerHTML='<div class="ic">'+(known?icon(e.ic):icon('help'))+'</div><div class="nome">'+(known?e.nome:'???')+
      '</div><div class="zona">'+e.zona+'</div><div class="desc">'+(known?e.desc:'Ainda não descoberto. Continue mergulhando.')+'</div>';
    grid.appendChild(card);
  });
}
$('btnCraft').onclick=function(){openCraft('proximo')};
$('btnCatalog').onclick=function(){renderCatalog();openModal('catalogModal')};
$('btnPause').onclick=function(){openModal('pauseModal')};
$('btnSound').onclick=function(){soundOn=!soundOn;this.textContent=soundOn?'Som':'Mudo';
  audio();applyVolume();
  if(typeof syncSoundUI==='function')syncSoundUI();
  if(soundOn)sfx.collect()};
$('btnRespawn').onclick=function(){
  closeModal('deathModal');
  if(sub&&inSub){sub.x=base?base.x+260:POD.x+300;sub.y=(base?floorY(base.x):470)-270;subEnergy=Math.max(subEnergy,40)}
  P.x=POD.x+185;P.y=215;P.vx=P.vy=0;P.o2=P.o2max;P.vida=70;inSub=false;droneMode=false;drone=null;
  P.fome=Math.max(P.fome,45);P.sede=Math.max(P.sede,45);
  critters.forEach(function(c){c.fleeT=0;c.biteCd=2});
  toast('Você acordou na cápsula. Base, equipamento e inventário continuam seus.');
};

/* ================= entrada ================= */
function keyName(e){
  var k=(e.key||'').toLowerCase();
  if(e.code&&/^Key[A-Z]$/.test(e.code))k=e.code.slice(3).toLowerCase();
  if(e.code==='Space')k=' ';
  return k;
}
window.addEventListener('keydown',function(e){
  var k=keyName(e);
  if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)){
    if(k==='escape'){e.target.blur();closeModal('craftModal')}
    return;
  }
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].indexOf(k)>=0)e.preventDefault();
  if(k==='c'&&playing&&!modalOpen){openCraft('proximo');return}
  if(k==='i'&&playing&&!modalOpen){openInventory();return}
  if(k==='b'&&playing&&!modalOpen&&!e.repeat){toggleBuildMode();return}
  if(typeof buildUI!=='undefined'&&buildUI.active&&playing&&!modalOpen){
    if(k==='arrowleft'){e.preventDefault();nudgeGhost(-1);return}
    if(k==='arrowright'){e.preventDefault();nudgeGhost(1);return}
    if((k==='arrowup'||k==='arrowdown')&&buildUI.ctx==='ext'){
      e.preventDefault();buildUI.ghostRow=buildUI.ghostRow?0:1;renderBuildBar();return}
    if(k==='enter'&&!e.repeat){confirmBuild();return}
  }
  if(k==='tab'&&playing){e.preventDefault();renderCatalog();openModal('catalogModal');return}
  if(k==='escape'){
    if(typeof buildUI!=='undefined'&&buildUI.active){exitBuildMode();return}
    if(buildMode){cancelHabitatPlacement();return}
    ['craftModal','catalogModal','pauseModal','winModal','invModal'].forEach(closeModal);
    if(!$('machineModal').classList.contains('hidden'))closeMachine();
    return}
  if(!playing||modalOpen)return;
  keys[k]=true;
  if(k==='e'&&!e.repeat){actionHeld=true;pressAction()}
  if((k===' '||k==='shift')&&!e.repeat)tryDash();
  if(k==='x'&&!e.repeat)tryKnife();
  if(k==='f')useItem(inv.peixeAssado?'peixeAssado':'peixeCru');
  if(k==='g')useItem('agua');
  if(k==='q'&&!e.repeat)useItem('isca');
  if(k==='m'&&!e.repeat)useItem('marcador');
  if(k==='r'&&!e.repeat)useSonar();
  if(k==='v'&&!e.repeat)toggleDrone();
});
window.addEventListener('keyup',function(e){
  var k=keyName(e);keys[k]=false;
  if(k==='e')actionHeld=false;
});
/* alt-tab / troca de janela nao deixa tecla presa nem acao fantasma */
window.addEventListener('blur',function(){
  keys={};actionHeld=false;joyVec.active=false;joyVec.x=joyVec.y=0;
});

var joy=$('joy'),knob=$('joyKnob'),joyId=null;
function joyMove(e){
  var r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  var dx=e.clientX-cx,dy=e.clientY-cy,len=Math.hypot(dx,dy),max=r.width/2-8;
  if(len>max){dx*=max/len;dy*=max/len}
  knob.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';
  joyVec.x=dx/max;joyVec.y=dy/max;
  if(Math.hypot(joyVec.x,joyVec.y)<0.14){joyVec.x=0;joyVec.y=0}
}
joy.addEventListener('pointerdown',function(e){joyId=e.pointerId;joy.setPointerCapture(e.pointerId);
  joyVec.active=true;joyMove(e);audio()});
joy.addEventListener('pointermove',function(e){if(e.pointerId===joyId)joyMove(e)});
function joyEnd(e){if(e.pointerId!==joyId)return;joyId=null;joyVec.active=false;joyVec.x=joyVec.y=0;
  knob.style.transform='translate(-50%,-50%)'}
joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);

var btnCollect=$('btnCollect');
btnCollect.addEventListener('pointerdown',function(e){
  e.preventDefault();
  try{btnCollect.setPointerCapture(e.pointerId)}catch(err){}
  audio();actionHeld=true;pressAction();
});
['pointerup','pointercancel'].forEach(function(ev){
  btnCollect.addEventListener(ev,function(){actionHeld=false})});
btnCollect.addEventListener('contextmenu',function(e){e.preventDefault()});
$('btnDash').addEventListener('pointerdown',function(e){e.preventDefault();audio();tryDash()});
$('btnSonar').onclick=function(){audio();useSonar()};
$('btnDrone').onclick=function(){audio();toggleDrone()};
$('btnKnife').addEventListener('pointerdown',function(e){e.preventDefault();audio();tryKnife()});

/* ================= ações ================= */
function nearestFragment(){
  var best=null,bd=190;
  fragments.forEach(function(f){if(f.done)return;
    var d=Math.hypot(f.x-P.x,f.y-P.y);if(d<bd){bd=d;best=f}});
  return best;
}
function nearestTarget(){
  var best=null,bd=178;
  nodes.forEach(function(n){if(n.charges<=0)return;
    var d=Math.hypot(n.x-P.x,n.y-P.y);if(d<bd){bd=d;best={kind:'node',o:n,label:ITEMS[n.item].nome,dist:d}}});
  critters.forEach(function(c){
    if(c.respawnT>0)return;
    if(['peixeBolha','peixeLanterna','arraia','caranguejo','peixeVeu','peixeCoral',
        'baiacuAreia','sardinhaPrisma','peixeBrasa','enguiaKelp','raiaVidro',
        'caranguejoTermal','caranguejoEremita'].indexOf(c.type)<0)return;
    var d=Math.hypot(c.x-P.x,c.y-P.y);
    var nome={peixeBolha:'Peixe-Bolha',peixeLanterna:'Peixe-Lanterna',arraia:'Arraia Fantasma',
      caranguejo:'Caranguejo de Pedra',peixeVeu:'Peixe-Véu',peixeCoral:'Peixe-Coral',
      baiacuAreia:'Baiacu de Areia',sardinhaPrisma:'Sardinha Prisma',peixeBrasa:'Peixe-Brasa',
      enguiaKelp:'Enguia de Kelp',raiaVidro:'Raia de Vidro',caranguejoTermal:'Caranguejo Termal',caranguejoEremita:'Caranguejo-Eremita'}[c.type];
    if(d<bd){bd=d;best={kind:'critter',o:c,label:nome,dist:d}}});
  return best;
}
function nearestDoor(){
  var best=null,bd=175;
  doors.forEach(function(d){if(d.open)return;
    var dist=Math.hypot(d.x-P.x,d.y-P.y);if(dist<bd){bd=dist;best=d}});
  return best;
}
function nearestModuleReady(){
  var checks=[
    ['purificador',prod.purifReady>0,'Coletar Água Filtrada ×'+prod.purifReady],
    ['canteiro',prod.cantReady.length>0,'Colher o canteiro ('+prod.cantReady.length+')'],
    ['aquario',prod.aquaReady.length>0,'Coletar peixes do aquário ('+prod.aquaReady.length+')']
  ];
  for(var i=0;i<checks.length;i++){
    if(checks[i][1]&&nearModule(checks[i][0],210))
      return {id:checks[i][0],label:checks[i][2]};
  }
  return null;
}
function thermalVent(){for(var i=0;i<vents.length;i++)if(vents[i].type==='termal')return vents[i];return null}
function nearestFreeThermalVent(){
  var best=null,bd=1e9;
  vents.forEach(function(v){
    if(v.type!=='termal'||thermalPlants.indexOf(v.x)>=0)return;
    var d=Math.hypot(v.x-P.x,v.y-70-P.y);
    if(d<bd){bd=d;best=v}
  });
  return best;
}
var INTERIOR_STATIONS=[
  {id:'escotilha',frac:0.055,nome:'Escotilha'},
  {id:'canteiro',frac:0.165,nome:'Canteiro de Algas',spr:'canteiro'},
  {id:'refinador',frac:0.295,nome:'Refinador de Metais',spr:'refinador'},
  {id:'fabricadorBase',frac:0.378,nome:'Fabricador',paint:[0.325,0.435]},
  {id:'armario',frac:0.457,nome:'Armário',paint:[0.425,0.49]},
  {id:'sonar',frac:0.515,nome:'Estação de Escaneamento',spr:'sonar'},
  {id:'laboratorio',frac:0.572,nome:'Laboratório de Amostras',paint:[0.505,0.64]},
  {id:'biorreator',frac:0.652,nome:'Biorreator',spr:'biorreator'},
  {id:'aquario',frac:0.72,nome:'Aquário / Incubadora',paint:[0.645,0.795]},
  {id:'suporteVida',frac:0.812,nome:'Gerador de Oxigênio',paint:[0.782,0.845]},
  {id:'purificador',frac:0.862,nome:'Purificador de Água',spr:'purificador'},
  {id:'recarga',frac:0.912,nome:'Estação de Recarga',paint:[0.862,0.955]},
  {id:'bancoBaterias',frac:0.962,nome:'Banco de Baterias',spr:'recarga'}
];
function interiorStations(){
  var g=interiorGeom();
  var list=[{id:'escotilha',frac:(g.margin*0.46)/g.totalW,nome:'Escotilha'}];
  if(typeof INT_MACHINES!=='undefined')INT_MACHINES.forEach(function(id){
    if(!equip[id]||intPos[id]===undefined)return;
    var def=moduleDef(id);
    list.push({id:id,frac:intSlotFrac(intPos[id]),nome:def?def.nome:id,slot:intPos[id]});
  });
  return list;
}
function nearestStation(){
  var g=interiorGeom();
  var best=null,bd=g.slotW/g.totalW*0.58;
  interiorStations().forEach(function(st){
    var d=Math.abs(interiorX-st.frac);
    if(d<bd){bd=d;best=st}
  });
  return best;
}
function nearRoomEntry(){
  if(!base||typeof structPieces==='undefined')return false;
  return structPieces.some(function(p){
    return (p.kind==='sala'||p.kind==='cupula'||p.kind==='corredor')&&p.row===0&&
      Math.hypot(P.x-(base.x+p.off),P.y-(floorY(base.x+p.off)-110))<330;
  });
}
function enterBase(){
  if(!base)return;
  interiorMode=true;interiorX=0.10;interiorFace=1;
  P.x=base.x;P.y=floorY(base.x)-110;P.vx=P.vy=0;harvest=null;
  sfx.door();
  toast(powerGenRaw()>0||baseBattery>1?
    'Dentro da base: ande com o joystick/WASD, PEGAR/E usa as máquinas, '+icon('hammer')+' Construir (B) posiciona máquinas nos espaços do chão. Escotilha à esquerda pra sair':
    'Dentro da base, mas SEM ENERGIA: o oxigênio não renova. Construa uma Boia Solar no Construir (B)','gold');
}
function exitBase(){
  interiorMode=false;
  P.x=base.x-210;P.y=floorY(base.x)-130;P.vx=-90;P.vy=-30;
  sfx.door();burst(P.x,P.y,'#a5f3fc',14);
  toast('Você saiu pela escotilha');
}
/* Coletar/pegar tem prioridade: base, caixa-preta, fragmento e porta so
   roubam o PEGAR/E quando estao claramente mais perto que o deposito ou
   peixe ao alcance. Fragmento sem scanner e porta selada sem cortador
   nunca bloqueiam a coleta. */
var scanLatch=null,doorLatch=null,noTargetCd=0;
function collectFirst(t){
  if(!t)return false;
  var frag=nearestFragment();
  if(frag){
    var fd=Math.hypot(frag.x-P.x,frag.y-P.y);
    if(frag.pickup&&fd<=t.dist+45)return false;
    if(!frag.pickup&&equip.scanner&&fd<t.dist-25)return false;
  }
  var door=nearestDoor();
  if(door&&equip.cortador&&
     Math.hypot(door.x-P.x,door.y-P.y)<t.dist-25)return false;
  if(typeof nearestWreck==='function'){
    var nw=nearestWreck();
    if(nw&&nearBlackBox(nw)&&!(frag&&frag.pickup)){
      var bp=blackBoxPos(nw.w);
      /* em cima da caixa-preta, PEGAR abre a caixa — nao coleta a
         planta/minerio vizinho que por acaso esta a poucos px */
      if(Math.hypot(bp.x-P.x,bp.y-P.y)<t.dist+40)return false;
    }
  }
  if(base&&(nearHabitat()||nearRoomEntry())&&
     Math.hypot(P.x-base.x,P.y-(floorY(base.x)-110))<165)return false;
  return true;
}
/* fragmento escaneavel bem mais perto que a caixa-preta do mesmo
   destroco: o PEGAR/E escaneia, nao abre a caixa */
function scanBeatsBlackBox(nw){
  if(!nw||!equip.scanner)return false;
  var f=nearestFragment();
  if(!f||f.pickup)return false;
  var bp=blackBoxPos(nw.w);
  return Math.hypot(f.x-P.x,f.y-P.y)<Math.hypot(bp.x-P.x,bp.y-P.y)-25;
}
function nearestApproachNode(){
  var best=null,bd=380;
  /* no primeiro objetivo, aponta pro deposito do objetivo (titanio/
     quartzo), nao pra qualquer planta vizinha */
  var want=questIdx===0?(inv.titanio<4?'titanio':'quartzo'):null;
  nodes.forEach(function(n){if(n.charges<=0)return;
    if(want&&n.item!==want)return;
    var d=Math.hypot(n.x-P.x,n.y-P.y);if(d<bd){bd=d;best=n}});
  return best;
}
function pressAction(){
  if(!playing||modalOpen)return;
  if(typeof buildUI!=='undefined'&&buildUI.active){confirmBuild();return}
  if(interiorMode){
    var st=nearestStation();
    if(st&&st.id==='escotilha'){exitBase();return}
    if(st&&['refinador','laboratorio','biorreator','armario','recarga','aquario','canteiro','purificador'].indexOf(st.id)>=0){
      openMachine(st.id,false);return;
    }
    if(st&&st.id==='sonar'){useSonar();return}
    if(st&&(st.id==='bancoBaterias'||st.id==='suporteVida')){
      openCraft('modulos');
      toast(st.nome+': '+powerSummary()+(powerAdvice()?' · '+powerAdvice():''));
      return;
    }
    openCraft('proximo');
    if(st)toast(st.nome+': fabricar e operar módulos aqui dentro');
    return;
  }
  if(buildMode){placeBase();return}
  if(droneMode){toggleDrone();return}
  if(inSub){exitSub();return}
  if(sub&&equip.submersivel&&Math.hypot(sub.x-P.x,sub.y-P.y)<175){enterSub();return}
  var tv=nearestFreeThermalVent();
  if(tv&&inv.geradorTermalItem>0&&Math.hypot(tv.x-P.x,tv.y-70-P.y)<190){
    inv.geradorTermalItem--;thermalPlants.push(tv.x);syncGen();discover('geradorTermal');
    sfx.build();burst(tv.x,tv.y-90,'#fb923c',30);
    toast('Gerador Termal nº '+thermalCount()+' instalado na fonte! '+powerSummary(),'gold');
    refreshInv();checkQuests();return;
  }
  if(inv.turbinaItem>0){
    for(var ci=0;ci<currents.length;ci++){
      if(Math.hypot(currents[ci].x-P.x,currents[ci].y-P.y)<280&&
         !turbines.some(function(t){return Math.hypot(t.x-currents[ci].x,t.y-currents[ci].y)<120})){
        inv.turbinaItem--;turbines.push({x:currents[ci].x,y:currents[ci].y});
        turbinePos=turbines[0];syncGen();
        discover('turbina');sfx.build();burst(P.x,P.y,'#5eead4',26);
        toast('Turbina nº '+turbineCount()+' instalada na correnteza! '+powerSummary()+
          (equip.transmissor?'':' (transmissor dobra o rendimento)'),'gold');
        refreshInv();checkQuests();return;
      }
    }
  }
  var t0=nearestTarget();
  if(collectFirst(t0)){
    if(t0.kind==='node')startHarvest(t0.o);else tryCollect();
    return;
  }
  var nw0=nearestWreck(),frag0=nearestFragment();
  if(nw0&&!inSub&&!droneMode&&nearBlackBox(nw0)&&
     !(frag0&&frag0.pickup)&&!scanBeatsBlackBox(nw0)){startBlackBox(nw0);return}
  if(base&&(nearHabitat()||nearRoomEntry())&&!inSub&&!droneMode){enterBase();return}
  var mr=nearestModuleReady();
  if(mr){collectProduction();return}
  for(var i=0;i<markers.length;i++){
    if(Math.hypot(markers[i].x-P.x,markers[i].y-P.y)<110){
      var mnome=markers[i].nome||'Marcador';
      markers.splice(i,1);inv.marcador++;toast('Beacon "'+mnome+'" recolhido');
      sfx.collect();refreshInv();return;
    }
  }
  var door=nearestDoor();
  if(door){
    if(!equip.cortador)toast('Compartimento selado — escaneie e fabrique o Cortador de Plasma','bad');
    else doorLatch=door;
    return; /* um aperto comeca o corte; tratado no update */
  }
  var f=nearestFragment();
  if(f&&f.pickup){pickupFragment(f);return}
  if(f&&equip.scanner){scanLatch=f;return} /* um aperto comeca o scan */
  if(f&&!equip.scanner){
    toast(inv.scannerQuebrado?'Repare o scanner num fabricador pra escanear isso':
      'Fragmento de tecnologia — você precisa do scanner dos destroços','bad');
    return;
  }
  var t=nearestTarget();
  if(t&&t.kind==='node'){startHarvest(t.o);return}
  if(t){tryCollect();return}
  if(noTargetCd<=0){
    noTargetCd=2.2;
    toast('Nada ao alcance — aproxime-se de um depósito, planta ou peixe até o botão virar COLETAR/PEGAR e aperte PEGAR/E');
  }
}
/* ---- coleta com tempo: mao lenta, faca rende mais, cortador rapido e em dobro ---- */
function harvestTool(n){
  if(n.kind!=='planta'&&equip.cortador&&cutterBatt>0)return 'cortador';
  if(equip.faca&&knifeDur>0)return 'faca';
  return 'mao';
}
function harvestTime(n){
  var tool=harvestTool(n);
  if(n.kind==='planta')return tool==='faca'?0.65:1.1;
  return tool==='cortador'?0.75:(tool==='faca'?1.15:1.7);
}
function startHarvest(n){
  if(harvest&&harvest.node===n)return; /* ja coletando: nao reinicia */
  if(!fits(n.item,1)){
    toast('Mochila cheia ('+invWeight()+'/'+capacity()+') — guarde no armário ou volte à base','bad');
    return;
  }
  if(equip.cortador&&cutterBatt<=0&&n.kind!=='planta')
    toast('Cortador sem bateria — coletando com '+(equip.faca&&knifeDur>0?'a faca':'a mão'),'bad');
  harvest={node:n,t:0,total:harvestTime(n),tool:harvestTool(n)};
}
function doHarvest(n,tool){
  var ganho=1,extra='';
  if(tool==='cortador'&&n.kind!=='planta'){ganho=2;cutterBatt=Math.max(0,cutterBatt-5)}
  else if(tool==='faca'){knifeDur=Math.max(0,knifeDur-2);
    if(Math.random()<0.25&&fits(n.item,2)){ganho=2;extra=' · rendimento extra da faca!'}}
  if(!fits(n.item,ganho))ganho=1;
  inv[n.item]+=ganho;
  /* chance de recurso raro coletando fundo/caverna */
  var raro=null;
  if(n.x>5600&&Math.random()<0.12){
    raro=n.x<7600?'prata':(n.x<10000?'ouro':'rubi');
    if(raro===n.item){if(fits(raro,1)){inv[raro]++;extra+=' · veio rico: +1 '+ITEMS[raro].nome}}
    else if(fits(raro,1)){inv[raro]++;discover(raro);extra+=' · achado raro: +1 '+ITEMS[raro].nome+'!'}
  }
  n.charges--;
  if(n.charges<n.maxCharges&&n.regenT<=0)n.regenT=n.regenEvery;
  if(equip.coletor&&n.kind==='planta'&&Math.random()<0.55&&fits('amostra',1)){
    inv.amostra++;extra+=' · +1 Amostra Biológica';
  }
  discover(n.item);sfx.collect();P.collectT=0.55;
  burst(n.x,n.y,ITEMS[n.item].cor,14);
  toast('+'+ganho+' '+ITEMS[n.item].nome+extra+
    (n.charges>0?' · depósito: '+n.charges+'/'+n.maxCharges+' cargas':' · depósito esgotado, renasce carga a carga (~2 min)'),
    raro?'gold':'');
  refreshInv();checkQuests();
}
function enterSub(){
  inSub=true;P.x=sub.x;P.y=sub.y;P.vx=sub.vx;P.vy=sub.vy;
  sfx.build();burst(sub.x,sub.y,'#a5f3fc',18);
  toast('Pilotando o mini-sub — oxigênio próprio, energia '+Math.round(subEnergy)+'%. PEGAR pra sair');
}
function exitSub(){
  inSub=false;sub.x=P.x;sub.y=P.y;sub.vx=P.vx*0.3;sub.vy=0;
  P.x+=P.face*120;P.y-=30;P.vx=P.face*90;P.vy=-40;
  sfx.dash();burst(P.x,P.y,'#a5f3fc',14);
  toast('Você saiu do mini-sub');
}
function throwBait(){
  bait={x:P.x+P.face*150,y:P.y+26,t:9,vx:P.face*130,vy:-30};
  discover('isca');sfx.catchFish();
  toast('Isca jogada! Predadores próximos vão atrás dela');
}
function placeMarker(){
  if(markers.length>=6){toast('Máximo de 6 beacons colocados — recolha um com PEGAR ou desligue no inventário','bad');return false}
  var idx=0;
  while(idx<6&&markers.some(function(m){return m.nome===beaconName(idx)}))idx++;
  if(idx>=6)idx=markers.length;
  markers.push({x:P.x,y:floorY(P.x)-46,ph:Math.random()*6.28,
    nome:beaconName(idx),cor:BEACON_CORES[idx%BEACON_CORES.length],on:true});
  discover('marcador');sfx.unlock();
  var novoBeacon=markers[markers.length-1];
  burst(P.x,floorY(P.x)-60,novoBeacon.cor,16);
  toast(''+icon('pin')+' Beacon "'+novoBeacon.nome+'" colocado ('+markers.length+'/6) — visível no HUD com distância; renomeie/ligue no inventário','gold');
  return true;
}
function useSonar(){
  if(!playing||modalOpen)return;
  if(!equip.sonar||!base){toast('Instale o Sonar na base primeiro (fragmento na caverna)','bad');return}
  if(sonarCd>0){toast('Sonar recarregando… '+Math.ceil(sonarCd)+' s');return}
  sonarCd=12;sonarT=9;
  var m=modulePos('sonar');
  sonarRings.push({x:m.x,y:m.y-70,r:30,life:2.6});
  setTimeout(function(){if(base){var mm=modulePos('sonar');
    sonarRings.push({x:mm.x,y:mm.y-70,r:30,life:2.6})}},450);
  tone(1240,620,.5,'sine',.14);setTimeout(function(){tone(1240,620,.5,'sine',.09)},450);
  var best=null,bd=1e12;
  fragments.forEach(function(f){if(f.done)return;
    var d=Math.hypot(f.x-P.x,f.y-P.y);if(d<bd){bd=d;best={x:f.x,y:f.y,nome:f.nome}}});
  doors.forEach(function(d){if(d.open)return;
    var dist=Math.hypot(d.x-P.x,d.y-P.y);if(dist<bd){bd=dist;best={x:d.x,y:d.y,nome:d.nome}}});
  if(!best)wrecks.forEach(function(w){
    var d=Math.hypot(w.x-P.x,w.y-P.y);if(d<bd){bd=d;best={x:w.x,y:w.y,nome:w.nome}}});
  sonarTarget=best;
  nodes.forEach(function(n){if(n.charges>0&&Math.hypot(n.x-P.x,n.y-P.y)<980)n.pingT=7});
  toast(best?'Ping do sonar: '+best.nome+' a '+Math.round(bd/10)+' m':'Ping do sonar: nada novo por perto','gold');
}
function toggleDrone(){
  if(!playing||modalOpen)return;
  if(!equip.drone){toast('Escaneie e fabrique o Drone Câmera no abismo','bad');return}
  if(droneMode){
    droneMode=false;drone=null;sfx.dash();
    toast('Drone recolhido');
  }else{
    if(inSub){toast('Saia do mini-sub pra soltar o drone','bad');return}
    if(droneBattery<12){toast('Bateria do drone fraca — recarregue na base ou use uma Bateria','bad');return}
    droneMode=true;
    drone={x:P.x+P.face*90,y:P.y-40,vx:P.face*140,vy:-30,face:P.face,rot:0};
    sfx.unlock();burst(drone.x,drone.y,'#5eead4',14);
    toast('Drone no ar! Explore à frente — V ou PEGAR recolhe. Alcance e bateria limitados');
  }
  refreshInv();
}
function pickupFragment(f){
  f.done=1;P.collectT=0.5;
  if(f.id==='construtoraPickup'){
    inv.construtoraQuebrada=1;
    toast('Ferramenta Construtora danificada! Repare na cápsula (1 Cobre + 1 Titânio) pra construir a base','gold');
  }else{
    inv.scannerQuebrado=1;
    toast('Scanner danificado pegado! Repare no fabricador (1 Titânio + 1 Cobre)','gold');
  }
  sfx.unlock();burst(f.x,f.y,'#5eead4',18);
  refreshInv();checkQuests();
}
function finishScan(f){
  f.done=1;scanned[f.id]=1;scanProgress=0;scanTarget=null;
  var rid=f.id==='termal'?'geradorTermal':f.id;
  var r=null;RECIPES.forEach(function(x){if(x.id===rid)r=x});
  discover(rid);sfx.unlock();burst(f.x,f.y,'#5eead4',26);
  toast('Projeto desbloqueado: '+(r?r.nome:f.nome)+' — fabrique na cápsula ou na base','gold');
  refreshInv();checkQuests();
}
function tryCollect(){
  if(!playing||modalOpen||collectCd>0||inSub||droneMode)return;
  var t=nearestTarget();if(!t||t.kind!=='critter')return;
  if(!fits('peixeCru',1)){
    toast('Mochila cheia ('+invWeight()+'/'+capacity()+') — guarde no armário ou volte à base','bad');
    return;
  }
  collectCd=0.85;P.collectT=0.55;
  var c=t.o;discover(c.type);sfx.catchFish();
  if(c.type==='peixeBolha'){inv.peixeBolha++;toast('+1 Peixe-Bolha — fabrique Água Filtrada')}
  else if(c.type==='arraia'||c.type==='raiaVidro'||c.type==='baiacuAreia'){
    var ganho=fits('peixeCru',2)?2:1;addRawFish(ganho);
    toast('+'+ganho+' Peixe Cru'+(ganho===2?' (rende bem!)':' (mochila quase cheia)')+' · estraga em ~4 min, asse logo')}
  else{addRawFish(1);toast('+1 Peixe Cru · estraga em ~4 min, asse logo')}
  burst(c.x,c.y,'#a5f3fc',14);
  var homeX=c.group?c.group.hx:c.hx;
  c.respawnT=homeX<CALM_X?rr(80,115):rr(30,48); /* perto da base, reposicao bem mais lenta */
  c.fade=0;
  refreshInv();checkQuests();
}
function tryDash(){
  if(!playing||modalOpen||droneMode)return;
  if(typeof buildUI!=='undefined'&&buildUI.active){exitBuildMode();return}
  if(buildMode){cancelHabitatPlacement();return}
  if(inSub){
    if(P.dashCd>0)return;
    if(subEnergy<6){toast('Energia do mini-sub baixa pra impulsionar','bad');return}
    subEnergy-=5;
  }else if(!equip.pesPato){toast('Escaneie e fabrique os Pés de Pato pra liberar o dash','bad');return}
  if(P.dashCd>0)return;
  var dx=P.vx,dy=P.vy,len=Math.hypot(dx,dy);
  if(len<20){dx=P.face;dy=0;len=1}
  var power=inSub?760:(equip.propulsor?800:700);
  P.vx=dx/len*power;P.vy=dy/len*power;
  P.dashT=0.36;P.dashCd=equip.propulsor?1.3:2.4;P.trailT=0;
  sfx.dash();
  /* anel de agua + nuvem de bolhas atras das nadadeiras/propulsor */
  var bx=P.x-dx/len*72,by=P.y-dy/len*72;
  bubbles.push({x:bx,y:by,vx:-dx/len*60,vy:-dy/len*60,r:16,life:.55,cor:'#bae6fd',kind:'ring'});
  for(var i=0;i<26;i++){
    var a=Math.atan2(-dy,-dx)+rr(-0.65,0.65),sp=rr(60,300);
    bubbles.push({x:bx+rr(-16,16),y:by+rr(-20,20),
      vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-rr(10,70),
      r:rr(1.6,5.2),life:rr(.6,1.5),cor:'#e0f2fe',kind:Math.random()<.3?'foam':'bubble',ph:rr(0,6.28)});
  }
  for(var j=0;j<7;j++){
    bubbles.push({x:P.x-dx/len*rr(20,90),y:P.y-dy/len*rr(20,90)+rr(-26,26),
      vx:-dx/len*rr(240,420),vy:-dy/len*rr(240,420),
      r:rr(14,30),life:rr(.25,.45),cor:'rgba(186,230,253,.8)',kind:'streak'});
  }
}
function tryKnife(){
  if(!playing||modalOpen||!equip.faca||knifeCd>0||inSub||droneMode)return;
  if(typeof buildUI!=='undefined'&&buildUI.active)return;
  if(knifeDur<=0){toast('Faca cega/quebrada — repare no fabricador (1 Titânio)','bad');return}
  knifeCd=0.45;sfx.knife();P.collectT=Math.max(P.collectT,0.3);
  var hit=false;
  critters.forEach(function(c){
    if(c.type!=='tubarao'&&c.type!=='serpente'&&c.type!=='tubaraoCinzas')return;
    if(Math.hypot(c.x-P.x,c.y-P.y)<115){
      hit=true;c.hp--;knifeDur=Math.max(0,knifeDur-5);c.fleeT=c.hp<=0?6:1.2;
      c.vx=(c.x-P.x)*4;c.vy=(c.y-P.y)*4-60;
      burst(c.x,c.y,'#fda4af',12);
      if(c.hp<=0){var ganhoF=fits('peixeCru',2)?2:(fits('peixeCru',1)?1:0);
        if(ganhoF)addRawFish(ganhoF);c.hp=3;
        toast('Predador afugentado!'+(ganhoF?' +'+ganhoF+' Peixe Cru':' (mochila cheia, sem peixe)'),'gold');refreshInv()}
      else toast('Corte certeiro! Faltam '+c.hp);
    }
  });
  if(!hit)toast('Nenhum predador ao alcance da faca');
}
function burst(x,y,cor,n){
  for(var i=0;i<n;i++)bubbles.push({x:x+rr(-14,14),y:y+rr(-14,14),vx:rr(-80,80),vy:rr(-120,-20),
    r:rr(1.5,4.8),life:rr(.5,1.2),cor:cor,kind:Math.random()<.25?'foam':'bubble',ph:rr(0,6.28)});
  if(bubbles.length>460)bubbles.splice(0,bubbles.length-460);
}
function hurt(dmg,fromX,fromY,msg){
  if(P.hurtT>0)return;
  if(typeof buildUI!=='undefined'&&buildUI.active)return; /* perigo pausado construindo */
  P.hurtT=0.9;hurtFlash=1;shake=Math.max(shake,7);
  P.vida-=equip.traje?dmg/2:dmg;
  var dx=P.x-fromX,dy=P.y-fromY,len=Math.hypot(dx,dy)||1;
  P.vx+=dx/len*340;P.vy+=dy/len*340-60;
  sfx.hurt();if(msg)toast(msg,'bad');
  if(navigator.vibrate)navigator.vibrate(60);
}
function die(cause){
  $('deathText').textContent=cause+' A correnteza te levou de volta pra cápsula — '+
    'você mantém base, equipamento e inventário.';
  openModal('deathModal');sfx.hurt();
}
