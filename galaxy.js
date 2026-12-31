/* Model artistik Bima Sakti. Partikel berada dalam koordinat ruang, bukan katalog bintang. */
let galaxyPoints;
function makeGalaxy(){
  const random=seed(4241),gauss=()=>random()+random()+random()+random()-2,points=[];
  function star(x,y,z,l,red,green,blue){
    points.push(x,y,z,l*red,l*green,l*blue);
  }
  for(let i=0;i<95000;i++){
    const a=random()*TAU,d=random()**2*.41,z=d*gauss()*.46;
    star(Math.cos(a)*d,Math.sin(a)*d*.53,z,.65*(1-d*2.2)*(.1+random()),1,.62,.27);
  }
  for(let i=0;i<190000;i++){
    const r=.07+.97*random()**1.23,a=random()*TAU,k=random();
    const v=(1-r)*(.17+.38*random())*(i%8===0?3.6:1);
    star(r*Math.cos(a),r*Math.sin(a),gauss()*(.035+.044*k),v,.89,.76,1);
  }
  for(let j=0;j<4;j++){
    for(let i=0;i<4800;i++){
      const r=.15+random()**1.23*.86;
      const a=j*PI/2+Math.log(r/.16)*3.32+.08*Math.sin(r*24+j)+gauss()*(.13+.14*r);
      const size=.002+.026*random()**2;
      const x=r*Math.cos(a),y=r*Math.sin(a),z=.028*gauss();
      const hue=random(),pink=hue<.05,hot=hue>.93,light=(.3+random())*(1-r*.84)*(j%2?.7:1.15)*Math.min(1,Math.pow(r/.4,2.6))*(.13+2*noise(11*x,11*y)**2);
      const count=5+Math.floor(random()*23);
      for(let k=0;k<count;k++){
        const l=light*(random()**6*4+.16)*(pink?1.5:1);
        star(x+gauss()*size,y+gauss()*size,z+gauss()*.021,l,pink?1:hot?1:.46,pink?.21:hot?.76:.62,pink?.61:hot?.53:1.14);
      }
    }
  }
  return Float32Array.from(points);
}
let galaxyFrame=null;
function drawGalaxy(now){
  if(!galaxyPoints)galaxyPoints=makeGalaxy();
  const points=galaxyPoints,k=Math.min(W*(narrow?.7:.455),H*.72)*cam.zoom;
  const s=Math.sin(cam.pitch),c=Math.cos(cam.pitch),a=Math.cos(cam.yaw),b=Math.sin(cam.yaw);
  const d=Math.sin(-.27),e=Math.cos(-.27);
  const key=[W,H,cam.pitch,cam.yaw,cam.zoom,opts.dust].join(',');
  if(galaxyFrame?.key!==key){
    const ratio=Math.min(1.21,1250/W,1100/H),w=Math.ceil(W*ratio),h=Math.ceil(H*ratio);
    const layer=surface(w,h),g=layer.getContext('2d'),pixels=g.createImageData(w,h),u=pixels.data;
    const data=new Float32Array(w*h*3),unit=k*ratio,mag=Math.pow(unit/450,1.4)*1.02;
    for(let i=0;i<points.length;i+=6){
      const x=(points[i]*a-points[i+1]*b)*unit,y=((points[i]*b+points[i+1]*a)*s+points[i+2]*c)*unit;
      const px=Math.floor(cx*ratio+x*e-y*d),py=Math.floor(cy*ratio+x*d+y*e);
      if(px<0||px>=w||py<0||py>=h)continue;
      const off=3*(py*w+px);
      data[off]+=points[i+3]*mag;data[off+1]+=points[i+4]*mag;data[off+2]+=points[i+5]*mag;
    }
    for(let i=0,j=0;i<data.length;i+=3,j+=4){
      u[j]=255*(1-1/(1+data[i]*.64));u[j+1]=255*(1-1/(1+data[i+1]*.64));u[j+2]=255*(1-1/(1+data[i+2]*.79));u[j+3]=255;
    }
    g.putImageData(pixels,0,0);
    const finalLayer=surface(w,h),f=finalLayer.getContext('2d');
    f.globalCompositeOperation='lighter';
    if(opts.dust){
      for(const [blur,alpha] of [[18,.35],[4,.43],[1.4,.34]]){
        f.globalAlpha=alpha;f.filter='blur('+blur+'px)';f.drawImage(layer,0,0);
      }
    }
    f.filter='none';f.globalAlpha=.82;f.drawImage(layer,0,0);
    f.save();f.translate(cx*ratio,cy*ratio);f.rotate(-.27);f.scale(1,.19+.81*s);
    glow(f,0,0,unit*.36,'#ffac65',[[0,1],[.1,.5],[.3,.23],[1,0]]);
    glow(f,0,0,unit*.09,'#fff4d5',[[0,1],[.15,.65],[1,0]]);f.restore();
    galaxyFrame={key,c:finalLayer};
  }
  ctx.save();ctx.globalAlpha=.55;ctx.drawImage(sky,0,0,W,H);ctx.globalAlpha=1;
  ctx.globalCompositeOperation='lighter';ctx.drawImage(galaxyFrame.c,0,0,W,H);ctx.restore();
  const angle=cam.yaw+.44+TAU*(galaxyProgress+(sim-Date.UTC(2000,0,1))/(DAY*365.25*230000000)),X=.52*k*Math.cos(angle),Y=.52*k*Math.sin(angle)*s;
  const x=cx+X*e-Y*d,y=cy+X*d+Y*e;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-.27);ctx.scale(1,s);
  ctx.beginPath();ctx.arc(0,0,k*.52,0,TAU);ctx.setLineDash([4,7]);ctx.strokeStyle='#bbecff80';ctx.stroke();ctx.setLineDash([]);
  if(galaxyProgress){
    ctx.beginPath();ctx.arc(0,0,k*.52,cam.yaw+.44,angle);ctx.lineWidth=2;ctx.strokeStyle='#ffd589';ctx.stroke();
  }
  ctx.restore();
  glow(ctx,x,y,28,'#fbac54',[[0,1],[.28,.3],[1,0]]);
  ctx.save();ctx.strokeStyle='#b6ffea';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,9+(hover==='local'?4:0),0,TAU);ctx.stroke();
  dot(ctx,x,y,3.5,'#9dffdd');
  if(opts.names||hover==='local'){
    ctx.font='700 12px Manrope';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#0c1124e6';ctx.beginPath();ctx.roundRect(x-61,y-49,122,30,12);ctx.fill();
    ctx.fillStyle='#a6ffdf';ctx.fillText('Tata Surya  ↗',x,y-34);
    if(opts.names){
      ctx.shadowColor='#000';ctx.shadowBlur=5;ctx.fillStyle='#fff1cd';ctx.strokeStyle='#211321a6';ctx.lineWidth=3;
      ctx.strokeText('Pusat galaksi',cx,cy-29);ctx.fillText('Pusat galaksi',cx,cy-29);
    }
  }
  ctx.restore();targets.push({id:'local',x,y,r:19});
  if(opts.names||hover==='local')targets.push({id:'local',x,y:y-34,w:122,h:32});
}
