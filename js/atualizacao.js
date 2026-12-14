
/* ================= atualização ================= */
function update(dt){
  time+=dt;fxT+=dt;
  collectCd=Math.max(0,collectCd-dt);knifeCd=Math.max(0,knifeCd-dt);
  P.dashCd=Math.max(0,P.dashCd-dt);P.dashT=Math.max(0,P.dashT-dt);
  P.hurtT=Math.max(0,P.hurtT-dt);P.collectT=Math.max(0,P.collectT-dt);
  P.turnT=Math.max(0,P.turnT-dt);
  hurtFlash=Math.max(0,hurtFlash-dt*1.6);
  shake=Math.max(0,shake-dt*26);warnCd-=dt;
  sonarCd=Math.max(0,sonarCd-dt);sonarT=Math.max(0,sonarT-dt);
  /* ciclo dia/noite: 6 min; solar, luz do recife e predadores reagem */
  tickCraftQueue(dt);
  dayT=(dayT+dt/360)%1;
  daylight=clamp(0.55+0.68*Math.sin((dayT-0.25)*6.283),0.06,1);
  if(buff.t>0){buff.t-=dt;if(buff.t<=0){buff={t:0,speed:1,o2:1,nome:''};toast('O buff da comida acabou')}}
  if(inv.peixeCru>0){
    spoilT-=dt;
    if(spoilT<30&&!spoilWarned){spoilWarned=true;toast('Peixe cru quase estragando — asse ou coma logo!','bad')}
    if(spoilT<=0){
      inv.peixeCru--;inv.peixeEstragado++;
      spoilT=inv.peixeCru>0?90:0;spoilWarned=false;
      toast('Um Peixe Cru estragou (serve pro biorreator)','bad');refreshInv();
    }
  }
  if(!seenRouteHint&&P.x>2720){
    seenRouteHint=true;
    toast('Arco de pedra à frente: passe pelo vão iluminado ou suba pelas saliências — tem bolsão de quartzo e cobre lá em cima','gold');
  }
  if(sonarT<=0)sonarTarget=null;
  sonarRings=sonarRings.filter(function(r){r.r+=dt*620;r.life-=dt;return r.life>0});

  if(base){
    var rawGen=powerGenRaw(),useNow=powerUse();
    var capBat=batteryCap();
    if(rawGen>useNow)baseBattery=Math.min(capBat,baseBattery+dt*3.2);
    else if(rawGen<useNow)baseBattery=Math.max(0,baseBattery-dt*(useNow-rawGen)*0.0035);
  }
  /* producao e operacao dos modulos: sem energia suficiente, desliga */
  var offNow=base?modulesOff():[];
  if(offNow.length&&!powerLostWarned){
    powerLostWarned=true;
    toast('Base sem energia pra tudo — desligados: '+offNow.map(function(m){
      var d=moduleDef(m);return d?d.nome:m}).join(', ')+'. '+powerAdvice(),'bad');
  }else if(!offNow.length)powerLostWarned=false;
  tickBaseProduction(dt);
  /* borbulhas ambientes dos modulos e fontes */
  if(base&&Math.random()<dt*7){
    var amb=['purificador','suporteVida','biorreator','aquario','canteiro']
      .filter(function(id){return equip[id]});
    if(amb.length){
      var am=modulePos(amb[Math.floor(Math.random()*amb.length)]);
      if(Math.abs(am.x-P.x)<900)bubbles.push({x:am.x+rr(-46,46),y:am.y-30,vx:rr(-9,9),
        vy:rr(-66,-38),r:rr(1.3,3.2),life:rr(.7,1.4),cor:'#bae6fd',kind:'bubble',ph:rr(0,6.28)});
    }
  }
  vents.forEach(function(v){
    if(Math.abs(v.x-P.x)>1000)return;
    if(Math.random()<dt*(v.type==='termal'?16:11))
      bubbles.push({x:v.x+rr(-26,26),y:v.y-16,vx:rr(-12,12),vy:rr(-150,-90),
        r:rr(1.6,4.4),life:rr(1,2),cor:v.type==='termal'?'#fdba74':'#e0f2fe',kind:'bubble',ph:rr(0,6.28)});
  });
  if(bait){
    bait.t-=dt;bait.vx*=Math.pow(0.25,dt);bait.vy+=(26-bait.vy)*dt*1.6;
    bait.x+=bait.vx*dt+currentAt(bait.x)*14*dt;bait.y+=bait.vy*dt;
    bait.y=Math.min(bait.y,floorY(bait.x)-36);
    if(Math.random()<dt*6)bubbles.push({x:bait.x,y:bait.y,vx:rr(-16,16),vy:rr(-50,-26),
      r:rr(1.2,2.8),life:.8,cor:'#fda4af',kind:'foam',ph:rr(0,6.28)});
    if(bait.t<=0)bait=null;
  }

  /* entrada */
  var ix=0,iy=0;
  var building=typeof buildUI!=='undefined'&&buildUI.active;
  if(keys['a']||(!building&&keys['arrowleft']))ix-=1;
  if(keys['d']||(!building&&keys['arrowright']))ix+=1;
  if(keys['w']||(!building&&keys['arrowup']))iy-=1;
  if(keys['s']||(!building&&keys['arrowdown']))iy+=1;
  if(joyVec.active){ix=joyVec.x;iy=joyVec.y}
  var ilen=Math.hypot(ix,iy);if(ilen>1){ix/=ilen;iy/=ilen;ilen=1}
  if(interiorMode){
    var ig=interiorGeom();
    interiorX=clamp(interiorX+ix*dt*(390*ig.u)/ig.totalW,
      (ig.margin*0.3)/ig.totalW,1-(ig.margin*0.35)/ig.totalW);
    interiorMoving=Math.abs(ix)>0.08?0.18:Math.max(0,interiorMoving-dt);
    /* ciclo de 8 quadros casado com a passada: sem deslizar os pes */
    if(Math.abs(ix)>0.08){interiorFace=ix>0?1:-1;interiorWalk+=dt*Math.abs(ix)*11.6}
    interiorBlend+=(((Math.abs(ix)>0.08)?1:0)-interiorBlend)*Math.min(1,dt*9);
    var basePowered=powerGenRaw()>0||baseBattery>1;
    if(basePowered)P.o2=Math.min(P.o2max,P.o2+42*dt);
    else if(!building)P.o2=Math.max(0,P.o2-0.55*dt);
    if(!building){
      var dig2=equip.biomodDigestao?0.65:1;
      P.fome=Math.max(0,P.fome-dt*0.17*dig2);
      P.sede=Math.max(0,P.sede-dt*0.24*dig2);
      if(P.o2<=0)P.vida-=7*dt;
      if(P.fome<=0)P.vida-=1.6*dt;
      if(P.sede<=0)P.vida-=2.2*dt;
    }
    if(basePowered&&modulePowered('suporteVida'))P.vida=Math.min(100,P.vida+4*dt);
    var warnI=building?'':(!basePowered?'BASE SEM ENERGIA — oxigênio não renova!':
      (P.sede<18?'Sede crítica — beba água filtrada':(P.fome<18?'Fome crítica — coma alguma coisa':'')));
    $('warn').textContent=warnI;$('warn').classList.toggle('hidden',!warnI);
    if(P.vida<=0&&!modalOpen){interiorMode=false;die('A base ficou sem energia e sem oxigênio.')}
    tickExploration(dt,depthOf(P.y));
    updateHUD(depthOf(P.y),null,null);
    return;
  }

  function collide(e,rad){
    e.x=clamp(e.x,46,W-46);e.y=Math.max(52,e.y);
    var fy=floorY(e.x)-rad;
    if(e.y>fy){e.y=fy;e.vy=Math.min(e.vy,0)}
    for(var pass=0;pass<2;pass++){
      rocks.forEach(function(rk){
        var rx=rk.rx+rad*0.85,ry=rk.ry+rad*0.85;
        var dx=(e.x-rk.x)/rx,dy=(e.y-rk.y)/ry,d2=dx*dx+dy*dy;
        if(d2<1){
          var d=Math.sqrt(Math.max(d2,0.000001));
          var px=rk.x+dx/d*rx,py=rk.y+dy/d*ry;
          /* normal do gradiente da elipse: desliza pela borda sem travar */
          var nx=(px-rk.x)/(rx*rx),ny=(py-rk.y)/(ry*ry),nl=Math.hypot(nx,ny)||1;
          nx/=nl;ny/=nl;
          e.x=px;e.y=py;
          var vn=e.vx*nx+e.vy*ny;
          if(vn<0){e.vx-=vn*nx;e.vy-=vn*ny}
        }
      });
    }
  }

  if(droneMode&&drone){
    /* drone: leve, agil, com inercia curta */
    var dsp=355;
    drone.vx+=(ix*dsp-drone.vx)*(1-Math.exp(-dt*4.2));
    drone.vy+=(iy*dsp-drone.vy)*(1-Math.exp(-dt*4.2));
    for(var ds=0;ds<3;ds++){drone.x+=drone.vx*dt/3;drone.y+=drone.vy*dt/3;collide(drone,30)}
    if(Math.abs(drone.vx)>24)drone.face=drone.vx>0?1:-1;
    drone.rot+=((clamp(drone.vy/620,-0.42,0.42))-drone.rot)*Math.min(1,dt*5);
    if(Math.random()<dt*16)bubbles.push({x:drone.x-drone.face*52,y:drone.y+16,
      vx:-drone.face*rr(30,80),vy:rr(8,44),r:rr(1.2,3),life:rr(.4,.9),
      cor:'#bae6fd',kind:'bubble',ph:rr(0,6.28)});
    droneBattery-=dt*1.55;
    var alcance=Math.hypot(drone.x-P.x,drone.y-P.y);
    if(droneBattery<=0){droneBattery=0;toast('Bateria do drone acabou — recolhido','bad');toggleDrone()}
    else if(alcance>1750){toast('Sinal do drone perdido pela distância — recolhido','bad');toggleDrone()}
    /* mergulhador espera, flutuando devagar */
    P.vx*=Math.pow(0.2,dt);P.vy+=(Math.sin(time*1.5)*9-P.vy)*dt*1.4;
    P.x+=P.vx*dt;P.y+=P.vy*dt;collide(P,34);
    P.angle+=(Math.sin(time*1.3)*0.05-P.angle)*Math.min(1,dt*2.4);
  }else{
    /* mergulhador / mini-sub: aceleracao com resistencia da agua, sem tranco */
    var speed=inSub?(equip.subVel?435:338):246*(equip.pesPato?1.12:1)*(equip.propulsor?1.4:1)*(equip.biomodVelocidade?1.1:1)*buff.speed;
    if(inSub&&subEnergy<=0)speed=150;
    var resp=inSub?1.55:(P.dashT>0?0.85:3.1);
    var k=1-Math.exp(-dt*resp);
    P.vx+=(ix*speed-P.vx)*k;
    P.vy+=(iy*speed-P.vy)*k;
    if(ilen<0.05&&P.dashT<=0){
      /* flutuabilidade neutra com leve deriva da correnteza */
      P.vy+=Math.sin(time*1.55)*8*dt;
      P.vx+=currentAt(P.x)*13*dt;
    }
    /* correntezas nas passagens empurram de verdade */
    currents.forEach(function(cu){
      var cd=Math.hypot(P.x-cu.x,P.y-cu.y);
      if(cd<cu.r){
        var f=(1-cd/cu.r)*2.6;
        P.vx+=cu.fx*f*dt;P.vy+=cu.fy*f*dt;
        if(!seenCurrent){seenCurrent=true;toast('Correnteza na passagem! Ela empurra — use o dash ou contorne por cima')}
        if(Math.random()<dt*14)bubbles.push({
          x:cu.x+rr(-cu.r,cu.r)*0.8,y:cu.y+rr(-90,90),
          vx:cu.fx*2.4,vy:cu.fy*2.4+rr(-8,8),r:rr(1.4,3.2),life:rr(.7,1.3),
          cor:'#bae6fd',kind:'streak'});
      }
    });
    for(var ps=0;ps<3;ps++){
      P.x+=P.vx*dt/3;P.y+=P.vy*dt/3;
      collide(P,inSub?52:34);
    }
    if(inSub&&sub){sub.x=P.x;sub.y=P.y;sub.vx=P.vx;sub.vy=P.vy}
  }
  var spd=Math.hypot(P.vx,P.vy);
  P.kick+=dt*(1.5+spd*0.052);
  var newFace=P.face;
  if(P.vx>30)newFace=1;else if(P.vx<-30)newFace=-1;
  if(newFace!==P.face){P.face=newFace;P.turnT=0.26}
  if(spd>24){
    var targetA=clamp(Math.atan2(P.vy,Math.abs(P.vx)+46),-1.02,1.02);
    P.angle+=(targetA-P.angle)*(1-Math.exp(-dt*(inSub?3.2:5.2)));
  }else P.angle+=(Math.sin(time*1.4)*0.045-P.angle)*Math.min(1,dt*2.6);
  if(inSub){subFace=P.face;subAngle=P.angle}
  /* bolhas das nadadeiras no ritmo da pernada + esteira do dash */
  var finX=P.x-Math.cos(P.angle)*P.face*74,finY=P.y-Math.sin(P.angle)*74+12;
  if(!inSub&&!droneMode&&spd>95){
    var kickWave=Math.sin(P.kick*2.2);
    if(kickWave>0.86&&P.kickBubble<=0){
      P.kickBubble=0.24;
      for(var kb=0;kb<4;kb++)bubbles.push({x:finX+rr(-8,8),y:finY+rr(-12,12),
        vx:-P.face*rr(26,72),vy:rr(-58,-22),r:rr(1.3,3.4),life:rr(.55,1.15),
        cor:'#e0f2fe',kind:'bubble',ph:rr(0,6.28)});
    }
  }
  P.kickBubble=Math.max(0,P.kickBubble-dt);
  if(P.dashT>0){
    P.trailT-=dt;
    if(P.trailT<=0){
      P.trailT=0.032;
      dashTrail.push({x:P.x,y:P.y,angle:P.angle,face:P.face,life:0.34,inSub:inSub});
      for(var db=0;db<5;db++)bubbles.push({
        x:finX+rr(-14,14),y:finY+rr(-22,22),
        vx:-P.vx*rr(.12,.3)+rr(-26,26),vy:-P.vy*rr(.12,.3)+rr(-46,-8),
        r:rr(1.8,5.6),life:rr(.6,1.4),cor:'#e0f2fe',
        kind:Math.random()<.35?'foam':'bubble',ph:rr(0,6.28)});
      bubbles.push({x:P.x-P.face*40,y:P.y+rr(-24,24),vx:-P.vx*.55,vy:-P.vy*.55,
        r:rr(16,30),life:.3,cor:'rgba(186,230,253,.75)',kind:'streak'});
    }
  }
  if(inSub&&spd>70&&Math.random()<dt*22)
    bubbles.push({x:finX,y:finY-8,vx:-P.face*rr(70,150),vy:rr(-34,10),
      r:rr(1.6,4.2),life:rr(.5,1.1),cor:'#bae6fd',kind:'bubble',ph:rr(0,6.28)});
  dashTrail=dashTrail.filter(function(t){t.life-=dt;return t.life>0});

  var depth=depthOf(P.y);
  if(depth>maxDepth){maxDepth=depth;checkQuests()}

  noTargetCd=Math.max(0,noTargetCd-dt);
  /* escaneamento e corte: um aperto comeca, ficar perto continua;
     segurar tambem funciona, soltar nao cancela mais */
  var frag=nearestFragment();
  if(scanLatch&&(scanLatch.done||Math.hypot(scanLatch.x-P.x,scanLatch.y-P.y)>245||modalOpen))
    scanLatch=null;
  if(frag&&!frag.pickup&&equip.scanner&&(actionHeld||scanLatch===frag)&&!buildMode&&!inSub&&!droneMode){
    if(scanTarget!==frag){scanTarget=frag;scanProgress=0}
    scanProgress+=dt/4;P.scanT=0.2;
    if(Math.floor(time*9)!==Math.floor((time-dt)*9))sfx.scanTick();
    if(Math.random()<dt*26)burst(frag.x+rr(-28,28),frag.y+rr(-28,28),'#5eead4',1);
    if(scanProgress>=1){scanLatch=null;finishScan(frag)}
  }else{
    scanTarget=null;scanProgress=Math.max(0,scanProgress-dt*1.1);
    P.scanT=Math.max(0,P.scanT-dt);
  }
  /* coleta: apertar PEGAR/E comeca e continua ate terminar, desde que
     o mergulhador fique perto do deposito; segurar emenda a proxima carga */
  if(harvest){
    var hn=harvest.node;
    if(modalOpen||inSub||droneMode||hn.charges<=0||
       Math.hypot(hn.x-P.x,hn.y-P.y)>218){
      harvest=null;
    }else{
      harvest.t+=dt;P.collectT=0.2;
      if(Math.floor(time*8)!==Math.floor((time-dt)*8)){
        tone(harvest.tool==='cortador'?1500:700,harvest.tool==='cortador'?800:420,.07,'sawtooth',.03);
        burst(hn.x+rr(-24,24),hn.y+rr(-30,6),ITEMS[hn.item].cor,2);
      }
      if(harvest.t>=harvest.total){
        var htool=harvest.tool;harvest=null;
        doHarvest(hn,htool);
        if(actionHeld&&hn.charges>0&&fits(hn.item,1))startHarvest(hn);
      }
    }
  }
  var door=nearestDoor();
  if(doorLatch&&(doorLatch.open||Math.hypot(doorLatch.x-P.x,doorLatch.y-P.y)>245||modalOpen))
    doorLatch=null;
  if(door&&equip.cortador&&cutterBatt<=0&&(actionHeld||doorLatch===door)&&!buildMode&&!inSub&&!droneMode){
    if(warnCd<=0){toast('Cortador sem bateria — recarregue na estação da base ou use uma Bateria','bad');warnCd=2.4}
  }
  if(door&&equip.cortador&&cutterBatt>0&&(actionHeld||doorLatch===door)&&!buildMode&&!inSub&&!droneMode){
    if(doorTarget!==door){doorTarget=door;doorProgress=0}
    doorProgress+=dt/3.5;P.scanT=0.2;
    if(Math.random()<dt*30)burst(door.x+rr(-30,30),door.y+rr(-34,34),'#fcd34d',2);
    if(Math.floor(time*13)!==Math.floor((time-dt)*13))tone(1500,700,.08,'sawtooth',.035);
    if(doorProgress>=1){
      var lootWeight=Object.keys(door.loot).reduce(function(a,kk){
        return a+door.loot[kk]*(ITEM_WEIGHT[kk]||1)},0);
      if(invWeight()+lootWeight>capacity()){
        doorProgress=0.98;
        if(warnCd<=0){toast('Mochila cheia pro loot do compartimento — guarde algo e volte','bad');warnCd=2.4}
      }else{
      door.open=1;doorTarget=null;doorProgress=0;doorLatch=null;cutterBatt=Math.max(0,cutterBatt-18);
      var lootTxt=Object.keys(door.loot).map(function(kk){
        inv[kk]+=door.loot[kk];discover(kk);
        return door.loot[kk]+'× '+ITEMS[kk].nome}).join(' · ');
      toast('Compartimento aberto! Loot: '+lootTxt+' · cortador −18% bateria','gold');
      sfx.unlock();burst(door.x,door.y,'#fcd34d',30);refreshInv();checkQuests();
      }
    }
  }else{doorTarget=null;doorProgress=Math.max(0,doorProgress-dt*1.2)}
  tickBlackBox(dt);

  /* sobrevivencia */
  var atSurface=P.y<118;
  var inBase=nearHabitat()&&(equip.solar||baseBattery>1);
  var nearAir=false;
  vents.forEach(function(v){
    if(v.type==='ar'&&Math.abs(v.x-P.x)<115&&P.y<v.y&&P.y>v.y-300)nearAir=true;
  });
  var naDoca=equip.doca&&nearModule('doca',380);
  var recarregando=nearPod()||nearModule('recarga',360)||
    (nearHabitat()&&(equip.solar||baseBattery>1))||naDoca;
  if(recarregando){
    /* mini-sub so recarrega se ele estiver perto (nao por telepatia) */
    if(sub&&Math.hypot(sub.x-P.x,sub.y-P.y)<460)
      subEnergy=Math.min(100,subEnergy+dt*(naDoca&&modulePowered('doca')?22:9));
    if(!droneMode)droneBattery=Math.min(100,droneBattery+dt*8);
    if(modulePowered('recarga')&&nearModule('recarga',360))
      cutterBatt=Math.min(100,cutterBatt+dt*7);
  }
  if(inSub){
    subEnergy=Math.max(0,subEnergy-dt*(spd>60?0.5:0.13));
    if(subEnergy>0)P.o2=Math.min(P.o2max,P.o2+26*dt);
    else P.o2-=1.15*dt;
  }else if(atSurface||nearPod())P.o2=Math.min(P.o2max,P.o2+60*dt);
  else if(inBase)P.o2=Math.min(P.o2max,P.o2+(modulePowered('suporteVida')?55:30)*dt);
  else if(nearAir)P.o2=Math.min(P.o2max,P.o2+24*dt);
  else if(building){P.o2=Math.min(P.o2max,P.o2+18*dt)}
  else{
    var drain=1.12*(P.dashT>0?1.65:1)*(droneMode?0.35:1)*buff.o2;
    if(depth>150&&!equip.traje)drain*=1.5;
    P.o2-=drain*dt;
  }
  var digestao=equip.biomodDigestao?0.65:1;
  if(!building){
    P.fome=Math.max(0,P.fome-dt*0.17*digestao);
    P.sede=Math.max(0,P.sede-dt*0.24*digestao);
    if(P.o2<=0){P.o2=0;P.vida-=7*dt}
    if(P.fome<=0)P.vida-=1.6*dt;
    if(P.sede<=0)P.vida-=2.2*dt;
  }
  /* pressao de profundidade: alem do limite do traje/mini-sub, machuca */
  var pressureLimit=inSub?(equip.casco?320:235):(equip.traje?305:185);
  var overPressure=depth>pressureLimit&&!droneMode&&!building;
  if(overPressure){
    var pdmg=Math.min(3,(depth-pressureLimit)*0.055);
    if(inSub)subEnergy=Math.max(0,subEnergy-pdmg*dt*2.2);
    else P.vida-=pdmg*dt;
    shake=Math.max(shake,1.6);
    pressureCreak-=dt;
    if(pressureCreak<=0){pressureCreak=1.6;tone(90,55,.3,'sawtooth',.05)}
  }
  /* agua termal: recompensa perto, mas queima sem traje */
  var hotDist=9999;
  vents.forEach(function(v){
    if(v.type==='termal')hotDist=Math.min(hotDist,Math.hypot(P.x-v.x,P.y-(v.y-60)));
  });
  if(hotDist<320&&!inSub&&!droneMode&&!building)
    heat=Math.min(4,heat+dt*(1-hotDist/320)*(equip.traje?0.32:1)*(equip.biomodCalor?0.3:1)*1.5);
  else heat=Math.max(0,heat-dt*0.55);
  if(heat>2.2&&!building&&!droneMode&&!inSub)P.vida-=4.5*dt;
  if(inBase&&modulePowered('suporteVida'))P.vida=Math.min(100,P.vida+4*dt);
  else if(P.fome>45&&P.sede>45&&P.o2>10)P.vida=Math.min(100,P.vida+1.1*dt);
  if(P.vida<=0&&!modalOpen){
    P.vida=0;
    die(P.o2<=0?'Faltou oxigênio nas profundezas.':
        P.sede<=0?'A sede venceu. Fabrique água com peixe-bolha ou instale o purificador.':
        P.fome<=0?'A fome venceu. Asse um peixe no fabricador.':
        'Os predadores foram mais rápidos dessa vez.');
  }
  var warn='';
  if(building)warn='';
  else if(droneMode&&drone)warn='DRONE · bateria '+Math.ceil(droneBattery)+'% · alcance '+
    Math.round(Math.hypot(drone.x-P.x,drone.y-P.y)/10)+' m';
  else if(inSub&&subEnergy<18)warn='Energia do mini-sub baixa — volte à base ou use uma Bateria';
  else if(P.o2<26&&!atSurface&&!inBase&&!nearAir&&!inSub)warn='OXIGÊNIO BAIXO — superfície, cápsula, base ou fonte de bolhas!';
  else if(overPressure)warn='PRESSÃO ALÉM DO LIMITE ('+pressureLimit+' m) — '+
    (inSub?'o casco está rangendo, suba ou fabrique o Casco Reforçado':'suba ou fabrique o Traje Reforçado');
  else if(heat>1.4)warn='ÁGUA TERMAL — afaste-se da fonte'+(equip.traje?'':' ou use o Traje Reforçado');
  else if(depth>150&&!equip.traje&&!inSub)warn='Pressão extrema: O₂ gastando rápido';
  else if(P.sede<18)warn='Sede crítica — beba água filtrada';
  else if(P.fome<18)warn='Fome crítica — coma alguma coisa';
  $('warn').textContent=warn;$('warn').classList.toggle('hidden',!warn);
  if(warn&&warnCd<=0&&!droneMode){sfx.warn();warnCd=2.4}

  if(!atSurface&&!inSub&&!droneMode&&Math.random()<dt*6)
    bubbles.push({x:P.x+P.face*46,y:P.y-16,vx:rr(-12,12),vy:rr(-95,-55),r:rr(1.6,4),
      life:rr(.8,1.6),cor:'#bae6fd',kind:'bubble',ph:rr(0,6.28)});
  if(inBase&&Math.random()<dt*9)
    bubbles.push({x:base.x+rr(-150,150),y:floorY(base.x)-70,vx:rr(-8,8),vy:rr(-70,-40),
      r:rr(1.4,3.4),life:rr(.7,1.3),cor:'#99f6e4',kind:'bubble',ph:rr(0,6.28)});

  var eyeX=droneMode&&drone?drone.x:P.x,eyeY=droneMode&&drone?drone.y:P.y;
  nodes.forEach(function(n){
    if(n.charges<n.maxCharges){
      n.regenT-=dt;
      if(n.regenT<=0){
        n.charges++;
        n.regenT=n.charges<n.maxCharges?n.regenEvery:0;
        if(Math.hypot(n.x-P.x,n.y-P.y)<520)
          burst(n.x,n.y-16,ITEMS[n.item].cor,6);
      }
    }
    if(n.pingT>0)n.pingT-=dt;
    if(n.charges>0&&Math.hypot(n.x-eyeX,n.y-eyeY)<230)discover(n.item);
  });

  /* vida marinha (congelada no modo construcao: perigo pausado) */
  if(!building)critters.forEach(function(c){
    c.ph+=dt*3;c.biteCd-=dt;c.fleeT-=dt;
    if(c.respawnT>0){
      c.respawnT-=dt;
      if(c.respawnT<=0){
        var g0=c.group;
        c.x=g0?g0.hx+c.slotX:c.hx;c.y=g0?g0.hy+c.slotY:floorY(c.x)-18;
        c.vx=c.vy=0;c.fade=0;
      }
      return;
    }
    c.fade=Math.min(1,c.fade+dt*0.8);
    var dx=P.x-c.x,dy=P.y-c.y,dist=Math.hypot(dx,dy);
    if(Math.hypot(eyeX-c.x,eyeY-c.y)<260)discover(c.type);
    if(c.type==='caranguejo'||c.type==='caranguejoTermal'||c.type==='caranguejoEremita'){
      var pausa=Math.sin(time*0.45+c.ph)>-0.25?1:0.12;
      c.x+=c.dir*c.sp*pausa*dt;c.y=floorY(c.x)-18;
      if(Math.abs(c.x-c.hx)>210)c.dir*=-1;
      if(dist<95&&!inSub)c.dir=c.x<P.x?-1:1;
      c.swimPh+=dt*7*pausa;
      return;
    }
    if(c.type==='cavaloMarinho'){
      var gg=c.group;
      c.x=gg.hx+Math.sin(time*.14+gg.ph)*gg.range+c.slotX*0.7;
      c.y=gg.hy+Math.sin(time*.9+c.ph)*26+c.slotY*0.6;
      c.dir=Math.cos(time*.14+gg.ph)>=0?1:-1;
      c.swimPh+=dt*6;
      return;
    }
    if(c.type==='medusa'||c.type==='medusaAmbar'){
      c.x=c.hx+Math.sin(time*.32+c.ph)*48;
      c.y=c.hy+Math.sin(time*.75+c.ph*2)*38;
      c.swimPh+=dt*3.4;
      if(dist<54&&!inSub&&!droneMode)hurt(9,c.x,c.y,'Choque da medusa elétrica!');
      return;
    }
    if(c.type==='enguiaKelp'){
      var ge=c.group;
      var gex=ge.hx+Math.sin(time*.09+ge.ph)*ge.range;
      var gey=ge.hy+Math.cos(time*.13+ge.ph)*64;
      c.vx+=(gex-c.x)*dt*1.6;c.vy+=(gey-c.y)*dt*1.6;
      if(dist<300&&dist>95)c.vx+=(c.x-P.x)*dt*2.2;
      c.x+=c.vx*dt;c.y=clamp(c.y+c.vy*dt,150,floorY(c.x)-46);
      if(Math.abs(c.vx)>9)c.dir=c.vx>0?1:-1;
      c.swimPh+=dt*5;
      c.shockCd=Math.max(0,(c.shockCd||0)-dt);
      if(dist<118&&!inSub&&!droneMode&&c.shockCd<=0){
        c.shockCd=2.6;
        burst(c.x,c.y,'#fde68a',16);tone(1700,500,.16,'square',.05);
        hurt(7,c.x,c.y,'Choque da enguia de kelp! Ela avisa com arcos antes — mantenha distância');
      }
      return;
    }
    if(c.type==='baiacuAreia'){
      var buried=dist>250;
      c.buried=buried;
      if(buried){
        c.x=c.hx+Math.sin(time*.2+c.ph)*26;
        c.y=floorY(c.x)-16;
        if(dist<460&&Math.random()<dt*3)
          bubbles.push({x:c.x+rr(-24,24),y:c.y-8,vx:rr(-8,8),vy:rr(-42,-24),
            r:rr(1.4,3),life:.9,cor:'#d6c9a8',kind:'bubble',ph:rr(0,6.28)});
      }else{
        var gb=c.group;
        var txb=gb.hx+Math.sin(time*.12+gb.ph)*gb.range+(c.x-P.x)*1.3;
        var tyb=Math.min(gb.hy,floorY(c.x)-90)+(c.y-P.y)*0.7;
        c.vx+=(txb-c.x)*dt*2.4;c.vy+=(tyb-c.y)*dt*2.4;
        c.x+=c.vx*dt;c.y=clamp(c.y+c.vy*dt,150,floorY(c.x)-40);
        if(Math.abs(c.vx)>9)c.dir=c.vx>0?1:-1;
      }
      c.swimPh+=dt*3.2;
      return;
    }
    var aggressive=(c.type==='tubarao'||c.type==='serpente'||c.type==='tubaraoCinzas');
    var tx,ty,sp=c.sp,accel=2.7;
    function aggroRadius(cc){
      var r=daylight<0.4?395:335;
      if(cc.type==='tubarao'&&(inv.titanio+inv.cobre+inv.prata+inv.ouro)>=6)r+=95;
      if(cc.type==='serpente')r=equip.lanterna?440:265;
      return r;
    }
    if(aggressive){
      accel=1.05; /* peso: vira devagar, nada com presenca */
      var distHome=Math.hypot(P.x-c.hx,P.y-c.hy);
      if(bait&&Math.hypot(bait.x-c.x,bait.y-c.y)<780){
        tx=bait.x;ty=bait.y;sp=c.sp*1.5;
        if(Math.hypot(bait.x-c.x,bait.y-c.y)<58){
          bait=null;toast('O predador mordeu a isca! Aproveite pra fugir','gold');sfx.catchFish();
        }
      }else if(c.fleeT>0){tx=c.x-dx*1.6;ty=c.y-dy*1.6;sp=c.sp*1.85}
      else if(!droneMode&&dist<aggroRadius(c)&&distHome<680&&depthOf(P.y)>40){
        tx=P.x;ty=P.y;sp=c.sp*(dist<160?1.5:1.14)*(daylight<0.4?1.16:1);
      }else{
        /* patrulha solitaria do territorio */
        tx=c.hx+Math.sin(time*.1+c.ph)*c.group.range;
        ty=c.hy+Math.cos(time*.16+c.ph*1.4)*86;
        sp=c.sp*0.62;
      }
    }else{
      /* cardume/trio: o grupo patrulha junto, cada um no seu lugar da formacao */
      var g=c.group;
      var gcx=g.hx+Math.sin(time*.075+g.ph)*g.range;
      var gcy=g.hy+Math.cos(time*.11+g.ph*1.7)*72;
      g.dir=Math.cos(time*.075+g.ph)>=0?1:-1;
      var fleeR=c.type==='peixeLanterna'?168:(c.type==='arraia'?128:142);
      var fugindo=!inSub&&dist<fleeR;
      var spread=fugindo?1.9:1;
      tx=gcx+c.slotX*g.dir*spread+Math.sin(time*1.7+c.ph)*10;
      ty=gcy+c.slotY*spread+Math.cos(time*1.35+c.ph*1.3)*12;
      if(fugindo){
        tx+= (c.x-P.x)*1.5;ty+=(c.y-P.y)*1.5-26;
        sp=c.sp*2.35;accel=4.4;
      }
    }
    var ddx=tx-c.x,ddy=ty-c.y,dl=Math.hypot(ddx,ddy)||1;
    var kk=1-Math.exp(-dt*accel);
    c.vx+=(ddx/dl*sp-c.vx)*kk;
    c.vy+=(ddy/dl*sp-c.vy)*kk;
    c.x+=c.vx*dt;c.y+=c.vy*dt;
    c.x=clamp(c.x,60,W-60);
    c.y=clamp(c.y,150,floorY(c.x)-46);
    if(aggressive)collide(c,44);
    if(Math.abs(c.vx)>9)c.dir=c.vx>0?1:-1;
    var cspd=Math.hypot(c.vx,c.vy);
    c.swimPh+=dt*(2.1+cspd*0.05)*(aggressive?0.72:1);
    var rotT=clamp(Math.atan2(c.vy,Math.abs(c.vx)+56),-0.58,0.58);
    c.rot+=(rotT-c.rot)*(1-Math.exp(-dt*(aggressive?2.2:4.5)));
    if(aggressive&&!droneMode&&dist<175&&c.biteCd<=0&&c.fleeT<=0&&!bait){
      c.windup=(c.windup||0)+dt;
    }else if(dist>230)c.windup=0;
    if(aggressive&&!droneMode&&dist<64&&c.biteCd<=0&&c.fleeT<=0&&(c.windup||0)>0.42){
      c.biteCd=2.3;c.fleeT=0.95;c.windup=0; /* morde e recua, como um predador de verdade */
      if(inSub){
        shake=Math.max(shake,6);sfx.hurt();
        subEnergy=Math.max(0,subEnergy-7);
        toast('O predador bateu no mini-sub! Energia −7','bad');
        burst(P.x,P.y,'#fda4af',14);
      }else{
        hurt(c.type==='serpente'?16:11,c.x,c.y,
          c.type==='serpente'?'A serpente do abismo mordeu você!':
          c.type==='tubaraoCinzas'?'O tubarão de cinzas mordeu você!':'O tubarão de recife mordeu você!');
      }
    }
  });
  /* separacao suave dentro do cardume */
  for(var a=0;a<critters.length;a++){
    var ca=critters[a];
    if(!ca.group||ca.respawnT>0||ca.type==='tubarao'||ca.type==='serpente'||ca.type==='tubaraoCinzas')continue;
    for(var b=a+1;b<critters.length;b++){
      var cb=critters[b];
      if(cb.group!==ca.group||cb.respawnT>0)continue;
      var sx=cb.x-ca.x,sy=cb.y-ca.y,sd=Math.hypot(sx,sy);
      if(sd>0.01&&sd<66){
        var push=(66-sd)*dt*2.4;
        ca.x-=sx/sd*push;ca.y-=sy/sd*push;
        cb.x+=sx/sd*push;cb.y+=sy/sd*push;
      }
    }
  }
  decor.forEach(function(d){if(d.type==='anemona'&&Math.hypot(d.x-eyeX,d.y-eyeY)<300)discover('anemona')});

  bubbles=bubbles.filter(function(bb){
    bb.life-=dt;
    if(bb.kind==='ring'){bb.r+=dt*150;bb.x+=bb.vx*dt;bb.y+=bb.vy*dt}
    else if(bb.kind==='streak'){bb.x+=bb.vx*dt;bb.y+=bb.vy*dt;bb.vx*=Math.pow(0.02,dt);bb.vy*=Math.pow(0.02,dt)}
    else{
      bb.ph=(bb.ph||0)+dt*5;
      bb.x+=(bb.vx+Math.sin(bb.ph)*16+currentAt(bb.x)*20)*dt;
      bb.y+=bb.vy*dt;
      bb.vy-=44*dt;bb.vx*=Math.pow(0.35,dt);
      bb.r+=dt*0.85;
    }
    return bb.life>0&&bb.y>34;
  });
  particles.forEach(function(pt){
    pt.y+=Math.sin(time+pt.ph)*4*dt;
    pt.x+=(Math.cos(time*.7+pt.ph)*5+currentAt(pt.x)*17)*dt;
    if(pt.x<0)pt.x+=W;if(pt.x>W)pt.x-=W;
  });

  /* camera suave com olhar a frente do movimento */
  var camTx,camTy;
  if(droneMode&&drone){camTx=drone.x+drone.vx*0.32-VW/2;camTy=drone.y+drone.vy*0.32-VH/2}
  else{camTx=P.x+clamp(P.vx*0.34,-190,190)-VW/2;camTy=P.y+clamp(P.vy*0.3,-150,150)-VH/2;
    /* perto do fundo, o chao fica no terco inferior (nao metade da tela) */
    var fy=floorY(P.x),prox=smooth(VH*0.95,VH*0.42,fy-P.y);
    if(prox>0)camTy=camTy*(1-prox)+(fy-VH*0.74)*prox;}
  var ck=1-Math.exp(-dt*3.1);
  cam.x+=(camTx-cam.x)*ck;
  cam.y+=(camTy-cam.y)*ck;
  cam.x=clamp(cam.x,0,Math.max(0,W-VW));
  cam.y=clamp(cam.y,-170,Math.max(0,H-VH+200)); /* sobe acima da superficie: boias solares inteiras no quadro */

  tickExploration(dt,depth);
  updateHUD(droneMode&&drone?depthOf(drone.y):depth,frag,door);
}
function setBar(bar,num,row,val){
  $(bar).style.width=clamp(val,0,100)+'%';
  if(num)$(num).textContent=Math.ceil(val);
  $(row).classList.toggle('low',val<26);
}
function updateHUD(depth,frag,door){
  setBar('barO2',null,'rowO2',P.o2/P.o2max*100);
  setBar('barVida','numVida','rowVida',P.vida);
  setBar('barFome','numFome','rowFome',P.fome);
  setBar('barSede','numSede','rowSede',P.sede);
  var rowE=$('rowEnergia');
  if(base){
    rowE.classList.remove('hidden');
    var g=powerGenRaw(),u=powerUse();
    $('barEnergia').style.width=clamp(u?g/Math.max(u,1)*100:100,0,100)+'%';
    $('numEnergia').textContent=g+'/'+u;
    rowE.classList.toggle('low',g<u&&baseBattery<30);
  }else rowE.classList.add('hidden');
  $('depth').innerHTML=depth+'<small> m</small>';
  var eyeX=droneMode&&drone?drone.x:P.x;
  $('zone').textContent=interiorMode?'Interior da Base':zoneOf(eyeX,depth);
  $('clock').innerHTML=daylight>0.72?''+icon('sun')+' Dia':(daylight>0.4?''+icon('sunset')+' Entardecer':''+icon('moon')+' Noite');
  /* linha de status: mochila, ferramentas, buff, limite de pressao */
  var st=[];
  if(buff.t>0)st.push(''+icon('meal')+' '+buff.nome+' '+Math.ceil(buff.t)+' s');
  if(base&&(baseBattery<batteryCap()*0.7||powerGenRaw()<powerUse()))
    st.push(''+icon('battery')+' bateria '+Math.round(baseBattery)+'/'+batteryCap()+
      ' · '+solarCount()+' boia(s) solar(es)');
  if(base&&modulesOff().length)st.push(icon('warn')+' '+powerAdvice());
  if(equip.cortador&&cutterBatt<25)st.push(''+icon('bolt')+' cortador '+Math.round(cutterBatt)+'%');
  $('hintKeys').style.display=(questIdx<=1&&!settings.tutorialDone&&!interiorMode&&!buildUI.active)?'':'none';
  $('depthSide').style.display=interiorMode?'none':'';
  $('btnDash').style.display=interiorMode?'none':'';
  $('hud').classList.toggle('interior',interiorMode);
  if(refineOut)st.push(''+icon('check')+' '+ITEMS[refineOut.id].nome+' pronto no refinador — colete!');
  else if(refineJob)st.push(modulePowered('refinador')?
    ''+icon('flame')+' fundindo '+ITEMS[refineJob.id].nome+' '+Math.ceil(refineJob.t)+' s':
    ''+icon('pause')+' refinador pausado sem energia ('+Math.ceil(refineJob.t)+' s guardados)');
  if(craftQueue.length)st.push(''+icon('hourglass')+' fabricando '+craftQueue[0].r.nome+' '+Math.ceil(craftQueue[0].t)+' s'+
    (craftQueue.length>1?' (+'+(craftQueue.length-1)+' na fila)':''));
  $('statusLine').innerHTML=st.join(' · ');
  /* receita fixada: o que falta e onde achar */
  var tr=$('tracked');
  if(trackedRecipe){
    var rr2=null;RECIPES.forEach(function(x){if(x.id===trackedRecipe)rr2=x});
    if(rr2){
      var faltam=Object.keys(rr2.custo).filter(function(k){return avail(k)<rr2.custo[k]});
      var usaArmario=stockShared()&&Object.keys(rr2.custo).some(function(k){
        return (storage[k]||0)>0&&(inv[k]||0)<rr2.custo[k]});
      tr.classList.remove('hidden');
      tr.innerHTML=faltam.length?
        ''+icon('pushpin')+' '+rr2.nome+': falta '+faltam.map(function(k){
          return ITEMS[k].nome+' '+(rr2.custo[k]-avail(k))+
            (stockShared()?' (tem '+availText(k,rr2.custo[k])+')':'')}).join(', ')+
          ' — '+(ITEM_SOURCE[faltam[0]]||'explore o mar'):
        ''+icon('pushpin')+' '+rr2.nome+': ingredientes prontos'+
          (usaArmario?' (mochila + armário)':'')+'! Vá a um fabricador'+(usaArmario?' na base':'')+'.';
    }
  }else tr.classList.add('hidden');
  if(typeof updateTutorial==='function')updateTutorial();
  $('depthDot').style.top=(2+depth/300*96)+'%';
  var plim=inSub?(equip.casco?320:235):(equip.traje?305:185);
  $('tickLimit').style.top=clamp(2+plim/300*96,2,98)+'%';
  $('tickLimitTxt').textContent='limite '+plim+' m';
  $('tickLimit').style.background=depth>plim-30?'rgba(244,63,94,.95)':'rgba(253,224,71,.85)';
  $('btnBuild').classList.toggle('hidden',
    !(equip.construtora&&base&&(interiorMode||baseArea())));
  $('btnBuild').innerHTML=buildUI.active?''+icon('hammer')+' Construindo… (B sai)':''+icon('hammer')+' Construir';
  $('vignette').style.opacity=hurtFlash*0.95;
  /* prompt + rotulo do botao de acao */
  var pr=$('prompt'),label='PEGAR',html='';
  var tv=nearestFreeThermalVent();
  var mr=nearestModuleReady();
  if(buildUI.active){
    label='CONSTRUIR';
    var bv=buildValidity();
    html=''+icon('hammer')+' <b>Modo Construção</b> — perigo pausado<span class="sub">'+
      (buildUI.sel?bv.reason:'escolha uma peça na barra de baixo')+'</span>';
  }else if(interiorMode){
    var st2=nearestStation();
    if(st2&&st2.id==='escotilha'){label='SAIR';html='PEGAR · <b>Escotilha — sair da base</b>'}
    else if(st2){label='USAR';html='PEGAR · <b>'+st2.nome+'</b><span class="sub">abre o painel da base</span>'}
    else{label='ANDAR';html='<b>Interior da base</b><span class="sub">ande até uma máquina · '+icon('bolt')+' '+powerSummary()+
      (powerAdvice()?' · '+powerAdvice():'')+'</span>'}
  }else if(buildMode){
    label='CONSTRUIR';
    html=baseSpotValid()?'Confirmar o habitat aqui<span class="sub">os módulos se alinham ao lado · PEGAR/E confirma · DASH ou Esc cancela</span>':
      'Lugar inválido<span class="sub">procure o platô plano do recife, longe da cápsula e dos destroços</span>';
  }else if(droneMode){
    label='RECOLHER';
    html='<b>Drone Câmera</b><span class="sub">bateria '+Math.ceil(droneBattery)+'% · PEGAR/V recolhe</span>';
  }else if(inSub){
    label='SAIR';
    html='<b>Mini-Submersível</b><span class="sub">energia '+Math.round(subEnergy)+'% · DASH impulsiona · PEGAR sai</span>';
  }else if(sub&&equip.submersivel&&Math.hypot(sub.x-P.x,sub.y-P.y)<175){
    label='PILOTAR';
    html='PEGAR · <b>Pilotar o Mini-Submersível</b><span class="sub">energia '+Math.round(subEnergy)+'%</span>';
  }else if(tv&&inv.geradorTermalItem>0&&Math.hypot(tv.x-P.x,tv.y-70-P.y)<190){
    label='INSTALAR';
    html='PEGAR · <b>Instalar Gerador Termal na fonte</b><span class="sub">+60 dia e noite · você já tem '+thermalCount()+' — somam</span>';
  }else if(collectFirst(nearestTarget())){
    var tc=nearestTarget();
    if(tc.kind==='node'){
      label='COLETAR';
      var toolNome2={mao:'com a mão',faca:'com a faca',cortador:'com o cortador'}[harvestTool(tc.o)];
      html='PEGAR/E pra coletar '+toolNome2+' · <b>'+tc.label+'</b>'+
        '<span class="sub">depósito '+tc.o.charges+'/'+tc.o.maxCharges+' cargas · mochila '+invWeight()+'/'+capacity()+'</span>';
    }else html='PEGAR · <b>'+tc.label+'</b>';
  }else if(nearestWreck()&&!inSub&&!droneMode&&nearBlackBox(nearestWreck())&&
      !(frag&&frag.pickup)&&!scanBeatsBlackBox(nearestWreck())){
    var bw=nearestWreck().w;
    label=(bw.caixaDone&&bw.cofreDone)?'PEGAR':'ABRIR';
    html=(bw.caixaDone&&bw.cofreDone)?
      'Caixa-preta do <b>'+bw.nome+'</b> já aberta<span class="sub">conteúdo registrado no catálogo</span>':
      'PEGAR/E · <b>Caixa-preta do '+bw.nome+'</b><span class="sub">'+
      (!bw.caixaDone?'abre os dados da nave':'compartimento selado — precisa do cortador')+'</span>';
  }else if(base&&(nearHabitat()||nearRoomEntry())&&!inSub&&!droneMode){
    label='ENTRAR';
    html='PEGAR · <b>Entrar na base</b><span class="sub">máquinas dentro · '+icon('hammer')+' Construir (B) posiciona tudo do seu jeito</span>';
  }else if(mr){
    label='COLETAR';html='PEGAR · <b>'+mr.label+'</b>';
  }else if(door){
    if(equip.cortador){label='CORTAR';html='PEGAR/E pra cortar · <b>'+door.nome+'</b>'}
    else{label='SELADO';html='<b>'+door.nome+'</b><span class="sub">precisa do Cortador de Plasma</span>'}
  }else if(frag){
    if(frag.pickup){label='PEGAR';html='PEGAR · <b>'+frag.nome+'</b>'}
    else if(equip.scanner){label='ESCANEAR';html='PEGAR/E pra escanear · <b>'+frag.nome+'</b>'}
    else{label='???';html='<b>'+frag.nome+'</b><span class="sub">precisa do scanner dos destroços</span>'}
  }else{
    var t=nearestTarget();
    var nearMarker=markers.some(function(m){return Math.hypot(m.x-P.x,m.y-P.y)<110});
    if(t&&t.kind==='node'){
      label='COLETAR';
      var toolNome={mao:'com a mão',faca:'com a faca',cortador:'com o cortador'}[harvestTool(t.o)];
      html='PEGAR/E pra coletar '+toolNome+' · <b>'+t.label+'</b>'+
        '<span class="sub">depósito '+t.o.charges+'/'+t.o.maxCharges+' cargas · mochila '+invWeight()+'/'+capacity()+'</span>';
    }
    else if(t)html='PEGAR · <b>'+t.label+'</b>';
    else if(nearMarker){label='RECOLHER';html='PEGAR · <b>Recolher marcador</b>'}
    else if(nearestWreck()&&!inSub&&!droneMode){
      var nw2=nearestWreck();label='PEGAR';
      html='<b>'+nw2.w.nome+'</b><span class="sub">procure a caixa-preta piscando em vermelho nos detritos</span>';
    }
    else if(nearestApproachNode()){
      var an=nearestApproachNode();
      html='Aproxime-se: <b>'+ITEMS[an.item].nome+'</b> a '+Math.round(Math.hypot(an.x-P.x,an.y-P.y)/10)+' m'+
        '<span class="sub">chegue perto até o botão virar COLETAR e aperte PEGAR/E</span>';
    }
    else if(baseArea())html='<b>Sua base</b><span class="sub">'+icon('bolt')+' '+powerSummary()+
      ' · '+icon('brick')+' integridade '+baseIntegrity()+
      (equip.solar?' · '+icon('hammer')+' Construir (B) pra expandir':' · sem energia — construa a Boia Solar no '+icon('hammer')+' Construir (B)')+
      (powerAdvice()?' · '+powerAdvice():'')+'</span>';
    else if(nearPod())html='<b>Cápsula</b><span class="sub">fabricador e oxigênio aqui</span>';
  }
  if(html){pr.innerHTML=html;pr.classList.remove('hidden')}else pr.classList.add('hidden');
  btnCollect.innerHTML=label;
  var sw=$('scanWrap');
  if(scanTarget&&scanProgress>0){
    sw.classList.remove('hidden');
    $('scanTitle').textContent='ESCANEANDO · '+scanTarget.nome.replace('Fragmento: ','').toUpperCase();
    $('scanFill').style.width=(scanProgress*100)+'%';
  }else if(doorTarget&&doorProgress>0){
    sw.classList.remove('hidden');
    $('scanTitle').textContent='CORTANDO · '+doorTarget.nome.toUpperCase();
    $('scanFill').style.width=(doorProgress*100)+'%';
  }else if(harvest){
    sw.classList.remove('hidden');
    $('scanTitle').textContent='COLETANDO · '+ITEMS[harvest.node.item].nome.toUpperCase()+
      ' ('+({mao:'mão',faca:'faca',cortador:'cortador'}[harvest.tool])+')';
    $('scanFill').style.width=(harvest.t/harvest.total*100)+'%';
  }else sw.classList.add('hidden');
  $('btnDash').classList.toggle('cooling',(equip.pesPato||inSub)&&P.dashCd>0);
  $('btnDash').innerHTML=inSub?(P.dashCd>0?'IMPULSO '+P.dashCd.toFixed(1):'IMPULSO'):
    !equip.pesPato?'DASH '+icon('lock')+'':(P.dashCd>0?'DASH '+P.dashCd.toFixed(1):'DASH');
  $('btnSonar').textContent=sonarCd>0?'Sonar '+Math.ceil(sonarCd):'Sonar';
  /* marcadores de borda: base, alvo do sonar e marcador mais proximo */
  function edgeMarker(el,x,y,text){
    var sx=x-cam.x,sy=y-cam.y;
    if(sx<-40||sx>VW+40||sy<-40||sy>VH+40){
      el.innerHTML=text;
      el.classList.remove('hidden');
      var half=Math.min(VW/2-6,(el.offsetWidth||160)/2+6);
      var mx=clamp(sx,half,VW-half);
      var topClear=mx<250?205:150; /* nao cobre status (esq.) nem menu (dir.) */
      var my=clamp(sy,topClear,VH-198); /* acima dos botoes de acao */
      el.innerHTML=(sx<mx-4?'◀ ':'')+text+(sx>mx+4?' ▶':'');
      el.style.left=mx+'px';el.style.top=my+'px';
    }else el.classList.add('hidden');
  }
  if(base&&equip.farol)
    edgeMarker($('baseMarker'),base.x,floorY(base.x)-110,
      ''+icon('home')+' Base · '+Math.round(Math.hypot(base.x-P.x,floorY(base.x)-P.y)/10)+' m');
  else $('baseMarker').classList.add('hidden');
  if(sonarTarget&&sonarT>0)
    edgeMarker($('sonarMarker'),sonarTarget.x,sonarTarget.y,
      ''+icon('radar')+' '+sonarTarget.nome.replace('Fragmento: ','')+' · '+
      Math.round(Math.hypot(sonarTarget.x-P.x,sonarTarget.y-P.y)/10)+' m');
  else $('sonarMarker').classList.add('hidden');
  $('markerEdge').classList.add('hidden');
  var sg=activeSignal();
  if(sg&&!interiorMode)
    edgeMarker($('signalMarker'),sg.x,floorY(sg.x)-140,
      ''+icon('radar')+' Sinal: '+sg.nome+' · '+Math.round(Math.hypot(sg.x-P.x,floorY(sg.x)-140-P.y)/10)+' m');
  else $('signalMarker').classList.add('hidden');
  if(predWarnTarget&&!interiorMode)
    edgeMarker($('predMarker'),predWarnTarget.x,predWarnTarget.y,
      ''+icon('warn')+' '+({tubarao:'Tubarão',serpente:'Serpente',tubaraoCinzas:'Tubarão de Cinzas'}[predWarnTarget.type]||'Predador')+
      ' · '+Math.round(Math.hypot(predWarnTarget.x-P.x,predWarnTarget.y-P.y)/10)+' m');
  else $('predMarker').classList.add('hidden');
  /* beacons do jogador: um marcador de borda por beacon ligado */
  var bc=$('beaconMarkers');
  var sig=markers.map(function(m){return (m.nome||'')+(m.on?'1':'0')}).join('|');
  if(bc.getAttribute('data-sig')!==sig){
    bc.setAttribute('data-sig',sig);bc.innerHTML='';
    markers.forEach(function(m,i){
      var d=document.createElement('div');
      d.className='edgeTag';d.id='beaconTag'+i;
      d.style.border='1px solid '+(m.cor||'#fdba74');d.style.color=m.cor||'#fdba74';
      bc.appendChild(d);
    });
  }
  markers.forEach(function(m,i){
    var el=$('beaconTag'+i);if(!el)return;
    if(m.on&&!interiorMode)
      edgeMarker(el,m.x,m.y-60,''+icon('pin')+' '+(m.nome||'Marco')+' · '+
        Math.round(Math.hypot(m.x-P.x,m.y-P.y)/10)+' m');
    else el.classList.add('hidden');
  });
}
