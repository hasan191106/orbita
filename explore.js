let detailTab='main',activeLayer=0,tracked='',moonPitch=.57,moonAzimuth=-.25;
let galaxyRunning=false,galaxyProgress=0,skyTime=0,showerIndex=0;
// Rasterisasi mesh segitiga NASA dengan penyangga kedalaman dan koordinat UV.
function loadShape(o){
  if(!o.mesh){
    const buf=Uint8Array.from(atob(MESHES[o.id]),s=>s.charCodeAt(0)).buffer;
    const n=new Uint32Array(buf,0,1)[0],pos=new Float32Array(buf,4,3*n);
    const nor=new Float32Array(buf,4+n*12,3*n),uv=new Float32Array(buf,4+n*24,2*n),idx=new Uint16Array(buf,4+n*32);
    let bound=0;for(let i=0;i<pos.length;i+=3)bound=Math.max(bound,Math.hypot(pos[i],pos[i+1],pos[i+2]));
    o.mesh={n,pos,nor,uv,idx,bound};
  }
  return o.mesh;
}
function meshImage(o,r,angle,light,lat){
  const {n,pos,nor,uv,idx,bound}=loadShape(o);
  const dim=clamp(Math.ceil(2*r*DPR),72,720),rot=Math.round(angle*(r>40?340:30))/(r>40?340:30)*TAU;
  const key=[dim,rot,lat,light].join(':');if(o.cachedMesh?.key===key)return o.cachedMesh.img;
  const img=surface(dim),c=img.getContext('2d'),out=c.createImageData(dim,dim),pix=out.data,tex=texture[o.map];
  const depth=new Float32Array(dim*dim).fill(-Infinity),v=new Float32Array(n*4);
  const co=Math.cos(rot),si=Math.sin(rot),cs=Math.cos(lat),sn=Math.sin(lat),sz=dim*.49/bound;
  const lx=Math.cos(light)*.86,ly=-Math.sin(light)*.86;
  for(let i=0;i<n;i++){
    const j=i*3,k=i*4;
    const x=pos[j]*co+pos[j+2]*si,z=pos[j+2]*co-pos[j]*si,y=pos[j+1];
    v[k]=dim*.5+x*sz;v[k+1]=dim*.5-(y*cs-z*sn)*sz;v[k+2]=z*cs+y*sn;
    const nz=nor[j+2]*co-nor[j]*si,ny=nor[j+1],nx=nor[j]*co+nor[j+2]*si;
    v[k+3]=.14+1.15*Math.sqrt(Math.max(0,lx*nx+ly*(ny*cs-nz*sn)+.51*(nz*cs+ny*sn)));
  }
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*4,b=idx[i+1]*4,d=idx[i+2]*4;
    const ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],dx=v[d],dy=v[d+1];
    const area=(by-dy)*(ax-dx)+(dx-bx)*(ay-dy);
    if(Math.abs(area)<1e-8)continue;
    const xmax=Math.ceil(Math.max(ax,bx,dx)),ymax=Math.ceil(Math.max(ay,by,dy)),xmin=Math.floor(Math.min(ax,bx,dx));
    for(let y=Math.floor(Math.min(ay,by,dy));y<ymax;y++)for(let x=xmin;x<xmax;x++){
      const p=((by-dy)*(x+.5-dx)+(dx-bx)*(y+.5-dy))/area;
      const q=((dy-ay)*(x+.5-dx)+(ax-dx)*(y+.5-dy))/area,s=1-p-q;
      if(p<0||q<0||s<0)continue;
      const z=p*v[a+2]+q*v[b+2]+s*v[d+2],off=x+y*dim;
      if(z<depth[off])continue;
      depth[off]=z;
      const tx=p*uv[a/2]+q*uv[b/2]+s*uv[d/2],ty=p*uv[a/2+1]+q*uv[b/2+1]+s*uv[d/2+1];
      const src=4*(Math.floor((tx-Math.floor(tx))*tex.width)+Math.floor((ty-Math.floor(ty))*tex.height)*tex.width);
      const f=p*v[a+3]+q*v[b+3]+s*v[d+3];
      for(let j=0;j<3;j++)pix[off*4+j]=tex.data[src+j]*f;
      pix[off*4+3]=255;
    }
  }
  c.putImageData(out,0,0);o.cachedMesh={img,key};return img;
}
function drawJets(o,x,y,r,now){
  if(o.distance>4)return;
  const rng=seed(1546);
  ctx.save();ctx.translate(x,y);ctx.rotate(-.3);ctx.globalCompositeOperation='lighter';
  glow(ctx,0,0,2.1*r,'#63e5f8',[[0,.4],[.42,.17],[.66,.047],[1,0]]);
  const g=ctx.createLinearGradient(0,0,r*2.5,0);g.addColorStop(0,'#adf6ff');g.addColorStop(1,'#48a7ff00');
  ctx.strokeStyle=g;
  for(let i=0;i<450;i++){
    const t=(rng()-.5)*r*.72,k=rng()-.5;
    ctx.globalAlpha=.015+rng()*.05;ctx.lineWidth=rng()*1.8;
    ctx.beginPath();ctx.moveTo(0,t);ctx.quadraticCurveTo(r*1.2,t+k*r*.52,r*2.6,t+k*r*1.09);ctx.stroke();
    const a=(rng()+now*.00017)%1;ctx.globalAlpha=(1-a)*.48;
    dot(ctx,r*a*2.5,t+k*r*a,Math.max(.4,rng()*r*.009),'#caf4ff');
  }
  ctx.restore();
}
function chip(x,y,name,color='#f5f4ff'){
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='650 '+(narrow?10.5:12)+'px Manrope';
  const w=ctx.measureText(name).width+18;
  ctx.fillStyle='#0b0f20de';ctx.beginPath();ctx.roundRect(x-w/2,y-11,w,22,9);ctx.fill();
  ctx.fillStyle=color;ctx.fillText(name,x,y);ctx.restore();return w;
}
function layerPalette(o){
  if(o.id==='Sun')return ['#ffc454','#ff7924','#ffab46','#fff4b0'];
  if(['Uranus','Neptune'].includes(o.id))return ['#74d3ff','#3566c7','#5dc3d2','#ffc99e'];
  if(['Jupiter','Saturn'].includes(o.id))return ['#f1cd97','#c77a52','#9186c0','#ffe2aa'];
  return o.layers.length===3?['#b99078','#e35f31','#ffcf66']:['#80afea','#da6136','#ff972d','#ffed8e'];
}
function drawInterior(now,x,y,r){
  const o=focus,colors=layerPalette(o);
  ctx.save();
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();
  drawBody(ctx,o,x,y,r,-2.61,now,true);
  ctx.translate(x,y);
  for(let i=0;i<o.layers.length;i++){
    const radius=o.layers[i][1]*r;
    const g=ctx.createRadialGradient(-radius*.08,-radius*.24,0,0,0,radius);
    g.addColorStop(0,colors[i]);g.addColorStop(.84,colors[i]);g.addColorStop(1,colors[i]+'df');
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,radius,-PI*.52,PI*.52);ctx.closePath();
    ctx.fillStyle=g;ctx.fill();ctx.fillStyle=i===activeLayer?'#ffffff20':'#100f2440';ctx.fill();
    ctx.lineWidth=i===activeLayer?2.2:1;ctx.strokeStyle=i===activeLayer?'#fffada':'#ffffff65';ctx.stroke();
  }
  ctx.restore();
  o.layers.forEach(([name,s],i)=>{
    const d=(s+(o.layers[i+1]?.[1]||0))*.5*r,a=-.97+1.94*i/(o.layers.length-1);
    const x1=x+Math.cos(a)*d,y1=y+Math.sin(a)*d;
    const tx=Math.min(x+r*1.12,narrow?W-68:$('details').getBoundingClientRect().left-64),ty=y+(.48+i-o.layers.length/2)*r*.39;
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(tx,ty);ctx.strokeStyle=i===activeLayer?'#fff':'#e3e1ffa8';ctx.lineWidth=1;ctx.stroke();
    dot(ctx,x1,y1,i===activeLayer?4:2.4,'#fff8e2');
    const width=chip(tx,ty,(i+1)+(narrow?'':'  '+name),i===activeLayer?'#ffdf98':'#e3e6ff');
    targets.push({x:tx,y:ty,w:width,h:25,id:'layer'+i});
  });
  targets.push({id:'pickLayer',x,y,r});
}
function drawMoonSystem(now,x,y){
  const o=focus,list=o.moons,total=list.length;
  const maxR=Math.min(x*.85,narrow?H*.21:H*.332)*detailZoom;
  const r=maxR*(o.id==='Saturn'?.128:.231);
  const sysN=unit(cross(list[0].p,list[0].v)),sysU=unit(cross([0,0,1],sysN)),sysV=unit(cross(sysN,sysU));
  const ca=Math.cos(moonAzimuth),sa=Math.sin(moonAzimuth),st=Math.sin(moonPitch),ct=Math.cos(moonPitch);
  const roll=narrow?-.27:-.19,cr=Math.cos(roll),sr=Math.sin(roll);
  const project=(p,rad)=>{
    let u=dot3(p,sysU),v=dot3(p,sysV),w=dot3(p,sysN);
    let a=(u*ca+v*sa)*rad,b=((-v*ca+u*sa)*st-w*ct)*rad;
    return [x+a*cr-b*sr,y+a*sr+b*cr,(u*sa-v*ca)*ct+w*st];
  };
  const visible=[];
  list.forEach((m,i)=>{
    const k=total===1?.85:(.39+.61*i/(total-1)),rad=k*maxR;
    const u=m.ellipse?.u||unit(m.p),v=m.ellipse?.v||unit(cross(cross(m.p,m.v),u));
    const e=m.ellipse?.e||0;
    // Jarak orbit ditata menurut urutan satelit, dengan variasi radial dipadatkan.
    const radius=ratio=>rad*(1+.18*(ratio-1));
    ctx.beginPath();
    for(let j=0;j<=160;j++){
      const a=TAU*j/160,c=Math.cos(a);
      const q=add(mul(u,c),mul(v,Math.sin(a)));
      const [px,py]=project(q,radius((1-e*e)/(1+e*c)));ctx.lineTo(px,py);
    }
    ctx.strokeStyle=m.id===hover?'#e2dfffaa':m.retro?'#f0bd795e':'#acbdff4a';
    if(m.retro)ctx.setLineDash([4,5]);ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([]);
    const [xx,yy,depth]=project(unit(m.p),radius(m.ellipse?m.distance*AU/m.axis:1));
    visible.push({...m,x:xx,y:yy,depth,radius:m.r*clamp(maxR/266,.59,1.44)});
  });
  visible.sort((a,b)=>a.depth-b.depth);
  const rects=[{x,y,w:r*2,h:r*2}];
  function renderMoon(m){
    const {x,y,radius:mr,id}=m;
    if(id===hover){ctx.strokeStyle='#dbcfff';ctx.beginPath();ctx.arc(x,y,mr+4,0,TAU);ctx.stroke()}
    drawBody(ctx,bodies[id],x,y,mr,-2.5,now);
    rects.push({x,y,w:mr*2,h:mr*2});
    targets.push({id,x,y,r:Math.max(12,mr+2)});
  }
  visible.filter(m=>m.depth<0).forEach(renderMoon);
  drawBody(ctx,o,x,y,r,-2.5,now);
  visible.filter(m=>m.depth>=0).forEach(renderMoon);
  for(const m of visible)if(m.depth>=0||Math.hypot(m.x-x,m.y-y)>r*.95)label(m,rects);
}
let sunPaths;
function drawMotion(now,x,y){
  const k=Math.min(x*.83,H*(narrow?.19:.291))*detailZoom,unitR=k/2.65;
  const a=Math.cos(spin*TAU),b=Math.sin(spin*TAU);
  const xy=p=>[x+(a*p[0]+b*p[1])*AU*unitR/695700,y+(b*p[0]-a*p[1])*AU*unitR/695700];
  for(let i=1;i<=3;i++){
    ctx.beginPath();ctx.arc(x,y,i*unitR,0,TAU);ctx.strokeStyle='#c3c5ff38';ctx.lineWidth=1;ctx.setLineDash([3,6]);ctx.stroke();ctx.setLineDash([]);
    if(!narrow)chip(x-i*unitR,y,i+' R☉','#c7c2df');
  }
  if(!sunPaths||Math.abs(sim-sunPaths.ms)>DAY*30){
    const points=[];
    for(let i=-360;i<=360;i++)points.push(solarBary(sim+i*12*365.25*DAY/360).p);
    sunPaths={ms:sim,points};
  }
  for(let i=0;i<2;i++){
    ctx.beginPath();ctx.lineWidth=1.65;ctx.strokeStyle=i?'#bdafffce':'#ffd497';
    if(i)ctx.setLineDash([4,4]);
    for(let j=i*360;j<=360+i*360;j++)ctx.lineTo(...xy(sunPaths.points[j]));
    ctx.stroke();ctx.setLineDash([]);
  }
  const [sx,sy]=xy(bodies.Sun.bary);
  ctx.save();ctx.globalAlpha=.8;drawBody(ctx,bodies.Sun,sx,sy,unitR,0,now);ctx.restore();
  dot(ctx,sx,sy,4,'#784327');dot(ctx,sx,sy,2,'#fff8c2');
  ctx.strokeStyle='#9df9ee';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,7,0,TAU);ctx.stroke();
  dot(ctx,x,y,3.5,'#7dffda');chip(x,y+23,'Pusat massa','#9effed');
  chip(sx,sy+(sy>y?1:-1)*(unitR*.52),'Matahari','#ffda9b');
}

