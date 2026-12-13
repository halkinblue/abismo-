
/* ================= desenho ================= */
function grad(x0,y0,x1,y1,stops){
  var g=ctx.createLinearGradient(x0,y0,x1,y1);
  stops.forEach(function(s){g.addColorStop(s[0],s[1])});return g;
}
function lerpC(c1,c2,t){
  return 'rgb('+Math.round(c1[0]+(c2[0]-c1[0])*t)+','+Math.round(c1[1]+(c2[1]-c1[1])*t)+
    ','+Math.round(c1[2]+(c2[2]-c1[2])*t)+')';
}
function hash(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)}
function drawSpriteBottom(img,x,yBottom,w,flip,rot,alpha){
  if(!img||!(img.naturalWidth||img.width))return;
  var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,h=w*ih/iw;
  ctx.save();ctx.translate(x,yBottom-h/2);
  if(rot)ctx.rotate(rot);
  if(flip)ctx.scale(-1,1);
  if(alpha!==undefined)ctx.globalAlpha=alpha;
  ctx.drawImage(img,-w/2,-h/2,w,h);
  ctx.restore();
}
function drawBackgroundLayer(img,alpha,par,scale,dy){
  if(alpha<=0.01)return;
  var fimg=featheredBg(img);if(!fimg)return;
  var bh=Math.max(VH*1.24,680)*(scale||1),bw=bh*fimg.width/fimg.height;
  var step=bw*0.84;
  var off=-(((cam.x*(par||0.14))%step)+step)%step;
  var by=VH-bh+VH*0.16-clamp(cam.y*0.035,0,VH*0.14)+(dy||0);
  ctx.save();ctx.globalAlpha=alpha;
  for(var x=off-step;x<VW+step;x+=step)ctx.drawImage(fimg,x,by,bw,bh);
  ctx.restore();
}
/* camada intermediaria: silhuetas do bioma em parallax ~0.35 */
function drawMidLayer(cx,depth){
  var par=0.35,seg=430;
  var i0=Math.floor((cam.x*par)/seg)-1,i1=i0+Math.ceil(VW/seg)+3;
  var cor=depth<50?'#1a6a8a':(depth<130?'#0d3350':'#081c36');
  if(cx>12400&&cx<15200)cor='#2a1a20';
  else if(cx>15200&&cx<17200)cor='#0c3527';
  var baseY=VH*1.03-clamp((floorY(cx)-cam.y-VH)*0.16,-40,150);
  for(var i=i0;i<=i1;i++){
    var h1=hash(i*3.7),h2=hash(i*9.1);
    if(h1<0.22)continue;
    var sx=i*seg-cam.x*par+h2*190;
    var wx=cx+(sx-VW/2)*1.7;
    var spr,w;
    if(wx>12400&&wx<15200){spr=h2<0.6?SPR.chamineTermal:SPR.rocha;w=210+h1*200}
    else if(wx>15200&&wx<17200){spr=SPR.kelp;w=96+h1*70}
    else if(wx>5450&&wx<7100){spr=h2<0.5?SPR.estalactite:SPR.rocha;w=260+h1*220}
    else if(wx>18800){spr=h2<0.5?SPR.gramaMarinha:SPR.rocha;w=170+h1*160}
    else{spr=[SPR.rocha,SPR.kelp,SPR.coralCerebro,SPR.clusterAnemona][Math.floor(h2*4)];w=210+h1*230}
    var img=silhouette(spr,cor);
    if(!img||!(img.width))continue;
    var ih=w*(img.height/img.width);
    ctx.save();ctx.globalAlpha=0.22;
    if(spr===SPR.estalactite&&wx>5450&&wx<7100&&h2<0.5)
      ctx.drawImage(img,sx-w/2,-ih*0.34,w,ih);
    else ctx.drawImage(img,sx-w/2,baseY-ih,w,ih);
    ctx.restore();
  }
}
/* primeiro plano ocasional desfocado, passando na frente nos cantos */
function drawForegroundDecor(){
  if(qualityLeve)return;
  fgDecor.forEach(function(f){
    if(f.x<cam.x-420||f.x>cam.x+VW+420)return;
    var fy=floorY(f.x);
    if(fy<cam.y-80||fy>cam.y+VH+320)return;
    var w=(DECOR_W[f.type]||120)*f.s;
    var img=silhouette(SPR[f.type],'#06283f');
    if(!img||!img.width)return;
    var ih=w*img.height/img.width;
    ctx.save();ctx.globalAlpha=0.5;
    if(f.flip){ctx.translate(f.x,0);ctx.scale(-1,1);ctx.translate(-f.x,0)}
    ctx.drawImage(img,f.x-w/2,fy+36-ih,w,ih);
    ctx.restore();
  });
}
function drawInterior(){
  ctx.fillStyle='#04182c';ctx.fillRect(0,0,VW,VH);
  var img=SPR.interior;
  var g=interiorGeom();
  var rx=g.rx,totalW=g.totalW,rh=g.rh,floorScreenY=g.floorY;
  interiorView={rx:rx,totalW:totalW,floorY:floorScreenY,rh:rh};
  /* fundo panoramico amplo repetido espelhado: a sala cresce com as salas
     construidas e a camera acompanha o mergulhador andando */
  if(img.complete&&img.naturalWidth){
    var tileW=rh*img.naturalWidth/img.naturalHeight;
    var ti0=Math.floor(-rx/tileW)-1,ti1=Math.ceil((VW-rx)/tileW)+1;
    for(var ti=ti0;ti<=ti1;ti++){
      var tx=rx+ti*tileW;
      if(((ti%2)+2)%2===1){
        ctx.save();ctx.translate(tx+tileW,0);ctx.scale(-1,1);
        ctx.drawImage(img,0,0,tileW,rh);ctx.restore();
      }else ctx.drawImage(img,tx,0,tileW,rh);
    }
    /* veu leve pra parede pintada nao competir com as maquinas de verdade;
       no uso normal a sala aparece como sala, sem painel por cima */
    ctx.fillStyle=(buildUI.active&&buildUI.ctx==='int')?
      'rgba(3,20,38,.34)':'rgba(3,20,38,.16)';
    ctx.fillRect(0,0,VW,rh*0.80);
    var fg=grad(0,rh*0.72,0,rh,[[0,'rgba(3,20,38,0)'],[1,'rgba(2,14,28,.42)']]);
    ctx.fillStyle=fg;ctx.fillRect(0,rh*0.72,VW,rh*0.28);
  }
  var bayTop=floorScreenY-Math.min(rh*0.485,420*g.u+110);
  var bayW=g.slotW-26*g.u;
  /* Marcacao de "aqui cabe uma maquina" (zona, baia, texto) so aparece no
     modo construcao/organizar, quando o jogador esta posicionando. No uso
     normal, espaco vazio e so uma placa discreta integrada ao piso e a
     maquina instalada assenta no chao sem fundo colorido atras. */
  var buildingInt=buildUI.active&&buildUI.ctx==='int';
  var zoneSpans=buildingInt?INT_ZONES.slice():[];
  if(buildingInt&&g.total>12)zoneSpans.push({nome:''+icon('home')+' Expansão',de:12,ate:g.total-1,cor:'#5eead4'});
  zoneSpans.forEach(function(z){
    var zx0=rx+g.margin+z.de*g.slotW,zx1=rx+g.margin+(Math.min(z.ate,g.total-1)+1)*g.slotW;
    if(zx1<-40||zx0>VW+40)return;
    var zcx=(zx0+zx1)/2;
    ctx.strokeStyle=z.cor;ctx.globalAlpha=0.5;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(zx0+10,bayTop-16*g.u);ctx.lineTo(zx1-10,bayTop-16*g.u);ctx.stroke();
    ctx.globalAlpha=1;
    labelPill(zcx,bayTop-46*g.u,z.nome,z.cor);
  });
  /* janelas redondas construidas na parede, acima das baias */
  var janelas=structPieces.filter(function(pp){return pp.kind==='janela'}).length;
  for(var ji=0;ji<janelas;ji++){
    var jx=rx+g.margin+(ji*3+1.5)*g.slotW,jy=rh*0.17;
    if(jx<-90||jx>VW+90)continue;
    var jr=44*g.u+14;
    var jg=ctx.createRadialGradient(jx,jy,4,jx,jy,jr+12);
    jg.addColorStop(0,'rgba(186,230,253,.85)');
    jg.addColorStop(0.55,'rgba(56,150,200,.55)');
    jg.addColorStop(1,'rgba(10,60,100,.25)');
    ctx.fillStyle=jg;ctx.beginPath();ctx.arc(jx,jy,jr,0,6.29);ctx.fill();
    ctx.strokeStyle='#2c6e8f';ctx.lineWidth=8;
    ctx.beginPath();ctx.arc(jx,jy,jr,0,6.29);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.5)';
    ctx.beginPath();ctx.ellipse(jx-jr*0.3,jy-jr*0.38,jr*0.26,jr*0.13,-0.6,0,6.29);ctx.fill();
  }
  /* baias: um espaco de chao por maquina, espacado, com placa de nome */
  for(var si=0;si<g.total;si++){
    var sx=rx+g.margin+(si+0.5)*g.slotW;
    if(sx<-g.slotW||sx>VW+g.slotW)continue;
    var zone=intZoneForSlot(si);
    var occId=Object.keys(intPos).filter(function(k){return equip[k]&&intPos[k]===si})[0];
    var isGhost=buildUI.active&&buildUI.ctx==='int'&&buildUI.ghostSlot===si&&
      buildUI.sel&&buildUI.mode!=='dismantlePick';
    var v=isGhost?buildValidity():null;
    if(buildingInt){
      /* modo construcao: baia holografica clara, com faixa da zona */
      var pg=grad(sx,bayTop,sx,floorScreenY+16,
        [[0,'rgba(13,47,71,.62)'],[0.55,'rgba(9,38,60,.66)'],[1,'rgba(6,28,46,.72)']]);
      ctx.fillStyle=pg;
      ctx.beginPath();ctx.roundRect(sx-bayW/2,bayTop,bayW,floorScreenY+16-bayTop,16);ctx.fill();
      ctx.strokeStyle=isGhost?(v.ok?(v.warn?'#fbbf24':'#4ade80'):'#f43f5e'):
        occId?'rgba(125,211,252,.55)':'rgba(125,211,252,.4)';
      ctx.lineWidth=isGhost?3.4:1.8;
      if(!occId&&!isGhost)ctx.setLineDash([8,7]);
      ctx.beginPath();ctx.roundRect(sx-bayW/2,bayTop,bayW,floorScreenY+16-bayTop,16);ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle=zone.cor;ctx.globalAlpha=occId?0.95:0.6;
      ctx.beginPath();ctx.roundRect(sx-bayW/2+10,bayTop+8,bayW-20,5,2.5);ctx.fill();
      ctx.globalAlpha=1;
    }
    /* placa de piso integrada ao chao da sala (perspectiva, parafusos nos
       cantos): e tudo que marca o espaco no uso normal */
    var plateTop=floorScreenY+3,plateBot=floorScreenY+30*g.u+6;
    var plateTW=bayW*0.37,plateBW=bayW*0.46;
    ctx.fillStyle=buildingInt?'rgba(125,211,252,.10)':'rgba(148,197,220,.07)';
    ctx.beginPath();
    ctx.moveTo(sx-plateTW,plateTop);ctx.lineTo(sx+plateTW,plateTop);
    ctx.lineTo(sx+plateBW,plateBot);ctx.lineTo(sx-plateBW,plateBot);
    ctx.closePath();ctx.fill();
    ctx.strokeStyle=isGhost?(v.ok?(v.warn?'#fbbf24':'#4ade80'):'#f43f5e'):
      buildingInt?'rgba(165,243,252,.5)':'rgba(186,230,253,.22)';
    ctx.lineWidth=isGhost?2.6:1.2;ctx.stroke();
    ctx.fillStyle=buildingInt?'rgba(186,230,253,.65)':'rgba(186,230,253,.32)';
    [[-plateTW+9,plateTop+5],[plateTW-9,plateTop+5],
     [-plateBW+11,plateBot-6],[plateBW-11,plateBot-6]].forEach(function(pt){
      ctx.beginPath();ctx.arc(sx+pt[0],pt[1],2.1,0,6.29);ctx.fill();
    });
    if(!occId&&!buildingInt){
      /* icone pequeno e apagado no piso: encaixe livre, sem texto nem fundo */
      ctx.strokeStyle='rgba(186,230,253,.30)';ctx.lineWidth=1.6;ctx.lineCap='round';
      var plusY=(plateTop+plateBot)/2,plusR=6*g.u+2;
      ctx.beginPath();
      ctx.moveTo(sx-plusR,plusY);ctx.lineTo(sx+plusR,plusY);
      ctx.moveTo(sx,plusY-plusR*0.55);ctx.lineTo(sx,plusY+plusR*0.55);
      ctx.stroke();ctx.lineCap='butt';
    }
    if(occId){
      var mimg=SPR[INT_SPR[occId]||occId]||SPR.fabricadorBase;
      var mw=Math.min(bayW*0.8,300*g.u+40);
      if(mimg&&mimg.naturalWidth){
        var mh=mw*mimg.naturalHeight/mimg.naturalWidth;
        var maxH=floorScreenY-bayTop-64*g.u;
        if(mh>maxH){mw*=maxH/mh;mh=maxH}
      }
      ctx.fillStyle='rgba(2,16,30,.45)';
      ctx.beginPath();ctx.ellipse(sx,floorScreenY+15,mw*0.4,8*g.u+2,0,0,6.29);ctx.fill();
      drawSpriteBottom(mimg,sx,floorScreenY+14,mw,false,0,1);
      /* placa com o nome logo acima da maquina (acompanha a altura dela),
         legivel sem virar painel; status urgente empilha acima do nome */
      var def=moduleDef(occId);
      var mhDraw=(mimg&&mimg.naturalWidth)?mw*mimg.naturalHeight/mimg.naturalWidth:180*g.u;
      var nameY=Math.max(8,floorScreenY+14-mhDraw-36);
      labelPill(sx,nameY,def?def.nome:occId,'#e0f2fe');
      var powered=MODULE_USE[occId]===undefined||modulePowered(occId);
      var statusY=Math.max(8,nameY-33);
      if(MODULE_USE[occId]&&!powered)
    labelPill(sx,statusY,' sem energia','#fda4af');
      else if(occId==='refinador'&&refineOut)
    labelPill(sx,statusY,' '+ITEMS[refineOut.id].nome+' pronto — colete!','#86efac');
      else if(occId==='refinador'&&refineJob)
        labelPill(sx,statusY,modulePowered('refinador')?
          ''+icon('flame')+' fundindo '+Math.ceil(refineJob.t)+' s':''+icon('pause')+' pausado sem energia','#fcd34d');
      else if(occId==='biorreator'&&bioFuel>0)
    labelPill(sx,statusY,' '+Math.ceil(bioFuel)+' s de combustível','#86efac');
    }else if(buildingInt){
      ctx.fillStyle='rgba(186,230,253,.78)';
      ctx.font='800 '+Math.max(11,13*g.u)+'px system-ui';ctx.textAlign='center';
      ctx.fillText('espaço '+(si+1)+' livre',sx,floorScreenY-14*g.u);
    }
    if(isGhost&&buildUI.sel.type==='int'){
      var gspr=SPR[INT_SPR[buildUI.sel.id]||buildUI.sel.id]||SPR.fabricadorBase;
      drawSpriteBottom(gspr,sx,floorScreenY+14,Math.min(bayW*0.8,300*g.u+40),false,0,0.55);
      labelPill(sx,bayTop-84*g.u,
        buildUI.sel.nome+(v.ok?(v.warn?' · pode, com aviso':' · ✓ pode instalar'):' · ✕ '+v.reason),
        v.ok?(v.warn?'#fbbf24':'#4ade80'):'#fda4af');
    }
  }
  /* escotilha na ponta esquerda + marcador da estacao perto */
  interiorStations().forEach(function(st){
    var sx2=rx+st.frac*totalW;
    if(sx2<-120||sx2>VW+120)return;
    if(st.id==='escotilha'){
      var ew=Math.min(g.margin*0.92,300*g.u+30);
      if(SPR.antepara&&SPR.antepara.naturalWidth){
        var eh=ew*SPR.antepara.naturalHeight/SPR.antepara.naturalWidth;
        var maxEh=floorScreenY-bayTop+30*g.u;
        if(eh>maxEh)ew*=maxEh/eh;
      }
      ctx.fillStyle='rgba(2,16,30,.45)';
      ctx.beginPath();ctx.ellipse(sx2,floorScreenY+15,ew*0.4,8*g.u+2,0,0,6.29);ctx.fill();
      drawSpriteBottom(SPR.antepara,sx2,floorScreenY+14,ew,false,0,1);
      labelPill(sx2,bayTop+18*g.u,'Escotilha · sair','#e0f2fe');
    }
    var near=Math.abs(interiorX-st.frac)<g.slotW/totalW*0.58;
    ctx.fillStyle=near?'rgba(94,234,212,.95)':'rgba(186,230,253,.7)';
    ctx.beginPath();ctx.arc(sx2,floorScreenY+15,near?6:4,0,6.29);ctx.fill();
    if(near&&st.id!=='escotilha')
      labelPill(sx2,floorScreenY-Math.min(rh*0.62,540*g.u+120),st.nome+' · PEGAR usa','#5eead4');
  });
  /* mergulhador em pe / andando, circulando livre na frente das baias */
  var dx=rx+interiorX*totalW;
  var dh=Math.min(rh*0.385,345*g.u+55);
  var walkFrame=DIVER.andar[Math.floor(interiorWalk)%8];
  var idleFrame=DIVER.emPe;
  var dwW=dh*(walkFrame.naturalWidth||400)/Math.max(1,(walkFrame.naturalHeight||560));
  var dwI=dh*(idleFrame.naturalWidth||178)/Math.max(1,(idleFrame.naturalHeight||478));
  var bobY=(1-interiorBlend)*Math.sin(time*1.6)*1.6;
  ctx.fillStyle='rgba(2,16,30,.42)';
  ctx.beginPath();ctx.ellipse(dx,floorScreenY+17,Math.max(dwW,dwI)*0.46,9,0,0,6.29);ctx.fill();
  ctx.save();ctx.translate(dx,floorScreenY+15-bobY);
  if(interiorFace<0)ctx.scale(-1,1);
  /* transicao suave parado <-> andando, pes assentados no chao */
  if(interiorBlend<0.98&&idleFrame.complete&&idleFrame.naturalWidth){
    ctx.globalAlpha=1-interiorBlend;
    ctx.drawImage(idleFrame,-dwI/2,-dh,dwI,dh);
  }
  if(interiorBlend>0.02&&walkFrame.complete&&walkFrame.naturalWidth){
    ctx.globalAlpha=interiorBlend;
    ctx.drawImage(walkFrame,-dwW/2,-dh,dwW,dh);
  }
  ctx.restore();ctx.globalAlpha=1;
  if(powerGenRaw()<=0&&baseBattery<=1&&!buildUI.active){
    ctx.fillStyle='rgba(1,5,18,.45)';ctx.fillRect(0,0,VW,VH);
  }
}
function draw(){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(interiorMode){drawInterior();return}
  var depth=depthOf(P.y);
  var cx=cam.x+VW/2;
  /* água + fundos das zonas em transição contínua */
  ctx.fillStyle=grad(0,0,0,VH,[[0,'#2b9ec4'],[0.45,'#0a4a75'],[1,'#03142e']]);
  ctx.fillRect(0,0,VW,VH);
  /* fundos pintados = camada distante: esmaecidos, com neblina, sem
     espelhar landmarks e com a faixa inferior dissolvida */
  var bgDim=clamp(1-depth/520,0.62,1)*(0.55+0.45*daylight);
  drawBackgroundLayer(SPR.recife,0.34*bgDim,0.05,1.4,-VH*0.1);
  drawBackgroundLayer(SPR.encosta,0.34*bgDim*smooth(2600,4600,cx),0.05,1.4,-VH*0.1);
  drawBackgroundLayer(SPR.abismo,0.34*bgDim*smooth(7600,9800,cx),0.05,1.4,-VH*0.1);
  drawBackgroundLayer(SPR.recife,0.92*bgDim);
  drawBackgroundLayer(SPR.anemonas,0.92*bgDim*Math.max(
    smooth(2400,3500,cx)*(1-smooth(4500,5600,cx)),
    smooth(17000,18300,cx)*(1-smooth(19000,20000,cx))));
  drawBackgroundLayer(SPR.encosta,0.92*bgDim*smooth(3600,5200,cx)*(1-smooth(15000,16600,cx)));
  drawBackgroundLayer(SPR.abismo,0.92*bgDim*smooth(7600,9800,cx)*(1-smooth(15000,16600,cx)));
  drawBackgroundLayer(SPR.termal,0.92*bgDim*smooth(11700,13100,cx)*(1-smooth(14900,16200,cx)));
  drawBackgroundLayer(SPR.algas,0.92*bgDim*smooth(14900,16300,cx)*(1-smooth(17100,18300,cx)));
  /* neblina da agua sobre o fundo distante + tom do bioma */
  var fogC=depth<50?'43,140,180':
    (cx>12400&&cx<15200?'58,34,36':
    (cx>15200&&cx<17200?'16,66,48':
    (cx>17200&&cx<19800?'52,44,78':'10,52,92')));
  ctx.fillStyle=grad(0,0,0,VH,[[0,'rgba('+fogC+',0.10)'],[0.62,'rgba('+fogC+',0.34)'],
    [1,'rgba('+fogC+',0.58)']]);
  ctx.fillRect(0,0,VW,VH);
  drawMidLayer(cx,depth);
  /* raios de sol nas aguas rasas (recife e leste), balancando devagar */
  var rayZone=Math.max(1-smooth(3000,5400,cx),smooth(14900,16300,cx));
  if(depth<80&&rayZone>0.02){
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=(1-depth/80)*0.09*rayZone*daylight;
    for(var r=0;r<6;r++){
      var rx=((r*370-cam.x*0.5+Math.sin(time*0.24+r*1.7)*36)%(VW+400)+(VW+400))%(VW+400)-200;
      ctx.fillStyle=grad(rx,0,rx+130,VH,[[0,'#e0f2fe'],[1,'transparent']]);
      ctx.beginPath();ctx.moveTo(rx,0);ctx.lineTo(rx+52,0);ctx.lineTo(rx+190,VH);ctx.lineTo(rx+40,VH);
      ctx.closePath();ctx.fill();
    }
    ctx.restore();
  }
  var shx=shake?rr(-shake,shake):0,shy=shake?rr(-shake,shake):0;
  ctx.save();ctx.translate(-cam.x+shx,-cam.y+shy);
  drawSurfaceAndPod();
  drawTerrain();
  drawCaveShadow();
  decor.forEach(function(d){if(d.row<0)drawDecor(d)});
  decor.forEach(function(d){if(d.row>=0)drawDecor(d)});
  vents.forEach(drawVent);
  wrecks.forEach(drawWreck);
  wrecks.forEach(drawBlackBox);
  doors.forEach(drawDoor);
  if(base){drawBase(base.x,false);drawSolarBuoys()}
  if(buildMode)drawBase(buildX(),true);
  markers.forEach(drawMarker);
  var sgDraw=activeSignal();
  if(sgDraw&&Math.abs(sgDraw.x-cam.x-VW/2)<VW){
    var sgy=floorY(sgDraw.x);
    var sgp=0.5+0.5*Math.sin(time*2.6);
    var sgg=grad(sgDraw.x,sgy-460,sgDraw.x,sgy,
      [[0,'transparent'],[1,'rgba(94,234,212,'+(0.13+0.12*sgp)+')']]);
    ctx.fillStyle=sgg;
    ctx.beginPath();ctx.moveTo(sgDraw.x-22,sgy);ctx.lineTo(sgDraw.x-6,sgy-460);
    ctx.lineTo(sgDraw.x+6,sgy-460);ctx.lineTo(sgDraw.x+22,sgy);ctx.closePath();ctx.fill();
    /* feixe de sinal diegetico, sem anel nem etiqueta: o marcador de
       borda do HUD ja nomeia o sinal com a distancia */
  }
  /* causticas dancando no chao raso */
  if(depth<60&&daylight>0.25){
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(var ci=0;ci<14;ci++){
      var cxx=cam.x+((ci*263+Math.sin(time*0.5+ci*2.1)*46)%(VW+260));
      var cyy=floorY(cxx)-6;
      if(cyy<cam.y-40||cyy>cam.y+VH+40)continue;
      ctx.globalAlpha=0.05+0.05*Math.abs(Math.sin(time*1.3+ci*1.9));
      ctx.fillStyle='#bae6fd';
      ctx.beginPath();ctx.ellipse(cxx,cyy,54+hash(ci*3)*46,9,0,0,6.29);ctx.fill();
    }
    ctx.restore();
  }
  nodes.forEach(drawNode);
  fragments.forEach(drawFragment);
  /* sombras suaves no chao: peixes e mergulhador assentados no cenario */
  critters.forEach(function(c){
    if(c.respawnT>0||c.x<cam.x-160||c.x>cam.x+VW+160)return;
    var fy2=floorY(c.x),hgt=fy2-c.y;
    if(hgt<30||hgt>430)return;
    ctx.fillStyle='rgba(2,16,30,'+(0.30*(1-hgt/430))+')';
    ctx.beginPath();ctx.ellipse(c.x,fy2+4,44*c.s*(1.15-hgt/900),8,0,0,6.29);ctx.fill();
  });
  if(!inSub&&!droneMode){
    var pfy=floorY(P.x),phgt=pfy-P.y;
    if(phgt>26&&phgt<460){
      ctx.fillStyle='rgba(2,16,30,'+(0.34*(1-phgt/460))+')';
      ctx.beginPath();ctx.ellipse(P.x,pfy+5,52*(1.15-phgt/950),9,0,0,6.29);ctx.fill();
    }
  }
  critters.forEach(drawCritter);
  if(bait)drawBait();
  if(sub&&equip.submersivel&&!inSub)drawSub(sub.x,sub.y,subFace,0,false);
  dashTrail.forEach(drawTrailGhost);
  if(inSub)drawSub(P.x,P.y,P.face,P.angle,true);
  else drawDiver();
  if(droneMode&&drone)drawDrone();
  drawForegroundDecor();
  drawForegroundFormations();
  turbines.forEach(function(turb){
    var tx=turb.x,ty=turb.y;
    if(tx>cam.x-200&&tx<cam.x+VW+200&&ty>cam.y-260&&ty<cam.y+VH+200){
      ctx.fillStyle='rgba(2,16,30,.4)';
      ctx.beginPath();ctx.ellipse(tx,floorY(tx)+8,86,13,0,0,6.29);ctx.fill();
      drawSpriteBottom(SPR.turbinaSpr,tx,floorY(tx)+10,196,false,0,1);
      /* fluxo de agua girando na helice */
      ctx.save();ctx.translate(tx+34,ty-58);ctx.rotate(time*3.2);
      ctx.strokeStyle='rgba(165,243,252,.5)';ctx.lineWidth=3;ctx.lineCap='round';
      for(var bl=0;bl<3;bl++){
        ctx.rotate(6.283/3);
        ctx.beginPath();ctx.arc(0,0,40,0.2,1.25);ctx.stroke();
      }
      ctx.restore();
      if(Math.hypot(P.x-tx,P.y-ty)<430)
    labelPill(tx,ty-168,'Turbina de Fluxo · +'+(equip.transmissor?28:15)+' ','#5eead4');
    }
  });
  sonarRings.forEach(function(r){
    ctx.save();ctx.globalAlpha=Math.max(0,r.life/2.6)*0.55;
    ctx.strokeStyle='#5eead4';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,6.29);ctx.stroke();
    ctx.globalAlpha*=0.5;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(r.x,r.y,r.r*0.82,0,6.29);ctx.stroke();
    ctx.restore();
  });
  particles.forEach(function(p){
    if(p.x<cam.x-30||p.x>cam.x+VW+30||p.y<cam.y-30||p.y>cam.y+VH+30)return;
    ctx.globalAlpha=0.22+0.3*Math.abs(Math.sin(time+p.ph));
    ctx.fillStyle=depth>130?'#67e8f9':'#ffffff';
    var cur=currentAt(p.x);
    if(Math.abs(cur)>0.38){ /* correnteza visivel: particulas direcionais */
      ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=1.6;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(p.x,p.y);
      ctx.lineTo(p.x-cur*26,p.y+Math.sin(time+p.ph)*3);ctx.stroke();
    }else{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.29);ctx.fill()}
  });
  ctx.globalAlpha=1;
  bubbles.forEach(function(b){
    if(b.kind==='ring'){
      ctx.globalAlpha=Math.min(0.6,b.life)*0.85;
      ctx.strokeStyle=b.cor;ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,6.29);ctx.stroke();
      return;
    }
    if(b.kind==='streak'){
      ctx.globalAlpha=Math.min(0.75,b.life*2.2);
      ctx.strokeStyle=b.cor;ctx.lineWidth=2.6;ctx.lineCap='round';
      var sl=Math.hypot(b.vx,b.vy)||1;
      ctx.beginPath();ctx.moveTo(b.x,b.y);
      ctx.lineTo(b.x+b.vx/sl*b.r*1.7,b.y+b.vy/sl*b.r*1.7);ctx.stroke();
      return;
    }
    if(b.kind==='foam'){
      ctx.globalAlpha=Math.min(0.8,b.life);
      ctx.fillStyle='rgba(240,249,255,.85)';
      ctx.beginPath();ctx.arc(b.x,b.y,b.r*0.72,0,6.29);ctx.fill();
      return;
    }
    ctx.globalAlpha=Math.min(0.85,b.life);
    ctx.strokeStyle=b.cor;ctx.lineWidth=1.4;
    ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,6.29);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.45)';
    ctx.beginPath();ctx.arc(b.x-b.r*.35,b.y-b.r*.35,b.r*.3,0,6.29);ctx.fill();
  });
  ctx.globalAlpha=1;
  ctx.restore();
  /* plancton em parallax: vida ambiente entre a camera e o cenario */
  var planktonN=qualityLeve?18:44;
  for(var pi2=0;pi2<planktonN;pi2++){
    var pxp=((hash(pi2*7.3)*VW-cam.x*0.22+Math.sin(time*0.4+pi2)*14)%VW+VW)%VW;
    var pyp=((hash(pi2*3.9)*VH-cam.y*0.18+time*(4+hash(pi2)*5))%VH+VH)%VH;
    ctx.globalAlpha=0.10+0.20*Math.abs(Math.sin(time*0.9+pi2*1.7));
    ctx.fillStyle=depth>130?'#a5f3fc':'#ffffff';
    ctx.beginPath();ctx.arc(pxp,pyp,0.9+hash(pi2*1.3)*1.7,0,6.29);ctx.fill();
  }
  ctx.globalAlpha=1;
  /* escuridão com a profundidade + luz do mergulhador */
  var dark=clamp((depth-45)/320,0,0.66);
  var nightDark=(1-daylight)*0.36*(1-clamp(depth/170,0,0.8));
  if(dark>0.02||nightDark>0.02){
    ctx.fillStyle='rgba(1,5,18,'+clamp(dark*0.82+nightDark,0,0.88)+')';ctx.fillRect(0,0,VW,VH);
  }
  var eye=(droneMode&&drone)?drone:P;
  var px=eye.x-cam.x,py=eye.y-cam.y;
  ctx.save();ctx.globalCompositeOperation='lighter';
  var R=droneMode?330:(inSub?430:(equip.lanterna?360:230));
  var g=ctx.createRadialGradient(px,py,10,px,py,R);
  g.addColorStop(0,'rgba(165,243,252,'+(0.05+dark*0.3)+')');
  g.addColorStop(1,'rgba(165,243,252,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,R,0,6.29);ctx.fill();
  /* feixe da lanterna na mão do mergulhador */
  var beamFace=droneMode&&drone?drone.face:P.face;
  var beamAng=droneMode&&drone?drone.rot:P.angle;
  var beamA=Math.atan2(Math.sin(beamAng),beamFace*Math.cos(beamAng));
  var beamOff=droneMode?64:(inSub?128:76);
  var hx=px+Math.cos(beamA)*beamOff-Math.sin(beamA)*10;
  var hy=py+Math.sin(beamA)*beamOff+Math.cos(beamA)*10;
  var len=droneMode?430:(inSub?560:(equip.lanterna?470:300));
  var spread=(equip.lanterna||inSub||droneMode)?0.4:0.3;
  var beamK=clamp(0.14+dark*1.5+nightDark*1.3,0.14,1);
  var lg=ctx.createRadialGradient(hx,hy,6,hx,hy,len);
  lg.addColorStop(0,'rgba(254,243,199,'+((0.16+dark*0.42)*beamK)+')');
  lg.addColorStop(1,'rgba(254,243,199,0)');
  ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(hx,hy);
  ctx.arc(hx,hy,len,beamA-spread,beamA+spread);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,251,220,'+((0.35+dark*0.5)*beamK)+')';
  ctx.beginPath();ctx.arc(hx,hy,5,0,6.29);ctx.fill();
  /* feixe do scanner */
  if(scanTarget&&scanProgress>0){
    var fx=scanTarget.x-cam.x,fy=scanTarget.y-cam.y;
    ctx.strokeStyle='rgba(94,234,212,.85)';ctx.lineWidth=2;
    for(var s=-1;s<=1;s++){
      ctx.beginPath();ctx.moveTo(px+P.face*62,py+6);
      ctx.lineTo(fx+Math.sin(time*13+s*2)*24,fy+s*20);ctx.stroke();
    }
    ctx.strokeStyle='rgba(94,234,212,.95)';ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(fx,fy,46,-Math.PI/2,-Math.PI/2+scanProgress*Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}
/* arco e tunel na frente do mergulhador: passar pelo vao e passar por
   tras do pilar, com a pedra ficando translucida pra nao esconder voce */
function drawForegroundFormations(){
  formations.forEach(function(f){
    if(f.kind==='saliencia')return;
    if(f.x+f.w/2<cam.x-60||f.x-f.w/2>cam.x+VW+60||
       f.yBottom<cam.y-80||f.yBottom-f.h>cam.y+VH+80)return;
    var spr=f.kind==='arco'?SPR.arcoPedra:SPR.tunelPedra;
    var eye=droneMode&&drone?drone:P;
    var inside=Math.abs(eye.x-f.x)<f.w*0.52&&eye.y>f.yBottom-f.h-40&&eye.y<f.yBottom+40;
    var alpha=inside?0.55:0.97;
    /* luz do outro lado atravessando o vao + caminho de areia clara */
    var openCY=f.kind==='arco'?f.yBottom-f.h*0.30:f.yBottom-f.h*0.50;
    var lg=ctx.createRadialGradient(f.x,openCY,10,f.x,openCY,f.w*0.34);
    lg.addColorStop(0,'rgba(186,230,253,.34)');
    lg.addColorStop(0.6,'rgba(125,211,252,.14)');
    lg.addColorStop(1,'rgba(125,211,252,0)');
    ctx.fillStyle=lg;
    ctx.beginPath();ctx.ellipse(f.x,openCY,f.w*0.30,f.h*0.34,0,0,6.29);ctx.fill();
    ctx.fillStyle='rgba(232,213,170,.30)';
    ctx.beginPath();ctx.ellipse(f.x,f.yBottom-2,f.w*0.24,13,0,0,6.29);ctx.fill();
    /* correnteza de bolhas fluindo pelo caminho, indicando a rota */
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(var bi=0;bi<9;bi++){
      var bt=(time*0.14+bi/9+f.ph*0.13)%1;
      var bx2=f.x+(bt-0.5)*f.w*0.72;
      var by2=openCY+Math.sin(bt*9+bi*2.1)*f.h*0.10-bt*f.h*0.06;
      ctx.fillStyle='rgba(224,242,254,'+(0.5*Math.sin(bt*Math.PI))+')';
      ctx.beginPath();ctx.arc(bx2,by2,2.2+((bi*37)%3),0,6.29);ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle='rgba(2,16,30,.42)';
    ctx.beginPath();ctx.ellipse(f.x,f.yBottom-4,f.w*0.46,20,0,0,6.29);ctx.fill();
    ctx.fillStyle='rgba(222,201,160,.30)';
    ctx.beginPath();ctx.ellipse(f.x-f.w*0.34,f.yBottom-2,f.w*0.15,11,0,0,6.29);ctx.fill();
    ctx.beginPath();ctx.ellipse(f.x+f.w*0.33,f.yBottom-2,f.w*0.15,11,0,0,6.29);ctx.fill();
    drawSpriteBottom(spr,f.x,f.yBottom,f.w,f.flip,0,alpha);
    /* guias luminosos na base externa dos pilares, fora do caminho */
    var gy=f.yBottom-36;
    var gx=f.w*0.44;
    [-1,1].forEach(function(side){
      var px=f.x+side*gx,py=gy+Math.sin(time*1.8+f.ph+side)*4;
      var pg=ctx.createRadialGradient(px,py,2,px,py,44);
      pg.addColorStop(0,'rgba(192,132,252,.34)');pg.addColorStop(1,'rgba(192,132,252,0)');
      ctx.fillStyle=pg;ctx.beginPath();ctx.arc(px,py,44,0,6.29);ctx.fill();
      drawSpriteBottom(SPR.anemona,px,py+30,54,side<0,Math.sin(time*1.4+f.ph)*0.06,0.95);
    });
  });
}
function labelPill(x,y,text,cor){
  ctx.font='800 14px system-ui';ctx.textAlign='center';
  var w=ctx.measureText(text).width+26;
  if(!interiorMode)x=clamp(x,cam.x+w/2+8,cam.x+VW-w/2-8);
  else x=clamp(x,w/2+8,VW-w/2-8);
  ctx.fillStyle='rgba(2,20,40,.78)';
  ctx.beginPath();ctx.roundRect(x-w/2,y,w,27,13);ctx.fill();
  ctx.fillStyle=cor||'#bae6fd';ctx.fillText(text,x,y+18);
}
function drawSurfaceAndPod(){
  if(cam.y<260){
    ctx.fillStyle=grad(0,0,0,110,[[0,'rgba(224,242,254,.95)'],[1,'rgba(56,189,248,.22)']]);
    ctx.beginPath();ctx.moveTo(cam.x-60,92);
    for(var x=cam.x-60;x<cam.x+VW+60;x+=46)
      ctx.lineTo(x,92+Math.sin(x*0.02+time*2.2)*5);
    ctx.lineTo(cam.x+VW+60,-240);ctx.lineTo(cam.x-60,-240);ctx.closePath();ctx.fill();
  }
  var bobY=POD.y+Math.sin(time*1.4)*5;
  drawSprite(SPR.capsula,POD.x,bobY,196,false,Math.sin(time*0.9)*0.02);
  /* boia sinalizadora ancorada sobre a base, balancando na superficie */
  if(base&&cam.y<420&&base.x>cam.x-220&&base.x<cam.x+VW+220){
    var by2=104+Math.sin(time*1.15+2)*5;
    ctx.strokeStyle='rgba(186,230,253,.28)';ctx.lineWidth=2;ctx.setLineDash([5,7]);
    ctx.beginPath();ctx.moveTo(base.x,by2+34);ctx.lineTo(base.x,floorY(base.x)-230);ctx.stroke();
    ctx.setLineDash([]);
    drawSprite(SPR.boia,base.x,by2,92,false,Math.sin(time*0.9+1)*0.045);
    var bp2=0.5+0.5*Math.sin(time*2.6);
    var bg2=ctx.createRadialGradient(base.x,by2-58,2,base.x,by2-58,52);
    bg2.addColorStop(0,'rgba(254,243,199,'+(0.34*bp2)+')');
    bg2.addColorStop(1,'rgba(254,243,199,0)');
    ctx.fillStyle=bg2;ctx.beginPath();ctx.arc(base.x,by2-58,52,0,6.29);ctx.fill();
  }
  /* sem etiqueta sobre a capsula: o prompt do HUD ja diz o que ela e */
}
function terrainRGB(x){
  var d=depthOf(floorY(x)),t=clamp(d/270,0,1),c;
  if(t<0.32){var u=t/0.32;c=[196+(86-196)*u,176+(118-176)*u,128+(118-128)*u]}
  else if(t<0.68){var v=(t-0.32)/0.36;c=[86+(34-86)*v,118+(58-118)*v,118+(88-118)*v]}
  else{var w=(t-0.68)/0.32;c=[34+(18-34)*w,58+(22-58)*w,88+(52-88)*w]}
  /* tom proprio de cada bioma sobre a cor da profundidade */
  function mix(target,f){c=[c[0]+(target[0]-c[0])*f,c[1]+(target[1]-c[1])*f,c[2]+(target[2]-c[2])*f]}
  mix([150,122,112],smooth(2600,3400,x)*(1-smooth(4300,5100,x))*0.45); /* jardins */
  mix([44,40,46],smooth(12400,13300,x)*(1-smooth(14800,15700,x))*0.85); /* basalto termal */
  mix([46,82,62],smooth(15200,16100,x)*(1-smooth(16900,17800,x))*0.55); /* floresta de algas */
  mix([158,128,116],smooth(17200,18100,x)*(1-smooth(18800,19400,x))*0.4); /* anemonas */
  mix([128,146,92],smooth(18800,19400,x)*(1-smooth(19800,20300,x))*0.55); /* planicie graminea */
  mix([102,92,78],smooth(19800,20400,x)*0.5); /* campo de destrocos */
  return c;
}
function terrainColor(x){var c=terrainRGB(x);return 'rgb('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+')'}
function terrainColorDark(x,f){var c=terrainRGB(x);
  return 'rgb('+Math.round(c[0]*f)+','+Math.round(c[1]*f)+','+Math.round(c[2]*f)+')'}
function drawTerrain(){
  var x0=cam.x-90,x1=cam.x+VW+90,bottom=cam.y+VH+160,x;
  /* silhueta do chao com micro-relevo visual (colisao/floorY intactos) */
  function edgeY(ex){return floorY(ex)+Math.sin(ex*0.045)*2.2+Math.sin(ex*0.013+2)*3}
  ctx.save();
  ctx.beginPath();ctx.moveTo(x0,edgeY(x0));
  for(x=x0+38;x<=x1;x+=38)ctx.lineTo(x,edgeY(x));
  ctx.lineTo(x1,bottom);ctx.lineTo(x0,bottom);ctx.closePath();
  var midX=cam.x+VW/2;
  var tg=ctx.createLinearGradient(0,floorY(midX)-40,0,floorY(midX)+460);
  tg.addColorStop(0,terrainColor(midX));
  tg.addColorStop(0.4,terrainColorDark(midX,0.74));
  tg.addColorStop(1,terrainColorDark(midX,0.34));
  ctx.fillStyle=tg;ctx.fill();
  ctx.clip();
  /* textura por bioma, deterministica por hash (sem custo de imagem) */
  var i0=Math.floor(x0/150),i1=Math.ceil(x1/150);
  for(var i=i0;i<=i1;i++){
    var tx=i*150+hash(i*3)*80,ty=floorY(tx),h1=hash(i*7),h2=hash(i*13);
    if(tx<3400||tx>17200){ /* areia: ondulacoes e manchas claras */
      ctx.strokeStyle='rgba(255,244,205,'+(0.07+0.06*h1)+')';ctx.lineWidth=3.4;
      for(var r2=0;r2<2;r2++){
        ctx.beginPath();
        for(var px2=-70;px2<=70;px2+=14)
          ctx.lineTo(tx+px2,ty+22+r2*34+Math.sin(px2*0.06+i+r2*2)*4);
        ctx.stroke();
      }
      ctx.fillStyle='rgba(90,80,55,.07)';
      ctx.beginPath();ctx.ellipse(tx+h2*60-30,ty+58+h1*110,52+h2*46,11,0,0,6.29);ctx.fill();
      ctx.fillStyle='rgba(255,250,230,.05)';
      ctx.beginPath();ctx.ellipse(tx-h2*50+25,ty+96+h1*130,60+h1*50,13,0,0,6.29);ctx.fill();
      for(var sp2=0;sp2<7;sp2++){
        ctx.fillStyle=sp2%2?'rgba(70,62,42,.28)':'rgba(255,248,220,.24)';
        ctx.beginPath();
        ctx.arc(tx-66+hash(i*41+sp2)*132,ty+14+hash(i*23+sp2)*190,1.6+hash(i+sp2)*2.2,0,6.29);
        ctx.fill();
      }
    }else if(tx>12400&&tx<15200){ /* basalto: colunas e rachaduras com brasa */
      ctx.fillStyle='rgba(8,8,12,.30)';
      ctx.beginPath();ctx.ellipse(tx,ty+52+h1*60,58+h2*36,26+h1*18,0.12,0,6.29);ctx.fill();
      ctx.fillStyle='rgba(70,60,58,.35)';
      ctx.beginPath();ctx.ellipse(tx-14+h1*28,ty+22,40+h2*26,13,0.08,0,6.29);ctx.fill();
      ctx.strokeStyle='rgba(249,115,22,'+(0.24+0.2*Math.sin(time*2.2+i))+')';
      ctx.lineWidth=2.2;ctx.beginPath();
      ctx.moveTo(tx-20+h1*30,ty+14);ctx.lineTo(tx-6,ty+58);ctx.lineTo(tx+12,ty+104);
      ctx.stroke();
      ctx.fillStyle='rgba(234,205,64,.20)';
      ctx.beginPath();ctx.ellipse(tx+h2*70-35,ty+12,26+h1*22,5.5,0,0,6.29);ctx.fill();
    }else if(tx>7600&&tx<12400){ /* sedimento do abismo: montes suaves e pontos de luz */
      ctx.fillStyle='rgba(120,140,190,.06)';
      ctx.beginPath();ctx.ellipse(tx,ty+34+h1*70,66+h2*50,13,0,0,6.29);ctx.fill();
      for(var dp=0;dp<4;dp++){
        ctx.fillStyle='rgba(103,232,249,'+(0.16+0.14*Math.sin(time*2+i+dp*1.7))+')';
        ctx.beginPath();
        ctx.arc(tx-50+hash(i*31+dp)*100,ty+16+hash(i*17+dp)*80,1.8,0,6.29);ctx.fill();
      }
    }else{ /* encosta/caverna/descida: estratos de rocha */
      for(var st2=0;st2<4;st2++){
        ctx.strokeStyle=st2%2?'rgba(190,220,235,.07)':'rgba(6,22,38,.14)';
        ctx.lineWidth=5+hash(i+st2)*6;
        ctx.beginPath();
        for(var px3=-80;px3<=80;px3+=16)
          ctx.lineTo(tx+px3,ty+26+st2*42+Math.sin(px3*0.02+i*2+st2)*7);
        ctx.stroke();
      }
      ctx.fillStyle='rgba(10,30,48,.16)';
      ctx.beginPath();ctx.ellipse(tx+h2*60-30,ty+20+h1*46,30+h2*30,10,0.2,0,6.29);ctx.fill();
    }
    /* pedrinhas assentadas na superficie */
    if(h1<0.72){
      ctx.fillStyle='rgba(40,54,58,.55)';
      ctx.beginPath();ctx.ellipse(tx+h2*90-45,ty+7,6+h1*9,4,0,0,6.29);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.13)';
      ctx.beginPath();ctx.ellipse(tx+h2*90-47,ty+5,3.4,1.8,0,0,6.29);ctx.fill();
    }
  }
  /* causticas animadas no raso */
  var shallow=clamp(1-depthOf(cam.y+VH*0.6)/65,0,1)*daylight;
  if(shallow>0.03&&midX<5600){
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(var ci=0;ci<3;ci++){
      ctx.strokeStyle='rgba(190,242,255,'+(0.10*shallow)+')';ctx.lineWidth=5-ci;
      ctx.beginPath();
      for(x=x0;x<=x1;x+=26)
        ctx.lineTo(x,floorY(x)+16+ci*30+Math.sin(x*0.028+time*1.7+ci*2.1)*6+
          Math.sin(x*0.011-time*1.1)*5);
      ctx.stroke();
    }
    ctx.restore();
  }
  /* rochas enterradas apagadas: cenario distante, sem colisao */
  var j0=Math.floor(x0/300),j1=Math.ceil(x1/300);
  for(var j=j0;j<=j1;j++){
    var rx=j*300+hash(j)*150;
    if(hash(j+5)<0.4)continue;
    drawSpriteBottom(silhouette(SPR.rocha,'#0d3249'),rx,floorY(rx)+64,
      250+hash(j+9)*190,hash(j+3)<.5,0,0.34);
  }
  ctx.restore();
  /* borda iluminada do fundo */
  ctx.strokeStyle='rgba(224,242,254,.17)';ctx.lineWidth=2;ctx.lineCap='round';
  ctx.beginPath();
  for(x=x0;x<=x1;x+=38){
    if(x===x0)ctx.moveTo(x,edgeY(x));else ctx.lineTo(x,edgeY(x));
  }
  ctx.stroke();
  ctx.strokeStyle='rgba(2,16,30,.16)';ctx.lineWidth=5;
  ctx.beginPath();
  for(x=x0;x<=x1;x+=38){
    if(x===x0)ctx.moveTo(x,edgeY(x)+7);else ctx.lineTo(x,edgeY(x)+7);
  }
  ctx.stroke();
  /* relevo de areia de verdade: montes com ondulacoes e conchas assentados
     no fundo arenoso, em duas fileiras (fundo azulado + frente) */
  if(SPR.monteAreia&&SPR.monteAreia.naturalWidth){
    var m0=Math.floor(x0/460),m1=Math.ceil(x1/460);
    for(var mi=m0;mi<=m1;mi++){
      var mx2=mi*460+hash(mi*17)*210;
      if(!(mx2<3500||mx2>16800))continue;
      if(hash(mi*29)<0.24)continue;
      var mfy=floorY(mx2),mw=300+hash(mi*7)*140;
      var mtint=mx2<3500?'#e9d9b8':'#bcc7a2';
      drawSpriteBottom(tinted(SPR.monteAreia,mtint),mx2-110,mfy+14,mw*0.7,
        hash(mi*3)<0.5,0,0.42);
      drawSpriteBottom(tinted(SPR.monteAreia,mtint),mx2,mfy+40,mw,
        hash(mi*11)<0.5,0,0.82);
      /* base do monte dissolve na areia do fundo, sem borda de adesivo */
      var tc=terrainRGB(mx2);
      ctx.save();ctx.translate(mx2,mfy+34);ctx.scale(1,0.16);
      var mg=ctx.createRadialGradient(0,0,10,0,0,mw*0.52);
      mg.addColorStop(0,'rgba('+Math.round(tc[0]*0.8)+','+Math.round(tc[1]*0.8)+','+
        Math.round(tc[2]*0.8)+',0.85)');
      mg.addColorStop(1,'rgba('+Math.round(tc[0]*0.8)+','+Math.round(tc[1]*0.8)+','+
        Math.round(tc[2]*0.8)+',0)');
      ctx.fillStyle=mg;ctx.beginPath();ctx.arc(0,0,mw*0.52,0,6.29);ctx.fill();
      ctx.restore();
    }
  }
  /* luz vazando pelos vaos: entrada e saida obvias */
  guides.forEach(function(g){
    if(g.x+g.r<cam.x||g.x-g.r>cam.x+VW||g.y+g.r<cam.y||g.y-g.r>cam.y+VH)return;
    var pulse=0.16+0.07*Math.sin(time*2.1+g.ph);
    var gg=ctx.createRadialGradient(g.x,g.y,8,g.x,g.y,g.r);
    gg.addColorStop(0,'rgba(186,230,253,'+pulse+')');
    gg.addColorStop(0.65,'rgba(125,211,252,'+(pulse*0.45)+')');
    gg.addColorStop(1,'rgba(125,211,252,0)');
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.fillStyle=gg;ctx.beginPath();ctx.arc(g.x,g.y,g.r,0,6.29);ctx.fill();
    ctx.restore();
  });
  /* formacoes de pedra solidas (saliencias): sombra e brilho de borda */
  formations.forEach(function(f){
    if(f.kind!=='saliencia')return;
    if(f.x+f.w/2<cam.x-60||f.x-f.w/2>cam.x+VW+60||
       f.yBottom<cam.y-80||f.yBottom-f.h>cam.y+VH+80)return;
    ctx.fillStyle='rgba(2,16,30,.30)';
    ctx.beginPath();ctx.ellipse(f.x,f.yBottom-f.h*0.10,f.w*0.34,15,0,0,6.29);ctx.fill();
    /* apoio visual: pilar de pedra com coral ligando a saliencia ao fundo,
       recuado e azulado (camada de tras) pra rota por baixo continuar legivel */
    var gap=floorY(f.x)-f.yBottom;
    if(gap>70&&SPR.pilarPedra&&SPR.pilarPedra.naturalWidth){
      var side=f.flip?-1:1;
      var pilars=[[side*f.w*0.30,192,0.92,'#7d9db4']];
      if(gap>300)pilars.push([-side*f.w*0.34,140,0.6,'#5b7d94']);
      pilars.forEach(function(pl){
        var px4=f.x+pl[0],pw4=pl[1],topY=f.yBottom-f.h*0.36,botY=floorY(px4)+18;
        var img4=tinted(SPR.pilarPedra,pl[3]);
        ctx.save();ctx.globalAlpha=pl[2];
        if(side<0){ctx.translate(px4,0);ctx.scale(-1,1);ctx.translate(-px4,0)}
        ctx.drawImage(img4,px4-pw4/2,topY,pw4,botY-topY);
        ctx.restore();
        ctx.fillStyle='rgba(2,16,30,.32)';
        ctx.beginPath();ctx.ellipse(px4,botY-4,pw4*0.46,11,0,0,6.29);ctx.fill();
      });
    }
    drawSpriteBottom(SPR.salienciaPedra,f.x,f.yBottom,f.w,f.flip,0,1);
  });
  /* paredes do mundo */
  ctx.fillStyle='rgba(4,26,46,.9)';
  ctx.fillRect(-220,0,230,H);ctx.fillRect(W-10,0,230,H);
}
function drawCaveShadow(){
  /* interior escuro da caverna e da passagem */
  [[6380,1400,640,320],[8530,2280,420,280]].forEach(function(c){
    if(c[0]+c[2]<cam.x||c[0]-c[2]>cam.x+VW)return;
    var g=ctx.createRadialGradient(c[0],c[1],40,c[0],c[1],c[2]);
    g.addColorStop(0,'rgba(0,2,10,.62)');g.addColorStop(1,'rgba(0,2,10,0)');
    ctx.save();ctx.translate(c[0],c[1]);ctx.scale(1,c[3]/c[2]);ctx.translate(-c[0],-c[1]);
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(c[0],c[1],c[2],0,6.29);ctx.fill();
    ctx.restore();
  });
}
var DECOR_W={kelp:122,coral:106,anemona:106,cristalCiano:98,cristalRoxo:98,cogumelo:94,
  chamineTermal:150,vermesTubo:150,estalactite:230,gramaMarinha:128,conchas:118,
  detritos:170,coralCerebro:150,clusterAnemona:152,esponjasTubo:118,ancora:150,helice:190};
/* planta balancando na correnteza: fatias horizontais deslocadas, mais no topo */
function drawSwayPlant(img,x,yBottom,w,ph,bend,alpha,stretch){
  if(!img||!(img.naturalWidth||img.width))return;
  var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,h=w*ih/iw*(stretch||1);
  var strips=qualityLeve?10:18,sh=ih/strips,dh=h/strips;
  ctx.save();
  if(alpha!==undefined)ctx.globalAlpha=alpha;
  for(var i=0;i<strips;i++){
    var t=i/(strips-1); /* 0 base, 1 topo */
    var srcY=ih-(i+1)*sh;
    var off=bend*w*0.22*t*t+Math.sin(time*1.45+ph+t*2.6)*3*t;
    ctx.drawImage(img,0,srcY,iw,sh+0.6,x-w/2+off,yBottom-(i+1)*dh,w,dh+0.6);
  }
  ctx.restore();
}
function drawDecor(d){
  if(d.x<cam.x-260||d.x>cam.x+VW+260||d.y<cam.y-420||d.y>cam.y+VH+120)return;
  var back=d.row<0;
  var w=DECOR_W[d.type]*d.s*(back?0.78:1);
  var alpha=back?0.78:0.98;
  var img=SPR[d.type];
  if(back)img=tinted(img,'#6d93b5'); /* fileira de tras: menor e azulada */
  var bend=currentAt(d.x)*0.55;
  var dx=d.x-P.x,dy=d.y-P.y,dist=Math.hypot(dx,dy);
  if(dist<240)bend+=(dx>0?1:-1)*(1-dist/240)*0.85;
  if(d.ceil){ /* estalactite pendurada no teto da caverna */
    var ih=w*(img.naturalHeight||img.height)/Math.max(1,(img.naturalWidth||img.width));
    var sway=Math.sin(time*0.8+d.ph)*3;
    ctx.save();ctx.globalAlpha=alpha;
    if(d.flip){ctx.translate(d.x,0);ctx.scale(-1,1);ctx.translate(-d.x,0)}
    ctx.drawImage(img,d.x-w/2+sway,d.y,w,ih);
    ctx.restore();
    var cg=ctx.createRadialGradient(d.x,d.y+ih*0.72,3,d.x,d.y+ih*0.72,86);
    cg.addColorStop(0,'rgba(103,232,249,'+(0.13+0.07*Math.sin(time*2.4+d.ph))+')');
    cg.addColorStop(1,'transparent');
    ctx.fillStyle=cg;ctx.beginPath();ctx.arc(d.x,d.y+ih*0.72,86,0,6.29);ctx.fill();
    return;
  }
  /* sombra de contato: todo elemento assentado no chao */
  ctx.fillStyle='rgba(2,16,30,'+(back?0.13:0.21)+')';
  ctx.beginPath();ctx.ellipse(d.x,d.y+4,w*0.42,Math.max(5,w*0.055),0,0,6.29);ctx.fill();
  ctx.fillStyle='rgba(222,201,160,'+(back?0.06:0.09)+')';
  ctx.beginPath();ctx.ellipse(d.x,d.y+6,w*0.5,Math.max(4,w*0.04),0,0,6.29);ctx.fill();
  if(d.type==='kelp')
    /* kelp novo, limpo e alto: laminas alongadas balancando na corrente */
    drawSwayPlant(img,d.x,d.y+8,w,d.ph,bend,alpha,1.72);
  else if(d.type==='gramaMarinha')
    drawSwayPlant(img,d.x,d.y+8,w,d.ph,bend,alpha);
  else if(d.type==='anemona'||d.type==='clusterAnemona'||d.type==='vermesTubo')
    drawSwayPlant(img,d.x,d.y+8,w,d.ph,bend*0.5,alpha);
  else if(d.type==='coral')drawSwayPlant(img,d.x,d.y+8,w,d.ph,bend*0.22,alpha);
  else if(d.type==='cogumelo'){
    var glow=0.16+0.12*Math.sin(time*2.2+d.ph);
    var g=ctx.createRadialGradient(d.x,d.y-34,3,d.x,d.y-34,66);
    g.addColorStop(0,'rgba(192,132,252,'+glow+')');g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(d.x,d.y-34,66,0,6.29);ctx.fill();
    drawSwayPlant(img,d.x,d.y+8,w,d.ph,bend*0.3,alpha);
  }else if(d.type==='cristalCiano'||d.type==='cristalRoxo'){
    var cor=d.type==='cristalRoxo'?'217,70,239':'103,232,249';
    var pulse=0.14+0.11*Math.sin(time*2.6+d.ph);
    var g2=ctx.createRadialGradient(d.x,d.y-40,3,d.x,d.y-40,84);
    g2.addColorStop(0,'rgba('+cor+','+pulse+')');g2.addColorStop(1,'transparent');
    ctx.fillStyle=g2;ctx.beginPath();ctx.arc(d.x,d.y-40,84,0,6.29);ctx.fill();
    drawSpriteBottom(img,d.x,d.y+8,w,d.flip,Math.sin(time*1.1+d.ph)*0.008,alpha);
  }else if(d.type==='chamineTermal'){
    drawSpriteBottom(img,d.x,d.y+8,w,d.flip,0,alpha);
    /* fumaca e brasa saindo da chamine */
    var topY=d.y+8-w*1.18;
    for(var k=0;k<4;k++){
      var tt=((time*0.16+d.ph+k/4)%1);
      ctx.save();ctx.globalAlpha=0.15*(1-tt)*alpha;
      ctx.fillStyle='#9aa7b8';
      ctx.beginPath();
      ctx.ellipse(d.x+Math.sin(time+tt*5+d.ph)*14+currentAt(d.x)*36*tt,
        topY-tt*190,12+tt*40,9+tt*26,0,0,6.29);
      ctx.fill();ctx.restore();
    }
    var eg=ctx.createRadialGradient(d.x,d.y-16,3,d.x,d.y-16,74);
    eg.addColorStop(0,'rgba(249,115,22,'+(0.18+0.1*Math.sin(time*3+d.ph))+')');
    eg.addColorStop(1,'transparent');
    ctx.fillStyle=eg;ctx.beginPath();ctx.arc(d.x,d.y-16,74,0,6.29);ctx.fill();
  }else{
    drawSpriteBottom(img,d.x,d.y+8,w,d.flip,0,alpha);
  }
}
function drawVent(v){
  if(v.x<cam.x-160||v.x>cam.x+VW+160||v.y<cam.y-160||v.y>cam.y+VH+160)return;
  if(v.type==='termal'){
    drawSpriteBottom(SPR.chamineTermal,v.x,v.y+14,168,hash(v.x)<.5,0,0.98);
    /* coluna de fumaca e bolhas da fonte termal */
    for(var k=0;k<6;k++){
      var tt=((time*0.13+v.ph+k/6)%1);
      ctx.save();ctx.globalAlpha=0.17*(1-tt);
      ctx.fillStyle='#a8b4c4';
      ctx.beginPath();
      ctx.ellipse(v.x+Math.sin(time*1.3+tt*6+v.ph)*16+currentAt(v.x)*44*tt,
        v.y-150-tt*300,13+tt*48,10+tt*30,0,0,6.29);
      ctx.fill();ctx.restore();
      ctx.save();ctx.globalAlpha=0.5*(1-tt);
      ctx.strokeStyle='#fed7aa';ctx.lineWidth=1.4;
      ctx.beginPath();
      ctx.arc(v.x+Math.sin(tt*22+k*2.4)*15,v.y-40-tt*330,2.4+tt*3,0,6.29);
      ctx.stroke();ctx.restore();
    }
  }else drawSpriteBottom(SPR.rocha,v.x,v.y+26,190,hash(v.x)<.5,0,0.95);
  if(v.type==='termal'){
    var pulse=0.3+0.16*Math.sin(time*3.2+v.ph);
    var g=ctx.createRadialGradient(v.x,v.y-26,4,v.x,v.y-26,130);
    g.addColorStop(0,'rgba(249,115,22,'+pulse+')');g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(v.x,v.y-26,130,0,6.29);ctx.fill();
    if(thermalPlants.indexOf(v.x)>=0){
      ctx.save();ctx.translate(v.x,v.y+4);
      ctx.fillStyle='rgba(2,16,30,.4)';
      ctx.beginPath();ctx.ellipse(0,2,104,15,0,0,6.29);ctx.fill();
      ctx.restore();
      drawSpriteBottom(SPR.geradorTermal,v.x,v.y+6,238,false,0);
      var blink=0.4+0.6*Math.abs(Math.sin(time*2.8));
      ctx.fillStyle='rgba(251,146,60,'+blink+')';
      ctx.beginPath();ctx.arc(v.x+64,v.y-118,5,0,6.29);ctx.fill();
      if(Math.hypot(P.x-v.x,P.y-v.y)<430)
    labelPill(v.x,v.y-196,'Usina Termal · +'+(equip.transmissor?60:32)+' ','#fdba74');
    }else if(Math.hypot(P.x-v.x,P.y-v.y)<300)
      labelPill(v.x,v.y-150,'Fonte termal'+(inv.geradorTermalItem?' · instale o gerador':' · água quente borbulhando'),'#fdba74');
  }else{
    var g2=ctx.createRadialGradient(v.x,v.y-40,3,v.x,v.y-40,86);
    g2.addColorStop(0,'rgba(186,230,253,.22)');g2.addColorStop(1,'transparent');
    ctx.fillStyle=g2;ctx.beginPath();ctx.arc(v.x,v.y-40,86,0,6.29);ctx.fill();
    if(Math.hypot(P.x-v.x,P.y-v.y)<380)
      labelPill(v.x,v.y-150,'Fonte de bolhas · oxigênio','#bae6fd');
  }
}
function drawWreck(w){
  if(w.x+w.w<cam.x||w.x-w.w>cam.x+VW)return;
  var fy=floorY(w.x);
  ctx.fillStyle='rgba(2,16,30,.42)';
  ctx.beginPath();ctx.ellipse(w.x,fy+8,w.w*0.52,20,0,0,6.29);ctx.fill();
  ctx.fillStyle='rgba(200,180,140,.20)';
  ctx.beginPath();ctx.ellipse(w.x-w.w*0.3,fy+6,w.w*0.24,12,0,0,6.29);ctx.fill();
  ctx.beginPath();ctx.ellipse(w.x+w.w*0.32,fy+6,w.w*0.22,11,0,0,6.29);ctx.fill();
  /* campo de detritos ao redor do casco */
  drawSpriteBottom(SPR.detritos,w.x-w.w*0.58,fy+10,190,!w.flip,0,0.95);
  drawSpriteBottom(SPR.detritos,w.x+w.w*0.6,fy+10,150,w.flip,0,0.9);
  drawSpriteBottom(SPR.conchas,w.x+w.w*0.34,fy+10,110,false,0,0.9);
  drawSprite(SPR[w.sprite],w.x,w.y,w.w,w.flip,w.flip?0.03:-0.02);
  /* caixa de suprimentos da nave tombada nos detritos, do lado oposto a caixa-preta */
  var cx3=w.x-w.w*0.52;
  ctx.fillStyle='rgba(2,16,30,.4)';
  ctx.beginPath();ctx.ellipse(cx3,floorY(cx3)+8,52,9,0,0,6.29);ctx.fill();
  drawSpriteBottom(SPR.caixaSuprimentos,cx3,floorY(cx3)+9,104,w.flip,w.flip?0.05:-0.04,0.96);
  /* nome do destroco fica no sinal/catalogo, nao colado no casco */
}
function drawDoor(d){
  if(d.open)return;
  if(d.x<cam.x-200||d.x>cam.x+VW+200||d.y<cam.y-240||d.y>cam.y+VH+200)return;
  ctx.fillStyle='rgba(2,16,30,.45)';
  ctx.beginPath();ctx.ellipse(d.x,d.y+92,86,14,0,0,6.29);ctx.fill();
  drawSpriteBottom(SPR.portaSelada,d.x,d.y+96,196,false,0,1);
  ctx.fillStyle='rgba(244,63,94,'+(0.45+0.5*Math.abs(Math.sin(time*2.6+d.ph)))+')';
  ctx.beginPath();ctx.arc(d.x+52,d.y-58,6,0,6.29);ctx.fill();
  var dg=ctx.createRadialGradient(d.x+52,d.y-58,2,d.x+52,d.y-58,34);
  dg.addColorStop(0,'rgba(244,63,94,.35)');dg.addColorStop(1,'transparent');
  ctx.fillStyle=dg;ctx.beginPath();ctx.arc(d.x+52,d.y-58,34,0,6.29);ctx.fill();
  if(doorTarget===d&&doorProgress>0){
    ctx.strokeStyle='rgba(252,211,77,.95)';ctx.lineWidth=5;ctx.lineCap='round';
    ctx.beginPath();ctx.arc(d.x,d.y,104,-Math.PI/2,-Math.PI/2+doorProgress*Math.PI*2);ctx.stroke();
  }
  /* a luz vermelha e o prompt do HUD contam a historia da porta selada */
}
/* base modular integrada: plataforma com fundacoes, sombras de contato,
   cabos entre modulos e cada modulo no seu lugar sobre o plato */
function drawBase(bx,ghost){
  var valid=!ghost||baseSpotValid();
  if(ghost){
    ctx.strokeStyle=valid?'rgba(74,222,128,.9)':'rgba(244,63,94,.9)';
    ctx.lineWidth=3;ctx.setLineDash([12,9]);
    ctx.beginPath();
    ctx.moveTo(bx-920,floorY(bx-920)+8);
    for(var gx=bx-920;gx<=bx+2140;gx+=120)ctx.lineTo(gx,floorY(gx)+8);
    ctx.stroke();ctx.setLineDash([]);
  labelPill(bx+620,floorY(bx+620)-34,'área da base: construa onde quiser com (B)',
      valid?'#86efac':'#fda4af');
    drawSpriteBottom(SPR.moduloHabitat,bx,floorY(bx)+6,392,false,0,0.55);
    labelPill(bx,floorY(bx)-268,valid?'Habitat aqui? Confirme com PEGAR / E':'Lugar inválido',
      valid?'#86efac':'#fda4af');
    return;
  }
  var pieces=extPiecesList(null);
  var minOff=Math.min.apply(null,pieces.map(function(p){return p.off-p.w/2}));
  var maxOff=Math.max.apply(null,pieces.map(function(p){return p.off+p.w/2}));
  /* grade discreta no modo construcao */
  if(buildUI.active&&buildUI.ctx==='ext'){
    ctx.save();
    ctx.strokeStyle='rgba(165,243,252,.20)';ctx.lineWidth=1.4;ctx.setLineDash([7,9]);
    for(var ggx=bx-1440;ggx<=bx+2520;ggx+=120){
      ctx.beginPath();ctx.moveTo(ggx,floorY(ggx)-ROW_H*2-70);ctx.lineTo(ggx,floorY(ggx)+16);ctx.stroke();
    }
    [0,1].forEach(function(rw2){
      ctx.beginPath();
      for(var hx=bx-1440;hx<=bx+2520;hx+=120){
        var hy=floorY(hx)-rw2*ROW_H+8;
        if(hx===bx-1440)ctx.moveTo(hx,hy);else ctx.lineTo(hx,hy);
      }
      ctx.stroke();
    });
    ctx.setLineDash([]);ctx.restore();
  }
  /* plataforma da base: sprite de fundacao com pernas sob cada modulo
     do andar de baixo (deck alinhado ao chao, pernas enterradas na areia) */
  var x0=bx+minOff-26,x1=bx+maxOff+26;
  ctx.save();
  /* sombra continua sob o conjunto, assentando a base no plato */
  ctx.fillStyle='rgba(2,16,30,.34)';
  ctx.beginPath();ctx.ellipse((x0+x1)/2,floorY(bx)+34,(x1-x0)/2,26,0,0,6.29);ctx.fill();
  pieces.forEach(function(p){
    if(p.row)return;
    var mx=bx+p.off,mfloor=floorY(mx);
    if(mx+p.w<cam.x-120||mx-p.w>cam.x+VW+120)return;
    var pw=p.w*0.96,img=SPR.plataformaBase;
    if(img&&img.naturalWidth){
      var iw=img.naturalWidth,ih=img.naturalHeight,srcH=ih*0.64;
      var ph=pw*srcH/iw,yBottom=mfloor+12+ph*0.47;
      ctx.save();
      if(Math.round(p.off/120)%2){ctx.translate(mx,0);ctx.scale(-1,1);ctx.translate(-mx,0)}
      ctx.drawImage(img,0,0,iw,srcH,mx-pw/2,yBottom-ph,pw,ph);
      ctx.restore();
      /* pernas dissolvendo na areia do plato + monte acumulado no pe */
      var tc2=terrainRGB(mx);
      var fg2=ctx.createLinearGradient(0,mfloor+34,0,yBottom+6);
      fg2.addColorStop(0,'rgba('+Math.round(tc2[0]*0.86)+','+Math.round(tc2[1]*0.86)+','+
        Math.round(tc2[2]*0.86)+',0)');
      fg2.addColorStop(1,'rgba('+Math.round(tc2[0]*0.86)+','+Math.round(tc2[1]*0.86)+','+
        Math.round(tc2[2]*0.86)+',0.96)');
      ctx.fillStyle=fg2;ctx.fillRect(mx-pw/2,mfloor+34,pw,yBottom-mfloor-28);
      if(SPR.monteAreia&&SPR.monteAreia.naturalWidth)
        drawSpriteBottom(tinted(SPR.monteAreia,'#e9d9b8'),mx,yBottom+8,pw*0.62,
          Math.round(p.off/120)%2===0,0,0.9);
      ctx.fillStyle='rgba(2,16,30,.3)';
      ctx.beginPath();ctx.ellipse(mx,yBottom+5,pw*0.44,10,0,0,6.29);ctx.fill();
    }
  });
  for(var bx2=x0+46;bx2<x1;bx2+=168){
    ctx.fillStyle='rgba(94,234,212,'+(0.35+0.4*Math.abs(Math.sin(time*2.2+bx2)))+')';
    ctx.beginPath();ctx.arc(bx2,floorY(bx2)+8,3.4,0,6.29);ctx.fill();
  }
  /* cabos de energia dos modulos externos ate o habitat */
  pieces.forEach(function(p){
    if(p.type!=='ext')return;
    var mx=bx+p.off,my=floorY(mx)-(p.row?ROW_H:0)+10,hy=floorY(bx)+10;
    ctx.strokeStyle='rgba(12,32,48,.9)';ctx.lineWidth=6;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(mx,my-6);
    ctx.quadraticCurveTo((mx+bx)/2,Math.max(my,hy)+30,bx,hy-6);ctx.stroke();
    ctx.strokeStyle='rgba(251,191,36,.55)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(mx,my-8);
    ctx.quadraticCurveTo((mx+bx)/2,Math.max(my,hy)+28,bx,hy-8);ctx.stroke();
    var tt=(time*0.35+p.off*0.001)%1;
    var qx=(1-tt)*(1-tt)*mx+2*(1-tt)*tt*((mx+bx)/2)+tt*tt*bx;
    var qy=(1-tt)*(1-tt)*(my-8)+2*(1-tt)*tt*(Math.max(my,hy)+28)+tt*tt*(hy-8);
    ctx.fillStyle='rgba(253,224,71,.95)';
    ctx.beginPath();ctx.arc(qx,qy,3.6,0,6.29);ctx.fill();
  });
  ctx.restore();
  /* pecas: andar de baixo primeiro, anexos por cima */
  var ordered=pieces.slice().sort(function(a,b){
    var aa=(a.type==='struct'&&STRUCT_DEF[a.kind].attach)?1:0;
    var bb=(b.type==='struct'&&STRUCT_DEF[b.kind].attach)?1:0;
    return (a.row-b.row)||(aa-bb);
  });
  ordered.forEach(function(p){
    var mx=bx+p.off,mfloor=floorY(mx)-(p.row?ROW_H:0);
    if(mx+p.w<cam.x-90||mx-p.w>cam.x+VW+90)return;
    ctx.fillStyle='rgba(2,16,30,.42)';
    ctx.beginPath();ctx.ellipse(mx,mfloor+8,p.w*0.46,15,0,0,6.29);ctx.fill();
    if(p.type==='habitat'){
      drawSpriteBottom(SPR.moduloHabitat,mx,mfloor+6,392,false,0,1);
      if(equip.solar){
        var hg=ctx.createRadialGradient(mx,mfloor-110,20,mx,mfloor-110,330);
        hg.addColorStop(0,'rgba(254,243,199,.17)');hg.addColorStop(1,'transparent');
        ctx.fillStyle=hg;ctx.beginPath();ctx.arc(mx,mfloor-110,330,0,6.29);ctx.fill();
      }
    }else if(p.type==='ext'&&p.id==='doca'){
      drawSpriteBottom(SPR.docaLua,mx,mfloor+8,340,false,0,1);
      ctx.strokeStyle='rgba(94,234,212,.55)';ctx.lineWidth=4;
      ctx.beginPath();ctx.ellipse(mx,mfloor-58,118,38,0,0,6.29);ctx.stroke();
      ctx.fillStyle='rgba(94,234,212,'+(0.4+0.5*Math.abs(Math.sin(time*3)))+')';
      [-118,118].forEach(function(off){
        ctx.beginPath();ctx.arc(mx+off,mfloor-58,6,0,6.29);ctx.fill();
      });
    }else if(p.type==='ext'&&p.id==='transmissor'){
      drawSpriteBottom(SPR.transmissorSpr,mx,mfloor+8,196,false,0,1);
      var tp=(time*0.7)%1;
      ctx.strokeStyle='rgba(94,234,212,'+(0.7-tp*0.7)+')';ctx.lineWidth=3.4;
      ctx.beginPath();ctx.arc(mx,mfloor-218,16+tp*62,0,6.29);ctx.stroke();
      ctx.fillStyle='rgba(94,234,212,'+(0.5+0.5*Math.abs(Math.sin(time*2.8)))+')';
      ctx.beginPath();ctx.arc(mx,mfloor-218,6,0,6.29);ctx.fill();
    }else if(p.type==='ext'&&p.id==='solar'){
      ctx.save();ctx.translate(mx,mfloor+6);ctx.rotate(Math.sin(time*0.22)*0.028);
      ctx.translate(-mx,-(mfloor+6));
      drawSpriteBottom(SPR.painelSolar,mx,mfloor+6,232,false,0,1);
      ctx.restore();
    }else if(p.type==='struct'){
      var def=STRUCT_DEF[p.kind];
      var yBase=mfloor+6;
      if(def.attach)yBase=mfloor-38;
      drawSpriteBottom(SPR[def.spr],mx,yBase,p.w,false,0,1);
      if(p.kind==='cupula'||p.kind==='janela'){
        var wg=ctx.createRadialGradient(mx,mfloor-120,8,mx,mfloor-120,150);
        wg.addColorStop(0,'rgba(254,243,199,.16)');wg.addColorStop(1,'transparent');
        ctx.fillStyle=wg;ctx.beginPath();ctx.arc(mx,mfloor-120,150,0,6.29);ctx.fill();
      }
    }
    /* rotulo proximo / status */
    var status='';
  if(p.type==='habitat')status=equip.solar?' · PEGAR pra entrar':' · sem energia — construa a Boia Solar (B)';
  if(p.type==='ext'&&p.id==='doca')status=modulePowered('doca')?' · recarrega o mini-sub':' · SEM ENERGIA';
    if(p.type==='struct'&&(p.kind==='sala'||p.kind==='cupula'||p.kind==='corredor')&&p.row===0)
      status=' · PEGAR pra entrar';
    var warnStatus=status&&(status.indexOf('sem energia')>=0||status.indexOf('SEM ENERGIA')>=0);
    if(buildUI.active||(warnStatus&&Math.hypot(P.x-mx,P.y-(mfloor-110))<380))
      labelPill(mx,mfloor-p.w*0.62-34,p.nome+status,warnStatus?'#fda4af':'#bae6fd');
  });
  /* fantasma da peca selecionada */
  if(buildUI.active&&buildUI.ctx==='ext'&&buildUI.sel&&buildUI.sel.type!=='info'&&
     buildUI.mode!=='dismantlePick'&&buildUI.mode!=='dismantleTarget'){
    var sel=buildUI.sel,v=buildValidity();
    var gw=extWidth(sel.id||sel.kind);
    var gx2=bx+buildUI.ghostOff,gfloor=floorY(gx2)-(buildUI.ghostRow?ROW_H:0);
    var gspr=sel.type==='struct'?SPR[STRUCT_DEF[sel.kind].spr]:
      sel.id==='doca'?SPR.docaLua:sel.id==='transmissor'?SPR.transmissorSpr:SPR.painelSolar;
    var gcol=v.ok?(v.warn?'#fbbf24':'#4ade80'):'#f43f5e';
    ctx.save();
    ctx.strokeStyle=gcol;ctx.lineWidth=3.4;ctx.setLineDash([11,8]);
    ctx.beginPath();ctx.roundRect(gx2-gw/2-8,gfloor-gw*0.72,gw+16,gw*0.72+16,16);ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle=v.ok?'rgba(74,222,128,.10)':'rgba(244,63,94,.12)';
    ctx.beginPath();ctx.roundRect(gx2-gw/2-8,gfloor-gw*0.72,gw+16,gw*0.72+16,16);ctx.fill();
    ctx.restore();
    drawSpriteBottom(gspr,gx2,gfloor+6,gw,false,0,0.55);
    labelPill(gx2,gfloor-gw*0.72-30,
      (sel.nome||'Peça')+(v.ok?(v.warn?' · pode, com aviso':' · ✓ pode construir'):' · ✕ '+v.reason),
      gcol);
  }
}

/* Boias solares na superficie: balancam nas ondas, cabo com curva e balanco
   descendo ate a base (ou o transmissor), pulso de energia de dia.
   Sem etiqueta no jogo normal; rotulo so no modo construcao. */
function drawSolarBuoys(){
  if(!base)return;
  var tx=base.x,ty=floorY(base.x)-215;
  if(equip.transmissor&&extPos.transmissor){
    var mp=modulePos('transmissor');tx=mp.x;ty=mp.y-70;
  }
  function cable(x,y,alpha){
    var sway=Math.sin(time*0.7+x*0.02)*30;
    var cx=(x+45+tx)/2+sway,cy=(y+88+ty)/2;
    ctx.save();ctx.globalAlpha=alpha;
    ctx.strokeStyle='rgba(10,26,40,.92)';ctx.lineWidth=5;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x+45,y+86);
    ctx.quadraticCurveTo(cx,cy,tx,ty);ctx.stroke();
    ctx.strokeStyle='rgba(251,191,36,.38)';ctx.lineWidth=1.8;
    ctx.beginPath();ctx.moveTo(x+45,y+84);
    ctx.quadraticCurveTo(cx,cy-3,tx,ty-3);ctx.stroke();
    ctx.restore();
    return {cx:cx,cy:cy};
  }
  solarPanels.forEach(function(p,i){
    var x=base.x+p.off;
    if(x<cam.x-320&&tx<cam.x-320)return;
    if(x>cam.x+VW+320&&tx>cam.x+VW+320)return;
    var y=43+Math.sin(time*1.15+p.off*0.01)*5;
    var c=cable(x,y,1);
    if(solarEach()>0){
      var tt=(time*0.14+i*0.37)%1;
      var qx=(1-tt)*(1-tt)*(x+45)+2*(1-tt)*tt*c.cx+tt*tt*tx;
      var qy=(1-tt)*(1-tt)*(y+86)+2*(1-tt)*tt*c.cy+tt*tt*ty;
      ctx.fillStyle='rgba(253,224,71,.95)';
      ctx.beginPath();ctx.arc(qx,qy,3.6,0,6.29);ctx.fill();
    }
    drawSprite(SPR.boiaSolar,x,y,250,false,Math.sin(time*0.9+p.off*0.01)*0.035);
    var bp=0.5+0.5*Math.sin(time*2.6+p.off);
    var bg=ctx.createRadialGradient(x+67,y-39,2,x+67,y-39,44);
    bg.addColorStop(0,'rgba(254,120,120,'+(0.4*bp)+')');
    bg.addColorStop(1,'rgba(254,120,120,0)');
    ctx.fillStyle=bg;ctx.beginPath();ctx.arc(x+67,y-39,44,0,6.29);ctx.fill();
    if(buildUI.active)
      labelPill(x,y-122,'Boia Solar · +'+solarEach()+' agora','#fde68a');
  });
  /* fantasma da boia no modo construcao (guia ate o fundo pra alinhar) */
  if(buildUI.active&&buildUI.ctx==='ext'&&buildUI.sel&&buildUI.sel.id==='solar'&&
     (buildUI.mode==='place'||buildUI.mode==='move')){
    var gx=base.x+buildUI.ghostOff;
    var gy=43+Math.sin(time*1.15+buildUI.ghostOff*0.01)*5;
    var v=buildValidity();
    var gcol=v.ok?'#4ade80':'#f43f5e';
    ctx.save();
    ctx.strokeStyle=gcol;ctx.globalAlpha=0.4;ctx.lineWidth=2.4;ctx.setLineDash([8,9]);
    ctx.beginPath();ctx.moveTo(gx,112);ctx.lineTo(gx,floorY(gx)-14);ctx.stroke();
    ctx.setLineDash([]);ctx.restore();
    cable(gx,gy,0.55);
    drawSprite(SPR.boiaSolar,gx,gy,250,false,Math.sin(time*0.9+buildUI.ghostOff*0.01)*0.035,0.55);
    labelPill(gx,gy-122,'Boia Solar · +40 de dia'+(v.ok?' · ✓ aqui':' · ✕'),gcol);
    labelPill(gx,floorY(gx)-158,'↑ boia solar na superfície aqui',gcol);
  }
}
function drawMarker(m){
  if(m.x<cam.x-140||m.x>cam.x+VW+140)return;
  var cor=m.cor||'#fdba74';
  var pulse=0.5+0.5*Math.sin(time*3+m.ph);
  var g=grad(m.x,m.y-330,m.x,m.y,[[0,'transparent'],[1,cor+'55']]);
  ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(m.x-17,m.y);ctx.lineTo(m.x-5,m.y-330);
  ctx.lineTo(m.x+5,m.y-330);ctx.lineTo(m.x+17,m.y);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(2,16,30,.4)';
  ctx.beginPath();ctx.ellipse(m.x,m.y+48,52,10,0,0,6.29);ctx.fill();
  drawSprite(SPR.marcador,m.x,m.y,96,false,Math.sin(time*1.6+m.ph)*0.03);
  ctx.strokeStyle=cor;ctx.globalAlpha=0.35+0.4*pulse;ctx.lineWidth=2.6;
  ctx.beginPath();ctx.arc(m.x,m.y-58,20+pulse*13,0,6.29);ctx.stroke();ctx.globalAlpha=1;
  if(m.nome&&Math.hypot(P.x-m.x,P.y-m.y)<380)
  labelPill(m.x,m.y-118,' '+m.nome+(m.on?'':' (desligado)'),cor);
}
function drawBait(){
  var bob=Math.sin(time*3.4)*6;
  for(var i=0;i<3;i++){
    var rr2=((time*52+i*46)%138);
    ctx.save();ctx.globalAlpha=Math.max(0,0.4-rr2/138*0.4);
    ctx.strokeStyle='#fda4af';ctx.lineWidth=2.2;
    ctx.beginPath();ctx.arc(bait.x,bait.y+bob,rr2,0,6.29);ctx.stroke();ctx.restore();
  }
  drawSprite(SPR.isca,bait.x,bait.y+bob,92,Math.sin(time*2.2)>0,Math.sin(time*2.6)*0.09);
}
function drawFragment(f){
  if(f.done)return;
  if(f.x<cam.x-160||f.x>cam.x+VW+160||f.y<cam.y-200||f.y>cam.y+VH+160)return;
  var bob=Math.sin(time*2+f.ph)*5,y=f.y+bob;
  var pulse=0.72+0.28*Math.sin(time*3.4+f.ph);
  var g=ctx.createRadialGradient(f.x,y,4,f.x,y,96);
  g.addColorStop(0,'rgba(94,234,212,'+(0.20*pulse)+')');g.addColorStop(1,'rgba(94,234,212,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,y,96,0,6.29);ctx.fill();
  /* sombra no chao quando o fragmento esta perto do fundo */
  var fy=floorY(f.x);
  if(fy-f.y<220){
    ctx.fillStyle='rgba(2,16,30,.34)';
    ctx.beginPath();ctx.ellipse(f.x,fy+6,58,9,0,0,6.29);ctx.fill();
  }
  ctx.save();
  ctx.shadowColor='rgba(94,234,212,.55)';ctx.shadowBlur=10*pulse;
  drawSprite(SPR.fragmentoObj,f.x,y,132,hash(f.x)<0.5,Math.sin(time*1.3+f.ph)*0.03);
  ctx.restore();
  /* sem elipse tracejada de interface em volta do fragmento */
  /* nome do fragmento aparece no prompt ao chegar perto */
}
var NODE_SPRITE={titanio:'depositoTeal',cobre:'depositoCobre',prata:'depositoPrata',
  ouro:'depositoOuro',sal:'depositoQuartzo',quartzo:'depositoQuartzo',rubi:'depositoRoxo',
  fibra:'kelp',cogumelo:'cogumelo',coral:'coral'};
var NODE_W={depositoTeal:114,depositoCobre:110,depositoPrata:112,depositoOuro:112,
  depositoQuartzo:108,depositoRoxo:114,kelp:68,cogumelo:74,coral:82};
function drawNode(n){
  if(n.x<cam.x-120||n.x>cam.x+VW+120||n.y<cam.y-170||n.y>cam.y+VH+120)return;
  var cor=ITEMS[n.item].cor,pulse=0.75+0.25*Math.sin(time*3+n.ph);
  var near=n.charges>0&&Math.hypot(n.x-P.x,n.y-P.y)<108&&!inSub&&!droneMode;
  var sprName=NODE_SPRITE[n.item],img=SPR[sprName];
  /* estagio visual: cheio 1.0 -> parcial 0.85/0.7 -> esgotado fantasma */
  var stage=n.charges>=3?1:(n.charges===2?0.85:(n.charges===1?0.7:0.46));
  var alpha=n.charges>0?1:0.34;
  var w=NODE_W[sprName]*n.s*stage;
  if(n.item==='sal')w*=0.62;
  var shaking=harvest&&harvest.node===n;
  var sx=n.x+(shaking?Math.sin(time*46)*2.4:0);
  var baseY=n.y+34;
  /* sombra de contato + areia/algas assentando o deposito no terreno */
  ctx.fillStyle='rgba(2,16,30,'+(0.25*alpha)+')';
  ctx.beginPath();ctx.ellipse(n.x,baseY-3,w*0.44,11,0,0,6.29);ctx.fill();
  ctx.fillStyle='rgba(222,201,160,'+(0.13*alpha)+')';
  ctx.beginPath();ctx.ellipse(n.x,baseY-1,w*0.52,8,0,0,6.29);ctx.fill();
  if(n.charges>0){
    var g=ctx.createRadialGradient(n.x,n.y-14,2,n.x,n.y-14,62);
    g.addColorStop(0,cor+'33');g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(n.x,n.y-14,62*pulse,0,6.29);ctx.fill();
  }
  if(n.pingT>0&&n.charges>0){
    ctx.strokeStyle='rgba(94,234,212,'+Math.min(0.85,n.pingT)+')';ctx.lineWidth=2.6;
    ctx.beginPath();ctx.arc(n.x,n.y-10,52+Math.sin(time*6+n.ph)*5,0,6.29);ctx.stroke();
  }
  ctx.save();
  if(n.charges>0){ctx.shadowColor=cor;ctx.shadowBlur=15*pulse}
  if(n.kind==='planta')
    drawSwayPlant(img,sx,baseY,w,n.ph,currentAt(n.x)*0.5,alpha,n.item==='fibra'?1.72:1);
  else
    drawSpriteBottom(img,sx,baseY,w,hash(n.x*3)<.5,0,alpha);
  ctx.restore();
  /* broto brilhando quando esta renascendo */
  if(n.charges<n.maxCharges&&Math.sin(time*2.4+n.ph*2)>0.55){
    ctx.fillStyle='rgba(255,255,255,.85)';
    ctx.beginPath();ctx.arc(n.x+16,n.y-30*stage,2.4,0,6.29);ctx.fill();
  }
  if(n.kind!=='planta'&&n.charges>0&&Math.sin(time*1.7+n.ph*3)>0.93){
    ctx.fillStyle='rgba(255,255,255,.9)';
    ctx.beginPath();ctx.arc(n.x+20,n.y-44,2.6,0,6.29);ctx.fill();
  }
  /* anel de progresso da coleta */
  if(shaking){
    ctx.strokeStyle='rgba(94,234,212,.95)';ctx.lineWidth=4;ctx.lineCap='round';
    ctx.beginPath();
    ctx.arc(n.x,n.y-18,54,-Math.PI/2,-Math.PI/2+(harvest.t/harvest.total)*6.283);
    ctx.stroke();
  }else if(near){
    /* alcance indicado por um brilho suave no chao, nao um anel de UI */
    ctx.fillStyle='rgba(224,242,254,'+(0.13+0.07*Math.sin(time*5))+')';
    ctx.beginPath();ctx.ellipse(n.x,baseY-2,w*0.58,10,0,0,6.29);ctx.fill();
  }
}
/* escala corrigida: peixe-bolha e caranguejo bem menores que o mergulhador,
   com variacao por individuo (c.s) */
var CRITTER_W={peixeBolha:54,peixeLanterna:82,arraia:124,medusa:92,tubarao:204,serpente:244,caranguejo:66,
  peixeVeu:76,peixeCoral:74,baiacuAreia:64,sardinhaPrisma:80,peixeBrasa:90,enguiaKelp:208,
  raiaVidro:150,medusaAmbar:96,caranguejoTermal:68,tubaraoCinzas:218,
  cavaloMarinho:56,caranguejoEremita:72};
/* especies com sprite proprio (silhueta unica, cabeca pra esquerda);
   as demais mantem o desenho original */
var SPECIES_SPRITE={peixeVeu:'peixeVeuSpr',peixeCoral:'peixeCoralSpr',
  baiacuAreia:'baiacuSpr',sardinhaPrisma:'sardinhaSpr',peixeBrasa:'peixeBrasaSpr',
  enguiaKelp:'enguiaSpr',raiaVidro:'arraiaAreiaSpr',
  cavaloMarinho:'cavaloSpr',caranguejoEremita:'eremitaSpr'};
var SPECIES_TINT={medusaAmbar:['medusa','#ffe9b0'],
  caranguejoTermal:['caranguejo','#f97316'],tubaraoCinzas:['tubarao','#a8a29e']};
function critterImg(c){
  if(SPECIES_SPRITE[c.type])return SPR[SPECIES_SPRITE[c.type]];
  var v=SPECIES_TINT[c.type];
  return v?tinted(SPR[v[0]],v[1]):SPR[c.type];
}
function critterFacesLeft(c){return !!SPECIES_SPRITE[c.type]}
/* peixe ondulando o corpo: fatias verticais, amplitude maior na cauda */
function drawWarpFish(img,x,y,w,dir,rot,ph,amp,alpha){
  if(!img||!(img.naturalWidth||img.width))return;
  var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,h=w*ih/iw;
  var strips=14,sw=iw/strips,dw=w/strips;
  ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.rotate(rot);
  if(alpha!==undefined)ctx.globalAlpha=alpha;
  for(var i=0;i<strips;i++){
    var t=i/(strips-1); /* 0 cauda (esquerda), 1 cabeca */
    var yOff=Math.sin(ph-(1-t)*4.4)*amp*Math.pow(1-t,1.25);
    var squeeze=1+Math.sin(ph-(1-t)*4.4+1.2)*0.03*(1-t);
    ctx.drawImage(img,i*sw,0,sw+1,ih,-w/2+i*dw,-h*squeeze/2+yOff,dw+1.4,h*squeeze);
  }
  ctx.restore();
}
function drawCritter(c){
  if(c.respawnT>0)return;
  if(c.x<cam.x-260||c.x>cam.x+VW+260||c.y<cam.y-260||c.y>cam.y+VH+260)return;
  var w=CRITTER_W[c.type]*(c.s||1);
  var left=critterFacesLeft(c)?-1:1;
  if(c.type==='medusa'||c.type==='medusaAmbar'){
    var sq=Math.sin(c.swimPh);
    ctx.save();ctx.translate(c.x,c.y);ctx.rotate(Math.sin(time*1.2+c.ph)*0.07);
    ctx.scale(1+sq*0.09,1-sq*0.11);ctx.globalAlpha=c.fade;
    var img=critterImg(c),h=w*(img.naturalHeight||img.height)/Math.max(1,(img.naturalWidth||img.width));
    if(img.naturalWidth||img.width)ctx.drawImage(img,-w/2,-h/2,w,h);
    ctx.restore();
    var mg=ctx.createRadialGradient(c.x,c.y,3,c.x,c.y,74);
    mg.addColorStop(0,c.type==='medusaAmbar'?
      'rgba(251,191,36,'+(0.16+0.09*Math.sin(c.swimPh))+')':
      'rgba(103,232,249,'+(0.14+0.08*Math.sin(c.swimPh))+')');
    mg.addColorStop(1,'transparent');
    ctx.fillStyle=mg;ctx.beginPath();ctx.arc(c.x,c.y,74,0,6.29);ctx.fill();
    return;
  }
  if(c.type==='caranguejo'||c.type==='caranguejoTermal'||c.type==='caranguejoEremita'){
    var fy2=floorY(c.x);
    ctx.fillStyle='rgba(2,16,30,.32)';
    ctx.beginPath();ctx.ellipse(c.x,fy2+4,w*0.4,6,0,0,6.29);ctx.fill();
    drawSprite(critterImg(c),c.x,c.y-Math.abs(Math.sin(c.swimPh))*3,w,
      (c.dir*left)<0,Math.sin(c.swimPh)*0.035,c.fade);
    if(c.type==='caranguejoTermal'){ /* brasas na casca quente */
      ctx.fillStyle='rgba(249,115,22,'+(0.35+0.3*Math.sin(time*3.4+c.ph))+')';
      ctx.beginPath();ctx.arc(c.x-8,c.y-14,4.4,0,6.29);ctx.fill();
      ctx.beginPath();ctx.arc(c.x+12,c.y-9,3.2,0,6.29);ctx.fill();
    }
    return;
  }
  if(c.type==='cavaloMarinho'){
    var bob2=Math.sin(c.swimPh*0.55)*4;
    drawSprite(critterImg(c),c.x,c.y+bob2,w,c.dir<0,
      Math.sin(time*1.4+c.ph)*0.06,c.fade);
    return;
  }
  if(c.type==='arraia'||c.type==='raiaVidro'){
    var flap=1+Math.sin(c.swimPh*1.15)*0.13;
    ctx.save();ctx.translate(c.x,c.y);ctx.scale(c.dir*left,flap);ctx.rotate(c.rot);
    var ai=critterImg(c),ah=w*(ai.naturalHeight||ai.height)/Math.max(1,(ai.naturalWidth||ai.width));
    ctx.globalAlpha=c.fade*(c.type==='raiaVidro'?0.8:1);
    if(ai.naturalWidth||ai.width)ctx.drawImage(ai,-w/2,-ah/2,w,ah);
    ctx.restore();
    return;
  }
  var amp=(c.type==='tubarao'||c.type==='tubaraoCinzas')?8:
    ((c.type==='serpente'||c.type==='enguiaKelp')?11:6.5);
  var alpha=c.fade*(c.type==='baiacuAreia'&&c.buried?0.5:1);
  drawWarpFish(critterImg(c),c.x,c.y,w,c.dir*left,c.rot,c.swimPh*2.1,amp,alpha);
  if(c.type==='baiacuAreia'&&c.buried){
    ctx.fillStyle='rgba(214,201,168,.5)';
    ctx.beginPath();ctx.ellipse(c.x,floorY(c.x)-4,w*0.52,13,0,Math.PI,0);ctx.fill();
  }
  if(c.type==='enguiaKelp'&&Math.hypot(P.x-c.x,P.y-c.y)<300){
    ctx.save();ctx.strokeStyle='rgba(253,224,71,.85)';ctx.lineWidth=2.2;ctx.lineCap='round';
    for(var arc=0;arc<3;arc++){
      var ax=c.x+Math.sin(time*17+arc*2.4)*w*0.3,ay=c.y+Math.cos(time*13+arc)*16;
      ctx.beginPath();ctx.moveTo(ax-16,ay);
      ctx.lineTo(ax-4,ay-9);ctx.lineTo(ax+3,ay+7);ctx.lineTo(ax+17,ay-4);ctx.stroke();
    }
    ctx.restore();
  }
  if((c.windup||0)>0.08){
    ctx.save();
    ctx.font='900 30px system-ui';ctx.textAlign='center';
    ctx.fillStyle='#f43f5e';ctx.shadowColor='rgba(244,63,94,.9)';ctx.shadowBlur=12;
    ctx.fillText('!',c.x,c.y-w*0.42-14+Math.sin(time*18)*2);
    ctx.restore();
  }
  if(c.type==='peixeLanterna'||c.type==='peixeBrasa'){
    var lg=ctx.createRadialGradient(c.x+c.dir*30,c.y,2,c.x+c.dir*30,c.y,52);
    lg.addColorStop(0,c.type==='peixeBrasa'?
      'rgba(249,115,22,'+(0.22+0.1*Math.sin(time*3+c.ph))+')':
      'rgba(253,224,71,'+(0.2+0.1*Math.sin(time*3+c.ph))+')');
    lg.addColorStop(1,'transparent');
    ctx.fillStyle=lg;ctx.beginPath();ctx.arc(c.x+c.dir*30,c.y,52,0,6.29);ctx.fill();
  }
}
function diverFrame(){
  var spd=Math.hypot(P.vx,P.vy);
  if(P.hurtT>0.42)return DIVER.dano;
  if(P.scanT>0)return DIVER.scanner;
  if(P.collectT>0)return DIVER.coletar;
  if(P.dashT>0)return DIVER.dash;
  if(P.vy<-105&&spd>115)return DIVER.subir;
  if(spd>44){
    var seq=[0,1,2,1];
    return DIVER.nado[seq[Math.floor(P.kick*1.35)%4]];
  }
  return DIVER.idle;
}
function drawTrailGhost(t){
  var a=t.life/0.34;
  if(t.inSub){drawSub(t.x,t.y,t.face,t.angle,false,a*0.32);return}
  ctx.save();ctx.translate(t.x,t.y);ctx.scale(t.face,1);ctx.rotate(t.angle);
  ctx.globalAlpha=a*0.34;
  var img=DIVER.dash,w=186,h=w*460/640;
  if(img.complete&&img.naturalWidth)ctx.drawImage(img,-w/2,-h/2,w,h);
  ctx.restore();
}
function drawDiver(){
  var spd=Math.hypot(P.vx,P.vy);
  /* sedimento levantado nadando perto do fundo */
  var flDist=floorY(P.x)-P.y;
  if(spd>70&&flDist<150&&flDist>0){
    for(var si=0;si<5;si++){
      var st=((time*0.9+si/5)%1);
      ctx.save();
      ctx.globalAlpha=0.16*(1-st)*clamp(1-flDist/150,0,1);
      ctx.fillStyle='#d8c9a3';
      ctx.beginPath();
      ctx.ellipse(P.x-P.vx*0.32*st-P.face*40*st,floorY(P.x)-8-st*26,
        16+st*38,6+st*10,0,0,6.29);
      ctx.fill();ctx.restore();
    }
  }
  var bob=spd<44?Math.sin(time*1.7)*5:Math.sin(P.kick*2.2)*2.4;
  ctx.save();ctx.translate(P.x,P.y+bob);
  if(P.dashT>0){
    ctx.save();ctx.scale(P.face,1);ctx.rotate(P.angle);
    var tg=grad(-210,0,-30,0,[[0,'transparent'],[1,'rgba(153,246,228,.45)']]);
    ctx.fillStyle=tg;
    ctx.beginPath();ctx.moveTo(-210,0);ctx.lineTo(-34,-25);ctx.lineTo(-34,25);ctx.closePath();ctx.fill();
    ctx.restore();
  }
  /* virada suave: leve compressao ao trocar de lado; dash estica */
  var squash=P.turnT>0?0.84+0.16*(1-P.turnT/0.26):1;
  var stretch=P.dashT>0?1.13:1;
  ctx.scale(P.face*squash*stretch,2-stretch>1?1:1/Math.sqrt(stretch));
  ctx.rotate(P.angle);
  var img=diverFrame(),w=186,h=w*460/640;
  if(img.complete&&img.naturalWidth)ctx.drawImage(img,-w/2,-h/2,w,h);
  if(P.hurtT>0.42){
    ctx.globalAlpha=0.28;ctx.fillStyle='#f43f5e';
    ctx.beginPath();ctx.ellipse(0,0,w*0.42,h*0.42,0,0,6.29);ctx.fill();
    ctx.globalAlpha=1;
  }
  ctx.restore();
}
function drawSub(x,y,face,angle,piloted,alpha){
  var bob=piloted?Math.sin(time*1.9)*2.2:Math.sin(time*1.3+x*0.01)*4;
  ctx.save();ctx.translate(x,y+bob);
  if(alpha!==undefined)ctx.globalAlpha=alpha;
  /* sprite nasce virado pra esquerda */
  ctx.scale(face<0?1:-1,1);
  ctx.rotate(face<0?-angle:angle);
  var img=SPR.miniSub,w=252,h=w*img.naturalHeight/Math.max(1,img.naturalWidth);
  if(img.complete&&img.naturalWidth)ctx.drawImage(img,-w/2,-h/2,w,h);
  ctx.restore();
  /* energia do mini-sub aparece no prompt ao encostar nele */
}
function drawDrone(){
  var bob=Math.sin(time*2.6)*3;
  /* sinal de radio pro mergulhador */
  ctx.save();
  ctx.strokeStyle='rgba(94,234,212,.28)';ctx.lineWidth=1.8;ctx.setLineDash([4,9]);
  ctx.lineDashOffset=-time*40;
  ctx.beginPath();ctx.moveTo(P.x,P.y-24);ctx.lineTo(drone.x,drone.y+bob);ctx.stroke();
  ctx.setLineDash([]);ctx.restore();
  ctx.save();ctx.translate(drone.x,drone.y+bob);
  ctx.scale(drone.face,1);ctx.rotate(drone.rot);
  var img=SPR.drone,w=142,h=w*img.naturalHeight/Math.max(1,img.naturalWidth);
  if(img.complete&&img.naturalWidth)ctx.drawImage(img,-w/2,-h/2,w,h);
  /* rotores borrados girando */
  ctx.strokeStyle='rgba(224,242,254,.55)';ctx.lineWidth=2.6;ctx.lineCap='round';
  [-52,52].forEach(function(rx){
    var a=time*34+rx;
    ctx.beginPath();
    ctx.moveTo(rx+Math.cos(a)*24,-h/2+6+Math.sin(a)*4);
    ctx.lineTo(rx-Math.cos(a)*24,-h/2+6-Math.sin(a)*4);
    ctx.stroke();
  });
  ctx.fillStyle='rgba(244,63,94,'+(0.4+0.6*Math.abs(Math.sin(time*4)))+')';
  ctx.beginPath();ctx.arc(-8,-h/2-2,4,0,6.29);ctx.fill();
  ctx.restore();
}

/* ================= laço principal ================= */
function resize(){
  DPR=Math.min(qualityLeve?1.25:2,window.devicePixelRatio||1);
  VW=window.innerWidth;VH=window.innerHeight;
  canvas.width=VW*DPR;canvas.height=VH*DPR;
}
window.addEventListener('resize',resize);resize();
cam.x=clamp(P.x-VW/2,0,Math.max(0,W-VW));cam.y=0;
function frame(ts){
  requestAnimationFrame(frame);
  var dt=Math.min(0.05,(ts-lastTs)/1000||0.016);lastTs=ts;
  if(playing&&!modalOpen)update(dt);
  else{
    time+=dt*0.4;
    if(playing&&$('pauseModal').classList.contains('hidden')&&
       $('deathModal').classList.contains('hidden')){
      tickCraftQueue(dt);tickBaseProduction(dt);
    }
    if(typeof updateMachineUI==='function')updateMachineUI();
  }
  draw();
}
requestAnimationFrame(frame);
$('btnStart').onclick=function(){
  audio();sfx.discover();
  $('startScreen').classList.add('hidden');
  $('hud').classList.remove('hidden');
  playing=true;refreshInv();questText();
  toast('Colete Titânio e Quartzo no recife pra construir o habitat no platô');
};
refreshInv();questText();
