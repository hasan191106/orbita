const scene=$('scene'), ctx=scene.getContext('2d'),sky=$('sky');
const opts={paths:true,belt:true,names:true,dust:true,scale:false,comets:true};
const ringed=['Jupiter','Saturn','Uranus','Neptune'];
const detailFlags={Earth:true,Venus:true,Jupiter:true,Saturn:true,Uranus:true,Neptune:true};
const solarCam=()=>({yaw:.78,pitch:.46,zoom:1});
const galaxyCam=()=>({yaw:.25,pitch:.68,zoom:1});
let cam=solarCam(),goal={...cam},W,H,DPR,narrow,base,cx,cy,roll,mode='solar',focus=null;
let spin=0,latitude=0,detailZoom=1,hover=null,targets=[],dirty=true,sim=Date.now(),live=true,speed=1,paused=false;
let texture={},mapsReady=false;
function surface(w,h=w){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function seed(s){
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
}
function glow(c,x,y,r,color,stops){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  for(const [p,alpha] of stops)g.addColorStop(p,color+Math.round(clamp(alpha,0,1)*255).toString(16).padStart(2,'0'));
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
async function loadTextures(){
  const maxWidth=narrow?1024:1536;
  async function decode([key,data]){
    const im=new Image();im.src=data;await im.decode();
    const limit=key==='starmap'?(narrow?2048:4096):/^[A-Z]/.test(key)?1024:maxWidth;
    const scale=Math.min(1,limit/Math.max(im.width,im.height));
    const c=surface(Math.round(im.width*scale),Math.round(im.height*scale)),g=c.getContext('2d');
    g.drawImage(im,0,0,c.width,c.height);
    texture[key]=g.getImageData(0,0,c.width,c.height);
    im.src='';c.width=1;
  }
  const queue=Object.entries(TEXTURES);
  while(queue.length)await Promise.all(queue.splice(0,2).map(decode));
  mapsReady=true;dirty=true;
}
// Interpolasi derau untuk filamen tipis dalam debu galaksi.
const rand=seed(121);
const noiseTable=Float32Array.from({length:65536},rand);
function noise(x,y){
  let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
  u=u*u*(3-2*u);v=v*v*(3-2*v);
  const a=(i+256*j)&65535,b=(a+256)&65535,n=noiseTable;
  return (n[a]*(1-u)+n[(a+1)&65535]*u)*(1-v)+(n[b]*(1-u)+n[(b+1)&65535]*u)*v;
}
function fractal(x,y){
  let s=0,f=.53;
  for(let i=0;i<7;i++){
    s+=f*noise(x,y);const q=x;
    x=x*1.67-y*1.37+10;y=1.37*q+1.67*y+4;f*=.54;
  }
  return s;
}
function background(){
  const g=sky.getContext('2d'),r=seed(17631);
  g.setTransform(DPR,0,0,DPR,0,0);
  g.fillStyle='#03040c';g.fillRect(0,0,W,H);
  if(opts.dust){
    const w=Math.round(Math.min(1300,W)),h=Math.round(w*H/W);
    const c=surface(w,h),t=c.getContext('2d'),a=t.createImageData(w,h),data=a.data;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=i/w,y=j/h,k=(i+j*w)*4, u=x*5.4,v=y*4.3;
      const swirl=noise(u*.7+23,v*.7)*.46;
      const f=fractal(u+swirl+114,v+swirl);
      const fog=fractal(2*u+1.9*f,2*v+.96*f+11);
      const d=y+.62*x-.77+.23*(f-.51);
      const band=Math.exp(-d*d*28);
      const b=Math.pow(Math.max(0,.28+fog*.98-f*.51),3.3)*band;
      const m=(.24+.76*Math.abs(x-.5)*2);
      const deep=Math.max(0,f-.35)*m, blue=noise(u*.6+15,v*.6+6);
      const lum=Math.max(0,(r()-.36)*2.4);
      data[k]=3+deep*16+b*(71-blue*43)*m+lum;
      data[k+1]=4+deep*19+b*50*m+lum;
      data[k+2]=11+deep*41+b*(88+blue*48)*m+lum;
      data[k+3]=255;
    }
    t.putImageData(a,0,0);g.drawImage(c,0,0,W,H);
  }
  g.globalCompositeOperation='lighter';
  const count=W*H/195;
  for(let i=0;i<count;i++){
    const x=r()*W,y=r()*H,f=Math.pow(r(),9),size=.27+r()*.34+f*.64;
    const color=['#abcfff','#e0eaff','#ffdfb6','#a09aff','#ebf4ff'][Math.floor(r()*5)];
    g.globalAlpha=.1+r()*.39+f*.39;
    if(f>.79)glow(g,x,y,size*5,color,[[0,.42],[.23,.16],[1,0]]);
    if(size<.54){g.fillStyle=color;g.fillRect(x,y,size*1.65,size*1.65)}
    else dot(g,x,y,size*.78,color);
    if(f>.981){
      g.fillStyle=color;g.globalAlpha=.36;g.fillRect(x-.29,y-3.6,.58,7.2);g.fillRect(x-2.7,y-.25,5.4,.5);
    }
  }
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
}
function resize(){
  W=innerWidth;H=innerHeight;DPR=Math.min(2,devicePixelRatio||1);
  narrow=W<=740&&!(H<=600&&W>H);
  for(const el of [scene,sky]){el.width=Math.round(W*DPR);el.height=Math.round(H*DPR)}
  ctx.setTransform(DPR,0,0,DPR,0,0);
  base=narrow?Math.min(W/795,H/1030):Math.min(W/1450,H/850);
  cx=W*.5;cy=H*(narrow?.525:.527);roll=narrow?-.75:-.15;
  background();dirty=true;
}
// Rona cakram dan atmosfer dihitung dari normal bola, bujur, lintang dan arah cahaya.
function globe(o,r,angle,light,lat,large=false){
  const n=large?clamp(Math.ceil(r*DPR*2/24)*24,180,840):clamp(Math.ceil(r*DPR*2.6/10)*10,48,340);
  const turn=Math.round(angle*(large?360:55))/(large?360:55);
  const dir=Math.round(light*32)/32;
  const modeKey=large&&detailTab==='main'&&detailFlags[o.id]===false;
  const key=[n,turn,dir,lat.toFixed(3),modeKey].join('/');
  if(o.cache?.key===key)return o.cache.c;
  const c=surface(n),g=c.getContext('2d'),img=g.createImageData(n,n),pix=img.data;
  const map=texture[o.id==='Venus'&&modeKey?'venus_surface':o.map],data=map.data,night=texture.earth_nightmap.data,cloud=texture.earth_clouds.data;
  const earth=o.id==='Earth',sun=o.id==='Sun',gas=['Jupiter','Saturn','Uranus','Neptune'].includes(o.id);
  const tilt=o.tilt*PI/180,ct=Math.cos(tilt),st=Math.sin(tilt),cl=Math.cos(lat),sl=Math.sin(lat);
  const lx=Math.cos(dir)*.88,ly=Math.sin(dir)*.88;
  const col=[1,3,5].map(i=>parseInt(o.color.slice(i,i+2),16));
  const boost=({Mercury:1.55,Moon:1.38,Earth:1.35,Mars:1.22,Venus:1.22,Neptune:1.3,Jupiter:1.2,Saturn:1.18,Halley:.84,Ceres:1.12})[o.id]||1.1;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,z2=1-x*x-y*y;
    if(z2<0)continue;
    const z=Math.sqrt(z2),u=x*ct+y*st,v=-x*st+y*ct;
    const tx=.5+Math.atan2(u,z*cl-v*sl)/TAU+turn;
    const ty=.5+Math.asin(clamp(v*cl+z*sl,-1,1))/PI;
    const a=(Math.floor((tx-Math.floor(tx))*map.width)+Math.min(map.height-1,Math.floor(ty*map.height))*map.width)*4,b=(i+j*n)*4;
    let lit=lx*x+ly*y+z*.47;
    const ramp=Math.pow(Math.max(0,lit),.6);
    const power=(.085+.97*ramp+.125*z)*boost;
    const rim=(1-z)**(earth?2.35:3.8)*(.32+Math.max(0,lit)*.8);
    const clouds=earth&&!modeKey?Math.min(1,cloud[a]/222):0;
    const grey=data[a]*.27+data[a+1]*.56+data[a+2]*.17;
    for(let f=0;f<3;f++){
      let channel=data[a+f];
      if(sun){
        const granules=noise(i*.33,j*.33);
        const t=(grey-116)*1.13+(granules-.5)*28;
        channel=[266+t*.28,133+t*.89+z*40,21+t*.66+z*14][f]+(1-z)**5*[19,87,106][f];
      }else{
        channel+=(channel-grey)*(gas?.36:.17);
        if(earth)channel=channel*(1-clouds)+244*clouds;
        channel=channel*power+col[f]*rim*(earth?.98:gas?.4:.25);
        if(earth)channel+=night[a+f]*Math.max(0,-lit)*1.3+[3,13,34][f]*(z*.6+ramp*.7);
        if(o.id==='Mars')channel*=[1.16,.86,.8][f];
        if(o.id==='Uranus')channel*=[.84,1.08,1.15][f];
        if(o.id==='Jupiter')channel*=[1.08,1.01,.91][f];
      }
      if(!sun&&channel>178)channel=178+76*(1-Math.exp(-(channel-178)/86));
      pix[b+f]=channel;
    }
    pix[b+3]=Math.min(255,z2*n*80);
  }
  g.putImageData(img,0,0);o.cache={key,c};return c;
}
function rings(c,r,front){
  c.save();c.rotate(-24*PI/180);c.scale(1,.302);
  const rng=seed(3735);
  for(let i=0;i<170;i++){
    const d=1.19+i*.0069;
    let opacity=d<1.48?.28:d<1.96?.91:d<2.04?.075:d<2.28?.63:.22;
    if(d>2.2&&d<2.22)opacity=.17;
    c.strokeStyle='rgba(255,227,183,'+opacity*(.4+rng()*.57)+')';
    c.lineWidth=.009*r+.15;c.beginPath();c.arc(0,0,d*r,front?0:PI,front?PI:TAU);c.stroke();
  }
  c.restore();
}
function thinRings(c,o,r,front){
  const bands=o.id==='Uranus'?[1.61,1.65,1.67,1.73,1.77,1.88,1.91,1.98,2.02]:o.id==='Neptune'?[1.7,1.96,2.15,2.41,2.5]:[1.53,1.65,1.69,1.76,1.8];
  c.save();c.rotate(o.tilt*DEG);c.scale(1,o.id==='Uranus'?.35:.19);
  bands.forEach((b,j)=>{
    c.beginPath();c.arc(0,0,r*b,front?0:PI,front?PI:TAU);
    c.lineWidth=j===bands.length-1?2.7:1.5;
    c.strokeStyle=o.id==='Jupiter'?'#ffe2c53b':o.id==='Neptune'?'#b9caff66':'#d0f7ff93';c.stroke();
  });
  c.restore();
}
function corona(c,r,now){
  c.save();c.globalCompositeOperation='lighter';
  glow(c,0,0,4.8*r,'#ff7520',[[0,1],[.2,.62],[.24,.38],[.33,.16],[.53,.064],[1,0]]);
  glow(c,0,0,1.62*r,'#ff9b23',[[0,.97],[.6,.86],[.65,.55],[.72,.17],[1,0]]);
  const rng=seed(638);
  for(let i=0;i<420;i++){
    const a=rng()*TAU,t=.015+Math.pow(rng(),4)*.2*(.76+.23*Math.sin(now*.0015+i));
    c.strokeStyle='rgba(255,154,58,'+(.09+rng()*.25)+')';c.lineWidth=r*(.003+rng()*.012);
    c.beginPath();c.moveTo(r*Math.cos(a),r*Math.sin(a));
    c.quadraticCurveTo(r*(1+t)*Math.cos(a+.04),r*(1+t)*Math.sin(a+.04),r*(.99+t*.43)*Math.cos(a+.068),r*(.99+t*.43)*Math.sin(a+.068));c.stroke();
  }
  c.restore();
}
function drawBody(c,o,x,y,r,light,now,large=false,thumb=false){
  const sun=o.id==='Sun',sat=o.id==='Saturn'&&(!large||detailTab!=='structure'&&(detailTab!=='main'||detailFlags.Saturn));
  const thin=large&&detailTab==='main'&&!sat&&ringed.includes(o.id)&&detailFlags[o.id];
  c.save();c.translate(x,y);
  if(sun)corona(c,r,now);
  else glow(c,0,0,r*(large?1.28:1.78),o.color,[[0,.34],[.56,.15],[.79,.04],[1,0]]);
  if(sat)rings(c,r,false);
  if(thin)thinRings(c,o,r,false);
  if(o.comet||o.proxy){
    c.rotate(-.5);c.scale(1.2,.7);c.beginPath();
    for(let i=0;i<=72;i++){
      const a=i*TAU/72,k=r*(.86+.06*Math.cos(a*7+o.day)+.05*Math.cos(a*3)+.018*Math.sin(a*19)-(o.id==='Rosetta'?.38*Math.sin(a)**14:0));
      c.lineTo(k*Math.cos(a),k*Math.sin(a));
    }
    c.clip();
  }
  const a=thumb?.15:(sim/DAY/o.day)%1+(large?spin:cam.yaw/TAU);
  c.drawImage(MESHES[o.id]?meshImage(o,r,a,light,large?latitude:0):globe(o,r,a,light,large?latitude:0,large),-r,-r,2*r,2*r);
  if(sat)rings(c,r,true);
  if(thin)thinRings(c,o,r,true);
  if(sun)glow(c,0,0,r*1.025,'#fff698',[[0,.13],[.72,.03],[.95,.18],[.974,.69],[1,0]]);
  c.restore();
}
function projection(){
  const a=Math.cos(cam.yaw),b=Math.sin(cam.yaw),s=Math.sin(cam.pitch),t=Math.cos(cam.pitch);
  const c=Math.cos(roll),d=Math.sin(roll),k=base*cam.zoom;
  return ([x,y,z])=>{
    const u=(a*x-b*y)*k,v=(-(x*b+y*a)*s-z*t)*k;
    return [cx+u*c-v*d,cy+u*d+v*c,-(b*x+a*y)*t+z*s];
  };
}
const asteroids=Array.from({length:4700},(_,i)=>{
  const r=2.18+rand()*1.08;
  return {a:rand()*TAU,r,z:(rand()+rand()+rand()-1.5)*.128,w:TAU/(365.25*r**1.5),size:.35+rand()**4*1.25,k:i%5};
});
function asteroidRing(project){
  const colors=['#a1accc4d','#ffdbb38a','#a7a4b989','#e9ebff9c','#fff5e4bd'];
  for(let j=0;j<5;j++){
    ctx.fillStyle=colors[j];
    for(let i=j;i<asteroids.length;i+=5){
      const q=asteroids[i],a=q.a+sim/DAY*q.w,d=radial(q.r,opts.scale);
      const [x,y]=project([d*Math.cos(a),d*Math.sin(a),d*q.z/q.r]);
      const k=q.size*clamp(base*cam.zoom,.68,3.5);
      ctx.fillRect(x,y,k,k*.89);
    }
  }
}
function drawPath(o,project,anchor){
  const moon=o.id==='Moon';
  if(!o.track||o.prop!==opts.scale||Math.abs(sim-o.epoch)>(moon?.25:o.comet?2:20)*DAY){
    o.track=orbit(o,opts.scale);o.prop=opts.scale;o.epoch=sim;
  }
  ctx.save();ctx.beginPath();
  for(const q of o.track){
    const [x,y]=project(moon?add(anchor,q):q);ctx.lineTo(x,y);
  }
  const comet=o.comet;
  if(comet)ctx.setLineDash([3,8]);
  const grad=ctx.createLinearGradient(cx-W/2,H,cx+W/2,0);
  grad.addColorStop(0,'#a3bbef58');grad.addColorStop(.47,'#bdc6e04c');grad.addColorStop(1,'#929ff55e');
  ctx.lineWidth=moon?.7:.91;ctx.strokeStyle=comet?'#7be9ff60':grad;ctx.stroke();
  if(!moon&&!comet){
    const shade=ctx.createRadialGradient(o.x,o.y,0,o.x,o.y,Math.min(180,radial(o.distance,opts.scale)*base*cam.zoom*.81)+1);
    shade.addColorStop(0,o.color+'d2');shade.addColorStop(1,o.color+'00');
    ctx.strokeStyle=shade;ctx.lineWidth=1.3;ctx.stroke();
  }
  ctx.restore();
}
function cometTail(o){
  if(o.distance>=4)return;
  const a=Math.atan2(o.y-cy,o.x-cx),l=190*(1-o.distance/4)*Math.sqrt(cam.zoom)*base;
  ctx.save();ctx.translate(o.x,o.y);ctx.rotate(a);ctx.globalCompositeOperation='lighter';
  const grad=ctx.createLinearGradient(0,0,l,0);grad.addColorStop(0,'#b4f8ffbf');grad.addColorStop(.2,'#67ceff4d');grad.addColorStop(1,'#7282ff00');
  const rng=seed(236);
  for(let i=0;i<90;i++){
    const y=(rng()-.5)*l*.23;ctx.strokeStyle=grad;ctx.lineWidth=rng()*2;ctx.globalAlpha=.14;
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(l*.37,y*.17,l,y+l*.09);ctx.stroke();
  }
  ctx.restore();glow(ctx,o.x,o.y,o.radius*3,'#8eeaff',[[0,1],[.4,.26],[1,0]]);
}
function label(o,placed){
  if(!opts.names&&hover!==o.id)return;
  const small=o.parent||o.comet||o.id==='Ceres',size=(narrow?11:clamp(W/105,12,15))-(small?1:0);
  ctx.font=(small?'550 ':'650 ')+size+'px Manrope, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const w=ctx.measureText(o.name).width+9,h=size+7,r=o.radius;
  const gap=r+(small?12:narrow?13:17);
  const pts=[[0,gap],[0,-gap],[r+w/2+6,0],[-r-w/2-6,0],[w*.38,gap],[-w*.38,gap],[0,gap+17],[0,-gap-17]];
  let best;
  for(const [dx,dy] of pts){
    const x=o.x+dx,y=o.y+dy;
    if(x<w/2+3||x>W-w/2-3||y<14||y>H-20)continue;
    if(placed.some(b=>Math.abs(x-b.x)<(w+b.w)/2+1&&Math.abs(y-b.y)<(h+b.h)/2))continue;
    best={x,y,w,h};break;
  }
  if(!best)return;
  const {x,y}=best;placed.push(best);
  ctx.save();ctx.shadowColor='#01020a';ctx.shadowBlur=5;ctx.lineJoin='round';ctx.strokeStyle='#040611bd';ctx.lineWidth=3.1;ctx.strokeText(o.name,x,y);
  ctx.fillStyle=hover===o.id?'#fff':o.id==='Sun'?'#ffe1ac':small?'#c4cadd':'#eef0fa';
  ctx.fillText(o.name,x,y);ctx.restore();
  targets.push({...best,id:o.id});
}
function drawSystem(now){
  const project=projection(),placed=[];
  const exaggeration=(narrow?Math.max(.48,base):Math.max(.64,base))*cam.zoom**.53;
  const visible=[];
  const active=solarObjects.filter(o=>!o.comet||opts.comets);
  for(const o of active){
    const moon=o.id==='Moon',q=visual(o.p,moon,opts.scale);
    o.pos=moon?add(q,bodies.Earth.pos):q;
    [o.x,o.y,o.depth]=project(o.pos);
    o.radius=opts.scale?Math.max(2.4,Math.min(o.r*exaggeration*.62,(moon?.04:o.id==='Sun'?4:3)*cam.zoom*base)):o.r*exaggeration;
    if(o.x>-o.radius*3&&o.x<W+o.radius*3&&o.y>-o.radius*3&&o.y<H+o.radius*3)visible.push(o);
  }
  if(opts.paths)for(const o of active)if(o.id!=='Sun'&&o.id!=='Ceres'&&(!o.comet||o.id==='Halley'||hover===o.id||tracked===o.id))drawPath(o,project,bodies.Earth.pos);
  if(opts.belt)asteroidRing(project);
  visible.sort((a,b)=>a.depth-b.depth);
  for(const o of visible){
    const {x,y,radius:r,id}=o;
    if(o.comet)cometTail(o);
    if(hover===id){
      ctx.strokeStyle='#e0dcffac';ctx.lineWidth=1.3;
      ctx.beginPath();ctx.arc(x,y,r+6,0,TAU);ctx.stroke();
    }
    drawBody(ctx,o,x,y,r,Math.atan2(cy-y,cx-x),now);
    if(o.comet&&id===tracked){
      ctx.strokeStyle='#99efffbb';ctx.beginPath();ctx.arc(x,y,r+6,0,TAU);ctx.stroke();
    }
    placed.push({x,y,w:r*2,h:r*2});
    targets.push({id,x,y,r:Math.max(10,r+3)});
  }
  for(const id of ['clock','rail','footer','solar','galaxy']){
    const rect=$(id).getBoundingClientRect();placed.push({x:rect.x+rect.width/2,y:rect.y+rect.height/2,w:rect.width,h:rect.height});
  }
  visible.sort((a,b)=>b.r-a.r);
  for(const o of visible)label(o,placed);
}
function drawDetail(now){
  const x=narrow?W*.5:Math.max(W*.26,(W-$('details').offsetWidth-75)*.5), y=narrow?H*.342:H*.51;
  const smallGlobe=detailTab==='main'&&ringed.includes(focus.id)&&detailFlags[focus.id];
  const sizeFactor=smallGlobe?({Saturn:.59,Uranus:.58,Neptune:.56,Jupiter:.75})[focus.id]:1;
  const r=Math.min(narrow?W*.32:W*.183,H*(narrow?.133:.254))*detailZoom*sizeFactor;
  if(detailTab==='moons')return drawMoonSystem(now,x,y);
  if(detailTab==='motion')return drawMotion(now,x,y);
  if(detailTab==='structure')return drawInterior(now,x,y,r);
  if(focus.comet)drawJets(focus,x,y,r,now);
  drawBody(ctx,focus,x,y,r,-2.57,now,true);
}
function draw(now){
  targets=[];ctx.clearRect(0,0,W,H);
  if(!mapsReady)return;
  $('world').hidden=true;
  if(mode==='dome')drawDome();
  else if(mode==='solar'&&(!focus||['main','profile','moons'].includes(detailTab))&&renderSpace(now))return;
  else if(mode==='meteor')drawMeteorSky(now);
  else if(focus)drawDetail(now);
  else if(mode==='galaxy')drawGalaxy(now);
  else drawSystem(now);
}