const showers=[
  ['Perseid','12–13 Agustus','59 km/s','Butiran debu Swift–Tuttle berpijar saat masuk atmosfer. Jejaknya tampak menyebar dari arah rasi Perseus.','Swift','#8cd3ff'],
  ['Orionid','20–21 Oktober','66 km/s','Debu Komet Halley menghasilkan meteor cepat dengan jejak yang dapat tertinggal selama beberapa detik.','Halley','#b9b2ff'],
  ['Taurid','Awal November','≈ 29 km/s','Pecahan dalam aliran debu yang terkait dengan Encke bergerak relatif lambat. Beberapa tampak sebagai bola api terang.','Encke','#ffc888']
];
let mountain,meteorites=[],radiant=[.38,.37];
function horizon(){
  if(mountain?.width===scene.width&&mountain?.height===scene.height)return;
  mountain=surface(scene.width,scene.height);const c=mountain.getContext('2d'),r=seed(136);
  c.scale(DPR,DPR);
  const grad=c.createLinearGradient(0,0,0,H);
  for(const [p,col] of [[0,'#00021b3d'],[.36,'#0a235814'],[.59,'#5868bb44'],[.75,'#8475bc9f'],[.86,'#edb4a9ed'],[1,'#16152c']])grad.addColorStop(p,col);
  c.fillStyle=grad;c.fillRect(0,0,W,H);
  glow(c,W*.4,H*.94,W*.5,'#ffa47b',[[0,.7],[.65,.04],[1,0]]);
  for(let j=0;j<5;j++){
    const col=['#55517f','#373761','#222748','#10192d','#050a15'][j];
    const height=x=>H*(.756+j*.045-.079*Math.cos(x/W*TAU+j*.32)-.16*(fractal(x/180+j*7,15+j)-.54)-.034*noise(x/28,20*j));
    c.fillStyle=col;c.beginPath();c.moveTo(0,H);
    for(let x=0;x<W+4;x+=2)c.lineTo(x,height(x));
    c.lineTo(W,H);c.fill();
    if(j>=2){
      for(let x=0;x<W;x+=.65+r()*3){
        const y=height(x)+3,h=(.25+r()**2)*[0,0,.016,.045,.095][j]*H;
        c.fillRect(x,y-h,.95,h+1);
        for(let k=0;k<5;k++){
          const center=y-h+(k*.155)*h,w=h*(.035+.017*k);
          c.beginPath();c.moveTo(x,center);c.lineTo(x-w,center+.33*h);c.lineTo(x,center+.27*h);c.lineTo(x+w,center+.33*h);c.fill();
        }
      }
    }
  }
}
function burst(n=18,tx,ty){
  for(let i=0;i<n;i++){
    const r=Math.random,a=TAU*r(),x=radiant[0]*W,y=radiant[1]*H;
    const px=tx===undefined?r()*W:tx+(r()-.5)*W*.18,py=ty===undefined?H*(.11+.56*r()):ty+(r()-.5)*H*.13;
    const dir=Math.hypot(px-x,py-y)<12?a:Math.atan2(py-y,px-x),v=(.45+.72*r())*(showerIndex===2?.62:1);
    const length=(.13+.18*r())*Math.min(1.1*H,W);
    meteorites.push({t:skyTime+(n>1?r()*1.3-.23:0),life:1.05/v,px,py,dir,length,width:.6+r()**3*1.9});
  }
}
function drawMeteorSky(){
  horizon();ctx.save();ctx.globalCompositeOperation='lighter';
  const x=radiant[0]*W,y=radiant[1]*H,col=showers[showerIndex][5];
  glow(ctx,x,y,.4*Math.min(H,W),col,[[0,.16],[.35,.05],[1,0]]);
  ctx.globalAlpha=.65;ctx.drawImage(sky,0,0,W,H);ctx.globalAlpha=1;
  for(const m of meteorites){
    const p=(skyTime-m.t)/m.life;
    if(p<0||p>1)continue;
    const d=m.length*(p-.42),l=m.length*(.18+.46*p);
    ctx.save();ctx.translate(m.px,m.py);ctx.rotate(m.dir);ctx.translate(d,0);
    ctx.globalAlpha=Math.sin(PI*p)**.66;
    const g=ctx.createLinearGradient(-l,0,0,0);
    g.addColorStop(0,col+'00');g.addColorStop(.7,col+'af');g.addColorStop(1,'#fff9ed');
    ctx.strokeStyle=g;ctx.lineCap='round';ctx.lineWidth=m.width;
    ctx.beginPath();ctx.moveTo(-l,0);ctx.lineTo(0,0);ctx.stroke();
    ctx.globalAlpha*=.22;ctx.lineWidth=m.width*3.2;ctx.stroke();
    ctx.globalAlpha*=3.5;
    glow(ctx,0,0,10*m.width,col,[[0,.88],[.16,.36],[1,0]]);
    dot(ctx,0,0,m.width*1.25,'#ffffed');
    if(m.width>1.3)for(let k=0;k<16;k++)dot(ctx,-p*k*2,Math.sin(k*89)*p*k*.38,.84,col);
    ctx.restore();
  }
  ctx.restore();ctx.drawImage(mountain,0,0,W,H);
  if(opts.names){
    ctx.strokeStyle=col;ctx.beginPath();ctx.arc(x,y,9,0,TAU);ctx.stroke();dot(ctx,x,y,2,col);
    chip(x,y+28,'Radian '+showers[showerIndex][0],col);
  }
}
function tickScene(dt){
  if(mode==='meteor'&&!paused){
    const elapsed=Math.min(100,dt)*.001;skyTime+=elapsed;
    meteorites=meteorites.filter(m=>skyTime<m.t+m.life);
    if(Math.random()<elapsed*(+$('density').value*1.7))burst(1);
    dirty=true;
  }
  if(mode==='galaxy'&&galaxyRunning&&!paused){
    galaxyProgress=Math.min(1,galaxyProgress+Math.min(dt,150)/23000);dirty=true;
    if(galaxyProgress===1)galaxyRunning=false;
    syncTrip();
  }
}
function syncTrip(){
  $('galacticTrip').textContent=galaxyRunning?'Hentikan tur Matahari':galaxyProgress?'Ulangi tur Matahari':'Putar orbit Matahari';
  if(mode==='galaxy'){
    $('sceneHint').hidden=!galaxyProgress;
    $('sceneHint').textContent='Tur ilustratif  ·  '+number(galaxyProgress*230,1)+' dari 230 juta tahun';
  }
}
function chooseShower(index){
  showerIndex=index;
  const [name,peak,vel,description,id]=showers[index];
  Array.from($('showers').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  $('peak').textContent=peak;$('velocity').textContent=vel;$('showerNote').textContent=description;
  $('parentComet').textContent='Jelajahi '+bodies[id].name+'  ↗';$('parentComet').onclick=()=>showObject(id);
  meteorites=[];burst(24);dirty=true;
}
function plotVisit(o){
  setTime(Date.parse(o.near+'T00:00:00Z'));updatePositions(sim);exitDetail();tracked=o.id;
  opts.scale=$('scale').checked=false;opts.comets=$('comets').checked=true;updateLayers();resetCamera();
  goal.yaw=o.id==='Halley'?(narrow?.9:.55):-.25-Math.atan2(o.p[1],o.p[0]);
  goal.pitch=narrow?.81:.59;goal.zoom=o.id==='Halley'?.97:narrow?1.16:1.51;
}


function element(parent,tag,text,cls){
  const e=document.createElement(tag);if(cls)e.className=cls;
  if(text)e.textContent=text;parent.append(e);return e;
}
function action(parent,text,fn){const b=element(parent,'button',text,'action');b.onclick=fn;return b}
function rowList(rows){
  return rows.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('');
}
function showFacts(){
  if(!focus)return;
  if(detailTab==='main')$('facts').innerHTML=rowList(facts(focus,sim));
  if(detailTab==='motion')$('solarData').innerHTML=rowList([
    ['Jarak ke pusat massa',number(focus.offset)+' km'],['Laju terhadap pusat massa',number(focus.speed*1000,2)+' m/s'],
    ['Rotasi ekuator','≈ 25 hari'],['Rotasi kutub','≈ 36 hari']
  ]);
  if(detailTab==='moons'&&$('modelNote'))$('modelNote').textContent='Jarak dan ukuran disesuaikan agar satelit terlihat.'+(focus.moons.some(m=>m.retro)?' Garis putus-putus menandai orbit retrograd.':'');
}
function selectTab(tab){
  detailTab=tab;detailZoom=1;spin=latitude=0;moonPitch=.57;moonAzimuth=-.25;
  const o=focus,p=o.profile,panel=$('inspector'),extra=$('extra');
  $('infoMain').hidden=tab!=='main';panel.hidden=tab==='main';
  for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.tab===tab);
  panel.replaceChildren();extra.replaceChildren();
  const special=$('special');special.hidden=true;
  const quick=(text,fn)=>{special.hidden=false;special.textContent=text;special.onclick=fn};
  $('sceneHint').hidden=false;
  $('sceneHint').textContent='Seret untuk memutar · Gulir untuk memperbesar';
  if(tab==='main'){
    if(o.parent){
      quick('Kembali ke sistem '+bodies[o.parent].name,()=>showObject(o.parent,'moons'));
      if(o.proxy)element(extra,'p','Permukaan ilustratif. Data orbit menggunakan tabel JPL.');
      if(o.extrapolated)element(extra,'p','Di luar cakupan tabel JPL. Posisi diperkirakan dengan periode orbit.');
    }
    if(o.comet){
      quick('Dekati Matahari · '+o.near.slice(0,4),()=>plotVisit(o));
      if(o.shower)action(extra,'Lihat meteor '+o.shower,()=>{toMode('meteor');chooseShower(showers.findIndex(s=>s[0]===o.shower))});
      element(extra,'p','Ekor mengarah menjauhi Matahari. Model menampilkannya saat jarak komet kurang dari 4 SA. Bentuk inti merupakan ilustrasi.');
    }
    if(o.id==='Sun'){
      quick('Lihat gerak terhadap pusat massa',()=>selectTab('motion'));
      action(extra,'Cuaca antariksa NOAA',()=>$('weather').click());
    }
    if(p){
      if(o.moons.length)quick('Jelajahi '+o.moons.length+' satelit'+(o.moons.length>2?' pilihan':''),()=>selectTab('moons'));
      else element(extra,'p',o.name+' tidak memiliki satelit alami.');
      if(o.id==='Earth')action(extra,'Amati hujan meteor',()=>toMode('meteor'));
      if(o.id in detailFlags){
        const label=()=>o.id==='Venus'?(detailFlags.Venus?'Lihat permukaan di balik awan':'Kembalikan lapisan awan'):
          o.id==='Earth'?(detailFlags.Earth?'Sembunyikan awan':'Tampilkan awan'):
          (detailFlags[o.id]?'Sembunyikan cincin':'Tampilkan cincin');
        const toggle=action(extra,label(),()=>{detailFlags[o.id]=!detailFlags[o.id];toggle.textContent=label();dirty=true});
      }
      action(extra,'Percepat rotasi',()=>setRate(o.id==='Venus'?604800:o.id==='Mercury'?86400:3600));
    }
    if(o.id==='Earth')action(extra,'Amati langit dari Bumi',()=>toMode('dome'));
    else if(skyIndex.has(o.id))action(extra,'Temukan di langit',()=>{toMode('dome');chooseSky(skyIndex.get(o.id))});
  }else if(tab==='profile'){
    element(panel,'dl').innerHTML=rowList([
      ['Massa',number(p.mass,p.mass<1?4:3)+' × 10²⁴ kg'],
      ['Gravitasi ekuator',number(p.gravity,2)+' m/s²'],['Massa jenis',number(p.density,3)+' g/cm³'],
      ['Kecepatan lepas',number(p.escape,2)+' km/s'],['Kemiringan sumbu',number(p.tilt,p.tilt<1?3:2)+'°'],
      ['Suhu '+(p.mass>10?'pada 1 bar':'rata-rata'),'≈ '+number(p.temp)+' °C'],
      ['Arah rotasi',o.day<0?'Retrograd':'Prograd'],['Diameter relatif',number(o.diam/12742,2)+' × Bumi']]);
    for(const [label,body] of [['Atmosfer',p.air],['Ciri khas',p.land],['Misi penjelajahan',p.mission]]){
      element(panel,'h3',label);element(panel,'p',body);
    }
    const source=element(panel,'a','Baca di NASA Science ↗');
    const key=o.id.toLowerCase();
    source.href='https://science.nasa.gov/'+key+'/'+(['venus','neptune'].includes(key)?key+'-':'')+'facts/';source.target='_blank';source.rel='noopener';
  }else if(tab==='structure'){
    $('sceneHint').textContent='Pilih lapisan pada penampang untuk melihat fungsinya';
    element(panel,'p','Penampang skematis dari luar ke pusat. Ketebalan dan warna diilustrasikan.');
    const list=element(panel,'div',null,'strata');
    const colors=layerPalette(o);
    o.layers.forEach(([name],i)=>{
      const b=element(list,'button');element(b,'b').style.background=colors[i];
      element(b,'span',name);element(b,'small',String(i+1).padStart(2,'0'));b.onclick=()=>pickLayer(i);
    });
    element(panel,'h3').id='layerTitle';element(panel,'p').id='layerBody';pickLayer(0);
  }else if(tab==='moons'){
    $('sceneHint').textContent='Klik bulan untuk melihat permukaannya · Seret untuk mengubah sudut';
    element(panel,'p',o.moons.length+' satelit '+(o.moons.length>2?'pilihan ':'')+'berurutan dari yang terdekat dengan '+o.name+'.');
    action(panel,'Gerakkan orbit · 1 jam/dtk',()=>setRate(3600));
    const group=element(panel,'div',null,'moonButtons');
    for(const m of o.moons){
      const b=element(group,'button'),c=element(b,'canvas');c.width=120;c.height=90;
      if(mapsReady)drawBody(c.getContext('2d'),m,60,45,36,-2.4,0,false,true);
      element(b,'span',m.name);b.onclick=()=>showObject(m.id);
    }
    element(panel,'p').id='modelNote';
  }else if(tab==='motion'){
    $('sceneHint').textContent='Garis penuh  ·  12 tahun lalu     /     Putus-putus  ·  12 tahun mendatang';
    element(panel,'p','Planet menarik Matahari sehingga pusatnya bergerak mengitari pusat massa bersama. Setiap lingkaran berselisih satu jari-jari Matahari.');
    action(panel,'Gerakkan Matahari · 1 tahun/dtk',()=>setRate(31557600));
    action(panel,'Putar permukaan · 1 hari/dtk',()=>{selectTab('main');setRate(86400)});
    action(panel,'Ikuti orbit di Bima Sakti ↗',()=>{toMode('galaxy');startTrip()});
    element(panel,'dl').id='solarData';
  }
  showFacts();$('details').scrollTop=0;dirty=true;
}
function pickLayer(i){
  activeLayer=i;const [name,,text]=focus.layers[i];
  $('layerTitle').textContent=name;$('layerBody').textContent=text;
  document.querySelectorAll('.strata button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  dirty=true;
}
function showObject(id,tab='main'){
  if(id==='local'){toMode('solar');return}
  if(id.startsWith('layer')){pickLayer(Number(id.slice(5)));return}
  if(mode!=='solar')toMode('solar');
  focus=bodies[id];closeMenus();hover=null;
  const list=focus.parent?bodies[focus.parent].moons:focus.comet?catalog.filter(o=>o.comet):solarObjects.filter(o=>!o.parent&&!o.comet);
  const i=list.indexOf(focus),prev=list[(i+list.length-1)%list.length],next=list[(i+1)%list.length];
  $('details').hidden=false;$('layers').hidden=true;$('viewer').classList.add('focused');
  $('objectName').textContent=focus.name;$('kind').textContent=(focus.kind+(focus.code?' · '+focus.code:'')).toUpperCase();
  $('blurb').textContent=focus.description;
  $('prev').parentElement.hidden=list.length<2;
  $('prev').hidden=list.length===2;
  $('prev').lastChild.textContent=prev.name;$('next').firstChild.textContent=next.name;
  $('prev').onclick=()=>showObject(prev.id,tabFor(prev));$('next').onclick=()=>showObject(next.id,tabFor(next));
  const tabs=[['main','Orbit']];
  if(focus.profile)tabs.push(['profile','Profil']);
  if(focus.layers)tabs.push(['structure','Struktur']);
  if(focus.moons?.length)tabs.push(['moons','Bulan ('+focus.moons.length+')']);
  if(id==='Sun')tabs.push(['motion','Gerak']);
  $('tabs').replaceChildren();
  if(tabs.length>1)for(const [key,title] of tabs){
    const b=element($('tabs'),'button',title);b.dataset.tab=key;b.onclick=()=>selectTab(key);
  }
  selectTab(tab);
}
function tabFor(o){
  if(detailTab==='profile'&&o.profile||detailTab==='structure'&&o.layers||detailTab==='moons'&&o.moons?.length)return detailTab;
  return 'main';
}
function startTrip(){
  if(paused)backNow();
  galaxyProgress=0;galaxyRunning=true;syncTrip();dirty=true;
}
function interact(x,y){
  if(mode==='dome'){chooseSky(skyIndex.get(hit(x,y)));return}
  if(mode==='meteor'){
    if(paused)$('play').click();
    burst(9,x,y);return;
  }
  const id=hit(x,y);
  if(id==='pickLayer'){
    const target=targets.find(t=>t.id===id);
    if(x>=target.x){
      const d=Math.hypot(x-target.x,y-target.y)/target.r;
      let i=0;while(i+1<focus.layers.length&&focus.layers[i+1][1]>d)i++;
      pickLayer(i);
    }
  }else if(id)showObject(id);
}

