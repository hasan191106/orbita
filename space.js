// Renderer WebGL. Kamera ruang angkasa memakai ekliptika J2000, Y tegak, -Z ke bujur 90°.
const T=THREE;
let gpu,failedGPU=false,flyingUntil=0;
const worldVec=([x,y,z])=>new T.Vector3(x,z,-y);
const gpuMaps=new Map();
function mapGL(key){
  if(gpuMaps.has(key))return gpuMaps.get(key);
  const {data,width,height}=texture[key];
  const m=new T.DataTexture(new Uint8Array(data.buffer),width,height);
  m.flipY=key!=='starmap'&&!MESHES[key];m.generateMipmaps=true;
  m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;
  m.wrapS=T.RepeatWrapping;m.needsUpdate=true;
  gpuMaps.set(key,m);return m;
}
function init3D(){
  if(failedGPU)return false;
  const canvas=$('world');
  if(!gpu){
    try{
      const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'});
      if(!gl)throw Error('WebGL 2');
      gpu=new T.WebGLRenderer({canvas,context:gl,antialias:true});
      gpu.autoClear=false;
      canvas.addEventListener('webglcontextlost',()=>{failedGPU=true;dirty=true});
      canvas.addEventListener('webglcontextrestored',()=>{failedGPU=false;dirty=true});
    }catch{
      failedGPU=true;note('WebGL 2 tidak tersedia. Mode ringan aktif.');return false;
    }
  }
  const d=Math.min(DPR,1.65,2200/Math.max(W,H));
  if(canvas.width!==Math.floor(W*d)||canvas.height!==Math.floor(H*d)){
    gpu.setPixelRatio(d);gpu.setSize(W,H,false);
  }
  canvas.hidden=false;gpu.clear();return true;
}
let domeMaterial;
const domeScene=new T.Scene(),quadCamera=new T.Camera();
function spaceBackground(axes,origin,focal,local,day,ground){
  if(!domeMaterial){
    domeMaterial=new T.ShaderMaterial({
      uniforms:{atlas:{value:mapGL('starmap')},front:{value:null},east:{value:null},topAxis:{value:null},
        viewport:{value:null},origin:{value:null},upLocal:{value:null},sunDir:{value:null},day:{value:0},land:{value:0},dust:{value:1}},
      depthWrite:false,depthTest:false,
      vertexShader:'varying vec2 screen; void main(){screen=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 screen;
      uniform sampler2D atlas;
      uniform vec3 front,east,topAxis,upLocal,sunDir;
      uniform float day,land,dust;
      uniform vec2 viewport,origin;
      void main(){
        vec2 uv=screen*viewport-origin;
        vec3 ray=normalize(front+east*uv.x+topAxis*uv.y);
        vec2 st=vec2(0.5-atan(ray.y,ray.x)/6.2831853,0.5-asin(clamp(ray.z,-1.,1.))/3.14159265);
        vec3 m=texture2D(atlas,st).rgb;
        vec3 stars=pow(m,vec3(1.22))*vec3(.57,.69,.99);
        if(land<.5)stars*=.55;
        vec3 night=vec3(.009,.012,.034)+stars*(.36+.64*dust);
        if(land>0.){
          float h=max(0.,dot(ray,upLocal));
          float rim=exp(-5.5*h),halo=pow(max(0.,dot(ray,sunDir)),9.);
          night+=vec3(.005,.016,.052)+vec3(.19,.22,.42)*rim+
            vec3(.46,.16,.055)*pow(rim,2.2)+vec3(.052,.018,.085)*exp(-2.5*h);
          vec3 sky=mix(vec3(.039,.22,.51),vec3(.53,.78,.98),pow(1.-h,2.))+
            vec3(.4,.3,.14)*halo+vec3(.2,.1,.03)*rim;
          night=mix(night,sky,day);
        }
        gl_FragColor=vec4(night,1.);
      }`});
    domeScene.add(new T.Mesh(new T.PlaneGeometry(2,2),domeMaterial));
  }
  const u=domeMaterial.uniforms;
  [u.front.value,u.east.value,u.topAxis.value]=axes.map(q=>new T.Vector3(...q));
  u.viewport.value=new T.Vector2(W/focal,H/focal);
  u.origin.value=new T.Vector2(origin[0]/focal,(H-origin[1])/focal);
  u.upLocal.value=new T.Vector3(...(local||[0,0,1]));
  u.sunDir.value=new T.Vector3(...(wanderers[0].vec||[1,0,0]));
  u.day.value=day;u.land.value=ground?1:0;u.dust.value=+opts.dust;
  gpu.render(domeScene,quadCamera);
}
function renderSkyGPU(view,sun,day,ground){
  if(!init3D())return false;
  spaceBackground(view.axes,[W/2,view.mid],view.focal,toEquatorial([0,0,1]),day,ground||day>0);
  return true;
}
const orbitScene=new T.Scene(),camera3=new T.PerspectiveCamera(38,1,.04,140000);
const nodes=new Map(),tracks=new Map();
const sphere3=new T.SphereGeometry(1,112,72);
function shapeFor(o){
  if(o.comet){
    const g=sphere3.clone(),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const s=(1+.08*Math.sin(7*x+3*y)*Math.cos(10*z)+.04*Math.sin(y*16+z*10))*(o.id==='Rosetta'?1-.46*Math.exp(-x*x*18):1);
      p.setXYZ(i,x*1.15,y*s*.74,z*s*.8);
    }
    g.computeVertexNormals();return g;
  }
  if(!MESHES[o.id])return sphere3;
  const {pos,nor,uv,idx,bound}=loadShape(o),g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(pos.map(v=>v/bound),3));
  g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setIndex(new T.BufferAttribute(idx,1));return g;
}
function buildPlanet(o){
  const group=new T.Group(),earth=o.id==='Earth',sun=o.id==='Sun';
  const material=new T.ShaderMaterial({
    uniforms:{surfaceMap:{value:mapGL(o.map)},lamp:{value:new T.Vector3()},night:{value:mapGL('earth_nightmap')},
      clouds:{value:mapGL('earth_clouds')},showClouds:{value:0},sun:{value:+sun},earth:{value:+earth},
      tint:{value:new T.Color(o.color).convertLinearToSRGB()},gain:{value:o.id==='Mercury'?1.5:earth?1.15:o.id==='Saturn'?.92:1.08}},
    vertexShader:`varying vec3 n,v;varying vec2 st;
      void main(){vec4 mv=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-mv.xyz;
      st=uv;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D surfaceMap,clouds,night;
      uniform vec3 lamp,tint;uniform float sun,earth,showClouds,gain;
      varying vec3 n,v;varying vec2 st;
      void main(){
        vec3 normal=normalize(n),view=normalize(v);
        float rim=1.-max(0.,dot(normal,view)),l=dot(normal,lamp);
        vec3 albedo=texture2D(surfaceMap,st).rgb;
        if(sun>.5){
          float s=dot(albedo,vec3(.31,.57,.12));
          vec3 c=vec3(.99,.45,.035)+vec3(.5,.97,.41)*(s-.33)+vec3(.32,.38,.13)*pow(rim,3.);
          gl_FragColor=vec4(c,1.);return;
        }
        float cloud=showClouds*texture2D(clouds,st).r;
        vec3 m=mix(albedo,vec3(.98),cloud);
        vec3 c=m*gain*(.105+.94*sqrt(max(0.,l)))+m*.075*(1.-rim);
        c+=tint*pow(rim,3.)*(.28+.55*max(0.,l));
        if(earth>.5){
          c+=texture2D(night,st).rgb*smoothstep(-.02,.56,-l);
          c+=vec3(.08,.31,.65)*pow(rim,2.)*(.42+max(0.,l));
          c+=vec3(.47,.59,.76)*pow(max(0.,dot(reflect(-lamp,normal),view)),30.)*(1.-cloud)*max(0.,albedo.b-albedo.r);
        }
        gl_FragColor=vec4(c,1.);
      }`});
  const ball=new T.Mesh(shapeFor(o),material);
  group.add(ball);
  let rings;
  if(ringed.includes(o.id)){
    const sat=o.id==='Saturn';
    const ringMat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
      uniforms:{sat:{value:+sat},tint:{value:material.uniforms.tint.value},lightDir:{value:new T.Vector3()}},
      vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 p;uniform float sat;uniform vec3 tint,lightDir;
        void main(){
          float r=length(p),d=dot(p,lightDir);
          float shadow=d<0.&&length(p-lightDir*d)<1.?.24:1.;
          float a=r<1.47?.24:r<1.94?.88:r<2.02?.06:r<2.27?.71:.22;
          float fine=1.-smoothstep(.008,.033,fwidth(r));
          float stripe=.84+(.09*sin(201.*r)+.06*cos(380.*r))*fine+.08*sin(37.*r);
          if(sat<.5)a=.52*(1.-smoothstep(.008,.045+min(.14,fwidth(r)*2.),abs(fract(r*5.)-.5)))*step(1.48,r);
          gl_FragColor=vec4(mix(tint,vec3(.97,.9,.84),.56)*stripe*shadow,a*stripe);
        }`});
    rings=new T.Mesh(new T.RingGeometry(1.19,sat?2.35:2.5,224),ringMat);
    rings.rotation.x=-PI/2;group.add(rings);
  }
  const c=surface(384),g=c.getContext('2d');
  glow(g,192,192,192,o.color,sun?[[0,1],[.18,.88],[.205,.48],[.29,.21],[.48,.07],[1,0]]:[[0,.53],[.31,.25],[.36,.08],[.5,.023],[1,0]]);
  const haze=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  haze.scale.setScalar(sun?10:3);group.add(haze);
  orbitScene.add(group);
  const node={group,ball,material,rings};nodes.set(o.id,node);return node;
}
function planet3(o,p,r,light,detail=false){
  const {group,ball,material,rings}=nodes.get(o.id)||buildPlanet(o);
  group.visible=true;group.position.copy(p);group.scale.setScalar(r);
  group.rotation.set(0,o.id==='Saturn'?-.73:0,detailTab==='moons'&&o===focus?0:o.tilt*DEG,'YXZ');
  ball.rotation.y=TAU*((sim/DAY/o.day)%1);
  const u=material.uniforms;
  u.lamp.value.copy(light).transformDirection(camera3.matrixWorldInverse);
  u.showClouds.value=+(o.id==='Earth'&&(!detail||detailFlags.Earth));
  u.surfaceMap.value=mapGL(o.id==='Venus'&&detail&&!detailFlags.Venus?'venus_surface':o.map);
  if(rings){
    rings.visible=detail?detailFlags[o.id]:o.id==='Saturn';
    rings.material.uniforms.lightDir.value.copy(light).applyQuaternion(group.quaternion.clone().invert()).applyQuaternion(rings.quaternion.clone().invert());
  }
  return group;
}
function path3(o,points,offset,dashed=false){
  let track=tracks.get(o.id);
  if(!track){
    const mat={color:o.comet?0x84e4ff:o.retro?0xffce85:0xabbff1,transparent:true,opacity:o.comet?.46:.33,depthWrite:false};
    const line=new T.Line(new T.BufferGeometry(),dashed?new T.LineDashedMaterial({...mat,dashSize:3,gapSize:6}):new T.LineBasicMaterial(mat));
    track={line};tracks.set(o.id,track);orbitScene.add(line);
  }
  const line=track.line;line.visible=true;line.position.copy(offset);
  if(track.source!==points){
    line.geometry.dispose();line.geometry=new T.BufferGeometry().setFromPoints(points);
    track.source=points;if(dashed)line.computeLineDistances();
  }
}
let belt3,beltDay,flight=null;
function drawBelt3(){
  if(!belt3){
    const g=new T.BufferGeometry(),colors=asteroids.flatMap(a=>[.41,.5,.63].map(x=>x*a.size));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(asteroids.length*3),3));
    belt3=new T.Points(g,new T.PointsMaterial({vertexColors:true,size:1.24,sizeAttenuation:false,transparent:true,opacity:.72,depthWrite:false}));
    belt3.frustumCulled=false;orbitScene.add(belt3);
  }
  belt3.visible=opts.belt;
  const stamp=Math.floor(sim/DAY*20)+'/'+opts.scale;
  if(!opts.belt||beltDay===stamp)return;
  beltDay=stamp;
  const pos=belt3.geometry.attributes.position;
  asteroids.forEach(({a,r,z,w},i)=>{
    const d=radial(r,opts.scale),u=a+sim/DAY*w;pos.setXYZ(i,d*Math.cos(u),z*d/r,-d*Math.sin(u));
  });
  pos.needsUpdate=true;
}
function frameCamera(origin,look,eye,roll3,focal){
  camera3.aspect=W/H;camera3.position.copy(eye);
  camera3.lookAt(look);camera3.rotateZ(roll3);
  camera3.setViewOffset(W,H,W/2-origin[0],H/2-origin[1],W,H);
  camera3.updateMatrixWorld();
  const m=camera3.matrixWorld.elements;
  const equator=(i,k=1)=>ECL.rot.map(row=>dot3(row,[k*m[i],-k*m[i+2],k*m[i+1]]));
  spaceBackground([equator(8,-1),equator(0),equator(4)],origin,focal,null,0,false);
}
function project3(o,pos,r,focal){
  const d=-pos.clone().applyMatrix4(camera3.matrixWorldInverse).z;
  if(d<=0)return null;
  const p=pos.clone().project(camera3),x=(1+p.x)*W/2,y=(1-p.y)*H/2,radius=r*focal/d;
  if(x< -radius||x>W+radius||y< -radius||y>H+radius)return null;
  return {x,y,radius,id:o.id,depth:d,name:o.name,r:o.r,parent:o.parent,comet:o.comet};
}
function labels3(list,block){
  const placed=block?[block]:[];
  for(const id of ['clock','rail','footer','solar','galaxy','details','sunMotion']){
    const b=$(id).getBoundingClientRect();if(b.width)placed.push({x:b.x+b.width/2,y:b.y+b.height/2,w:b.width,h:b.height});
  }
  const front=[];
  for(const item of list.filter(Boolean).sort((a,b)=>a.depth-b.depth)){
    const {id,x,y,radius:r}=item;
    if(placed.some(p=>p.body&&Math.hypot(p.x-x,p.y-y)<p.w/2))continue;
    placed.push({x,y,w:2*r,h:2*r,body:true});front.push(item);
    targets.push({x,y,id,r:Math.max(10,r+3)});
    if(hover===id||tracked===id)starMarker(x,y,r+8,'#dbdcff');
    if(item.comet)cometTail({...item,distance:bodies[id].distance});
  }
  for(const o of front.sort((a,b)=>b.r-a.r))label(o,placed);
}
function cameraDirection(a,h){
  return new T.Vector3(-Math.sin(a)*Math.cos(h),Math.sin(h),Math.cos(a)*Math.cos(h));
}
function moonSystem3(o,x,y,f){
  const R=240,list=o.moons,r=R*(o.id==='Saturn'?.128:.231);
  const distance=f*R/(Math.min(x*.85,narrow?H*.21:H*.332)*detailZoom);
  const eye=cameraDirection(-moonAzimuth,moonPitch).multiplyScalar(Math.max(R*1.2,distance));
  const zero=new T.Vector3();
  frameCamera([x,y],zero,eye,.17,f);
  const n=unit(cross(list[0].p,list[0].v)),u=unit(cross([0,0,1],n)),v=unit(cross(n,u));
  const project=p=>new T.Vector3(dot3(p,u),dot3(p,n),-dot3(p,v));
  const light=new T.Vector3(-.82,.55,.6).normalize();
  planet3(o,zero,r,light);
  const dots=[];
  list.forEach((m,i)=>{
    const a=m.ellipse?.u||unit(m.p),b=m.ellipse?.v||unit(cross(cross(m.p,m.v),a)),e=m.ellipse?.e||0;
    const rad=R*(list.length===1?.85:.39+.61*i/(list.length-1)),radius=q=>rad*(.82+.18*q);
    const line=Array.from({length:145},(_,j)=>{
      const t=j*TAU/144,c=Math.cos(t);
      return project(add(mul(a,c),mul(b,Math.sin(t)))).multiplyScalar(radius((1-e*e)/(1+e*c)));
    });
    path3(m,line,zero,m.retro);
    const p=project(unit(m.p)).multiplyScalar(radius(m.ellipse?m.distance*AU/m.axis:1));
    planet3(m,p,m.r,light);
    dots.push(project3(m,p,m.r,f));
  });
  gpu.render(orbitScene,camera3);
  const disk=project3(o,zero,r,f);
  labels3(dots.filter(q=>q&&(!disk||q.depth<disk.depth||Math.hypot(q.x-x,q.y-y)>disk.radius)),disk&&{x,y,w:2*disk.radius,h:2*disk.radius});
}
function renderSpace(now){
  if(!init3D())return false;
  for(const n of nodes.values())n.group.visible=false;
  for(const t of tracks.values())t.line.visible=false;
  if(belt3)belt3.visible=false;
  const f=H*.5/Math.tan(camera3.fov*DEG*.5),zero=new T.Vector3(),t=performance.now();
  const x=narrow?W*.5:Math.max(W*.26,(W-$('details').offsetWidth-75)*.5),y=narrow?H*.342:H*.51;
  if(focus&&detailTab==='moons'){
    flight=null;moonSystem3(focus,x,y,f);return true;
  }
  const center=focus?[x,y]:[cx,cy];
  const active=solarObjects.filter(o=>!o.comet||opts.comets||focus===o);
  const sceneItems=new Map();
  for(const o of active){
    const moon=o.id==='Moon',p=worldVec(visual(o.p,moon,opts.scale));
    if(moon)p.add(sceneItems.get('Earth').p);
    let r=opts.scale?Math.min(o.r*.62,moon?.014:o.id==='Sun'?3:1.55):o.r;
    if(focus===o)r=o.r;
    if(!focus)r*=Math.min(1.2,cam.zoom**(-.43));
    sceneItems.set(o.id,{o,p,r});
  }
  if(focus&&!sceneItems.has(focus.id))sceneItems.set(focus.id,{o:focus,p:zero,r:focus.r});
  let eye=cameraDirection(cam.yaw,cam.pitch).multiplyScalar(f/(base*cam.zoom)),target=zero.clone(),bank=-roll;
  let traveling=false;
  if(focus){
    const o=focus,{p,r}=sceneItems.get(o.id);
    const scale=ringed.includes(o.id)&&detailFlags[o.id]?({Saturn:.59,Uranus:.57,Neptune:.56,Jupiter:.67})[o.id]:1;
    const vis=Math.min(narrow?W*.32:W*.183,H*(narrow?.133:.254))*detailZoom*scale;
    const lamp=unit(o.parent?bodies[o.parent].p:o.p);
    const az=Math.atan2(lamp[0],lamp[1])-.93;
    const dir=cameraDirection(az-spin*TAU,clamp((o.id==='Saturn'?.37:.26)+latitude,-1.5,1.5));
    const goalEye=dir.multiplyScalar(Math.max(r*1.37,f*r/vis)).add(p);
    if(flight?.id!==o.id){
      const fly=!o.parent&&!o.comet&&!opts.scale&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
      flight={id:o.id,start:t,duration:fly?930:0};flyingUntil=t+flight.duration;
    }
    const step=flight.duration?clamp((t-flight.start)/flight.duration,0,1):1;
    const k=step*step*(3-2*step);traveling=k<.65;
    // Balik kamera mengikuti busur di luar permukaan saat berpindah dari peta.
    const first=eye.clone().normalize(),last=goalEye.clone().sub(p).normalize();
    const rotation=new T.Quaternion().setFromUnitVectors(first,last);
    const direction=first.applyQuaternion(new T.Quaternion().slerp(rotation,k));
    target.lerp(p,1-(1-k)**3);
    eye.copy(direction).multiplyScalar(Math.max(f/(base*cam.zoom),r*1.5)**(1-k)*goalEye.distanceTo(p)**k).add(target);
    center[0]=cx+(x-cx)*k;center[1]=cy+(y-cy)*k;bank*=1-k;
  }else flight=null;
  frameCamera(center,target,eye,bank,f);
  const dots=[];
  if(!focus)drawBelt3();
  for(const {o,p,r} of sceneItems.values()){
    if(focus&&o!==focus&&!traveling)continue;
    const light=worldVec(o.parent?bodies[o.parent].p:o.p).normalize().negate();
    const obj=planet3(o,p,focus&&o!==focus?r*clamp(1-(t-flight.start)/430,0.001,1):r,light,o===focus);
    if(!focus){
      const point=project3(o,p,r,f);
      if(point&&opts.scale&&point.radius<2.5){
        obj.scale.multiplyScalar(2.5/point.radius);point.radius=2.5;
      }
      dots.push(point);
      if(opts.paths&&o.id!=='Sun'&&o.id!=='Ceres'&&(!o.comet||o.id==='Halley'||tracked===o.id||hover===o.id)){
        const moon=o.id==='Moon';
        if(!o.path3||o.pathScale!==opts.scale||Math.abs(sim-o.pathTime)>(moon?.25:o.comet?2:20)*DAY){
          o.path3=orbit(o,opts.scale).map(worldVec);o.pathScale=opts.scale;o.pathTime=sim;
        }
        path3(o,o.path3,moon?sceneItems.get('Earth').p:zero,o.comet);
      }
    }
  }
  gpu.render(orbitScene,camera3);
  if(!focus)labels3(dots);
  if(focus?.comet)drawJets(focus,x,y,focus.r*f/eye.distanceTo(target),now);
  return true;
}
