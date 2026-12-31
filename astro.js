const $=id=>document.getElementById(id);
const A=Astronomy, ECL=A.Rotation_EQJ_ECL(), AU=149597870.7, DAY=86400000, PI=Math.PI, TAU=2*PI;
const START=Date.UTC(1950,0,1), END=Date.UTC(2101,0,1)-1000, EPOCH=Date.UTC(1949,11,1);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const norm=v=>Math.hypot(...v);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k);
const unit=a=>mul(a,1/(norm(a)||1));
const number=(x,n=0)=>x.toLocaleString('id-ID',{maximumFractionDigits:n,minimumFractionDigits:n});
const catalog=[
 // ID, nama, jenis, peta tekstur, radius visual, warna, diameter km, periode orbit hari, rotasi hari, kemiringan visual, deskripsi
 ['Sun','Matahari','Bintang','sun',53,'#ffb047',1391400,0,25.4,7,'Cahaya dari bintang di pusat tata surya ini membutuhkan sekitar delapan menit untuk mencapai Bumi.'],
 ['Mercury','Merkurius','Planet batuan','mercury',12,'#cdc5b8',4879,87.969,58.646,1,'Planet terdekat dari Matahari ini menyelesaikan hampir dua putaran orbit dalam satu hari Matahari di permukaannya.'],
 ['Venus','Venus','Planet batuan','venus_atmosphere',19,'#ffc277',12104,224.701,-243.018,3,'Selimut awan tebal menyembunyikan permukaan Venus. Rotasinya berlawanan arah dengan rotasi Bumi.'],
 ['Earth','Bumi','Planet batuan','earth_daymap',22,'#62b5ff',12742,365.256,.99727,-23,'Lautan menutupi sekitar 71% permukaan Bumi. Satu satelit alami, Bulan, mengitarinya.'],
 ['Moon','Bulan','Satelit Bumi','moon',6,'#e2e2e6',3475,27.322,27.322,6,'Bulan berotasi sekali setiap kali mengelilingi Bumi. Itulah sebabnya sisi yang sama selalu menghadap kita.'],
 ['Mars','Mars','Planet batuan','mars',16,'#ff9468',6779,686.98,1.026,25,'Oksida besi dalam debu memberi Mars warna kemerahan. Phobos dan Deimos adalah dua bulannya.'],
 ['Ceres','Ceres','Planet katai','ceres',6.5,'#c2c0bf',939,1683.4,.378,4,'Ceres adalah benda terbesar di sabuk asteroid antara Mars dan Jupiter. Endapan garam membentuk titik terang di kawah Occator.'],
 ['Jupiter','Jupiter','Raksasa gas','jupiter',47,'#fac399',139822,4332.59,.41354,8,'Planet terbesar di tata surya ini berputar dalam waktu kurang dari sepuluh jam. Bintik Merah Besarnya adalah badai raksasa.'],
 ['Saturn','Saturnus','Raksasa gas','saturn',38,'#ffdc9a',116464,10759.2,.444,-24,'Cincin Saturnus tersusun dari bongkahan es dan batuan. Celah besar di antara dua cincin utamanya disebut Divisi Cassini.'],
 ['Uranus','Uranus','Raksasa es','uranus',27,'#80ecf5',50724,30688.5,-.71833,81,'Sumbu rotasi Uranus hampir sejajar dengan bidang orbitnya. Akibatnya, setiap kutub mengalami siang atau malam selama bertahun-tahun.'],
 ['Neptune','Neptunus','Raksasa es','neptune',26,'#648fff',49244,60182,.67125,25,'Neptunus membutuhkan hampir 165 tahun Bumi untuk mengelilingi Matahari sekali. Anginnya termasuk yang tercepat di tata surya.'],
 ['Halley','Komet Halley','Komet periodik','moon',6.3,'#9eeaff',11,27730,2.2,36,'Halley mengitari Matahari berlawanan arah dengan planet. Saat mendekati Matahari, esnya menguap dan membentuk koma serta ekor.']
].map(([id,name,kind,map,r,color,diam,period,day,tilt,description])=>({id,name,kind,map,r,color,diam,period,day,tilt,description}));
const bodies=Object.fromEntries(catalog.map(o=>[o.id,o]));
// Interpolasi Hermite kubik antara vektor posisi dan kecepatan Horizons (SA, SA/hari).
function sampleJPL(id,ms){
  const epoch=id==='bary'?Date.UTC(1937,0,1):EPOCH;
  const rows=JPL[id.toLowerCase()],k=(ms-epoch)/(DAY*10),i=clamp(Math.floor(k),0,rows.length-2);
  const t=k-i, t2=t*t, a=rows[i], b=rows[i+1],p=[],v=[];
  for(let j=0;j<3;j++){
    const u=10*a[j+3],w=10*b[j+3], d=b[j]-a[j];
    const c=3*d-2*u-w,e=u+w-2*d;
    p.push(a[j]+u*t+c*t2+e*t2*t);
    v.push((u+2*c*t+3*e*t2)/10);
  }
  return {p,v};
}
function updatePositions(ms){
  const time=A.MakeTime(new Date(ms));
  for(const o of solarObjects){
    if(o.id==='Sun'){
      const s=solarBary(ms);
      o.p=[0,0,0];o.v=[0,0,0];o.bary=s.p;o.offset=norm(s.p)*AU;o.speed=norm(s.v)*AU/86400;continue;
    }
    if(o.comet||o.id==='Ceres')Object.assign(o,sampleJPL(o.id,ms));
    else{
      const s=A.RotateState(ECL,o.id==='Moon'?A.GeoMoonState(time):A.HelioState(o.id,time));
      o.p=[s.x,s.y,s.z];o.v=[s.vx,s.vy,s.vz];
    }
    o.distance=norm(o.p);o.speed=norm(o.v)*AU/86400;
  }
  updateMoons(time);
}
const anchors=[[0,0],[.38,121],[.72,181],[1,237],[1.53,288],[2.7,350],[5.2,424],[9.55,514],[19.2,606],[30,700],[36,748]];
function radial(r,scale){
  if(scale)return r*22.5;
  for(let i=1;i<anchors.length;i++){
    const [b,y]=anchors[i],[a,x]=anchors[i-1];
    if(r<=b)return x+(y-x)*(r-a)/(b-a);
  }
  return 748+(r-36)*6;
}
function visual(p,isMoon,scale){
  const r=norm(p);
  if(isMoon)return mul(p,scale?22.5:42/.00257);
  return mul(p,radial(r,scale)/(r||1));
}
// Orbit oskulasi dari momentum sudut dan eksentrisitas sesaat. Satuan SA dan hari.
function orbit(o,scale){
  const moon=o.id==='Moon';
  const mass={Jupiter:.0009546,Saturn:.0002859,Neptune:.0000515,Uranus:.0000437};
  const mu=.0002959122082855911*(moon?.00000304043:1+(mass[o.id]||0));
  const h=cross(o.p,o.v), l=norm(h)**2/mu;
  const ev=add(mul(cross(o.v,h),1/mu),mul(unit(o.p),-1)),e=norm(ev);
  const u=unit(ev),w=unit(cross(h,u)),pts=[];
  const count=moon?72:360;
  for(let k=0;k<=count;k++){
    const theta=k*TAU/count,c=Math.cos(theta),s=Math.sin(theta);
    const p=mul(add(mul(u,c),mul(w,s)),l/(1+e*c));
    pts.push(visual(p,moon,scale));
  }
  return pts;
}
function facts(o,ms){
  const distance=x=>number(x*AU)+' km';
  const km=x=>number(x)+' km';
  const rotation=o=>Math.abs(o.day)<2?number(Math.abs(o.day)*24,2)+' jam':number(Math.abs(o.day),2)+' hari';
  const period=o=>o.period<1000?number(o.period,2)+' hari':number(o.period/365.25,2)+' tahun';
  const rows=[];
  if(o.parent&&o.id!=='Moon')return [['Mengorbit',bodies[o.parent].name],['Jarak ke pusat planet',km(o.distance*AU)],['Sumbu semimayor',km(o.axis)],['Diameter rata-rata',number(o.diam,o.diam<100?1:0)+' km'],['Periode orbit',o.period<2?number(o.period*24,2)+' jam':number(o.period,3)+' hari'],['Arah orbit',o.retro?'Retrograd':'Prograd'],['Kecepatan orbit','≈ '+number(o.speed,2)+' km/s']];
  if(o.id==='Sun'){
    rows.push(['Jarak ke Bumi',distance(bodies.Earth.distance)],['Waktu tempuh cahaya',number(bodies.Earth.distance*AU/299792.458/60,2)+' menit'],['Diameter',km(o.diam)],['Rotasi ekuator','≈ 25 hari']);
  }else{
    const moon=o.id==='Moon',comet=o.comet;
    rows.push([moon?'Jarak ke Bumi':'Jarak ke Matahari',distance(o.distance)],['Kecepatan orbit',number(o.speed,3)+' km/s'],[comet?'Ukuran inti':'Diameter rata-rata',comet?'≈ '+number(o.diam,o.diam%1?1:0)+' km':km(o.diam)],['Periode orbit',comet?o.orbitText:period(o)]);
    if(moon)rows.push(['Bagian tersinari',number(A.Illumination('Moon',new Date(ms)).phase_fraction*100,1)+'%']);
    else if(!comet)rows.push(['Periode rotasi',rotation(o)]);
    if(o.id==='Earth')rows.push(['Jarak ke Bulan',distance(bodies.Moon.distance)]);
    if(o.profile||o.comet)rows.push(['Cahaya dari Matahari',number(o.distance*AU/299792.458/60,2)+' menit']);
    if(o.profile&&o.id!=='Earth')rows.push(['Jarak ke Bumi',distance(norm(add(o.p,mul(bodies.Earth.p,-1))))]);
  }
  return rows;
}
