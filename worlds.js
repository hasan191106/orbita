const DEG=PI/180;
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const planetData={
 // Massa dalam 10^24 kg, gravitasi, kerapatan, kecepatan lepas, suhu, kemiringan, susunan, misi, lapisan skematis (luar ke dalam).
 Mercury:[.3301,3.7,5.429,4.25,167,.034,'Eksosfer sangat renggang berisi oksigen, natrium, dan hidrogen.','Kawah Caloris membentang sekitar 1.550 km. Es air dapat bertahan dalam bayangan permanen kawah kutub.','Mariner 10 dan MESSENGER',
 [['Kerak',1,'Batuan padat yang dipenuhi kawah dan tebing panjang.'],['Mantel',.94,'Selubung silikat yang relatif tipis.'],['Inti besi',.81,'Bagian logam mendominasi ukuran planet. Sebagian inti masih cair.']]],
 Venus:[4.8673,8.87,5.243,10.36,464,177.36,'Karbon dioksida dan nitrogen, dengan awan asam sulfat.','Tekanan di permukaan sekitar 90 kali tekanan udara di permukaan laut Bumi. Radar mampu menembus awan untuk memetakan dataran lava.','Venera, Magellan dan Akatsuki',
 [['Kerak',1,'Dataran vulkanik dan pegunungan tertutup atmosfer tebal.'],['Mantel',.94,'Batuan panas yang dapat bergerak perlahan.'],['Inti logam',.51,'Diperkirakan kaya besi. Keadaan bagian terdalamnya masih diteliti.']]],
 Earth:[5.9722,9.8,5.5134,11.19,15,23.44,'Sekitar 78% nitrogen, 21% oksigen, serta argon, uap air, dan gas lain.','Gerakan besi cair di inti luar membantu membangkitkan medan magnet global yang membelokkan partikel bermuatan.','Landsat, Terra dan Aqua',
 [['Kerak',1,'Lapisan tipis pembentuk dasar laut dan benua. Ketebalannya diperbesar di sini.'],['Mantel',.95,'Batuan silikat padat yang mengalir sangat lambat selama jutaan tahun.'],['Inti luar',.546,'Besi dan nikel cair yang bergerak menghasilkan medan magnet.'],['Inti dalam',.192,'Tekanan besar mempertahankan besi dalam wujud padat.']]],
 Mars:[.6417,3.71,3.934,5.03,-65,25.19,'Didominasi karbon dioksida, disertai nitrogen dan argon.','Olympus Mons merupakan gunung api perisai raksasa. Delta di kawah Jezero menunjukkan jejak aliran air purba.','InSight, Curiosity dan Perseverance',
 [['Kerak',1,'Batuan vulkanik diselimuti debu kaya oksida besi.'],['Mantel',.94,'Batuan silikat menyalurkan panas dari bagian dalam planet.'],['Inti',.51,'Campuran besi dan unsur lebih ringan. Gelombang gempa memberi petunjuk tentang ukurannya.']]],
 Jupiter:[1898.125,24.79,1.3262,60.2,-110,3.13,'Hidrogen dan helium dengan jejak amonia, metana, serta uap air.','Pita awan bergerak ke arah yang berbeda. Tekanan yang semakin besar di kedalaman mengubah cara hidrogen menghantarkan listrik.','Voyager, Galileo dan Juno',
 [['Awan',1,'Pita berwarna serta pusaran besar menandai arus atmosfer.'],['Hidrogen molekuler',.93,'Gas berangsur menjadi fluida rapat tanpa batas permukaan padat.'],['Hidrogen metalik',.77,'Tekanan ekstrem memungkinkan hidrogen menghantarkan listrik.'],['Inti baur',.37,'Data Juno mendukung unsur berat yang bercampur dengan hidrogen di wilayah luas.']]],
 Saturn:[568.317,10.44,.6871,36.09,-140,26.73,'Hidrogen dan helium. Kristal amonia turut membentuk lapisan awan.','Pola angin heksagonal mengitari kutub utara. Kerapatan rata-rata Saturnus lebih rendah dari air.','Pioneer 11, Voyager dan Cassini–Huygens',
 [['Awan',1,'Awan pucat membentuk pita dan pusaran di atas angin kencang.'],['Hidrogen molekuler',.92,'Hidrogen makin rapat menuju bagian dalam planet.'],['Hidrogen metalik',.59,'Lapisan konduktif turut membangkitkan medan magnet.'],['Inti kaya unsur berat',.32,'Material batuan dan es kemungkinan bercampur dengan fluida di sekitarnya.']]],
 Uranus:[86.8099,8.87,1.27,21.38,-195,97.77,'Hidrogen dan helium dengan metana yang menyerap cahaya merah.','Kemiringan sumbu membuat tiap kutub mengalami siang atau malam yang sangat panjang. Cincin sempit mengelilingi ekuatornya.','Voyager 2 dan pengamatan teleskop Webb',
 [['Atmosfer',1,'Kabut tinggi dan metana memengaruhi warna planet.'],['Selubung gas',.91,'Hidrogen dan helium dipadatkan oleh tekanan.'],['Fluida kaya es',.78,'Air, amonia, dan metana di kedalaman berada dalam kondisi panas dan rapat.'],['Inti batuan',.25,'Bagian terdalam diperkirakan mengandung batuan dan logam.']]],
 Neptune:[102.4092,11.15,1.638,23.56,-200,28.32,'Hidrogen, helium, dan metana dengan awan putih di ketinggian.','Angin dapat mencapai sekitar 2.000 km/jam. Warna biru di peta ini dibuat lebih pekat untuk memperjelas pita awan.','Voyager 2 serta teleskop Hubble dan Webb',
 [['Atmosfer',1,'Pusaran gelap dan awan es metana muncul di atmosfer atas.'],['Selubung gas',.91,'Gas berubah secara bertahap menjadi fluida semakin rapat.'],['Fluida kaya es',.75,'Campuran panas bertekanan tinggi yang diduga mengandung banyak air dan amonia.'],['Inti batuan',.27,'Komposisi bagian terdalam masih merupakan perkiraan model.']]]
};
for(const [id,data] of Object.entries(planetData)){
  const [mass,gravity,density,escape,temp,tilt,air,land,mission,layers]=data;
  Object.assign(bodies[id],{profile:{mass,gravity,density,escape,temp,tilt,air,land,mission},layers,moons:[]});
}
bodies.Sun.layers=[['Fotosfer',1,'Cahaya tampak yang kita lihat berasal dari lapisan tipis ini.'],['Zona konveksi',.96,'Plasma panas naik dan plasma lebih dingin turun.'],['Zona radiasi',.71,'Energi berpindah lewat penyerapan dan pemancaran foton berulang.'],['Inti',.25,'Fusi hidrogen membentuk helium dan melepaskan energi pada suhu sekitar 15 juta °C.']];
function register(o){catalog.push(o);bodies[o.id]=o}
Object.assign(bodies.Halley,{comet:true,orbitText:'≈ 76 tahun',near:'2061-07-28',code:'1P',shower:'Orionid'});
for(const [id,name,code,diam,years,day,near,description,shower] of [
  ['Encke','Komet Encke','2P',4.8,3.3,.47,'2027-02-10','Encke bergerak dari bagian dalam orbit Merkurius hingga ke sabuk asteroid. Aliran debunya terkait dengan hujan meteor Taurid.','Taurid'],
  ['Swift','Swift–Tuttle','109P',26,133,2.79,'1992-12-12','Bumi melintasi jejak debu komet ini setiap Agustus. Butirannya berpijar saat memasuki atmosfer dan menghasilkan meteor Perseid.','Perseid'],
  ['Rosetta','Komet 67P','67P',4.3,6.45,.516,'2028-04-10','Dua lobus komet Churyumov–Gerasimenko bertemu di bagian sempit. Pada 2014, wahana Rosetta mengantar pendarat Philae ke permukaannya.',null]
])register({id,name,kind:'Komet periodik',code,diam,period:years*365.25,day,near,description,shower,comet:true,orbitText:'≈ '+number(years,years%1?2:0)+' tahun',map:'moon',r:6.5,color:'#a5f0ff',tilt:22});
const solarObjects=[...catalog];
const moonList=[
 ['Mars','Phobos',22.16,9375,.31891,'Bentuknya tidak beraturan. Kawah Stickney mendominasi satu sisinya. Phobos bergerak mengitari Mars lebih cepat daripada rotasi planet itu.'],
 ['Mars','Deimos',12.4,23457,1.26244,'Bulan terluar Mars ini tampak lebih halus karena butiran batuan menutupi banyak kawah kecilnya.'],
 ['Jupiter','Io',3642.98,421800,1.76914,'Tarikan gravitasi Jupiter, Europa, dan Ganymede melenturkan Io. Panas yang timbul menggerakkan ratusan gunung api.'],
 ['Jupiter','Europa',3121.6,671100,3.55118,'Retakan panjang melintasi kerak es. Pengukuran magnetik mendukung keberadaan samudra air asin di bawahnya.'],
 ['Jupiter','Ganymede',5262.4,1070400,7.15455,'Bulan terbesar di tata surya ini lebih lebar daripada Merkurius. Ganymede juga memiliki medan magnet intrinsik.'],
 ['Jupiter','Callisto',4820.6,1882700,16.68902,'Permukaannya penuh kawah tua. Cekungan Valhalla membentuk pola cincin konsentris yang sangat luas.'],
 ['Saturn','Mimas',396.4,186000,.94242,'Kawah Herschel hampir sepertiga diameter Mimas. Dindingnya yang curam mengelilingi sebuah puncak pusat.'],
 ['Saturn','Enceladus',504.2,238400,1.370218,'Uap air dan butiran es menyembur dari retakan kutub selatan. Sebagian partikel mengisi cincin E Saturnus.'],
 ['Saturn','Tethys',1062.2,295000,1.887802,'Tethys tersusun terutama dari es air. Ngarai panjang Ithaca Chasma melintasi sebagian besar permukaannya.'],
 ['Saturn','Dione',1122.8,377700,2.736916,'Garis terang pada satu belahan Dione merupakan tebing es yang terbentuk oleh rekahan kerak.'],
 ['Saturn','Rhea',1527,527200,4.517503,'Bulan terbesar kedua Saturnus ini memiliki permukaan es berkawah dengan wilayah yang berbeda umur.'],
 ['Saturn','Titan',5149.52,1221900,15.945448,'Atmosfer nitrogen yang tebal menyamarkan bentang alamnya. Metana dan etana cair mengisi danau di sekitar kutub.'],
 ['Saturn','Hyperion',270,1481500,21.276658,'Permukaan berpori menyerupai spons. Interaksi gravitasinya dengan Titan turut membuat rotasi Hyperion kacau.'],
 ['Saturn','Iapetus',1468.6,3561700,79.331002,'Satu belahan tampak jauh lebih gelap daripada belahan lainnya. Punggung gunung memanjang mengikuti ekuator.'],
 ['Saturn','Phoebe',213,12929400,550.30391,'Phoebe bergerak berlawanan arah dengan rotasi Saturnus. Benda gelap ini kemungkinan tertangkap oleh gravitasi planet.'],
 ['Uranus','Miranda',471.6,129846,1.413479,'Tebing tinggi dan kawasan berbentuk oval menghiasi permukaannya. Sebagian medan menyerupai tambalan geologi.'],
 ['Uranus','Ariel',1157.8,190929,2.520379,'Ngarai dan lembah berpola silang membelah kawasan es yang relatif terang.'],
 ['Uranus','Umbriel',1169.4,265986,4.144177,'Permukaan gelapnya ditandai cincin terang di kawah Wunda yang terlihat pada citra Voyager 2.'],
 ['Uranus','Titania',1577.8,436298,8.705869,'Bulan terbesar Uranus ini memiliki lembah patahan yang panjang, kemungkinan akibat pemuaian bagian dalamnya.'],
 ['Uranus','Oberon',1522.8,583511,13.463237,'Bulan terluar dari lima satelit besar Uranus ini memiliki banyak kawah. Dasar beberapa kawah berisi material gelap.'],
 ['Neptune','Proteus',416,117700,1.1229,'Satelit gelap berbentuk tidak beraturan ini memiliki kawah besar bernama Pharos.'],
 ['Neptune','Triton',2705.2,354800,5.87685,'Triton mengorbit berlawanan arah dengan rotasi Neptunus. Voyager 2 merekam semburan gelap di permukaannya yang kaya es nitrogen.'],
 ['Neptune','Nereid',340,5513900,360.133039,'Orbit Nereid sangat lonjong. Jaraknya dari Neptunus bisa berubah lebih dari enam kali lipat dalam satu putaran.']
];
bodies.Moon.parent='Earth';bodies.Moon.axis=384400;bodies.Earth.moons.push(bodies.Moon);
for(const [parent,id,diam,axis,period,description] of moonList){
  const proxy=['Phoebe','Nereid','Proteus'].includes(id);
  const moon={id,parent,name:id,diam,axis,period,day:period,description,proxy,retro:['Phoebe','Triton'].includes(id),
    kind:'Satelit '+bodies[parent].name,map:proxy?'ceres':id,tilt:6,r:7+Math.sqrt(diam/5300)*10,color:id==='Titan'?'#ffd58c':'#ccddff'};
  register(moon);bodies[parent].moons.push(moon);
}
function fromState(state){
  const s=A.RotateState(ECL,state);return {p:[s.x,s.y,s.z],v:[s.vx,s.vy,s.vz]};
}
function solarBary(ms){return sampleJPL('bary',ms)}
const deltaAngle=(a,b)=>((b-a)%360+540)%360-180;
// Elemen JPL relatif terhadap pusat masing-masing planet. Simpan fase lintasan
// dalam bentuk bujur untuk menghindari loncatan saat eksentrisitas mendekati nol.
function moonState(o,time){
  const rows=JPL['moon-'+o.id],q=(time.tt+2451545-2433251.5)/20;
  const i=clamp(Math.floor(q),0,rows.length-2),f=clamp(q-i,0,1),a=rows[i],b=rows[i+1];
  o.extrapolated=q>rows.length-1;
  const mix=(x,y)=>x+(y-x)*f;
  const axis=mix(a[0],b[0]),inc=mix(a[2],b[2])*DEG,node=(a[3]+deltaAngle(a[3],b[3])*f)*DEG;
  const ex=mix(a[1]*Math.cos(DEG*a[4]),b[1]*Math.cos(DEG*b[4]));
  const ey=mix(a[1]*Math.sin(DEG*a[4]),b[1]*Math.sin(DEG*b[4]));
  const e=Math.hypot(ex,ey),w=Math.atan2(ey,ex);
  const l0=a[4]+a[5],l1=b[4]+b[5],step=360*20/o.period;
  const M=(l0+step*(q-i)+f*deltaAngle(l0+step,l1))*DEG-w;
  let E=M;
  for(let it=0;it<9;it++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
  const p=[Math.cos(node),Math.sin(node),0],h=[-Math.sin(node)*Math.cos(inc),Math.cos(node)*Math.cos(inc),Math.sin(inc)];
  const u=add(mul(p,Math.cos(w)),mul(h,Math.sin(w))),v=add(mul(p,-Math.sin(w)),mul(h,Math.cos(w)));
  const root=Math.sqrt(1-e*e);
  const pos=add(mul(u,Math.cos(E)-e),mul(v,root*Math.sin(E)));
  const vel=add(mul(u,-Math.sin(E)),mul(v,root*Math.cos(E)));
  return {p:mul(pos,axis/AU),v:mul(vel,axis/AU*TAU/o.period/(1-e*Math.cos(E))),ellipse:{u,v,e}};
}
function updateMoons(time){
  const gal=A.JupiterMoons(time);
  for(const [parent,id] of moonList){
    const o=bodies[id],state=parent==='Jupiter'?fromState(gal[id.toLowerCase()]):moonState(o,time);
    Object.assign(o,state);o.distance=norm(o.p);o.speed=norm(o.v)*AU/86400;
  }
}
