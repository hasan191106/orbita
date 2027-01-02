// Sistem lokal Astronomy Engine memakai sumbu utara, barat, atas.
const site={name:'Jakarta',lat:-6.2,lon:106.82};
const skyOpts={figures:true,skyGrid:false,daylight:false,ground:true};
const celestial=[],skyIndex=new Map();
const vecAt=(ra,dec)=>[Math.cos(ra)*Math.cos(dec),Math.sin(ra)*Math.cos(dec),Math.sin(dec)];
const bearingOf=v=>(Math.atan2(-v[1],v[0])/DEG+360)%360;
const altitudeOf=v=>Math.asin(clamp(v[2],-1,1))/DEG;
const directions=['Utara','Timur Laut','Timur','Tenggara','Selatan','Barat Daya','Barat','Barat Laut'];
const cardinal=a=>directions[Math.round((a%360+360)/45)%8];
function registerSky(obj){
  celestial.push(obj);skyIndex.set(obj.id,obj);return obj;
}
const wanderers=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune'].map(id=>
  registerSky({id,body:true,name:bodies[id].name,type:bodies[id].kind,color:bodies[id].color}));
const constellations=SKYDATA.lines.map(([code,name,lines],i)=>{
  const paths=lines.map(line=>line.map(([x,y])=>vecAt(x*DEG,y*DEG)));
  const vec=unit(paths.flat().reduce(add,[0,0,0]));
  return registerSky({id:'con'+i,vec,code,name,paths,type:'Rasi',color:'#aea5ff'});
});
const starList=SKYDATA.stars.map(([hip,ra,dec,mag,bv,title,code])=>{
  const color=bv<0?'#a2c8ff':bv<.28?'#cadfff':bv<.68?'#fff7ed':bv<1.32?'#ffd9ac':'#ffad81';
  return registerSky({id:'HIP '+hip,name:title||'HIP '+hip,code,vec:vecAt(ra*DEG,dec*DEG),mag,color,type:'Bintang',named:!!title});
});
let picked=null,following=false,skyStamp='',obsRotation;
function placeSky(ms){
  const tag=[site.lat,site.lon,Math.floor(ms/1000)].join('/');
  if(tag===skyStamp)return;
  const time=new Date(ms),observer=new A.Observer(site.lat,site.lon,0);
  obsRotation=A.Rotation_EQJ_HOR(time,observer).rot;
  for(const obj of wanderers){
    const eq=A.Equator(obj.id,time,observer,false,true);
    obj.vec=vecAt(eq.ra*PI/12,eq.dec*DEG);
    obj.distance=eq.dist;
    obj.mag=A.Illumination(obj.id,time).mag;
  }
  skyStamp=tag;
}
const toLocal=v=>[0,1,2].map(i=>obsRotation[0][i]*v[0]+obsRotation[1][i]*v[1]+obsRotation[2][i]*v[2]);
const toEquatorial=v=>obsRotation.map(axis=>dot3(v,axis));
function skyAim(obj){
  const v=toLocal(obj.vec),a=bearingOf(v)*DEG;
  goal.yaw=cam.yaw+Math.atan2(Math.sin(a-cam.yaw),Math.cos(a-cam.yaw));
  goal.pitch=altitudeOf(v)*DEG;
}
function horizonTimes(obj,start){
  const observer=new A.Observer(site.lat,site.lon,0);
  const height=t=>{
    const time=new Date(t);
    if(obj.body){
      const eq=A.Equator(obj.id,time,observer,true,true);
      return A.Horizon(time,observer,eq.ra,eq.dec).altitude;
    }
    const mat=A.Rotation_EQJ_HOR(time,observer).rot;
    return Math.asin(mat.reduce((z,row,i)=>z+obj.vec[i]*row[2],0))/DEG;
  };
  const end=Math.min(END,start+DAY),events=[];
  let left=start,positive=height(left)>=0;
  while(left<end){
    const right=Math.min(left+300000,end),next=height(right)>=0;
    if(positive!==next){
      let a=left,b=right;
      while(b-a>500){
        const mid=(a+b)/2;
        if((height(mid)>=0)===positive)a=mid;else b=mid;
      }
      events.push({time:Math.round((a+b)/2),rising:next});
    }
    left=right;positive=next;
  }
  return events;
}
function domeCam(){
  placeSky(sim);
  const stars=starList.slice(0,130).map(o=>[toLocal(o.vec),Math.max(.05,2.65-o.mag)]);
  let best=-Infinity,yaw=0;
  for(let i=0;i<48;i++){
    const axis=vecAt(-i*TAU/48,.48);
    let score=0;
    for(const [v,w] of stars)if(v[2]>.12)score+=w*Math.max(0,dot3(axis,v)-.73);
    if(score>best){best=score;yaw=i*TAU/48}
  }
  return {yaw,pitch:narrow?.28:.35,zoom:1};
}
function viewAxes(){
  const {yaw:a,pitch:h,zoom}=cam;
  const forward=vecAt(-a,h),right=[-Math.sin(a),-Math.cos(a),0],up=cross(right,forward);
  const focal=Math.max(H*.76,W*.405)*zoom;
  const mid=H*(narrow?.54:.49);
  const axes=[forward,right,up].map(toEquatorial);
  function project(v,basis=axes){
    const z=dot3(v,basis[0]);if(z<=.025)return null;
    const k=focal/z;
    return [W*.5+dot3(v,basis[1])*k,mid-dot3(v,basis[2])*k];
  }
  return {forward,right,up,axes,project,focal,mid,local:v=>project(v,[forward,right,up])};
}
function drawGrid(v){
  ctx.save();ctx.lineWidth=.85;ctx.strokeStyle='#a3cbec52';ctx.setLineDash([3,5]);
  const step=cam.zoom>5?5:15;
  const line=(fn,a,b)=>{
    ctx.beginPath();let pen=false;
    for(let j=a;j<=b;j++){
      const q=v.local(fn(j*DEG));
      if(q){if(pen)ctx.lineTo(...q);else ctx.moveTo(...q)}
      pen=!!q;
    }
    ctx.stroke();
  };
  for(let i=-90+step;i<90;i+=step)line(a=>vecAt(a,i*DEG),0,360);
  for(let i=0;i<360;i+=step)line(a=>vecAt(i*DEG,a),-90,90);
  ctx.restore();
}
// Panorama berulang. Setiap lapisan berputar bersama azimut pengamat.
let backdrop;
function landscape(view){
  const {focal:f,mid}=view,h=cam.pitch,cos=Math.cos(h);
  const y0=mid+Math.tan(h)*f;
  if(h>1.5||y0>H+f*.21)return;
  if(h< -1.5||y0< -f*.25){ctx.fillStyle='#0a1020';ctx.fillRect(0,0,W,H);return}
  if(!backdrop){
    const w=8192,p=w/TAU,rng=seed(773),canvas=surface(w,494),g=canvas.getContext('2d');
    function hill(u,j){
      const t=u/p,amp=3+j*.5;
      const q=fractal(Math.sin(t)*amp+j*15,Math.cos(t)*amp+31);
      return 122+j*37+(q-.48)*(j>2?205:267)+26*Math.cos(t*8+j*2.6);
    }
    for(let j=0;j<5;j++){
      const gradient=g.createLinearGradient(14+j*42,0,14+j*42,300+j*25);
      gradient.addColorStop(0,['#504965','#383959','#24284a','#121935','#04091a'][j]);
      gradient.addColorStop(1,['#b17786','#86678a','#54537c','#2b365d','#0a1124'][j]);
      g.fillStyle=gradient;g.beginPath();g.moveTo(0,494);
      const ys=[];
      for(let x=0;x<w;x++){ys[x]=hill(x,j);g.lineTo(x,ys[x])}
      g.lineTo(w,494);g.fill();
      if(j===2)for(let i=0;i<230;i++){
        const u=rng()*w,y=ys[u|0]+12+rng()*46;
        for(let k=0;k<13;k++){
          const x=(u+rng()*68)%w;g.fillStyle=rng()<.7?'#ffd2a4af':'#ffa46985';g.fillRect(x,y+rng()*12,1+rng()*2,1.6);
        }
      }
      if(j>1)for(let x=0;x<w;x+=.55+rng()*3.2){
        const y=ys[x|0]+3,t=(j===4?98:j===3?39:14)*(.14+rng()**3)*(.5+noise(x/89,j));
        g.fillStyle=gradient;g.fillRect(x-.65,y-t,1.3,t);
        for(let b=0;b<6;b++){
          const py=y-t+t*b*.14,k=t*(.035+.019*b)*(.55+.62*rng());
          g.beginPath();g.moveTo(x,py);g.lineTo(x-k,py+.24*t);g.lineTo(x,py+.19*t);g.lineTo(x+k,py+.24*t);g.fill();
        }
      }
    }
    backdrop=canvas;
  }
  ctx.fillStyle='#0a1124';ctx.fillRect(0,Math.max(0,y0+.03*f),W,H);
  const unit=backdrop.width/TAU;
  // Proyeksikan potongan panorama pada bidang pandang perspektif.
  for(let x=0;x<W;x+=2){
    const dx=(x-W*.5)/f,a=Math.atan(dx*cos),az=cam.yaw+a;
    const u=((az%TAU+TAU)%TAU)*unit;
    const k=f/(unit*cos*cos*Math.cos(a));
    ctx.drawImage(backdrop,u,0,Math.max(.5,2*unit*cos*Math.cos(a)**2/f),494,x,y0-170*k,2.2,494*k);
  }
}
function compass(view){
  const y=view.mid+Math.tan(cam.pitch)*view.focal;
  if(y<40||y>H-58||Math.abs(cam.pitch)>1.52)return;
  ctx.save();ctx.textAlign='center';ctx.shadowColor='#020720';ctx.shadowBlur=5;
  const step=cam.zoom>4?1:5;
  for(let i=0;i<360;i+=step){
    const q=view.local(vecAt(-i*DEG,0));if(!q||q[0]<6||q[0]>W-6)continue;
    const x=q[0],major=i%45===0;
    ctx.fillStyle=major?'#fff6d9':'#efe3ff99';ctx.fillRect(x,y,1,major?8:4);
    if(major||cam.zoom>2&&i%(5*step)===0){
      ctx.font=major?'700 12px Manrope':'500 10px Space';
      ctx.fillText(major?cardinal(i):i+'°',x,y+23);
    }
  }
  ctx.restore();
}
function starMarker(x,y,r,color){
  ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1.5;
  for(let i=0;i<4;i++){
    ctx.beginPath();ctx.arc(x,y,r,PI*.5*i+.38,PI*.5*i+1.18);ctx.stroke();
  }
  ctx.restore();
}
function drawDome(){
  placeSky(sim);
  const view=viewAxes(),{project,focal,mid}=view;
  const sun=wanderers[0],sunLocal=toLocal(sun.vec),day=skyOpts.daylight?clamp((sunLocal[2]+.17)*4,0,1):0;
  const ground=skyOpts.ground&&!(picked&&toLocal(picked.vec)[2]<.13);
  if(!renderSkyGPU(view,sunLocal,day,ground)){
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,day>.6?'#18549a':'#080d2280');g.addColorStop(1,day>.6?'#a7dffa':'#976897aa');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  }
  if(skyOpts.skyGrid)drawGrid(view);
  const labels=[],blocked=[];
  const inFrame=q=>q&&q[0]>-10&&q[0]<W+10&&q[1]>-10&&q[1]<H+10;
  const dim=1-day*.96;
  const code=picked?.code;
  ctx.save();ctx.lineJoin='round';
  for(const c of constellations){
    const active=c===picked||c.id===hover||code===c.code;
    if(!skyOpts.figures&&c!==picked)continue;
    ctx.globalAlpha=active?1:.95-.6*day;
    ctx.strokeStyle=active?'#ffe5b7d9':'#98c5ff78';ctx.lineWidth=active?1.55:1;
    ctx.beginPath();
    for(const path of c.paths){
      let pen=false;
      for(const p of path){
        const q=project(p);if(q){if(pen)ctx.lineTo(...q);else ctx.moveTo(...q)}pen=!!q;
      }
    }
    ctx.stroke();
    const pt=project(c.vec);
    if(inFrame(pt)&&(active||cam.zoom<3.5))labels.push({o:c,pt,r:7,order:active?0:2});
  }
  ctx.globalAlpha=1;
  for(const star of starList){
    const pt=project(star.vec);if(!inFrame(pt))continue;
    const [x,y]=pt,m=star.mag,selected=star===picked||hover===star.id;
    const r=clamp(.46+2.6*((6.45-m)/7.9)**2,.46,3.6)*Math.min(1.65,cam.zoom**.23);
    ctx.globalAlpha=selected?1:dim*clamp((7-m)*.32,.33,1);
    if(m<3||selected){
      glow(ctx,x,y,r*6,star.color,[[0,.9],[.14,.48],[.36,.13],[1,0]]);
      if(m<1.25){
        ctx.fillStyle=star.color+'80';ctx.fillRect(x-.45,y-3.2*r,.9,r*6.4);ctx.fillRect(x-3.2*r,y-.45,r*6.4,.9);
      }
    }
    dot(ctx,x,y,r,star.color);if(m<2)dot(ctx,x,y,r*.56,'#fff');
    if(selected||dim>.3){
      targets.push({id:star.id,x,y,r:Math.max(5,r*3)});
      if(selected||star.named&&m<(cam.zoom>2?3.2:narrow?1.15:1.95))labels.push({o:star,pt,r,order:selected?0:3});
    }
  }
  ctx.globalAlpha=1;
  for(const o of wanderers){
    const pt=project(o.vec);if(!inFrame(pt))continue;
    const [x,y]=pt,lunar=o.id==='Moon',solar=o.id==='Sun';
    const r=lunar||solar?Math.max(narrow?9:13,focal*.0046):clamp(3.1-.42*o.mag,1.9,5.4);
    if(day>.75&&!solar&&!lunar&&o!==picked)continue;
    glow(ctx,x,y,r*(solar?9:6),o.color,[[0,.95],[.14,.58],[.45,.12],[1,0]]);
    if(lunar){
      const q=project(sun.vec),light=q?Math.atan2(q[1]-y,q[0]-x):Math.atan2(-dot3(sun.vec,view.axes[2]),dot3(sun.vec,view.axes[1]));
      drawMoonPhase(x,y,r,light,-dot3(o.vec,sun.vec));
    }else{dot(ctx,x,y,r,o.color);dot(ctx,x,y,r*.74,'#fffaef')}
    labels.push({o,pt,r,order:o===picked?0:1});targets.push({id:o.id,x,y,r:r+9});
    blocked.push({x,y,w:2*r,h:2*r});
  }
  ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
  for(const el of document.querySelectorAll('header,#clock,#rail,#locationBtn,#bearing,#skyCard,#footer')){
    const b=el.getBoundingClientRect();if(b.width)blocked.push({x:b.x+b.width/2,y:b.y+b.height/2,w:b.width,h:b.height});
  }
  for(const {o,pt:[x,y],r} of labels.sort((a,b)=>a.order-b.order)){
    const active=o===picked||hover===o.id,con=!!o.paths;
    if(active)starMarker(x,y,r+10,'#ffdfaa');
    if(!opts.names&&!active)continue;
    const name=con?o.name.toUpperCase():o.name;
    ctx.font=(con?'650 '+(narrow?9:11):o.body?'700 13':'550 '+(narrow?10:12))+'px Manrope';
    ctx.letterSpacing=con?'1.8px':'0px';
    const w=ctx.measureText(name).width+12,h=20;
    for(const [xx,yy] of [[x,y+r+16],[x,y-r-16],[x+r+w/2+4,y],[x-r-w/2-4,y]]){
      if(xx<w/2||xx>W-w/2||yy<22||yy>H-10||blocked.some(b=>Math.abs(b.x-xx)<(b.w+w)/2&&Math.abs(b.y-yy)<(b.h+h)/2))continue;
      ctx.lineWidth=3;ctx.strokeStyle='#03051999';ctx.strokeText(name,xx,yy);
      ctx.fillStyle=active?'#ffd99e':con?'#9fc8fc':o.body?'#ffdea1':'#e4edff';ctx.fillText(name,xx,yy);
      targets.push({id:o.id,x:xx,y:yy,w,h});blocked.push({x:xx,y:yy,w,h});break;
    }
  }
  ctx.restore();
  if(ground){
    landscape(view);
    const horizon=mid+Math.tan(cam.pitch)*focal;
    targets=targets.filter(t=>cam.pitch>1.5||cam.pitch> -1.5&&t.y<horizon);
  }
  compass(view);
  updateSkyPanel(view);
}
function drawMoonPhase(x,y,r,light,cosPhase){
  const c=globe(bodies.Moon,Math.max(r,32),.5,-2.6,0);
  ctx.save();ctx.translate(x,y);ctx.rotate(light);
  ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.clip();
  ctx.fillStyle='#f7f5e7';ctx.fillRect(-r,-r,2*r,2*r);
  ctx.globalAlpha=.55;ctx.drawImage(c,-r,-r,r*2,r*2);ctx.globalAlpha=.94;
  ctx.beginPath();ctx.arc(0,0,r,PI/2,PI*1.5);
  for(let i=0;i<=64;i++){const a=i*PI/64;ctx.lineTo(-cosPhase*r*Math.sin(a),-r*Math.cos(a))}
  ctx.fillStyle='#111830';ctx.fill();ctx.restore();
}
